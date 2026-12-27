import React from 'react';
import { GlassMenu } from '../GlassMenu';
import { ChevronUpDown } from '../internal/icons';
import './GlassSelect.css';

export interface GlassSelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface GlassSelectProps {
  options: Array<string | GlassSelectOption>;
  value: string;
  onChange: (value: string) => void;
  /** Accessible name. */
  'aria-label': string;
  /** Shown while no option matches `value`. Default 'Select'. */
  placeholder?: string;
  /** Which edge the list grows from. Default 'start' (left). */
  align?: 'start' | 'end';
  size?: 'sm' | 'md' | 'lg';
  /** Width of the open list in px. Default 230. */
  width?: number;
  className?: string;
}

/** iOS 26 pop-up button: shows the current choice and opens into the list it came from. */
export const GlassSelect: React.FC<GlassSelectProps> = ({
  options, value, onChange, placeholder = 'Select', align = 'start', size = 'md', width = 230, className, 'aria-label': label,
}) => {
  const all = options.map((option) => (typeof option === 'string' ? { value: option, label: option } : option)) as GlassSelectOption[];
  const current = all.find((option) => option.value === value);
  return (
    <GlassMenu
      className={['lg-select', className].filter(Boolean).join(' ')}
      aria-label={`${label}, ${current?.label ?? placeholder}`}
      label={<>
        {/* As wide as its longest choice, so picking one never moves it. */}
        <span className="lg-select__value" data-widest={[placeholder, ...all.map((option) => option.label)].reduce((a, b) => (b.length > a.length ? b : a))}>{current?.label ?? placeholder}</span>
        <ChevronUpDown size={18} /></>}
      checkSide="start"
      align={align}
      size={size}
      width={width}
      items={all.map((option) => ({
        label: option.label,
        icon: option.icon,
        disabled: option.disabled,
        checked: option.value === value,
        onSelect: () => onChange(option.value),
      }))}
    />
  );
};

GlassSelect.displayName = 'GlassSelect';
