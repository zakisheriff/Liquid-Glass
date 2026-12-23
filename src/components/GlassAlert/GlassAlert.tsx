import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GlassCard } from '../GlassCard';
import { whenBaked } from '../../engine/refraction';
import { usePress } from '../../engine/press';
import { haptic } from '../../engine/haptics';
import './GlassAlert.css';

export interface GlassAlertAction {
  label: React.ReactNode;
  /** `destructive` colours the label red. Default `default`. */
  role?: 'default' | 'cancel' | 'destructive';
  /** Runs when the button is pressed, just before the alert closes. */
  onSelect?: () => void;
  disabled?: boolean;
}

export interface GlassAlertProps {
  /** Whether the alert is shown. */
  open: boolean;
  /** Called when a button is pressed, Escape is pressed or the backdrop is tapped. */
  onClose?: () => void;
  /** The question or statement, in one short line. */
  title: React.ReactNode;
  /** Supporting text under the title. */
  message?: React.ReactNode;
  /**
   * The buttons. Two short ones sit side by side; longer labels, or three and
   * more, stack. Default: a single "OK".
   */
  actions?: GlassAlertAction[];
  /** Extra content between the message and the buttons, such as a `GlassInput`. */
  children?: React.ReactNode;
  /** Refraction strength from 1 (subtle) to 10 (heavy). Default 5. */
  intensity?: number;
  /** CSS colour washed over the glass. */
  tint?: string;
  /** Optional portal host for an alert contained within an app preview. */
  container?: HTMLElement | null;
}

/** A pull this long (px) isn't a tap, even if it ends on the button it began on. */
const PULLED = 10;
/** The alert's own content keeps its touches, and a long alert scrolls instead. */
const keepsTouch = (target: Element) => !!target.closest('.lg-alert__extra, .lg-alert__card[data-scrolls]');

const isOutside = (event: React.SyntheticEvent) => !(event.target as Element).closest('.lg-alert__card');

const OK: GlassAlertAction[] = [{ label: 'OK' }];
/** Matches the closing animations in GlassAlert.css. */
const CLOSE_MS = 180;

// React 17 has no useId. The alert only ever renders in the browser, so a
// counter is enough.
let alerts = 0;

/**
 * iOS 26 alert: a small question or message in the middle of the screen. Built
 * on a native modal dialog, so the page behind it is inert while it is open.
 * It gives a little when pulled and springs back.
 */
export const GlassAlert: React.FC<GlassAlertProps> = ({
  open,
  onClose,
  title,
  message,
  actions = OK,
  children,
  intensity = 5,
  tint,
  container,
}) => {
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const downAt = useRef({ x: 0, y: 0, outside: false });
  usePress(cardRef, { grow: 0.006, lean: 9, stretch: 0.025, ignore: keepsTouch, disabled: !mounted });
  const [id] = useState(() => `lg-alert-${++alerts}`);

  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const dialog = dialogRef.current!;
    const before = document.activeElement as HTMLElement | null;
    if (!dialog.open) {
      if (container) dialog.show();
      else dialog.showModal();
    }
    // iOS Safari clips fixed layers at its see-through bars, leaving them
    // bright. A layer placed on the page at the current scroll runs under them.
    const pin = () => {
      dialog.style.position = 'absolute';
      dialog.style.top = `${window.scrollY}px`;
      dialog.style.height = `${window.innerHeight}px`;
    };
    const pinned = !container && CSS.supports('-webkit-touch-callout', 'none');
    if (pinned) {
      pin();
      window.addEventListener('scroll', pin);
      window.addEventListener('resize', pin);
    }
    const content = cardRef.current!.querySelector('.lg-alert__content')!;
    cardRef.current!.toggleAttribute('data-scrolls', content.scrollHeight > content.clientHeight + 1);
    // Browsers focus the first button, which would make it look chosen.
    dialog.focus({ preventScroll: true });
    // The glass bakes first, so its rim is there from the first frame.
    let stale = false;
    whenBaked().then(() => !stale && setShown(true));
    // Keeps the page still behind it. Locking the body's overflow instead
    // makes iOS 26 Safari jump the page.
    const wheel = (event: WheelEvent) => {
      if (!keepsTouch(event.target as Element)) event.preventDefault();
    };
    dialog.addEventListener('wheel', wheel, { passive: false });
    return () => {
      dialog.removeEventListener('wheel', wheel);
      window.removeEventListener('scroll', pin);
      window.removeEventListener('resize', pin);
      stale = true;
      setShown(false);
      const focused = document.activeElement;
      if (!focused || focused === document.body) before?.focus?.({ preventScroll: true });
    };
  }, [mounted, container]);

  if (!mounted) return null;

  return createPortal(
    <dialog
      ref={dialogRef}
      tabIndex={-1}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={`${id}-title`}
      aria-describedby={message != null ? `${id}-message` : undefined}
      className={container ? 'lg-alert lg-alert--contained' : 'lg-alert'}
      data-liquid-glass=""
      data-shown={shown ? '' : undefined}
      data-closing={open ? undefined : ''}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        // Only the alert closes, not a sheet it was opened from.
        event.preventDefault();
        event.stopPropagation();
        if (open) onClose?.();
      }}
      // The Android back gesture arrives as a cancel.
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        if (open) onClose?.();
      }}
      onClick={(event) => {
        if (open && isOutside(event) && downAt.current.outside) onClose?.();
      }}
      // A pull that ends outside the card reports a click outside too, so
      // it only counts as tapping outside if it began there.
      onPointerDown={(event) => {
        downAt.current = { x: event.clientX, y: event.clientY, outside: isOutside(event) };
      }}
      onClickCapture={(event) => {
        // Keyboard and assistive clicks have no travel (detail 0).
        if (!event.detail) return;
        const { x, y } = downAt.current;
        if (Math.hypot(event.clientX - x, event.clientY - y) > PULLED) event.stopPropagation();
      }}
    >
      <div className="lg-alert__scrim" aria-hidden="true" />
      <div className="lg-alert__box">
        <GlassCard ref={cardRef} className="lg-alert__card" padding="0" radius="34px" intensity={intensity} tint={tint}>
          <div className="lg-alert__content">
            <div id={`${id}-title`} className="lg-alert__title">{title}</div>
            {message != null && <div id={`${id}-message`} className="lg-alert__message">{message}</div>}
            {children != null && <div className="lg-alert__extra">{children}</div>}
            <div className="lg-alert__actions" data-stacked={actions.length > 2 ? '' : undefined}>
              {actions.map((action, index) => (
                <button
                  key={index}
                  type="button"
                  className="lg-alert__action"
                  data-role={action.role ?? 'default'}
                  disabled={action.disabled}
                  onPointerDown={() => haptic()}
                  onClick={() => {
                    if (!open) return;
                    action.onSelect?.();
                    onClose?.();
                  }}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>
    </dialog>,
    container ?? document.body,
  );
};

GlassAlert.displayName = 'GlassAlert';
