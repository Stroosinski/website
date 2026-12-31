/**
 * PROTOTYP „Obszary specjalizacji”: przyklejona rama ze zmianą zdjęć.
 * Wzorzec: BYQ Supply, gem sticky-media-swap-01 - logika zamiany, czasy i krzywe
 * przeniesione bez zmian. Działa od 901 px szerokości; niżej sekcja jest zwykłą listą.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const FULL_CLIP = 'inset(0% 0% 0% 0%)';

function init() {
  const root = document.querySelector<HTMLElement>('[data-fs]');
  if (!root) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px)', () => {
    const steps = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-fs-step]'));
    const entries = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-fs-entry]'));
    const medias = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-fs-media]'));
    if (steps.length !== medias.length || steps.length !== entries.length) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let current = 0;
    let swaps = 0;

    medias.forEach((img, i) => {
      gsap.set(img, { autoAlpha: i === 0 ? 1 : 0, zIndex: i === 0 ? 1 : 0, clipPath: FULL_CLIP });
    });

    const markActive = (index: number) =>
      entries.forEach((e, i) => e.classList.toggle('is-active', i === index));
    markActive(0);

    const swapTo = (index: number) => {
      if (index === current) return;
      const incoming = medias[index];
      const outgoing = medias[current];
      current = index;
      markActive(index);

      gsap.killTweensOf(medias);

      if (reduce.matches) {
        medias.forEach((img, i) => {
          gsap.set(img, {
            autoAlpha: i === index ? 1 : 0,
            zIndex: i === index ? 1 : 0,
            clipPath: FULL_CLIP,
            yPercent: 0,
            scale: 1,
          });
        });
        return;
      }

      swaps += 1;
      const fromTop = swaps % 2 === 1;

      medias.forEach((img) => {
        if (img !== incoming && img !== outgoing) {
          gsap.set(img, { autoAlpha: 0, zIndex: 0, yPercent: 0, scale: 1 });
        }
      });

      gsap.set(outgoing, { zIndex: 1, autoAlpha: 1, clipPath: FULL_CLIP });
      gsap.set(incoming, {
        zIndex: 2,
        autoAlpha: 1,
        yPercent: 0,
        scale: 1.12,
        clipPath: fromTop ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)',
      });

      gsap
        .timeline({ defaults: { duration: 0.85, ease: 'power3.inOut' } })
        .to(incoming, { clipPath: FULL_CLIP }, 0)
        .to(incoming, { scale: 1, duration: 1.25, ease: 'power2.out' }, 0)
        .to(outgoing, { yPercent: fromTop ? 7 : -7, scale: 1.05 }, 0)
        .set(outgoing, { autoAlpha: 0, zIndex: 0, yPercent: 0, scale: 1 });
    };

    steps.forEach((step, i) => {
      ScrollTrigger.create({
        trigger: step,
        start: 'top center',
        end: 'bottom center',
        onToggle: (self) => {
          if (self.isActive) swapTo(i);
        },
      });
    });

    const handlers = entries.map((entry, i) => {
      const handler = () => {
        if (i === current) return;
        steps[i].scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
      };
      entry.addEventListener('click', handler);
      return handler;
    });

    return () => {
      entries.forEach((entry, i) => entry.removeEventListener('click', handlers[i]));
      gsap.set(medias, { clearProps: 'all' });
      markActive(0);
    };
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
