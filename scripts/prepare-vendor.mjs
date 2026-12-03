import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const vendorDir = path.join(root, 'public/demo/vendor');
const vendorFilesDir = path.join(vendorDir, 'files');
fs.mkdirSync(vendorFilesDir, { recursive: true });

// 1. Self-hosted Lucide UMD for demo iframe
fs.copyFileSync(
  path.join(root, 'node_modules/lucide/dist/umd/lucide.min.js'),
  path.join(vendorDir, 'lucide.min.js')
);

// 2. Self-hosted Geist Variable (latin + latin-ext) for demo iframe
const geistSrc = path.join(root, 'node_modules/@fontsource-variable/geist/files');
for (const file of ['geist-latin-wght-normal.woff2', 'geist-latin-ext-wght-normal.woff2']) {
  fs.copyFileSync(path.join(geistSrc, file), path.join(vendorFilesDir, file));
}

const geistCss = `/* Geist Variable self-hosted (latin + latin-ext) */
@font-face {
  font-family: 'Geist Variable';
  font-style: normal;
  font-display: swap;
  font-weight: 100 900;
  src: url('./files/geist-latin-ext-wght-normal.woff2') format('woff2-variations');
  unicode-range: U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;
}
@font-face {
  font-family: 'Geist Variable';
  font-style: normal;
  font-display: swap;
  font-weight: 100 900;
  src: url('./files/geist-latin-wght-normal.woff2') format('woff2-variations');
  unicode-range: U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;
}
`;
fs.writeFileSync(path.join(vendorDir, 'geist.css'), geistCss, 'utf8');

// 3. Generate optimized 1200x630 Open Graph cover image
await sharp(path.join(root, 'src/assets/hero-zapateria-pos.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'centre' })
  .jpeg({ quality: 82, progressive: true })
  .toFile(path.join(root, 'public/og-cover.jpg'));

console.log('Demo vendor assets and og-cover.jpg prepared successfully.');
