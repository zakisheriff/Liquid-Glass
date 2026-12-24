/**
 * How a bar's edge looks through the lens lying on it.
 *
 * The lens passes the bar and the page around its rim: a point near the rim
 * shows what lies further in or out along the rim's normal, so the bar's
 * straight edge bends in towards the middle and curls away at both sides.
 * Rays are traced in from the rim and the part of each that sees past the bar
 * is cut out of the bar's glass.
 *
 * The bend and its numbers are those of github.com/unzoid/liquid-glass (MIT,
 * see THIRD_PARTY_NOTICES.md).
 */
import { canRefractBackdrop, el, container } from './refraction';
import { clamp } from './spring';

const falloff = (within: number, band: number) => {
  const t = clamp(within / band, 0, 1);
  return 1 - Math.sqrt(t * (2 - t));
};

/** Half a pixel between samples; past DEEP nothing outside the bar shows. */
const STEP = 0.5;
const DEEP = 20;
/** Rays round each end of the lens, and along each straight side. */
const ROUND = 28;
const STRAIGHT = 10;

/**
 * Path data for a `width` x `height` pill that keeps all of it but what the
 * lens bends away. The lens is centred on the bar's height at `cx`, `hx` x
 * `hy` in half size with ends `rx` wide; `up` is how far it is lifted, 0-1.
 * `ease` lets the bend run out smoothly towards both ends, for dark glass,
 * where a blunt end shows as a hard black bar.
 */
export function bentEdge(width: number, height: number, cx: number, hx: number, hy: number, rx: number, up: number, ease = false): string {
  if (!width || !height || hx <= 0 || hy <= 0) return '';
  const cy = height / 2;
  const short = 2 * Math.min(hx, hy);
  const run = Math.max(0, hx - rx);
  // How deep each sample along a ray really looks, from the rim inwards.
  const looks: number[] = [];
  for (let w = 0; w <= DEEP; w += STEP) {
    const inner = 0.15 * short * up * falloff(w, 0.1 * short * up);
    looks.push(w + inner - 9 * up * falloff(w + inner, 36));
  }
  /** Distance past the pill's edge; negative inside it. */
  const past = (x: number, y: number) => {
    const r = height / 2;
    return Math.hypot(x - clamp(x, r, Math.max(r, width - r)), y - cy) - r;
  };

  // Half the stretch of the bar's edge that lies under the lens.
  const across = run + rx * Math.sqrt(Math.max(0, 1 - (cy / hy) ** 2));
  const eased = ([x, y]: Point): Point => {
    const depth = -past(x, y);
    if (!ease || depth <= 0) return [x, y];
    const t = clamp(1 - (Math.abs(x - cx) / Math.max(1, across)) ** 2, 0, 1);
    return [x, y + Math.sign(y - cy) * depth * (1 - t * t * (3 - 2 * t))];
  };

  type Point = [number, number];
  const near: Point[][] = [];
  const far: Point[][] = [];
  let open = false;
  const ray = (px: number, py: number, nx: number, ny: number) => {
    let from = -1;
    let to = -1;
    let before = 0;
    for (let i = 0; i < looks.length; i++) {
      const d = past(px - nx * looks[i], py - ny * looks[i]);
      if (d > 0 && from < 0) from = i ? i - d / Math.max(1e-6, d - before) : 0;
      if (d <= 0 && from >= 0) {
        to = i - 1 + before / Math.max(1e-6, before - d);
        break;
      }
      before = d;
    }
    if (from < 0) {
      open = false;
      return;
    }
    if (to < 0) to = looks.length - 1;
    if (!open) {
      near.push([]);
      far.push([]);
      open = true;
    }
    const at = (i: number): Point => [px - nx * i * STEP, py - ny * i * STEP];
    // At the very rim the glass is cut a touch wide, so no sliver is left.
    near[near.length - 1].push(from ? at(from) : [px + nx, py + ny]);
    far[far.length - 1].push(eased(at(to)));
  };

  // Round the lens from the middle of its right side, where a bend rarely is.
  const end = (side: 1 | -1, start: number, stop: number) => {
    for (let k = 0; k <= ROUND; k++) {
      const a = start + ((stop - start) * k) / ROUND;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const l = Math.hypot(c / rx, s / hy);
      ray(cx + side * run + rx * c, cy + hy * s, c / rx / l, s / hy / l);
    }
  };
  const side = (way: 1 | -1) => {
    for (let k = 1; k < STRAIGHT; k++) ray(cx + way * run * (1 - (2 * k) / STRAIGHT), cy + way * hy, 0, way);
  };
  const { PI } = Math;
  end(1, 0, PI / 2);
  side(1);
  end(-1, PI / 2, (3 * PI) / 2);
  side(-1);
  end(1, (3 * PI) / 2, 2 * PI);
  if (!near.length) return '';

  const write = (points: Point[]) => points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L');
  const holes = near.map((outline, i) => `M${write([...outline, ...far[i].reverse()])}Z`).join('');
  return `M-2 -2H${width + 2}V${height + 2}H-2Z${holes}`;
}

let ids = 0;

/**
 * Cuts `plate` to a path from bentEdge ('' for whole). Chromium's clip-path
 * leaves the blur behind the glass uncut, so there the path is an SVG mask.
 */
export function createCut(plate: HTMLElement) {
  let mask: SVGElement | null = null;
  let path: SVGElement | null = null;
  let last = '';
  const clear = () => {
    plate.style.removeProperty('--lg-bar-cut');
    plate.style.removeProperty('--lg-bar-mask');
  };
  return {
    set(d: string) {
      if (d === last) return;
      const was = last;
      last = d;
      if (!d) return clear();
      if (!canRefractBackdrop()) {
        plate.style.setProperty('--lg-bar-cut', `path(evenodd, "${d}")`);
        return;
      }
      if (!mask || !path) {
        const id = `lg-cut-${++ids}`;
        mask = el('mask', { id, maskUnits: 'userSpaceOnUse', x: -2, y: -2 });
        mask.style.setProperty('mask-type', 'alpha');
        path = el('path', { 'fill-rule': 'evenodd' });
        mask.append(path);
        container().append(mask);
      }
      mask.setAttribute('width', String(plate.offsetWidth + 4));
      mask.setAttribute('height', String(plate.offsetHeight + 4));
      path.setAttribute('d', d);
      if (!was) plate.style.setProperty('--lg-bar-mask', `url(#${mask.id})`);
    },
    stop() {
      clear();
      mask?.remove();
      mask = path = null;
      last = '';
    },
  };
}
