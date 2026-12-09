// Outils de la boutique : prix, livraison, commandes et messages.
// Commandes et messages sont enregistrés dans le navigateur (localStorage) avec un format
// stable, prêt à être envoyé au back-office admin quand il existera (voir saveOrder).

export const formatDA = (n) => `${Math.round(n).toLocaleString('fr-FR').replace(/ | /g, ' ')} DA`;

export const WILAYAS = [
  'Adrar', 'Chlef', 'Laghouat', 'Oum El Bouaghi', 'Batna', 'Béjaïa', 'Biskra', 'Béchar', 'Blida', 'Bouira',
  'Tamanrasset', 'Tébessa', 'Tlemcen', 'Tiaret', 'Tizi Ouzou', 'Alger', 'Djelfa', 'Jijel', 'Sétif', 'Saïda',
  'Skikda', 'Sidi Bel Abbès', 'Annaba', 'Guelma', 'Constantine', 'Médéa', 'Mostaganem', "M'Sila", 'Mascara', 'Ouargla',
  'Oran', 'El Bayadh', 'Illizi', 'Bordj Bou Arréridj', 'Boumerdès', 'El Tarf', 'Tindouf', 'Tissemsilt', 'El Oued', 'Khenchela',
  'Souk Ahras', 'Tipaza', 'Mila', 'Aïn Defla', 'Naâma', 'Aïn Témouchent', 'Ghardaïa', 'Relizane', 'Timimoun', 'Bordj Badji Mokhtar',
  'Ouled Djellal', 'Béni Abbès', 'In Salah', 'In Guezzam', 'Touggourt', 'Djanet', "El M'Ghair", 'El Meniaa',
].map((name, i) => ({ code: String(i + 1).padStart(2, '0'), name }));

// Tarifs de livraison PROVISOIRES (à remplacer par ceux du transporteur).
const SOUTH = new Set(['01', '08', '11', '30', '33', '37', '39', '47', '49', '50', '52', '53', '54', '55', '56', '57', '58']);
export function shippingFee(wilayaCode, mode) {
  if (!wilayaCode) return null;
  const zone = wilayaCode === '16' ? 'alger' : SOUTH.has(wilayaCode) ? 'sud' : 'nord';
  const table = { alger: { domicile: 400, bureau: 300 }, nord: { domicile: 700, bureau: 450 }, sud: { domicile: 1100, bureau: 750 } };
  return table[zone][mode === 'bureau' ? 'bureau' : 'domicile'];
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

/** Enregistre une commande. Format pensé pour l'admin :
 * { id, createdAt, status: 'nouvelle', customer{fullName, phone, email}, shipping{wilayaCode, wilaya, commune, address, mode, fee},
 *   items[{productId, slug, name, color, size, qty, unitPrice, lineTotal}], subtotal, total, note, payment: 'livraison' } */
export function saveOrder(order) {
  const full = { id: orderId(), createdAt: new Date().toISOString(), status: 'nouvelle', payment: 'livraison', ...order };
  write('vibratto.orders', [full, ...read('vibratto.orders')]);
  return full;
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
