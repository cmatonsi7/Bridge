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
  '.why-card',
  '.benefit-grid > article',
  '.org-type-grid > article',
  '.testimonial',
  '.role-feature',
  '.ev-card',
].join(',');

/**
 * Marks public-site blocks to fade and rise in as they enter the viewport. Content that loads
 * later (listings, organisations) is picked up through a MutationObserver. Does nothing when the
 * browser has no IntersectionObserver or the visitor prefers reduced motion, so nothing is ever
 * left hidden.
 *
 * A block is only ever hidden if it starts below the fold, and it is shown again the moment it is
 * seen OR has gone past the top of the window. Without that second rule a fast jump to the bottom
 * — the End key, or a reload that restores the scroll position — left everything it skipped at
 * opacity 0 for good, so the page read as a tall blank space with the footer adrift in it.
 */
export function useReveal(key: string) {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver !== 'function') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const root = document.getElementById('main');
    if (!root) return;

    const show = (el: HTMLElement, animate: boolean) => {
      if (!animate) {
        el.classList.remove('sb-reveal');
        el.style.removeProperty('--reveal-delay');
        return;
      }
      el.classList.add('is-in');
      // Hand the element back to its own hover transitions once it has arrived.
      const delay = parseInt(el.style.getPropertyValue('--reveal-delay') || '0', 10);
      window.setTimeout(() => {
        el.classList.remove('sb-reveal', 'is-in');
        el.style.removeProperty('--reveal-delay');
      }, 700 + delay);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          const scrolledPast = e.boundingClientRect.bottom <= 0;
          if (!e.isIntersecting && !scrolledPast) continue;
          io.unobserve(el);
          show(el, e.isIntersecting);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );

    const mark = () => {
      root.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (el.dataset.revealed) return;
        el.dataset.revealed = '1';
        // Already on screen, or already scrolled past: leave it be rather than animate from nothing.
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        const index = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.setProperty('--reveal-delay', `${Math.min(index, 5) * 80}ms`);
        el.classList.add('sb-reveal');
        io.observe(el);
      });
    };
    mark();
    const mo = new MutationObserver(mark);
    mo.observe(root, { childList: true, subtree: true });

    // Last line of defence: whatever is still hidden a moment after the page settles gets shown.
    // Better a block that misses its animation than a block nobody can read.
    const sweep = window.setInterval(() => {
      root.querySelectorAll<HTMLElement>('.sb-reveal').forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          io.unobserve(el);
          show(el, false);
        }
      });
    }, 1200);

    return () => {
      window.clearInterval(sweep);
      mo.disconnect();
      io.disconnect();
    };
  }, [key]);
}
