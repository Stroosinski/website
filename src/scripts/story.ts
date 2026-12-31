/**
 * Ruch prototypu "opowieść przewijana" (src/components/Story.astro).
 *
 * Dwa efekty pochodzą z biblioteki BYQ Supply (gems) i są przeniesione
 * z Reacta na czysty TypeScript. Logika i wartości czasowe są przepisane
 * z implementacji wzorcowych - zmieniony jest tylko wygląd (kolory, krój, treść):
 *   lamp()     <- lamp-reveal-01 (zapłon w CSS, tutaj tylko wyzwolenie)
 *   fold()     <- fold-reveal-01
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

/* ------------------------------------------------------------------ */
/* 01b - jasna wersja: karta ze zdjęciem zwija się do kolażu          */
/*       (BYQ: hero-to-collage-01, wartości ruchu jak we wzorcu)      */
/* ------------------------------------------------------------------ */
function open(root: HTMLElement) {
  const track = $('[data-st-open-track]', root);
  const stage = $('[data-st-open-stage]', root);
  const main = $('[data-st-open-main]', root);
  const title = $('[data-st-open-title]', root);
  const left = $$('[data-st-open-left] > *', root);
  const right = $$('[data-st-open-right] > *', root);
  if (!track || !stage || !main || !title) return;

  const SHRINK = 5.225;
  const TITLE_AT = 1.306;
  const TITLE = 1.829;
  const SIDES_AT = 5.047;
  const SIDE = 4.7;

  // pole sceny bez odstępów (u góry bywa miejsce na menu)
  const box = () => {
    const cs = getComputedStyle(stage);
    return {
      w: stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
      h: stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom),
    };
  };
  const stacked = () => stage.clientWidth < 768;
  const cardH = () => {
    const { w, h } = box();
    return stacked() ? Math.min(564, w * 1.1, h - w * 0.96) : Math.min(564, h - 96, w * 0.75);
  };
  const cardW = () => Math.min(box().w, (cardH() * 448) / 564);

  // menu wysuwa się, gdy myszka zbliży się do górnej krawędzi
  const html = document.documentElement;
  const header = document.querySelector<HTMLElement>('.site > header');
  window.addEventListener(
    'mousemove',
    (e) => {
      const over = !!header && header.matches(':hover');
      if (e.clientY < 70 || over) html.classList.add('st-hdr');
      else if (e.clientY > 130) html.classList.remove('st-hdr');
    },
    { passive: true }
  );
  header?.addEventListener('focusin', () => html.classList.add('st-hdr'));
  header?.addEventListener('focusout', () => html.classList.remove('st-hdr'));

  // na zwiniętej karcie zostaje samo ostatnie słowo hasła, przesunięte na jej środek
  const h1 = $('.st-open__title', title);
  const lead = $('[data-st-open-lead]', title);
  const last = $('[data-st-open-last]', title);
  const bar = $('.st-open__bar', title);
  const head = $('[data-st-open-head]', title);
  const tagline = $('[data-st-open-tagline]', title);
  const fleeing = [lead, tagline].filter(Boolean) as HTMLElement[];
  const fading = [bar].filter(Boolean) as HTMLElement[];
  const lastX = () => (h1 && last ? h1.offsetWidth / 2 - (last.offsetLeft + last.offsetWidth / 2) : 0);
  // dłuższe słowo (np. polskie „wrażenia") zmniejsza się, żeby zmieścić się na karcie
  const lastScale = () => (last ? Math.min(1, (cardW() * 0.84) / last.offsetWidth) : 1);
  const lastY = () =>
    h1 && last && head ? head.offsetHeight / 2 - (h1.offsetTop + last.offsetTop + last.offsetHeight / 2) : 0;

  gsap.set(left, { opacity: 0, xPercent: -20, scale: 0.7 });
  gsap.set(right, { opacity: 0, xPercent: 20, scale: 0.7 });
  const grow = { opacity: 1, xPercent: 0, scale: 1, duration: SIDE, stagger: 1 };

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        pin: stage,
        scrub: 0.8,
        invalidateOnRefresh: true,
      },
    })
    .fromTo(main, { width: '100%', height: '100%' }, { width: cardW, height: cardH, duration: SHRINK, ease: 'sine.out' }, 0)
    // reszta hasła i podpis uciekają w lewo razem z obrazem, zanim ostatnie słowo zdąży na nie najechać
    .to(fleeing, { x: () => -stage.clientWidth * 0.42, duration: 1.7 }, 0)
    .to(fleeing, { opacity: 0, duration: 1.15, ease: 'power1.in' }, 0)
    .to(fading, { opacity: 0, duration: TITLE }, TITLE_AT)
    .to(last, { x: lastX, y: lastY, scale: lastScale, duration: SHRINK, ease: 'sine.out' }, 0)
    .to(left, grow, SIDES_AT)
    .to(right, grow, SIDES_AT);
}

