/**
 * Ruch prototypu strony Możliwości (/prototyp-mozliwosci/, /en/prototype-studio/).
 *
 * Dwa efekty pochodzą z biblioteki BYQ Supply (gems), przeniesione z Reacta
 * na czysty TypeScript z zachowaniem wartości czasowych:
 *   fields()  <- sticky-media-swap-01 (przecieranie kadru między zdjęciami)
 *   strokeFill() <- stroke-fill-scroll-01 (nagłówek z konturu w pełny)
 * Reszta (otwarcie, wejście karuzeli i karty z prezentacją) jest własna.
 *
 * Bez klasy `cp-on` na <html> strona jest zwykłym, statycznym układem.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

const FULL = 'inset(0% 0% 0% 0%)';

/* otwarcie: nagłówek odpływa, gdy nadjeżdża scena z dziedzinami */
function intro() {
  const sec = $('[data-cp-intro]');
  if (!sec) return;
  const kids = Array.from(sec.children) as HTMLElement[];
  // treść zjeżdża wolniej niż strona i gaśnie, więc scena z dziedzinami na nią nachodzi
  gsap.to(kids, {
    y: () => sec.offsetHeight * 0.5,
    ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
  });
  gsap.to(kids, {
    autoAlpha: 0,
    ease: 'power1.in',
    stagger: 0.05,
    scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom 30%', scrub: 0.4 },
  });
}

/* trzy dziedziny (BYQ: sticky-media-swap-01) */
function fields() {
  const sec = $('[data-cp-fields]');
  const pin = sec && $('[data-cp-pin]', sec);
  const frame = sec && $('[data-cp-frame]', sec);
  if (!sec || !pin || !frame) return;
  const texts = $$('[data-cp-text]', sec);
  const medias = $$<HTMLImageElement>('[data-cp-media]', sec);
  const steps = $$('[data-cp-step]', sec);
  const bars = $$('[data-cp-bar]', sec);
  const n = texts.length;
  if (!n || medias.length !== n) return;

  let current = 0;
  let swaps = 0;

  medias.forEach((img, i) =>
    gsap.set(img, { autoAlpha: i === 0 ? 1 : 0, zIndex: i === 0 ? 1 : 0, clipPath: FULL })
  );
  texts.forEach((tx, i) => gsap.set(tx, { autoAlpha: i === 0 ? 1 : 0 }));
  steps[0]?.classList.add('is-on');

  const swapText = (index: number, prev: number) => {
    const dir = index > prev ? 1 : -1;
    texts.forEach((tx, i) => {
      gsap.killTweensOf(tx);
      gsap.killTweensOf($$('[data-cp-part]', tx));
      if (i !== index && i !== prev) gsap.set(tx, { autoAlpha: 0 });
    });
    gsap.to(texts[prev], { autoAlpha: 0, y: -22 * dir, duration: 0.35, ease: 'power2.in' });
    gsap.set(texts[index], { autoAlpha: 1, y: 0 });
    gsap.fromTo(
      $$('[data-cp-part]', texts[index]),
      { autoAlpha: 0, y: 30 * dir },
      { autoAlpha: 1, y: 0, duration: 0.75, ease: 'power3.out', stagger: 0.055, delay: 0.22 }
    );
  };

  const swapTo = (index: number) => {
    if (index === current) return;
    const incoming = medias[index];
    const outgoing = medias[current];
    const prev = current;
    current = index;
    steps.forEach((s, i) => s.classList.toggle('is-on', i === index));
    swapText(index, prev);

    gsap.killTweensOf(medias);
    swaps += 1;
    const fromTop = swaps % 2 === 1;

    medias.forEach((img) => {
      if (img !== incoming && img !== outgoing) gsap.set(img, { autoAlpha: 0, zIndex: 0, yPercent: 0, scale: 1 });
    });
    gsap.set(outgoing, { zIndex: 1, autoAlpha: 1, clipPath: FULL });
    gsap.set(incoming, {
      zIndex: 2,
      autoAlpha: 1,
      yPercent: 0,
      scale: 1.12,
      clipPath: fromTop ? 'inset(0% 0% 100% 0%)' : 'inset(100% 0% 0% 0%)',
    });
    gsap
      .timeline({ defaults: { duration: 0.85, ease: 'power3.inOut' } })
      .to(incoming, { clipPath: FULL }, 0)
      .to(incoming, { scale: 1, duration: 1.25, ease: 'power2.out' }, 0)
      .to(outgoing, { yPercent: fromTop ? 7 : -7, scale: 1.05 }, 0)
      .set(outgoing, { autoAlpha: 0, zIndex: 0, yPercent: 0, scale: 1 });
  };

  // kadr otwiera się z wąskiego pasa, zanim scena się przypnie
  gsap.fromTo(
    frame,
    { clipPath: 'inset(34% 14% 34% 14%)', y: 60 },
    {
      clipPath: FULL,
      y: 0,
      ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top top', scrub: 0.6 },
    }
  );

  const st = ScrollTrigger.create({
    trigger: sec,
    start: 'top top',
    end: () => '+=' + Math.round(window.innerHeight * 0.85 * n),
    pin,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      const p = self.progress * n;
      swapTo(Math.min(n - 1, Math.floor(p)));
      bars.forEach((b, i) => gsap.set(b, { scaleX: gsap.utils.clamp(0, 1, p - i) }));
    },
  });

  steps.forEach((s, i) =>
    s.addEventListener('click', () =>
      window.scrollTo({ top: st.start + ((st.end - st.start) * (i + 0.5)) / n, behavior: 'smooth' })
    )
  );
}

