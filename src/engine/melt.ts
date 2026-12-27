/**
 * How a button pours into its menu and back. The button shrinks to a drop that
 * falls into the growing menu, two pieces of one glass that run together while
 * they touch; closing, the menu gathers into the drop and the button wells up
 * out of it, hopping once as it lands.
 */
import { canBlurAway } from './refraction';
import { clamp, createSpring, prefersReducedMotion, springFrom } from './spring';

type Bezier = [number, number, number, number];
/** Points of [seconds, value]; `null` is wherever the value is now. */
type Points = Array<[number, number | null]>;

const mix = (from: number, to: number, share: number) => from + (to - from) * share;
const unit = (value: number) => clamp(value, 0, 1);

const OPEN = [0.35, 0.75] as const;
const SHUT = [0.49, 0.8] as const;
const NARROW = [0.205, 0.96] as const;
const WIDEN = [0.54, 0.74] as const;

const DIP: Points = [[0, null], [0.033, 7.8], [0.067, 28.4], [0.083, 39.7], [0.1, 48.2], [0.117, 51.6], [0.133, 50.5], [0.15, 46], [0.183, 32], [0.217, 18], [0.25, 7.7], [0.283, 1.7], [0.317, -1.1], [0.367, -2], [0.433, -1.1], [0.533, 0]];
const DUCK: Points = [[0, null], [0.017, 15.6], [0.034, 33.2], [0.05, 45.8], [0.067, 50.9], [0.084, 50.1], [0.1, 45.5], [0.134, 32], [0.167, 19.6], [0.2, 10.9], [0.25, 4], [0.3, 1.4], [0.4, 0]];
const HOP: Points = [[0, null], [0.034, -0.8], [0.067, -3.8], [0.1, -9.1], [0.117, -11.8], [0.134, -13.8], [0.167, -15.3], [0.2, -14.4], [0.234, -12], [0.267, -9.1], [0.3, -6.4], [0.35, -3.2], [0.4, -1.2], [0.45, -0.2], [0.55, 0]];
const FOG: Points = [[0, null], [0.03, 1.05], [0.06, 1.8], [0.09, 2.8], [0.12, 2.9], [0.16, 2.1], [0.21, 1], [0.29, 0.1], [0.32, 0]];
const HAZE: Points = [[0, null], [0.02, 1.05], [0.05, 2.4], [0.08, 2.6], [0.11, 2], [0.15, 1.3], [0.2, 0.5], [0.27, 0]];

/** A round button has further to grow, so its menu starts out magnified. */
const ROUND = {
  zoom: [[0, 1.55], [0.075, 1.55], [0.108, 1.45], [0.125, 1.4], [0.14, 1.31], [0.155, 1.25], [0.172, 1.19], [0.205, 1.1], [0.25, 1.03], [0.32, 1]] as Points,
  corner: [[0, null], [0.14, 122], [0.155, 108], [0.172, 70], [0.19, 52], [0.21, 43], [0.25, 36], [0.3, 34]] as Points,
  fog: [[0, null], [0.05, 2.4], [0.09, 2.6], [0.125, 1.4], [0.14, 0.8], [0.155, 0.4], [0.172, 0]] as Points,
  haze: [[0, null], [0.05, 5], [0.1, 5], [0.15, 1.3], [0.2, 0.5], [0.27, 0]] as Points,
  swell: 0.84,
  duck: 1.02,
};
/** The depth of menu the corner and the dip were timed for. */
const DEPTH = 245;

function bezier([x1, y1, x2, y2]: Bezier) {
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    let low = 0;
    let high = 1;
    for (let i = 0; i < 20; i++) {
      const t = (low + high) / 2;
      if (at(x1, x2, t) < x) low = t;
      else high = t;
    }
    return at(y1, y2, (low + high) / 2);
  };
}

