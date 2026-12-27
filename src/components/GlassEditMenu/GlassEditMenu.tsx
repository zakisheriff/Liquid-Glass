import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { clamp, createSpring, springFrom } from '../../engine/spring';
import { useRefraction } from '../../engine/refraction';
import { usePress } from '../../engine/press';
import { haptic } from '../../engine/haptics';
import { ChevronLeft, ChevronRight } from '../internal/icons';
import './GlassEditMenu.css';

export interface GlassEditMenuItem {
  label: string;
  icon?: React.ReactNode;
  destructive?: boolean;
  onSelect?: () => void;
}

export interface GlassEditMenuProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  open: boolean;
  items: GlassEditMenuItem[];
  /** How many show before the arrow. Default 3. */
  pageSize?: number;
  /** Runs after an item is picked, and on Escape. */
  onClose?: () => void;
}

const POP = springFrom(0.34, 0.72);
const GONE = springFrom(0.2, 1);

/**
 * The Copy / Look Up / Translate bubble iOS shows over selected text. Place it
 * yourself with `style` or `className`; it pops in and out on its own.
 */
export const GlassEditMenu: React.FC<GlassEditMenuProps> = ({ open, ...props }) => {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);
  return mounted ? <Bubble open={open} onGone={() => setMounted(false)} {...props} /> : null;
};

const Bubble: React.FC<GlassEditMenuProps & { onGone: () => void }> = ({ open, items, pageSize = 3, onClose, onGone, className, ...rest }) => {
  const root = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const spring = useRef<ReturnType<typeof createSpring> | null>(null);
  const live = useRef({ onClose, onGone });
  live.current = { onClose, onGone };
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const at = Math.min(page, pages - 1);

  useRefraction(glass, { kind: 'surface', dome: true, bezel: 22, thickness: 42 });
  usePress(root, { grow: 0.03, lean: 6, stretch: 0.06 });

  useLayoutEffect(() => {
    const s = createSpring(0, POP, (p, v) => {
      const scale = `scale(${Math.max(0.01, 0.6 + 0.4 * p)})`;
      glass.current!.style.transform = scale;
      row.current!.style.transform = scale;
      glass.current!.style.opacity = row.current!.style.opacity = String(clamp(p * 1.6, 0, 1));
      if (s.target === 0 && p === 0 && v === 0) live.current.onGone();
    });
    spring.current = s;
    return () => s.stop();
  }, []);

  useLayoutEffect(() => {
    spring.current!.tune(open ? POP : GONE);
    spring.current!.set(open ? 1 : 0);
    root.current!.style.pointerEvents = open ? '' : 'none';
    if (!open) return;
    const key = (event: KeyboardEvent) => event.key === 'Escape' && live.current.onClose?.();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open]);

  const turn = (by: number) => {
    haptic();
    setPage(at + by);
  };

  return (
    <div ref={root} role="toolbar" aria-label="Edit" className={['lg-edit-menu', className].filter(Boolean).join(' ')} {...rest}>
      <div ref={glass} className="lg-glass lg-edit-menu__glass" data-liquid-glass="" aria-hidden="true" />
      <div ref={row} className="lg-edit-menu__row">
        {at > 0 && (
          <button type="button" className="lg-edit-menu__turn" aria-label="Back" onClick={() => turn(-1)}><ChevronLeft size={18} /></button>
        )}
        {items.slice(at * pageSize, (at + 1) * pageSize).map((item) => (
          <button
            key={item.label}
            type="button"
            className="lg-edit-menu__item"
            data-destructive={item.destructive ? '' : undefined}
            onPointerDown={() => haptic()}
            onClick={() => {
              item.onSelect?.();
              onClose?.();
            }}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
        {at < pages - 1 && (
          <button type="button" className="lg-edit-menu__turn" aria-label="More" onClick={() => turn(1)}><ChevronRight size={18} /></button>
        )}
      </div>
    </div>
  );
};

GlassEditMenu.displayName = 'GlassEditMenu';
