import React, { useRef, useState } from 'react';
import { GlassButton, type GlassButtonProps } from '../GlassButton';
import { Popover } from '../internal/Popover';
import { haptic } from '../../engine/haptics';
import './GlassActionSheet.css';

export interface GlassActionSheetAction {
  label: React.ReactNode;
  /** `destructive` colours the label red. */
  role?: 'default' | 'destructive';
  disabled?: boolean;
  onSelect?: () => void;
}

export interface GlassActionSheetProps extends Omit<GlassButtonProps, 'onClick' | 'title'> {
  /** The choices, top to bottom. */
  actions: GlassActionSheetAction[];
  /** Why it's asking, in a line or two. */
  message?: React.ReactNode;
  title?: React.ReactNode;
  /** Preferred side of the button. Flips when there's no room. Default 'top'. */
  side?: 'top' | 'bottom';
}

/**
 * iOS 26 action sheet: a button whose choices spring out of it. Every other
 * prop goes to the button. Tapping outside cancels.
 */
export const GlassActionSheet: React.FC<GlassActionSheetProps> = ({ actions, message, title, side = 'top', children, ...button }) => {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLButtonElement>(null);
  return (
    <span className="lg-action-sheet">
      <GlassButton ref={anchor} aria-haspopup="dialog" aria-expanded={open} {...button} onClick={() => setOpen((value) => !value)}>
        {children}
      </GlassButton>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={anchor} side={side} arrow radius={34} aria-label={typeof title === 'string' ? title : typeof message === 'string' ? message : 'Actions'} focus="button">
        <div className="lg-action-sheet__body">
          {title != null && <div className="lg-action-sheet__title">{title}</div>}
          {message != null && <div className="lg-action-sheet__message">{message}</div>}
          {actions.map((action, index) => (
            <button
              key={index}
              type="button"
              className="lg-action-sheet__action"
              data-role={action.role ?? 'default'}
              disabled={action.disabled}
              onPointerDown={() => haptic()}
              onClick={() => {
                action.onSelect?.();
                setOpen(false);
                anchor.current?.focus({ preventScroll: true });
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      </Popover>
    </span>
  );
};

GlassActionSheet.displayName = 'GlassActionSheet';
