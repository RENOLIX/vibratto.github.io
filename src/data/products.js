// Catalogue VIBRATTO. Prix en dinars algériens (DA).

export const photo = (id, w = 900, h) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=78`;

export const srcSet = (id, ratio = 1.25) =>
  [400, 700, 1000, 1400].map((w) => `${photo(id, w, Math.round(w * ratio))} ${w}w`).join(', ');

export const categories = [ // catégories par défaut, remplacées par celles de l'admin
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


// Catalogue vivant : rempli depuis Firebase (collections products et categories, voir lib/catalog.js).
// Les tableaux sont mis à jour sur place, les pages se redessinent via useCatalog().
export const products = [];
export const DEFAULT_CATEGORIES = categories.map((c) => ({ ...c }));

export const bySlug = (slug) => products.find((p) => p.slug === slug);
export const byId = (id) => products.find((p) => p.id === id);
export const categoryBySlug = (slug) => categories.find((c) => c.slug === slug);
export const inCategory = (slug) => products.filter((p) => p.category === slug);

// Stock : stock[taille] = quantité. Sans suivi de stock (champ absent), la pièce reste disponible.
export const hasStockTracking = (p) => p.stock && typeof p.stock === 'object' && Object.keys(p.stock).length > 0;
export const stockOf = (p, size) => (hasStockTracking(p) ? Math.max(0, Number(p.stock[size]) || 0) : Infinity);
export const totalStock = (p) => (hasStockTracking(p) ? p.sizes.reduce((s, z) => s + stockOf(p, z), 0) : Infinity);
export const isSoldOut = (p) => totalStock(p) === 0;

export const EDITORIAL = {
  hero: '1515909750950-4725e9ca05f9',
  maison: '1697923000243-a06ca122b73a',
  flatlay: '1593030761757-71fae45fa0e7',
};