/** Menu pojawia się dopiero po pierwszym przewinięciu. */
function headerOnScroll() {
  const html = document.documentElement;
  const update = () => html.classList.toggle('st-scrolled', window.scrollY > 24);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* ------------------------------------------------------------------ */
/* 02 - portfolio: parawan (BYQ: fold-reveal-01)                     */
/* ------------------------------------------------------------------ */
function fold(root: HTMLElement) {
  const section = $('[data-st-fold]', root);
  const track = $('[data-st-fold-track]', root);
  const stage = $('[data-st-fold-stage]', root);
  const frame = $('[data-st-fold-frame]', root);
  const strips = $$('[data-st-fold-strip]', root);
  const imgs = $$<HTMLImageElement>('[data-st-fold-img]', root);
  const captions = $$('[data-st-fold-caption]', root);
  const currentEl = $('[data-st-fold-current]', root);
  if (!section || !track || !stage || !frame || !strips.length) return;

  section.classList.add('is-live');
  imgs.forEach((im) => (im.loading = 'eager'));

  // mniej skrzydeł na wąskim ekranie, żeby każde było czytelne
  const N = window.innerWidth < 700 ? 6 : 10;
  const sets = strips.map((strip, k) => {
    const panels: HTMLElement[] = [];
    const shades: HTMLElement[] = [];
    for (let i = 0; i < N; i++) {
      const panel = document.createElement('div');
      panel.className = 'st-fold__panel';
      panel.style.backgroundImage = `url('${imgs[k].getAttribute('src')}')`;
      const shade = document.createElement('div');
      shade.className = 'st-fold__shade';
      panel.appendChild(shade);
      strip.appendChild(panel);
      panels.push(panel);
      shades.push(shade);
    }
    return { panels, shades };
  });

  // wzorzec rozciąga zdjęcie na ramę; tu kadr jest przycinany jak object-fit: cover
  const place = () => {
    const W = frame.clientWidth;
    const H = frame.clientHeight;
    sets.forEach(({ panels }, k) => {
      const im = imgs[k];
      const r = im.naturalWidth && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 16 / 9.3;
      const bw = Math.max(W, H * r);
      const bh = bw / r;
      const ox = (bw - W) / 2;
      const oy = (bh - H) / 2;
      panels.forEach((p, i) => {
        p.style.backgroundSize = `${bw}px ${bh}px`;
        p.style.backgroundPosition = `${-(ox + (i * W) / N)}px ${-oy}px`;
      });
    });
  };
  place();
  imgs.forEach((im) => im.complete || im.addEventListener('load', place, { once: true }));
  window.addEventListener('resize', place);

  const foldedY = (i: number) => (i % 2 ? -82 : 82);
  sets.forEach(({ panels, shades }) => {
    gsap.set(panels, {
      rotationY: foldedY,
      transformOrigin: (i: number) => (i % 2 ? 'right center' : 'left center'),
      z: -40,
    });
    gsap.set(shades, { opacity: 1 });
  });
  gsap.set(captions, { autoAlpha: 0, y: 24 });
  // złożone skrzydła kolejnych realizacji nie mogą zasłaniać tej na wierzchu
  gsap.set(strips.slice(1), { autoAlpha: 0 });

  let shown = 0;
  const setIndex = (n: number) => {
    if (n === shown || !currentEl) return;
    const dir = n > shown ? 1 : -1;
    shown = n;
    currentEl.textContent = String(n + 1).padStart(2, '0');
    gsap.fromTo(
      currentEl,
      { yPercent: 70 * dir, autoAlpha: 0 },
      { yPercent: 0, autoAlpha: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' }
    );
  };

  const count = sets.length;
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      pin: stage,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => setIndex(Math.min(count - 1, Math.floor(self.progress * count))),
    },
  });

  sets.forEach(({ panels, shades }, k) => {
    const at = k * 2.1;
    // rozkładanie: wartości ruchu jak we wzorcu BYQ
    if (k > 0) tl.set(strips[k], { autoAlpha: 1 }, at);
    tl.to(panels, { rotationY: 0, z: 0, ease: 'power2.out', duration: 0.4, stagger: { each: 0.04, from: 'start' } }, at);
    tl.to(shades, { opacity: 0, ease: 'power1.out', duration: 0.4, stagger: { each: 0.04, from: 'start' } }, at);
    tl.to(captions[k], { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.3 }, at + 0.45);
    if (k < count - 1) {
      // składanie przed następną realizacją: ten sam ruch wstecz
      const out = at + 1.45;
      tl.to(captions[k], { autoAlpha: 0, y: -16, ease: 'power1.in', duration: 0.2 }, out);
      tl.to(panels, { rotationY: foldedY, z: -40, ease: 'power2.in', duration: 0.4, stagger: { each: 0.04, from: 'start' } }, out + 0.1);
      tl.to(shades, { opacity: 1, ease: 'power1.in', duration: 0.4, stagger: { each: 0.04, from: 'start' } }, out + 0.1);
      tl.set(strips[k], { autoAlpha: 0 }, at + 2.09);
    } else {
      tl.to({}, { duration: 1 });
    }
  });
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
  const polaroid = $('[data-st-kadr-polaroid]', root);
  const h2 = $('[data-st-kadr-h2]', root);
  const body = $('[data-st-kadr-body]', root);
  if (!pin || !stage || !win || !img) return;

  const cs = getComputedStyle(win);
  const kx = parseFloat(cs.getPropertyValue('--kx')) || 33;
  const ky = parseFloat(cs.getPropertyValue('--ky')) || 15;
  const ksm = parseFloat(getComputedStyle(stage).getPropertyValue('--ksm')) || 0;
  const frame = { x: 0, y: 0 };
  const paint = () => {
    win.style.setProperty('--kx', `${frame.x}%`);
    win.style.setProperty('--ks', `${kx ? (frame.x / kx) * ksm : 0}%`);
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
  if (polaroid) {
    // jasna wersja: kadr staje się odbitką z polaroida - biała ramka, ciepły filtr, lekki przechył
    const TILT = -3;
    gsap.set(polaroid, { opacity: 0, scale: 1.05, rotation: TILT });
    tl.to(polaroid, { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, 1.45);
    tl.to([win, h2].filter(Boolean), { rotation: TILT, duration: 0.6, ease: 'power2.out' }, 1.3);
    tl.fromTo(
      img,
      { filter: 'sepia(0) saturate(1) contrast(1) brightness(1)' },
      { filter: 'sepia(0.32) saturate(1.3) contrast(0.9) brightness(1.08)', duration: 0.7, immediateRender: false },
      1.3
    );
    tl.fromTo(win, { '--kf': 0 }, { '--kf': 1, duration: 0.7 }, 1.3);
  } else {
    tl.to(corners, { opacity: 1, scale: 1, duration: 0.4, ease: 'power2.out' }, 1.6);
  }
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
  // jasna wersja: ciemne słowo w żółtej poświacie zamiast żółtego na czerni
  const light = root.classList.contains('st--light');

  // słowo tli się, dopiero w środku ekranu łapie światło
  gsap.fromTo(
    seen,
    { color: light ? 'rgba(10,10,10,0.14)' : 'rgba(255,255,255,0.14)', textShadow: '0 0 0px rgba(239,211,43,0)' },
    {
      color: light ? '#0A0A0A' : '#EFD32B',
      textShadow: light
        ? '0 0 14px rgba(239,211,43,1), 0 0 30px rgba(239,211,43,1), 0 0 60px rgba(239,211,43,0.8)'
        : '0 0 28px rgba(239,211,43,0.55)',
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
  // finał zajmuje cały ekran i chwilę stoi, zanim wjedzie stopka
  // (2026-12-31) finał nie odjeżdża w górę: zostaje przypięty do końca strony, a stopka nasuwa się na niego od dołu
  const footer = document.querySelector<HTMLElement>('.site > footer, footer');
  const hold = document.createElement('div');
  hold.setAttribute('aria-hidden', 'true');
  hold.style.height = '55vh';
  section.after(hold);
  if (footer) {
    footer.style.position = 'relative';
    footer.style.zIndex = '3';
    const bg = getComputedStyle(footer).backgroundColor;
    if (!bg || bg === 'transparent' || bg === 'rgba(0, 0, 0, 0)') {
      footer.style.backgroundColor = light ? '#f1efea' : '#000';
    }
  }
  // sekcja niższa o wysokość stopki: po dojechaniu do końca napis z przyciskiem stoi na środku nad stopką.
  // Gdy stopka zajmuje ponad pół ekranu (telefon), zostaje zwykłe przewijanie bez przypięcia.
  const fits = () => !!footer && footer.offsetHeight < window.innerHeight * 0.5;
  const size = () => {
    if (fits()) {
      section.style.minHeight = `${window.innerHeight - footer!.offsetHeight}px`;
      section.style.paddingTop = section.style.paddingBottom = '6vh';
      hold.style.height = '55vh';
    } else {
      section.style.minHeight = section.style.paddingTop = section.style.paddingBottom = '';
      hold.style.height = '0px';
    }
  };
  size();
  ScrollTrigger.addEventListener('refreshInit', size);
  ScrollTrigger.matchMedia({
    '(min-width: 1px)': () => {
      if (fits()) ScrollTrigger.create({ trigger: section, start: 'top top', end: 'max', pin: true, pinSpacing: false });
    },
  });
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
  open(root);
  fold(root);
  kadr(root);
  quietEnd(root);
  progress(root);

  ScrollTrigger.refresh();
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

init();
