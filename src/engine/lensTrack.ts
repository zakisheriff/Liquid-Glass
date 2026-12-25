/**
 * Shared behaviour for tab bars and segmented controls.
 *
 * At rest the selection is a flat pill. Touch it and the pill inflates into a
 * clear refracting lens that rides above the bar, follows the finger (leaning
 * and stretching with speed), magnifies and tints what passes beneath it, then
 * drops into the nearest slot with a wobble.
 */
import { useEffect, useRef } from 'react';
import { guardSelection } from './selection';
import { SPRINGS, clamp, createJelly, createSpring, rubberband, springFrom } from './spring';
import { haptic } from './haptics';
import { bentEdge, createCut } from './bentEdge';
import type { LensFrame } from './glassLens';

/** Finger-following feel for the bar's pull, as on buttons. */
const FOLLOW = springFrom(0.2, 0.82);
/** A dragged lens's stretch: looser and further than the default jelly, so a
 *  fast drag jiggles when it stops. Taps keep the standard feel. */
const WOBBLE = springFrom(0.3, 0.24);
const WOBBLE_REACH = 0.17;

/** A soft landing: glide in and deflate together, with no bounce at the end. */
const GLIDE = springFrom(0.36, 1);
const DEFLATE = springFrom(0.4, 1);
const EASED_JELLY = springFrom(0.34, 0.7);

export interface LensTrackRefs {
  bar: React.RefObject<HTMLElement | null>;
  lens: React.RefObject<HTMLElement | null>;
  select: React.RefObject<HTMLElement | null>;
  glass: React.RefObject<HTMLElement | null>;
}

export interface LensTrackOptions {
  count: number;
  index: number;
  onSelect: (index: number) => void;
  /** How far past the bar's height the lifted lens reaches (px). */
  overhang: number;
  /** Extra width (as a fraction of the resting pill) the lifted lens gains. */
  spread: number;
  /** Magnification applied by the backdrop filter to the original glyphs. */
  contentZoom?: number;
  /**
   * The lens draws a magnified copy of the bar (Safari, Firefox). The real
   * glyphs then fade out beneath the lens so they don't show doubled through
   * its clear glass.
   */
  copied?: boolean;
  /** Draws the lens (glassLens): it is told where the lens is on each step. */
  frame?: React.RefObject<((frame: LensFrame) => boolean) | null>;
  /** Bend the bar's own edge where the lens covers it. */
  bendBar?: boolean;
  /** How much the whole bar swells while touched (px on its long side). */
  swell: number;
  /** Whether a vertical drag stretches the bar toward the finger. Off for a
   *  tab bar, which never moves up or down. */
  pull?: boolean;
  /** Land without a bounce: the lens deflates as it arrives and the resting
   *  pill keeps its shape all the way down, so one becomes the other. */
  soft?: boolean;
}

