/**
 * Ruch prototypu "opowieść przewijana" (src/components/Story.astro).
 *
 * Cztery efekty pochodzą z biblioteki BYQ Supply (gems) i są przeniesione
 * z Reacta na czysty TypeScript. Logika i wartości czasowe są przepisane
 * z implementacji wzorcowych - zmieniony jest tylko wygląd (kolory, krój, treść):
 *   heroDive()   <- text-mask-zoom-01
 *   blurReveal() <- scroll-blur-reveal-01
 *   statsFill()  <- stroke-fill-scroll-01
 *   archRail()   <- horizontal-pin-scroll-01
 * Pozostałe (kadr filozofii, finał z latarką, znacznik rozdziału) są własne.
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
  const eyebrow = $('[data-st-hero-eyebrow]', root);
  const cue = $('[data-st-hero-cue]', root);
  const meter1 = $<SVGTextElement>('[data-st-meter="1"]', root);
  const meter2 = $<SVGTextElement>('[data-st-meter="2"]', root);
  if (!pin || !stage || !plate || !photo || !porthole || !caption || !meter1 || !meter2) return;

  const twins1 = $$<SVGTextElement>('[data-st-cut="1"], [data-st-edge="1"]', root);
  const twins2 = $$<SVGTextElement>('[data-st-cut="2"], [data-st-edge="2"]', root);

  // Litera, przez którą wlatujemy: pierwsza z zamkniętym "okiem" w pierwszym wierszu.
  const word = (meter1.textContent ?? '').toUpperCase();
  const closed = 'DOBPQR';
  let APERTURE = [...word].findIndex((ch) => closed.includes(ch));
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
    gsap.from([eyebrow, cue], { autoAlpha: 0, duration: 1.2, delay: 0.9, ease: 'power2.out' });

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
    if (eyebrow) tl.to([eyebrow, cue], { opacity: 0, duration: 0.7, ease: 'none' }, 0.3);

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
/* 02 - filozofia                                                      */
/* ------------------------------------------------------------------ */

/** Słowa nabierają ostrości (BYQ: scroll-blur-reveal-01). */
function blurReveal(text: HTMLElement) {
  const wrapWords = (el: Node): HTMLSpanElement[] => {
    const words: HTMLSpanElement[] = [];
    Array.from(el.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        words.push(...wrapWords(node));
        return;
      }
      if (node.nodeType !== Node.TEXT_NODE) return;
      const frag = document.createDocumentFragment();
      (node.textContent ?? '').split(/(\s+)/).forEach((piece) => {
        if (!piece) return;
        if (/^\s+$/.test(piece)) {
          frag.appendChild(document.createTextNode(' '));
          return;
        }
        const span = document.createElement('span');
        span.className = 'st-word';
        span.textContent = piece;
        frag.appendChild(span);
        words.push(span);
      });
      el.replaceChild(frag, node);
    });
    return words;
  };

  // czytniki dostają pełne zdanie, nie pojedyncze słowa
  text.setAttribute('aria-label', text.textContent?.trim() ?? '');
  const words = wrapWords(text);
  if (!words.length) return;

  gsap.set(words, { opacity: 0.12, filter: 'blur(10px)', y: '0.3em' });
  gsap.set(text, { transformOrigin: '0% 50%', rotate: 2.5 });

  gsap.to(text, {
    rotate: 0,
    ease: 'none',
    scrollTrigger: { trigger: text, start: 'top bottom', end: 'top 40%', scrub: 0.6 },
  });

  gsap
    .timeline({
      scrollTrigger: { trigger: text, start: 'top 92%', end: 'bottom 85%', scrub: 0.6 },
    })
    .to(words, {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      duration: 1,
      ease: 'power1.out',
      stagger: 0.16,
    });
}

