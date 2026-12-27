'use client';

import { useEffect, useRef, useState } from 'react';
import { GlassButton } from '@zakisheriff/liquid-glass';
import { highlight } from './highlight';
import { Check, Copy } from './icons';

const INSTALL = 'npm i @zakisheriff/liquid-glass';

const Brackets = () => (
  <svg width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d="M6 5.5 1.8 10 6 14.5M14 5.5l4.2 4.5-4.2 4.5M11.6 3.5l-3.2 13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <GlassButton
      size="sm"
      icon={copied ? <Check size={15} /> : <Copy size={15} />}
      aria-label={copied ? 'Copied' : `Copy ${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setCopied(false), 1600);
        } catch {
          /* clipboard blocked */
        }
      }}
    />
  );
}

/** Opens a preview's code. Sits in the preview's top left corner. */
export function SeeCode({ title, onClick }: { title: string; onClick: () => void }) {
  return (
    <GlassButton className="see-code" size="sm" icon={<Brackets />} aria-label={`See code for ${title}`} onClick={onClick}>
      See Code
    </GlassButton>
  );
}

const FADE = 220;

/** How to install and use a component, laid over its preview. The code follows
 *  the options picked above it. */
export function CodePanel({ open, title, code, onClose }: { open: boolean; title: string; code: string; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  // Stays a moment after closing, to fade back into the preview.
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  useEffect(() => {
    if (open) {
      panel.current?.focus({ preventScroll: true });
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), FADE);
    return () => window.clearTimeout(timer);
  }, [open]);
  if (!mounted) return null;
  return (
    <div
      ref={panel}
      className="code-panel"
      data-closing={open ? undefined : ''}
      inert={!open}
      role="region"
      aria-label={`${title} code`}
      tabIndex={-1}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <div className="code-panel__bar">
        <GlassButton size="sm" onClick={onClose}>Preview</GlassButton>
      </div>
      <div className="code-panel__scroll" tabIndex={0} role="group" aria-label={`${title} install and usage`}>
        <section className="code-panel__block">
          <header><h3>Install</h3><CopyButton text={INSTALL} label="install command" /></header>
          <pre><code>{INSTALL}</code></pre>
        </section>
        <section className="code-panel__block">
          <header><h3>Usage</h3><CopyButton text={code} label={`${title} code`} /></header>
          <div className="code-panel__code">
            <pre className="code-panel__lines" aria-hidden="true">{code.split('\n').map((_, i) => i + 1).join('\n')}</pre>
            <pre><code>{highlight(code)}</code></pre>
          </div>
        </section>
      </div>
    </div>
  );
}
