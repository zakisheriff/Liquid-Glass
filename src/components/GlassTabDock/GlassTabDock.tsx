import React, { useEffect, useRef, useState } from 'react';
import { usePress } from '../../engine/press';
import { useRefraction } from '../../engine/refraction';
import { haptic } from '../../engine/haptics';
import { GlassNav, type GlassNavItem } from '../GlassNav';
import './GlassTabDock.css';

export interface GlassTabDockProps {
  items: GlassNavItem[];
  activeIndex: number;
  onChange: (index: number) => void;
  /** Show the text under each icon. Default true. */
  showLabels?: boolean;
  /** The icon in the search circle. */
  searchIcon: React.ReactNode;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearch?: (value: string) => void;
  className?: string;
  style?: React.CSSProperties;
  'aria-label'?: string;
}

const Cross = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
    <path d="m4.500 4.500 11 11M15.500 4.500l-11 11" />
  </svg>
);

/**
 * An iOS 26 tab bar with search beside it. Tap the search circle and it opens
 * into a field while the tabs fold away into the selected one's icon.
 */
export const GlassTabDock: React.FC<GlassTabDockProps> = ({
  items, activeIndex, onChange, showLabels = true, searchIcon, searchPlaceholder = 'Search', searchValue, onSearch, className, style, 'aria-label': ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const coin = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const cross = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const find = useRef<HTMLButtonElement>(null);
  const used = useRef(false);
  const glass = { kind: 'surface', dome: true, bezel: 25, thickness: 46 } as const;
  usePress(coin);
  usePress(field);
  usePress(cross);
  useRefraction(coin, glass);
  useRefraction(field, glass);
  useRefraction(cross, glass);
  const value = searchValue ?? typed;
  const write = (next: string) => {
    setTyped(next);
    onSearch?.(next);
  };
  const turn = (next: boolean) => {
    used.current = true;
    haptic();
    setOpen(next);
    if (!next) write('');
    // In the same tap, or iOS keeps its keyboard shut.
    if (next) input.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (used.current && !open) find.current?.focus({ preventScroll: true });
  }, [open]);
  const current = items[activeIndex];

  return (
    <div
      className={['lg-dock', className].filter(Boolean).join(' ')}
      style={style}
      data-searching={open ? '' : undefined}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.stopPropagation();
          turn(false);
        }
      }}
    >
      <div className="lg-dock__tabs" inert={open || undefined}>
        <GlassNav items={items} activeIndex={activeIndex} onChange={onChange} showLabels={showLabels} aria-label={ariaLabel} />
      </div>
      <button ref={coin} type="button" className="lg-glass lg-dock__coin" data-liquid-glass="" aria-label={`Back to ${current?.label}`} inert={!open || undefined} onClick={() => turn(false)}>
        <span className="lg-dock__icon">{current?.activeIcon ?? current?.icon}</span>
      </button>
      <div ref={field} className="lg-glass lg-dock__field" data-liquid-glass="" onClick={() => (open ? input.current?.focus({ preventScroll: true }) : undefined)}>
        <button ref={find} type="button" className="lg-dock__find" aria-label="Search" aria-expanded={open} tabIndex={open ? -1 : 0} onClick={() => !open && turn(true)}>
          <span className="lg-dock__icon">{searchIcon}</span>
        </button>
        <input ref={input} type="text" enterKeyHint="search" placeholder={searchPlaceholder} aria-label={searchPlaceholder} value={value} tabIndex={open ? 0 : -1} aria-hidden={!open} onChange={(event) => write(event.target.value)} />
      </div>
      <button ref={cross} type="button" className="lg-glass lg-dock__cross" data-liquid-glass="" aria-label="Close search" inert={!open || undefined} onClick={() => turn(false)}>
        <Cross />
      </button>
    </div>
  );
};

GlassTabDock.displayName = 'GlassTabDock';
