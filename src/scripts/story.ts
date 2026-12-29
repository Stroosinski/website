/**
 * Ruch prototypu "opowieść przewijana" (src/components/Story.astro).
 *
 * Dwa efekty pochodzą z biblioteki BYQ Supply (gems) i są przeniesione
 * z Reacta na czysty TypeScript. Logika i wartości czasowe są przepisane
 * z implementacji wzorcowych - zmieniony jest tylko wygląd (kolory, krój, treść):
 *   lamp()     <- lamp-reveal-01 (zapłon w CSS, tutaj tylko wyzwolenie)
 *   lens()     <- lens-accordion-01
 * Pozostałe (przewinięcie pod lampą, wyważony kadr, cichy finał, linia postępu) są własne.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) =>
  Array.from(root.querySelectorAll<T>(sel));

/* ------------------------------------------------------------------ */
/* 01 - lampa nad hasłem (BYQ: lamp-reveal-01)                         */
/* ------------------------------------------------------------------ */
function lamp(root: HTMLElement) {
  const pin = $('[data-st-lamp-pin]', root);
  const stage = $('[data-st-lamp-stage]', root);
  const inner = $('[data-st-lamp-inner]', root);
  const copy = $('[data-st-lamp-copy]', root);
  const cue = $('[data-st-lamp-cue]', root);
  if (!pin || !stage || !inner) return;

  // zapłon: we wzorcu przy wejściu w kadr - tu sekcja jest pierwszym ekranem
  requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('is-lit')));
  // po zapłonie przejście CSS zdjęcia schodzi z drogi przewijaniu
  window.setTimeout(() => stage.classList.add('is-settled'), 3800);
  if (cue) gsap.from(cue, { autoAlpha: 0, duration: 1.2, delay: 2.2, ease: 'power2.out' });

  // przewinięcie: pod hasłem rozwija się pierwszy tekst, kadr lekko się przybliża
  const photo = $('[data-st-lamp-photo]', root);
  const scrim = $('.st-lamp__scrim', root);
  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: pin,
      start: 'top top',
      end: 'bottom bottom',
      pin: stage,
      scrub: 0.8,
      invalidateOnRefresh: true,
    },
  });
  if (copy) {
    gsap.set(copy, { autoAlpha: 0 });
    tl.to(copy, { height: 'auto', marginTop: 32, duration: 0.8, ease: 'power2.inOut' }, 0.1);
    tl.to(copy, { autoAlpha: 1, duration: 0.6, ease: 'power2.out' }, 0.45);
  }
  if (cue) tl.to(cue, { opacity: 0, duration: 0.4 }, 0.1);
  // zoom na opakowaniu sceny nie koliduje z przejściem CSS samego zdjęcia
  if (photo) tl.fromTo(photo, { scale: 1 }, { scale: 1.07, duration: 1.6, immediateRender: false }, 0.1);
  if (scrim) tl.fromTo(scrim, { opacity: 0.85 }, { opacity: 1, duration: 1 }, 0.1);
  tl.to({}, { duration: 0.5 }, 1.2);
}

