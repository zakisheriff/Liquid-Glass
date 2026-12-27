/**
 * The refraction engine.
 *
 * For every glass shape we ray-trace a displacement field through a convex
 * squircle bevel using Snell's law, bake it to an image, and hand it to an SVG
 * `feDisplacementMap`. Chromium can run that filter on the live backdrop
 * (`backdrop-filter: url(#…)`), which bends whatever sits behind the glass.
 * Elsewhere (Safari, Firefox) lenses refract a live copy of what's beneath
 * with the same field, as a normal filter in box units. Every engine also
 * gets a baked specular rim.
 */
import { wearGlass } from './glass/GlassSurface';
import { useEffect } from 'react';
// Components reach the material through this module, so the tokens always load
// even when a bundler skips the barrel's side effects.
import '../styles/base.css';
import { clamp } from './spring';
import { mirrorBackdrop } from './mirror';
import { governRefraction } from './quality';

export type GlassKind = 'surface' | 'lens';

export interface GlassShape {
  /** `surface` bends the backdrop inward at the rim (bars, buttons, cards).
   *  `lens` is a thick droplet: magnifies, bends outward and splits colour. */
  kind?: GlassKind;
  /** Width of the curved rim in px. */
  bezel?: number;
  /** Optical depth of the glass in px; deeper bends more. */
  thickness?: number;
  /** Thick panels: a round shoulder instead of a squircle bevel, so the bend
   *  eases in from a clear middle. `thickness` is how far the very edge bends. */
  dome?: boolean;
  /** Moves about inside its parent (a sheet): one picture covers the whole way. */
  travels?: boolean;
  /** Index of refraction. Glass ≈ 1.5. */
  ior?: number;
  /** Interior magnification (lens only). 1 = none, below 1 minifies. */
  zoom?: number;
  /** Horizontal magnification of a copied lens, when it differs from `zoom`
   *  (e.g. a switch knob thins the track without shortening it). */
  zoomX?: number;
  /** Chromatic split strength, 0–1. */
  dispersion?: number;
  /** Split a copied lens's rim into vivid orange and blue, like light through
   *  a prism, instead of the faint default fringe. */
  prism?: boolean;
  /** Overall displacement multiplier. */
  strength?: number;
  /**
   * Rim stretch, 0–1 (lens only). Instead of pulling in light from past the
   * edge, the rim samples inward ever more steeply, so whatever sits under it
   * smears out to the edge in streaks: the thick-droplet look of iOS tab bars.
   */
  stretch?: number;
  /**
   * The lifted lens of a tab bar: what the rim covers is read from far inside
   * and curls back on itself, and its three colours bend apart, so an icon
   * under the edge swirls and breaks into cyan and magenta. Copied lenses
   * only; replaces `bezel`, `stretch` and the default fringe. A number is how
   * much the copy beneath is already magnified.
   */
  curl?: boolean | number;
  /**
   * Margin (px) along the top and bottom of a lens that stays clear and
   * unbent, e.g. where a tab-bar lens rises past its bar: only the part over
   * the bar refracts, so the bar's edge isn't pulled into a second outline.
   */
  inset?: number;
  /**
   * Draw the lens from a live copy of `mirror` in every browser, not only
   * where backdrop refraction is missing. Needed for a minifying lens: a
   * backdrop filter can't see past the element's own edge. `'refract'` also
   * bends the copy at the rim where SVG filters run on elements (Chromium),
   * so content the rim draws in is styled like the rest of the copy.
   */
  copy?: boolean | 'refract';
  /**
   * With a copied lens, never refract the live backdrop too (Chromium would):
   * the glass behind the copy stays clear in every browser, so the lens looks
   * the same everywhere.
   */
  copyOnly?: boolean;
}

