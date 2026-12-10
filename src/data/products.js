// Catalogue VIBRATTO. Prix en dinars algériens (DA).
// Prix en dinars algériens (DA).

export const photo = (id, w = 900, h) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=78`;

export const srcSet = (id, ratio = 1.25) =>
  [400, 700, 1000, 1400].map((w) => `${photo(id, w, Math.round(w * ratio))} ${w}w`).join(', ');

export const categories = [
  {
    slug: 'vestes',
    name: 'Vestes',
    title: 'Vestes & blazers',
    line: 'Blazers croisés, cuir, denim brut. La pièce qui tient la silhouette.',
    image: '1551028719-00167b16eac5',
  },
  {
    slug: 'pantalons',
    name: 'Pantalons',
    title: 'Pantalons',
    line: 'Tailleurs, chinos et jeans coupés droit, pour tomber juste sur la chaussure.',
    image: '1604176354204-9268737828e4',
  },
  {
    slug: 't-shirts',
    name: 'T-shirts',
    title: 'T-shirts & sweats',
    line: 'Coton épais, col qui ne se déforme pas. Blanc, noir, écru.',
    image: '1610502778270-c5c6f4c7d575',
  },
  {
    slug: 'baskets',
    name: 'Baskets',
    title: 'Baskets',
    line: 'Cuir lisse et semelles nettes. Blanches, grises, sans logo criard.',
    image: '1588361861040-ac9b1018f6d5',
  },
  {
    slug: 'casquettes',
    name: 'Casquettes',
    title: 'Casquettes',
    line: 'Six panneaux, visière courbée, boucle métal. La touche finale.',
    image: '1521369909029-2afed882baee',
  },
];

const C = {
  noir: { name: 'Noir', hex: '#121212' },
  blanc: { name: 'Blanc', hex: '#f5f4f0' },
  ecru: { name: 'Écru', hex: '#e9e2d3' },
  gris: { name: 'Gris', hex: '#8d8f93' },
  anthracite: { name: 'Anthracite', hex: '#3a3b3e' },
  marine: { name: 'Bleu nuit', hex: '#1d2433' },
  indigo: { name: 'Indigo', hex: '#2c3a55' },
  sable: { name: 'Sable', hex: '#c8b594' },
  cognac: { name: 'Cognac', hex: '#9a5a32' },
  glacier: { name: 'Glacier', hex: '#a9c3d3' },
  azur: { name: 'Azur délavé', hex: '#7f9bb8' },
};

const TOPS = ['S', 'M', 'L', 'XL', 'XXL'];
const PANTS = ['38', '40', '42', '44', '46', '48'];
const SHOES = ['40', '41', '42', '43', '44', '45'];
const CAPS = ['Unique'];

// Catalogue vide : ajoutez ici vos produits (voir README pour le format).
export const products = [];

export const bySlug = (slug) => products.find((p) => p.slug === slug);
export const byId = (id) => products.find((p) => p.id === id);
export const categoryBySlug = (slug) => categories.find((c) => c.slug === slug);
export const inCategory = (slug) => products.filter((p) => p.category === slug);

export const EDITORIAL = {
  hero: '1515909750950-4725e9ca05f9',
  maison: '1697923000243-a06ca122b73a',
  flatlay: '1593030761757-71fae45fa0e7',
};
