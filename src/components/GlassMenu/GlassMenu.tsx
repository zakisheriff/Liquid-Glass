import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import GlassSurface, { GlassGroup } from '../../engine/glass/GlassSurface';
import { haptic } from '../../engine/haptics';
import { createMelt, type Melt, type MeltSizes } from '../../engine/melt';
import { createSpring, springFrom } from '../../engine/spring';
import './GlassMenu.css';

export interface GlassMenuItem {
  label: React.ReactNode;
  /** Leading icon. */
  icon?: React.ReactNode;
  /**
   * Shows a trailing checkmark. Set it (true or false) on every item of a
   * pick-one menu: those items become `menuitemradio` with `aria-checked`,
   * so screen readers announce which one is selected.
   */
  checked?: boolean;
  /** Red label for irreversible actions. */
  destructive?: boolean;
  /** A line above this item, to start a new group. */
  separator?: boolean;
  /** Sits in the row of icons across the top, its label underneath. */
  compact?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface GlassMenuProps {
  /** Icon for the trigger button (e.g. an ellipsis). */
  icon?: React.ReactNode;
  /** Text for the trigger button, instead of (or beside) an icon. */
  label?: React.ReactNode;
  items: GlassMenuItem[];
  /** Accessible name for the trigger. */
  'aria-label': string;
  /** Which edge of the trigger the menu grows from, or its middle. Default 'end' (right). */
  align?: 'start' | 'center' | 'end';
  /** Trigger size, as for GlassButton. Default 'md'. */
  size?: 'sm' | 'md' | 'lg';
  /** Menu width in px. Default 250. */
  width?: number;
  /** Trailing checkmark icon. */
  check?: React.ReactNode;
  /** Side the checkmark sits on. `start` lines every label up after it. Default 'end'. */
  checkSide?: 'start' | 'end';
  className?: string;
}

const Tick = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const HEIGHTS = { sm: 36, md: 44, lg: 52 };
/** Held this long, the button opens; let go sooner and it opens all the same. */
const HOLD = 110;
/** A finger that moves further than this is sliding along the rows. */
const SLOP = 10;
const GLIDE = springFrom(0.22, 0.9);

/**
 * How far the line of text an element sits on is above its bottom edge. The
 * button leaves the flow as it pours, and what is below must not move for it.
 */
const baselineOf = (node: HTMLElement) => {
  const parent = node.parentElement;
  if (!parent || /flex|grid/.test(getComputedStyle(parent).display)) return 0;
  const probe = document.createElement('span');
  probe.style.cssText = 'display:inline-block;width:0;height:0';
  node.after(probe);
  const above = node.getBoundingClientRect().bottom - probe.getBoundingClientRect().bottom;
  probe.remove();
  return above;
};

/** Listens to a number without rendering whatever is around it. */
type Tell = React.MutableRefObject<(value: number) => void>;

type Room = { x: number; y: number; w: number; h: number };

const Melted = ({ tell, children, ...rest }: { tell: Tell; children: React.ReactNode; className?: string; room: Room | null }) => {
  const [merge, setMerge] = useState(0);
  tell.current = setMerge;
  return <GlassGroup {...rest} merge={merge}>{children}</GlassGroup>;
};

const Rounded = ({ tell, start, children, bare }: { tell: Tell; start: number; children: React.ReactNode; bare: boolean }) => {
  const [corner, setCorner] = useState(start);
  tell.current = setCorner;
  return (
    <GlassSurface width="100%" height="100%" borderRadius={corner} adaptive={false} intro={false} bare={bare}>
      <div className="lg-menu__clip" style={{ borderRadius: corner }}>{children}</div>
    </GlassSurface>
  );
};

/**
 * iOS 26 pull-down menu. The button shrinks to a drop that pours into the
 * menu, and on close the menu gathers back into it. Press and slide straight
 * to an item, or tap to open and tap to pick.
 */
export const GlassMenu: React.FC<GlassMenuProps> = ({
  icon,
  label,
  items,
  'aria-label': ariaLabel,
  align: wanted = 'end',
  size = 'md',
  width = 250,
  check,
  checkSide = 'end',
  className,
}) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  // Still pouring, or open: the button is out of the page's flow.
  const [mounted, setMounted] = useState(false);
  const [covered, setCovered] = useState(false);
  const [spent, setSpent] = useState(false);
  const [active, setActive] = useState(-1);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const faceRef = useRef<HTMLSpanElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLSpanElement>(null);
  const melt = useRef<Melt | null>(null);
  const sizes = useRef<MeltSizes | null>(null);
  const baseline = useRef(0);
  const [room, setRoom] = useState<Room | null>(null);
  const blend: Tell = useRef(() => {});
  const corner: Tell = useRef(() => {});
  const press = useRef<{ id: number; x: number; y: number; moved: boolean; row: boolean } | null>(null);
  const timers = useRef<{ open?: ReturnType<typeof setTimeout>; light?: ReturnType<typeof setTimeout> }>({});
  const tall = HEIGHTS[size];

