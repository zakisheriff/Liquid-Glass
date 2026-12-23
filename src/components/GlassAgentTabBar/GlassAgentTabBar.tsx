import React, { useRef, useState } from 'react';
import { usePress } from '../../engine/press';
import { useRefraction } from '../../engine/refraction';
import { LensTrack } from '../internal/LensTrack';
import { Symbol } from '../internal/Symbol';
import { micSymbol, plusSymbol, sendSymbol } from './symbols';
import './GlassAgentTabBar.css';

export interface GlassAgentTabBarItem {
  /** The tab's accessible name. The bar itself shows icons only. */
  label: string;
  icon: React.ReactNode;
  /** The selected look of `icon`, e.g. its filled version. The lens fills in
   *  whatever part of an icon it covers. */
  activeIcon?: React.ReactNode;
  /** The field's placeholder on this tab. Default "Ask anything". */
  placeholder?: string;
  /** Replaces the field's plus on this tab, e.g. with a magnifier. */
  leading?: React.ReactNode;
  /** Shows one solid button in place of the field on this tab. */
  action?: { label: React.ReactNode; onClick?: () => void };
}

export interface GlassAgentTabBarProps {
  items: GlassAgentTabBarItem[];
  /** Zero-based index of the selected tab. Default 0. */
  activeIndex?: number;
  /** Called when a tab is tapped, or when the lens is dragged onto one. */
  onChange?: (index: number) => void;
  /** The field's text. Leave it out to let the bar keep its own. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** Called with the trimmed text on Return or the send button. The bar
   *  clears its own text afterwards; a controlled `value` is yours to clear. */
  onSubmit?: (value: string, index: number) => void;
  /** The button at the start of the field. Without it the glyph is plain and
   *  tapping it focuses the field. */
  onLeadingClick?: (index: number) => void;
  /** Shows a microphone at the end of the field. */
  onMicClick?: (index: number) => void;
  /** Blur the page into the bar, as content scrolls beneath it. Default true. */
  fade?: boolean;
  /** Refraction strength from 1 (subtle) to 10 (heavy). Default 5. */
  intensity?: number;
  className?: string;
  style?: React.CSSProperties;
  'aria-label'?: string;
}

const Plus = <Symbol source={plusSymbol} size={24} />;

function ActionButton({ label, onClick }: { label: React.ReactNode; onClick?: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  usePress(ref, { grow: 0.03, lean: 3, stretch: 0.03 });
  return (
    <button ref={ref} type="button" className="lg-agent__action" onClick={onClick}>
      {label}
    </button>
  );
}

interface FieldProps extends Pick<GlassAgentTabBarProps, 'onLeadingClick' | 'onMicClick' | 'onSubmit'> {
  index: number;
  item?: GlassAgentTabBarItem;
  text: string;
  setText: (text: string) => void;
  strength: number;
}

function Field({ index, item, text, setText, strength, onLeadingClick, onMicClick, onSubmit }: FieldProps) {
  const field = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useRefraction(field, { kind: 'surface', strength });
  usePress(field, { grow: 0.03, lean: 3, stretch: 0.03 });
  const placeholder = item?.placeholder ?? 'Ask anything';
  const leading = item?.leading ?? Plus;

  return (
    <form
      ref={field}
      className="lg-glass lg-agent__field"
      data-filled={text ? '' : undefined}
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim()) onSubmit?.(text.trim(), index);
      }}
      onClick={(event) => {
        if (!(event.target as HTMLElement).closest('button')) input.current?.focus();
      }}
    >
      {onLeadingClick ? (
        <button type="button" className="lg-agent__glyph" aria-label="Add" onClick={() => onLeadingClick(index)}>
          {leading}
        </button>
      ) : (
        <span className="lg-agent__glyph" aria-hidden="true">
          {leading}
        </span>
      )}
      <span className="lg-agent__entry">
        <input
          ref={input}
          value={text}
          aria-label={placeholder}
          autoComplete="off"
          enterKeyHint="send"
          onChange={(event) => setText(event.target.value)}
        />
        {/* Its own element: a native placeholder can't cross-fade or centre
            while the caret waits at the start. */}
        <span key={placeholder} className="lg-agent__placeholder" aria-hidden="true">
          {placeholder}
        </span>
      </span>
      {text.trim() ? (
        <button type="submit" className="lg-agent__glyph lg-agent__send" aria-label="Send">
          <Symbol source={sendSymbol} size={18} />
        </button>
      ) : onMicClick ? (
        <button type="button" className="lg-agent__glyph" aria-label="Dictate" onClick={() => onMicClick(index)}>
          <Symbol source={micSymbol} size={24} />
        </button>
      ) : (
        <span className="lg-agent__glyph" aria-hidden="true" />
      )}
    </form>
  );
}

/**
 * The bottom bar of an AI app: a glass prompt field over a row of tabs. The
 * tabs sit straight on the page with no bar behind them; press one and its
 * pill lifts into a lens you can drag across the row. The field follows the
 * tab, changing its placeholder and icon, or becoming a single button.
 */
export const GlassAgentTabBar: React.FC<GlassAgentTabBarProps> = ({
  items,
  activeIndex = 0,
  onChange,
  value,
  onValueChange,
  onSubmit,
  onLeadingClick,
  onMicClick,
  fade = true,
  intensity = 5,
  className,
  style,
  'aria-label': ariaLabel = 'Tabs',
}) => {
  const [inner, setInner] = useState('');
  const item = items[activeIndex];
  const setText = (text: string) => {
    if (value === undefined) setInner(text);
    onValueChange?.(text);
  };

  return (
    <div className={['lg-agent', className].filter(Boolean).join(' ')} data-liquid-glass="" style={style}>
      {fade && (
        <span className="lg-agent__fade" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
      {item?.action ? (
        <ActionButton {...item.action} />
      ) : (
        <Field
          index={activeIndex}
          item={item}
          text={value ?? inner}
          setText={setText}
          strength={Math.max(1, Math.min(10, intensity)) / 5}
          onLeadingClick={onLeadingClick}
          onMicClick={onMicClick}
          onSubmit={(text, index) => {
            onSubmit?.(text, index);
            if (value === undefined) setText('');
          }}
        />
      )}
      <LensTrack
        variant="agent"
        aria-label={ariaLabel}
        intensity={intensity}
        index={activeIndex}
        onChange={onChange}
        labels={items.map((entry) => entry.label)}
        items={items.map((entry, i) => (
          <span key={i} className="lg-nav__icons">
            {entry.activeIcon != null ? (
              <>
                <span className="lg-nav__icon lg-nav__icon--idle">{entry.icon}</span>
                <span className="lg-nav__icon lg-nav__icon--active">{entry.activeIcon}</span>
              </>
            ) : (
              <span className="lg-nav__icon">{entry.icon}</span>
            )}
          </span>
        ))}
      />
    </div>
  );
};

GlassAgentTabBar.displayName = 'GlassAgentTabBar';
