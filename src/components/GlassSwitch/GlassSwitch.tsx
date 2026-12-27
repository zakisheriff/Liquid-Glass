import React, { useImperativeHandle, useRef, useState } from 'react';
import GlassSurface, { GlassLens } from '../../engine/glass/GlassSurface';
import { haptic } from '../../engine/haptics';
import './GlassSwitch.css';

export interface GlassSwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange' | 'value' | 'defaultValue'> {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  /** On-state colour. Defaults to system green. */
  tint?: string;
  /** Refraction strength from 1 (subtle) to 10 (heavy). Default 5. */
  intensity?: number;
}

/**
 * iOS 26 switch. Touch the knob and it lifts into a clear lens over the track;
 * drag it across or tap, and it drops back into a white pill.
 */
export const GlassSwitch = React.forwardRef<HTMLButtonElement, GlassSwitchProps>(
  ({ checked: checkedProp, defaultChecked = false, onChange, tint, intensity = 5, className, style, disabled, onClick, onPointerDown, ...rest }, forwardedRef) => {
    const ref = useRef<HTMLButtonElement>(null);
    useImperativeHandle(forwardedRef, () => ref.current!);
    const [inner, setInner] = useState(defaultChecked);
    const checked = checkedProp ?? inner;
    const told = useRef(checked);
    told.current = checked;
    /** The finger is on the knob's glass, which answers for itself. */
    const touched = useRef(false);

    const set = (next: boolean) => {
      if (disabled || next === told.current) return;
      told.current = next;
      haptic();
      if (checkedProp === undefined) setInner(next);
      onChange?.(next);
    };

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        {...rest}
        className={['lg-switch', className].filter(Boolean).join(' ')}
        style={tint ? ({ '--lg-switch-on': tint, ...style } as React.CSSProperties) : style}
        onPointerDown={(event) => {
          touched.current = true;
          // A drag ends without a click, so this can't wait for one.
          window.addEventListener('pointerup', () => setTimeout(() => (touched.current = false), 80), { once: true });
          onPointerDown?.(event);
        }}
        onClick={(event) => {
          onClick?.(event);
          // Keys, assistive tech and a click on the switch's own <label>.
          if (!touched.current || !event.detail) set(!checked);
        }}
      >
        <GlassSurface bare width={63} height={28} borderRadius={14} refraction={Math.max(1, Math.min(10, intensity)) / 5}>
          <span className="lg-switch__track" />
          <GlassLens control="switch" inset={2} value={checked ? 1 : 0} onChange={(value) => set(value === 1)} />
        </GlassSurface>
      </button>
    );
  },
);

GlassSwitch.displayName = 'GlassSwitch';
