#!/usr/bin/env node
// Dựng video, phụ đề SRT và ảnh bìa TikTok từ một thư mục dự án.
//   node scripts/render.mjs projects/<ten>                 -> out/<ten>.mp4 + out/<ten>.srt + out/<ten>-anh-bia.jpg
//   node scripts/render.mjs projects/<ten> --stills 3,9,15 -> out/<ten>-<giay>s.png (xem nhanh)
//   node scripts/render.mjs projects/<ten> --prepare       -> chỉ chuẩn bị dữ liệu cho `npm run studio`
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  computeCharSignature,
  loadHistory,
  saveProjectToHistory,
} from './character-generator.mjs';

const args = process.argv.slice(2);
const opt = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const flagsWithVal = new Set(['--stills', '--out', '--comp', '--frame', '--speed', '--lufs']);
let projDir;
for (let i = 0; i < args.length; i++) {
  if (flagsWithVal.has(args[i])) {
    i++;
    continue;
  }
  if (!args[i].startsWith('--')) {
    projDir = args[i];
    break;
  }
}

const comp = opt('--comp') ?? 'ProductVideo';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const hideCaptions = args.includes('--hide-captions');
const noCutout = args.includes('--no-cutout');
const noCover = args.includes('--no-cover');
const noPost = args.includes('--no-post');
const keepMixedStyles = args.includes('--keep-mixed-styles');
const checkOnly = args.includes('--check');

const classifyShotSize = (s) => {
  if (s.scene === 'bench' || (!(s.actors ?? []).length && s.product)) return 'insert';
  if (s.scene === 'closeup' || (s.actors ?? []).some((a) => (a.scale ?? 1) >= 1.55)) return 'closeup';
  if ((s.actors ?? []).some((a) => (a.scale ?? 1) >= 1.15)) return 'medium';
  return 'wide';
};

const auditShowDontTell = (spec, timeline, verbose = false) => {
  const shots = [...(spec.shots ?? [])].sort((a, b) => a.start - b.start);
  const warnings = [];
  const totalDur = timeline?.duration ?? (shots.length ? shots[shots.length - 1].end : 0);
  const avgDur = shots.length ? totalDur / shots.length : 0;
  if (avgDur > 3.0) {
    warnings.push(`Nhịp trung bình ${avgDur.toFixed(2)}s/shot (> 3.0s) — nên chẻ câu dài thành Hành động -> Đặc tả bench -> Phản ứng.`);
  }

  const sizes = shots.map(classifyShotSize);
  const sizeCounts = { wide: 0, medium: 0, closeup: 0, insert: 0 };
  let sameStreak = 1;
  let chuCount = 0;

  shots.forEach((s, i) => {
    const dur = s.end - s.start;
    const sz = sizes[i];
    sizeCounts[sz] = (sizeCounts[sz] ?? 0) + 1;
    if (dur > 4.5) warnings.push(`Shot #${i + 1} (${s.start}s–${s.end}s) dài ${dur.toFixed(2)}s (> 4.5s).`);
    if (i > 0) {
      if (sizes[i] === sizes[i - 1]) {
        sameStreak++;
        if (sameStreak >= 3) {
          warnings.push(`Shot #${i - 1}..#${i + 1} lặp 3 lần liên tiếp cỡ cảnh "${sz}" — hãy xen góc bench hoặc closeup.`);
        }
      } else {
        sameStreak = 1;
      }
    }
    const mgs = s.mg ?? [];
    if (mgs.length > 2) warnings.push(`Shot #${i + 1} có ${mgs.length} motion graphics (> 2 cái cùng lúc).`);
    if (mgs.some((m) => m.kind === 'chu')) chuCount++;
  });

  for (let winStart = 0; winStart + 10 <= totalDur; winStart += 15) {
    const winEnd = Math.min(totalDur, winStart + 15);
    const hasInsert = shots.some(
      (s, idx) => s.end > winStart && s.start < winEnd && sizes[idx] === 'insert',
    );
    if (!hasInsert) {
      warnings.push(`Đoạn ${winStart.toFixed(0)}s–${winEnd.toFixed(0)}s chưa có shot đặc tả tay/bàn ("scene": "bench").`);
    }
  }

  if (shots.length >= 6 && chuCount / shots.length > 0.5) {
    warnings.push(`Đang dùng banner chữ "chu" ở ${chuCount}/${shots.length} shot (> 50%) — ưu tiên diễn tả bằng tay & vật (Show, Don't Tell).`);
  }

  if (verbose || warnings.length) {
    console.log(
      `[SHOW, DON'T TELL] ${shots.length} shots | TB ${avgDur.toFixed(2)}s/shot | Cỡ cảnh: wide=${sizeCounts.wide}, medium=${sizeCounts.medium}, closeup=${sizeCounts.closeup}, bench/insert=${sizeCounts.insert} | Banner chữ: ${chuCount}/${shots.length}`,
    );
    for (const w of warnings) console.warn(`  ⚠ ${w}`);
    if (!warnings.length && verbose) console.log('  ✓ TẤT CẢ ĐẠT CHUẨN SHOW, DON\'T TELL!');
  }
  return warnings;
};

