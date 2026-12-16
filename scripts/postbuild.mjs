// Après « vite build » : prépare dist/ pour GitHub Pages ET pour Google.
//
// - 404.html : copie de index.html, l'application React lit l'URL et affiche la bonne page.
// - Une vraie page HTML par adresse (accueil, boutique, contact, chaque catégorie, CHAQUE PRODUIT),
//   pour que Google reçoive « 200 » (et non 404), avec son propre titre, sa description,
//   ses mots-clés, son adresse officielle (canonical), sa carte de partage et ses données structurées.
// - Les photos produits (stockées dans Firestore) sont écrites en vrais fichiers /img/produit/... (Google Images).
// - sitemap.xml (avec photos et dates) et robots.txt sont régénérés à partir du catalogue en ligne.
//
// Le catalogue est lu dans Firestore à chaque build : relancer « npm run build » (ou l'action GitHub
// quotidienne) après avoir ajouté des produits dans l'admin.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { firebaseConfig } from '../src/firebase-config.js';

const SITE = 'https://vibratto.store';
const BRAND = 'VIBRATTO Clothing';
const DEFAULT_IMAGE = `${SITE}/brand/vibratto-logo-v2.png`;
const FIRESTORE = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;

const BASE_KEYWORDS = ['vêtements homme Algérie', 'boutique homme en ligne', 'prêt-à-porter homme',
  'mode homme Alger', 'paiement à la livraison', 'livraison 58 wilayas', 'VIBRATTO'];

const CATEGORY_SEO = {
  vestes: {
    description: 'Vestes homme, blazers, bombers et vestes en cuir chez VIBRATTO. Livraison dans les 58 wilayas d\'Algérie, paiement à la livraison.',
    keywords: ['veste homme', 'veste homme Algérie', 'blazer homme', 'bomber homme', 'veste cuir homme', 'veste de marque homme'],
  },
  pantalons: {
    description: 'Pantalons homme : chinos, jeans, cargos et pantalons de tailleur coupés droit. Livraison 58 wilayas, paiement à la livraison.',
    keywords: ['pantalon homme', 'pantalon homme Algérie', 'chino homme', 'jean homme', 'pantalon cargo homme', 'pantalon de marque'],
  },
  't-shirts': {
    description: 'T-shirts et sweats homme en coton épais : blanc, noir, écru, oversize. Livraison 58 wilayas, paiement à la livraison.',
    keywords: ['t-shirt homme', 't-shirt homme Algérie', 'sweat homme', 'sweat-shirt oversize', 'hoodie homme', 't-shirt de marque'],
  },
  baskets: {
    description: 'Baskets et sneakers homme : Nike, Amiri et plus. Livraison 58 wilayas, paiement à la livraison.',
    keywords: ['baskets homme', 'sneakers homme Algérie', 'chaussures homme', 'basket Nike homme', 'sneakers de marque', 'baskets Alger'],
  },
  casquettes: {
    description: 'Casquettes homme six panneaux, visière courbée, de marque. Livraison 58 wilayas, paiement à la livraison.',
    keywords: ['casquette homme', 'casquette Algérie', 'casquette de marque', 'casquette Lacoste', 'accessoires homme'],
  },
};

const FALLBACK_CATEGORIES = [
  { slug: 'vestes', name: 'Vestes', title: 'Vestes & blazers' },
  { slug: 'pantalons', name: 'Pantalons', title: 'Pantalons' },
  { slug: 't-shirts', name: 'T-shirts', title: 'T-shirts & sweats' },
  { slug: 'baskets', name: 'Baskets', title: 'Baskets' },
  { slug: 'casquettes', name: 'Casquettes', title: 'Casquettes' },
];

