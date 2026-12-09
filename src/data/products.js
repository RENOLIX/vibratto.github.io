// Catalogue VIBRATTO : DONNÉES DE DÉMONSTRATION. Photos Unsplash provisoires (certaines montrent
// des marques : à remplacer par les photos maison), compositions et descriptions indicatives.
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

export const products = [
  // ---------- Vestes ----------
  {
    id: 'v01', slug: 'blazer-croise-onyx', category: 'vestes', name: 'Blazer croisé Onyx', price: 32900,
    images: ['1592878849122-facb97520f9e', '1617127365659-c47fa864d8bc'], colors: [C.noir, C.anthracite], sizes: TOPS, isNew: true,
    description: 'Six boutons, revers en pointe, épaules construites mais souples. Le blazer qui fait le costume, porté avec un pantalon tailleur ou un jean brut.',
    details: ['Laine mélangée 70 %, polyester 30 %', 'Doublure satinée noire', 'Coupe ajustée, longueur classique', 'Nettoyage à sec'],
  },
  {
    id: 'v02', slug: 'blouson-cuir-nero', category: 'vestes', name: 'Blouson cuir Nero', price: 34900,
    images: ['1551028719-00167b16eac5', '1520975954732-35dd22299614'], colors: [C.noir], sizes: TOPS, isNew: true,
    description: 'Cuir d’agneau pleine fleur, zips métal brossé, col montant. Il se patine avec vous.',
    details: ['Cuir d’agneau pleine fleur', 'Zips métal brossé', 'Deux poches zippées, une poche intérieure', 'Entretien chez un spécialiste cuir'],
  },
  {
    id: 'v03', slug: 'veste-jean-brut', category: 'vestes', name: 'Veste en jean Brut', price: 12900,
    images: ['1611312449408-fcece27cdbb7', '1516257984-b1b4d707412e'], colors: [C.indigo], sizes: TOPS,
    description: 'Denim 14 oz non lavé, boutons métal frappés. Elle prend votre forme après quelques semaines.',
    details: ['Denim coton 14 oz', 'Boutons métal frappés', 'Coupe droite', 'Lavage à froid, sur l’envers'],
  },
  {
    id: 'v04', slug: 'costume-trois-pieces-minuit', category: 'vestes', name: 'Costume trois pièces Minuit', price: 39900,
    images: ['1594938298603-c8148c4dae35', '1617137968427-85924c800a22'], colors: [C.marine], sizes: TOPS,
    description: 'Veste, gilet et pantalon dans un bleu nuit profond. Pour les mariages, les signatures et les grands soirs.',
    details: ['Veste, gilet et pantalon', 'Laine mélangée', 'Pantalon à ourlet libre, retouche possible', 'Nettoyage à sec'],
  },
  {
    id: 'v05', slug: 'bomber-cognac', category: 'vestes', name: 'Bomber Cognac', price: 16900,
    images: ['1591047139829-d91aecb6caea', '1580657018950-c7f7d6a6d990'], colors: [C.cognac, C.noir], sizes: TOPS,
    description: 'Le bomber en version adulte : toucher daim, bord-côtes fines, aucune inscription.',
    details: ['Suédine douce', 'Bord-côtes en maille fine', 'Doublure légère', 'Lavage délicat à 30 °C'],
  },
  {
    id: 'v06', slug: 'veste-col-mouton-atlas', category: 'vestes', name: 'Veste col mouton Atlas', price: 27900,
    images: ['1559551409-dadc959f76b8', '1548126032-079a0fb0099d'], colors: [C.noir, C.cognac], sizes: TOPS,
    description: 'Col et doublure façon mouton retourné. Faite pour les soirées d’hiver à Sétif comme à Tizi.',
    details: ['Extérieur effet cuir', 'Doublure peluche chaude', 'Fermeture zip + pressions', 'Nettoyage spécialisé'],
  },

  // ---------- Pantalons ----------
  {
    id: 'p01', slug: 'pantalon-tailleur-ardoise', category: 'pantalons', name: 'Pantalon tailleur Ardoise', price: 9900,
    images: ['1584865288642-42078afe6942'], colors: [C.noir, C.anthracite], sizes: PANTS, isNew: true,
    description: 'Taille mi-haute, pli marqué, jambe fuselée. Avec un blazer ou une simple paire de baskets blanches.',
    details: ['Polyester / viscose, tombé fluide', 'Pli permanent', 'Ourlet 2 cm, retouche facile', 'Lavage à 30 °C'],
  },
  {
    id: 'p02', slug: 'chino-sable', category: 'pantalons', name: 'Chino Sable', price: 7900,
    images: ['1473966968600-fa801b869a1a'], colors: [C.sable, C.noir], sizes: PANTS,
    description: 'Le chino qu’on remet tous les jours : twill de coton légèrement stretch, coupe droite ajustée.',
    details: ['Twill coton 98 %, élasthanne 2 %', 'Coupe droite ajustée', 'Poches italiennes', 'Lavage à 30 °C'],
  },
  {
    id: 'p03', slug: 'jean-droit-indigo', category: 'pantalons', name: 'Jean droit Indigo', price: 8900,
    images: ['1624378439575-d8705ad7ae80', '1604176354204-9268737828e4'], colors: [C.indigo], sizes: PANTS,
    description: 'Indigo profond, coupe droite, surpiqûres ton sur ton. Le jean qui va avec tout le reste de la boutique.',
    details: ['Denim coton 12 oz', 'Coupe droite', 'Rivets métal brossé', 'Lavage à froid, sur l’envers'],
  },
  {
    id: 'p04', slug: 'jean-slim-carbone', category: 'pantalons', name: 'Jean slim Carbone', price: 8900,
    images: ['1718252540558-7b383b52642e', '1718252540617-6ecda2b56b57'], colors: [C.noir], sizes: PANTS, isNew: true,
    description: 'Noir carbone qui ne grise pas au lavage. Slim sans être serré.',
    details: ['Denim stretch teint en profondeur', 'Coupe slim', 'Lavage à froid'],
  },
  {
    id: 'p05', slug: 'jean-delave-azur', category: 'pantalons', name: 'Jean délavé Azur', price: 8400,
    images: ['1506629082955-511b1aa562c8', '1605518216938-7c31b7b14ad0'], colors: [C.azur], sizes: PANTS,
    description: 'Délavage clair fait à la pierre, coupe décontractée. Pour l’été et les t-shirts blancs.',
    details: ['Denim coton délavé pierre', 'Coupe décontractée', 'Lavage à 30 °C'],
  },

  // ---------- T-shirts ----------
  {
    id: 't01', slug: 't-shirt-essentiel-blanc', category: 't-shirts', name: 'T-shirt Essentiel Blanc', price: 3900,
    images: ['1521572163474-6864f9cf17ab', '1581655353564-df123a1eb820'], colors: [C.blanc], sizes: TOPS,
    description: 'Le blanc parfait : jersey 220 g, col côtelé serré qui garde sa forme lavage après lavage.',
    details: ['Coton peigné 220 g/m²', 'Col côtelé renforcé', 'Coupe droite', 'Lavage à 30 °C'],
  },
  {
    id: 't02', slug: 't-shirt-lourd-noir', category: 't-shirts', name: 'T-shirt Lourd Noir', price: 4400,
    images: ['1571455786673-9d9d6c194f90', '1610502778270-c5c6f4c7d575'], colors: [C.noir], sizes: TOPS, isNew: true,
    description: 'Coton 260 g, épaules tombantes, noir qui reste noir. Il se porte seul.',
    details: ['Coton 260 g/m²', 'Coupe légèrement oversize', 'Lavage à 30 °C sur l’envers'],
  },
  {
    id: 't03', slug: 't-shirt-col-rond-ecru', category: 't-shirts', name: 'T-shirt col rond Écru', price: 3900,
    images: ['1586790170083-2f9ceadc732d', '1618677603286-0ec56cb6e1b5'], colors: [C.ecru, C.blanc], sizes: TOPS,
    description: 'Un blanc cassé plus chaud que le blanc, plus doux sous une veste.',
    details: ['Coton peigné 220 g/m²', 'Col rond côtelé', 'Lavage à 30 °C'],
  },
  {
    id: 't04', slug: 't-shirt-signature-v', category: 't-shirts', name: 'T-shirt Signature V', price: 4900,
    images: ['1618354691373-d851c5c3a990'], colors: [C.noir], sizes: TOPS,
    description: 'Le V brodé ton sur ton à la poitrine, discret. La seule signature que nous mettons.',
    details: ['Coton 240 g/m²', 'Broderie ton sur ton', 'Lavage à 30 °C sur l’envers'],
  },
  {
    id: 't05', slug: 'sweat-craie', category: 't-shirts', name: 'Sweat Craie', price: 6900,
    images: ['1620799140408-edc6dcb6d633'], colors: [C.blanc, C.gris], sizes: TOPS,
    description: 'Molleton gratté à l’intérieur, blanc craie. Le sweat des week-ends.',
    details: ['Molleton coton 340 g/m²', 'Intérieur gratté', 'Lavage à 30 °C'],
  },

  // ---------- Baskets ----------
  {
    id: 'b01', slug: 'basket-cuir-blanc-lunaire', category: 'baskets', name: 'Basket cuir Lunaire', price: 14900,
    images: ['1544441892-794166f1e3be'], colors: [C.blanc], sizes: SHOES, isNew: true,
    description: 'Cuir lisse blanc, semelle cousue, profil bas. La basket qui va avec un costume.',
    details: ['Tige cuir de vachette lisse', 'Semelle caoutchouc cousue', 'Doublure cuir', 'Nettoyer au chiffon humide'],
  },
  {
    id: 'b02', slug: 'basket-runner-fumee', category: 'baskets', name: 'Runner Fumée', price: 13900,
    images: ['1588361861040-ac9b1018f6d5'], colors: [C.gris], sizes: SHOES,
    description: 'Mesh respirant et suède gris fumée, semelle légère. Pour marcher toute la journée.',
    details: ['Mesh + suède', 'Semelle EVA légère', 'Lacets plats', 'Brosse à suède conseillée'],
  },
  {
    id: 'b03', slug: 'basket-minimal-ivoire', category: 'baskets', name: 'Basket Minimal ivoire', price: 12900,
    images: ['1780824947013-dc7e01284025'], colors: [C.ecru, C.blanc], sizes: SHOES,
    description: 'Cuir ivoire, doublure cognac, œillets métal. Un détail chaud dans une silhouette nette.',
    details: ['Cuir synthétique premium', 'Semelle caoutchouc', 'Nettoyer au chiffon humide'],
  },
  {
    id: 'b04', slug: 'basket-aero-gris-perle', category: 'baskets', name: 'Aéro Gris perle', price: 15900,
    images: ['1491553895911-0055eca6402d'], colors: [C.gris], sizes: SHOES, isNew: true,
    description: 'Silhouette de course, gris perle, amorti généreux. Le confort sans le look de salle de sport.',
    details: ['Tige maille technique', 'Amorti mousse', 'Languette rembourrée'],
  },

  // ---------- Casquettes ----------
  {
    id: 'c01', slug: 'casquette-gris-chine', category: 'casquettes', name: 'Casquette Gris chiné', price: 2900,
    images: ['1521369909029-2afed882baee'], colors: [C.gris], sizes: CAPS,
    description: 'Coton lavé gris chiné, visière courbée, boucle métal à l’arrière.',
    details: ['Coton lavé', 'Six panneaux', 'Boucle métal réglable'],
  },
  {
    id: 'c02', slug: 'casquette-blanc-optique', category: 'casquettes', name: 'Casquette Blanc optique', price: 2900,
    images: ['1622445275576-721325763afe', '1622445275463-afa2ab738c34'], colors: [C.blanc], sizes: CAPS, isNew: true,
    description: 'Blanche, nette, sans inscription. Avec un t-shirt blanc, c’est tout.',
    details: ['Coton sergé', 'Six panneaux', 'Boucle métal réglable'],
  },
  {
    id: 'c03', slug: 'casquette-noir-profond', category: 'casquettes', name: 'Casquette Noir profond', price: 3200,
    images: ['1531891437562-4301cf35b7e4', '1542529727-24cb357c57d2'], colors: [C.noir], sizes: CAPS,
    description: 'Noir profond, V brodé ton sur ton sur le côté.',
    details: ['Coton sergé', 'Broderie ton sur ton', 'Boucle métal réglable'],
  },
  {
    id: 'c04', slug: 'casquette-bleu-glacier', category: 'casquettes', name: 'Casquette Bleu glacier', price: 2900,
    images: ['1534215754734-18e55d13e346'], colors: [C.glacier], sizes: CAPS,
    description: 'Un bleu très pâle, presque gris. La seule couleur que nous nous autorisons cet été.',
    details: ['Coton lavé', 'Six panneaux', 'Boucle métal réglable'],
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
