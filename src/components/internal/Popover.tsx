import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { clamp, createSpring, springFrom } from '../../engine/spring';
import { canBlurAway, useRefraction } from '../../engine/refraction';
import { usePress } from '../../engine/press';
import './Popover.css';

const OPEN = springFrom(0.42, 0.72);
const CLOSE = springFrom(0.26, 1);
const EDGE = 12;

export interface PopoverProps {
  open: boolean;
  onClose: () => void;
  /** The button it grows out of. Its parent must be positioned. */
  anchorRef: React.RefObject<HTMLElement | null>;
  /** Preferred side; flips when there's no room. */
  side?: 'top' | 'bottom';
  /** A small tip pointing at the button. */
  arrow?: boolean;
  radius?: number;
  className?: string;
  'aria-label'?: string;
  /** Focused once it has opened. */
  focus?: string;
  children: React.ReactNode;
}

/** The area an ancestor with hidden or scrolling overflow leaves visible. */
function clipOf(el: HTMLElement) {
  const box = { top: -Infinity, bottom: Infinity, left: -Infinity, right: Infinity };
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(node);
    if (overflowX === 'visible' && overflowY === 'visible') continue;
    const r = node.getBoundingClientRect();
    if (overflowY !== 'visible') {
      box.top = Math.max(box.top, r.top);
      box.bottom = Math.min(box.bottom, r.bottom);
    }
    if (overflowX !== 'visible') {
      box.left = Math.max(box.left, r.left);
      box.right = Math.min(box.right, r.right);
    }
  }
  return box;
}

/** Glass that springs out of a button and folds back into it. */
export const Popover: React.FC<PopoverProps> = (props) => {
  const [mounted, setMounted] = useState(props.open);
  useEffect(() => {
    if (props.open) setMounted(true);
  }, [props.open]);
  return mounted ? <Body {...props} onGone={() => setMounted(false)} /> : null;
};

