import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { photo, srcSet } from '../data/products.js';
import { isMedia, useMedia } from '../lib/media.js';

/* ---------- Icônes (tracés Lucide, 24×24, trait) ---------- */
const PATHS = {
  menu: '<path d="M4 8h16"/><path d="M4 16h16"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  cash: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
  store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  chevronRight: '<path d="m9 18 6-6-6-6"/>',
  chevronLeft: '<path d="m15 18-6-6 6-6"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  tiktok: '<path d="M16 3c.4 2.6 2.1 4.3 4.6 4.6v3.3c-1.7 0-3.3-.5-4.6-1.4v6.2a6.3 6.3 0 1 1-6.3-6.3c.3 0 .6 0 .9.1v3.4a3 3 0 1 0 2.1 2.8V3Z"/>',
  message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  ruler: '<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>',
};
export const ICON_PATHS = PATHS;

export function Icon({ name, size = 20, stroke = 1.6, className = '' }) {
  return (
    <svg className={`icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: PATHS[name] }} />
  );
}

/* ---------- Bouton « effet glace » (GlassSurface de NStore) ----------
   Le verre vit dans un <span> que React ne touche jamais : glass-surface.js le décore
   (filtre SVG de réfraction sur Chrome, verre dépoli sur Safari / Firefox). */
const GLASS_OPTS = {
  borderRadius: 999, borderWidth: 0.07, brightness: 50, opacity: 0.93, blur: 11, displace: 0.45,
  backgroundOpacity: 0, saturation: 1.5, distortionScale: -180, redOffset: 0, greenOffset: 10, blueOffset: 20,
};

function GlassLayer() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.DZGlass) return undefined;
    // une seule fois par élément (StrictMode rejoue les effets en développement)
    if (!el.__glass) el.__glass = window.DZGlass.create(el, GLASS_OPTS);
    return () => { setTimeout(() => { if (!el.isConnected && el.__glass) el.__glass.destroy(); }, 0); };
  }, []);
  return <span ref={ref} className="glass-layer" aria-hidden="true" />;
}

export function GlassButton({ to, href, tone = 'smoke', size = 'md', block = false, className = '', children, ...rest }) {
  const cls = `gbtn gbtn--${tone} gbtn--${size}${block ? ' gbtn--block' : ''} ${className}`;
  const inner = (<><GlassLayer /><span className="gbtn__label">{children}</span></>);
  if (to) return <Link to={to} className={cls} {...rest}>{inner}</Link>;
  if (href) return <a href={href} className={cls} {...rest}>{inner}</a>;
  return <button type="button" className={cls} {...rest}>{inner}</button>;
}

/* ---------- Logo (fond retiré) ; variante claire pour les fonds sombres ---------- */
export function Logo({ size = 'md', to = '/', light = false }) {
  const src = `${import.meta.env.BASE_URL}brand/${light ? 'vibratto-logo-v2-light.png' : 'vibratto-logo-v2.png'}`;
  return (
    <Link to={to} className={`logo logo--${size}`} aria-label="VIBRATTO Clothing, accueil">
      <img src={src} alt="VIBRATTO Clothing" width="1235" height="300" />
    </Link>
  );
}

/* ---------- Image produit : photo de l'admin (m:…), fichier du site ou Unsplash ---------- */
function MediaPhoto({ id, alt, ratio, className, eager }) {
  const src = useMedia(id);
  if (!src) return <span className={`${className} photo-wait`} role={alt ? 'img' : undefined} aria-label={alt || undefined} />;
  return <img className={className} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" width="1200" height={Math.round(1200 * ratio)} />;
}

export function Photo({ id, alt, ratio = 1.25, sizes = '(min-width: 900px) 25vw, 50vw', className = '', eager = false }) {
  if (!id) return <span className={`${className} photo-wait photo-wait--empty`} aria-hidden="true" />;
  if (isMedia(id)) return <MediaPhoto id={id} alt={alt} ratio={ratio} className={className} eager={eager} />;
  if (id.startsWith('data:') || id.startsWith('http')) {
    return <img className={className} src={id} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
  }
  if (id.includes('.')) {
    return (
      <img className={className} src={`${import.meta.env.BASE_URL}${id}`} sizes={sizes} alt={alt}
        loading={eager ? 'eager' : 'lazy'} decoding="async" width="1200" height={Math.round(1200 * ratio)} />
    );
  }
  return (
    <img className={className} src={photo(id, 900, Math.round(900 * ratio))} srcSet={srcSet(id, ratio)} sizes={sizes}
      alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" width="900" height={Math.round(900 * ratio)} />
  );
}

export function QtyStepper({ value, onChange, label = 'Quantité', min = 1, max = 10 }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Retirer un">
        <Icon name="minus" size={16} />
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Ajouter un">
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
