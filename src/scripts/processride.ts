/**
 * PROTOTYP „Jak działamy”: jazda przez pięć etapów, z góry na dół.
 * Kierunek zmieniony z poziomego na pionowy na życzenie właściciela (2026-12-30).
 * Wzorzec: BYQ Supply, gem horizontal-pin-scroll-01. Od 2026-12-31 czasy są żwawsze niż
 * we wzorcu (właściciel: „bardziej hamuje niż płynie”): krótsze wygładzanie, krótsze
 * postoje, łagodniejsza krzywa i szybsze przyciąganie do etapu. Działa od 901 px szerokości i tylko wtedy,
 * gdy użytkownik nie ogranicza ruchu; inaczej etapy zostają jeden pod drugim.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function init() {
  const root = document.querySelector<HTMLElement>('[data-pj]');
  if (!root) return;

  const mm = gsap.matchMedia();
  mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    root.classList.add('is-ride');

    const track = root.querySelector<HTMLElement>('[data-pj-track]');
    const stage = root.querySelector<HTMLElement>('[data-pj-stage]');
    const rail = root.querySelector<HTMLElement>('[data-pj-rail]');
    const panels = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-pj-panel]'));
    const copies = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-pj-copy]'));
    const imgs = gsap.utils.toArray<HTMLElement>(root.querySelectorAll('[data-pj-img]'));
    const currentEl = root.querySelector<HTMLElement>('[data-pj-current]');
    const fill = root.querySelector<HTMLElement>('[data-pj-fill]');
    if (!track || !stage || !rail || panels.length < 2) return;

    const step = () => panels[1].offsetTop - panels[0].offsetTop;

    const DWELL_IN = 0.15;
    const SLIDE = 1;
    const DWELL = 0.2;
    const SETTLE = 0.35;

    gsap.set(copies.slice(1), { autoAlpha: 0, y: 90 });

    let shown = 0;
    const midTimes: number[] = [];
    let snapPoints: number[] = [];

    const setIndex = (n: number) => {
      if (n === shown || !currentEl) return;
      const dir = n > shown ? 1 : -1;
      shown = n;
      currentEl.textContent = String(n + 1).padStart(2, '0');
      gsap.fromTo(
        currentEl,
        { yPercent: 60 * dir, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out', overwrite: 'auto' }
      );
    };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        pin: stage,
        scrub: 0.3,
        snap: {
          snapTo: (_value: number, self?: ScrollTrigger) => {
            const p = self ? self.progress : _value;
            const here = snapPoints.find((pt) => Math.abs(pt - p) < 1e-3);
            if (here !== undefined) return here;
            const next =
              self && self.direction > 0
                ? snapPoints.find((pt) => pt > p)
                : [...snapPoints].reverse().find((pt) => pt < p);
            return next ?? gsap.utils.snap(snapPoints, p);
          },
          duration: { min: 0.2, max: 0.45 },
          delay: 0.12,
          ease: 'power2.out',
          inertia: false,
        },
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
      onUpdate: () => {
        const t = tl.time();
        let n = 0;
        for (const m of midTimes) if (t >= m) n++;
        setIndex(n);
      },
    });

    let cursor = DWELL_IN;
    const restTimes = [0];

    for (let k = 0; k < panels.length - 1; k++) {
      tl.to(rail, { y: () => -step() * (k + 1), duration: SLIDE, ease: 'sine.inOut' }, cursor);
      tl.to(copies[k], { autoAlpha: 0, y: -70, duration: 0.45, ease: 'power1.in' }, cursor + 0.05);
      tl.to(copies[k + 1], { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power2.out' }, cursor + 0.45);
      midTimes.push(cursor + SLIDE * 0.5);
      restTimes.push(cursor + SLIDE);
      cursor += SLIDE + (k < panels.length - 2 ? DWELL : 0);
    }

    tl.to({}, { duration: SETTLE }, cursor);
    restTimes.push(cursor + SETTLE);

    const total = tl.totalDuration();
    snapPoints = restTimes.map((t) => t / total);

    tl.fromTo(imgs, { yPercent: -10.5 }, { yPercent: 0, duration: total, ease: 'none' }, 0);
    if (fill) tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: total, ease: 'none' }, 0);

    return () => {
      root.classList.remove('is-ride');
      gsap.set([rail, ...copies, ...imgs], { clearProps: 'all' });
    };
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
