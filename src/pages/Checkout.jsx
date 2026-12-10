import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useCart } from '../cart.jsx';
import { formatDA, normalizePhone, rateOf, saveOrder, shippingFee, WILAYAS } from '../lib/shop.js';
import { GlassButton, Icon, Photo } from '../components/ui.jsx';
import { useTitle } from '../lib/title.js';

const EMPTY = { fullName: '', phone: '', email: '', wilayaCode: '', commune: '', address: '', mode: 'domicile', note: '' };

function validate(f) {
  const e = {};
  if (f.fullName.trim().length < 3) e.fullName = 'Indiquez votre nom et prénom.';
  if (!normalizePhone(f.phone)) e.phone = 'Numéro mobile algérien attendu : 05, 06 ou 07 suivi de 8 chiffres.';
  if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Cette adresse e-mail semble incomplète.';
  if (!f.wilayaCode) e.wilayaCode = 'Choisissez votre wilaya.';
  if (!f.commune) e.commune = 'Choisissez votre commune.';
  if (f.wilayaCode && shippingFee(f.wilayaCode, f.mode) === null) e.mode = 'Ce mode de livraison n’est pas proposé dans cette wilaya.';
  if (f.mode === 'domicile' && f.address.trim().length < 5) e.address = 'Indiquez une adresse pour la livraison à domicile.';
  return e;
}

function Field({ id, label, error, hint, children, optional }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}{optional && <span className="muted"> (facultatif)</span>}</label>
      {children}
      {error ? <p className="field-error" id={`${id}-err`}>{error}</p> : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}

