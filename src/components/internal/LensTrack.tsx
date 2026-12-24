import React, { useRef } from 'react';
import { useLensTrack } from '../../engine/lensTrack';
import { useRefraction } from '../../engine/refraction';
import { useGlassLens } from '../../engine/glassLens';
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
  // Icons magnify in the middle, curl in at the rim and split into colour
  // there, and the bar's own edge bends in around them.
  tabbar: { zoom: 1.16, overhang: 14, bezel: 14, spread: 0.3, swell: 8, stretch: 0, strength: 1, prism: false, dispersion: 1, curl: true },
  segmented: { zoom: 1.12, overhang: 12, bezel: 14, spread: 0.16, swell: 14, stretch: 0, strength: 1, prism: false, dispersion: 1, curl: true },
  // No bar to swell or bend: only the lens moves, and icons curl at its rim.
  agent: { zoom: 1.16, overhang: 6, bezel: 14, spread: 0.15, swell: 0, stretch: 0, strength: 1, prism: false, dispersion: 1, curl: true },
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
  const canvas = useRef<HTMLCanvasElement>(null);
  const strength = Math.max(1, Math.min(10, intensity)) / 5;
  const { zoom, overhang, bezel, spread, swell, stretch, prism, dispersion, curl, strength: bend } = CUTS[variant];
  const bare = variant === 'agent';

  // WebGL draws the inside of the lens; the filters below stand in without it.
  const drawn = useGlassLens(bar, canvas, zoom);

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
  useRefraction(lens, { kind: 'lens', strength: bend, stretch, bezel, zoom, dispersion, prism, curl, copy: 'refract', copyOnly: true }, !drawn.on, bar, () =>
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
      // The drawn lens is opaque: nothing under it needs hiding or cutting.
      copied: !drawn.on,
      bendBar: curl && !bare && !drawn.on,
      frame: drawn.frame,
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
      data-lg-drawn={drawn.on ? '' : undefined}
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
      <canvas ref={canvas} className="lg-track__canvas" aria-hidden="true" />
    </div>
  );
}