// ---------- Lecture Firestore (API REST publique, mêmes règles que le site) ----------
const val = (f) => {
  if (!f) return null;
  const [k, x] = Object.entries(f)[0];
  if (k === 'arrayValue') return (x.values || []).map(val);
  if (k === 'mapValue') return Object.fromEntries(Object.entries(x.fields || {}).map(([a, b]) => [a, val(b)]));
  if (k === 'nullValue') return null;
  return x;
};
// Réessaie 3 fois (coupures réseau passagères)
async function retry(fn, tries = 3) {
  for (let i = 1; ; i += 1) {
    try { const r = await fn(); if (r.ok || r.status < 500 || i >= tries) return r; } catch (e) { if (i >= tries) throw e; }
    await new Promise((ok) => setTimeout(ok, 1500 * i));
  }
}
async function list(name) {
  const out = [];
  let token = '';
  do {
    const res = await retry(() => fetch(`${FIRESTORE}/${name}?pageSize=300${token ? `&pageToken=${token}` : ''}`));
    if (!res.ok) throw new Error(`${name} : HTTP ${res.status}`);
    const json = await res.json();
    for (const d of json.documents || []) {
      out.push({ _id: d.name.split('/').pop(), _updated: d.updateTime,
        ...Object.fromEntries(Object.entries(d.fields || {}).map(([a, b]) => [a, val(b)])) });
    }
    token = json.nextPageToken || '';
  } while (token);
  return out;
}
async function media(id) {
  const res = await retry(() => fetch(`${FIRESTORE}/media/${id}`));
  if (!res.ok) return null;
  return val((await res.json()).fields?.data);
}

// ---------- Outils ----------
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clip = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const price = (n) => `${Number(n).toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')} DA`;
const day = (iso) => (iso || new Date().toISOString()).slice(0, 10);
const write = (path, content) => {
  if (path.includes('/')) mkdirSync(`dist/${path.slice(0, path.lastIndexOf('/'))}`, { recursive: true });
  writeFileSync(`dist/${path}`, content);
};

const template = readFileSync('dist/index.html', 'utf8');

function page({ path, title, description, keywords = [], image = DEFAULT_IMAGE, type = 'website', jsonld = [], noindex = false }) {
  const url = `${SITE}${path}`;
  const kw = [...new Set([...keywords, ...BASE_KEYWORDS])].join(', ');
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<meta name="keywords" content="${esc(kw)}" />`,
    noindex ? '<meta name="robots" content="noindex, follow" />'
      : '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />',
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${BRAND}" />`,
    '<meta property="og:locale" content="fr_DZ" />',
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    ...jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`),
  ].map((l) => `    ${l}`).join('\n');
  return template
    .replace(/\s*<title>[\s\S]*?<\/title>/, '')
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace(/\s*<meta property="og:[^>]*>/g, '')
    .replace(/\s*<link rel="canonical"[^>]*>/, '')
    .replace(/\s*<\/head>/, `\n${head}\n  </head>`);
}

const breadcrumb = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});
const store = {
  '@context': 'https://schema.org', '@type': 'ClothingStore', '@id': `${SITE}/#store`,
  name: BRAND, url: `${SITE}/`, logo: DEFAULT_IMAGE, image: DEFAULT_IMAGE,
  description: 'Prêt-à-porter homme en ligne : vestes, pantalons, t-shirts, baskets, casquettes. Livraison 58 wilayas, paiement à la livraison.',
  address: { '@type': 'PostalAddress', addressLocality: 'Alger', addressCountry: 'DZ' },
  areaServed: { '@type': 'Country', name: 'Algérie' },
  currenciesAccepted: 'DZD', paymentAccepted: 'Paiement à la livraison',
};
const website = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE}/#website`, name: BRAND, url: `${SITE}/`, inLanguage: 'fr' };

// ---------- Catalogue ----------
let products = [];
let categories = FALLBACK_CATEGORIES;
try {
  const [rawP, rawC] = await Promise.all([list('products'), list('categories')]);
  products = rawP.filter((p) => p.active !== false && p.slug);
  const cats = rawC.filter((c) => c.name).sort((a, b) => Number(a.order ?? 0) - Number(b.order ?? 0))
    .map((c) => ({ slug: c._id, name: c.name, title: c.title || c.name, line: c.line || '' }));
  if (cats.length) categories = cats;
} catch (e) {
  // Sans catalogue, on ne publie pas : le site en ligne garde ses pages produits.
  console.error(`✗ Catalogue Firestore illisible (${e.message}) : build arrêté pour ne pas retirer les pages produits.`);
  process.exit(1);
}
const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

// ---------- Pages ----------
const sitemap = []; // { path, lastmod, priority, changefreq, images: [{loc,title}] }
const latest = day(products.map((p) => p._updated).sort().at(-1));

