// Détoure le logo VIBRATTO : retire le fond clair (flood-fill depuis les bords),
// garde l'anticrénelage par dé-mélange avec la couleur du fond, puis recadre.
import sharp from 'sharp';

const [src, outDir] = process.argv.slice(2);
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;
const px = (x, y) => (y * W + x) * 4;

// Couleur du fond : moyenne des coins
let br = 0, bg = 0, bb = 0, n = 0;
for (const [x0, y0] of [[0, 0], [W - 12, 0], [0, H - 12], [W - 12, H - 12]])
  for (let y = y0; y < y0 + 12; y++) for (let x = x0; x < x0 + 12; x++) { const k = px(x, y); br += data[k]; bg += data[k + 1]; bb += data[k + 2]; n++; }
const B = [br / n, bg / n, bb / n];
const dist = (k) => Math.hypot(data[k] - B[0], data[k + 1] - B[1], data[k + 2] - B[2]);
console.log('fond', B.map(Math.round), W, H);

// Flood-fill du fond connecté aux bords
const isBg = new Uint8Array(W * H);
const stack = [];
for (let x = 0; x < W; x++) stack.push([x, 0], [x, H - 1]);
for (let y = 0; y < H; y++) stack.push([0, y], [W - 1, y]);
const T = 26;
while (stack.length) {
  const [x, y] = stack.pop();
  if (x < 0 || y < 0 || x >= W || y >= H) continue;
  const i = y * W + x;
  if (isBg[i] || dist(i * 4) > T) continue;
  isBg[i] = 1;
  stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
}
// Les petites contre-formes fermées (intérieur du O, du B, du A…) très proches du fond
for (let i = 0; i < W * H; i++) if (!isBg[i] && dist(i * 4) < 9) isBg[i] = 1;

const out = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, k = i * 4;
  if (isBg[i]) { out[k + 3] = 0; continue; }
  // pixel de bord (voisin du fond) : alpha selon l'écart au fond, couleur dé-mélangée
  let edge = false;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const xx = x + dx, yy = y + dy;
    if (xx >= 0 && yy >= 0 && xx < W && yy < H && isBg[yy * W + xx]) edge = true;
  }
  let a = 1;
  if (edge) a = Math.min(1, Math.max(0, dist(k) / 90));
  for (let c = 0; c < 3; c++) {
    const f = a > 0.02 ? (data[k + c] - (1 - a) * B[c]) / a : data[k + c];
    out[k + c] = Math.max(0, Math.min(255, Math.round(f)));
  }
  out[k + 3] = Math.round(a * 255);
}

const full = sharp(out, { raw: { width: W, height: H, channels: 4 } });
await full.clone().png().toFile(`${outDir}/_full.png`);
await sharp(`${outDir}/_full.png`).trim({ threshold: 1 }).png().toFile(`${outDir}/vibratto-logo.png`);

// Version claire pour fonds sombres : le noir devient blanc cassé, le gris argent reste
const inv = Buffer.from(out);
for (let k = 0; k < inv.length; k += 4) {
  const r = inv[k], g = inv[k + 1], b = inv[k + 2];
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  const l = (r + g + b) / 3;
  const y = Math.floor(k / 4 / W);
  const lim = y > 335 ? 200 : 70; // texte : tout le gris ; V : seulement le noir (le V argent reste)
  if (l < lim && sat < 34) { inv[k] = inv[k + 1] = inv[k + 2] = Math.round(248 - l * 0.25); }
}
await sharp(inv, { raw: { width: W, height: H, channels: 4 } }).png().toFile(`${outDir}/_inv.png`);
await sharp(`${outDir}/_inv.png`).trim({ threshold: 1 }).png().toFile(`${outDir}/vibratto-logo-light.png`);
console.log('ok');

// Variante « enseigne » pour le mur sombre du site : le V reste tel quel (noir + argent, rétroéclairé
// par la LED), seul le texte VIBRATTO / CLOTHING passe en blanc cassé pour rester lisible.
const sign = Buffer.from(out);
for (let k = 0; k < sign.length; k += 4) {
  const y = Math.floor(k / 4 / W);
  if (y <= 335) continue;
  const r = sign[k], g = sign[k + 1], b = sign[k + 2];
  const l = (r + g + b) / 3;
  if (Math.max(r, g, b) - Math.min(r, g, b) < 34 && l < 200) { sign[k] = sign[k + 1] = sign[k + 2] = Math.round(240 - l * 0.2); }
}
await sharp(sign, { raw: { width: W, height: H, channels: 4 } }).png().toFile(`${outDir}/_sign.png`);
await sharp(`${outDir}/_sign.png`).trim({ threshold: 1 }).png().toFile(`${outDir}/vibratto-logo-sign.png`);
console.log('sign ok');
