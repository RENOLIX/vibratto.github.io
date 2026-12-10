import { useEffect } from 'react';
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

initSmoothScroll();

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { scrollToEl(el); return; }
    }
    scrollToTop();
  }, [pathname, hash]);
  useReveal(pathname);
  return null;
}

export default function App() {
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
