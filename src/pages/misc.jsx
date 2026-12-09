import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatDA, getOrder, normalizePhone, saveMessage, STORE } from '../lib/shop.js';
import { GlassButton, Icon } from '../components/ui.jsx';
import { useTitle } from '../lib/title.js';

/* ===================== COMMANDE CONFIRMÉE ===================== */
export function OrderConfirmed() {
  const { id } = useParams();
  const order = getOrder(id);
  useTitle('Commande confirmée');
  if (!order) {
    return (
      <div className="page wrap narrow">
        <div className="empty empty--page">
          <p>Nous ne trouvons pas la commande {id} sur cet appareil.</p>
          <GlassButton to="/boutique">Retour à la boutique</GlassButton>
        </div>
      </div>
    );
  }
  const first = order.customer.fullName.split(' ')[0];
  return (
    <div className="page wrap narrow">
      <div className="confirm">
        <span className="confirm__check"><Icon name="check" size={28} stroke={2} /></span>
        <h1 className="page-title">Merci, {first}.</h1>
        <p className="page-lead">
          Votre commande <b className="mono-id">{order.id}</b> est enregistrée. Nous vous appelons au {order.customer.phone} pour confirmer la livraison.
        </p>
        <div className="confirm__card">
          <ul className="sum-items sum-items--plain">
            {order.items.map((it) => (
              <li key={`${it.productId}${it.size}${it.color}`}>
                <span className="sum-items__name">{it.qty} × {it.name}<small>{it.color} · {it.size === 'Unique' ? 'Taille unique' : it.size}</small></span>
                <span className="price">{formatDA(it.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="sum-row"><span>Livraison {order.shipping.mode === 'bureau' ? 'au bureau' : 'à domicile'} · {order.shipping.wilaya}</span><span className="price">{formatDA(order.shipping.fee)}</span></div>
          <div className="sum-row sum-row--big"><span>À payer à la livraison</span><span className="price">{formatDA(order.total)}</span></div>
        </div>
        <GlassButton to="/boutique" size="lg">Continuer mes achats</GlassButton>
      </div>
    </div>
  );
}

/* ===================== CONTACT ===================== */
const SUBJECTS = ['Une question sur une taille', 'Suivi de ma commande', 'Échange ou retour', 'Autre demande'];

export function Contact() {
  useTitle('Contact');
  const [f, setF] = useState({ name: '', contact: '', subject: SUBJECTS[0], message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(null);
  const set = (k) => (e) => { setF((v) => ({ ...v, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: undefined })); };

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (f.name.trim().length < 2) errs.name = 'Indiquez votre nom.';
    const isMail = /^\S+@\S+\.\S+$/.test(f.contact.trim());
    if (!isMail && !normalizePhone(f.contact)) errs.contact = 'Un numéro mobile (05, 06, 07…) ou un e-mail valide.';
    if (f.message.trim().length < 10) errs.message = 'Votre message est un peu court (10 caractères minimum).';
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) { document.getElementById(`c-${first}`)?.focus(); return; }
    setSent(saveMessage({ name: f.name.trim(), contact: isMail ? f.contact.trim() : normalizePhone(f.contact), subject: f.subject, message: f.message.trim() }));
  };
  const aria = (k) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `c-${k}-err` : undefined });

  return (
    <div className="page">
      <header className="contact-hero">
        <div className="wrap">
          <nav className="crumbs crumbs--light" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><Icon name="chevronRight" size={14} /><span aria-current="page">Contact</span></nav>
          <h1 className="page-title">Parlons de votre tenue.</h1>
          <p className="page-lead">Taille, couleur, suivi de commande : on répond à chaque message, en français ou en arabe.</p>
        </div>
      </header>

      <div className="wrap contact">
        <div className="contact__info">
          <a href={STORE.phoneHref} className="contact-line"><Icon name="phone" size={20} /><span><small>Téléphone / WhatsApp</small>{STORE.phone}</span></a>
          <a href={`mailto:${STORE.email}`} className="contact-line"><Icon name="mail" size={20} /><span><small>E-mail</small>{STORE.email}</span></a>
          <div className="contact-line"><Icon name="pin" size={20} /><span><small>Showroom</small>{STORE.city}</span></div>
          <div className="contact-line"><Icon name="clock" size={20} /><span><small>Horaires</small>{STORE.hours}</span></div>
          <div className="socials socials--dark">
            <a href={STORE.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Icon name="instagram" size={19} /></a>
            <a href={STORE.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Icon name="facebook" size={19} /></a>
            <a href={STORE.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok"><Icon name="tiktok" size={19} /></a>
          </div>
        </div>

        {sent ? (
          <div className="contact__form confirm confirm--left" role="status">
            <span className="confirm__check"><Icon name="check" size={26} stroke={2} /></span>
            <h2 className="section-title">Message reçu.</h2>
            <p>Merci {sent.name.split(' ')[0]}, nous revenons vers vous au {sent.contact}. Référence : <b className="mono-id">{sent.id}</b>.</p>
            <button type="button" className="text-link" onClick={() => { setSent(null); setF({ name: '', contact: '', subject: SUBJECTS[0], message: '' }); }}>Envoyer un autre message</button>
          </div>
        ) : (
          <form className="contact__form" onSubmit={submit} noValidate>
            <h2 className="section-title">Écrivez-nous</h2>
            <div className="field-row">
              <div className={`field${errors.name ? ' has-error' : ''}`}>
                <label htmlFor="c-name">Nom</label>
                <input id="c-name" autoComplete="name" value={f.name} onChange={set('name')} {...aria('name')} />
                {errors.name && <p className="field-error" id="c-name-err">{errors.name}</p>}
              </div>
              <div className={`field${errors.contact ? ' has-error' : ''}`}>
                <label htmlFor="c-contact">Téléphone ou e-mail</label>
                <input id="c-contact" autoComplete="tel" value={f.contact} onChange={set('contact')} {...aria('contact')} />
                {errors.contact && <p className="field-error" id="c-contact-err">{errors.contact}</p>}
              </div>
            </div>
            <div className="field">
              <label htmlFor="c-subject">Sujet</label>
              <div className="select select--field">
                <select id="c-subject" value={f.subject} onChange={set('subject')}>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select>
                <Icon name="chevronDown" size={16} />
              </div>
            </div>
            <div className={`field${errors.message ? ' has-error' : ''}`}>
              <label htmlFor="c-message">Message</label>
              <textarea id="c-message" rows={6} value={f.message} onChange={set('message')} {...aria('message')} />
              {errors.message && <p className="field-error" id="c-message-err">{errors.message}</p>}
            </div>
            <GlassButton type="submit" size="lg">Envoyer le message <Icon name="arrowRight" size={18} /></GlassButton>
          </form>
        )}
      </div>

      <section className="wrap faq" aria-label="Questions fréquentes">
        <div id="livraison" className="faq__block">
          <h2 className="section-title">Livraison & paiement</h2>
          <p>Nous livrons dans les 58 wilayas, à domicile ou au bureau du transporteur (stop desk). Le tarif s’affiche dès que vous choisissez votre wilaya, avant de confirmer. Vous payez en espèces à la réception du colis, rien n’est payé en ligne.</p>
        </div>
        <div id="tailles" className="faq__block">
          <h2 className="section-title">Guide des tailles</h2>
          <div className="table-wrap">
            <table className="size-table">
              <caption className="sr-only">Correspondance des tailles hauts et pantalons</caption>
              <thead><tr><th scope="col">Taille</th><th scope="col">Tour de poitrine</th><th scope="col">Tour de taille</th><th scope="col">Pantalon</th></tr></thead>
              <tbody>
                <tr><th scope="row">S</th><td>88 – 94 cm</td><td>74 – 80 cm</td><td>38 – 40</td></tr>
                <tr><th scope="row">M</th><td>94 – 100 cm</td><td>80 – 86 cm</td><td>40 – 42</td></tr>
                <tr><th scope="row">L</th><td>100 – 106 cm</td><td>86 – 92 cm</td><td>42 – 44</td></tr>
                <tr><th scope="row">XL</th><td>106 – 112 cm</td><td>92 – 98 cm</td><td>44 – 46</td></tr>
                <tr><th scope="row">XXL</th><td>112 – 118 cm</td><td>98 – 104 cm</td><td>46 – 48</td></tr>
              </tbody>
            </table>
          </div>
          <p className="muted small">Baskets : pointures européennes 40 à 45. Casquettes : taille unique réglable.</p>
        </div>
      </section>
    </div>
  );
}

/* ===================== 404 ===================== */
export function NotFoundPage() {
  useTitle('Page introuvable');
  return (
    <div className="page wrap narrow">
      <div className="empty empty--page notfound">
        <p className="notfound__code">404</p>
        <h1 className="page-title">Cette page n’existe pas.</h1>
        <p className="page-lead">Le lien est peut-être ancien, ou la pièce n’est plus en boutique.</p>
        <GlassButton to="/boutique">Retour à la boutique</GlassButton>
      </div>
    </div>
  );
}
