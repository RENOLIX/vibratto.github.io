import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { bySlug, categoryBySlug, products } from '../data/products.js';
import { formatDA } from '../lib/shop.js';
import { useCart } from '../cart.jsx';
import { GlassButton, Icon, Photo, QtyStepper } from '../components/ui.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useTitle } from '../lib/title.js';
import NotFound from './NotFound.jsx';

function Gallery({ p }) {
  const track = useRef(null);
  const [idx, setIdx] = useState(0);
  const onScroll = () => {
    const el = track.current;
    if (el) setIdx(Math.round(el.scrollLeft / el.clientWidth));
  };
  const go = (i) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: 'smooth' });
  return (
    <div className="gallery">
      <div className="gallery__track" ref={track} onScroll={onScroll}>
        {p.images.map((id, i) => (
          <figure key={id} className="gallery__slide">
            <Photo id={id} alt={i === 0 ? p.name : `${p.name}, vue ${i + 1}`} ratio={1.25} sizes="(min-width: 900px) 500px, 100vw" eager={i === 0} />
          </figure>
        ))}
      </div>
      {p.images.length > 1 && (
        <div className="gallery__dots" role="tablist" aria-label="Photos">
          {p.images.map((id, i) => (
            <button key={id} type="button" role="tab" aria-selected={idx === i} aria-label={`Photo ${i + 1}`} onClick={() => go(i)} />
          ))}
        </div>
      )}
    </div>
  );
}

function Accordion({ title, children, open = false }) {
  return (
    <details className="acc" open={open}>
      <summary>{title}<Icon name="plus" size={16} /></summary>
      <div className="acc__body">{children}</div>
    </details>
  );
}

export default function Product() {
  const { slug } = useParams();
  const p = bySlug(slug);
  const navigate = useNavigate();
  const { add } = useCart();
  const [color, setColor] = useState(p?.colors[0].name);
  const [size, setSize] = useState(p?.sizes.length === 1 ? p.sizes[0] : null);
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState(false);
  useTitle(p ? `${p.brand} ${p.name}` : 'Introuvable');

  useEffect(() => {
    setColor(p?.colors[0].name);
    setSize(p?.sizes.length === 1 ? p.sizes[0] : null);
    setQty(1);
    setErr(false);
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!p) return <NotFound />;
  const cat = categoryBySlug(p.category);
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const fill = related.length < 4 ? products.filter((x) => x.category !== p.category && x.isNew).slice(0, 4 - related.length) : [];

  const submit = (buyNow) => {
    if (!size) { setErr(true); document.getElementById('size-group')?.focus(); return; }
    add(p.id, { size, color, qty }, { open: !buyNow });
    if (buyNow) navigate('/checkout');
  };

  return (
    <div className="page">
      <div className="wrap">
        <nav className="crumbs" aria-label="Fil d’Ariane">
          <Link to="/">Accueil</Link><Icon name="chevronRight" size={14} />
          <Link to={`/categorie/${cat.slug}`}>{cat.name}</Link><Icon name="chevronRight" size={14} />
          <span aria-current="page">{p.name}</span>
        </nav>
      </div>

      <div className="pdp wrap">
        <Gallery p={p} />

        <section className="pdp__panel" aria-labelledby="pdp-title">
          <p className="pdp__brand">{p.brand}</p>
          <h1 id="pdp-title" className="pdp__title">{p.name}</h1>
          <p className="pdp__price"><span className="price">{formatDA(p.price)}</span>{p.isNew && <span className="pdp__new">Nouveauté</span>}</p>
          <p className="pdp__desc">{p.description}</p>

          <fieldset className="opt">
            <legend>Couleur <b>{color}</b></legend>
            <div className="swatches">
              {p.colors.map((c) => (
                <label key={c.name} className="swatch" style={{ '--sw': c.hex }} title={c.name}>
                  <input type="radio" name="color" value={c.name} checked={color === c.name} onChange={() => setColor(c.name)} />
                  <span className="sr-only">{c.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={`opt${err ? ' has-error' : ''}`} id="size-group" tabIndex={-1}>
            <legend>
              Taille {size && <b>{size === 'Unique' ? 'unique' : size}</b>}
              <Link to="/contact#tailles" className="opt__guide"><Icon name="ruler" size={15} /> Guide des tailles</Link>
            </legend>
            <div className="size-row">
              {p.sizes.map((s) => (
                <label key={s} className={`size-chip${size === s ? ' is-on' : ''}`}>
                  <input type="radio" name="size" value={s} checked={size === s} onChange={() => { setSize(s); setErr(false); }} />
                  {s === 'Unique' ? 'Taille unique' : s}
                </label>
              ))}
            </div>
            {err && <p className="field-error" role="alert">Choisissez votre taille pour continuer.</p>}
          </fieldset>

          <div className="pdp__buy">
            <QtyStepper value={qty} onChange={(q) => setQty(Math.max(1, Math.min(10, q)))} />
            <GlassButton block size="lg" onClick={() => submit(false)}>
              <Icon name="bag" size={18} /> Ajouter au panier
            </GlassButton>
          </div>
          <button type="button" className="btn-outline" onClick={() => submit(true)}>Commander maintenant</button>

          <ul className="pdp__reassure">
            <li><Icon name="truck" size={18} /> Livraison dans les 58 wilayas, à domicile ou en bureau</li>
            <li><Icon name="cash" size={18} /> Paiement à la livraison</li>
          </ul>

          <div className="accs">
            <Accordion title="Matière & entretien" open>
              <ul className="dash-list">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
              <p className="muted small acc__note">Composition indicative, confirmée à la mise en ligne.</p>
            </Accordion>
            <Accordion title="Livraison & paiement">
              <p>Vous choisissez la livraison à domicile ou au bureau du transporteur le plus proche. Le tarif dépend de votre wilaya et s’affiche avant de valider. Vous payez en espèces à la réception.</p>
            </Accordion>
            <Accordion title="Taille et coupe">
              <p>Entre deux tailles ? Prenez la plus grande pour un tombé décontracté, la plus petite pour un tombé ajusté. Une question : <Link to="/contact" className="inline-link">écrivez-nous</Link>.</p>
            </Accordion>
          </div>
        </section>
      </div>

      <section className="section wrap" aria-labelledby="related-title">
        <div className="section-head">
          <h2 id="related-title" className="section-title">À porter avec</h2>
          <Link to={`/categorie/${cat.slug}`} className="text-link">Voir les {cat.name.toLowerCase()} <Icon name="arrowRight" size={16} /></Link>
        </div>
        <div className="grid">{[...related, ...fill].map((x) => <ProductCard key={x.id} product={x} />)}</div>
      </section>
    </div>
  );
}
