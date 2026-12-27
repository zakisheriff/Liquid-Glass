'use client';

import { useEffect, useRef } from 'react';

/** How many frames a second the page is really drawing. */
export function FpsCounter() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let frame = 0;
    let since = 0;
    let count = 0;
    const step = (now: number) => {
      frame = requestAnimationFrame(step);
      // Back from another tab: that gap was no slow frame.
      if (!since || document.hidden || now - since > 2000) [since, count] = [now, 0];
      count++;
      if (now - since < 500) return;
      if (ref.current) ref.current.textContent = `${Math.round(((count - 1) * 1000) / (now - since))} fps`;
      [since, count] = [now, 1];
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <span ref={ref} className="fps" data-glass-fps="" aria-hidden="true" />;
}
