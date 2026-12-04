#!/usr/bin/env node
// Đóng gói toàn bộ thư viện động tác, bàn tay 5 ngón & khung xương thành 1 file HTML tĩnh duy nhất:
//   node scripts/build-web.mjs  -> thu-vien-dong-tac.html (mở trực tiếp bằng file:// không cần server)
import esbuild from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const entry = path.join(root, 'src', 'web', 'main.tsx');
const cssPath = path.join(root, 'src', 'web', 'styles.css');
const fontsDir = path.join(root, 'public', 'fonts');
const outHtml = path.join(root, 'thu-vien-dong-tac.html');

// Đọc CSS và nhúng trực tiếp font woff2 dạng base64 để mở file:// offline vẫn đủ font tiếng Việt
let css = fs.readFileSync(cssPath, 'utf8');
css = css.replace(/url\(['"]?\/fonts\/([^'")]+)['"]?\)/g, (full, fname) => {
  const fpath = path.join(fontsDir, fname);
  if (!fs.existsSync(fpath)) return full;
  const b64 = fs.readFileSync(fpath).toString('base64');
  return `url('data:font/woff2;base64,${b64}')`;
});

const result = await esbuild.build({
  entryPoints: [entry],
  bundle: true,
  minify: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  write: false,
  define: {
    'process.env.NODE_ENV': '"production"',
  },
  loader: {
    '.css': 'empty',
  },
});

const jsBundle = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thư Viện Động Tác, Bàn Tay 5 Ngón &amp; Khung Xương Nhân Vật</title>
  <style>${css}</style>
</head>
<body>
  <div id="root"></div>
  <script>${jsBundle}</script>
</body>
</html>
`;

fs.writeFileSync(outHtml, html, 'utf8');
const kb = Math.round(Buffer.byteLength(html, 'utf8') / 1024);
console.log(`Đã tạo web tĩnh: ${outHtml} (${kb} KB)`);
