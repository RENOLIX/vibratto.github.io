import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { bySlug, categoryBySlug, isSoldOut, products, stockOf } from '../data/products.js';
import { useCatalog } from '../lib/catalog.js';
import { formatDA } from '../lib/shop.js';
import { useCart } from '../cart.jsx';
import { GlassButton, Icon, Photo, QtyStepper } from '../components/ui.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useTitle } from '../lib/title.js';
import { scrollToEl } from '../lib/motion.js';
import NotFound from './NotFound.jsx';

function Gallery({ p }) {
  const imgs = p.images.length ? p.images : [''];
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
        {imgs.map((id, i) => (
          <figure key={`${id}${i}`} className="gallery__slide">
            <Photo id={id} alt={i === 0 ? p.name : `${p.name}, vue ${i + 1}`} ratio={1.25} sizes="(min-width: 900px) 500px, 100vw" eager={i === 0} />
          </figure>
        ))}
      </div>
      {imgs.length > 1 && (
        <div className="gallery__dots" role="tablist" aria-label="Photos">
          {imgs.map((id, i) => (
            <button key={`${id}${i}`} type="button" role="tab" aria-selected={idx === i} aria-label={`Photo ${i + 1}`} onClick={() => go(i)} />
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

// Prix, avec l'ancien prix barré et la remise quand il y en a une
function PriceTag({ p }) {
  const off = p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  return (
    <span className="price-group">
      <span className="price">{formatDA(p.price)}</span>
      {off > 0 && <s className="price-was"><span className="sr-only">au lieu de </span>{formatDA(p.compareAt)}</s>}
      {off > 0 && <span className="price-off">-{off} %</span>}
    </span>
  );
}

// Barre d'achat fixe, juste au-dessus de la barre de navigation : apparaît quand
// les boutons d'achat de la fiche ne sont plus visibles à l'écran.
function BuyBar({ p, buyRef, onBuy }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const el = buyRef.current;
      setShow(Boolean(el) && el.getBoundingClientRect().bottom < 0);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [buyRef, p.id]);
  return (
    <div className={`buybar${show ? ' is-on' : ''}`} aria-hidden={!show} inert={!show}>
      <div className="buybar__info">
        <span className="buybar__name">{p.brand && !p.name.toLowerCase().includes(p.brand.toLowerCase()) ? `${p.brand} · ` : ''}{p.name}</span>
        <PriceTag p={p} />
      </div>
      <button type="button" className="buybar__btn" onClick={onBuy}>Acheter maintenant</button>
    </div>
  );
}

export default function Product() {
  const { slug } = useParams();
  const ready = useCatalog();
  const p = bySlug(slug);
  const navigate = useNavigate();
  const { add } = useCart();
  const firstColor = (x) => x?.colors[0]?.name || null;
  const onlySize = (x) => (x?.sizes.length === 1 && stockOf(x, x.sizes[0]) > 0 ? x.sizes[0] : null);
  const [color, setColor] = useState(firstColor(p));
  const [size, setSize] = useState(onlySize(p));
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState(false);
  const buyRef = useRef(null);
  useTitle(p ? `${p.brand} ${p.name}` : 'Introuvable');

  useEffect(() => {
    setColor(firstColor(p));
    setSize(onlySize(p));
    setQty(1);
    setErr(false);
  }, [slug, Boolean(p)]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!p && !ready) return <div className="page wrap" aria-busy="true"><div className="pdp-wait" /></div>;
  if (!p) return <NotFound />;
  const cat = categoryBySlug(p.category) || { slug: p.category, name: 'Boutique' };
  const soldOut = isSoldOut(p);
  const maxQty = size ? Math.min(10, stockOf(p, size)) : 10;
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  const fill = related.length < 4 ? products.filter((x) => x.category !== p.category && x.isNew).slice(0, 4 - related.length) : [];

  const submit = (buyNow) => {
    if (soldOut) return;
    if (!size) {
      setErr(true);
      const g = document.getElementById('size-group');
      if (g) scrollToEl(g);
      g?.focus({ preventScroll: true });
      return;
    }
    add(p.id, { size, color: color || 'Unique', qty: Math.min(qty, maxQty) }, { open: !buyNow });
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
          <p className="pdp__price"><PriceTag p={p} />{soldOut ? <span className="pdp__new pdp__new--out">Rupture de stock</span> : p.isNew && <span className="pdp__new">Nouveauté</span>}</p>
          <p className="pdp__desc">{p.description}</p>

          {p.colors.length > 0 && (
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
          )}

          <fieldset className={`opt${err ? ' has-error' : ''}`} id="size-group" tabIndex={-1}>
            <legend>
              Taille {size && <b>{size === 'Unique' ? 'unique' : size}</b>}
              <Link to="/contact#tailles" className="opt__guide"><Icon name="ruler" size={15} /> Guide des tailles</Link>
            </legend>
            <div className="size-row">
              {p.sizes.map((s) => {
                const out = stockOf(p, s) === 0;
                return (
                  <label key={s} className={`size-chip${size === s ? ' is-on' : ''}${out ? ' is-out' : ''}`} title={out ? 'Épuisé' : undefined}>
                    <input type="radio" name="size" value={s} checked={size === s} disabled={out}
                      onChange={() => { setSize(s); setErr(false); setQty((q) => Math.min(q, Math.min(10, stockOf(p, s)))); }} />
                    {s === 'Unique' ? 'Taille unique' : s}
                    {out && <span className="sr-only"> (épuisé)</span>}
                  </label>
                );
              })}
            </div>
            {err && <p className="field-error" role="alert">Choisissez votre taille pour continuer.</p>}
          </fieldset>

          <div className="pdp__buy" ref={buyRef}>
            <QtyStepper value={qty} max={maxQty} onChange={(q) => setQty(Math.max(1, Math.min(maxQty, q)))} />
            <GlassButton block size="lg" onClick={() => submit(false)} disabled={soldOut}>
              <Icon name="bag" size={18} /> {soldOut ? 'Épuisé' : 'Ajouter au panier'}
            </GlassButton>
          </div>
          {!soldOut && <button type="button" className="btn-outline" onClick={() => submit(true)}>Commander maintenant</button>}
          {size && stockOf(p, size) <= 3 && <p className="pdp__low">Plus que {stockOf(p, size)} en taille {size === 'Unique' ? 'unique' : size}.</p>}

          <ul className="pdp__reassure">
            <li><Icon name="truck" size={18} /> Livraison dans les 58 wilayas, à domicile ou en bureau</li>
            <li><Icon name="cash" size={18} /> Paiement à la livraison</li>
          </ul>

          <div className="accs">
            {p.details.length > 0 && (
              <Accordion title="Détails" open>
                <ul className="dash-list">{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
              </Accordion>
            )}
            <Accordion title="Livraison & paiement">
              <p>Vous choisissez la livraison à domicile ou au bureau du transporteur le plus proche. Le tarif dépend de votre wilaya et s’affiche avant de valider. Vous payez en espèces à la réception.</p>
            </Accordion>
            <Accordion title="Taille et coupe">
              <p>Entre deux tailles ? Prenez la plus grande pour un tombé décontracté, la plus petite pour un tombé ajusté. Une question : <Link to="/contact" className="inline-link">écrivez-nous</Link>.</p>
            </Accordion>
          </div>
        </section>
      </div>

      {related.length + fill.length > 0 && (
      <section className="section wrap" aria-labelledby="related-title">
        <div className="section-head">
          <h2 id="related-title" className="section-title">À porter avec</h2>
          <Link to={`/categorie/${cat.slug}`} className="text-link">Voir les {cat.name.toLowerCase()} <Icon name="arrowRight" size={16} /></Link>
        </div>
        <div className="grid">{[...related, ...fill].map((x) => <ProductCard key={x.id} product={x} />)}</div>
      </section>
      )}

      {!soldOut && <BuyBar p={p} buyRef={buyRef} onBuy={() => submit(true)} />}
    </div>
  );
}
