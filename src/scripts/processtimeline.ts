/**
 * PROTOTYP „Jak działamy”: pionowa oś pięciu etapów.
 * Wzorzec: BYQ Supply, gem scroll-timeline-01 - czasy i krzywe bez zmian.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

function init() {
  const root = document.querySelector<HTMLElement>('[data-pt]');
  if (!root) return;

  const fill = root.querySelector<HTMLElement>('[data-pt-fill]');
  const nodesEl = root.querySelector<HTMLElement>('[data-pt-nodes]');
  const nodes = Array.from(root.querySelectorAll<HTMLElement>('[data-pt-node]'));

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    if (fill) fill.style.transform = 'scaleY(1)';
    nodes.forEach((node) => {
      const dot = node.querySelector<HTMLElement>('[data-pt-dot]');
      if (dot) {
        dot.style.transform = 'scale(1)';
        dot.classList.add('is-active');
      }
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  if (fill && nodesEl) {
    gsap.to(fill, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: nodesEl, start: 'top 80%', end: 'bottom 60%', scrub: 0.6 },
    });
  }

  nodes.forEach((node) => {
    const dot = node.querySelector<HTMLElement>('[data-pt-dot]');
    const card = node.querySelector<HTMLElement>('[data-pt-card]');
    if (!dot || !card) return;

    const narrow = window.matchMedia('(max-width: 700px)').matches;
    const fromX = narrow || node.dataset.side === 'right' ? 32 : -32;
    gsap.set(card, { x: fromX, opacity: 0 });

    gsap.fromTo(
      dot,
      { scale: 0.6 },
      {
        scale: 1,
        duration: 0.4,
        ease: 'back.out(2.5)',
        scrollTrigger: { trigger: node, start: 'top 75%', toggleActions: 'play none none none' },
        onComplete: () => dot.classList.add('is-active'),
      }
    );

    gsap.to(card, {
      x: 0,
      opacity: 1,
      duration: 0.65,
      ease: 'power3.out',
      delay: 0.05,
      scrollTrigger: { trigger: node, start: 'top 75%', toggleActions: 'play none none none' },
    });
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