interface Baked {
  filter: string;
  /** The same bend for a dark bar, when that differs (`curl`). */
  dark: string;
  rim: string;
  /** Exact shape alpha (CSS mask for non-filter lenses): a crisp rim, like real glass. */
  inner: string;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const cache = new Map<string, Promise<Baked>>();

/**
 * PNG-encodes the canvas off the main thread. toDataURL encodes in place and
 * held up the page for tens of ms per shape, enough to stutter a sheet rising
 * over glass. toBlob copies the pixels now (so the canvas can be redrawn at
 * once) and encodes in the background; the result is the same data URL.
 */
function encode(canvas: HTMLCanvasElement): Promise<string> {
  return new Promise((done) => {
    if (typeof canvas.toBlob !== 'function' || typeof FileReader !== 'function') return done(canvas.toDataURL());
    canvas.toBlob((blob) => {
      if (!blob) return done(canvas.toDataURL());
      const reader = new FileReader();
      reader.onload = () => done(reader.result as string);
      reader.onerror = () => done(canvas.toDataURL());
      reader.readAsDataURL(blob);
    });
  });
}
let defs: SVGDefsElement | null = null;
let counter = 0;

export function el<K extends keyof SVGElementTagNameMap>(name: K, attrs: Record<string, string | number>) {
  const node = document.createElementNS(SVG_NS, name);
  for (const key in attrs) node.setAttribute(key, String(attrs[key]));
  return node;
}

export function container(): SVGDefsElement {
  if (defs?.isConnected) return defs;
  const root = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', 'data-liquid-glass-defs': '' });
  root.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  defs = el('defs', {});
  root.append(defs);
  document.body.append(root);
  return defs;
}

/** Only Chromium runs SVG filters inside `backdrop-filter`. */
export function canRefractBackdrop(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /Chrom(e|ium)\/|Edg\//.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
}

/**
 * Safari shows a frame of unpainted (magenta) layer when a filter is switched
 * on for content that already rests on screen, so what folds away there only fades.
 */
export const canBlurAway = () => typeof navigator === 'undefined' || !/AppleWebKit\//.test(navigator.userAgent) || /Chrom(e|ium)\/|Edg\//.test(navigator.userAgent);

/**
 * WebKit before Safari 26 (iOS 18 and older, every iOS browser there) paints
 * an SVG filter over a lens's live copy from stale tiles: as the lens moves,
 * glyphs inside it tear into fragments. CSS anchor positioning arrived in
 * Safari 26, so its absence tells those engines apart.
 */
function filtersTearWhileMoving(): boolean {
  if (typeof navigator === 'undefined' || typeof CSS === 'undefined') return false;
  const ua = navigator.userAgent;
  const webkit = /AppleWebKit\//.test(ua) && !/Chrom(e|ium)\/|Edg\//.test(ua);
  return webkit && !CSS.supports('anchor-name', '--lg');
}

/**
 * Safari 26 on iPhone and iPad measures a filter's box from whatever it
 * happens to repaint (26.0) or from the uncropped content inside (26.5), so
 * maps placed as fractions of that box land squashed or shifted, and jump
 * from frame to frame. There the filter is laid out in px over exactly the
 * lens, which leaves nothing to measure.
 */
function misplacesFilterBox(): boolean {
  if (typeof navigator === 'undefined' || typeof CSS === 'undefined') return false;
  // iPadOS calls itself a Mac; no Mac has a touch screen.
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  // iOS 27 measures it right again (it's the first with overflow-anchor).
  return ios && CSS.supports('anchor-name', '--lg') && !CSS.supports('overflow-anchor', 'auto');
}

/** Lateral shift (px) for light leaving the bevel, sampled across its width. */
function bevelProfile(bezel: number, thickness: number, ior: number) {
  const N = 256;
  const out = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const t = Math.max(0.002, i / (N - 1));
    const q = 1 - t;
    // Convex squircle: h(t) = (1 - (1 - t)^4)^(1/4)
    const base = 1 - q ** 4;
    const height = base ** 0.25;
    const slope = q ** 3 / Math.max(1e-4, base ** 0.75);
    const incident = Math.atan(slope);
    const refracted = Math.asin(Math.sin(incident) / ior);
    out[i] = Math.tan(incident - refracted) * thickness * (0.35 + 0.65 * height);
  }
  return (distance: number) => {
    if (distance < 0 || distance >= bezel) return 0;
    const f = (distance / bezel) * (N - 1);
    const i = Math.floor(f);
    const a = out[i];
    const b = out[Math.min(i + 1, N - 1)];
    return a + (b - a) * (f - i);
  };
}

/**
 * How the lens of a tab bar bends what lies on the bar, `d` px inside its rim.
 * The law and its numbers are those of github.com/unzoid/liquid-glass (MIT,
 * see THIRD_PARTY_NOTICES.md).
 */
function curlPull(d: number, short: number) {
  const falloff = (within: number, band: number) => {
    const t = clamp(within / band, 0, 1);
    return 1 - Math.sqrt(t * (2 - t));
  };
  const body = 0.2 * short * falloff(d, 0.16 * short);
  return body + 17.5 * falloff(d + body, 11.2);
}

/** Colour parts within this many px of a curling rim. */
const CURL_SPLIT = 14;

/** The curl is strongest at the rim and gone this deep (px)... */
const CURL_DEEP = 8;
/** ...and from there to here the image is drawn in to make room for the edge. */
const CURL_REACH = 26;

/**
 * Magnified and curled, the image would skip the strip just under the rim: an
 * icon the lens half covers would vanish there. This looks back out by what
 * was skipped (sideways only), so an icon shows as the lens slides over it. It
 * stops a little short of all of it: any more squeezes what's in the middle.
 * `room` is how far past the rim there is anything to read.
 */
function curlReach(d: number, x: number, pull: number, zoom: number, room: number) {
  if (d <= 0 || d >= CURL_REACH) return 0;
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const fade = d < CURL_DEEP ? smooth(d / CURL_DEEP) : 1 - smooth((d - CURL_DEEP) / (CURL_REACH - CURL_DEEP));
  return Math.min((Math.abs(x) * (zoom - 1) + CURL_DEEP - 1) * 0.65 * fade, Math.max(0, d + pull + room));
}

/** Where a curling lens reads the ray `ray` (1 red, 0 green, -1 blue) for a
 *  point, relative to that point. */
function curlRay(px: number, py: number, hw: number, hh: number, ray: number, dispersion: number, zoom: number, room: number): [number, number] {
  const r = Math.min(hw, hh);
  const field = (x: number, y: number) => {
    const vx = x - clamp(x, r - hw, hw - r);
    const vy = y - clamp(y, r - hh, hh - r);
    const l = Math.hypot(vx, vy);
    return l > 1e-4 ? [vx / l, vy / l, r - l] : [0, -1, r];
  };
  const [nx, ny, d] = field(px, py);
  if (d < 0) return [0, 0];
  let ox = 0;
  let oy = 0;
  if (ray && d < CURL_SPLIT) {
    // Red and blue see the lens from a little to either side.
    const k = ray * dispersion * 2.33 * (1 - d / CURL_SPLIT) * ((2 * r) / 57);
    ox = (-0.2588 * nx + 0.9659 * ny) * k;
    oy = (0.9659 * nx + 0.2588 * ny) * k;
  }
  const [mx, my, e] = field(px + ox, py + oy);
  const pull = e > 0 ? curlPull(e, 2 * r) : 0;
  return [ox - mx * pull + mx * Math.abs(mx) * curlReach(e, px, pull, zoom, room), oy - my * pull];
}

