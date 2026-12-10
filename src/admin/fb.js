import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, getAuth } from 'firebase/auth';
import { initializeFirestore, memoryLocalCache } from 'firebase/firestore';
import { firebaseConfig } from '../firebase-config.js';
import { firebaseReady } from '../lib/firebase.js';

// Connexion Firebase propre au panel, séparée de celle de la boutique.
// La boutique partage sa base entre tous les onglets ouverts (cache multi-onglets) : un onglet
// boutique non connecté pouvait alors faire les lectures du panel à sa place, sans la connexion
// admin, et Firebase refusait (« Vérification impossible »). Ici : base en mémoire, rien de partagé.
export const adminApp = firebaseReady ? initializeApp(firebaseConfig, 'vibratto-admin') : null;
export const adminAuth = adminApp ? getAuth(adminApp) : null;
export const adminDb = adminApp ? initializeFirestore(adminApp, { localCache: memoryLocalCache() }) : null;

if (adminAuth) {
  adminAuth.languageCode = 'fr';
  adminAuth.setPersistence(browserLocalPersistence).catch(() => {});
}
