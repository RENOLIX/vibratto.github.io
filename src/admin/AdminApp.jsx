import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import './admin.css';
import { destroySmoothScroll } from '../lib/motion.js';
import { SessionProvider, useSession } from './session.jsx';
import { ToastProvider } from './kit.jsx';
import { Icon } from './icons.jsx';
import { useCollection } from './data.js';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';
import Products from './Products.jsx';
import Stock from './Stock.jsx';
import Orders from './Orders.jsx';
import Categories from './Categories.jsx';
import Shipping from './Shipping.jsx';
import Team from './Team.jsx';

const NAV = [
  { to: '/admin', label: 'Tableau de bord', icon: 'dashboard', end: true },
  { to: '/admin/commandes', label: 'Commandes', icon: 'orders', badge: true },
  { to: '/admin/produits', label: 'Produits', icon: 'package' },
  { to: '/admin/stock', label: 'Stock', icon: 'warehouse' },
  { to: '/admin/categories', label: 'Catégories', icon: 'layers', admin: true },
  { to: '/admin/livraison', label: 'Livraison', icon: 'truck', admin: true },
  { to: '/admin/equipe', label: 'Équipe', icon: 'users', admin: true },
];

function Rail({ onNavigate }) {
  const { staff, isAdmin, logout } = useSession();
  const { items: orders } = useCollection('orders');
  const fresh = orders.filter((o) => o.status === 'nouvelle').length;
  return (
    <nav className="arail__nav" aria-label="Panel">
      <Link to="/admin" className="arail__logo" onClick={onNavigate} aria-label="VIBRATTO, tableau de bord">
        <img src={`${import.meta.env.BASE_URL}brand/vibratto-logo-v2-light.png`} alt="VIBRATTO" width="1235" height="300" />
      </Link>
      <ul className="arail__list">
        {NAV.filter((n) => !n.admin || isAdmin).map((n) => (
          <li key={n.to}>
            <NavLink to={n.to} end={n.end} className="arail__link" onClick={onNavigate}>
              <Icon name={n.icon} size={19} />
              <span>{n.label}</span>
              {n.badge && fresh > 0 && <b className="arail__badge" aria-label={`${fresh} nouvelles`}>{fresh}</b>}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="arail__foot">
        <a className="arail__link arail__link--quiet" href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer">
          <Icon name="external" size={18} /><span>Voir la boutique</span>
        </a>
        <div className="arail__me">
          <span className="arail__avatar" aria-hidden="true">{(staff?.name || staff?.email || '?').slice(0, 1).toUpperCase()}</span>
          <span className="arail__who">
            <b>{staff?.name || 'Compte'}</b>
            <small>{staff?.role === 'admin' ? 'Administrateur' : 'Employé'}</small>
          </span>
          <button type="button" className="arail__out" onClick={logout} aria-label="Se déconnecter" title="Se déconnecter">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </div>
    </nav>
  );
}

function Shell() {
  const { isAdmin } = useSession();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    document.documentElement.classList.toggle('adm-locked', open);
    return () => document.documentElement.classList.remove('adm-locked');
  }, [open]);
  const current = NAV.find((n) => (n.end ? pathname === n.to || pathname === `${n.to}/` : pathname.startsWith(n.to)));
  const adminOnly = (el) => (isAdmin ? el : <Navigate to="/admin" replace />);
  return (
    <div className="adm-shell">
      <aside className={`arail${open ? ' is-open' : ''}`}>
        <Rail onNavigate={() => setOpen(false)} />
      </aside>
      {open && <div className="arail-scrim" onClick={() => setOpen(false)} />}
      <header className="atop">
        <button type="button" className="atop__burger" onClick={() => setOpen(true)} aria-label="Ouvrir le menu" aria-expanded={open}>
          <Icon name="menu" size={22} />
        </button>
        <span className="atop__title">{current?.label || 'Panel'}</span>
        <img className="atop__logo" src={`${import.meta.env.BASE_URL}brand/vibratto-logo-v2.png`} alt="" width="1235" height="300" />
      </header>
      <main className="amain" id="contenu">
        <Routes>
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/commandes" element={<Orders />} />
          <Route path="/admin/produits" element={<Products />} />
          <Route path="/admin/stock" element={<Stock />} />
          <Route path="/admin/categories" element={adminOnly(<Categories />)} />
          <Route path="/admin/livraison" element={adminOnly(<Shipping />)} />
          <Route path="/admin/equipe" element={adminOnly(<Team />)} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function Gate() {
  const s = useSession();
  if (!s.ready) return <Login unconfigured />;
  if (s.loading) return <div className="adm-boot" aria-busy="true"><span className="adm-boot__mark" /></div>;
  if (!s.user || !s.staff) return <Login />;
  return <Shell />;
}

export default function AdminApp() {
  useEffect(() => {
    destroySmoothScroll();
    document.documentElement.classList.add('adm-root');
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    const title = document.title;
    document.title = 'Panel · VIBRATTO';
    return () => {
      document.documentElement.classList.remove('adm-root');
      robots.remove();
      document.title = title;
    };
  }, []);
  return (
    <div className="adm">
      <SessionProvider>
        <ToastProvider>
          <Gate />
        </ToastProvider>
      </SessionProvider>
    </div>
  );
}
