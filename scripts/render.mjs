#!/usr/bin/env node
// Dựng video từ một thư mục dự án.
//   node scripts/render.mjs projects/<ten>                 -> out/<ten>.mp4
//   node scripts/render.mjs projects/<ten> --stills 3,9,15 -> out/<ten>-<giay>s.png (xem nhanh)
//   node scripts/render.mjs projects/<ten> --prepare       -> chỉ chuẩn bị dữ liệu cho `npm run studio`
import { execFileSync } from 'node:child_process';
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
const flagsWithVal = new Set(['--stills', '--out', '--comp', '--frame']);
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

if (!projDir && comp === 'ProductVideo') {
  console.error('Cách dùng: node scripts/render.mjs projects/<ten> [--stills 1,5,9] [--prepare] [--out file.mp4] [--comp ID] [--frame N]');
  process.exit(1);
}

let propsArgs = [];
let name = comp;
if (projDir) {
  name = path.basename(path.resolve(projDir));
  const timeline = JSON.parse(fs.readFileSync(path.join(projDir, 'timeline.json'), 'utf8'));
  const spec = JSON.parse(fs.readFileSync(path.join(projDir, 'shots.json'), 'utf8'));

  // kiểm tra nhanh shot list
  const errs = [];
  spec.shots.forEach((s, i) => {
    if (!(s.end > s.start)) errs.push(`shot ${i}: end phải lớn hơn start`);
    for (const a of s.actors ?? []) if (!spec.characters[a.id]) errs.push(`shot ${i}: chưa khai báo nhân vật "${a.id}"`);
  });
  if (errs.length) {
    console.error(errs.join('\n'));
    process.exit(1);
  }

  // Kiểm tra chống trùng lặp nhân vật & phong cách với 10 video gần nhất + lưu lịch sử
  const recentOthers = loadHistory()
    .filter((e) => e.project !== name)
    .slice(-10);
  const recentSigs = new Map();
  for (const entry of recentOthers) {
    for (const ch of entry.characters ?? []) {
      recentSigs.set(ch.signature, `${entry.project}#${ch.id}`);
    }
  }
  for (const [cid, cdef] of Object.entries(spec.characters ?? {})) {
    const sig = computeCharSignature(cdef);
    if (recentSigs.has(sig)) {
      console.warn(
        `[CẢNH BÁO TRÙNG NHÂN VẬT] Nhân vật "${cid}" trùng cấu hình với ${recentSigs.get(sig)} trong 10 video gần nhất! Chạy: node scripts/character-generator.mjs --swap ${cid} --project projects/${name}`,
      );
    }
  }
  saveProjectToHistory(name, spec);

  // chép tài nguyên sang public/ để Remotion đọc được
  const pub = path.join(root, 'public', 'projects', name);
  fs.mkdirSync(pub, { recursive: true });
  for (const f of fs.readdirSync(projDir)) {
    if (/\.(wav|mp3|m4a|aac|ogg|png|jpe?g|webp)$/i.test(f)) fs.copyFileSync(path.join(projDir, f), path.join(pub, f));
  }
  const propsFile = path.join(root, 'src', 'generated', 'current.json');
  fs.mkdirSync(path.dirname(propsFile), { recursive: true });
  fs.writeFileSync(propsFile, JSON.stringify({ project: name, timeline, spec }));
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
  return undefined; // Remotion tự tải Chrome Headless Shell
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
  const out = opt('--out') ?? path.join(root, 'out', `${name}.mp4`);
  fs.mkdirSync(path.dirname(path.resolve(root, out)), { recursive: true });
  runRemotion(['render', ...common, out, '--codec=h264', '--crf=20', '--log=info']);
  console.log('Xong:', out);
}
