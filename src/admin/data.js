import { useEffect, useState } from 'react';
import {
  addDoc, arrayUnion, collection, deleteDoc, doc, FieldPath, onSnapshot, runTransaction,
  serverTimestamp, setDoc, updateDoc, writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase.js';
import { primeMedia } from '../lib/media.js';
import { compressImage } from './image.js';

// ---------- Lecture en direct ----------
export function useCollection(path) {
  const [state, setState] = useState({ items: [], loading: true, error: null });
  useEffect(() => {
    if (!db) return undefined;
    return onSnapshot(collection(db, path),
      (snap) => setState({ items: snap.docs.map((d) => ({ id: d.id, ...d.data() })), loading: false, error: null }),
      (error) => setState({ items: [], loading: false, error }));
  }, [path]);
  return state;
}

export function useDocument(path) {
  const [state, setState] = useState({ data: null, loading: true });
  useEffect(() => {
    if (!db) return undefined;
    return onSnapshot(doc(db, path), (snap) => setState({ data: snap.exists() ? snap.data() : null, loading: false }),
      () => setState({ data: null, loading: false }));
  }, [path]);
  return state;
}

export const millis = (t) => (t?.toMillis ? t.toMillis() : typeof t === 'string' ? Date.parse(t) : 0);

// ---------- Photos ----------
/** Compresse et enregistre une photo ; renvoie l'identifiant « m:<id> » utilisé dans les produits. */
export async function uploadPhoto(file, uid) {
  const { data, w, h } = await compressImage(file);
  const ref = await addDoc(collection(db, 'media'), { data, w, h, by: uid || null, createdAt: serverTimestamp() });
  const id = `m:${ref.id}`;
  primeMedia(id, data);
  return id;
}

export async function deletePhotos(ids) {
  await Promise.all(ids.filter((id) => id?.startsWith('m:')).map((id) => deleteDoc(doc(db, 'media', id.slice(2))).catch(() => {})));
}

// ---------- Produits ----------
export async function saveProduct(id, data, user) {
  const stamp = { updatedAt: serverTimestamp(), updatedBy: user?.name || user?.email || null };
  if (id) {
    await setDoc(doc(db, 'products', id), { ...data, ...stamp }, { merge: false });
    return id;
  }
  const ref = await addDoc(collection(db, 'products'), { ...data, ...stamp, createdAt: serverTimestamp() });
  return ref.id;
}

export async function deleteProduct(p) {
  await deleteDoc(doc(db, 'products', p.id));
  await deletePhotos(p.images || []);
}

export const setStock = (productId, size, qty) =>
  updateDoc(doc(db, 'products', productId), new FieldPath('stock', size), Math.max(0, Math.round(Number(qty) || 0)));

export const patchProduct = (productId, data) => updateDoc(doc(db, 'products', productId), { ...data, updatedAt: serverTimestamp() });

// ---------- Commandes ----------
export const STATUSES = [
  { id: 'nouvelle', label: 'Nouvelle', hint: 'À appeler pour confirmer' },
  { id: 'confirmée', label: 'Confirmée', hint: 'Client joint, à préparer' },
  { id: 'expédiée', label: 'Expédiée', hint: 'Chez le livreur' },
  { id: 'livrée', label: 'Livrée', hint: 'Payée à la livraison' },
  { id: 'retournée', label: 'Retournée', hint: 'Refusée ou revenue' },
  { id: 'annulée', label: 'Annulée', hint: 'Annulée avant envoi' },
];
export const statusLabel = (id) => STATUSES.find((s) => s.id === id)?.label || id;
const HOLDS_STOCK = new Set(['confirmée', 'expédiée', 'livrée']);

/** Change le statut ; à la confirmation le stock est retiré, à l'annulation ou au retour il est remis. */
export async function setOrderStatus(orderId, status, user) {
  await runTransaction(db, async (tx) => {
    const ref = doc(db, 'orders', orderId);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error('missing');
    const o = snap.data();
    const take = HOLDS_STOCK.has(status) && !o.stockApplied;
    const give = !HOLDS_STOCK.has(status) && o.stockApplied;
    const items = Array.isArray(o.items) ? o.items : [];
    const ids = [...new Set(items.map((i) => i.productId).filter(Boolean))];
    const prods = new Map();
    if (take || give) {
      for (const id of ids) {
        const ps = await tx.get(doc(db, 'products', id));
        if (ps.exists()) prods.set(id, ps.data());
      }
    }
    if (take || give) {
      const next = new Map();
      for (const it of items) {
        const p = prods.get(it.productId);
        if (!p || !p.stock || typeof p.stock !== 'object' || !(it.size in p.stock)) continue;
        const key = `${it.productId}\u0000${it.size}`;
        const cur = next.has(key) ? next.get(key) : Number(p.stock[it.size]) || 0;
        next.set(key, Math.max(0, cur + (take ? -1 : 1) * (Number(it.qty) || 0)));
      }
      for (const [key, value] of next) {
        const [pid, size] = key.split('\u0000');
        tx.update(doc(db, 'products', pid), new FieldPath('stock', size), value);
      }
    }
    tx.update(ref, {
      status,
      stockApplied: take ? true : give ? false : Boolean(o.stockApplied),
      updatedAt: serverTimestamp(),
      history: arrayUnion({ status, at: new Date().toISOString(), by: user?.name || user?.email || 'admin' }),
    });
  });
}

export const setOrderNote = (orderId, adminNote) => updateDoc(doc(db, 'orders', orderId), { adminNote, updatedAt: serverTimestamp() });
export const deleteOrder = (orderId) => deleteDoc(doc(db, 'orders', orderId));

// ---------- Catégories ----------
export async function saveCategory(slug, data) {
  await setDoc(doc(db, 'categories', slug), { ...data, updatedAt: serverTimestamp() }, { merge: true });
}
export const deleteCategory = (slug) => deleteDoc(doc(db, 'categories', slug));
export async function reorderCategories(list) {
  const b = writeBatch(db);
  list.forEach((c, i) => b.update(doc(db, 'categories', c.slug), { order: i }));
  await b.commit();
}

// ---------- Livraison ----------
export const saveShipping = (rates) => setDoc(doc(db, 'settings', 'shipping'), { rates, updatedAt: serverTimestamp() });
