/* Puts the site together in dist/: own code as it is, the 3D engine and the fonts from npm. Nothing is bundled or minified. */
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
cpSync('public', 'dist', { recursive: true });
cpSync('src', 'dist', { recursive: true, filter: f => !f.replaceAll('\\', '/').startsWith('src/world') });
// world.js is long, so it is kept in numbered parts.
writeFileSync('dist/js/world.js', readdirSync('src/world').sort().map(f => readFileSync('src/world/' + f, 'utf8')).join(''));

mkdirSync('dist/vendor'); mkdirSync('dist/fonts');
cpSync('node_modules/three/build/three.min.js', 'dist/vendor/three-0.149.0.min.js');
cpSync('node_modules/three/LICENSE', 'dist/vendor/three-LICENSE.txt');
let css = '/* Lilita One and Nunito, SIL Open Font License, see the licence files next to them. */\n';
for (const [family, pack, weights] of [['Lilita One', 'lilita-one', [400]], ['Nunito', 'nunito', [700, 800, 900]]]) {
  cpSync(`node_modules/@fontsource/${pack}/LICENSE`, `dist/fonts/${pack}-LICENSE.txt`);
  for (const w of weights) {
    const f = `${pack}-latin-${w}-normal.woff2`; cpSync(`node_modules/@fontsource/${pack}/files/${f}`, 'dist/fonts/' + f);
    css += `@font-face{font-family:"${family}";font-weight:${w};font-style:normal;font-display:swap;src:url(/fonts/${f}) format("woff2")}\n`;
  }
}
writeFileSync('dist/css/fonts.css', css);