/** Sets every pixel of `image` to one colour, a word at a time. */
function fillPixels(image: ImageData, r: number, g: number, b: number, a: number) {
  const word = new Uint32Array(new Uint8ClampedArray([r, g, b, a]).buffer)[0];
  new Uint32Array(image.data.buffer, image.data.byteOffset, image.data.length / 4).fill(word);
}

function bake(width: number, height: number, radius: number, shape: Required<GlassShape>, pad = 0, simple = false, fringe = false, box = false, exact = false): Promise<Baked> {
  // `simple`: one displacement pass (edge bend + magnification baked into a
  // single map), no colour split. Safari's GPU filter path renders chained
  // displacement + arithmetic composites black, so its mirrors use this.
  // `pad` widens the baked canvas around the shape: mirrored backdrops need
  // room for light the rim bends in from beyond the glass's own edge.
  // `box`: every filter unit is a fraction of the filtered element's box.
  // WebKit only draws feImage maps and displacement scales right that way;
  // in px units it misplaces the map and renders a colour split as nothing.
  // `exact`: the filtered element is the shape itself, and the filter is laid
  // out in px over exactly that (see misplacesFilterBox).
  const W = width + pad * 2;
  const H = height + pad * 2;
  // Keep the bake under ~1M samples. The field is smooth, but the rim is a
  // hairline: below about one sample per CSS pixel it breaks into dots on a
  // large sheet, so big glass keeps close to full resolution. Only the rim
  // band is computed per pixel (see `outer`), so this stays cheap.
  let density = Math.min(typeof devicePixelRatio === 'number' ? devicePixelRatio : 1, 2);
  while (W * H * density * density > 1_000_000 && density > 0.35) density *= 0.85;
  const cw = Math.max(1, Math.ceil(W * density));
  const ch = Math.max(1, Math.ceil(H * density));

  const lens = shape.kind === 'lens';
  const shift = shape.dome
    ? (d: number) => (d < 0 || d >= shape.bezel ? 0 : shape.thickness * (1 - Math.sqrt(1 - (1 - d / shape.bezel) ** 2)))
    : bevelProfile(shape.bezel, shape.thickness, shape.ior);
  // Below 1 the lens minifies (iOS switch knobs show the track slightly smaller).
  const magnify = lens ? 1 - 1 / Math.max(0.5, shape.zoom) : 0;
  const direction = lens ? 1 : -1;

  const dx = new Float32Array(cw * ch);
  const dy = new Float32Array(cw * ch);
  const rimA = new Float32Array(cw * ch);
  // Only lenses use these two; a surface skips them (writes past an empty
  // typed array are no-ops), which halves a large sheet's working memory.
  const rimHue = new Float32Array(lens && shape.dispersion > 0 ? cw * ch : 0);
  const inside = new Float32Array(cw * ch);
  // Where the rim compresses the backdrop hardest. feDisplacementMap samples
  // without filtering, so there the bent image steps and aliases; it gets a
  // touch of smoothing while the centre stays sharp.
  const zone = new Float32Array(lens && !simple ? cw * ch : 0);
  // Pixels outside the settled interior: the only ones whose outputs vary.
  // Every pass below fills the interior in one go and visits just these.
  // A curling lens bends red and blue along fields of their own.
  const rays = shape.curl && fringe && !simple ? [1, -1].map((ray) => ({ ray, dx: new Float32Array(cw * ch), dy: new Float32Array(cw * ch) })) : [];
  const swollen = Number(shape.curl) || 1;
  const outer = new Int32Array(cw * ch);
  let edges = 0;
  let max = 0.0001;
  let maxX = 0.0001;
  let maxY = 0.0001;

  const hw = width / 2;
  const hh = height / 2;
  const px1 = 1 / density;
  // How much of the bend applies at a given height: all of it inside the band,
  // fading to none across ~3px into the clear top/bottom margins.
  const edge = hh - shape.inset;
  const band = (py: number) => {
    if (!shape.inset) return 1;
    const t = clamp((Math.abs(py) - (edge - 2)) / 3, 0, 1);
    return 1 - t * t * (3 - 2 * t);
  };

  // Deep inside the shape every output is settled: no bend (past the bevel),
  // fully inside, outside the softening zone, and the rim's glow has decayed
  // to nothing. Large surfaces are mostly interior, so this skips most of
  // the per-pixel maths.
  const flat = simple && magnify ? Infinity : Math.max(shape.bezel * 1.7, 5, rays.length ? CURL_REACH + 1 : 0);

  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const px = ((x + 0.5) * W) / cw - W / 2;
      const py = ((y + 0.5) * H) / ch - H / 2;

      // Signed distance to a rounded rect (positive inside, from the edge).
      const qx = Math.abs(px) - (hw - radius);
      const qy = Math.abs(py) - (hh - radius);
      const ox = Math.max(qx, 0);
      const oy = Math.max(qy, 0);
      const len = Math.hypot(ox, oy);
      const d = radius - (len + Math.min(Math.max(qx, qy), 0));
      if (d > flat) {
        inside[y * cw + x] = 1;
        continue;
      }
      outer[edges++] = y * cw + x;

      let nx: number;
      let ny: number;
      if (len > 0) {
        nx = (ox / len) * Math.sign(px);
        ny = (oy / len) * Math.sign(py);
      } else if (qx > qy) {
        nx = Math.sign(px);
        ny = 0;
      } else {
        nx = 0;
        ny = Math.sign(py);
      }

      const i = y * cw + x;
      // Stretch: the sample point moves inward by bezel·k·(1-u)², so at the
      // edge it barely moves while the rim sweeps across it (k = 0.5 holds
      // the image still at the very edge; more would fold it back).
      const u = d / shape.bezel;
      const s = (lens && shape.stretch > 0
        ? d >= 0 && u < 1
          ? -shape.bezel * shape.stretch * 0.5 * (1 - u) ** 2
          : 0
        : shift(d) * direction) * shape.strength * band(py);
      // Edge bend only; magnification runs as its own pass so colour
      // splits only where the glass actually curves.
      let vx = nx * s;
      let vy = ny * s;
      if (rays.length) {
        [vx, vy] = curlRay(px, py, hw, hh, 0, 0, swollen, pad);
        for (const other of rays) {
          const [rx, ry] = curlRay(px, py, hw, hh, other.ray, shape.dispersion, swollen, pad);
          other.dx[i] = rx;
          other.dy[i] = ry;
          maxX = Math.max(maxX, Math.abs(rx));
          maxY = Math.max(maxY, Math.abs(ry));
          max = Math.max(max, maxX, maxY);
        }
      }
      if (simple && magnify) {
        vx -= px * magnify * band(py);
        vy -= py * magnify * band(py);
      }
      dx[i] = vx;
      dy[i] = vy;
      const m = Math.max(Math.abs(vx), Math.abs(vy));
      if (m > max) max = m;
      if (Math.abs(vx) > maxX) maxX = Math.abs(vx);
      if (Math.abs(vy) > maxY) maxY = Math.abs(vy);

      inside[i] = clamp(d / px1 + 0.5, 0, 1);
      zone[i] = (d <= 0 ? 1 : clamp(1 - d / Math.max(1, shape.bezel), 0, 1) ** 1.3) * band(py);

      if (d >= -px1) {
        // Light falls from the upper left; Liquid Glass catches it on both
        // diagonal corners (direct + internally reflected).
        const facing = -(nx + ny) * Math.SQRT1_2;
        const light = 0.22 + 0.78 * Math.abs(facing) ** 2.2 * (facing > 0 ? 1 : 0.62);
        // A hairline, but never thinner than about a sample: sampled any
        // finer it shows as dots once the bake drops below full resolution.
        const hair = Math.max(0.55, px1 * 0.75);
        const line = Math.exp(-(((d - hair) / hair) ** 2));
        const inner = Math.exp(-((d / (shape.bezel * 0.55)) ** 2)) * 0.14;
        const edgeAA = clamp(d / px1 + 1, 0, 1);
        rimA[i] = clamp((line * (lens ? 0.95 : 0.7) + inner) * light * edgeAA, 0, 1);
        rimHue[i] = Math.atan2(ny, nx);
      }
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  // In box units a displacement scale s moves x by s·W and y by s·H, so each
  // axis is encoded against its own side; in px both share one scale.
  const scale = box ? 2 * Math.max(maxX / W, maxY / H) : max * 2;
  const spanX = box ? (scale * W) / 2 : max;
  const spanY = box ? (scale * H) / 2 : max;
  const encodeField = (fx: Float32Array, fy: Float32Array) => {
    const field = ctx.createImageData(cw, ch);
    fillPixels(field, 128, 128, 128, 255);
    for (let e = 0; e < edges; e++) {
      const i = outer[e];
      const o = i * 4;
      field.data[o] = Math.round(127.5 + (fx[i] / spanX) * 127.5);
      field.data[o + 1] = Math.round(127.5 + (fy[i] / spanY) * 127.5);
      field.data[o + 2] = 128;
      field.data[o + 3] = 255;
    }
    ctx.putImageData(field, 0, 0);
    return encode(canvas);
  };
  const map = encodeField(dx, dy);
  const rayMaps = Promise.all(rays.map((ray) => encodeField(ray.dx, ray.dy)));

  const reach = Math.max(W, H) / 2;
  let zoomMap: Promise<string> = Promise.resolve('');
  if (magnify && !simple) {
    const ramp = ctx.createImageData(cw, ch);
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const o = (y * cw + x) * 4;
        const px = ((x + 0.5) * W) / cw - W / 2;
        const py = ((y + 0.5) * H) / ch - H / 2;
        const k = band(py);
        ramp.data[o] = Math.round(127.5 - (px / (box ? W / 2 : reach)) * 127.5 * k);
        ramp.data[o + 1] = Math.round(127.5 - (py / (box ? H / 2 : reach)) * 127.5 * k);
        ramp.data[o + 2] = 128;
        ramp.data[o + 3] = 255;
      }
    }
    ctx.putImageData(ramp, 0, 0);
    zoomMap = encode(canvas);
  }

  const shine = ctx.createImageData(cw, ch);
  fillPixels(shine, 255, 255, 255, 0);
  for (let e = 0; e < edges; e++) {
    const i = outer[e];
    const o = i * 4;
    let r = 255;
    let g = 255;
    let b = 255;
    if (lens && shape.dispersion > 0) {
      // Iridescent rim on lenses: hue drifts around the edge.
      const h = rimHue[i];
      const k = 0.14 * shape.dispersion;
      r = 255 * (1 - k + k * (0.5 + 0.5 * Math.cos(h)));
      g = 255 * (1 - k + k * (0.5 + 0.5 * Math.cos(h - 2.1)));
      b = 255 * (1 - k + k * (0.5 + 0.5 * Math.cos(h + 2.1)));
    }
    shine.data[o] = r;
    shine.data[o + 1] = g;
    shine.data[o + 2] = b;
    shine.data[o + 3] = Math.round(rimA[i] * 255);
  }
  ctx.putImageData(shine, 0, 0);
  const rim = encode(canvas);

  // Exact rounded-rect alpha: the filter's output is a rectangle, and bent
  // light sampled past the rim must not leak into the corners.
  const shapeMask = ctx.createImageData(cw, ch);
  fillPixels(shapeMask, 255, 255, 255, 255);
  for (let e = 0; e < edges; e++) {
    const i = outer[e];
    const o = i * 4;
    shapeMask.data[o] = shapeMask.data[o + 1] = shapeMask.data[o + 2] = 255;
    shapeMask.data[o + 3] = Math.round(inside[i] * 255);
  }
  ctx.putImageData(shapeMask, 0, 0);
  const mask = encode(canvas);

  let smooth: Promise<string> = Promise.resolve('');
  if (lens && !simple) {
    const soft = ctx.createImageData(cw, ch);
    fillPixels(soft, 255, 255, 255, 0);
    for (let e = 0; e < edges; e++) {
      const i = outer[e];
      const o = i * 4;
      soft.data[o] = soft.data[o + 1] = soft.data[o + 2] = 255;
      soft.data[o + 3] = Math.round(zone[i] * 255);
    }
    ctx.putImageData(soft, 0, 0);
    smooth = encode(canvas);
  }

  return Promise.all([map, zoomMap, rim, mask, smooth, rayMaps]).then(([map, zoomMap, rim, mask, smooth, rayMaps]) => {
    const build = (ground: string) => assemble(W, H, box, magnify, reach, scale, shape, simple, fringe, exact, map, zoomMap, rim, mask, smooth, rayMaps, ground);
    const baked = build('#fff');
    return rayMaps.length ? { ...baked, dark: build('#333').filter } : baked;
  });
}