/** Menu pojawia się dopiero po pierwszym przewinięciu. */
function headerOnScroll() {
  const html = document.documentElement;
  const update = () => html.classList.toggle('st-scrolled', window.scrollY > 24);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* ------------------------------------------------------------------ */
/* 02 - portfolio: soczewka (BYQ: lens-accordion-01)                   */
/* ------------------------------------------------------------------ */
function lens(root: HTMLElement) {
  const section = $('[data-st-lens]', root);
  const track = $('[data-st-lens-track]', root);
  const stage = $('[data-st-lens-stage]', root);
  const rows = $$('[data-st-lens-row]', root);
  const imgs = $$<HTMLImageElement>('[data-st-lens-img]', root);
  const captions = $$('[data-st-lens-caption]', root);
  const currentEl = $('[data-st-lens-current]', root);
  if (!section || !track || !stage || rows.length < 3) return;

  const RADIUS = 1.7;
  const PEAK = 11;
  const GAIN = 2.1;
  const EASE_SPEED = 8.5;
  const N = rows.length;

  section.classList.add('is-live');
  // zdjęcia w soczewce muszą być gotowe, zanim wjadą w kadr
  imgs.forEach((im) => (im.loading = 'eager'));

  let minW = 0;
  let maxW = 0;
  let availH = 0;
  let settled = false;

  const measure = () => {
    const vh = window.innerHeight / 100;
    const vw = window.innerWidth / 100;
    const gap = 1.2 * vh;
    // szersze niż we wzorcu - realizacje to poziome kadry witryn
    minW = Math.min(46 * vh, 46 * vw);
    maxW = Math.min(132 * vh, 88 * vw);
    availH = window.innerHeight - 72 - 14 * vh - gap * (N - 1);
  };
  measure();
  window.addEventListener('resize', () => {
    measure();
    settled = false;
  });

  const falloff = (d: number) => {
    const u = Math.max(0, 1 - d / RADIUS);
    return u * u * (3 - 2 * u);
  };

  let target = 0;
  let focal = 0;
  let shown = -1;

  const setIndex = (n: number) => {
    const dir = n > shown ? 1 : -1;
    shown = n;
    if (!currentEl) return;
    currentEl.textContent = String(n + 1).padStart(2, '0');
    gsap.fromTo(
      currentEl,
      { yPercent: 70 * dir, autoAlpha: 0 },
      { yPercent: 0, autoAlpha: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' }
    );
  };

  const layout = () => {
    const weights: [number, number][] = [];
    let sum = 0;
    for (let i = 0; i < N; i++) {
      const v = falloff(Math.abs(i - focal));
      const w = 1 + PEAK * Math.pow(v, GAIN);
      weights.push([w, v]);
      sum += w;
    }
    for (let i = 0; i < N; i++) {
      const [w, v] = weights[i];
      rows[i].style.height = (w / sum) * availH + 'px';
      rows[i].style.width = minW + (maxW - minW) * Math.pow(v, 1.2) + 'px';
      imgs[i].style.filter = `grayscale(${1 - v}) brightness(${0.45 + 0.55 * v})`;
      const cap = Math.min(1, Math.max(0, (v - 0.72) / 0.28));
      if (captions[i]) {
        captions[i].style.opacity = String(cap);
        captions[i].style.transform = `translateY(${(1 - cap) * 14}px)`;
      }
    }
    const n = Math.max(0, Math.min(N - 1, Math.round(focal)));
    if (n !== shown) setIndex(n);
  };

  ScrollTrigger.create({
    trigger: track,
    start: 'top top',
    end: 'bottom bottom',
    pin: stage,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    snap: {
      snapTo: 1 / (N - 1),
      duration: { min: 0.25, max: 0.6 },
      delay: 0.08,
      ease: 'power2.out',
    },
    onUpdate: (self) => {
      target = self.progress * (N - 1);
    },
  });

  gsap.ticker.add((_time: number, deltaMs: number) => {
    const k = 1 - Math.exp((-EASE_SPEED * deltaMs) / 1000);
    focal += (target - focal) * k;
    if (Math.abs(target - focal) < 0.0004) {
      focal = target;
      if (settled) return;
      settled = true;
    } else {
      settled = false;
    }
    layout();
  });

  layout();
}

/* ------------------------------------------------------------------ */
/* 03 - wyważony kadr: obraz zwęża się do jednego kadru (własne)       */
/* ------------------------------------------------------------------ */
function kadr(root: HTMLElement) {
  const pin = $('[data-st-kadr-pin]', root);
  const stage = $('[data-st-kadr-stage]', root);
  const win = $('[data-st-kadr-window]', root);
  const img = $('[data-st-kadr-img]', root);
  const bg = $('[data-st-kadr-bg]', root);
  const corners = $('[data-st-kadr-corners]', root);
  const h2 = $('[data-st-kadr-h2]', root);
  const body = $('[data-st-kadr-body]', root);
  if (!pin || !stage || !win || !img) return;

  const cs = getComputedStyle(win);
  const kx = parseFloat(cs.getPropertyValue('--kx')) || 33;
  const ky = parseFloat(cs.getPropertyValue('--ky')) || 15;
  const frame = { x: 0, y: 0 };
  const paint = () => {
    win.style.setProperty('--kx', `${frame.x}%`);
    win.style.setProperty('--ky', `${frame.y}%`);
  };
  paint();

  let lines: HTMLElement[] = [];
  if (h2) {
    const txt = h2.textContent?.trim() ?? '';
    h2.setAttribute('aria-label', txt);
    h2.innerHTML = txt
      .split(/\s+/)
      .map((w) => `<span class="st-line" aria-hidden="true"><span>${w}</span></span>`)
      .join('');
    lines = $$('.st-line > span', h2);
    gsap.set(lines, { yPercent: 110 });
  }
  gsap.set(corners, { opacity: 0, scale: 1.06 });
  gsap.set(body, { autoAlpha: 0, y: 16 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: pin,
      start: 'top top',
      end: 'bottom bottom',
      pin: stage,
      scrub: 0.9,
    },
  });

  tl.to({}, { duration: 0.25 }, 0);
  // pełny obraz zwęża się do jednego, wyważonego kadru
  tl.to(frame, { x: kx, y: ky, duration: 1.6, ease: 'power2.inOut', onUpdate: paint }, 0.25);
  tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'power2.inOut' }, 0.25);
  if (bg) tl.fromTo(bg, { opacity: 0.9 }, { opacity: 0.22, duration: 1.6 }, 0.25);
  if (lines.length) {
    tl.to(lines, { yPercent: 0, duration: 0.8, ease: 'power3.out', stagger: 0.14 }, 0.7);
  }
  tl.to(corners, { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out' }, 1.6);
  tl.to(body, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 1.9);
  tl.to({}, { duration: 0.6 }, 2.4);
}

/* ------------------------------------------------------------------ */
/* 04 - cichy finał (własne)                                           */
/* ------------------------------------------------------------------ */
function quietEnd(root: HTMLElement) {
  const section = $('[data-st-end]', root);
  const seen = $('[data-st-end-seen]', root);
  const rule = $('[data-st-end-rule]', root);
  const cta = $('[data-st-end-cta]', root);
  if (!section || !seen) return;

  // słowo tli się, dopiero w środku ekranu łapie światło
  gsap.fromTo(
    seen,
    { color: 'rgba(255,255,255,0.14)', textShadow: '0 0 0px rgba(239,211,43,0)' },
    {
      color: '#EFD32B',
      textShadow: '0 0 28px rgba(239,211,43,0.55)',
      ease: 'none',
      scrollTrigger: { trigger: seen, start: 'top 78%', end: 'top 46%', scrub: 0.6 },
    }
  );
  if (rule) {
    gsap.fromTo(
      rule,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: seen, start: 'top 60%', end: 'top 36%', scrub: 0.6 },
      }
    );
  }
  if (cta) {
    gsap.from(cta, {
      autoAlpha: 0,
      y: 18,
      duration: 0.9,
      ease: 'power2.out',
      scrollTrigger: { trigger: cta, start: 'top 88%', toggleActions: 'play none none reverse' },
    });
  }
}

/** Cienka linia postępu całej strony. */
function progress(root: HTMLElement) {
  const fill = $('[data-st-progress]', root);
  if (!fill) return;
  gsap.to(fill, {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
  });
}

/* ------------------------------------------------------------------ */
async function init() {
  const root = $('[data-st-root]');
  if (!root || !document.documentElement.classList.contains('st-on')) return;

  // kolejność ma znaczenie: sekcje przypinane muszą powstać od góry do dołu
  headerOnScroll();
  lamp(root);
  lens(root);
  kadr(root);
  quietEnd(root);
  progress(root);

  ScrollTrigger.refresh();
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

init();
