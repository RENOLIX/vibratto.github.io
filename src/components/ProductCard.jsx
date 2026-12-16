import { Link } from 'react-router-dom';
import { formatDA } from '../lib/shop.js';
import { useCart } from '../cart.jsx';
import { Photo } from './ui.jsx';
import { isSoldOut, stockOf } from '../data/products.js';

export default function ProductCard({ product: p, sizes = '(min-width: 1100px) 25vw, (min-width: 700px) 33vw, 50vw', eager = false }) {
  const { add } = useCart();
  const single = p.sizes.length === 1;
  const soldOut = isSoldOut(p);
  const inStock = p.sizes.filter((s) => stockOf(p, s) > 0);
  const color = p.colors[0]?.name || 'Unique';
  return (
    <article className="pcard">
      <div className="pcard__media">
        <Link to={`/produit/${p.slug}`} className="pcard__link" aria-label={`${p.brand} ${p.name}, ${formatDA(p.price)}${p.compareAt ? `, au lieu de ${formatDA(p.compareAt)}` : ''}`}>
          <Photo id={p.images[0]} alt={`${p.brand} ${p.name}`} sizes={sizes} eager={eager} className="pcard__img" />
          {p.images[1] && <Photo id={p.images[1]} alt="" sizes={sizes} className="pcard__img pcard__img--alt" />}
        </Link>
        {soldOut ? <span className="tag tag--out">Épuisé</span> : p.isNew && <span className="tag">Nouveau</span>}
        {!soldOut && <div className="pcard__quick" aria-label={`Ajout rapide, ${p.name}`}>
          <span className="pcard__quick-label">{single ? 'Ajout rapide' : 'Ajout rapide · taille'}</span>
          <div className="pcard__sizes">
            {inStock.map((s) => (
              <button key={s} type="button" onClick={() => add(p.id, { size: s, color })}
                aria-label={`Ajouter ${p.name} taille ${s} au panier`}>
                {single ? 'Ajouter' : s}
              </button>
            ))}
          </div>
        </div>}
      </div>
      <div className="pcard__info">
        <div>
          <p className="pcard__brand">{p.brand}</p>
          <h3 className="pcard__name"><Link to={`/produit/${p.slug}`}>{p.name}</Link></h3>
        </div>
        <span className="price-group">
          <span className="price">{formatDA(p.price)}</span>
          {p.compareAt > 0 && <s className="price-was"><span className="sr-only">au lieu de </span>{formatDA(p.compareAt)}</s>}
        </span>
      </div>
      {p.colors.length > 1 && (
        <ul className="swatches swatches--sm" aria-label="Couleurs disponibles">
          {p.colors.map((c) => <li key={c.name} style={{ '--sw': c.hex }} title={c.name}><span className="sr-only">{c.name}</span></li>)}
        </ul>
      )}
    </article>
  );
}
