import React, { useEffect, useRef, useState } from 'react';
import { GlassButton } from '../GlassButton';
import { Popover } from '../internal/Popover';
import { Wheel } from '../internal/Wheel';
import { ChevronLeft, ChevronRight } from '../internal/icons';
import { haptic } from '../../engine/haptics';
import './GlassDatePicker.css';

export interface GlassDatePickerProps {
  value: Date;
  onChange: (value: Date) => void;
  /** Earliest and latest day that can be picked. */
  min?: Date;
  max?: Date;
  /** Language for month and day names, e.g. `en-GB`. Default `en-US`. */
  locale?: string;
  /** First column: 0 is Sunday, 1 is Monday. Default 0. */
  weekStart?: 0 | 1;
  /** Preferred side of the button. Flips when there's no room. Default 'bottom'. */
  side?: 'top' | 'bottom';
  size?: 'sm' | 'md' | 'lg';
  /** Accessible name. Default 'Date'. */
  'aria-label'?: string;
  className?: string;
}

const day = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const same = (a: Date, b: Date) => day(a).getTime() === day(b).getTime();
const lastOf = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

/** iOS compact date picker: a pill with the date that opens into a month. */
export const GlassDatePicker: React.FC<GlassDatePickerProps> = ({
  value, onChange, min, max, locale = 'en-US', weekStart = 0, side = 'bottom', size = 'md', className, 'aria-label': label = 'Date',
}) => {
  const anchor = useRef<HTMLButtonElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [wheels, setWheels] = useState(false);
  /** The day the keyboard is on; its month is the one shown. */
  const [at, setAt] = useState(() => day(value));
  const steer = useRef(false);
  const year = at.getFullYear();
  const month = at.getMonth();

  useEffect(() => {
    if (!steer.current) return;
    steer.current = false;
    grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true });
  }, [at]);

  const name = (options: Intl.DateTimeFormatOptions, date: Date) => new Intl.DateTimeFormat(locale, options).format(date);
  const out = (date: Date) => (!!min && date < day(min)) || (!!max && date > day(max));
  const turn = (by: number) => {
    haptic();
    setAt(new Date(year, month + by, Math.min(at.getDate(), lastOf(year, month + by))));
  };
  const lead = (new Date(year, month, 1).getDay() - weekStart + 7) % 7;
  // 4 January 1970 was a Sunday.
  const week = Array.from({ length: 7 }, (_, i) => new Date(1970, 0, 4 + i + weekStart));
  const months = Array.from({ length: 12 }, (_, i) => name({ month: 'long' }, new Date(2024, i, 1)));
  const first = min?.getFullYear() ?? Math.min(value.getFullYear(), year) - 100;
  const years = Array.from({ length: (max?.getFullYear() ?? Math.max(value.getFullYear(), year) + 100) - first + 1 }, (_, i) => String(first + i));

  const pick = (date: Date) => {
    haptic();
    const next = new Date(value);
    next.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
    onChange(next);
    setAt(day(date));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
    const page = { PageUp: -1, PageDown: 1 }[event.key];
    if (!by && !page) return;
    event.preventDefault();
    steer.current = true;
    if (page) turn(page);
    else setAt(new Date(year, month, at.getDate() + by!));
  };

  return (
    <span className={['lg-date-picker', className].filter(Boolean).join(' ')}>
      <GlassButton
        ref={anchor}
        size={size}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}, ${name({ dateStyle: 'long' }, value)}`}
        onClick={() => {
          setAt(day(value));
          setWheels(false);
          setOpen((shown) => !shown);
        }}
      >
        <span className="lg-date-picker__value" data-open={open ? '' : undefined}>{name({ dateStyle: 'medium' }, value)}</span>
      </GlassButton>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={anchor} side={side} radius={34} aria-label={label} focus='[tabindex="0"][data-day]'>
        <div className="lg-calendar">
          <div className="lg-calendar__head">
            <button type="button" className="lg-calendar__title" aria-expanded={wheels} aria-label={`${name({ month: 'long', year: 'numeric' }, at)}, choose month and year`} onClick={() => setWheels((shown) => !shown)}>
              <span aria-live="polite">{name({ month: 'long', year: 'numeric' }, at)}</span>
              <span className="lg-calendar__chevron" aria-hidden="true"><ChevronRight size={16} /></span>
            </button>
            {!wheels && (
              <>
                <button type="button" className="lg-calendar__turn" aria-label="Previous month" onClick={() => turn(-1)}><ChevronLeft size={22} /></button>
                <button type="button" className="lg-calendar__turn" aria-label="Next month" onClick={() => turn(1)}><ChevronRight size={22} /></button>
              </>
            )}
          </div>
          {wheels ? (
            <div className="lg-calendar__wheels lg-wheels">
              <Wheel aria-label="Month" items={months} loop align="start" index={month} onChange={(i) => setAt(new Date(year, i, Math.min(at.getDate(), lastOf(year, i))))} />
              <Wheel aria-label="Year" items={years} align="end" index={year - first} onChange={(i) => setAt(new Date(first + i, month, Math.min(at.getDate(), lastOf(first + i, month))))} />
            </div>
          ) : (
            <>
              <div className="lg-calendar__week" aria-hidden="true">
                {week.map((date) => <span key={date.getTime()}>{name({ weekday: 'short' }, date)}</span>)}
              </div>
              <div ref={grid} className="lg-calendar__days" key={`${year}-${month}`} role="group" aria-label={name({ month: 'long', year: 'numeric' }, at)} onKeyDown={onKeyDown}>
                {Array.from({ length: lastOf(year, month) }, (_, i) => {
                  const date = new Date(year, month, i + 1);
                  return (
                    <button
                      key={i}
                      type="button"
                      data-day=""
                      style={i ? undefined : { gridColumnStart: lead + 1 }}
                      tabIndex={same(date, at) ? 0 : -1}
                      aria-pressed={same(date, value)}
                      aria-current={same(date, new Date()) ? 'date' : undefined}
                      aria-label={name({ dateStyle: 'full' }, date)}
                      disabled={out(date)}
                      onClick={() => pick(date)}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </Popover>
    </span>
  );
};

GlassDatePicker.displayName = 'GlassDatePicker';
