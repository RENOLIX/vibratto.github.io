// Tailles, couleurs et petites aides du formulaire produit.

export const SIZE_SETS = {
  vetements: { label: 'Vêtements', hint: 'Vestes, t-shirts, sweats', sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'] },
  pantalons: { label: 'Pantalons', hint: 'Tour de taille (28 à 38) ou taille française (40 à 48)', sizes: ['28', '29', '30', '31', '32', '33', '34', '36', '38', '40', '42', '44', '46', '48'] },
  pointures: { label: 'Pointures', hint: 'Baskets, chaussures', sizes: ['38', '39', '40', '41', '42', '43', '44', '45', '46', '47'] },
  unique: { label: 'Taille unique', hint: 'Casquettes, accessoires', sizes: ['Unique'] },
};

/** Trie les tailles dans l'ordre du jeu choisi, les tailles ajoutées à la main à la fin. */
export function orderSizes(sizes, type) {
  const ref = SIZE_SETS[type]?.sizes || [];
  return [...sizes].sort((a, b) => {
    const ia = ref.indexOf(a);
    const ib = ref.indexOf(b);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    const na = parseFloat(a.replace(',', '.'));
    const nb = parseFloat(b.replace(',', '.'));
    return Number.isNaN(na) || Number.isNaN(nb) ? a.localeCompare(b, 'fr') : na - nb;
  });
}

// Palette rapide (clic = couleur ajoutée)
export const PALETTE = [
  { name: 'Noir', hex: '#121212' }, { name: 'Blanc', hex: '#f5f4f0' }, { name: 'Écru', hex: '#e9e2d3' },
  { name: 'Beige', hex: '#d6c4a4' }, { name: 'Camel', hex: '#b98b56' }, { name: 'Marron', hex: '#5c3b24' },
  { name: 'Gris', hex: '#8d8f93' }, { name: 'Anthracite', hex: '#3a3b3e' }, { name: 'Bleu marine', hex: '#1d2433' },
  { name: 'Bleu', hex: '#2f5d9e' }, { name: 'Bleu ciel', hex: '#a9c7e3' }, { name: 'Vert kaki', hex: '#5f6340' },
  { name: 'Vert', hex: '#2f6b45' }, { name: 'Bordeaux', hex: '#5e1f2a' }, { name: 'Rouge', hex: '#b3262e' },
  { name: 'Rose', hex: '#e3a7b4' }, { name: 'Jaune', hex: '#e8c547' }, { name: 'Orange', hex: '#df7a2e' },
];

// Noms de couleur en français (et quelques noms courants) -> teinte. Tapez « vert foncé », « bleu nuit »…
const NAMES = {
  noir: '#121212', blanc: '#f5f4f0', 'blanc casse': '#efebe2', ecru: '#e9e2d3', ivoire: '#f2ecdc', creme: '#f1e6cf',
  beige: '#d6c4a4', sable: '#c8b594', camel: '#b98b56', cognac: '#9a5a32', caramel: '#a86a33', taupe: '#8b7d6b',
  marron: '#5c3b24', chocolat: '#3f2618', brun: '#4f3322', gris: '#8d8f93', 'gris clair': '#c9cacc', 'gris fonce': '#55575b',
  'gris chine': '#a3a4a6', anthracite: '#3a3b3e', argent: '#b8babd', argente: '#b8babd', or: '#c6a45a', dore: '#c6a45a',
  bleu: '#2f5d9e', 'bleu marine': '#1d2433', marine: '#1d2433', 'bleu nuit': '#1b2236', 'bleu ciel': '#a9c7e3',
  'bleu clair': '#9fc0e0', 'bleu fonce': '#1f3557', 'bleu roi': '#2546a8', indigo: '#2c3a55', denim: '#4a6488',
  jean: '#4a6488', azur: '#7f9bb8', turquoise: '#3fb1a8', vert: '#2f6b45', 'vert fonce': '#1f4a30', 'vert clair': '#8cc49a',
  kaki: '#5f6340', 'vert kaki': '#5f6340', olive: '#6b6a3a', 'vert olive': '#6b6a3a', menthe: '#9ad6bf', sapin: '#1e3d2f',
  rouge: '#b3262e', bordeaux: '#5e1f2a', grenat: '#6b1e2b', brique: '#9c4a35', rose: '#e3a7b4', 'rose pale': '#efcfd5',
  fuchsia: '#c2336f', corail: '#e3735e', orange: '#df7a2e', rouille: '#9e4b26', jaune: '#e8c547', moutarde: '#c99a2e',
  violet: '#5b3f87', mauve: '#a387b3', lilas: '#c3aed6', prune: '#5a2a45', black: '#121212', white: '#f5f4f0',
  grey: '#8d8f93', gray: '#8d8f93', navy: '#1d2433', blue: '#2f5d9e', green: '#2f6b45', red: '#b3262e', brown: '#5c3b24',
};

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9#\s]/g, ' ').replace(/\s+/g, ' ').trim();

/** Trouve la teinte d'un nom de couleur ; null si inconnu. */
export function colorFromName(name) {
  const n = norm(name || '');
  if (!n) return null;
  if (/^#[0-9a-f]{6}$/.test(n)) return n;
  if (NAMES[n]) return NAMES[n];
  // « veste bleu marine délavé » -> on cherche l'expression connue la plus longue contenue dans le nom
  const hit = Object.keys(NAMES).filter((k) => ` ${n} `.includes(` ${k} `)).sort((a, b) => b.length - a.length)[0];
  if (hit) return NAMES[hit];
  // nom de couleur CSS (navy, olive, teal…)
  const probe = new Option().style;
  probe.color = n.replace(/\s/g, '');
  if (probe.color) {
    const c = document.createElement('canvas').getContext('2d');
    c.fillStyle = probe.color;
    return c.fillStyle.startsWith('#') ? c.fillStyle : null;
  }
  return null;
}

export const slugify = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
