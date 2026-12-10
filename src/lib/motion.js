import { useLayoutEffect } from 'react';
import Lenis from 'lenis';

// ---------- Défilement fluide (Lenis) ----------
// Molette et pavé tactile glissent avec inertie ; au doigt, le défilement natif du téléphone reste.
let lenis = null;

export function initSmoothScroll() {
  if (lenis || typeof window === 'undefined') return lenis;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true, allowNestedScroll: true });
  window.__lenis = lenis;
  const inst = lenis;
  const raf = (t) => { if (lenis !== inst) return; inst.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);

  // Tiroirs / panier ouverts (html.is-locked) : la page ne bouge plus.
  const root = document.documentElement;
  new MutationObserver(() => {
    if (!lenis) return;
    if (root.classList.contains('is-locked')) lenis.stop(); else lenis.start();
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
  return lenis;
}

/** Le panel admin défile nativement (listes, panneaux) : on coupe le défilement fluide. */
export function destroySmoothScroll() {
  if (!lenis) return;
  lenis.destroy();
  lenis = null;
  window.__lenis = null;
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
}

export function scrollToEl(el) {
  const offset = -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 80) - 12;
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.1 });
  else el.scrollIntoView({ block: 'start' });
}

// ---------- Apparitions au défilement (scroll reveal) ----------
// Les blocs montent doucement en fondu quand ils entrent à l'écran, en cascade entre voisins.
const REVEAL = [
  '.section-head', '.grid > *', '.shelf__track > *', '.cat-rail__item', '.maison__img', '.maison__text',
  '.closing__inner', '.site-footer__sign', '.site-footer__cols > *', '.page-head', '.cat-hero__copy',
  '.cart-layout > *', '.checkout > *', '.contact > *', '.faq > *',
].join(',');

// useLayoutEffect : les blocs sont masqués AVANT le premier affichage (sinon la page apparaît
// entière une fraction de seconde, puis disparaît pour se révéler).
export function useReveal(key) {
  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    // Page produit : tout est affiché d'emblée, sans apparition au défilement.
    if (String(key).startsWith('/produit/')) return undefined;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    const arm = (scope) => {
      scope.querySelectorAll(REVEAL).forEach((el) => {
        if (el.dataset.reveal) return;
        el.dataset.reveal = '';
        const sibs = el.parentElement ? [...el.parentElement.children] : [];
        el.style.setProperty('--rd', `${Math.min(sibs.indexOf(el), 6) * 70}ms`);
        el.classList.add('reveal');
        io.observe(el);
      });
    };
    arm(document);
    const mo = new MutationObserver((muts) => {
      for (const m of muts) m.addedNodes.forEach((n) => { if (n.nodeType === 1) arm(n.parentElement || document); });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [key]);
}
