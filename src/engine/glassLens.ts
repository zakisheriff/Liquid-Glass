/**
 * Draws the inside of a lifted lens with WebGL: the page, the bar and the
 * selected icons, bent in one continuous image. It has no motion of its own.
 * lensTrack's springs say where the lens is (LensFrame) and this only paints
 * it. Without WebGL2, or with reduced motion, the filter lens is used instead.
 */
import { useEffect, useRef, useState } from 'react';
import { drawAround, drawDom } from '../vendor/liquid-glass-ui/dom-snapshot';
import { getGlassEngine, rgbCss, surfaceColorOf, type GlassView, type Rgb } from '../vendor/liquid-glass-ui/engine';
import { faceOf } from '../vendor/liquid-glass-ui/glass-surface';
import { clamp, prefersReducedMotion } from './spring';

/** Where the lens is on this frame, in the bar's own px. */
export interface LensFrame {
  cx: number;
  cy: number;
  w: number;
  h: number;
  /** 0 = the resting pill, 1 = fully lifted. */
  lift: number;
}

/** Room for the lens and its shadow around the bar (px). */
const PAD = { x: 32, top: 24, bottom: 44 };
/** The page is pictured this much further out, for what the rim draws in. */
const ROOM = 40;
/** The lens height the engine's bend is measured for. */
const DESIGN = 78;
const SHADE = (80 * 1.35) / 120;

const images = new Map<string, HTMLImageElement>();
function imageOf(src: string, onLoad: () => void) {
  let image = images.get(src);
  if (!image) {
    if (images.size > 200) images.clear();
    image = new Image();
    if (/^https?:/.test(src) && new URL(src).origin !== location.origin) image.crossOrigin = 'anonymous';
    image.src = src;
    images.set(src, image);
  }
  if (image.complete && image.naturalWidth) return image;
  image.addEventListener('load', onLoad, { once: true });
  return null;
}

const DRAWN = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'fill-rule', 'opacity', 'fill-opacity', 'stroke-opacity'];

/** An inline icon as an image, with the styles the page gives it, in `color`. */
function svgSource(svg: SVGSVGElement, color: string, w: number, h: number) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const from = [svg, ...Array.from(svg.querySelectorAll<SVGElement>('*'))];
  const to = [copy, ...Array.from(copy.querySelectorAll<SVGElement>('*'))];
  from.forEach((node, i) => {
    const style = getComputedStyle(node);
    for (const name of DRAWN) {
      const value = style.getPropertyValue(name);
      if (value) to[i].style.setProperty(name, value === style.color ? 'currentColor' : value);
    }
    to[i].removeAttribute('class');
  });
  copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  copy.setAttribute('width', String(w));
  copy.setAttribute('height', String(h));
  copy.style.color = color;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
}

