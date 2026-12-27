import React from 'react';
import './GlassSpinner.css';

export interface GlassSpinnerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Diameter preset: 16, 20, or 32 px. Default 'md'. */
  size?: 'sm' | 'md' | 'lg';
}

const SPOKES = [0, 1, 2, 3, 4, 5, 6, 7];

/** macOS-style spinning progress indicator whose spokes light up in turn. */
export const GlassSpinner: React.FC<GlassSpinnerProps> = ({
  size = 'md',
  className,
  'aria-label': ariaLabel = 'Loading',
  ...rest
}) => (
  <span
    role="progressbar"
    aria-label={ariaLabel}
    data-size={size === 'md' ? undefined : size}
    className={['lg-spinner', className].filter(Boolean).join(' ')}
    {...rest}
  >
    {SPOKES.map((i) => (
      <span key={i} aria-hidden="true" />
    ))}
  </span>
);