/** Kadr otwiera się ze szczeliny, zdjęcie osiada z powiększenia (własne). */
function philFrame(root: HTMLElement) {
  const section = $('.st-phil', root);
  const frame = $('[data-st-frame]', root);
  const img = $('[data-st-frame-img]', root);
  const corners = $('[data-st-corners]', root);
  const h2 = $('[data-st-lines]', root);
  const eyebrow = $('[data-st-rise]', root);
  if (!section || !frame || !img) return;

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: section, start: 'top 85%', end: 'top -25%', scrub: 0.8 },
    })
    .fromTo(frame, { clipPath: 'inset(18% 46% 18% 46%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1 }, 0)
    .fromTo(img, { scale: 1.45 }, { scale: 1.06, duration: 1 }, 0)
    .fromTo(corners, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.3 }, 0.7);

  // kadr zostaje w miejscu, tekst przewija się obok (tylko układ dwukolumnowy;
  // position: sticky tu nie zadziała, bo .site ma overflow-x: hidden)
  const media = $('.st-phil__media', root);
  if (media) {
    ScrollTrigger.matchMedia({
      '(min-width: 861px)': () => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: () => `+=${Math.max(0, section.offsetHeight - window.innerHeight)}`,
          pin: media,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
      },
    });
  }

  // powolny dryf zdjęcia przez cały rozdział
  gsap.to(img, {
    yPercent: -5,
    ease: 'none',
    scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true },
  });

  if (h2) {
    const txt = h2.textContent?.trim() ?? '';
    h2.setAttribute('aria-label', txt);
    h2.innerHTML = txt
      .split(/\s+/)
      .map((w) => `<span class="st-line" aria-hidden="true"><span>${w}</span></span>`)
      .join('');
    gsap.from($$('.st-line > span', h2), {
      yPercent: 110,
      duration: 1.1,
      ease: 'expo.out',
      stagger: 0.12,
      scrollTrigger: { trigger: h2, start: 'top 82%', toggleActions: 'play none none reverse' },
    });
  }
  if (eyebrow) {
    gsap.from(eyebrow, {
      autoAlpha: 0,
      y: 16,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: eyebrow, start: 'top 86%', toggleActions: 'play none none reverse' },
    });
  }
}

/* ------------------------------------------------------------------ */
/* liczby - kontur wypełnia się treścią (BYQ: stroke-fill-scroll-01)   */
/* ------------------------------------------------------------------ */
function statsFill(root: HTMLElement) {
  const pin = $('[data-st-stats-pin]', root);
  const stage = $('[data-st-stats-stage]', root);
  const statement = $('[data-st-stats-statement]', root);
  const fills = $$('[data-st-fill]', root);
  if (!pin || !stage || !statement || !fills.length) return;

  const closed = fills.map((_, i) => (i === 0 ? 40 : 100));
  fills.forEach((el, i) => {
    gsap.set(el, { clipPath: `inset(0% ${closed[i]}% 0% 0%)` });
  });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: pin,
      start: 'top top',
      end: 'bottom bottom',
      pin: stage,
      scrub: 0.8,
    },
  });

  let at = 0;
  fills.forEach((el, i) => {
    const dur = closed[i] / 100;
    tl.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: dur }, at);
    at += dur * 0.85;
  });
  tl.to({}, { duration: 0.12 });

  tl.fromTo(statement, { y: '2.5vh' }, { y: '-2.5vh', duration: tl.duration(), ease: 'none' }, 0);
}

/* ------------------------------------------------------------------ */
/* 03 - archiwum na szynie (BYQ: horizontal-pin-scroll-01)             */
/* ------------------------------------------------------------------ */
function archRail(root: HTMLElement) {
  const track = $('[data-st-arch-track]', root);
  const stage = $('[data-st-arch-stage]', root);
  const rail = $('[data-st-arch-rail]', root);
  const panels = $$('[data-st-panel]', root);
  const copies = $$('[data-st-panel-copy]', root);
  const imgs = $$('[data-st-panel-img]', root);
  const currentEl = $('[data-st-arch-current]', root);
  const fill = $('[data-st-arch-fill]', root);
  if (!track || !stage || !rail || panels.length < 2) return;

  const step = () => panels[1].offsetLeft - panels[0].offsetLeft;

  const DWELL_IN = 0.3;
  const SLIDE = 1;
  const DWELL = 0.35;
  const SETTLE = 0.6;

  gsap.set(copies.slice(1), { autoAlpha: 0, x: 90 });
  // realizacje poza kadrem są "zakryte": bez koloru i przygaszone
  const VEILED = 'grayscale(1) brightness(0.45)';
  const SHOWN = 'grayscale(0) brightness(1)';
  gsap.set(imgs, { filter: VEILED });
  gsap.set(imgs[0], { filter: SHOWN });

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
      scrub: 1,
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
        duration: { min: 0.3, max: 0.7 },
        delay: 0.06,
        ease: 'power2.inOut',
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
    tl.to(rail, { x: () => -step() * (k + 1), duration: SLIDE, ease: 'power2.inOut' }, cursor);
    tl.to(copies[k], { autoAlpha: 0, x: -70, duration: 0.45, ease: 'power1.in' }, cursor + 0.05);
    tl.to(copies[k + 1], { autoAlpha: 1, x: 0, duration: 0.55, ease: 'power2.out' }, cursor + 0.45);
    tl.to(imgs[k], { filter: VEILED, duration: 0.45, ease: 'none' }, cursor + 0.05);
    tl.to(imgs[k + 1], { filter: SHOWN, duration: 0.55, ease: 'none' }, cursor + 0.45);
    midTimes.push(cursor + SLIDE * 0.5);
    restTimes.push(cursor + SLIDE);
    cursor += SLIDE + (k < panels.length - 2 ? DWELL : 0);
  }

  tl.to({}, { duration: SETTLE }, cursor);
  restTimes.push(cursor + SETTLE);

  const total = tl.totalDuration();
  snapPoints = restTimes.map((t) => t / total);

  tl.fromTo(imgs, { xPercent: -10.5 }, { xPercent: 0, duration: total, ease: 'none' }, 0);
  if (fill) tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: total, ease: 'none' }, 0);
}