/** Paints the bar's icons and labels, every one in its selected look. */
function paintItems(ctx: CanvasRenderingContext2D, bar: HTMLElement, color: string, onLoad: () => void, onWait: () => void) {
  const get = (src: string) => {
    const image = imageOf(src, onLoad);
    if (!image) onWait();
    return image;
  };
  const o = bar.getBoundingClientRect();
  const kx = bar.offsetWidth / Math.max(1, o.width);
  const ky = bar.offsetHeight / Math.max(1, o.height);
  const place = (r: DOMRect) => ({ x: (r.left - o.left) * kx, y: (r.top - o.top) * ky, w: r.width * kx, h: r.height * ky });
  const walk = (el: Element) => {
    // Of an icon with two looks, only the selected one is seen in the lens.
    if (el.classList.contains('lg-nav__icon--idle')) return;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return;
    // Glyphs are scaled about their centre as the lens passes: their own size is
    // used instead, so the image made ahead of the press always fits.
    const seen = place(el.getBoundingClientRect());
    const w = parseFloat(style.width) || seen.w;
    const h = parseFloat(style.height) || seen.h;
    const x = seen.x + (seen.w - w) / 2;
    const y = seen.y + (seen.h - h) / 2;
    if (el instanceof SVGSVGElement) {
      const image = w > 0 && h > 0 && get(svgSource(el, color, w, h));
      if (image) ctx.drawImage(image, x, y, w, h);
      return;
    }
    if (el instanceof HTMLImageElement) {
      if (el.complete && el.naturalWidth) {
        const image = get(el.currentSrc || el.src);
        if (image) ctx.drawImage(image, x, y, w, h);
      }
      return;
    }
    if (el.classList.contains('lg-symbol')) {
      const source = /url\((["']?)(.*?)\1\)/.exec(style.maskImage || style.webkitMaskImage)?.[2];
      const image = source && w > 0 && h > 0 && get(new URL(source, document.baseURI).href);
      if (!image) return;
      const scale = ctx.getTransform().a;
      const tint = document.createElement('canvas');
      tint.width = Math.max(1, Math.round(w * scale));
      tint.height = Math.max(1, Math.round(h * scale));
      const t = tint.getContext('2d')!;
      const fit = Math.min(tint.width / image.naturalWidth, tint.height / image.naturalHeight);
      const iw = image.naturalWidth * fit;
      const ih = image.naturalHeight * fit;
      t.drawImage(image, (tint.width - iw) / 2, (tint.height - ih) / 2, iw, ih);
      t.globalCompositeOperation = 'source-in';
      t.fillStyle = color;
      t.fillRect(0, 0, tint.width, tint.height);
      ctx.drawImage(tint, x, y, w, h);
      return;
    }
    for (const node of Array.from(el.childNodes)) {
      if (node instanceof Element) walk(node);
      else if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
        const range = document.createRange();
        range.selectNodeContents(node);
        const at = place(range.getBoundingClientRect());
        ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        if ('letterSpacing' in ctx) ctx.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
        ctx.textBaseline = 'alphabetic';
        const text = style.textTransform === 'uppercase' ? node.textContent.trim().toUpperCase() : node.textContent.trim();
        const m = ctx.measureText(text);
        ctx.fillStyle = color;
        ctx.fillText(text, at.x + (at.w - m.width) / 2, at.y + (at.h - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent);
      }
    }
  };
  bar.querySelectorAll(':scope > [data-lg-item]').forEach(walk);
}

/** The glow a pressed bar carries (`.lg-glass::after`), as it is on this frame. */
function paintGlow(ctx: CanvasRenderingContext2D, plate: HTMLElement, x: number, y: number, w: number, h: number) {
  const style = getComputedStyle(plate, '::after');
  const strength = style.display === 'none' ? 0 : parseFloat(style.opacity) || 0;
  if (strength < 0.01) return;
  const glow = /radial-gradient\(\s*(?:ellipse\s+)?([\d.]+)% ([\d.]+)%(?: at ([-\d.]+)% ([-\d.]+)%)?,\s*(rgba?\([^)]*\))/.exec(style.backgroundImage);
  if (!glow) return;
  const [rx, ry] = [(parseFloat(glow[1]) / 100) * w, (parseFloat(glow[2]) / 100) * h];
  if (!(rx > 0) || !(ry > 0)) return;
  ctx.save();
  ctx.globalAlpha = strength;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.clip();
  ctx.translate(x + (parseFloat(glow[3] ?? '50') / 100) * w, y + (parseFloat(glow[4] ?? '50') / 100) * h);
  ctx.scale(rx, ry);
  const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  fill.addColorStop(0, glow[5]);
  fill.addColorStop(1, glow[5].replace(/^rgba?\(([^)]*)\)$/, (_, c: string) => `rgba(${c.split(/[\s,/]+/).slice(0, 3).join(', ')}, 0)`));
  ctx.fillStyle = fill;
  ctx.fillRect(-w / rx - 1, -h / ry - 1, (2 * w) / rx + 2, (2 * h) / ry + 2);
  ctx.restore();
}

/** How much a transform on an ancestor scales the bar on screen (its own swell is not one), and its box at its own size. */
function measure(host: HTMLElement) {
  const box = host.getBoundingClientRect();
  const drawn = box.width / Math.max(1, host.offsetWidth);
  const scale = drawn > 0 && Math.abs(drawn - 1) > 0.1 ? drawn : 1;
  return { box, scale, left: box.left / scale, top: box.top / scale, width: box.width / scale, height: box.height / scale };
}

/**
 * `true` once the engine draws this bar's lens. `frame` receives the lens from
 * lensTrack on every step of its springs, and says whether it is on screen yet.
 */
export function useGlassLens(
  bar: React.RefObject<HTMLElement | null>,
  canvas: React.RefObject<HTMLCanvasElement | null>,
  zoom: number,
) {
  const frame = useRef<((frame: LensFrame) => boolean) | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const host = bar.current;
    const surfaceCanvas = canvas.current;
    const ctx = surfaceCanvas?.getContext('2d');
    const engine = prefersReducedMotion() ? null : getGlassEngine();
    if (!host || !surfaceCanvas || !ctx || !engine) return;

    let now: LensFrame | null = null;
    let shown = false;
    const page = { canvas: document.createElement('canvas'), stale: true };
    const items = { canvas: document.createElement('canvas'), stale: true };
    let surface: Rgb = [1, 1, 1];
    let dark = false;
    const pill = { color: '', x: 0, y: 0, w: 0, h: 0 };
    // The bar's own glass, or the shell that carries it.
    const plate = host.closest<HTMLElement>('.lg-glass') ?? host.querySelector<HTMLElement>(':scope > .lg-track__glass.lg-glass');
    const lens = host.querySelector<HTMLElement>(':scope > .lg-track__lens');
    const select = host.querySelector<HTMLElement>(':scope > .lg-track__select');

    const fit = (c: HTMLCanvasElement, w: number, h: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.max(1, Math.round(w * dpr));
      c.height = Math.max(1, Math.round(h * dpr));
      const x = c.getContext('2d')!;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      return x;
    };
    // Glass draws its bright edge on ::before: the shells round the bar, and the bar's own plate, whose
    // ::after is the press glow (paintGlow has that one, live).
    const edged = (el: Element) => (el !== host && el.contains(host)) || (el === plate && '::before' as const);
    const again = () => {
      view.repaint = true;
      engine.wake();
    };
    // The page behind can be mid-transition (a colour that fades as the tab
    // changes): the picture is retaken until it settles.
    let changing = false;
    // A theme switched under a lens that is still up changes the bar's colours at once.
    const looks = () => {
      const own = getComputedStyle(host);
      return `${own.color}|${own.getPropertyValue('--lg-bend-ease')}|${own.getPropertyValue('--lg-fill')}`;
    };
    let look = '';
    const follow = () => {
      const own = plate ?? host;
      const next = looks();
      if (next !== look) {
        look = next;
        page.stale = items.stale = true;
        view.repaint = true;
        if (select) pill.color = getComputedStyle(select).backgroundColor;
      }
      const box = host.getBoundingClientRect();
      const moves = !!document.getAnimations && document.getAnimations().some((animation) => {
        const target = animation.playState === 'running' && (animation.effect as KeyframeEffect | null)?.target;
        if (!target || own.contains(target)) return false;
        const r = target.getBoundingClientRect();
        return r.right > box.left - PAD.x && r.left < box.right + PAD.x && r.bottom > box.top - PAD.top && r.top < box.bottom + PAD.bottom;
      });
      if (!moves && !changing) return;
      changing = moves;
      page.stale = true;
      view.repaint = true;
    };
    /** The page with the bar's glass on it, without its icons. */
    const takePage = () => {
      page.stale = false;
      const style = getComputedStyle(host);
      dark = style.getPropertyValue('--lg-bend-ease').trim() === '1';
      const [r, g, b] = engine.resolveColor(surfaceColorOf(host.parentElement));
      surface = [r, g, b];
      const box = measure(host);
      const x = PAD.x + ROOM;
      const y = PAD.bottom + ROOM;
      const w = host.offsetWidth + 2 * x;
      const h = host.offsetHeight + 2 * y;
      const left = box.left + box.width / 2 - w / 2;
      const top = box.top + box.height / 2 - h / 2;
      const pc = fit(page.canvas, w, h);
      pc.fillStyle = rgbCss(surface);
      pc.fillRect(0, 0, w, h);
      drawDom(pc, document.body, {
        origin: { left, top },
        region: { left, top, right: left + w, bottom: top + h },
        scale: box.scale,
        // (A card's edge light is only its rim: pictured, it would colour the whole card.)
        skip: (el) => el.classList.contains('lg-card__light') || (el.parentElement === host && !el.classList.contains('lg-track__glass')),
        pseudo: edged,
        onStale: () => {
          page.stale = true;
          again();
        },
      });
    };
    const takeItems = () => {
      items.stale = false;
      const next = document.createElement('canvas');
      let waiting = false;
      paintItems(
        fit(next, host.offsetWidth, host.offsetHeight),
        host,
        getComputedStyle(surfaceCanvas).color,
        () => {
          items.stale = true;
          again();
        },
        () => {
          waiting = true;
        },
      );
      // While an icon loads the last complete picture stays, so none blinks out.
      if (!waiting || items.canvas.width !== next.width || items.canvas.height !== next.height) items.canvas = next;
    };

    const view: GlassView = {
      canvas: surfaceCanvas,
      ctx,
      dirty: false,
      visible: false,
      choices: false,
      step: () => {
        if (now) follow();
        return !!now;
      },
      lens: () => {
        if (!now) return null;
        const { cx, cy, w, h } = now;
        const lift = clamp(now.lift, 1e-4, 1);
        const width = host.offsetWidth;
        const height = host.offsetHeight;
        const own = measure(host);
        const { box } = own;
        return {
          left: -PAD.x,
          top: -PAD.top,
          width: width + 2 * PAD.x,
          height: height + PAD.top + PAD.bottom,
          unit: h / (80 * 1.3),
          cx: PAD.x + cx,
          cy: PAD.top + cy,
          hx: w / 2,
          hy: h / 2,
          radius: 999,
          bodyX: 0,
          face: faceOf('frosted', w, h, dark),
          bevel: 62 * SHADE,
          shadow: 0.12,
          shadowSoftness: 34 * SHADE,
          shadowOffset: 22 * SHADE,
          cursorLight: true,
          strength: lift,
          color: surface,
          surface,
          edgeClear: 0,
          refraction: {
            paint: (back, front) => {
              if (page.stale) takePage();
              if (items.stale) takeItems();
              back.translate(PAD.x, PAD.top);
              back.drawImage(page.canvas, -PAD.x - ROOM, -PAD.bottom - ROOM, width + 2 * (PAD.x + ROOM), height + 2 * (PAD.bottom + ROOM));
              if (plate) paintGlow(back, plate, 0, 0, width, height);
              // With no bar behind it, the lens keeps a wash of its own.
              if (!plate && lens) {
                back.fillStyle = getComputedStyle(lens).backgroundColor;
                back.fillRect(-PAD.x, -PAD.top, width + 2 * PAD.x, height + PAD.top + PAD.bottom);
              }
              // What is left of the resting pill, exactly as the bar shows it.
              const rest = clamp(1 - lift * 2.2, 0, 1);
              if (rest > 0 && pill.w) {
                back.globalAlpha = rest;
                back.fillStyle = pill.color;
                back.beginPath();
                back.roundRect(cx - pill.w / 2, cy - pill.h / 2, pill.w, pill.h, pill.h / 2);
                back.fill();
                back.globalAlpha = 1;
              }
              front.translate(PAD.x, PAD.top);
              front.drawImage(items.canvas, 0, 0, width, height);
              shown = true;
            },
            refract: 0,
            magnify: 0,
            dispersion: 0,
            tab: { lift, size: lift, zoom: 1 + (zoom - 1) * lift, dark, px: Math.min(1, h / DESIGN) },
            blurCenter: 0,
            blurEdge: 0,
            frost: 0,
          },
          reflection: {
            height,
            paint: (around, reach) =>
              drawAround(around, document.body, { left: own.left - PAD.x, top: own.top - PAD.top, width: width + 2 * PAD.x, height: height + PAD.top + PAD.bottom }, reach, {
                skip: (el) => el === surfaceCanvas || el.classList.contains('lg-card__light'),
                pseudo: edged,
                backdropColors: false,
                scale: own.scale,
                onStale: again,
              }),
          },
          screenX: box.left + (cx / Math.max(1, width)) * box.width,
          screenY: box.top + (cy / Math.max(1, height)) * box.height,
        };
      },
      lost: () => {
        now = null;
        frame.current = null;
        setOn(false);
      },
    };

    frame.current = (next) => {
      // The spring's last small swing past rest is not a new press.
      if (next.lift <= (now ? 0.004 : 0.04)) {
        if (!now) return false;
        now = null;
        surfaceCanvas.style.opacity = '0';
        view.dirty = true;
        engine.wake();
        return false;
      }
      if (!now || now.lift === 0.01) {
        page.stale = items.stale = true;
        shown = false;
        if (select) {
          pill.color = getComputedStyle(select).backgroundColor;
          pill.w = select.offsetWidth;
          pill.h = select.offsetHeight;
        }
      }
      now = next;
      surfaceCanvas.style.opacity = String(clamp(next.lift * 4, 0, 1));
      engine.wake();
      return shown;
    };

    const onScroll = () => {
      if (!now) return;
      page.stale = true;
      again();
    };
    addEventListener('scroll', onScroll, { passive: true, capture: true });
    // One unseen frame, so the first press doesn't wait for the shader.
    let warmed = false;
    const warm = () => {
      if (warmed || now || !view.visible || !select) return;
      warmed = true;
      now = { cx: host.offsetWidth / 2, cy: host.offsetHeight / 2, w: select.offsetWidth, h: select.offsetHeight, lift: 0.01 };
      const unseen = now;
      engine.wake();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (now !== unseen) return;
        now = null;
        view.dirty = true;
        engine.wake();
      }));
    };
    let warming = 0;
    // Icons turn into images ahead of the first press.
    const io = new IntersectionObserver((entries) => {
      const seen = entries.some((entry) => entry.isIntersecting);
      if (seen && !view.visible) takeItems();
      view.visible = seen;
      if (seen && !warmed) {
        clearTimeout(warming);
        warming = window.setTimeout(warm, 500);
      }
    });
    io.observe(host);
    engine.add(view);
    engine.prepare();
    setOn(true);
    return () => {
      frame.current = null;
      clearTimeout(warming);
      engine.remove(view);
      io.disconnect();
      removeEventListener('scroll', onScroll, { capture: true });
    };
  }, [bar, canvas, zoom]);

  return { on, frame };
}
