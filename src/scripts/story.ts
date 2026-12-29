/**
 * Ruch prototypu "opowieść przewijana" (src/components/Story.astro).
 *
 * Dwa efekty pochodzą z biblioteki BYQ Supply (gems) i są przeniesione
 * z Reacta na czysty TypeScript. Logika i wartości czasowe są przepisane
 * z implementacji wzorcowych - zmieniony jest tylko wygląd (kolory, krój, treść):
 *   heroDive() <- text-mask-zoom-01
 *   lens()     <- lens-accordion-01
 * Pozostałe (wyważony kadr, cichy finał, linia postępu) są własne.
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
/* 01 - przelot przez literę (BYQ: text-mask-zoom-01)                  */
/* ------------------------------------------------------------------ */
function heroDive(root: HTMLElement) {
  const pin = $('[data-st-hero-pin]', root);
  const stage = $('[data-st-hero-stage]', root);
  const plate = $<SVGSVGElement>('[data-st-hero-plate]', root);
  const photo = $<HTMLImageElement>('[data-st-hero-photo]', root);
  const porthole = $<HTMLImageElement>('[data-st-hero-porthole]', root);
  const caption = $('[data-st-hero-copy]', root);
  const scrim = $('[data-st-hero-scrim]', root);
  const cue = $('[data-st-hero-cue]', root);
  const meter1 = $<SVGTextElement>('[data-st-meter="1"]', root);
  const meter2 = $<SVGTextElement>('[data-st-meter="2"]', root);
  if (!pin || !stage || !plate || !photo || !porthole || !caption || !meter1 || !meter2) return;

  const twins1 = $$<SVGTextElement>('[data-st-cut="1"], [data-st-edge="1"]', root);
  const twins2 = $$<SVGTextElement>('[data-st-cut="2"], [data-st-edge="2"]', root);

  // Litera, przez którą wlatujemy: pierwsza z zamkniętym "okiem" w pierwszym wierszu.
  const word = (meter1.textContent ?? '').toUpperCase();
  // okrągłe "oko" (O, D) daje najczystszy przelot, potem pozostałe zamknięte litery
  let APERTURE = -1;
  for (const ch of 'ODQBPR') {
    APERTURE = word.indexOf(ch);
    if (APERTURE >= 0) break;
  }
  if (APERTURE < 0) APERTURE = 0;
  const glyph = word[APERTURE] ?? 'O';

  let K = 20;
  let ox = 0;
  let oy = 0;
  let stageW = 1;
  let stageH = 1;
  let cxU = 0;
  let cyU = 0;
  let aU = 1;
  let bU = 1;
  let dKx = 1;
  let dKy = 1;
  let u1 = 0.25;
  let apertureFound = false;
  let lastS = 1;
  let resizeRaf = 0;

  function widestGap(inkAtIdx: (i: number) => boolean, len: number) {
    const runs: [number, number][] = [];
    let s = -1;
    for (let i = 0; i <= len; i++) {
      const ink = i < len && inkAtIdx(i);
      if (ink && s < 0) s = i;
      if (!ink && s >= 0) {
        runs.push([s, i]);
        s = -1;
      }
    }
    if (runs.length < 2) return null;
    let best: { start: number; end: number } | null = null;
    for (let i = 1; i < runs.length; i++) {
      const gap = { start: runs[i - 1][1], end: runs[i][0] };
      if (!best || gap.end - gap.start > best.end - best.start) best = gap;
    }
    return best && best.end - best.start >= 10 ? best : null;
  }

  function scanCounter(extent: DOMRect, fontSizePx: number, baselineY: number) {
    const PAD = 12;
    const cw = Math.ceil(extent.width) + PAD * 2;
    const ch = Math.ceil(extent.height) + PAD * 2;
    if (cw < 24 || ch < 24) return null;
    const cv = document.createElement('canvas');
    cv.width = cw;
    cv.height = ch;
    const c = cv.getContext('2d', { willReadFrequently: true });
    if (!c) return null;
    c.font = `900 ${fontSizePx}px ${getComputedStyle(meter1!).fontFamily}`;
    c.textBaseline = 'alphabetic';
    c.fillText(glyph, PAD, PAD + (baselineY - extent.y));
    const data = c.getImageData(0, 0, cw, ch).data;
    const inkAt = (x: number, y: number) => data[(y * cw + x) * 4 + 3] > 128;
    let top = -1;
    let bottom = -1;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        if (inkAt(x, y)) {
          if (top < 0) top = y;
          bottom = y;
          break;
        }
      }
    }
    if (top < 0 || bottom - top < 24) return null;
    const midY = Math.round((top + bottom) / 2);
    const gapX = widestGap((x) => inkAt(x, midY), cw);
    if (!gapX) return null;
    const midX = Math.round((gapX.start + gapX.end) / 2);
    const gapY = widestGap((y) => inkAt(midX, y), ch);
    if (!gapY) return null;
    return {
      cx: extent.x + (midX - PAD),
      cy: extent.y + ((gapY.start + gapY.end) / 2 - PAD),
      a: (gapX.end - gapX.start) / 2,
      b: (gapY.end - gapY.start) / 2,
    };
  }

  function layout() {
    const w = stage!.clientWidth;
    const h = stage!.clientHeight;
    const PROBE = 100;
    for (const m of [meter1!, meter2!]) {
      m.setAttribute('font-size', String(PROBE));
      m.setAttribute('x', '0');
      m.setAttribute('y', '0');
    }
    const probeWidth = Math.max(meter1!.getComputedTextLength(), meter2!.getComputedTextLength(), 1);
    // dwa wiersze: szerokość 90% sceny, ale nie wyżej niż ~62% jej wysokości
    const LEAD = 0.9;
    const fs = Math.min((PROBE * w * 0.9) / probeWidth, (h * 0.62) / (1 + LEAD));
    meter1!.setAttribute('font-size', String(fs));
    meter2!.setAttribute('font-size', String(fs));
    meter1!.setAttribute('x', String(w / 2));
    meter2!.setAttribute('x', String(w / 2));
    meter1!.setAttribute('y', String(h / 2));
    meter2!.setAttribute('y', String(h / 2 + fs * LEAD));
    const b1 = meter1!.getBBox();
    const b2 = meter2!.getBBox();
    const top = Math.min(b1.y, b2.y);
    const bottom = Math.max(b1.y + b1.height, b2.y + b2.height);
    const shift = h / 2 - (top + bottom) / 2 + h * 0.015;
    const y1 = h / 2 + shift;
    const y2 = y1 + fs * LEAD;
    meter1!.setAttribute('y', String(y1));
    meter2!.setAttribute('y', String(y2));
    for (const el of twins1) {
      el.setAttribute('font-size', String(fs));
      el.setAttribute('x', String(w / 2));
      el.setAttribute('y', String(y1));
    }
    for (const el of twins2) {
      el.setAttribute('font-size', String(fs));
      el.setAttribute('x', String(w / 2));
      el.setAttribute('y', String(y2));
    }

    const clampS = 9000 / fs;
    const o = meter1!.getExtentOfChar(APERTURE);
    let counter: { cx: number; cy: number; a: number; b: number } | null = null;
    try {
      counter = scanCounter(o as unknown as DOMRect, fs, y1);
    } catch {
      counter = null;
    }

    if (counter) {
      apertureFound = true;
      stageW = w;
      stageH = h;
      cxU = counter.cx;
      cyU = counter.cy;
      aU = counter.a * 0.78;
      bU = counter.b * 0.78;
      dKx = (w / 2) * 1.45;
      dKy = (h / 2) * 1.45;
      u1 = Math.min(0.5, Math.max((2 * bU * 1.2) / h, (2 * aU * 1.2) / w, 1 / 20));
      const ringExit =
        Math.sqrt(Math.pow(w / 2 / counter.a, 2) + Math.pow(h / 2 / counter.b, 2)) * 1.12;
      K = Math.max(6, Math.min(ringExit, clampS));
      ox = (K * cxU - w / 2) / (K - 1);
      oy = (K * cyU - h / 2) / (K - 1);
      gsap.set(porthole, { transformOrigin: '0 0', opacity: 1 });
    } else {
      apertureFound = false;
      K = Math.max(4, Math.min(20, clampS));
      ox = o.x + o.width / 2;
      oy = o.y + o.height / 2;
      gsap.set(porthole, { opacity: 0 });
    }
    gsap.set(plate, { transformOrigin: `${ox}px ${oy}px` });
    applyDive(lastS);
  }

  function plateAlpha(s: number) {
    const f0 = (apertureFound ? 0.8 : 0.3) * K;
    const f1 = (apertureFound ? 0.95 : 0.75) * K;
    if (s <= f0) return 1;
    if (s >= f1) return 0;
    return 1 - (s - f0) / (f1 - f0);
  }

  function applyDive(s: number) {
    lastS = s;
    gsap.set(plate, { scale: s, opacity: plateAlpha(s) });
    if (!apertureFound) return;
    const t = Math.log(s) / Math.log(K);
    const u = Math.exp((1 - t) * Math.log(u1));
    const cx = ox + s * (cxU - ox);
    const cy = oy + s * (cyU - oy);
    const ex = Math.min(Math.exp((1 - t) * Math.log(aU) + t * Math.log(dKx)) / u, stageW / 2);
    const ey = Math.min(Math.exp((1 - t) * Math.log(bU) + t * Math.log(dKy)) / u, stageH / 2);
    gsap.set(porthole, {
      x: cx - (u * stageW) / 2,
      y: cy - (u * stageH) / 2,
      scaleX: u,
      scaleY: u,
      clipPath: `ellipse(${ex}px ${ey}px at 50% 50%)`,
    });
  }

  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    // na telefonie chowający się pasek adresu zmienia tylko wysokość - pomijamy
    if (window.innerWidth === lastW && 'ontouchstart' in window) return;
    lastW = window.innerWidth;
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(layout);
  });

  function build() {
    layout();

    // światło zapala się wewnątrz liter
    gsap.fromTo(
      [photo, porthole],
      { filter: 'brightness(0)' },
      { filter: 'brightness(1.15)', duration: 2.2, ease: 'power2.out', delay: 0.15 }
    );
    if (cue) gsap.from(cue, { autoAlpha: 0, duration: 1.2, delay: 0.9, ease: 'power2.out' });

    gsap.set(caption, { autoAlpha: 0, y: 14 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: 'bottom bottom',
        pin: stage,
        scrub: 0.9,
      },
    });

    tl.to({}, { duration: 0.8 }, 0);
    if (cue) tl.to(cue, { opacity: 0, duration: 0.7, ease: 'none' }, 0.3);

    const dive = { p: 0 };
    tl.to(
      dive,
      {
        p: 1,
        duration: 6.2,
        ease: 'sine.in',
        onUpdate: () => applyDive(Math.pow(K, dive.p)),
      },
      0.8
    );

    tl.to(porthole, { autoAlpha: 0, duration: 0.15 }, 7.05);
    tl.to(photo, { scale: 1.06, ease: 'none', duration: 2.4 }, 7.35);
    if (scrim) tl.to(scrim, { opacity: 1, ease: 'none', duration: 1.1 }, 7.2);
    tl.to(caption, { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 1.1 }, 7.6);
    tl.to({}, { duration: 1.6 }, 9.8);
  }

  const fontReady = document.fonts?.load
    ? Promise.race([
        document.fonts.load('900 100px Roboto', word).then(() => document.fonts.ready),
        new Promise((r) => setTimeout(r, 2500)),
      ])
    : Promise.resolve();
  return fontReady.then(build, build);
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
    availH = window.innerHeight - 72 - 9 * vh - gap * (N - 1);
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
  await heroDive(root);
  lens(root);
  kadr(root);
  quietEnd(root);
  progress(root);

  ScrollTrigger.refresh();
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

init();
