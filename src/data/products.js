// Catalogue VIBRATTO : un produit par marque, photos libres de droits (Unsplash) en attendant vos photos.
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

// Un produit par marque. Photos libres de droits (Unsplash), détourées sur fond blanc quand c'était possible.
// PRIX PROVISOIRES : à remplacer par vos prix réels.
const img = (file) => `produits/${file}.webp`;
const shared = (brand) => [`Marque : ${brand}`, 'Photo indicative : demandez-nous les coloris et tailles en stock', 'Paiement à la livraison, 58 wilayas'];

export const products = [
  {
    id: 'nk01', slug: 'nike-basket-basse-blanche', brand: 'Nike', category: 'baskets', name: 'Basket basse blanche', price: 16900,
    images: [img('nike-basket-blanche')], colors: [C.blanc], sizes: SHOES, isNew: true,
    description: 'Basket basse en blanc avec la virgule Nike noire sur le côté. Une base facile, avec un jean comme avec un jogging.',
    details: shared('Nike'),
  },
  {
    id: 'nb01', slug: 'new-balance-basket-running-rose', brand: 'New Balance', category: 'baskets', name: 'Basket running rose et gris', price: 19900,
    images: [img('new-balance-basket-rose')], colors: [{ name: 'Rose et gris', hex: '#e7a7b4' }], sizes: SHOES, isNew: true,
    description: 'Silhouette running New Balance en rose poudré et gris, semelle blanche épaisse et logo N sur le côté.',
    details: shared('New Balance'),
  },
  {
    id: 'lc01', slug: 'lacoste-basket-daim-vert', brand: 'Lacoste', category: 'baskets', name: 'Basket en daim vert', price: 22900,
    images: [img('lacoste-basket-daim-vert')], colors: [{ name: 'Vert', hex: '#1f5a46' }], sizes: SHOES, isNew: true,
    description: 'Basket Lacoste en daim vert bouteille, semelle blanche et crocodile brodé. Le style tennis, version ville.',
    details: shared('Lacoste'),
  },
  {
    id: 'bl01', slug: 'balenciaga-basket-chaussette', brand: 'Balenciaga', category: 'baskets', name: 'Basket chaussette grise', price: 89000,
    images: [img('balenciaga-basket-chaussette')], colors: [C.gris], sizes: SHOES,
    description: 'Basket Balenciaga à tige chaussette en maille grise et semelle sculptée. Elle se porte avec un pantalon court ou retroussé.',
    details: shared('Balenciaga'),
  },
  {
    id: 'tn01', slug: 'the-north-face-veste-sherpa', brand: 'The North Face', category: 'vestes', name: 'Veste polaire sherpa écrue', price: 34900,
    images: [img('the-north-face-veste-sherpa')], colors: [C.ecru], sizes: TOPS, isNew: true,
    description: 'Veste The North Face en polaire sherpa écrue, zip complet, empiècements lisses aux épaules. Chaude sans être lourde.',
    details: shared('The North Face'),
  },
  {
    id: 'si01', slug: 'stone-island-surchemise-jaune', brand: 'Stone Island', category: 'vestes', name: 'Surchemise jaune à badge', price: 48900,
    images: [img('stone-island-surchemise-jaune')], colors: [{ name: 'Jaune', hex: '#e8c547' }], sizes: TOPS,
    description: 'Surchemise Stone Island jaune avec le badge boussole amovible sur la manche. La pièce qui réveille une tenue noire.',
    details: shared('Stone Island'),
  },
  {
    id: 'mc01', slug: 'moncler-t-shirt-noir', brand: 'Moncler', category: 't-shirts', name: 'T-shirt noir à écusson', price: 39900,
    images: [img('moncler-t-shirt-noir')], colors: [C.noir], sizes: TOPS, isNew: true,
    description: 'T-shirt Moncler noir, col rond, petit écusson sur la poitrine. Sobre, et reconnaissable de près.',
    details: shared('Moncler'),
  },
  {
    id: 'rl01', slug: 'ralph-lauren-casquette-blanche', brand: 'Ralph Lauren', category: 'casquettes', name: 'Casquette blanche Polo', price: 9900,
    images: [img('ralph-lauren-casquette-blanche')], colors: [C.blanc], sizes: CAPS,
    description: 'Casquette Polo Ralph Lauren blanche, cavalier brodé en bleu marine sur le devant, réglable à l’arrière.',
    details: shared('Ralph Lauren'),
  },
];

export const bySlug = (slug) => products.find((p) => p.slug === slug);
export const byId = (id) => products.find((p) => p.id === id);
export const categoryBySlug = (slug) => categories.find((c) => c.slug === slug);
export const inCategory = (slug) => products.filter((p) => p.category === slug);

export const EDITORIAL = {
  hero: '1515909750950-4725e9ca05f9',
  maison: '1697923000243-a06ca122b73a',
  flatlay: '1593030761757-71fae45fa0e7',
};