write('index.html', page({
  path: '/',
  title: `${BRAND} · Vêtements homme en Algérie, livraison 58 wilayas`,
  description: 'VIBRATTO Clothing : prêt-à-porter homme en noir, blanc et gris argent. Vestes, pantalons, t-shirts, baskets, casquettes de marque. Livraison 58 wilayas, paiement à la livraison.',
  keywords: ['vestes homme', 'baskets homme', 't-shirts homme', 'casquettes', 'pantalons homme', 'vêtements de marque Algérie'],
  jsonld: [store, website],
}));
sitemap.push({ path: '/', lastmod: latest, changefreq: 'daily', priority: '1.0' });

write('boutique.html', page({
  path: '/boutique',
  title: `Boutique homme : toute la collection · ${BRAND}`,
  description: `Toute la collection VIBRATTO : ${categories.map((c) => c.name.toLowerCase()).join(', ')}. ${products.length ? `${products.length} articles, ` : ''}livraison 58 wilayas, paiement à la livraison.`,
  keywords: ['boutique vêtements homme', 'collection homme', 'nouveautés homme'],
  jsonld: [breadcrumb([['Accueil', '/'], ['Boutique', '/boutique']])],
}));
sitemap.push({ path: '/boutique', lastmod: latest, changefreq: 'daily', priority: '0.9' });

