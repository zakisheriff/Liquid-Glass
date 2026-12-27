import React, { useRef } from 'react';
import { usePress } from '../../engine/press';
import { useRefraction } from '../../engine/refraction';
import { haptic } from '../../engine/haptics';
import './GlassToolbar.css';

export interface GlassToolbarItem {
  /** The text, or the accessible name when there is an icon. */
  label: string;
  icon?: React.ReactNode;
  /** Shows as switched on, for toggles such as Favourite. */
  active?: boolean;
  /** Colour of the icon or text. */
  tint?: string;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface GlassToolbarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The buttons that share this piece of glass. One icon makes a circle. */
  items: GlassToolbarItem[];
  /** Height preset: 36 / 44 / 52 px. Default 'md'. */
  size?: 'sm' | 'md' | 'lg';
  /** Refraction strength from 1 (subtle) to 10 (heavy). Default 5. */
  intensity?: number;
}

/** Buttons grouped on one piece of glass, as in an iOS 26 navigation bar or toolbar. */
export const GlassToolbar: React.FC<GlassToolbarProps> = ({ items, size = 'md', intensity = 5, className, ...rest }) => {
  const ref = useRef<HTMLDivElement>(null);
  usePress(ref);
  useRefraction(ref, { kind: 'surface', strength: Math.max(1, Math.min(10, intensity)) / 5, dome: true, bezel: 22, thickness: 42 });
  return (
    <div
      ref={ref}
      role={items.length > 1 ? 'toolbar' : undefined}
      className={['lg-glass', 'lg-toolbar', `lg-toolbar--${size}`, className].filter(Boolean).join(' ')}
      data-liquid-glass=""
      {...rest}
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          className="lg-toolbar__item"
          data-text={item.icon == null ? '' : undefined}
          aria-label={item.icon == null ? undefined : item.label}
          aria-pressed={item.active}
          disabled={item.disabled}
          style={item.tint ? { color: item.tint } : undefined}
          onPointerDown={() => haptic()}
          onClick={item.onSelect}
        >
          {item.icon ?? item.label}
        </button>
      ))}
    </div>
  );
};

GlassToolbar.displayName = 'GlassToolbar';
