import { useEffect } from 'react';

/** Blocks that rise into view as the visitor scrolls. Siblings are staggered so a row arrives left to right. */
const TARGETS = [
  '.section-head',
  '.sb-sport-showcase-card',
  '.journey .step',
  '.plans .plan',
  '.op-card',
  '.discover-card',
  '.role-card',
  '.feature-grid > *',
  '.faq-item',
  '.org-listings',
  '.lg-contact-card',
].join(',');

/**
 * Marks public-site blocks to fade and rise in as they enter the viewport. Content that loads
 * later (listings, organisations) is picked up through a MutationObserver. Does nothing when the
 * browser has no IntersectionObserver or the visitor prefers reduced motion, so nothing is ever
 * left hidden.
 */
export function useReveal(key: string) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver !== 'function') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.getElementById('main');
    if (!root) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.classList.add('is-in');
          io.unobserve(el);
          // Hand the element back to its own hover transitions once it has arrived.
          const delay = parseInt(el.style.getPropertyValue('--reveal-delay') || '0', 10);
          window.setTimeout(() => {
            el.classList.remove('sb-reveal', 'is-in');
            el.style.removeProperty('--reveal-delay');
          }, 700 + delay);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    const mark = () => {
      root.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (el.dataset.revealed) return;
        el.dataset.revealed = '1';
        // Already on screen when the page opens: leave it be rather than animate from nothing.
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9 && r.bottom > 0) return;
        const index = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 80}ms`);
        el.classList.add('sb-reveal');
        io.observe(el);
      });
    };
    mark();
    const mo = new MutationObserver(mark);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, [key]);
}
