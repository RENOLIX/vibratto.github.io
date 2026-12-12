import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { CartProvider } from './cart.jsx';
import { CartDrawer, Footer, Header, TabBar } from './components/layout.jsx';
import Home from './pages/Home.jsx';
import { Category, Shop } from './pages/Listing.jsx';
import Product from './pages/Product.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import { Contact, NotFoundPage, OrderConfirmed } from './pages/misc.jsx';
import { initSmoothScroll, scrollToEl, scrollToTop, useReveal } from './lib/motion.js';
import { startCatalog, useCatalog } from './lib/catalog.js';

// Panel admin : chargé à part, seulement quand on ouvre /admin.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

const isAdminPath = (p) => p === '/admin' || p.startsWith('/admin/');

startCatalog();

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { scrollToEl(el); return; }
    }
    scrollToTop();
  }, [pathname, hash]);
  // Adresse officielle de chaque page sur vibratto.store (référencement Google, partages)
  useEffect(() => {
    const url = `https://vibratto.store${pathname === '/' ? '/' : pathname.replace(/\/$/, '')}`;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', url);
  }, [pathname]);
  useReveal(pathname);
  return null;
}

function Storefront() {
  useCatalog(); // redessine la boutique à chaque mise à jour du catalogue
  useEffect(() => { initSmoothScroll(); }, []);
  return (
    <CartProvider>
      <ScrollManager />
      <a href="#contenu" className="skip">Aller au contenu</a>
      <Header />
      <main id="contenu">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/boutique" element={<Shop />} />
          <Route path="/categorie/:slug" element={<Category />} />
          <Route path="/produit/:slug" element={<Product />} />
          <Route path="/panier" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/commande/:id" element={<OrderConfirmed />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <TabBar />
    </CartProvider>
  );
}

export default function App() {
  const { pathname } = useLocation();
  if (isAdminPath(pathname)) {
    return (
      <Suspense fallback={<div className="adm-boot" aria-busy="true" />}>
        <AdminApp />
      </Suspense>
    );
  }
  return <Storefront />;
}