export function useLensTrack(refs: LensTrackRefs, options: LensTrackOptions) {
  const latest = useRef(options);
  latest.current = options;
  const api = useRef<{ setIndex: (index: number, instant?: boolean) => void } | null>(null);

  useEffect(() => {
    const bar = refs.bar.current;
    const lens = refs.lens.current;
    const glass = refs.glass.current;
    const select = refs.select.current;
    if (!bar || !lens || !glass || !select) return;

    // The swell and pull move the whole component. A bar that is the only
    // thing inside a glass shell (a dock that frosts the page for it) moves
    // with that shell; otherwise its own glass would stay put while the
    // icons and labels moved.
    const parent = bar.parentElement;
    const shell = parent?.classList.contains('lg-glass') && parent.childElementCount === 1 ? parent : bar;

    // The glass the lens bends: the bar's own, or that of its shell.
    const plate = shell === bar ? glass : shell;
    const edge = createCut(plate);

    let slot = 0;
    // The resting pill fills its slot, unless `--lg-pill-w` makes it narrower
    // or `--lg-pill-grow` lets it reach past the slot into its neighbours.
    let pill = 0;
    let height = 0;
    let pad = 0;
    let padY = 0;
    // The lens is laid out at its full lifted size (W×H) and only scaled
    // *down* toward the resting pill. At full lift it renders 1:1: true pill
    // curves and a pixel-sharp baked rim, never a stretched bitmap.
    let W = 0;
    let H = 0;
    let ease = false;
    const state = { x: 0, lift: 0, swell: 0, squash: 0, pull: 0 };
    let current = latest.current.index;
    let gesture: {
      id: number;
      startX: number;
      startY: number;
      anchor: number;
      moved: boolean;
      box: DOMRect;
      hovered: number;
      startedAt: number;
    } | null = null;
    let dropTimer = 0;
    let suppressClick = false;
    // Direct children only: a copied lens (Safari) holds inert clones of them.
    const buttons = Array.from(bar.querySelectorAll<HTMLElement>(':scope > [data-lg-item]'));
    let glyphs: Array<{ node: HTMLElement; x: number; y: number; width: number; height: number; label: boolean; button: HTMLElement; host: HTMLElement; dx: number; dy: number }> = [];
    const preview = (index?: number) => {
      if (index === undefined) delete bar.dataset.previewing;
      else bar.dataset.previewing = '';
      buttons.forEach((button, i) => button.toggleAttribute('data-lg-preview', i === index));
    };

    const measure = () => {
      const style = getComputedStyle(bar);
      pad = parseFloat(style.paddingLeft) || 0;
      padY = parseFloat(style.paddingTop) || 0;
      ease = style.getPropertyValue('--lg-bend-ease').trim() === '1';
      slot = (bar.clientWidth - pad - (parseFloat(style.paddingRight) || 0)) / latest.current.count;
      pill = Math.min(slot, parseFloat(style.getPropertyValue('--lg-pill-w')) || slot) + (parseFloat(style.getPropertyValue('--lg-pill-grow')) || 0);
      height = bar.clientHeight - padY - (parseFloat(style.paddingBottom) || 0);
      const { overhang, spread } = latest.current;
      H = Math.round(bar.offsetHeight + overhang);
      // Give narrow segments the same lifted clearance at their sides as
      // above/below. A percentage alone leaves short labels tightly boxed.
      W = Math.round(Math.max(pill * (1 + spread), pill + H - height));
      lens.style.width = `${W}px`;
      lens.style.height = `${H}px`;
      lens.style.left = `${pad + (slot - W) / 2}px`;
      lens.style.top = `${padY + (height - H) / 2}px`;
      select.style.width = `${pill}px`;
      select.style.left = `${pad + (slot - pill) / 2}px`;
      glyphs = buttons.flatMap((button) =>
        Array.from(button.querySelectorAll<HTMLElement>('.lg-nav__label, .lg-nav__icon')).map((box) => {
          // Symbols are already masked to their shape, so their hide mask
          // goes on the icon box around them. Any other icon (an SVG, an
          // image) is measured and masked by its box.
          const label = box.classList.contains('lg-nav__label');
          const node = label ? box : (box.querySelector<HTMLElement>(':scope > .lg-symbol') ?? box);
          const host = box;
          const n = node.getBoundingClientRect();
          const h = host.getBoundingClientRect();
          return {
            node,
            x: button.offsetLeft + node.offsetLeft - pad,
            y: node.offsetTop,
            width: node.offsetWidth,
            height: node.offsetHeight,
            label,
            button,
            host,
            dx: n.left - h.left,
            dy: n.top - h.top,
          };
        }),
      );
    };

    const paint = () => {
      const { swell, squash } = state;
      const x = state.x;
      const lift = clamp(state.lift, 0, 1.08);
      if (!W || !H) return;
      const kx = ((pill + (W - pill) * lift) / W) * (1 + squash);
      const ky = ((height + (H - height) * lift) / H) * (1 - squash * 0.6);
      const grow = 1 + (latest.current.swell / Math.max(bar.offsetWidth, 1)) * swell;
      // The bar is held by the finger like a button, but only vertically:
      // sideways drags move the lens, never the bar. Pulled up or down it
      // leans a few px and draws out a little that way, thinning across.
      const pull = state.pull;
      const ey = Math.abs(pull) / Math.max(bar.offsetHeight, 1);
      const transform = `translateX(${x}px) scale(${kx}, ${ky})`;
      lens.style.transform = transform;
      select.style.transform = latest.current.soft
        ? `translateX(${x}px) scale(${(W * kx) / pill}, ${(H * ky) / height})`
        : `translateX(${x}px)`;
      // Over the selected tab the real icon keeps its selected look beneath the
      // lens, so nothing swaps while the lens fades in on a press or out as it
      // lands. (A held copy is clear glass: the icon would show double in it.)
      const covered = !gesture || !latest.current.copied || lift < 0.25;
      bar.toggleAttribute('data-landing', covered && Math.abs(x - current * slot) < slot * 0.25);
      lens.style.opacity = String(clamp(lift * 4, 0, 1));
      // A bar that doesn't pull only swells sideways: it never moves up or down.
      shell.style.scale = latest.current.pull === false ? `${grow} 1` : `${grow * (1 - ey * 0.15)} ${grow * (1 + ey * 0.5)}`;
      shell.style.translate = `0px ${pull / 2}px`;
      lens.style.setProperty('--lg-lift', String(clamp(lift, 0, 1)));
      bar.style.setProperty('--lg-lift', String(clamp(lift, 0, 1)));
      const shown = latest.current.frame?.current?.({ cx: pad + x + slot / 2, cy: padY + height / 2, w: W * kx, h: H * ky, lift });
      // Seen through the lens the bar's own edge bends in, curling away at
      // both sides: its glass is cut back to that outline.
      edge.set(latest.current.bendBar && lift > 0.05
        ? bentEdge(plate.offsetWidth, plate.offsetHeight, pad + x + slot / 2, (W * kx) / 2, (H * ky) / 2, (H * kx) / 2, clamp(lift, 0, 1), ease)
        : '');
      // Paint a true capsule over each original glyph. A single horizontal
      // gradient turns an icon blue in a rectangular strip before the curved
      // end reaches it. Account for the filter's source magnification too.
      for (const glyph of glyphs) {
        if (lift <= 0.02 && !gesture) {
          glyph.node.style.removeProperty('--lg-content-tint');
          glyph.node.style.removeProperty('transform');
          glyph.host.style.removeProperty('--lg-content-hide');
          glyph.button.style.removeProperty('--lg-content-reach');
          continue;
        }
        if (latest.current.copied) {
          // Cut the lens's true footprint out of the real glyph.
          const hy = H * ky / 2;
          const hx = H * kx / 2;
          const run = Math.max(0, (W - H) * kx / 2);
          const ccx = x + slot / 2 - glyph.x + glyph.dx;
          const ccy = height / 2 - glyph.y + glyph.dy;
          const fade = clamp(lift * 3, 0, 1);
          const solid = `rgb(0 0 0 / ${fade})`;
          glyph.host.style.setProperty('--lg-content-hide', [
            'linear-gradient(#000, #000)',
            `radial-gradient(ellipse ${hx}px ${hy}px at ${ccx - run}px ${ccy}px, ${solid} calc(100% - 1px), transparent 100%)`,
            `radial-gradient(ellipse ${hx}px ${hy}px at ${ccx + run}px ${ccy}px, ${solid} calc(100% - 1px), transparent 100%)`,
            `linear-gradient(${solid}, ${solid}) ${ccx - run}px ${ccy - hy}px / ${run * 2}px ${hy * 2}px no-repeat`,
          ].join(', '));
        }
        if (latest.current.soft) {
          // The rim draws light in from outside the lens, so it would catch an
          // icon it hasn't touched yet. Show each one only from first contact
          // (2px in, past the empty margin of the icon's box).
          const mid = x + slot / 2 - glyph.x;
          const reach = Math.min(glyph.width, mid + (W * kx) / 2) - Math.max(0, mid - (W * kx) / 2);
          glyph.button.style.setProperty('--lg-content-reach', clamp((reach - 2) / 5, 0, 1).toFixed(3));
        }
        const zoom = latest.current.contentZoom ?? 1;
        const ry = H * ky / (2 * zoom);
        const rx = H * kx / (2 * zoom);
        const straight = Math.max(0, (W - H) * kx / (2 * zoom));
        const dy = clamp(Math.abs(glyph.y + glyph.height / 2 - height / 2) / ry, 0, 1);
        const half = straight + rx * Math.sqrt(1 - dy * dy);
        const from = x + slot / 2 - half - glyph.x;
        const to = x + slot / 2 + half - glyph.x;
        const normal = 'var(--lg-track-idle, var(--lg-fg))';
        // A drawn lens covers what it tints, a frame behind on a fast drag: the
        // real glyphs stay plain, or they would turn colour just ahead of it.
        const active = shown && lift > 0.35 ? 'transparent' : 'var(--lg-track-active, var(--lg-accent))';
        const coverage = clamp((Math.min(glyph.width, to) - Math.max(0, from)) / Math.max(1, glyph.width), 0, 1);
        const scale = 1 + clamp(lift, 0, 1) * coverage * (glyph.label ? 0.035 : 0.08);
        const cx = (x + slot / 2 - glyph.x - glyph.width / 2) / scale + glyph.width / 2;
        const cy = (height / 2 - glyph.y - glyph.height / 2) / scale + glyph.height / 2;
        const left = cx - straight / scale;
        const right = cx + straight / scale;
        const radiusX = rx / scale;
        const radiusY = ry / scale;
        glyph.node.style.setProperty('--lg-content-tint', [
          `radial-gradient(ellipse ${radiusX}px ${radiusY}px at ${left}px ${cy}px, ${active} calc(100% - 0.5px), transparent 100%)`,
          `radial-gradient(ellipse ${radiusX}px ${radiusY}px at ${right}px ${cy}px, ${active} calc(100% - 0.5px), transparent 100%)`,
          `linear-gradient(${active}, ${active}) ${left}px ${cy - radiusY}px / ${right - left}px ${radiusY * 2}px no-repeat`,
          `linear-gradient(${normal}, ${normal})`,
        ].join(', '));
        glyph.node.style.transform = `scale(${scale})`;
      }
      if (!gesture && lift < 0.02) delete bar.dataset.lifted;
    };

    // Travel stretches the droplet along its path, more the faster it goes,
    // and it jiggles back to round when the drag slows or stops.
    // Set while a drag moves the lens (and until it lands): only then does
    // it get the looser wobble.
    let dragging = false;
    const jelly = createJelly((value) => {
      state.squash = value;
      paint();
    }, 0.13, 1600);
    const snap = latest.current.soft ? GLIDE : SPRINGS.snap;
    const settle = latest.current.soft ? DEFLATE : SPRINGS.settle;
    const restJelly = latest.current.soft ? EASED_JELLY : SPRINGS.jelly;
    const x = createSpring(current * slot, snap, (value, velocity) => {
      state.x = value;
      jelly.feed(velocity, dragging ? WOBBLE_REACH : undefined);
      paint();
    });
    const lift = createSpring(0, SPRINGS.lift, (value) => {
      state.lift = value;
      paint();
    });
    const swell = createSpring(0, SPRINGS.press, (value) => {
      state.swell = value;
      paint();
    });
    const pullY = createSpring(0, SPRINGS.release, (value) => {
      state.pull = value;
      paint();
    });
    const pull = (dy: number) => {
      if (latest.current.pull === false) return;
      // Saturating reach (rubber band): a long drag barely adds to it, so the
      // bar gives like a droplet held in place and never slides away.
      pullY.tune(FOLLOW);
      pullY.set(rubberband(dy, Math.min(10, bar.offsetHeight * 0.2), 0.5));
    };
    const letGo = () => {
      pullY.tune(SPRINGS.release);
      pullY.set(0);
    };

    const place = (index: number, instant = false) => {
      current = index;
      if (!gesture) {
        x.tune(snap);
        x.set(index * slot, instant);
      }
    };

    const position = (clientX: number) => {
      if (!gesture) return 0;
      const raw = gesture.anchor + (clientX - gesture.startX) * bar.offsetWidth / Math.max(1, gesture.box.width);
      const max = slot * (latest.current.count - 1);
      // iOS gives only a few points of overscroll past the end segments.
      const give = Math.min(14, slot * 0.12);
      if (raw < 0) return rubberband(raw, give, 0.55);
      if (raw > max) return max + rubberband(raw - max, give, 0.55);
      return raw;
    };

    const light = (clientX: number, box: DOMRect) => {
      glass.style.setProperty('--lg-x', `${clamp(((clientX - box.left) / box.width) * 100, 0, 100)}%`);
      lens.style.setProperty('--lg-x', `${clamp(((clientX - box.left - pad - state.x) / slot) * 100, 0, 100)}%`);
    };

    const itemAt = (event: PointerEvent) => {
      const target = (event.target as HTMLElement).closest<HTMLElement>('[data-lg-item]');
      return target && bar.contains(target) ? Number(target.dataset.lgItem) : -1;
    };

    const onDown = (event: PointerEvent) => {
      delete bar.dataset.keyboard;
      if (!event.isPrimary || event.button !== 0 || gesture) return;
      const index = itemAt(event);
      if (index < 0) return;
      clearTimeout(dropTimer);
      measure();
      dragging = false;
      jelly.tune(restJelly);
      const box = bar.getBoundingClientRect();
      gesture = { id: event.pointerId, startX: event.clientX, startY: event.clientY, anchor: index * slot, moved: false, box, hovered: index, startedAt: performance.now() };
      suppressClick = false;
      bar.dataset.lifted = '';
      preview(index);
      lens.dataset.pressed = '';
      light(event.clientX, box);
      haptic();
      lift.tune(SPRINGS.lift);
      lift.set(1);
      swell.tune(SPRINGS.press);
      swell.set(1);
      // The lens slides out of the old selection toward the finger.
      x.tune(snap);
      x.set(index * slot);
      paint();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerId !== gesture?.id) return;
      if (!gesture.moved && Math.abs(event.clientX - gesture.startX) > 5) {
        gesture.moved = true;
        try {
          bar.setPointerCapture(event.pointerId);
        } catch {
          /* already released */
        }
      }
      light(event.clientX, gesture.box);
      pull(event.clientY - gesture.startY);
      if (!gesture.moved) return;
      const at = position(event.clientX);
      if (!dragging) {
        dragging = true;
        jelly.tune(WOBBLE);
      }
      x.tune(SPRINGS.drag);
      x.set(at);
      const hovered = clamp(Math.round(at / slot), 0, latest.current.count - 1);
      if (hovered !== gesture.hovered) {
        gesture.hovered = hovered;
        preview(hovered);
        haptic();
      }
    };

    const finish = (event: PointerEvent, commit: boolean) => {
      if (event.pointerId !== gesture?.id) return;
      const { moved, box, startedAt } = gesture;
      const at = moved ? position(event.clientX) : gesture.anchor;
      const index = clamp(Math.round(at / slot), 0, latest.current.count - 1);
      gesture = null;
      preview();
      delete lens.dataset.pressed;
      if (bar.hasPointerCapture?.(event.pointerId)) bar.releasePointerCapture(event.pointerId);
      const inside = event.clientY >= box.top - 30 && event.clientY <= box.bottom + 30;
      // A quick tap should show the full lift, just like holding the tab.
      // Drags still settle immediately when the pointer is released.
      const drop = () => {
        lift.tune(settle);
        lift.set(0);
      };
      const hold = commit && !moved ? Math.max(0, (latest.current.soft ? 120 : 200) - (performance.now() - startedAt)) : 0;
      if (latest.current.soft) jelly.tune(restJelly);
      if (hold) dropTimer = window.setTimeout(drop, hold);
      else drop();
      swell.tune(SPRINGS.release);
      swell.set(0);
      letGo();
      x.tune(snap);
      if (commit && (moved || inside)) {
        suppressClick = true;
        current = index;
        x.set(index * slot);
        if (index !== latest.current.index) latest.current.onSelect(index);
      } else {
        x.set(current * slot);
      }
    };

    const onUp = (event: PointerEvent) => finish(event, true);
    const onCancel = (event: PointerEvent) => finish(event, false);
    const onBlur = () => {
      clearTimeout(dropTimer);
      if (!gesture) {
        lift.tune(settle);
        lift.set(0);
        return;
      }
      const id = gesture.id;
      gesture = null;
      preview();
      delete lens.dataset.pressed;
      if (bar.hasPointerCapture(id)) bar.releasePointerCapture(id);
      lift.tune(settle);
      lift.set(0);
      swell.tune(SPRINGS.release);
      swell.set(0);
      letGo();
      x.tune(snap);
      x.set(current * slot);
    };

    const onClick = (event: MouseEvent) => {
      if (suppressClick && event.detail !== 0) {
        suppressClick = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      const target = (event.target as HTMLElement).closest<HTMLElement>('[data-lg-item]');
      if (!target) return;
      const index = Number(target.dataset.lgItem);
      if (index !== latest.current.index) latest.current.onSelect(index);
    };

    const onKey = (event: KeyboardEvent) => {
      const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      bar.dataset.keyboard = '';
      event.preventDefault();
      const { count, index } = latest.current;
      const next =
        event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? count - 1
            : (index + (event.key === 'ArrowRight' ? 1 : count - 1)) % count;
      latest.current.onSelect(next);
      bar.querySelector<HTMLElement>(`[data-lg-item="${next}"]`)?.focus();
    };

    const onTouchMove = (event: TouchEvent) => {
      // Holding the lens owns the gesture: the page must not scroll under it.
      if (gesture && event.cancelable) event.preventDefault();
    };

    const observer = new ResizeObserver(() => {
      measure();
      if (!gesture) x.set(current * slot, true);
    });

    measure();
    x.set(current * slot, true);
    bar.dataset.ready = '';
    observer.observe(bar);
    const unguard = guardSelection(bar);
    bar.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('blur', onBlur);
    bar.addEventListener('click', onClick, true);
    bar.addEventListener('keydown', onKey);
    bar.addEventListener('touchmove', onTouchMove, { passive: false });

    api.current = { setIndex: place };

    return () => {
      clearTimeout(dropTimer);
      api.current = null;
      [x, lift, swell, pullY, jelly].forEach((s) => s.stop());
      edge.stop();
      shell.style.removeProperty('scale');
      shell.style.removeProperty('translate');
      unguard();
      observer.disconnect();
      bar.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('blur', onBlur);
      bar.removeEventListener('click', onClick, true);
      bar.removeEventListener('keydown', onKey);
      bar.removeEventListener('touchmove', onTouchMove);
      delete bar.dataset.ready;
      delete bar.dataset.lifted;
      delete bar.dataset.landing;
      preview();
      glyphs.forEach(({ node, host, button }) => {
        button.style.removeProperty('--lg-content-reach');
        node.style.removeProperty('--lg-content-tint');
        node.style.removeProperty('transform');
        host.style.removeProperty('--lg-content-hide');
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.count]);

  useEffect(() => {
    api.current?.setIndex(options.index);
  }, [options.index]);
}
