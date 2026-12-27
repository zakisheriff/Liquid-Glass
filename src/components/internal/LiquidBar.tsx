import React, { useRef } from 'react';
import GlassSurface, { GlassLens } from '../../engine/glass/GlassSurface';
import { haptic } from '../../engine/haptics';
import './LiquidBar.css';

export interface LiquidBarProps {
  kind: 'tabs' | 'segments';
  /** What the bar shows, and what its lens shows over the same spot. */
  items: React.ReactNode[];
  lit: React.ReactNode[];
  labels: string[];
  index: number;
  onChange?: (index: number) => void;
  radius: number;
  /** No bar behind the items, only the lens. */
  bare?: boolean;
  intensity?: number;
  className?: string;
  style?: React.CSSProperties;
  'aria-label'?: string;
}

/** A bar of glass with a lens that lifts off the selection and slides along it. */
export function LiquidBar({ kind, items, lit, labels, index, onChange, radius, bare = false, intensity = 5, className, style, 'aria-label': ariaLabel }: LiquidBarProps) {
  const list = useRef<HTMLDivElement>(null);
  const told = useRef(index);
  told.current = index;
  const tabs = kind === 'tabs';

  // A tap reaches here twice, from the button and from the lens.
  const pick = (next: number) => {
    if (next === told.current) return;
    told.current = next;
    haptic();
    onChange?.(next);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const last = items.length - 1;
    const next = ({
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    } as Record<string, number>)[event.key];
    if (next === undefined) return;
    event.preventDefault();
    pick(next);
    (list.current?.children[next] as HTMLElement | undefined)?.focus({ preventScroll: true });
  };

  return (
    <div className={['lg-bar', `lg-bar--${kind}`, className].filter(Boolean).join(' ')} style={style}>
      <GlassSurface
        className="lg-bar__glass"
        width="100%"
        height="auto"
        borderRadius={radius}
        adaptive={false}
        bare={bare}
        refraction={Math.max(1, Math.min(10, intensity)) / 5}
      >
        <div ref={list} className="lg-bar__list" role={tabs ? 'tablist' : 'radiogroup'} aria-label={ariaLabel} onKeyDown={onKeyDown}>
          {items.map((item, i) => (
            <button
              key={i}
              type="button"
              className="lg-bar__item"
              role={tabs ? 'tab' : 'radio'}
              aria-selected={tabs ? i === index : undefined}
              aria-checked={tabs ? undefined : i === index}
              aria-label={labels[i]}
              tabIndex={i === index ? 0 : -1}
              onClick={() => pick(i)}
            >
              {item}
            </button>
          ))}
        </div>
        <GlassLens value={index} vibrant={tabs} onChange={pick}>
          <div className="lg-bar__list lg-bar__list--lit">
            {lit.map((item, i) => (
              <span key={i} className="lg-bar__item">{item}</span>
            ))}
          </div>
        </GlassLens>
      </GlassSurface>
    </div>
  );
}