/** A value that runs through timed points, all of a menu's on one clock. */
function createClock(onFrame: () => void) {
  const running = new Map<object, (now: number) => boolean>();
  let frame = 0;
  const tick = (now: number) => {
    frame = 0;
    for (const [key, run] of running) if (run(now)) running.delete(key);
    if (running.size) frame = requestAnimationFrame(tick);
    onFrame();
  };
  const start = (key: object, run: (now: number) => boolean) => {
    running.set(key, run);
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const value = (initial: number) => {
    const self = {
      now: initial,
      put(next: number) {
        running.delete(self);
        self.now = next;
      },
      play(points: Points, gain = 1) {
        const from = self.now;
        const path = points.map(([time, to]) => [time, to === null ? from : to * gain] as const);
        const end = path[path.length - 1];
        if (prefersReducedMotion() || document.hidden) return self.put(end[1]);
        const began = performance.now();
        start(self, (now) => {
          const time = Math.max(0, now - began) / 1000;
          const next = path.findIndex(([at]) => at > time);
          if (next < 0) {
            self.now = end[1];
            return true;
          }
          const [t0, v0] = path[Math.max(0, next - 1)];
          const [t1, v1] = path[next];
          self.now = next ? mix(v0, v1, (time - t0) / (t1 - t0)) : v1;
          return false;
        });
      },
      ease(to: number, duration: number, delay = 0, curve?: Bezier) {
        const from = self.now;
        if (prefersReducedMotion() || document.hidden) return self.put(to);
        const shape = curve ? bezier(curve) : (x: number) => x;
        const began = performance.now();
        start(self, (now) => {
          const share = unit(((now - began) / 1000 - delay) / duration);
          self.now = share === 1 ? to : mix(from, to, shape(share));
          return share === 1;
        });
      },
    };
    return self;
  };
  return {
    value,
    stop() {
      running.clear();
      cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}

export interface MeltSizes {
  /** The button. */
  wide: number;
  tall: number;
  /** The open menu, and how far its left edge is from the button's. */
  menu: number;
  deep: number;
  left: number;
}

export interface MeltParts {
  button: HTMLElement;
  face: HTMLElement;
  menu: HTMLElement;
  list: HTMLElement;
  /** How far apart the two pieces still run together, in px. */
  onBlend(px: number): void;
  onCorner(px: number): void;
  /** The menu hides the drop completely. */
  onCovered(covered: boolean): void;
  /** Nothing is left of the menu, though the button may still be settling. */
  onSpent(spent: boolean): void;
  onGone(): void;
}

const MERGE = 16;

export function createMelt(parts: MeltParts, first: MeltSizes) {
  let size = first;
  let open = false;
  let covered = false;
  let spent = false;
  let gone = false;
  const round = size.wide <= size.tall + 1 ? ROUND : null;
  const corner = Math.min(round ? 34 : 32, size.deep / 2);
  const share = Math.min(1, Math.max(0, size.deep - size.tall) / (DEPTH - 65));
  const sharpens = canBlurAway();

  const clock = createClock(() => paint());
  const dip = clock.value(0);
  const hop = clock.value(0);
  const fog = clock.value(0);
  const zoom = clock.value(1);
  const kept = clock.value(1);
  const radius = clock.value(size.deep / 2);

  // Safari leaves unpainted (pink) lines on a blurred layer that changes size,
  // opening or closing, so there both pieces only fade and scale.
  const mist = (shown: number, scale: number) => {
    if (!sharpens) return 'none';
    const blur = Math.hypot((1 - shown) * 4, fog.now / Math.max(scale, 0.2));
    return blur < 0.05 || shown < 0.005 ? 'none' : `blur(${blur.toFixed(2)}px)`;
  };

  const paint = () => {
    if (gone) return;
    const { wide, tall, menu, deep, left } = size;
    const v = grown.value;
    const dot = tall / 4;
    const middle = wide / 2;
    const aim = left + menu / 2;

    const w = Math.max(mix(wide, dot, wide > tall ? girth.value : v), 1);
    const h = Math.max(mix(tall, dot, v), 1);
    const x = mix(middle, middle + (aim - middle) / 4, v) - w / 2;
    const y = mix(tall / 2, tall / 2 + (deep - tall) / 8, v) + hop.now - h / 2;
    Object.assign(parts.button.style, { width: `${w}px`, height: `${h}px`, transform: `translate(${x}px, ${y}px)` });
    const faceShown = unit(1 - v);
    Object.assign(parts.face.style, {
      transform: `translate(-50%, -50%) scale(${h / tall})`,
      opacity: String(faceShown),
      filter: mist(faceShown, h / tall),
    });

    const seeded = (to: number) => Math.max(mix((tall / 2) * unit(v / 0.15), to, v), 1);
    const W = seeded(menu);
    const H = seeded(deep);
    const X = mix(middle, aim, v) - W / 2;
    const Y = mix(tall / 2, deep / 2, v) + dip.now - H / 2;
    Object.assign(parts.menu.style, { width: `${W}px`, height: `${H}px`, transform: `translate(${X}px, ${Y}px)` });
    const by = zoom.now;
    const scale = (W / menu) * by;
    const shown = unit(v) ** 1.6 * kept.now;
    Object.assign(parts.list.style, {
      transform: `translate(${(W * (1 - by)) / 2}px, ${(H * (1 - by)) / 2}px) scale(${scale})`,
      opacity: String(shown),
      filter: mist(shown, scale),
    });

    parts.onCorner(Math.round(radius.now * 2) / 2);
    parts.onBlend(Math.round(MERGE * unit(Math.min(v / 0.2, (1 - v) / 0.1)) * 10) / 10);
    const none = !open && v <= 0;
    if (none !== spent) parts.onSpent((spent = none));
    if (v > 0.9 !== covered) parts.onCovered((covered = v > 0.9));
  };

  const girth = createSpring(0, springFrom(...NARROW), () => {});
  const grown = createSpring(0, springFrom(...OPEN), (v, speed) => {
    paint();
    // The button is whole again once it has stopped, hop included.
    if (!open && !ending && Math.abs(v) < 0.0005 && Math.abs(speed) < 0.005) finish();
  });
  let ending = false;
  const finish = () => {
    ending = true;
    if (Math.abs(girth.value) > 0.0005 || Math.abs(girth.velocity) > 0.005 || Math.abs(hop.now) > 0.05) {
      requestAnimationFrame(() => {
        if (gone || open) return void (ending = false);
        paint();
        finish();
      });
      return;
    }
    parts.onGone();
  };

  return {
    paint,
    resize(next: MeltSizes) {
      size = next;
      paint();
    },
    grow() {
      open = true;
      girth.tune(springFrom(...NARROW));
      grown.tune(springFrom(...OPEN));
      fog.play(round ? round.fog : FOG);
      if (round) {
        zoom.play(round.zoom);
        kept.ease(1, 0.05);
      }
      hop.put(0);
      dip.play(DIP, (round ? round.swell : 1) * share);
      if (grown.value < 0.05) radius.put(size.deep / 2);
      if (round) radius.play(round.corner.map(([at, to]) => [at, to === null ? to : Math.max(corner, (to * size.deep) / DEPTH)]));
      else radius.ease(corner, 0.14, 0.17, [0.3, 0, 0.4, 1]);
      girth.set(1);
      grown.set(1);
    },
    shrink() {
      open = false;
      girth.tune(springFrom(...WIDEN));
      grown.tune(springFrom(...SHUT));
      fog.play(round ? round.haze : HAZE);
      if (round) {
        zoom.ease(1, 0.05);
        kept.ease(0, 0.06, 0, [0.42, 0, 1, 1]);
      }
      dip.play(DUCK, (round ? round.duck : 1) * share);
      hop.play(HOP, share);
      radius.ease(round ? corner * 1.35 : size.deep / 2, round ? 0.12 : 0.2);
      girth.set(0);
      grown.set(0);
    },
    stop() {
      gone = true;
      clock.stop();
      girth.stop();
      grown.stop();
    },
  };
}

export type Melt = ReturnType<typeof createMelt>;