const Body: React.FC<PopoverProps & { onGone: () => void }> = ({
  open, onClose, anchorRef, side = 'bottom', arrow, radius = 34, className, focus, children, onGone, 'aria-label': label,
}) => {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const neckRef = useRef<HTMLSpanElement>(null);
  const spring = useRef<ReturnType<typeof createSpring> | null>(null);
  const live = useRef({ onClose, onGone, open });
  live.current = { onClose, onGone, open };

  useRefraction(panelRef, { kind: 'surface', dome: true, bezel: 28, thickness: 50 });
  // It gives a little when pulled, like the alert.
  usePress(surfaceRef, { grow: 0.006, lean: 8, stretch: 0.025, ignore: (el) => !!el.closest('button, [role="spinbutton"], input') });

  useLayoutEffect(() => {
    const surface = surfaceRef.current!;
    const anchor = anchorRef.current!;
    const joint = { x: 0, y: 0, gap: 0, half: 0, up: false, wide: 0 };
    const place = () => {
      const a = anchor.getBoundingClientRect();
      const clip = clipOf(anchor);
      const min = Math.max(0, clip.left) + EDGE;
      const edge = Math.min(document.documentElement.clientWidth, clip.right) - EDGE;
      surface.style.maxWidth = `${Math.max(0, edge - min)}px`;
      const w = surface.offsetWidth;
      const h = surface.offsetHeight;
      const gap = arrow ? 14 : 10;
      // Room inside whatever cuts it off, then inside the window too. The
      // page can scroll to show the rest; a clipped edge is gone for good.
      const room = { top: a.top - clip.top - gap - EDGE, bottom: clip.bottom - a.bottom - gap - EDGE };
      const seen = {
        top: Math.min(room.top, a.top - gap - EDGE),
        bottom: Math.min(room.bottom, window.innerHeight - a.bottom - gap - EDGE),
      };
      const other = side === 'top' ? 'bottom' : 'top';
      const pick = [seen, room].flatMap((space) => [side, other].filter((at) => space[at as 'top' | 'bottom'] >= h))[0]
        ?? (seen[other] > seen[side] ? other : side);
      const up = pick === 'top';
      const middle = a.left + a.width / 2;
      const left = clamp(middle - w / 2, min, Math.max(min, edge - w));
      surface.style.left = `${left - a.left + anchor.offsetLeft}px`;
      surface.style.top = `${anchor.offsetTop + (up ? -h - gap : anchor.offsetHeight + gap)}px`;
      const x = middle - left;
      const origin = `${x}px ${up ? h + gap + a.height / 2 : -gap - a.height / 2}px`;
      panelRef.current!.style.transformOrigin = origin;
      contentRef.current!.style.transformOrigin = origin;
      Object.assign(joint, { x, y: up ? h : -gap, gap, half: anchor.offsetHeight / 2, up, wide: anchor.offsetWidth });
      if (tipRef.current) {
        tipRef.current.style.left = `${x}px`;
        tipRef.current.style.transformOrigin = '50% 50%';
        tipRef.current.dataset.side = up ? 'bottom' : 'top';
      }
    };
    place();
    const soft = canBlurAway();
    const paint = (p: number) => {
      const t = clamp(p, 0, 1);
      const scale = `scale(${Math.max(0.01, 0.16 + 0.84 * p)})`;
      panelRef.current!.style.transform = scale;
      contentRef.current!.style.transform = p === 1 ? '' : scale;
      // Opacity belongs to the glass itself: on a parent it would cut the
      // glass off from the page behind it.
      panelRef.current!.style.opacity = String(clamp(p / 0.4, 0, 1));
      contentRef.current!.style.opacity = String(clamp((p - 0.25) / 0.6, 0, 1));
      // The neck spans from the button to the panel's edge, wherever that is by
      // now: nearly as wide as the button while they part, then drawn thin.
      const neck = neckRef.current!;
      const grown = Math.max(0.01, 0.16 + 0.84 * p);
      const reach = (joint.gap + joint.half) * grown - joint.half;
      const hold = clamp((0.98 - p) / 0.4, 0, 1);
      neck.style.visibility = reach > 0.5 && hold > 0.02 ? '' : 'hidden';
      if (reach > 0.5 && hold > 0.02) {
        const half = Math.max(4, Math.min(joint.wide / 2 - joint.half, surface.offsetWidth * grown / 2 - radius) * (0.3 + 0.7 * hold));
        const pinch = half * (1 - hold ** 1.5);
        neck.style.left = `${joint.x - half}px`;
        neck.style.top = `${joint.up ? joint.y + joint.gap - reach : joint.y}px`;
        neck.style.width = `${half * 2}px`;
        neck.style.height = `${reach}px`;
        neck.style.clipPath = `path('M0 0 C${pinch} ${reach * 0.3} ${pinch} ${reach * 0.7} 0 ${reach} H${half * 2} C${half * 2 - pinch} ${reach * 0.7} ${half * 2 - pinch} ${reach * 0.3} ${half * 2} 0 Z')`;
        neck.style.opacity = String(Math.min(1, hold * 2));
      }
      // The button gives a little of itself, then fills back out.
      const pull = Math.sin(Math.PI * clamp(p, 0, 1));
      anchorRef.current!.style.scale = pull > 0.01 ? `${1 - 0.07 * pull} ${1 - 0.1 * pull}` : '';
      const blur = 10 * (1 - t) ** 2;
      contentRef.current!.style.filter = soft && blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : '';
      if (tipRef.current) tipRef.current.style.opacity = String(clamp((p - 0.7) / 0.3, 0, 1));
    };
    paint(0);
    const s = createSpring(0, OPEN, (p, v) => {
      paint(p);
      if (s.target === 0 && p === 0 && v === 0) live.current.onGone();
    });
    spring.current = s;
    s.set(1);
    if (focus) contentRef.current!.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
    const resize = new ResizeObserver(place);
    resize.observe(surface);
    window.addEventListener('resize', place);
    const anchorNow = anchor;
    return () => {
      s.stop();
      anchorNow.style.scale = '';
      resize.disconnect();
      window.removeEventListener('resize', place);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const s = spring.current!;
    s.tune(open ? OPEN : CLOSE);
    s.set(open ? 1 : 0);
    surfaceRef.current!.style.pointerEvents = open ? '' : 'none';
    if (!open) return;
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!surfaceRef.current?.contains(target) && !anchorRef.current?.contains(target)) live.current.onClose();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      live.current.onClose();
      anchorRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', key, true);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', key, true);
    };
  }, [open, anchorRef]);

  return (
    <div ref={surfaceRef} className={['lg-popover', className].filter(Boolean).join(' ')} role="dialog" aria-label={label}>
      <span ref={neckRef} className="lg-popover__neck" aria-hidden="true" />
      {arrow && <span ref={tipRef} className="lg-popover__tip" aria-hidden="true" />}
      <div ref={panelRef} className="lg-glass lg-popover__glass" data-liquid-glass="" aria-hidden="true" style={{ borderRadius: radius }} />
      <div ref={contentRef} className="lg-popover__content">{children}</div>
    </div>
  );
};