export default function Checkout() {
  useTitle('Commande');
  const { items, subtotal, clear } = useCart();
  const navigate = useNavigate();
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!items.length && !sending) return <Navigate to="/panier" replace />;

  const fee = shippingFee(f.wilayaCode, f.mode);
  const total = subtotal + (fee || 0);
  const wilaya = WILAYAS.find((x) => x.code === f.wilayaCode);
  const rate = f.wilayaCode ? rateOf(f.wilayaCode) : null;
  const set = (k) => (e) => {
    const value = e.target.value;
    setF((v) => {
      const next = { ...v, [k]: value };
      if (k === 'wilayaCode') {
        next.commune = '';
        // mode non proposé dans la nouvelle wilaya : on bascule sur l'autre
        const rr = value ? rateOf(value) : null;
        if (rr && rr[next.mode] === null) next.mode = next.mode === 'bureau' ? 'domicile' : 'bureau';
      }
      return next;
    });
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const aria = (k) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-err` : undefined });

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { document.getElementById(first)?.focus(); return; }
    setSending(true);
    setFailed(false);
    try {
      const order = await saveOrder({
        customer: { fullName: f.fullName.trim(), phone: normalizePhone(f.phone), email: f.email.trim() || null },
        shipping: { wilayaCode: f.wilayaCode, wilaya: wilaya.name, commune: f.commune, address: f.mode === 'domicile' ? f.address.trim() : null, mode: f.mode, fee },
        items: items.map((l) => ({ productId: l.id, slug: l.product.slug, brand: l.product.brand, name: `${l.product.brand} ${l.product.name}`.trim(), image: l.product.images[0] || null, color: l.color, size: l.size, qty: l.qty, unitPrice: l.product.price, lineTotal: l.lineTotal })),
        subtotal, total, note: f.note.trim() || null,
      });
      clear();
      navigate(`/commande/${order.id}`, { replace: true });
    } catch {
      setSending(false);
      setFailed(true);
    }
  };

  return (
    <div className="page wrap">
      <header className="page-head page-head--flush">
        <nav className="crumbs" aria-label="Fil d’Ariane"><Link to="/panier">Panier</Link><Icon name="chevronRight" size={14} /><span aria-current="page">Commande</span></nav>
        <h1 className="page-title">Finaliser la commande</h1>
        <p className="page-lead">Paiement à la livraison : vous ne payez rien maintenant.</p>
      </header>

      <form className="checkout" onSubmit={submit} noValidate>
        <div className="checkout__form">
          <fieldset className="form-block">
            <legend>Vos coordonnées</legend>
            <Field id="fullName" label="Nom et prénom" error={errors.fullName}>
              <input id="fullName" autoComplete="name" value={f.fullName} onChange={set('fullName')} {...aria('fullName')} />
            </Field>
            <div className="field-row">
              <Field id="phone" label="Téléphone" error={errors.phone} hint="On vous appelle pour confirmer la livraison.">
                <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0550 12 34 56" value={f.phone} onChange={set('phone')} {...aria('phone')} />
              </Field>
              <Field id="email" label="E-mail" optional error={errors.email}>
                <input id="email" type="email" autoComplete="email" value={f.email} onChange={set('email')} {...aria('email')} />
              </Field>
            </div>
          </fieldset>

          <fieldset className="form-block">
            <legend>Livraison</legend>
            <div className="ship-modes" role="radiogroup" aria-label="Mode de livraison">
              {[
                { id: 'domicile', title: 'À domicile', text: 'Le livreur vient à votre adresse.', icon: 'home' },
                { id: 'bureau', title: 'Au bureau (stop desk)', text: 'Vous récupérez le colis à l’agence.', icon: 'store' },
              ].map((m) => (
                <label key={m.id} className={`ship-mode${f.mode === m.id ? ' is-on' : ''}${rate && rate[m.id] === null ? ' is-off' : ''}`}>
                  <input type="radio" name="mode" value={m.id} checked={f.mode === m.id} onChange={set('mode')} disabled={Boolean(rate) && rate[m.id] === null} />
                  <Icon name={m.icon} size={20} />
                  <span><b>{m.title}</b><small>{rate && rate[m.id] === null ? 'Non proposé dans cette wilaya.' : m.text}</small></span>
                  <span className="price">{rate && rate[m.id] !== null ? (rate[m.id] === 0 ? 'Offerte' : formatDA(rate[m.id])) : '—'}</span>
                </label>
              ))}
            </div>
            <div className="field-row">
              <Field id="wilayaCode" label="Wilaya" error={errors.wilayaCode}>
                <div className="select select--field">
                  <select id="wilayaCode" value={f.wilayaCode} onChange={set('wilayaCode')} {...aria('wilayaCode')}>
                    <option value="">Choisir…</option>
                    {WILAYAS.map((w) => <option key={w.code} value={w.code}>{w.code} · {w.name}</option>)}
                  </select>
                  <Icon name="chevronDown" size={16} />
                </div>
              </Field>
              <Field id="commune" label="Commune" error={errors.commune}>
                <div className="select select--field">
                  <select id="commune" value={f.commune} onChange={set('commune')} disabled={!wilaya} {...aria('commune')}>
                    <option value="">{wilaya ? 'Choisir…' : 'Choisissez d’abord la wilaya'}</option>
                    {wilaya?.communes.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <Icon name="chevronDown" size={16} />
                </div>
              </Field>
            </div>
            {f.mode === 'domicile' && (
              <Field id="address" label="Adresse" error={errors.address}>
                <input id="address" autoComplete="street-address" placeholder="Cité, rue, bâtiment, étage…" value={f.address} onChange={set('address')} {...aria('address')} />
              </Field>
            )}
            <Field id="note" label="Remarque pour la livraison" optional>
              <textarea id="note" rows={3} value={f.note} onChange={set('note')} placeholder="Horaires, point de repère…" />
            </Field>
          </fieldset>
        </div>

        <aside className="summary summary--sticky" aria-label="Votre commande">
          <h2 className="summary__title">Votre commande</h2>
          <ul className="sum-items">
            {items.map((l) => (
              <li key={l.key}>
                <span className="sum-items__img"><Photo id={l.product.images[0]} alt="" sizes="64px" /><b>{l.qty}</b></span>
                <span className="sum-items__name">{l.product.brand} {l.product.name}<small>{l.color} · {l.size === 'Unique' ? 'Taille unique' : l.size}</small></span>
                <span className="price">{formatDA(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="sum-row"><span>Sous-total</span><span className="price">{formatDA(subtotal)}</span></div>
          <div className="sum-row"><span>Livraison</span><span className={fee !== null ? 'price' : 'muted'}>{fee === null ? 'Choisissez la wilaya' : fee === 0 ? 'Offerte' : formatDA(fee)}</span></div>
          <div className="sum-row sum-row--big"><span>Total à payer à la livraison</span><span className="price">{formatDA(total)}</span></div>
          <GlassButton type="submit" block size="lg" disabled={sending}>
            {sending ? 'Envoi…' : <>Confirmer la commande <Icon name="check" size={18} /></>}
          </GlassButton>
          {errors.mode && <p className="field-error center" role="alert">{errors.mode}</p>}
          {failed && <p className="field-error center" role="alert">La commande n’est pas partie (connexion ?). Vérifiez votre réseau et réessayez : rien n’a été débité.</p>}
          <p className="muted small center">En confirmant, vous acceptez d’être appelé pour valider la livraison.</p>
        </aside>
      </form>
    </div>
  );
}