/* ------------------------------------------------------------------ */
/* 04 - finał: latarka prowadzona przewijaniem (własne)                */
/* ------------------------------------------------------------------ */
function finale(root: HTMLElement) {
  const pin = $('[data-st-fin-pin]', root);
  const stage = $('[data-st-fin-stage]', root);
  const w1 = $('[data-st-fin-w1]', root);
  const lit = $('[data-st-fin-lit]', root);
  const underline = $('[data-st-fin-underline]', root);
  const after = $('[data-st-fin-after]', root);
  const glow = $('[data-st-fin-glow]', root);
  if (!pin || !stage || !lit || !after) return;

  const beam = { x: -30, r: 0.9 };
  const paint = () => {
    lit.style.setProperty('--mx', `${beam.x}%`);
    lit.style.setProperty('--mr', `${beam.r}em`);
  };
  paint();

  gsap.set(after, { autoAlpha: 0, y: 24 });
  gsap.set(underline, { scaleX: 0 });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: pin,
      start: 'top top',
      end: 'bottom bottom',
      pin: stage,
      scrub: 0.8,
    },
  });

  if (w1) tl.fromTo(w1, { opacity: 0.18 }, { opacity: 1, duration: 0.5 }, 0);
  // snop światła przesuwa się po słowie...
  tl.to(beam, { x: 118, duration: 1.5, ease: 'sine.inOut', onUpdate: paint }, 0.25);
  // ...wraca na środek i rozlewa się na całość
  tl.to(beam, { x: 50, duration: 0.6, ease: 'sine.inOut', onUpdate: paint }, 1.75);
  tl.to(beam, { r: 6, duration: 0.8, ease: 'power2.in', onUpdate: paint }, 2.1);
  tl.to(underline, { scaleX: 1, duration: 0.7, ease: 'power2.out' }, 2.3);
  if (glow) tl.to(glow, { opacity: 1, duration: 0.9 }, 2.2);
  tl.to(after, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 3.0);
  tl.to({}, { duration: 0.5 }, 3.7);
}

/* ------------------------------------------------------------------ */
/* znacznik rozdziału + postęp                                         */
/* ------------------------------------------------------------------ */
function chapterRail(root: HTMLElement) {
  const rail = $('[data-st-rail]', root);
  const label = $('[data-st-rail-label]', root);
  const fill = $('[data-st-rail-fill]', root);
  if (!rail || !label) return;
  const names: string[] = JSON.parse(rail.dataset.chapters ?? '[]');
  let current = 0;

  const show = (n: number) => {
    if (n === current || !names[n]) return;
    const dir = n > current ? 1 : -1;
    current = n;
    gsap.to(label, {
      yPercent: -80 * dir,
      autoAlpha: 0,
      duration: 0.22,
      ease: 'power1.in',
      overwrite: true,
      onComplete: () => {
        label.textContent = names[n];
        gsap.fromTo(
          label,
          { yPercent: 80 * dir, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.out' }
        );
      },
    });
  };

  $$('[data-st-chapter]', root).forEach((sec) => {
    const n = Number(sec.dataset.stChapter);
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => self.isActive && show(n),
    });
  });

  if (fill) {
    gsap.to(fill, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
    });
  }
  // znacznik znika, gdy opowieść się kończy (stopka)
  ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom 85%',
    onToggle: (self) => rail.classList.toggle('is-hidden', !self.isActive),
  });
}

/* ------------------------------------------------------------------ */
async function init() {
  const root = $('[data-st-root]');
  if (!root || !document.documentElement.classList.contains('st-on')) return;

  // kolejność ma znaczenie: sekcje przypinane muszą powstać od góry do dołu
  await heroDive(root);
  philFrame(root);
  const statement = $('[data-st-blur]', root);
  if (statement) blurReveal(statement);
  statsFill(root);
  archRail(root);
  finale(root);
  chapterRail(root);

  ScrollTrigger.refresh();
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

init();