function assemble(
  W: number,
  H: number,
  box: boolean,
  magnify: number,
  reach: number,
  scale: number,
  shape: Required<GlassShape>,
  simple: boolean,
  fringe: boolean,
  exact: boolean,
  map: string,
  zoomMap: string,
  rim: string,
  mask: string,
  smooth: string,
  rayMaps: string[],
  ground: string,
): Baked {
  const id = `lg-refract-${++counter}`;
  // Chromium (backdrop filters): primitive units in px, so displacement
  // scales are real pixels and maps get explicit px sizes.
  // Everywhere else (`box`): the filter and every primitive in the element's
  // own box, the only form WebKit and Gecko draw correctly.
  const area = box ? { x: 0, y: 0, width: 1, height: 1 } : { x: 0, y: 0, width: W, height: H };
  const filter = el(
    'filter',
    box
      ? { id, filterUnits: 'objectBoundingBox', primitiveUnits: 'objectBoundingBox', x: 0, y: 0, width: 1, height: 1, 'color-interpolation-filters': 'sRGB' }
      : exact
        ? { id, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', ...area, 'color-interpolation-filters': 'sRGB' }
        : {
            id,
            // Generous region: the rim samples content from beyond the glass edge.
            x: -0.25,
            y: -0.25,
            width: 1.5,
            height: 1.5,
            'color-interpolation-filters': 'sRGB',
          },
  );
  filter.append(el('feImage', { href: map, ...area, preserveAspectRatio: 'none', result: 'field' }));
  let source = 'SourceGraphic';
  if (zoomMap) {
    filter.append(
      el('feImage', { href: zoomMap, ...area, preserveAspectRatio: 'none', result: 'zoom' }),
      el('feDisplacementMap', {
        in: 'SourceGraphic',
        in2: 'zoom',
        scale: box ? magnify : 2 * reach * magnify,
        xChannelSelector: 'R',
        yChannelSelector: 'G',
        result: 'magnified',
      }),
    );
    source = 'magnified';
  }

  if (rayMaps.length) {
    // Each colour of light has its own bend. The copy is see-through, so a
    // ray that misses a glyph has to carry the bar's own light instead: each
    // is laid on that ground, reduced to its channel and summed, then cut to
    // where any of the rays met something.
    const fields = ['field', 'field-r', 'field-b'];
    rayMaps.forEach((href, i) => filter.append(el('feImage', { href, ...area, preserveAspectRatio: 'none', result: fields[i + 1] })));
    filter.append(el('feFlood', { ...area, 'flood-color': ground, result: 'ground' }));
    const channels = [
      ['r', 'field-r', '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1'],
      ['g', 'field', '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 0 1'],
      ['b', 'field-b', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 0 1'],
    ];
    for (const [name, field, values] of channels) {
      filter.append(
        el('feDisplacementMap', { in: source, in2: field, scale, xChannelSelector: 'R', yChannelSelector: 'G', result: `${name}-ray` }),
        el('feComposite', { in: `${name}-ray`, in2: 'ground', operator: 'over', result: `${name}-lit` }),
        el('feColorMatrix', { in: `${name}-lit`, type: 'matrix', values, result: name }),
      );
    }
    const met = el('feMerge', { result: 'met' });
    for (const [name] of channels) met.append(el('feMergeNode', { in: `${name}-ray` }));
    filter.append(
      el('feComposite', { in: 'r', in2: 'g', operator: 'arithmetic', k2: 1, k3: 1, result: 'rg' }),
      el('feComposite', { in: 'rg', in2: 'b', operator: 'arithmetic', k2: 1, k3: 1, result: 'light' }),
      met,
      el('feComposite', { in: 'light', in2: 'met', operator: 'in', result: 'bent' }),
    );
  } else if (shape.dispersion > 0 && !simple && fringe) {
    // A transparent copy (glyphs, a track) can't be split by summing three
    // single-channel images: where their alphas overlap the sum saturates and
    // the glyph edges go grey. Instead the green ray is the image, and only
    // light the red and blue rays carry past it shows, as a thin warm and cool
    // fringe on either side of each edge (purple outside, green inside, as
    // on iOS): the rainbow a water drop throws.
    const spread = (shape.stretch > 0 ? 0.12 : 0.3) * shape.dispersion;
    for (const [name, factor] of [['r', 1 + spread], ['g', 1], ['b', 1 - spread]] as const) {
      filter.append(
        el('feDisplacementMap', {
          in: source,
          in2: 'field',
          scale: scale * factor,
          xChannelSelector: 'R',
          yChannelSelector: 'G',
          result: `${name}-ray`,
        }),
      );
    }
    filter.append(
      el('feComposite', { in: 'r-ray', in2: 'g-ray', operator: 'out', result: 'r-edge' }),
      el('feColorMatrix', { in: 'r-edge', type: 'matrix', values: shape.prism ? '0 0 0 0 1  0 0 0 0 0.58  0 0 0 0 0.12  0 0 0 1 0' : '0.2 0 0 0 0.62  0 0.2 0 0 0.16  0 0 0.2 0 0.8  0 0 0 1 0', result: 'warm' }),
      el('feComposite', { in: 'b-ray', in2: 'g-ray', operator: 'out', result: 'b-edge' }),
      el('feColorMatrix', { in: 'b-edge', type: 'matrix', values: shape.prism ? '0 0 0 0 0.08  0 0 0 0 0.6  0 0 0 0 1  0 0 0 1 0' : '0.2 0 0 0 0.1  0 0.2 0 0 0.78  0 0 0.2 0 0.62  0 0 0 1 0', result: 'cool' }),
      el('feMerge', {}),
    );
    const merge = filter.lastElementChild!;
    for (const name of ['warm', 'cool', 'g-ray']) merge.append(el('feMergeNode', { in: name }));
    merge.setAttribute('result', 'bent');
  } else if (shape.dispersion > 0 && !simple) {
    const spread = 0.16 * shape.dispersion;
    const channels: Array<[string, number, string]> = [
      ['r', 1 + spread, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
      ['g', 1, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
      ['b', 1 - spread, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'],
    ];
    for (const [name, factor, matrix] of channels) {
      filter.append(
        el('feDisplacementMap', {
          in: source,
          in2: 'field',
          scale: scale * factor,
          xChannelSelector: 'R',
          yChannelSelector: 'G',
          result: `${name}-ray`,
        }),
        el('feColorMatrix', { in: `${name}-ray`, type: 'matrix', values: matrix, result: name }),
      );
    }
    filter.append(
      el('feComposite', { in: 'r', in2: 'g', operator: 'arithmetic', k2: 1, k3: 1, result: 'rg' }),
      el('feComposite', { in: 'rg', in2: 'b', operator: 'arithmetic', k2: 1, k3: 1, result: 'bent' }),
    );
  } else {
    filter.append(
      el('feDisplacementMap', {
        in: source,
        in2: 'field',
        scale,
        xChannelSelector: 'R',
        yChannelSelector: 'G',
        result: 'bent',
      }),
    );
  }
  let out = 'bent';
  const soften = rayMaps.length ? 0.45 : shape.stretch > 0 ? 1.1 : 0.65;
  if (smooth) {
    // Blend a slightly softened copy in across the rim only.
    filter.append(
      // A stretched rim magnifies the pixel steps of whatever edge it smears,
      // so it gets a little more softening.
      el('feGaussianBlur', { in: 'bent', stdDeviation: box ? `${soften / W} ${soften / H}` : soften, result: 'bent-soft' }),
      el('feImage', { href: smooth, ...area, preserveAspectRatio: 'none', result: 'rim-zone' }),
      el('feComposite', { in: 'bent-soft', in2: 'rim-zone', operator: 'in', result: 'rim-soft' }),
      // Past a curling rim the colours meet again: the plain image, untinted.
      el('feComposite', { in: rayMaps.length ? 'g-ray' : 'bent', in2: 'rim-zone', operator: 'out', result: 'core' }),
      el('feComposite', { in: 'rim-soft', in2: 'core', operator: 'arithmetic', k2: 1, k3: 1, result: 'smoothed' }),
    );
    out = 'smoothed';
  }
  filter.append(
    el('feImage', { href: mask, ...area, preserveAspectRatio: 'none', result: 'shape' }),
    el('feComposite', { in: out, in2: 'shape', operator: 'in' }),
  );

  container().append(filter);
  return { filter: `url(#${id})`, dark: `url(#${id})`, rim: `url("${rim}")`, inner: `url("${mask}")` };
}

function resolve(shape: GlassShape, width: number, height: number): Required<GlassShape> {
  const kind = shape.kind ?? 'surface';
  const short = Math.min(width, height);
  const lens = kind === 'lens';
  return {
    kind,
    bezel: shape.bezel ?? (lens ? short * 0.32 : clamp(short * 0.2, 5, 16)),
    thickness: shape.thickness ?? (lens ? short * 0.55 : clamp(short * 0.32, 8, 26)),
    ior: shape.ior ?? 1.5,
    zoom: shape.zoom ?? (lens ? 1.16 : 1),
    zoomX: shape.zoomX ?? shape.zoom ?? (lens ? 1.16 : 1),
    dispersion: shape.dispersion ?? (lens ? 1 : 0),
    prism: shape.prism ?? false,
    dome: shape.dome ?? false,
    travels: shape.travels ?? false,
    strength: shape.strength ?? 1,
    inset: shape.inset ?? 0,
    stretch: shape.stretch ?? 0,
    curl: shape.curl ?? false,
    copy: shape.copy ?? false,
    copyOnly: shape.copyOnly ?? false,
  };
}

export function glassFor(width: number, height: number, radius: number, shape: GlassShape = {}, pad = 0, simple = false, fringe = false, box = false, exact = false): Promise<Baked> {
  const w = Math.round(width);
  const h = Math.round(height);
  const r = Math.min(w / 2, h / 2, Math.max(0, radius));
  const full = resolve(shape, w, h);
  const key = [w, h, Math.round(r * 2) / 2, full.kind, full.bezel.toFixed(1), full.thickness.toFixed(1), full.ior, full.zoom, full.dispersion, full.prism, full.dome, full.strength, full.inset, full.stretch, full.curl, pad, simple, fringe, box, exact].join('|');
  let baked = cache.get(key);
  if (!baked) {
    baked = bake(w, h, r, full, pad, simple, fringe, box, exact);
    cache.set(key, baked);
  }
  return baked;
}

/**
 * Bakes wait their turn: a page full of glass would otherwise bake every
 * shape in one long task on load. Glass near the viewport goes first; the
 * rest of the page follows in the background, so it's ready before it's
 * scrolled to. Each slice runs fits until its time is spent (always at least
 * one), so the page stays responsive while glass fills in.
 */
const soon: Array<() => void> = [];
const later: Array<() => void> = [];
let pumping = false;

/** Fits whose maps are still encoding. */
let encoding = 0;
let settled: Array<() => void> = [];
const quiet = () => !soon.length && !later.length && !encoding;
function checkSettled() {
  if (!quiet()) return;
  const waiting = settled;
  settled = [];
  waiting.forEach((done) => done());
}

/**
 * Resolves once every queued glass bake has finished, or after `timeout` ms.
 * A sheet waits on this before it rises, so the glass in it is complete from
 * the first frame (nothing pops in when it lands) and no bake runs while it
 * moves.
 */
export function whenBaked(timeout = 160): Promise<void> {
  return new Promise((resolve) => {
    if (quiet()) return resolve();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve();
    };
    settled.push(finish);
    setTimeout(finish, timeout);
  });
}

function pump() {
  pumping = true;
  const run = (deadline?: IdleDeadline) => {

    // Without idle callbacks (Safari) a slice gets a fixed budget instead.
    const end = performance.now() + 8;
    const left = () => (deadline ? deadline.timeRemaining() > 4 : performance.now() < end);
    let ran = 0;
    while ((soon.length || later.length) && (ran === 0 || left())) {
      (soon.shift() ?? later.shift())!();
      ran++;
    }
    if (soon.length || later.length) idle(run);
    else {
      pumping = false;
      checkSettled();
    }
  };
  idle(run);
}

function bakeSoon(job: () => void, urgent = true): () => void {
  (urgent ? soon : later).push(job);
  if (!pumping) pump();
  return () => {
    for (const list of [soon, later]) {
      const at = list.indexOf(job);
      if (at >= 0) list.splice(at, 1);
    }
  };
}

function idle(callback: (deadline?: IdleDeadline) => void): () => void {
  if (typeof requestIdleCallback === 'function') {
    const handle = requestIdleCallback(callback, { timeout: 120 });
    return () => cancelIdleCallback(handle);
  }
  const handle = setTimeout(callback, 16);
  return () => clearTimeout(handle);
}

function cornerRadius(element: HTMLElement, width: number, height: number): number {
  // Glass that changes shape as it opens names the corner it settles into.
  const settled = parseFloat(element.dataset.lgRadius ?? '');
  if (settled >= 0) return settled;
  const value = getComputedStyle(element).borderTopLeftRadius;
  const n = parseFloat(value);
  if (!Number.isFinite(n)) return 0;
  return value.endsWith('%') ? (Math.min(width, height) * n) / 100 : n;
}

/**
 * Bakes refraction for `ref`'s current box (untransformed) and keeps it fresh
 * on resize. Writes `--lg-refraction` (Chromium) and `--lg-rim` on the element;
 * CSS maps the first to `--lg-filter` unless the page is scrolling, the glass
 * is off screen, or a weak device rests it (see quality.ts).
 *
 * `mirror` names the content that sits beneath the glass. Where the browser
 * can't refract the live backdrop (Safari, Firefox), a live copy of it is
 * refracted inside the glass instead, so lenses still bend light everywhere.
 */
export function useRefraction(
  ref: React.RefObject<HTMLElement | null>,
  shape: GlassShape = {},
  enabled = true,
  mirror?: React.RefObject<HTMLElement | null>,
  /** While false the mirror sleeps (Safari/Firefox only). */
  mirrorActive?: () => boolean,
) {
  const signature = JSON.stringify(shape);
  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    if (shape.dome) return wearGlass(element, { strength: shape.strength ?? 1 });
    const live = canRefractBackdrop() && !(shape.copy && mirror);
    let cancel: (() => void) | undefined;
    let filter = '';
    let pad = 0;
    let zoom = 1;
    let zoomX = 1;
    // The rim bend runs on the copy itself, as a normal filter. Chromium only
    // does this when asked (it can bend the live backdrop instead); every
    // other engine bends a mirrored lens's copy, in box units.
    const chromium = canRefractBackdrop();
    // Older WebKit can't filter a moving copy at all; its lenses show the copy
    // unbent instead.
    const tears = filtersTearWhileMoving();
    const inPx = misplacesFilterBox();
    // A minifying lens (the switch knob) still lands off-centre there, bent
    // either way, so it shows its copy unbent.
    const bendCopy = !!mirror && (shape.copy === 'refract' || !chromium) && !tears && !(inPx && (shape.zoom ?? 1) < 1);
    let copyFilter = '';
    let copyDark = '';
    const applyCopyFilter = () => {
      const viewport = element.querySelector<HTMLElement>(':scope > .lg-mirror > .lg-mirror__viewport');
      if (!viewport || !copyFilter) return;
      if (copyDark !== copyFilter) {
        viewport.style.setProperty('--lg-copy-dark', copyDark);
        viewport.style.filter = `var(--lg-copy-on-dark, ${copyFilter})`;
      } else viewport.style.filter = copyFilter;
    };

    // Each fit supersedes the last: maps that finish encoding after a newer
    // fit (or after unmount) are dropped.
    let fits = 0;
    let gone = false;
    const fit = () => {
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      if (!width || !height) return;
      const run = ++fits;
      const radius = cornerRadius(element, width, height);
      const mirrored = !live && !!mirror?.current;
      if (mirrored) {
        // The lens is a magnified copy of what's beneath, bent at its rim.
        pad = inPx ? 0 : Math.ceil(Math.min(width, height) * 0.45 + 6);
        ({ zoom, zoomX } = resolve(shape, width, height));
        if (tears) {
          // Without a bent rim to carry it, magnification pushes the content
          // at the lens edge out of view while the real glyphs there are cut
          // away: letters lose a slice. Keep the copy 1:1 there (minifying
          // lenses only ever repeat what's around them, so they stay).
          zoom = Math.min(zoom, 1);
          zoomX = Math.min(zoomX, 1);
        }
      }
      // A bent copy also refracts the real backdrop: the bar's glass, its edge
      // and the page bend and split into colour at the rim, so the lens
      // merges with what's beneath instead of sitting on it.
      const refractBackdrop = live || (bendCopy && chromium && !shape.copyOnly);
      const none = Promise.resolve(null);
      encoding++;
      Promise.all([
        glassFor(width, height, radius, shape),
        // The copy is magnified by CSS; the filter only bends the rim and
        // fringes what it bends with colour.
        mirrored && bendCopy
          ? glassFor(width, height, radius, { ...shape, zoom: 1, zoomX: 1, curl: shape.curl && zoom }, pad, false, true, !chromium && !inPx, inPx)
          : none,
        // Behind a bent copy the backdrop only carries the bar's glass and
        // edges: the copy already magnifies the content, so the backdrop isn't
        // zoomed (that pushed the bar's edge into a ring inside the lens) and
        // its rim bends gently, curling the bar's edge into thin arcs.
        refractBackdrop && !live ? glassFor(width, height, radius, { ...shape, zoom: 1, zoomX: 1, strength: (shape.strength ?? 1) * 0.45 }) : none,
      ]).then(([baked, copy, behind]) => {
        if (run !== fits || gone) return;
        filter = baked.filter;
        if (mirrored) {
          element.style.setProperty('--lg-inner-mask', baked.inner);
          if (copy) {
            copyFilter = copy.filter;
            copyDark = copy.dark;
            applyCopyFilter();
          }
        }
        if (refractBackdrop) {
          element.style.setProperty('--lg-refraction', live ? baked.filter : behind!.filter);
          // Lets CSS keep its softening/saturation for real refraction only, and
          // tells resting surfaces from lenses.
          element.setAttribute('data-lg-refract', shape.kind ?? 'surface');
        }
        element.style.setProperty('--lg-rim', baked.rim);
      }).finally(() => {
        encoding--;
        checkSettled();
      });
    };

    // Refit once resizing settles: a bake is a full canvas pass, and a
    // surface that animates its size (a nav growing a slot) would otherwise
    // rebake nearly every frame on Safari, which has no idle callback. The
    // rim stretches to the box meanwhile.
    // Glass near the viewport bakes first; the rest waits behind it.
    let seen = typeof IntersectionObserver !== 'function';
    // A queued fit reads the box when it runs, so it already covers any
    // resize before then.
    let queued = false;
    const job = () => {
      queued = false;
      fit();
    };
    const request = () => {
      cancel?.();
      queued = true;
      cancel = bakeSoon(job, seen);
    };
    const near =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(
            (entries) => {
              if (!entries.some((entry) => entry.isIntersecting)) return;
              seen = true;
              near?.disconnect();
              request();
            },
            { rootMargin: '100% 0px' },
          )
        : null;
    near?.observe(element);

    const observer = new ResizeObserver(() => {
      // The observer reports once on mount too: cancelling the queued fit
      // there would leave the glass rimless for a moment (and a sheet that
      // waits for its glass would rise without it).
      if (queued) return;
      cancel?.();
      const timer = setTimeout(request, 140);
      cancel = () => clearTimeout(timer);
    });
    observer.observe(element);
    request();

    const source = mirror?.current;
    const unmirror = !live && source ? mirrorBackdrop(element, source, () => pad, () => {
      if (!shape.curl) return [zoomX, zoom];
      // It magnifies as it rises, so nothing jumps as the lens appears.
      const up = clamp(parseFloat(element.style.getPropertyValue('--lg-lift')) || 0, 0, 1);
      return 1 + (zoom - 1) * up;
    }, mirrorActive) : undefined;
    applyCopyFilter();
    const ungovern = governRefraction(element);

    return () => {
      gone = true;
      cancel?.();
      unmirror?.();
      ungovern();
      near?.disconnect();
      observer.disconnect();
      element.style.removeProperty('--lg-refraction');
      element.style.removeProperty('--lg-rim');
      element.removeAttribute('data-lg-refract');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, signature, enabled, mirror]);
}
