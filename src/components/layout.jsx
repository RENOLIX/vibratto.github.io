import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { categories, inCategory } from '../data/products.js';
import { formatDA, STORE } from '../lib/shop.js';
import { useCart } from '../cart.jsx';
import { GlassButton, Icon, ICON_PATHS, Logo, Photo, QtyStepper } from './ui.jsx';

/* Bloque le défilement de la page quand un tiroir est ouvert */
function useScrollLock(locked) {
  useEffect(() => {
    if (!locked) return undefined;
    const y = window.scrollY;
    document.documentElement.classList.add('is-locked');
    return () => { document.documentElement.classList.remove('is-locked'); window.scrollTo(0, y); };
  }, [locked]);
}
function useEscape(active, fn) {
  useEffect(() => {
    if (!active) return undefined;
    const h = (e) => e.key === 'Escape' && fn();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [active, fn]);
}

/* ===================== HEADER ===================== */
export function Header() {
  const { count, openDrawer } = useCart();
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const location = useLocation();
  const closeTimer = useRef(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => { setMenu(false); setMega(false); }, [location.pathname, location.search]);

  const openMega = () => { clearTimeout(closeTimer.current); setMega(true); };
  const closeMega = () => { closeTimer.current = setTimeout(() => setMega(false), 140); };

  return (
    <>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="site-header__inner">
          <div className="header-left">
            <button type="button" className="icon-btn burger" onClick={() => setMenu(true)} aria-label="Ouvrir le menu"
              aria-expanded={menu} aria-controls="drawer">
              <Icon name="menu" size={22} />
            </button>
          </div>

          <Logo size="header" />

          <nav className="main-nav" aria-label="Navigation principale">
            <div className="main-nav__item" onMouseEnter={openMega} onMouseLeave={closeMega}>
              <button type="button" className={`main-nav__link${mega ? ' is-open' : ''}`} aria-expanded={mega}
                aria-controls="mega" onClick={() => setMega((v) => !v)}>
                Collection <Icon name="chevronDown" size={14} />
              </button>
            </div>
            {categories.slice(0, 4).map((c) => (
              <NavLink key={c.slug} to={`/categorie/${c.slug}`} className="main-nav__link">{c.name}</NavLink>
            ))}
            <NavLink to="/contact" className="main-nav__link">Contact</NavLink>
          </nav>

          <div className="header-actions">
            <Link to="/boutique?focus=recherche" className="icon-btn" aria-label="Rechercher">
              <Icon name="search" size={20} />
            </Link>
            <button type="button" className="icon-btn cart-btn" onClick={openDrawer} aria-label={`Panier, ${count} article${count > 1 ? 's' : ''}`}>
              <Icon name="bag" size={20} />
              {count > 0 && <span className="cart-btn__count">{count}</span>}
            </button>
          </div>
        </div>

        {/* Menu déroulant « Collection » (bureau) */}
        <div id="mega" className={`mega${mega ? ' is-open' : ''}`} onMouseEnter={openMega} onMouseLeave={closeMega} inert={!mega}>
          <div className="mega__inner">
            <ul className="mega__list">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link to={`/categorie/${c.slug}`} className="mega__cat">
                    <Photo id={c.image} alt="" ratio={1.25} sizes="180px" className="mega__img" />
                    <span className="mega__name">{c.name}</span>
                    <span className="mega__count">{inCategory(c.slug).length ? `${inCategory(c.slug).length} pièce${inCategory(c.slug).length > 1 ? 's' : ''}` : 'Bientôt'}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mega__side">
              <p>Toute la collection, du blazer à la casquette.</p>
              <Link to="/boutique" className="text-link">Voir toute la boutique <Icon name="arrowRight" size={16} /></Link>
            </div>
          </div>
        </div>
      </header>
      <MobileDrawer open={menu} onClose={() => setMenu(false)} />
    </>
  );
}

/* ===================== TIROIR MOBILE ===================== */
function MobileDrawer({ open, onClose }) {
  const [sub, setSub] = useState(true);
  useScrollLock(open);
  useEscape(open, onClose);
  return (
    <div className={`drawer-root${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <div className="scrim" onClick={onClose} />
      <aside id="drawer" data-lenis-prevent className="drawer drawer--menu" role="dialog" aria-modal="true" aria-label="Menu" inert={!open}>
        <div className="drawer__head">
          <Logo size="drawer" />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Fermer le menu"><Icon name="x" size={22} /></button>
        </div>
        <nav className="drawer-nav" aria-label="Menu mobile">
          <Link to="/" className="drawer-nav__link">Accueil</Link>
          <button type="button" className="drawer-nav__link drawer-nav__toggle" aria-expanded={sub} onClick={() => setSub((v) => !v)}>
            Collection <Icon name="chevronDown" size={18} />
          </button>
          <div className={`drawer-sub${sub ? ' is-open' : ''}`}>
            <div className="drawer-sub__inner">
              {categories.map((c) => (
                <Link key={c.slug} to={`/categorie/${c.slug}`} className="drawer-sub__link">
                  <Photo id={c.image} alt="" ratio={1} sizes="56px" className="drawer-sub__img" />
                  <span>{c.name}</span>
                  <small>{inCategory(c.slug).length || 'Bientôt'}</small>
                </Link>
              ))}
              <Link to="/boutique" className="drawer-sub__link drawer-sub__all">Toute la boutique <Icon name="arrowRight" size={16} /></Link>
            </div>
          </div>
          <Link to="/panier" className="drawer-nav__link">Panier</Link>
          <Link to="/contact" className="drawer-nav__link">Contact</Link>
        </nav>
        <div className="drawer__foot">
          <a href={STORE.phoneHref} className="drawer__contact"><Icon name="phone" size={16} /> {STORE.phone}</a>
          <p>Livraison 58 wilayas · Paiement à la livraison</p>
        </div>
      </aside>
    </div>
  );
}

/* ===================== PANIER LATÉRAL ===================== */
export function CartDrawer() {
  const { items, subtotal, drawerOpen, closeDrawer, setQty, remove, lastAdded } = useCart();
  const navigate = useNavigate();
  useScrollLock(drawerOpen);
  useEscape(drawerOpen, closeDrawer);
  const go = (path) => { closeDrawer(); navigate(path); };

  return (
    <div className={`drawer-root${drawerOpen ? ' is-open' : ''}`} aria-hidden={!drawerOpen}>
      <div className="scrim" onClick={closeDrawer} />
      <aside data-lenis-prevent className="drawer drawer--cart" role="dialog" aria-modal="true" aria-label="Panier" inert={!drawerOpen}>
        <div className="drawer__head">
          <h2 className="drawer__title">Votre panier</h2>
          <button type="button" className="icon-btn" onClick={closeDrawer} aria-label="Fermer le panier"><Icon name="x" size={22} /></button>
        </div>
        {items.length === 0 ? (
          <div className="empty">
            <Icon name="bag" size={32} stroke={1.2} />
            <p>Votre panier est vide.</p>
            <GlassButton onClick={() => go('/boutique')}>Découvrir la collection</GlassButton>
          </div>
        ) : (
          <>
            <ul className="mini-cart">
              {items.map((l) => (
                <li key={l.key} className={`mini-line${l.key === lastAdded ? ' is-new' : ''}`}>
                  <Link to={`/produit/${l.product.slug}`} onClick={closeDrawer} className="mini-line__img">
                    <Photo id={l.product.images[0]} alt={l.product.name} sizes="88px" />
                  </Link>
                  <div className="mini-line__body">
                    <Link to={`/produit/${l.product.slug}`} onClick={closeDrawer} className="mini-line__name">{l.product.brand} {l.product.name}</Link>
                    <span className="mini-line__meta">{l.color} · {l.size === 'Unique' ? 'Taille unique' : `Taille ${l.size}`}</span>
                    <div className="mini-line__row">
                      <QtyStepper value={l.qty} onChange={(q) => setQty(l.key, q)} />
                      <span className="price">{formatDA(l.lineTotal)}</span>
                    </div>
                  </div>
                  <button type="button" className="icon-btn icon-btn--sm" onClick={() => remove(l.key)} aria-label={`Retirer ${l.product.name}`}>
                    <Icon name="trash" size={16} />
                  </button>
                </li>
              ))}
            </ul>
            <div className="drawer__total">
              <div className="sum-row sum-row--big"><span>Sous-total</span><span className="price">{formatDA(subtotal)}</span></div>
              <p className="muted small">Livraison calculée selon votre wilaya. Paiement à la livraison.</p>
              <GlassButton block onClick={() => go('/checkout')}>Commander <Icon name="arrowRight" size={18} /></GlassButton>
              <button type="button" className="text-link center" onClick={() => go('/panier')}>Voir le panier</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

/* ===================== BARRE MOBILE EN VERRE LIQUIDE ===================== */
const TABS = [
  { id: 'home', label: 'Accueil', icon: ICON_PATHS.home, path: '/' },
  { id: 'shop', label: 'Boutique', icon: ICON_PATHS.grid, path: '/boutique' },
  { id: 'cart', label: 'Panier', icon: ICON_PATHS.bag, path: '/panier' },
  { id: 'contact', label: 'Contact', icon: ICON_PATHS.mail, path: '/contact' },
];
const tabFor = (p) => (p === '/' ? 'home'
  : p.startsWith('/panier') || p.startsWith('/checkout') || p.startsWith('/commande') ? 'cart'
    : p.startsWith('/contact') ? 'contact'
      : p.startsWith('/boutique') || p.startsWith('/categorie') || p.startsWith('/produit') ? 'shop' : null);

export function TabBar() {
  const barRef = useRef(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { count } = useCart();
  const navRef = useRef(navigate);
  navRef.current = navigate;

  useEffect(() => {
    if (!window.LiquidTabbar) return undefined;
    const bar = window.LiquidTabbar.create({
      tabs: TABS.map(({ id, label, icon }) => ({ id, label, icon })),
      active: tabFor(window.location.pathname.replace(import.meta.env.BASE_URL.replace(/\/$/, ''), '') || '/'),
      label: 'Navigation mobile',
      onSelect: (id) => navRef.current(TABS.find((t) => t.id === id).path),
    });
    barRef.current = bar;
    document.body.classList.add('has-lg-tabbar');
    return () => { bar.el.remove(); document.body.classList.remove('has-lg-tabbar'); barRef.current = null; };
  }, []);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    bar.select(tabFor(pathname));
    bar.hide(pathname.startsWith('/checkout'));
  }, [pathname]);

  useEffect(() => { barRef.current?.badge('cart', count); }, [count]);
  return null;
}

/* ===================== FOOTER ===================== */
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__sign">
        <Logo size="footer" light />
        <p className="site-footer__line">La boutique de référence du vêtement de luxe pour homme.</p>
      </div>
      <div className="site-footer__cols">
        <nav aria-label="Collection">
          <h3>Collection</h3>
          {categories.map((c) => <Link key={c.slug} to={`/categorie/${c.slug}`}>{c.name}</Link>)}
          <Link to="/boutique">Toute la boutique</Link>
        </nav>
        <nav aria-label="Aide">
          <h3>Aide</h3>
          <Link to="/contact">Nous contacter</Link>
          <Link to="/contact#livraison">Livraison & paiement</Link>
          <Link to="/contact#tailles">Guide des tailles</Link>
          <Link to="/panier">Mon panier</Link>
        </nav>
        <div>
          <h3>La maison</h3>
          <a href={STORE.phoneHref}><Icon name="phone" size={15} /> {STORE.phone}</a>
          <a href={`mailto:${STORE.email}`}><Icon name="mail" size={15} /> {STORE.email}</a>
          <span><Icon name="pin" size={15} /> {STORE.city}</span>
          <div className="socials">
            <a href={STORE.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Icon name="instagram" size={18} /></a>
            <a href={STORE.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Icon name="facebook" size={18} /></a>
            <a href={STORE.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok"><Icon name="tiktok" size={18} /></a>
          </div>
        </div>
      </div>
      <div className="site-footer__base">
        <span>© {new Date().getFullYear()} VIBRATTO Clothing</span>
        <span>Developed by <a href="https://sitemagique.com" target="_blank" rel="noopener" className="site-footer__credit">SITEMAGIQUE</a></span>
      </div>
    </footer>
  );
}