if (!projDir && comp === 'ProductVideo') {
  console.error('Cách dùng: node scripts/render.mjs projects/<ten> [--stills 1,5,9] [--prepare] [--out file.mp4] [--speed 1.08] [--no-cover] [--hide-captions]');
  process.exit(1);
}

const fmtSrtTime = (sec) => {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const rem = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(rem).padStart(3, '0')}`;
};

const exportSrt = (timeline, outPath, speedFactor = 1) => {
  const words = timeline.words ?? [];
  const lines = timeline.lines ?? [];
  const entries = [];
  for (const line of lines) {
    const ids = line.words ?? [];
    if (!ids.length) continue;
    let i = 0;
    while (i < ids.length) {
      let j = i;
      let chars = 0;
      while (j < ids.length) {
        const wLen = words[ids[j]].w.length + (j > i ? 1 : 0);
        if (j > i && (j - i >= 5 || chars + wLen > 24)) break;
        chars += wLen;
        j++;
      }
      if (ids.length - j === 1 && j - i >= 3) j--;
      const sub = ids.slice(i, j);
      const s = words[sub[0]].s / speedFactor;
      const e = words[sub[sub.length - 1]].e / speedFactor;
      const txt = sub.map((wi) => words[wi].w).join(' ');
      entries.push(`${entries.length + 1}\n${fmtSrtTime(s)} --> ${fmtSrtTime(e)}\n${txt}\n`);
      i = j;
    }
  }
  fs.writeFileSync(outPath, entries.join('\n'), 'utf8');
  console.log('SRT:', outPath);
};

let propsArgs = [];
let name = comp;
let resolvedSpec = null;
let resolvedTimeline = null;

if (projDir) {
  const resolvedProj = path.resolve(projDir);
  name = path.basename(resolvedProj);
  resolvedTimeline = JSON.parse(fs.readFileSync(path.join(resolvedProj, 'timeline.json'), 'utf8'));
  resolvedSpec = JSON.parse(fs.readFileSync(path.join(resolvedProj, 'shots.json'), 'utf8'));

  // Kiểm tra nhanh shot list
  const errs = [];
  resolvedSpec.shots.forEach((s, i) => {
    if (!(s.end > s.start)) errs.push(`shot ${i}: end phải lớn hơn start`);
    for (const a of s.actors ?? []) {
      if (!resolvedSpec.characters[a.id]) errs.push(`shot ${i}: chưa khai báo nhân vật "${a.id}"`);
    }
  });
  if (errs.length) {
    console.error(errs.join('\n'));
    process.exit(1);
  }

  // Kiểm tra & đồng bộ visualStyle thống nhất cho toàn dàn nhân vật trong cùng video
  if (resolvedSpec.visualStyle && !keepMixedStyles) {
    const mismatched = Object.entries(resolvedSpec.characters ?? {})
      .filter(([, c]) => c.artStyle && c.artStyle !== resolvedSpec.visualStyle)
      .map(([id, c]) => `${id}(${c.artStyle})`);
    if (mismatched.length) {
      console.warn(`[ĐỒNG BỘ PHONG CÁCH] Cân chỉnh ${mismatched.join(', ')} về visualStyle="${resolvedSpec.visualStyle}" của video.`);
      for (const c of Object.values(resolvedSpec.characters ?? {})) {
        c.artStyle = resolvedSpec.visualStyle;
      }
    }
  }

  // Tự động tách nền sản phẩm sạch (product.png -> product-cutout.png + product-sticker.png)
  const productPath = path.join(resolvedProj, resolvedSpec.productImage ?? 'product.png');
  const cutoutPath = path.join(resolvedProj, 'product-cutout.png');
  if (!noCutout && fs.existsSync(productPath)) {
    const needPrepare =
      !fs.existsSync(cutoutPath) ||
      fs.statSync(productPath).mtimeMs > fs.statSync(cutoutPath).mtimeMs;
    if (needPrepare) {
      const pyRes = spawnSync('python', [path.join(root, 'pipeline', 'prepare_product.py'), resolvedProj], {
        cwd: root,
        stdio: 'inherit',
      });
      if (pyRes.status !== 0) {
        console.warn('[CẢNH BÁO] prepare_product.py không chạy được, dùng product.png gốc.');
      }
    }
    if (fs.existsSync(cutoutPath) && resolvedSpec.productCutout === undefined) {
      resolvedSpec.productCutout = 'product-cutout.png';
    }
  } else if (fs.existsSync(cutoutPath) && resolvedSpec.productCutout === undefined) {
    resolvedSpec.productCutout = 'product-cutout.png';
  }

  // Tự động đo tỉ lệ ngang/dọc (width / height) của ảnh sản phẩm tách nền để bàn tay Edge-Wrap Grip ôm sát đúng rìa
  const aspectSrcPath = fs.existsSync(cutoutPath) ? cutoutPath : fs.existsSync(productPath) ? productPath : null;
  if (aspectSrcPath && resolvedSpec.productAspect === undefined) {
    try {
      const hdr = Buffer.alloc(24);
      const fd = fs.openSync(aspectSrcPath, 'r');
      fs.readSync(fd, hdr, 0, 24, 0);
      fs.closeSync(fd);
      if (hdr[0] === 0x89 && hdr[1] === 0x50 && hdr[2] === 0x4e && hdr[3] === 0x47) {
        const pw = hdr.readUInt32BE(16);
        const ph = hdr.readUInt32BE(20);
        if (pw > 0 && ph > 0) {
          resolvedSpec.productAspect = Number((pw / ph).toFixed(4));
        }
      }
    } catch {
      // Bỏ qua nếu không phải PNG chuẩn
    }
  }

  // Kiểm tra chống trùng lặp nhân vật với 10+ video gần nhất + lưu lịch sử
  const recentOthers = loadHistory()
    .filter((e) => e.project !== name)
    .slice(-10);
  const recentSigs = new Map();
  for (const entry of recentOthers) {
    for (const ch of entry.characters ?? []) {
      recentSigs.set(ch.signature, `${entry.project}#${ch.id}`);
    }
  }
  for (const [cid, cdef] of Object.entries(resolvedSpec.characters ?? {})) {
    const sig = computeCharSignature(cdef);
    if (recentSigs.has(sig)) {
      console.warn(
        `[CẢNH BÁO TRÙNG NHÂN VẬT] Nhân vật "${cid}" trùng cấu hình với ${recentSigs.get(sig)} trong 10 video gần nhất! Chạy: node scripts/character-generator.mjs --swap ${cid} --project projects/${name}`,
      );
    }
  }
  if (!hideCaptions) {
    saveProjectToHistory(name, resolvedSpec);
  }

  if (!hideCaptions && opt('--frame') === undefined) {
    auditShowDontTell(resolvedSpec, resolvedTimeline, checkOnly);
  }
  if (checkOnly) {
    process.exit(0);
  }

  // Chép tài nguyên sang public/ để Remotion đọc được
  const pub = path.join(root, 'public', 'projects', name);
  fs.mkdirSync(pub, { recursive: true });
  for (const f of fs.readdirSync(resolvedProj)) {
    if (/\.(wav|mp3|m4a|aac|ogg|png|jpe?g|webp)$/i.test(f)) {
      fs.copyFileSync(path.join(resolvedProj, f), path.join(pub, f));
    }
  }
  const propsFile = path.join(root, 'src', 'generated', 'current.json');
  fs.mkdirSync(path.dirname(propsFile), { recursive: true });
  fs.writeFileSync(
    propsFile,
    JSON.stringify({
      project: name,
      timeline: resolvedTimeline,
      spec: resolvedSpec,
      ...(hideCaptions ? { hideCaptions: true } : {}),
    }),
  );
  propsArgs = [`--props=${propsFile}`];
  if (args.includes('--prepare')) {
    console.log('Đã chuẩn bị. Chạy: npm run studio');
    process.exit(0);
  }
}

