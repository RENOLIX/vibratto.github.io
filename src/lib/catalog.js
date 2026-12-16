import { useSyncExternalStore } from 'react';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase.js';
import { categories, DEFAULT_CATEGORIES, products } from '../data/products.js';
import { setShippingRates } from './shop.js';

// Abonnement en direct au catalogue Firebase. Tout ce que l'admin enregistre
// (produit, stock, catégorie, tarif) apparaît sur le site sans recharger la page.

let version = 0;
let ready = { products: false, categories: false };
const listeners = new Set();
const emit = () => { version += 1; listeners.forEach((l) => l()); };

export function normalizeProduct(id, d) {
  const sizes = Array.isArray(d.sizes) && d.sizes.length ? d.sizes.map(String) : ['Unique'];
  return {
    id,
    slug: d.slug || id,
    brand: d.brand || '',
    name: d.name || 'Sans nom',
    category: d.category || '',
    price: Number(d.price) || 0,
    // Prix barré (ancien prix) : affiché seulement s'il est plus haut que le prix
    compareAt: Number(d.compareAt) > Number(d.price) ? Number(d.compareAt) : 0,
    images: Array.isArray(d.images) ? d.images : [],
    colors: Array.isArray(d.colors) ? d.colors.filter((c) => c && c.name) : [],
    sizes,
    stock: d.stock && typeof d.stock === 'object' ? d.stock : null,
    isNew: Boolean(d.isNew),
    active: d.active !== false,
    description: d.description || '',
    details: Array.isArray(d.details) ? d.details.filter(Boolean) : [],
    createdAt: d.createdAt?.toMillis?.() || 0,
  };
}

let started = false;
export function startCatalog() {
  if (started || !db) {
    if (!db) { ready = { products: true, categories: true }; }
    return;
  }
  started = true;

  onSnapshot(collection(db, 'products'), (snap) => {
    const list = snap.docs.map((s) => normalizeProduct(s.id, s.data()))
      .filter((p) => p.active)
      .sort((a, b) => b.createdAt - a.createdAt);
    products.splice(0, products.length, ...list);
    ready.products = true;
    emit();
  }, () => { ready.products = true; emit(); });

  onSnapshot(collection(db, 'categories'), (snap) => {
    const list = snap.docs.map((s) => ({ slug: s.id, ...s.data() }))
      .filter((c) => c.name)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .map((c) => ({ slug: c.slug, name: c.name, title: c.title || c.name, line: c.line || '', image: c.image || '' }));
    categories.splice(0, categories.length, ...(list.length ? list : DEFAULT_CATEGORIES));
    ready.categories = true;
    emit();
  }, () => { ready.categories = true; emit(); });

  onSnapshot(doc(db, 'settings', 'shipping'), (snap) => {
    setShippingRates(snap.exists() ? snap.data().rates : null);
    emit();
  }, () => {});
}

const subscribe = (l) => { listeners.add(l); return () => listeners.delete(l); };
const getVersion = () => version;

/** Numéro de version du catalogue (change à chaque mise à jour Firebase). */
export function useCatalogVersion() {
  return useSyncExternalStore(subscribe, getVersion, getVersion);
}

/** Redessine le composant à chaque changement du catalogue ; renvoie true quand les produits sont chargés. */
export function useCatalog() {
  useSyncExternalStore(subscribe, getVersion, getVersion);
  return ready.products && ready.categories;
}
