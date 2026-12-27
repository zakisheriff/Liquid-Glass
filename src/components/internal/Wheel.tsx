import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { clamp, createSpring, rubberband, springFrom } from '../../engine/spring';
import { haptic } from '../../engine/haptics';
import './Wheel.css';

const ROW = 36;
/** Degrees between two rows on the drum. */
const STEP = 19;
const RADIUS = ROW / 2 / Math.tan((STEP / 2) * (Math.PI / 180));
const SETTLE = springFrom(0.42, 1);

export interface WheelProps {
  'aria-label': string;
  items: string[];
  index: number;
  onChange: (index: number) => void;
  /** Runs on without ends, like hours and minutes. */
  loop?: boolean;
  align?: 'start' | 'center' | 'end';
}

const mod = (value: number, n: number) => ((value % n) + n) % n;

/** One spinning drum of a picker: drag, flick, scroll, tap a row or use the arrow keys. */
export const Wheel: React.FC<WheelProps> = ({ items, index, onChange, loop = false, align = 'center', 'aria-label': label }) => {
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({ items, index, onChange, loop });
  live.current = { items, index, onChange, loop };
  const api = useRef<{ to: (index: number) => void } | null>(null);

  useLayoutEffect(() => {
    const el = root.current!;
    const count = () => live.current.items.length;
    let pos = live.current.index;
    let tick = Math.round(pos);
    const paint = () => {
      const n = count();
      const rows = el.children;
      for (let i = 0; i < rows.length; i++) {
        let d = i - pos;
        if (live.current.loop) d = mod(d + n / 2, n) - n / 2;
        const row = rows[i] as HTMLElement;
        const angle = d * STEP;
        const hidden = Math.abs(angle) >= 84;
        row.style.visibility = hidden ? 'hidden' : '';
        if (hidden) continue;
        const rad = angle * (Math.PI / 180);
        const near = clamp(1 - Math.abs(d), 0, 1);
        row.style.transform = `translateY(${Math.sin(rad) * RADIUS}px) scale(${0.9 + 0.1 * Math.cos(rad) + near * 0.06}, ${Math.cos(rad) * (1 + near * 0.06)})`;
        row.style.opacity = String((0.5 + near * 0.5) * Math.cos(rad) ** 0.7);
      }
      const at = Math.round(pos);
      if (at !== tick) {
        tick = at;
        haptic();
      }
    };
    const spring = createSpring(pos, SETTLE, (value) => {
      pos = value;
      paint();
    });
    const pick = (target: number) => {
      const n = count();
      const to = live.current.loop ? Math.round(target) : clamp(Math.round(target), 0, n - 1);
      spring.set(to);
      const next = mod(to, n);
      if (next !== live.current.index) live.current.onChange(next);
    };
    api.current = {
      to(next) {
        const n = count();
        // The short way round.
        const from = spring.target;
        spring.set(live.current.loop ? from + (mod(next - from + n / 2, n) - n / 2) : next);
      },
    };
    paint();

    let drag: { id: number; y: number; from: number; k: number; moved: boolean; trail: Array<[number, number]> } | null = null;
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      const box = el.getBoundingClientRect();
      spring.set(pos, true);
      drag = { id: event.pointerId, y: event.clientY, from: pos, k: box.height / el.offsetHeight || 1, moved: false, trail: [[event.timeStamp, pos]] };
      el.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== drag?.id) return;
      const dy = (event.clientY - drag.y) / drag.k;
      if (Math.abs(dy) > 4) drag.moved = true;
      let next = drag.from - dy / ROW;
      if (!live.current.loop) {
        const end = count() - 1;
        if (next < 0) next = rubberband(next, 3);
        else if (next > end) next = end + rubberband(next - end, 3);
      }
      spring.set(next, true);
      drag.trail.push([event.timeStamp, next]);
      if (drag.trail.length > 6) drag.trail.shift();
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== drag?.id) return;
      const { moved, trail } = drag;
      drag = null;
      if (!moved) {
        // A tap brings the row under the finger to the middle.
        const box = el.getBoundingClientRect();
        const offset = clamp((event.clientY - box.top - box.height / 2) / (box.height / el.offsetHeight || 1) / RADIUS, -0.98, 0.98);
        pick(pos + (Math.asin(offset) * 180) / Math.PI / STEP);
        return;
      }
      const [t0, p0] = trail[0];
      const [t1, p1] = trail[trail.length - 1];
      const speed = event.timeStamp - t1 > 80 || t1 === t0 ? 0 : (p1 - p0) / (t1 - t0);
      pick(pos + clamp(speed * 260, -14, 14));
    };
    let idle = 0;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      let next = pos + event.deltaY / ROW / 1.6;
      if (!live.current.loop) next = clamp(next, 0, count() - 1);
      spring.set(next, true);
      window.clearTimeout(idle);
      idle = window.setTimeout(() => pick(pos), 110);
    };
    const hold = (event: TouchEvent) => event.cancelable && event.preventDefault();
    const key = (event: KeyboardEvent) => {
      const n = count();
      const by: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 };
      if (event.key in by) pick(spring.target + by[event.key]);
      else if (event.key === 'Home') pick(live.current.loop ? spring.target - mod(spring.target, n) : 0);
      else if (event.key === 'End') pick(live.current.loop ? spring.target - mod(spring.target, n) + n - 1 : n - 1);
      else return;
      event.preventDefault();
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    el.addEventListener('touchmove', hold, { passive: false });
    el.addEventListener('keydown', key);
    return () => {
      spring.stop();
      window.clearTimeout(idle);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('touchmove', hold);
      el.removeEventListener('keydown', key);
    };
  }, [items.length]);

  useEffect(() => api.current?.to(index), [index]);

  return (
    <div
      ref={root}
      className="lg-wheel"
      data-align={align}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={index}
      aria-valuemin={0}
      aria-valuemax={items.length - 1}
      aria-valuetext={items[index]}
    >
      {items.map((item, i) => (
        <span key={i} className="lg-wheel__row">{item}</span>
      ))}
    </div>
  );
};