const findChrome = () => {
  if (process.env.REMOTION_CHROME) return process.env.REMOTION_CHROME;
  const base = '/opt/pw-browsers';
  if (fs.existsSync(base)) {
    for (const d of fs.readdirSync(base).filter((x) => x.startsWith('chromium_headless_shell-'))) {
      for (const sub of fs.readdirSync(path.join(base, d))) {
        const p = path.join(base, d, sub, 'chrome-headless-shell');
        if (fs.existsSync(p)) return p;
      }
    }
  }
  return undefined;
};
const chrome = findChrome();
const common = ['src/index.ts', comp, ...propsArgs, ...(chrome ? [`--browser-executable=${chrome}`] : [])];
const remotionCliJs = path.join(root, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
const runRemotion = (subArgs) => {
  if (fs.existsSync(remotionCliJs)) {
    execFileSync(process.execPath, [remotionCliJs, ...subArgs], { stdio: 'inherit', cwd: root });
  } else if (process.platform === 'win32') {
    execFileSync(path.join(root, 'node_modules', '.bin', 'remotion.cmd'), subArgs, { stdio: 'inherit', cwd: root, shell: true });
  } else {
    execFileSync(path.join(root, 'node_modules', '.bin', 'remotion'), subArgs, { stdio: 'inherit', cwd: root });
  }
};

fs.mkdirSync(path.join(root, 'out'), { recursive: true });

const frameArg = opt('--frame');
const stills = opt('--stills');
const fmtArg = (p) => (/\.jpe?g$/i.test(p) ? ['--image-format=jpeg'] : []);
if (frameArg !== undefined) {
  const out = opt('--out') ?? path.join(root, 'out', `${name}-f${frameArg}.png`);
  fs.mkdirSync(path.dirname(path.resolve(root, out)), { recursive: true });
  runRemotion(['still', ...common, out, `--frame=${frameArg}`, ...fmtArg(out), '--log=error']);
  console.log(out);
} else if (stills) {
  for (const sec of stills.split(',')) {
    const frame = Math.round(parseFloat(sec) * 30);
    const out = path.join(root, 'out', `${name}-${sec}s.png`);
    runRemotion(['still', ...common, out, `--frame=${frame}`, '--log=error']);
    console.log(out);
  }
} else {
  const finalOut = opt('--out') ?? path.join(root, 'out', `${name}.mp4`);
  const absFinalOut = path.resolve(root, finalOut);
  fs.mkdirSync(path.dirname(absFinalOut), { recursive: true });

  const speedVal = parseFloat(opt('--speed') ?? resolvedSpec?.speed ?? '1');
  const targetLufs = parseFloat(opt('--lufs') ?? '-15');
  const rawOut = noPost ? absFinalOut : absFinalOut.replace(/\.mp4$/i, '.raw.mp4');

  runRemotion(['render', ...common, rawOut, '--codec=h264', '--crf=19', '--log=info']);

  if (!noPost) {
    const hasSpeed = Math.abs(speedVal - 1) > 0.005;
    const audioChain = hasSpeed
      ? `[0:a]atempo=${speedVal.toFixed(3)},loudnorm=I=${targetLufs}:TP=-1.5:LRA=11[a]`
      : `[0:a]loudnorm=I=${targetLufs}:TP=-1.5:LRA=11[a]`;
    const ffArgs = hasSpeed
      ? [
          '-y', '-v', 'error', '-i', rawOut,
          '-filter_complex', `[0:v]setpts=PTS/${speedVal.toFixed(4)}[v];${audioChain}`,
          '-map', '[v]', '-map', '[a]', '-r', '30',
          '-c:v', 'libx264', '-crf', '19', '-preset', 'medium', '-pix_fmt', 'yuv420p',
          '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart',
          absFinalOut,
        ]
      : [
          '-y', '-v', 'error', '-i', rawOut,
          '-c:v', 'copy',
          '-af', `loudnorm=I=${targetLufs}:TP=-1.5:LRA=11`,
          '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart',
          absFinalOut,
        ];
    const ffRes = spawnSync('ffmpeg', ffArgs, { cwd: root, stdio: 'inherit' });
    if (ffRes.status === 0 && fs.existsSync(absFinalOut)) {
      fs.unlinkSync(rawOut);
    } else {
      console.warn('[CẢNH BÁO] FFmpeg post-process lỗi, giữ bản thô.');
      fs.renameSync(rawOut, absFinalOut);
    }
  }

  if (resolvedTimeline) {
    const srtOut = absFinalOut.replace(/\.mp4$/i, '.srt');
    exportSrt(resolvedTimeline, srtOut, noPost ? 1 : speedVal);
  }

  if (projDir && !noCover) {
    const coverOut = absFinalOut.replace(/\.mp4$/i, '-anh-bia.jpg');
    spawnSync('python', [path.join(root, 'scripts', 'make_cover.py'), path.resolve(projDir), '--out', coverOut], {
      cwd: root,
      stdio: 'inherit',
    });
  }

  console.log('Xong:', absFinalOut);
}
