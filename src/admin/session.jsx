import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { deleteApp, initializeApp } from 'firebase/app';
import {
  browserLocalPersistence, createUserWithEmailAndPassword, getAuth, onAuthStateChanged, sendPasswordResetEmail,
  setPersistence, signInWithEmailAndPassword, signOut, updateProfile,
} from 'firebase/auth';
import { deleteDoc, doc, onSnapshot, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { app, db } from '../lib/firebase.js';
import { firebaseConfig } from '../firebase-config.js';
import { DEFAULT_CATEGORIES } from '../data/products.js';
import { defaultRate, WILAYAS } from '../lib/shop.js';

const auth = app ? getAuth(app) : null;
if (auth) { auth.languageCode = 'fr'; setPersistence(auth, browserLocalPersistence).catch(() => {}); }

const Ctx = createContext(null);
export const useSession = () => useContext(Ctx);

// Messages d'erreur Firebase en français, avec la marche à suivre.
export function authMessage(err) {
  const code = err?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) return 'E-mail ou mot de passe incorrect.';
  if (code.includes('invalid-email')) return 'Cette adresse e-mail n’est pas valide.';
  if (code.includes('too-many-requests')) return 'Trop d’essais. Attendez quelques minutes avant de réessayer.';
  if (code.includes('email-already-in-use')) return 'Un compte existe déjà avec cet e-mail.';
  if (code.includes('weak-password')) return 'Mot de passe trop court : 6 caractères minimum.';
  if (code.includes('network-request-failed')) return 'Pas de connexion internet. Vérifiez le réseau et réessayez.';
  if (code.includes('permission-denied')) return 'Action refusée : votre compte n’a pas ce droit.';
  return 'Une erreur est survenue. Réessayez dans un instant.';
}

export function SessionProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = en cours, null = déconnecté
  const [staff, setStaff] = useState(undefined);
  const [staffError, setStaffError] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [setupDone, setSetupDone] = useState(undefined);

  useEffect(() => {
    if (!auth) { setUser(null); return undefined; }
    return onAuthStateChanged(auth, (u) => setUser(u || null));
  }, []);

  useEffect(() => {
    if (!db) { setSetupDone(true); return undefined; }
    return onSnapshot(doc(db, 'meta', 'setup'), (s) => setSetupDone(s.exists()), () => setSetupDone(true));
  }, []);

  useEffect(() => {
    if (!user) { setStaff(user === null ? null : undefined); setStaffError(null); return undefined; }
    setStaff(undefined);
    setStaffError(null);
    // Juste après la connexion, Firebase peut refuser la toute première lecture (jeton pas encore
    // transmis à la base) : on attend le jeton, on ignore la réponse « vide » du cache local et
    // on réessaie avant de conclure que le compte n'a pas accès.
    let stop = false;
    let unsub = () => {};
    let tries = 0;
    const listen = async () => {
      try { await user.getIdToken(tries > 0); } catch { /* hors ligne : on tente quand même */ }
      if (stop) return;
      unsub = onSnapshot(doc(db, 'staff', user.uid), (s) => {
        if (!s.exists() && s.metadata.fromCache) return;
        setStaffError(null);
        setStaff(s.exists() ? { uid: user.uid, ...s.data() } : null);
      }, (err) => {
        if (stop) return;
        if (tries < 4) { tries += 1; setTimeout(listen, 700 * tries); return; }
        setStaffError(err?.code || 'unknown');
        setStaff(null);
      });
    };
    listen();
    return () => { stop = true; unsub(); };
  }, [user, attempt]);

  const signIn = useCallback((email, password) => signInWithEmailAndPassword(auth, email.trim(), password), []);
  const logout = useCallback(() => signOut(auth), []);
  const resetPassword = useCallback((email) => sendPasswordResetEmail(auth, email.trim()), []);

  /** Premier lancement : crée le compte administrateur, puis les catégories et tarifs de départ. */
  const setupFirstAdmin = useCallback(async ({ name, email, password }) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: name.trim() }).catch(() => {});
    const b = writeBatch(db);
    b.set(doc(db, 'staff', cred.user.uid), { name: name.trim(), email: email.trim().toLowerCase(), role: 'admin', createdAt: serverTimestamp() });
    b.set(doc(db, 'meta', 'setup'), { by: cred.user.uid, at: serverTimestamp() });
    await b.commit();
    const seed = writeBatch(db);
    DEFAULT_CATEGORIES.forEach((c, i) => seed.set(doc(db, 'categories', c.slug), { name: c.name, title: c.title, line: c.line, image: c.image, order: i }));
    const rates = {};
    WILAYAS.forEach((w) => { rates[w.code] = defaultRate(w.code); });
    seed.set(doc(db, 'settings', 'shipping'), { rates, updatedAt: serverTimestamp() });
    await seed.commit().catch(() => {});
  }, []);

  /** Ajoute un membre de l'équipe sans déconnecter l'admin (application Firebase secondaire). */
  const addStaff = useCallback(async ({ name, email, password, role }) => {
    const sec = initializeApp(firebaseConfig, `staff-${Date.now()}`);
    const sa = getAuth(sec);
    try {
      let cred;
      try {
        cred = await createUserWithEmailAndPassword(sa, email.trim(), password);
      } catch (e) {
        // compte déjà créé auparavant (ancien employé) : on le réactive si le mot de passe correspond
        if (!String(e?.code).includes('email-already-in-use')) throw e;
        cred = await signInWithEmailAndPassword(sa, email.trim(), password);
      }
      await updateProfile(cred.user, { displayName: name.trim() }).catch(() => {});
      await setDoc(doc(db, 'staff', cred.user.uid), { name: name.trim(), email: email.trim().toLowerCase(), role, createdAt: serverTimestamp() });
      await signOut(sa).catch(() => {});
    } finally {
      await deleteApp(sec).catch(() => {});
    }
  }, []);

  const removeStaff = useCallback((uid) => deleteDoc(doc(db, 'staff', uid)), []);
  const setRole = useCallback((uid, role) => updateDoc(doc(db, 'staff', uid), { role }), []);

  const value = useMemo(() => ({
    ready: Boolean(app),
    loading: user === undefined || setupDone === undefined || (user && staff === undefined),
    user, staff, setupDone, staffError, retry: () => setAttempt((n) => n + 1),
    isAdmin: staff?.role === 'admin',
    me: staff ? { uid: staff.uid, name: staff.name, email: staff.email } : null,
    signIn, logout, resetPassword, setupFirstAdmin, addStaff, removeStaff, setRole,
  }), [user, staff, setupDone, staffError, signIn, logout, resetPassword, setupFirstAdmin, addStaff, removeStaff, setRole]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
