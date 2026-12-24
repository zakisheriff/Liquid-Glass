'use client';

import { useEffect, useRef, useState } from 'react';

/** Rolling digits: each one turns like a wheel to its new value, blurring as it passes. */

type Cell = { key: string; char: string; leaving?: boolean };

/** Keys follow a digit's place, so units stay units when the number grows. */
function cellsOf(text: string): Cell[] {
  const point = text.indexOf('.');
  const whole = point < 0 ? text.length : point;
  return Array.from(text, (char, i) => ({ key: `${/\d/.test(char) ? 'd' : char}${whole - i}`, char }));
}

function Digit({ value, from }: { value: number; from: number }) {
  const wheel = useRef<HTMLSpanElement>(null);
  const at = useRef({ x: from, v: 0 });
  useEffect(() => {
    const glyphs = Array.from(wheel.current!.children) as HTMLElement[];
    const state = at.current;
    const draw = () => {
      const moving = Math.abs(state.v) > 0.01 || Math.abs(state.x - value) > 0.002;
      const base = Math.round(state.x);
      glyphs.forEach((glyph, i) => {
        const digit = base + i - 1;
        const off = digit - state.x;
        const far = Math.abs(off);
        glyph.textContent = digit >= 0 && digit <= 9 ? String(digit) : '';
        glyph.style.transform = `translateY(${off * 0.82}em)`;
        glyph.style.filter = moving && far > 0.02 ? `blur(${Math.min(far, 1) * 0.13}em)` : 'none';
        glyph.style.opacity = String(Math.max(0, 1 - far) ** 0.9);
      });
      return moving;
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      state.x = value;
      state.v = 0;
      draw();
      return;
    }
    // Critically damped: it eases onto its value without a bounce.
    const omega = 7.4;
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const gap = state.x - value;
      const b = state.v + omega * gap;
      const decay = Math.exp(-omega * dt);
      state.x = value + decay * (gap + b * dt);
      state.v = decay * (state.v - omega * b * dt);
      if (draw()) frame = requestAnimationFrame(tick);
      else {
        state.x = value;
        state.v = 0;
        draw();
      }
    };
    draw();
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return <span ref={wheel} className="roll__wheel"><span /><span>{value}</span><span /></span>;
}

export function RollingNumber({ value }: { value: string }) {
  const [cells, setCells] = useState<Cell[]>(() => cellsOf(value));
  // Digits that join later roll up from zero; the first ones are just there.
  const shown = useRef(false);
  useEffect(() => {
    shown.current = true;
    setCells((old) => {
      const next = cellsOf(value);
      const keys = new Set(next.map((cell) => cell.key));
      // Digits that go stay a moment to fade out, in the place they had.
      const gone = old.filter((cell) => !keys.has(cell.key)).map((cell) => ({ ...cell, leaving: true }));
      const front = gone.filter((cell) => !/-\d+$/.test(cell.key));
      const back = gone.filter((cell) => /-\d+$/.test(cell.key));
      return [...front, ...next, ...back];
    });
    const timer = setTimeout(() => setCells(cellsOf(value)), 340);
    return () => clearTimeout(timer);
  }, [value]);
  return (
    <span className="roll" role="text" aria-label={value}>
      {cells.map(({ key, char, leaving }) => (
        <span key={key} className={`roll__cell${/\d/.test(char) ? '' : ' roll__cell--mark'}`} data-leaving={leaving || undefined} aria-hidden="true">
          {/\d/.test(char) ? <Digit value={Number(char)} from={shown.current ? 0 : Number(char)} /> : char}
        </span>
      ))}
    </span>
  );
}
