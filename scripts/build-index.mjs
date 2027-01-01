// Build a single, self-contained index.html for GUTTA MOMENTS (landing page only).
// The greeting animation template is NOT embedded here. Admins add templates later.
// Run: node scripts/build-index.mjs
// Sources: scripts/index/style.css, scripts/index/body.html, scripts/index/app.js, public/images/*
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const part = (name) => readFile(path.join(root, 'scripts/index', name), 'utf8');

const IMAGES = {
  cake: 'cake.jpg',
  table: 'table.jpg',
  flowers: 'flowers.jpg',
  friends: 'friends.jpg',
  gift: 'gift.jpg',
  celebration: 'celebration.jpg',
};

const assets = {};
for (const [key, file] of Object.entries(IMAGES)) {
  const buf = await sharp(path.join(root, 'public/images', file))
    .resize({ width: 900, withoutEnlargement: true })
    .jpeg({ quality: 72, mozjpeg: true })
    .toBuffer();
  assets[key] = 'data:image/jpeg;base64,' + buf.toString('base64');
}

const [css, body, js] = await Promise.all([part('style.css'), part('body.html'), part('app.js')]);

const page = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#172033">
<title>Gutta Moments — Small Moments, Meaningful Memories.</title>
<meta name="description" content="Greeting digital interaktif untuk ulang tahun, hari jadi, kelulusan, dan setiap momen yang layak dikenang. Dibuat dengan sungguh-sungguh di Indonesia.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='32' fill='%23c5a46a'/%3E%3Ctext x='32' y='45' font-family='Georgia,serif' font-style='italic' font-size='40' text-anchor='middle' fill='%23172033'%3EG%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
${css}
</style>
<noscript><style>.reveal{opacity:1;transform:none}</style></noscript>
</head>
<body>
${body}
<script>
${js}
</script>
</body>
</html>
`;

const out = page.replace('__ASSETS_JSON__', () => JSON.stringify(assets));

await writeFile(path.join(root, 'index.html'), out);
console.log('index.html written:', (Buffer.byteLength(out) / 1024).toFixed(0) + ' KB');
