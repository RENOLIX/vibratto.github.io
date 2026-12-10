// Outils de la boutique : prix, livraison, commandes et messages.
// Les commandes partent dans Firebase (admin) ; une copie reste sur l'appareil du client.
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase.js';

export const formatDA = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ')} DA`;

export { WILAYAS } from '../data/algeria.js';

// Tarifs de livraison : réglés dans l'admin (page Livraison, document settings/shipping).
// En attendant, tarifs par zone (Alger / Nord / Sud), à ajuster dans l'admin.
const SOUTH = new Set(['01', '08', '11', '30', '33', '37', '39', '47', '49', '50', '52', '53', '54', '55', '56', '57', '58']);
export function defaultRate(code) {
  const zone = code === '16' ? 'alger' : SOUTH.has(code) ? 'sud' : 'nord';
  return { alger: { domicile: 400, bureau: 300 }, nord: { domicile: 700, bureau: 450 }, sud: { domicile: 1100, bureau: 750 } }[zone];
}
let rates = null;
export function setShippingRates(r) { rates = r && typeof r === 'object' ? r : null; }
/** Tarif d'une wilaya : { domicile, bureau } ; une valeur null = mode non proposé. */
export function rateOf(code) {
  const r = rates?.[code];
  if (!r) return defaultRate(code);
  const n = (v) => (v === null || v === '' || v === undefined ? null : Number(v));
  return { domicile: n(r.domicile), bureau: n(r.bureau) };
}
export function shippingFee(wilayaCode, mode) {
  if (!wilayaCode) return null;
  return rateOf(wilayaCode)[mode === 'bureau' ? 'bureau' : 'domicile'];
}

// Téléphone mobile algérien : 05, 06 ou 07 + 8 chiffres (avec ou sans +213)
export function normalizePhone(raw) {
  const d = String(raw || '').replace(/[^\d+]/g, '');
  const m = d.match(/^(?:\+?213|00213)?0?([567]\d{8})$/);
  return m ? `0${m[1]}` : null;
}

const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; } };
const write = (key, v) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* stockage plein ou bloqué */ } };

function orderId() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VB-${ymd}-${rnd}`;
}

/** Enregistre une commande dans Firebase (collection orders, lue par l'admin) et en garde une copie
 * sur l'appareil pour la page de confirmation. Format :
 * { number, createdAt, status: 'nouvelle', payment: 'livraison', customer{fullName, phone, email}, shipping{wilayaCode, wilaya, commune, address, mode, fee},
 *   items[{productId, slug, brand, name, image, color, size, qty, unitPrice, lineTotal}], subtotal, total, note, stockApplied, history[] } */
export async function saveOrder(order) {
  const number = orderId();
  const now = new Date().toISOString();
  const full = { number, status: 'nouvelle', payment: 'livraison', stockApplied: false, ...order, history: [{ status: 'nouvelle', at: now, by: 'client' }] };
  if (db) {
    await setDoc(doc(db, 'orders', number), { ...full, createdAt: serverTimestamp() });
  }
  const local = { ...full, id: number, createdAt: now };
  write('vibratto.orders', [local, ...read('vibratto.orders')].slice(0, 30));
  return local;
}
export const getOrder = (id) => read('vibratto.orders').find((o) => o.id === id);

export function saveMessage(msg) {
  const full = { id: `MSG-${Date.now().toString(36).toUpperCase()}`, createdAt: new Date().toISOString(), status: 'non lu', ...msg };
  write('vibratto.messages', [full, ...read('vibratto.messages')]);
  return full;
}

// Coordonnées PROVISOIRES de la boutique (à remplacer)
export const STORE = {
  phone: '+213 555 00 00 00',
  phoneHref: 'tel:+213555000000',
  email: 'contact@vibratto.dz',
  city: 'Alger, Algérie',
  hours: 'Samedi au jeudi, 9 h – 19 h',
  instagram: 'https://instagram.com/',
  facebook: 'https://facebook.com/',
  tiktok: 'https://tiktok.com/',
};
