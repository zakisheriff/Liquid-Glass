import React, { useRef } from 'react';
import { useLensTrack } from '../../engine/lensTrack';
import { useRefraction } from '../../engine/refraction';
import './LensTrack.css';

export interface LensTrackProps {
  items: React.ReactNode[];
  labels: string[];
  index: number;
  onChange?: (index: number) => void;
  variant: 'tabbar' | 'segmented' | 'agent';
  intensity?: number;
  className?: string;
  style?: React.CSSProperties;
  'aria-label'?: string;
}

/** How each bar's lens is cut. `overhang` and `spread` size the lifted lens
 *  over the resting pill; `bezel` is the width of its curved rim. */
const CUTS = {
  tabbar: { zoom: 1.04, overhang: 14, bezel: 19, spread: 0.3, swell: 8, stretch: 1, strength: 1, prism: false, dispersion: 1 },
  segmented: { zoom: 1.1, overhang: 12, bezel: 16, spread: 0.16, swell: 14, stretch: 1, strength: 1, prism: false, dispersion: 1 },
  // No bar to swell: only the lens moves. Its rim draws light in from just
  // outside, so an icon it touches slips in at the edge.
  agent: { zoom: 1.04, overhang: 6, bezel: 15, spread: 0.15, swell: 0, stretch: 0, strength: 0.85, prism: true, dispersion: 1.6 },
};

export function LensTrack({
  items,
  labels,
  index,
  onChange,
  variant,
  intensity = 5,
  className,
  style,
  'aria-label': ariaLabel,
}: LensTrackProps) {
  const bar = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLSpanElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  const select = useRef<HTMLSpanElement>(null);
  const strength = Math.max(1, Math.min(10, intensity)) / 5;
  const { zoom, overhang, bezel, spread, swell, stretch, prism, dispersion, strength: bend } = CUTS[variant];
  const bare = variant === 'agent';

  useRefraction(glass, { kind: 'surface', strength }, !bare);
  // iOS: a magnified centre and a thick rounded rim that bends whatever sits
  // under its edge (icons, labels, the bar's own border) with a faint
  // rainbow fringe.
  // Where the backdrop can't be filtered (Safari, Firefox) the lens refracts a
  // live copy of the bar instead, so the icons still magnify inside it. Both
  // lenses work that way in every browser, so they look the same everywhere.
  // Only the part of the lens over the bar bends; where it rises past the bar
  // it stays clear glass.
  // The lens shows a magnified, fully tinted copy of the bar, bent at its rim
  // where the browser can filter it: whatever the rim draws in is tinted too,
  // as on iOS, instead of the real glyphs showing white through it.
  useRefraction(lens, { kind: 'lens', strength: bend, stretch, bezel, zoom, dispersion, prism, copy: 'refract', copyOnly: true }, true, bar, () =>
    bar.current?.hasAttribute('data-lifted') ?? false,
  );

  useLensTrack(
    { bar, glass, lens, select },
    {
      count: items.length,
      index,
      onSelect: (next) => onChange?.(next),
      overhang,
      spread,
      contentZoom: zoom,
      copied: true,
      swell,
      // Neither bar stretches or moves up and down.
      pull: false,
      soft: bare,
    },
  );

  return (
    <div
      ref={bar}
      role="tablist"
      aria-label={ariaLabel}
      className={['lg-track', `lg-track--${variant}`, className].filter(Boolean).join(' ')}
      data-liquid-glass=""
      style={{ ...style, '--lg-count': items.length, '--lg-index': index } as React.CSSProperties}
    >
      <span ref={glass} className={bare ? 'lg-track__glass' : 'lg-glass lg-track__glass'} aria-hidden="true" />
      <span ref={select} className="lg-track__select" aria-hidden="true" />
      {items.map((item, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          data-lg-item={i}
          aria-selected={i === index}
          aria-label={labels[i]}
          tabIndex={i === index ? 0 : -1}
          className="lg-track__item"
        >
          {item}
        </button>
      ))}
      <span ref={lens} className="lg-glass lg-track__lens" data-lg-mirror-bare="" aria-hidden="true" />
    </div>
  );
}
