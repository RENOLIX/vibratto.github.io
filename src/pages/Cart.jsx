import { Link } from 'react-router-dom';
import { useCart } from '../cart.jsx';
import { formatDA } from '../lib/shop.js';
import { GlassButton, Icon, Photo, QtyStepper } from '../components/ui.jsx';
import { useTitle } from '../lib/title.js';

export default function Cart() {
  useTitle('Panier');
  const { items, subtotal, count, setQty, remove } = useCart();

  return (
    <div className="page wrap">
      <header className="page-head page-head--flush">
        <nav className="crumbs" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><Icon name="chevronRight" size={14} /><span aria-current="page">Panier</span></nav>
        <h1 className="page-title">Votre panier</h1>
        {count > 0 && <p className="page-lead">{count} article{count > 1 ? 's' : ''}</p>}
      </header>

      {items.length === 0 ? (
        <div className="empty empty--page">
          <Icon name="bag" size={34} stroke={1.2} />
          <p>Votre panier est vide pour le moment.</p>
          <GlassButton to="/boutique">Découvrir la collection</GlassButton>
        </div>
      ) : (
        <div className="cart-layout">
          <ul className="cart-lines">
            {items.map((l) => (
              <li key={l.key} className="cart-line">
                <Link to={`/produit/${l.product.slug}`} className="cart-line__img"><Photo id={l.product.images[0]} alt={l.product.name} sizes="140px" /></Link>
                <div className="cart-line__body">
                  <div className="cart-line__top">
                    <Link to={`/produit/${l.product.slug}`} className="cart-line__name">{l.product.brand} {l.product.name}</Link>
                    <span className="price">{formatDA(l.lineTotal)}</span>
                  </div>
                  <span className="muted">{l.color} · {l.size === 'Unique' ? 'Taille unique' : `Taille ${l.size}`} · {formatDA(l.product.price)} l’unité</span>
                  <div className="cart-line__bottom">
                    <QtyStepper value={l.qty} onChange={(q) => setQty(l.key, q)} />
                    <button type="button" className="text-link text-link--muted" onClick={() => remove(l.key)}>
                      <Icon name="trash" size={15} /> Retirer
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="summary" aria-label="Récapitulatif">
            <h2 className="summary__title">Récapitulatif</h2>
            <div className="sum-row"><span>Sous-total</span><span className="price">{formatDA(subtotal)}</span></div>
            <div className="sum-row"><span>Livraison</span><span className="muted">Selon la wilaya</span></div>
            <div className="sum-row sum-row--big"><span>Total</span><span className="price">{formatDA(subtotal)}</span></div>
            <GlassButton to="/checkout" block size="lg">Passer la commande <Icon name="arrowRight" size={18} /></GlassButton>
            <ul className="pdp__reassure">
              <li><Icon name="cash" size={18} /> Paiement à la livraison</li>
              <li><Icon name="truck" size={18} /> 58 wilayas, domicile ou bureau</li>
            </ul>
            <Link to="/boutique" className="text-link center"><Icon name="arrowLeft" size={16} /> Continuer mes achats</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
