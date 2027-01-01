// Build the "Menara Senja" / "The Dusk Tower" birthday template.
//   node scripts/build-template-menara.mjs [demoOrigin]
// Output:
//   templates/menara-senja.html       — upload this file in Dashboard → Templates
//   templates/menara-senja-demo.html  — same file with sample data, for quick preview
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcDir = path.join(root, 'scripts', 'template-menara');
const fontDir = path.join(srcDir, 'fonts');
const outDir = path.join(root, 'templates');
const demoOrigin = (process.argv[2] || '').replace(/\/+$/, '');

const font = (name) => fs.readFileSync(path.join(fontDir, name)).toString('base64');
let html = fs.readFileSync(path.join(srcDir, 'src.html'), 'utf8');

for (const [placeholder, file] of [
  ['__FONT_CORMORANT__', 'cormorant-regular.woff2'],
  ['__FONT_CORMORANT_ITALIC__', 'cormorant-italic.woff2'],
  ['__FONT_CAVEAT__', 'caveat.woff2'],
  ['__FONT_MANROPE__', 'manrope.woff2'],
]) {
  if (!html.includes(placeholder)) throw new Error(`Missing placeholder ${placeholder}`);
  html = html.replace(placeholder, font(file));
}

const appJs = fs.readFileSync(path.join(srcDir, 'app.js'), 'utf8');
if (!html.includes('__APP_JS__')) throw new Error('Missing placeholder __APP_JS__');
html = html.replace('__APP_JS__', () => appJs);

const demoData = {
  fields: {
    recipientName: 'Nara',
    senderName: 'Raka',
    message:
      'Selamat ulang tahun, Nara.\nTerima kasih sudah tumbuh menjadi orang yang begitu hangat dan sabar. Semoga tahun ini membawa lebih banyak tawa, keberanian, dan waktu untuk hal-hal yang kamu cintai.\nAku bersyukur bisa menyaksikan perjalananmu.',
    specialDate: '2026-12-31',
    photos: ['/images/friends.jpg', '/images/cake.jpg', '/images/flowers.jpg', '/images/celebration.jpg', '/images/table.jpg', '/images/gift.jpg'],
    hiddenNote: 'Ada satu hal lagi: aku akan selalu ada, bahkan di hari-hari yang biasa saja.',
    voiceNote: '',
    music: 'paper-waltz',
  },
  settings: {
    musicOptions: [
      {
        id: 'paper-waltz',
        name: { id: 'Paper Waltz', en: 'Paper Waltz' },
        url: '/audio/paper-waltz.mp3',
        license: 'Original composition for Gutta Moments, generated with scripts/make_audio.py.',
      },
      {
        id: 'slow-sunday',
        name: { id: 'Slow Sunday', en: 'Slow Sunday' },
        url: '/audio/slow-sunday.mp3',
        license: 'Original composition for Gutta Moments, generated with scripts/make_audio.py.',
      },
    ],
  },
  locale: 'id',
  assetsBase: demoOrigin,
  demo: true,
  recipientName: 'Nara',
  senderName: 'Raka',
  expiresAt: null,
};

const safeJson = JSON.stringify(demoData).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
const bootstrap = `<script>window.__GUTTA_DATA__=${safeJson};</script>`;
if (!/<head[^>]*>/i.test(html)) throw new Error('Template needs a <head> tag');
const demoHtml = html.replace(/<head[^>]*>/i, (m) => `${m}\n${bootstrap}`);

fs.mkdirSync(outDir, { recursive: true });
const mainFile = path.join(outDir, 'menara-senja.html');
const demoFile = path.join(outDir, 'menara-senja-demo.html');
fs.writeFileSync(mainFile, html);
fs.writeFileSync(demoFile, demoHtml);
for (const f of [mainFile, demoFile]) {
  console.log(`${path.relative(root, f)}  ${(fs.statSync(f).size / 1024).toFixed(1)} KB`);
}
