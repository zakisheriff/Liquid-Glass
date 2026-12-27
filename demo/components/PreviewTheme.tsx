'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { GlassSwitch } from '@zakisheriff/liquid-glass';
import { flipTheme, useTheme } from './theme';
import { Moon, Sun } from './icons';

export type PreviewMode = 'light' | 'dark';
export const PreviewThemeContext = createContext<PreviewMode | null>(null);
export const PreviewThemeControlsContext = createContext<{ mode: PreviewMode; onChange: (mode: PreviewMode, scope?: Element) => void } | null>(null);

export function PhonePreviewThemeToggle() {
  const controls = useContext(PreviewThemeControlsContext);
  return controls ? <PreviewThemeToggle label="Phone mockup" {...controls} /> : null;
}

export function usePreviewMode() {
  const { theme } = useTheme();
  const [override, setOverride] = useState<PreviewMode | null>(null);
  const setMode = useCallback((next: PreviewMode, scope?: Element) => flipTheme(() => setOverride(next), scope), []);
  return [override ?? theme, setMode] as const;
}

export function usePreviewTheme() {
  const inherited = useContext(PreviewThemeContext);
  const { theme } = useTheme();
  return inherited ?? theme;
}

export function PreviewThemeToggle({ label, mode, onChange }: {
  label: string;
  mode: PreviewMode;
  /** `scope` is the preview that changes. */
  onChange: (mode: PreviewMode, scope?: Element) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [dark, setDark] = useState(mode === 'dark');
  useEffect(() => setDark(mode === 'dark'), [mode]);
  const handleChange = (next: boolean) => {
    setDark(next);
    onChange(next ? 'dark' : 'light', ref.current?.closest('.tile, .docs__preview, .lens-demo') ?? undefined);
  };
  return (
    <div ref={ref} className="preview-theme-toggle">
      <Sun size={15} />
      <GlassSwitch checked={dark} onChange={handleChange} aria-label={`${label} dark mode`} />
      <Moon size={15} />
    </div>
  );
}
