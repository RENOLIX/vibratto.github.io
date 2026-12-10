import { initializeApp } from 'firebase/app';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore';
import { firebaseConfig } from '../firebase-config.js';

// Tant que la clé n'est pas renseignée, le site tourne sans base (catalogue vide, commandes en local).
export const firebaseReady = Boolean(firebaseConfig.apiKey);

export const app = firebaseReady ? initializeApp(firebaseConfig) : null;

// Cache local (IndexedDB) : catalogue et photos se rechargent instantanément d'une visite à l'autre.
let cache;
try { cache = persistentLocalCache({ tabManager: persistentMultipleTabManager() }); } catch { cache = undefined; }
export const db = app ? initializeFirestore(app, cache ? { localCache: cache } : {}) : null;