/* nagłówek "W jednej pracowni" (BYQ: stroke-fill-scroll-01, bez przypięcia) */
function strokeFill() {
  $$('[data-ih-sf]').forEach((h) => {
    const fill = $('.ih-sf-fill', h);
    if (!fill) return;
    gsap.fromTo(
      fill,
      { clipPath: 'inset(0% 100% 0% 0%)' },
      {
        clipPath: FULL,
        ease: 'none',
        scrollTrigger: { trigger: h, start: 'top 88%', end: 'top 30%', scrub: 0.8 },
      }
    );
  });
}

/* karuzela z produkcji: nagłówek wstaje słowami, scena dojeżdża z głębi */
function production() {
  const sec = $('[data-cp-prod]');
  if (!sec) return;
  const h = $('h2', sec);
  const stage = $('[data-cp-prod-stage]', sec);
  if (h && !h.dataset.split) {
    h.dataset.split = '1';
    const words = (h.textContent || '').trim().split(/\s+/);
    h.setAttribute('aria-label', words.join(' '));
    h.innerHTML = words
      .map(
        (w) =>
          `<span aria-hidden="true" style="display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em"><span data-cp-word style="display:inline-block">${w}</span></span>`
      )
      .join(' ');
    gsap.from($$('[data-cp-word]', h), {
      yPercent: 110,
      ease: 'none',
      stagger: 0.25,
      scrollTrigger: { trigger: h, start: 'top 92%', end: 'top 45%', scrub: 0.6 },
    });
  }
  if (stage) {
    gsap.fromTo(
      stage,
      { scale: 0.8, y: 90, autoAlpha: 0.25 },
      {
        scale: 1,
        y: 0,
        autoAlpha: 1,
        ease: 'none',
        scrollTrigger: { trigger: stage, start: 'top 100%', end: 'top 38%', scrub: 0.6 },
      }
    );
  }
}

/* karta z prezentacją odsłania się od środka */
function deck() {
  const card = $('.stlm-deck');
  if (!card) return;
  gsap.fromTo(
    card,
    { clipPath: 'inset(0% 18% 0% 18%)', y: 50 },
    {
      clipPath: FULL,
      y: 0,
      ease: 'none',
      scrollTrigger: { trigger: card, start: 'top 100%', end: 'top 55%', scrub: 0.6 },
    }
  );
}

function init() {
  if (!$('[data-cp-fields]')) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('cp-on');
  intro();
  fields();
  strokeFill();
  production();
  deck();
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();
