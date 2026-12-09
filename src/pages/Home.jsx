import { useState } from 'react';
import { Link } from 'react-router-dom';
import { bySlug, categories, EDITORIAL, inCategory, products } from '../data/products.js';
import { formatDA } from '../lib/shop.js';
import { useCart } from '../cart.jsx';
import { GlassButton, Icon, Photo } from '../components/ui.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useTitle } from '../lib/title.js';

const SIGNATURE = 'blazer-croise-onyx';

function Hero() {
  const p = bySlug(SIGNATURE);
  const { add } = useCart();
  const [size, setSize] = useState('M');
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__copy">
        <h1 id="hero-title" className="hero__title">L’allure<br />se porte en silence.</h1>
        <p className="hero__lead">
          Vestes, pantalons, t-shirts, baskets et casquettes en noir profond, blanc craie et gris argent.
          Livrés dans les 58 wilayas, payés à la livraison.
        </p>

        <div className="hero__piece">
          <div className="hero__piece-head">
            <Link to={`/produit/${p.slug}`} className="hero__piece-name">{p.name}</Link>
            <span className="price">{formatDA(p.price)}</span>
          </div>
          <div className="size-row" role="radiogroup" aria-label="Taille">
            {p.sizes.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={size === s} className={`size-chip${size === s ? ' is-on' : ''}`} onClick={() => setSize(s)}>{s}</button>
            ))}
          </div>
          <div className="hero__actions">
            <GlassButton tone="clear" size="lg" onClick={() => add(p.id, { size, color: p.colors[0].name })}>
              <Icon name="bag" size={18} /> Ajouter au panier
            </GlassButton>
            <Link to="/boutique" className="text-link text-link--light">Toute la collection <Icon name="arrowRight" size={16} /></Link>
          </div>
        </div>
      </div>

      <figure className="hero__frame">
        <span className="hero__lamp" aria-hidden="true" />
        <Photo id={EDITORIAL.hero} alt="Homme ajustant le bouton d’une veste de costume sombre" ratio={1.25}
          sizes="(min-width: 900px) 52vw, 100vw" eager className="hero__img" />
        <figcaption className="hero__caption">Collection hiver · Blazer croisé Onyx</figcaption>
      </figure>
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
          <span className="cat-rail__count">{inCategory(c.slug).length} pièces</span>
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
        <CategoryRail />
      </div>

      <section className="section wrap" aria-labelledby="new-title">
        <SectionHead title={<span id="new-title">Nouvelle saison</span>} to="/boutique?tri=nouveautes">
          Les pièces arrivées cette semaine.
        </SectionHead>
        <div className="grid">
          {fresh.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <Shelf cat={vestes} />

      <section className="maison" id="maison" aria-labelledby="maison-title">
        <div className="maison__img">
          <Photo id={EDITORIAL.maison} alt="Chemises suspendues dans un atelier" ratio={1.15} sizes="(min-width: 900px) 50vw, 100vw" />
        </div>
        <div className="maison__text">
          <h2 id="maison-title" className="section-title">Trois couleurs.<br />Aucune concession.</h2>
          <p>
            VIBRATTO s’est construit sur une idée simple : un homme bien habillé n’a pas besoin de logo géant ni de couleurs criardes.
            Du noir, du blanc, du gris argent. Des coupes nettes. Des matières qu’on a envie de toucher.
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
