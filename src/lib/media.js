import { useEffect, useState } from 'react';
import { doc, getDoc, getDocFromCache } from 'firebase/firestore';
import { db } from './firebase.js';

// Photos téléversées depuis l'admin : stockées en WebP compressé dans la collection « media »
// (plan Firebase gratuit, sans Storage). Un identifiant « m:<id> » désigne une de ces photos.
const cache = new Map(); // id -> dataURL
const pending = new Map(); // id -> Promise

export const isMedia = (id) => typeof id === 'string' && id.startsWith('m:');

export function loadMedia(id) {
  if (cache.has(id)) return Promise.resolve(cache.get(id));
  if (pending.has(id)) return pending.get(id);
  if (!db) return Promise.resolve(null);
  const ref = doc(db, 'media', id.slice(2));
  const p = getDocFromCache(ref)
    .catch(() => getDoc(ref))
    .then((snap) => (snap.exists() ? snap : getDoc(ref)))
    .then((snap) => {
      const src = snap.exists() ? snap.data().data : null;
      if (src) cache.set(id, src);
      pending.delete(id);
      return src;
    })
    .catch(() => { pending.delete(id); return null; });
  pending.set(id, p);
  return p;
}

export function primeMedia(id, src) { cache.set(id, src); }

export function useMedia(id) {
  const [src, setSrc] = useState(() => (isMedia(id) ? cache.get(id) || null : null));
  useEffect(() => {
    if (!isMedia(id)) return undefined;
    let alive = true;
    if (cache.has(id)) { setSrc(cache.get(id)); return undefined; }
    setSrc(null);
    loadMedia(id).then((s) => { if (alive) setSrc(s); });
    return () => { alive = false; };
  }, [id]);
  return src;
}
