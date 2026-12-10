// Bandeau des marques : logos d'origine qui défilent sans arrêt, fondus blancs sur les deux bords.
// Fichiers dans public/brands (Wikimedia Commons / Simple Icons). Sans fichier : marque écrite en texte.
export const BRANDS = [
  { slug: 'loro-piana', name: 'Loro Piana', h: 34 },
  { slug: 'hermes', name: 'Hermès', h: 40 },
  { slug: 'dior', name: 'Dior', h: 30 },
  { slug: 'gucci', name: 'Gucci', h: 46 },
  { slug: 'louis-vuitton', name: 'Louis Vuitton', h: 46 },
  { slug: 'ralph-lauren', name: 'Ralph Lauren', h: 22 },
  { slug: 'on', name: 'On', h: 40 },
  { slug: 'saint-laurent', name: 'Saint Laurent', h: 22 },
  { slug: 'chanel', name: 'Chanel', h: 44 },
  { slug: 'givenchy', name: 'Givenchy', h: 22 },
  { slug: 'dolce-gabbana', name: 'Dolce & Gabbana', h: 30 },
  { slug: 'celine', name: 'Celine', h: 24 },
  { slug: 'balenciaga', name: 'Balenciaga', h: 20 },
  { slug: 'jacquemus', name: 'Jacquemus', h: 22 },
  { slug: 'bottega-veneta', name: 'Bottega Veneta', h: 22 },
  { slug: 'valentino', name: 'Valentino', h: 46 },
  { slug: 'fendi', name: 'Fendi', h: 42 },
  { slug: 'versace', name: 'Versace', h: 50 },
  { slug: 'armani', name: 'Giorgio Armani', h: 22 },
  { slug: null, name: 'EA7', text: 'EA7', h: 30 },
  { slug: 'amiri', name: 'Amiri', h: 26 },
  { slug: 'moncler', name: 'Moncler', h: 26 },
  { slug: 'burberry', name: 'Burberry', h: 24 },
  { slug: 'the-north-face', name: 'The North Face', h: 42 },
  { slug: 'stone-island', name: 'Stone Island', h: 46 },
  { slug: null, name: 'Weekend Offender', text: 'WEEKEND OFFENDER', h: 18 },
  { slug: 'zara', name: 'Zara', h: 38 },
  { slug: 'boss', name: 'Boss', h: 26 },
  { slug: 'lacoste', name: 'Lacoste', h: 24 },
  { slug: 'nike', name: 'Nike', h: 40 },
  { slug: 'new-balance', name: 'New Balance', h: 40 },
];

function BrandList({ hidden = false }) {
  const base = import.meta.env.BASE_URL;
  return (
    <ul className="brands__list" aria-hidden={hidden || undefined}>
      {BRANDS.map((b) => (
        <li key={b.name} className="brands__item" style={{ '--h': `${b.h}px` }}>
          {b.slug ? (
            <img src={`${base}brands/${b.slug}.svg`} alt={hidden ? '' : b.name} decoding="async" draggable={false} />
          ) : (
            <span className={`brands__word${b.text.length > 4 ? ' brands__word--long' : ''}`}>{b.text}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function BrandMarquee() {
  return (
    <section className="brands" aria-label="Les marques de la boutique">
      <div className="brands__track">
        <BrandList />
        <BrandList hidden />
      </div>
    </section>
  );
}
