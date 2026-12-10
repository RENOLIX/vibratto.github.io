import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categories, EDITORIAL, inCategory, products } from '../data/products.js';
import { GlassButton, Icon, Photo } from '../components/ui.jsx';
import ProductCard from '../components/ProductCard.jsx';
import ScrollExpand from '../components/ScrollExpand.jsx';
import BrandMarquee from '../components/BrandMarquee.jsx';
import { useTitle } from '../lib/title.js';

// Hero : la photo de la boutique part d'une petite fenêtre et s'ouvre en plein cadre au défilement.
const narrowQuery = '(max-width: 899px)';
function useNarrow() {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(narrowQuery).matches);
  useEffect(() => {
    const mq = window.matchMedia(narrowQuery);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}

function Hero() {
  const narrow = useNarrow();
  return (
    <section className="hero" aria-label="VIBRATTO, la boutique">
      <h1 className="sr-only">VIBRATTO Clothing, prêt-à-porter homme</h1>
      <ScrollExpand
        className="hero-expand"
        useWindowScroll
        src={`${import.meta.env.BASE_URL}photos/${narrow ? 'boutique-mobile.webp' : 'boutique-1364.webp'}`}
        alt="La boutique VIBRATTO : enseigne noire, vitrine éclairée et mannequins habillés devant l’entrée"
        scrollHint="Faites défiler"
        startWidth={narrow ? 62 : 42}
        startHeight={narrow ? 62 : 58}
        startRadius={narrow ? 18 : 24}
        overlayScrim={0}
        scrollDistance={narrow ? 0.9 : 1.2}
        holdDistance={narrow ? 0.2 : 0.35}
      />
    </section>
  );
}

function CategoryRail() {
  return (
    <nav className="cat-rail" aria-label="Catégories">
      {categories.map((c) => (
        <Link key={c.slug} to={`/categorie/${c.slug}`} className="cat-rail__item">
          <Photo id={c.image} alt="" ratio={1.3} sizes="(min-width: 900px) 20vw, 42vw" className="cat-rail__img" />
          <span className="cat-rail__name">{c.name}</span>
          <span className="cat-rail__count">{(() => { const n = inCategory(c.slug).length; return n ? `${n} pièce${n > 1 ? 's' : ''}` : 'Bientôt'; })()}</span>
        </Link>
      ))}
    </nav>
  );
}

function SectionHead({ title, to, children }) {
  return (
    <div className="section-head">
      <div>
        <h2 className="section-title">{title}</h2>
        {children && <p className="section-sub">{children}</p>}
      </div>
      {to && <Link to={to} className="text-link">Tout voir <Icon name="arrowRight" size={16} /></Link>}
    </div>
  );
}

function Shelf({ cat, dark = false }) {
  const list = inCategory(cat.slug);
  if (!list.length) return null;
  return (
    <section className={`shelf${dark ? ' shelf--dark' : ''}`} aria-labelledby={`shelf-${cat.slug}`}>
      <div className="wrap">
        <div className="section-head">
          <div>
            <h2 id={`shelf-${cat.slug}`} className="section-title">{cat.title}</h2>
            <p className="section-sub">{cat.line}</p>
          </div>
          <Link to={`/categorie/${cat.slug}`} className={`text-link${dark ? ' text-link--light' : ''}`}>
            Voir les {cat.name.toLowerCase()} <Icon name="arrowRight" size={16} />
          </Link>
        </div>
      </div>
      <div className="shelf__track" tabIndex={0} aria-label={`${cat.name}, défilement horizontal`}>
        {list.map((p) => <ProductCard key={p.id} product={p} sizes="(min-width: 900px) 24vw, 70vw" />)}
      </div>
    </section>
  );
}

export default function Home() {
  useTitle(null);
  const fresh = products.filter((p) => p.isNew).slice(0, 8);
  const [vestes, pantalons, tshirts, baskets, casquettes] = categories;
  return (
    <>
      <div className="showroom">
        <Hero />
        <BrandMarquee />
        <CategoryRail />
      </div>

      {fresh.length > 0 && (
        <section className="section wrap" aria-labelledby="new-title">
          <SectionHead title={<span id="new-title">Nouvelle saison</span>} to="/boutique?tri=nouveautes">
            Les dernières pièces de la collection.
          </SectionHead>
          <div className="grid">
            {fresh.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      <Shelf cat={vestes} />

      <section className="maison" id="maison" aria-labelledby="maison-title">
        <div className="maison__img">
          <img src={`${import.meta.env.BASE_URL}photos/blouson-noir-1000.webp`}
            srcSet={`${import.meta.env.BASE_URL}photos/blouson-noir-600.webp 600w, ${import.meta.env.BASE_URL}photos/blouson-noir-1000.webp 1000w`}
            sizes="(min-width: 900px) 440px, 100vw" width="1000" height="1000" loading="lazy" decoding="async"
            alt="Blouson zippé noir en jacquard à motif ton sur ton, col montant et poches à rabat" />
        </div>
        <div className="maison__text">
          <h2 id="maison-title" className="maison__logo">
            <img src={`${import.meta.env.BASE_URL}brands/gucci.svg`} alt="Gucci" width="195" height="200" />
          </h2>
          <p>
            Chez VIBRATTO, nous sélectionnons des modèles iconiques des grandes maisons de luxe, avec une attention particulière portée à la qualité. Des pièces premier choix, aux finitions haut de gamme, aux détails soignés et aux matières premium. Le même style, la même allure, avec une exigence de qualité supérieure.
          </p>
          <p>
            Chaque pièce est choisie pour aller avec toutes les autres. Vous composez une tenue complète
            sans réfléchir, et elle tient du matin au soir.
          </p>
          <ul className="promise">
            <li><Icon name="truck" size={20} /> <span><b>Livraison 58 wilayas</b> à domicile ou en bureau</span></li>
            <li><Icon name="cash" size={20} /> <span><b>Paiement à la livraison</b>, vous payez en recevant</span></li>
            <li><Icon name="message" size={20} /> <span><b>Conseil taille</b> par téléphone ou message</span></li>
          </ul>
        </div>
      </section>

      <Shelf cat={pantalons} />
      <Shelf cat={baskets} dark />
      <Shelf cat={tshirts} />
      <Shelf cat={casquettes} />

      <section className="closing">
        <div className="closing__inner">
          <h2 className="closing__title">Une question sur une taille, une couleur&nbsp;?</h2>
          <p>Écrivez-nous, on vous répond avant que vous commandiez.</p>
          <div className="closing__actions">
            <GlassButton to="/contact" tone="clear" size="lg">Nous contacter</GlassButton>
            <Link to="/boutique" className="text-link text-link--light">Parcourir la boutique <Icon name="arrowRight" size={16} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