  const show = (keyed = false) => {
    if (open) return;
    haptic();
    if (!mounted) {
      const box = triggerRef.current!.getBoundingClientRect();
      const wide = triggerRef.current!.offsetWidth;
      baseline.current = baselineOf(anchorRef.current!);
      // Grows from the other edge when this one would run off the screen.
      const right = box.left + width <= window.innerWidth - 8;
      const left = box.right - width >= 8;
      const middle = (box.left + box.right) / 2;
      const centred = middle - width / 2 >= 8 && middle + width / 2 <= window.innerWidth - 8;
      const side = wanted === 'center' && centred ? 'center' : wanted === 'start' ? (right || !left ? 'start' : 'end') : left || !right ? 'end' : 'start';
      const menu = Math.max(wide, Math.min(width, window.innerWidth - 24));
      sizes.current = { wide, tall, menu, deep: 0, left: side === 'start' ? 0 : side === 'end' ? wide - menu : (wide - menu) / 2 };
    }
    setMounted(true);
    setOpen(true);
    setActive(keyed ? Math.max(0, items.findIndex((item) => !item.disabled)) : -1);
  };

  const hide = (keyed = false) => {
    press.current = null;
    setActive(-1);
    setOpen(false);
    if (keyed) triggerRef.current?.focus({ preventScroll: true });
  };

  const choose = (index: number) => {
    const item = items[index];
    if (!item || item.disabled) return;
    haptic();
    item.onSelect?.();
    hide(true);
  };

