import React, { useRef } from 'react';
import { useRefraction } from '../../engine/refraction';
import { Wheel } from '../internal/Wheel';
import './GlassTimePicker.css';

export interface GlassTimePickerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** 24-hour time as `HH:MM`, like a native time input. */
  value: string;
  onChange: (value: string) => void;
  /** 12-hour drums with AM and PM. Default true. */
  hour12?: boolean;
  /** Minutes between two rows. Default 1. */
  minuteStep?: number;
}

const two = (n: number) => String(n).padStart(2, '0');

/** iOS time picker: hour, minute and AM/PM drums you spin with a flick. */
export const GlassTimePicker: React.FC<GlassTimePickerProps> = ({ value, onChange, hour12 = true, minuteStep = 1, className, ...rest }) => {
  const ref = useRef<HTMLDivElement>(null);
  useRefraction(ref, { kind: 'surface', dome: true, bezel: 28, thickness: 50 });
  const [h, m] = value.split(':');
  const hour = (Number(h) || 0) % 24;
  const minute = (Number(m) || 0) % 60;
  const step = Math.max(1, Math.min(30, Math.round(minuteStep)));
  const hours = Array.from({ length: hour12 ? 12 : 24 }, (_, i) => (hour12 ? String(i || 12) : two(i)));
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => two(i * step));
  const pm = hour >= 12;
  const send = (nextHour: number, nextMinute: number) => onChange(`${two(nextHour)}:${two(nextMinute)}`);
  return (
    <div
      ref={ref}
      role="group"
      aria-label="Time"
      className={['lg-glass', 'lg-time-picker', className].filter(Boolean).join(' ')}
      data-liquid-glass=""
      {...rest}
    >
      <div className="lg-wheels">
        <Wheel aria-label="Hour" items={hours} loop align="end" index={hour12 ? hour % 12 : hour} onChange={(i) => send(hour12 ? i + (pm ? 12 : 0) : i, minute)} />
        <Wheel aria-label="Minute" items={minutes} loop align={hour12 ? 'center' : 'start'} index={Math.min(minutes.length - 1, Math.round(minute / step))} onChange={(i) => send(hour, i * step)} />
        {hour12 && <Wheel aria-label="AM or PM" items={['AM', 'PM']} align="start" index={pm ? 1 : 0} onChange={(i) => send((hour % 12) + i * 12, minute)} />}
      </div>
    </div>
  );
};

GlassTimePicker.displayName = 'GlassTimePicker';