for (const c of categories) {
  const seo = CATEGORY_SEO[c.slug] || { description: `${c.title} homme chez VIBRATTO. ${c.line} Livraison 58 wilayas, paiement à la livraison.`, keywords: [`${c.name.toLowerCase()} homme`] };
  const items = products.filter((p) => p.category === c.slug);
  const path = `/categorie/${c.slug}`;
  write(`categorie/${c.slug}.html`, page({
    path,
    title: `${c.title} homme en Algérie · ${BRAND}`,
    description: seo.description,
    keywords: seo.keywords,
    jsonld: [
      breadcrumb([['Accueil', '/'], ['Boutique', '/boutique'], [c.name, path]]),
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: `${c.title} · ${BRAND}`, url: `${SITE}${path}`,
        mainEntity: { '@type': 'ItemList', itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/produit/${p.slug}`, name: `${p.brand ? `${p.brand} ` : ''}${p.name}` })) } },
    ],
  }));
  sitemap.push({ path, lastmod: day(items.map((p) => p._updated).sort().at(-1)), changefreq: 'weekly', priority: '0.8' });
}

let imageCount = 0;
for (const p of products) {
  const cat = catBySlug[p.category];
  const brand = p.brand ? cap(p.brand) : '';
  const fullName = brand && !p.name.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${cap(p.name)}` : cap(p.name);
  const catLabel = (cat?.name || p.category || '').toLowerCase().replace(/s$/, '');
  const colors = (p.colors || []).map((c) => c?.name).filter(Boolean);
  const sizes = (p.sizes || []).map(String).filter((s) => s && s !== 'Unique');
  const stock = p.stock && typeof p.stock === 'object' ? Object.values(p.stock).reduce((a, n) => a + (Number(n) || 0), 0) : null;
  const inStock = stock === null || stock > 0;

  // Photos : « m:<id> » = WebP stocké dans Firestore → vrai fichier ; sinon identifiant Unsplash ou URL.
  const images = [];
  for (const [i, ref] of (p.images || []).entries()) {
    if (typeof ref !== 'string') continue;
    if (ref.startsWith('m:')) {
      const data = await media(ref.slice(2));
      const m = data && /^data:image\/(\w+);base64,(.+)$/.exec(data);
      if (!m) continue;
      const file = `img/produit/${p.slug}-${i + 1}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`;
      write(file, Buffer.from(m[2], 'base64'));
      images.push(`${SITE}/${file}`);
      imageCount += 1;
    } else if (/^https?:/.test(ref)) images.push(ref);
    else images.push(`https://images.unsplash.com/photo-${ref}?w=1200&q=80`);
  }

  const auto = [
    `${fullName}${catLabel ? `, ${catLabel} homme` : ''} chez VIBRATTO à ${price(p.price)}.`,
    colors.length ? `Coloris : ${colors.join(', ')}.` : '',
    sizes.length ? `Tailles : ${sizes.join(', ')}.` : '',
    'Livraison 58 wilayas, paiement à la livraison.',
  ].filter(Boolean).join(' ');
  const description = clip(p.description ? `${p.description.trim()} ${price(p.price)}, livraison 58 wilayas, paiement à la livraison.` : auto, 160);
  const path = `/produit/${p.slug}`;

  write(`produit/${p.slug}.html`, page({
    path,
    title: `${fullName} · ${price(p.price)} · ${BRAND}`,
    description,
    type: 'product',
    image: images[0] || DEFAULT_IMAGE,
    keywords: [fullName, brand && `${brand} homme`, brand && `${brand} Algérie`, catLabel && `${catLabel} homme`, `${fullName} prix Algérie`].filter(Boolean),
    jsonld: [
      breadcrumb([['Accueil', '/'], ['Boutique', '/boutique'], ...(cat ? [[cat.name, `/categorie/${cat.slug}`]] : []), [fullName, path]]),
      {
        '@context': 'https://schema.org', '@type': 'Product',
        name: fullName, description: p.description || auto, sku: p._id, url: `${SITE}${path}`,
        ...(images.length ? { image: images } : {}),
        ...(brand ? { brand: { '@type': 'Brand', name: brand } } : {}),
        ...(cat ? { category: cat.title } : {}),
        ...(colors.length ? { color: colors.join(', ') } : {}),
        ...(sizes.length ? { size: sizes.join(', ') } : {}),
        audience: { '@type': 'PeopleAudience', suggestedGender: 'male' },
        offers: {
          '@type': 'Offer', url: `${SITE}${path}`, price: Number(p.price) || 0, priceCurrency: 'DZD',
          availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition', seller: { '@id': `${SITE}/#store` },
          shippingDetails: { '@type': 'OfferShippingDetails', shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'DZ' } },
        },
      },
    ],
  }));
  sitemap.push({ path, lastmod: day(p._updated), changefreq: 'weekly', priority: '0.7', images: images.map((loc) => ({ loc, title: fullName })) });
}

write('contact.html', page({
  path: '/contact',
  title: `Contact, livraison et guide des tailles · ${BRAND}`,
  description: 'Contactez VIBRATTO : livraison à domicile ou stop desk dans les 58 wilayas, paiement à la livraison, guide des tailles homme.',
  keywords: ['contact VIBRATTO', 'livraison Algérie', 'guide des tailles homme', 'stop desk'],
  jsonld: [store, breadcrumb([['Accueil', '/'], ['Contact', '/contact']])],
}));
sitemap.push({ path: '/contact', lastmod: latest, changefreq: 'monthly', priority: '0.5' });

// Pages privées : servies en 200 (liens directs) mais jamais indexées.
for (const [file, title] of [['panier', 'Panier'], ['checkout', 'Commande'], ['admin', 'Administration']]) {
  write(`${file}.html`, page({ path: `/${file}`, title: `${title} · ${BRAND}`, description: BRAND, noindex: true }));
}
write('404.html', page({ path: '/', title: BRAND, description: BRAND, noindex: true })
  .replace('<link rel="canonical" href="https://vibratto.store/" />', ''));
writeFileSync('dist/.nojekyll', '');

// ---------- sitemap.xml & robots.txt ----------
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ...sitemap.map((u) => [
    '  <url>',
    `    <loc>${SITE}${u.path}</loc>`,
    `    <lastmod>${u.lastmod}</lastmod>`,
    `    <changefreq>${u.changefreq}</changefreq>`,
    `    <priority>${u.priority}</priority>`,
    ...(u.images || []).map((im) => `    <image:image><image:loc>${esc(im.loc)}</image:loc><image:title>${esc(im.title)}</image:title></image:image>`),
    '  </url>',
  ].join('\n')),
  '</urlset>',
  '',
].join('\n');
writeFileSync('dist/sitemap.xml', xml);
writeFileSync('dist/robots.txt', [
  'User-agent: *',
  'Allow: /',
  'Disallow: /admin',
  'Disallow: /checkout',
  'Disallow: /panier',
  'Disallow: /commande/',
  '',
  `Sitemap: ${SITE}/sitemap.xml`,
  '',
].join('\n'));

console.log(`✓ ${sitemap.length} pages indexables (${products.length} produits, ${categories.length} catégories), ${imageCount} photos, sitemap.xml, robots.txt, 404.html`);