  useLayoutEffect(() => {
    if (!mounted) return;
    const list = listRef.current!;
    const size = (sizes.current = { ...sizes.current!, deep: Math.max(tall, list.offsetHeight) });
    const anchor = anchorRef.current!;
    anchor.style.width = `${size.wide}px`;
    anchor.style.height = `${size.tall}px`;
    anchor.style.verticalAlign = `${-baseline.current}px`;
    setRoom({ x: size.left, y: 0, w: size.menu, h: size.deep });
    const made = createMelt({
      button: dropRef.current!,
      face: faceRef.current!,
      menu: surfaceRef.current!,
      list,
      onBlend: (px) => blend.current(px),
      onCorner: (px) => corner.current(px),
      onCovered: setCovered,
      onSpent: setSpent,
      onGone: () => setMounted(false),
    }, size);
    melt.current = made;
    made.paint();
    const watch = new ResizeObserver(() => {
      const deep = Math.max(tall, list.offsetHeight);
      if (deep !== sizes.current!.deep) made.resize((sizes.current = { ...sizes.current!, deep }));
    });
    watch.observe(list);
    const parts = [dropRef.current!, faceRef.current!];
    return () => {
      made.stop();
      watch.disconnect();
      melt.current = null;
      // Back in the flow, at its own size.
      for (const part of parts) part.removeAttribute('style');
      anchor.style.width = anchor.style.height = anchor.style.verticalAlign = '';
      setRoom(null);
      setCovered(false);
      setSpent(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  useLayoutEffect(() => {
    if (!melt.current) return;
    if (open) {
      melt.current.grow();
      listRef.current?.focus({ preventScroll: true });
    } else melt.current.shrink();
  }, [open, mounted]);

  // The light behind the row under the finger glides from one to the next.
  const glide = useRef<{ go(to: number[], instant: boolean): void; stop(): void } | null>(null);
  const lit = useRef(-1);
  useLayoutEffect(() => {
    if (!mounted) return;
    const at = [0, 0, 0, 0];
    const draw = () => {
      if (lightRef.current) Object.assign(lightRef.current.style, { transform: `translate(${at[0]}px, ${at[1]}px)`, width: `${at[2]}px`, height: `${at[3]}px` });
    };
    const springs = at.map((_, i) => createSpring(0, GLIDE, (value) => {
      at[i] = value;
      draw();
    }));
    glide.current = {
      go: (to, instant) => springs.forEach((spring, i) => spring.set(to[i], instant)),
      stop: () => springs.forEach((spring) => spring.stop()),
    };
    return () => {
      glide.current?.stop();
      glide.current = null;
      lit.current = -1;
    };
  }, [mounted]);
  useLayoutEffect(() => {
    const row = active < 0 ? null : listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`);
    if (row) {
      glide.current?.go([row.offsetLeft, row.offsetTop, row.offsetWidth, row.offsetHeight], lit.current < 0);
      if (lit.current !== active) haptic();
    }
    lit.current = active;
  }, [active, mounted]);

  const rowAt = useCallback((x: number, y: number) => {
    const row = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>('.lg-menu__item');
    return row && listRef.current?.contains(row) && row.getAttribute('aria-disabled') !== 'true' ? Number(row.dataset.index) : -1;
  }, []);

  const now = useRef({ open, show, hide, choose });
  now.current = { open, show, hide, choose };

  useEffect(() => {
    const pending = timers.current;
    const down = (event: PointerEvent) => {
      if (now.current.open && !anchorRef.current?.contains(event.target as Node)) now.current.hide();
    };
    const move = (event: PointerEvent) => {
      const held = press.current;
      if (!now.current.open) return;
      if (!held || held.id !== event.pointerId) {
        if (event.pointerType === 'mouse' && !held) setActive(rowAt(event.clientX, event.clientY));
        return;
      }
      if (Math.hypot(event.clientX - held.x, event.clientY - held.y) > SLOP) held.moved = true;
      if (held.moved) setActive(rowAt(event.clientX, event.clientY));
    };
    const up = (event: PointerEvent) => {
      const held = press.current;
      if (held?.id !== event.pointerId) return;
      press.current = null;
      clearTimeout(pending.light);
      if (!now.current.open || !(held.row || held.moved)) return;
      const next = rowAt(event.clientX, event.clientY);
      if (next >= 0) now.current.choose(next);
      else setActive(-1);
    };
    const cancel = (event: PointerEvent) => {
      if (press.current?.id !== event.pointerId) return;
      press.current = null;
      clearTimeout(pending.open);
      clearTimeout(pending.light);
      setActive(-1);
    };
    document.addEventListener('pointerdown', down, true);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      clearTimeout(pending.open);
      clearTimeout(pending.light);
    };
  }, [rowAt]);

  const grab = (event: React.PointerEvent, row: boolean) => {
    press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, row };
  };

  const onTrigger = (event: React.PointerEvent) => {
    if (event.button || open) return;
    grab(event, false);
    clearTimeout(timers.current.open);
    timers.current.open = setTimeout(() => now.current.show(), HOLD);
  };

  const onRow = (event: React.PointerEvent) => {
    if (event.button || !open) return;
    grab(event, true);
    const row = rowAt(event.clientX, event.clientY);
    clearTimeout(timers.current.light);
    timers.current.light = setTimeout(() => press.current?.row && !press.current.moved && setActive(row), 120);
  };

  const onTriggerKey = (event: React.KeyboardEvent) => {
    if (!['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    if (!event.repeat) show(true);
  };

  const onListKey = (event: React.KeyboardEvent) => {
    const { key } = event;
    if (key === 'Tab') return hide();
    const able = items.map((item, i) => (item.disabled ? -1 : i)).filter((i) => i >= 0);
    const step = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[key];
    const picked = items.findIndex((item) => item.checked);
    if (step) {
      const from = able.indexOf(active);
      setActive(from < 0 ? (picked >= 0 ? picked : step > 0 ? able[0] : able[able.length - 1]) : able[Math.min(able.length - 1, Math.max(0, from + step))]);
    } else if (key === 'Home') setActive(able[0]);
    else if (key === 'End') setActive(able[able.length - 1]);
    else if (key === 'Enter' || key === ' ') choose(active);
    else if (key === 'Escape') hide(true);
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  const compact = items.some((item) => item.compact);
  const tick = (item: GlassMenuItem) => (
    <span className="lg-menu__check" data-side={checkSide}>{item.checked && (check ?? <Tick />)}</span>
  );
  const row = (item: GlassMenuItem, index: number) => (
    <React.Fragment key={index}>
      {item.separator && !item.compact && <div className="lg-menu__separator" role="separator" />}
      <div
        id={`${id}-${index}`}
        // A pickable item (one with `checked` set) reports its state.
        role={item.checked === undefined ? 'menuitem' : 'menuitemradio'}
        aria-checked={item.checked === undefined ? undefined : item.checked}
        aria-disabled={item.disabled || undefined}
        className="lg-menu__item"
        data-compact={item.compact ? '' : undefined}
        data-destructive={item.destructive ? '' : undefined}
        data-index={index}
        // Pointers pick as they let go; this is for assistive technology.
        onClick={(event) => {
          if (event.detail === 0) choose(index);
        }}
      >
        {checkSide === 'start' && item.checked !== undefined && tick(item)}
        {item.icon != null && <span className="lg-menu__icon">{item.icon}</span>}
        <span className="lg-menu__label">{item.label}</span>
        {checkSide === 'end' && item.checked && tick(item)}
      </div>
    </React.Fragment>
  );
  const iconOnly = icon != null && (label == null || label === false);

  return (
    <span ref={anchorRef} className={['lg-menu-anchor', className].filter(Boolean).join(' ')} data-pouring={mounted ? '' : undefined}>
      <Melted tell={blend} room={room} className="lg-menu-group">
        <div ref={dropRef} className="lg-menu-drop">
          <GlassSurface width="100%" height="100%" borderRadius={tall / 2} adaptive={false} intro={false} bare={covered}>
            <button
              ref={triggerRef}
              type="button"
              className={`lg-button lg-button--${size} lg-menu-trigger`}
              data-icon-only={iconOnly ? '' : undefined}
              aria-label={ariaLabel}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-controls={open ? id : undefined}
              tabIndex={open ? -1 : 0}
              onPointerDown={onTrigger}
              onKeyDown={onTriggerKey}
              onClick={(event) => {
                if (event.detail === 0) show(true);
              }}
            >
              <span ref={faceRef} className="lg-menu-face">
                {icon != null && <span className="lg-button__icon">{icon}</span>}
                {!iconOnly && label != null && <span className="lg-button__label">{label}</span>}
              </span>
            </button>
          </GlassSurface>
        </div>
        {mounted && (
          <div ref={surfaceRef} className="lg-menu-surface" style={{ pointerEvents: open ? undefined : 'none' }}>
            <Rounded tell={corner} start={tall / 2} bare={spent}>
              <div
                ref={listRef}
                id={id}
                className="lg-menu__content"
                role="menu"
                aria-label={ariaLabel}
                aria-activedescendant={active < 0 ? undefined : `${id}-${active}`}
                tabIndex={-1}
                style={{ width: sizes.current?.menu }}
                onPointerDown={onRow}
                onKeyDown={onListKey}
              >
                <span ref={lightRef} className="lg-menu__light" data-on={active >= 0 ? '' : undefined} aria-hidden="true" />
                {compact && <div className="lg-menu__row" role="none">{items.map((item, index) => item.compact && row(item, index))}</div>}
                {compact && items.some((item) => !item.compact) && <div className="lg-menu__separator" role="separator" />}
                {items.map((item, index) => !item.compact && row(item, index))}
              </div>
            </Rounded>
          </div>
        )}
      </Melted>
    </span>
  );
};

GlassMenu.displayName = 'GlassMenu';
