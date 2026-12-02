#!/usr/bin/env node
// Dựng video từ một thư mục dự án.
//   node scripts/render.mjs projects/<ten>                 -> out/<ten>.mp4
//   node scripts/render.mjs projects/<ten> --stills 3,9,15 -> out/<ten>-<giay>s.png (xem nhanh)
//   node scripts/render.mjs projects/<ten> --prepare       -> chỉ chuẩn bị dữ liệu cho `npm run studio`
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const projDir = args.find((a) => !a.startsWith('--'));
if (!projDir) {
  console.error('Cách dùng: node scripts/render.mjs projects/<ten> [--stills 1,5,9] [--prepare] [--out file.mp4]');
  process.exit(1);
}
const opt = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const name = path.basename(path.resolve(projDir));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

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

// chép tài nguyên sang public/ để Remotion đọc được
const pub = path.join(root, 'public', 'projects', name);
fs.mkdirSync(pub, { recursive: true });
for (const f of fs.readdirSync(projDir)) {
  if (/\.(wav|mp3|m4a|aac|ogg|png|jpe?g|webp)$/i.test(f)) fs.copyFileSync(path.join(projDir, f), path.join(pub, f));
}
const propsFile = path.join(root, 'src', 'generated', 'current.json');
fs.mkdirSync(path.dirname(propsFile), { recursive: true });
fs.writeFileSync(propsFile, JSON.stringify({ project: name, timeline, spec }));
if (args.includes('--prepare')) {
  console.log('Đã chuẩn bị. Chạy: npm run studio');
  process.exit(0);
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
const common = ['src/index.ts', 'ProductVideo', `--props=${propsFile}`, ...(chrome ? [`--browser-executable=${chrome}`] : [])];
const bin = path.join(root, 'node_modules', '.bin', 'remotion');
fs.mkdirSync(path.join(root, 'out'), { recursive: true });

const stills = opt('--stills');
if (stills) {
  for (const sec of stills.split(',')) {
    const frame = Math.round(parseFloat(sec) * 30);
    const out = path.join(root, 'out', `${name}-${sec}s.png`);
    execFileSync(bin, ['still', ...common, out, `--frame=${frame}`, '--log=error'], { stdio: 'inherit', cwd: root });
    console.log(out);
  }
} else {
  const out = opt('--out') ?? path.join(root, 'out', `${name}.mp4`);
  execFileSync(bin, ['render', ...common, out, '--codec=h264', '--crf=20', '--log=info'], { stdio: 'inherit', cwd: root });
  console.log('Xong:', out);
}
