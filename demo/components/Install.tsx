'use client';

import { useState } from 'react';
import { GlassButton } from '@zakisheriff/liquid-glass';
import { CodeBlock } from './CodeBlock';
import { Check, Copy } from './icons';

const COMMAND = 'npm i @zakisheriff/liquid-glass';

const SNIPPET = `'use client';

import { useState } from 'react';
import { GlassButton, GlassCard, GlassSlider, GlassSwitch } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

// A quick-settings panel. Glass needs something behind it to bend,
// so it sits on a gradient; swap in any image.
export default function QuickSettings() {
  const [wifi, setWifi] = useState(true);
  const [volume, setVolume] = useState(60);

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: 'linear-gradient(135deg, #5b8cff, #c86dd7)' }}>
      <GlassCard padding="20px" radius="28px" style={{ display: 'grid', gap: 18, width: 320 }}>
        <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          Wi-Fi
          <GlassSwitch checked={wifi} onChange={setWifi} />
        </label>
        <GlassSlider value={volume} onChange={setVolume} aria-label="Volume" />
        <GlassButton variant="filled" onClick={() => console.log({ wifi, volume })}>
          Save
        </GlassButton>
      </GlassCard>
    </main>
  );
}`;

const PROMPT = `Add Apple-style Liquid Glass to this React / Next.js app using @zakisheriff/liquid-glass.

1. Install version 5 or later: npm i @zakisheriff/liquid-glass@latest
2. Import the stylesheet once at the app root: import '@zakisheriff/liquid-glass/styles.css'
3. Replace existing UI with the glass components where they fit:
   - Buttons → GlassButton (variant: glass | clear | tinted | tinted-filled | filled, plus destructive, tint, size, icon, href). Icon-only buttons need an aria-label
   - Toggles → GlassSwitch (checked, onChange(checked))
   - Bottom / tab navigation → GlassNav (items: { label, icon, activeIcon? }[], activeIndex, onChange(index))
   - Tab bar with search beside it → GlassTabDock (the same props as GlassNav, plus searchIcon, searchPlaceholder, onSearch(text))
   - AI / chat app bottom bar → GlassAgentTabBar (items: { label, icon, activeIcon }[], activeIndex, onChange, onSubmit)
   - Tabs / filters → GlassSegmented (options: string[], value: the selected index, onChange(index))
   - Range inputs → GlassSlider (value, onChange(number), min, max, step; showThumb={false} for Control Center blocks)
   - Search / text fields → GlassInput (value, onChange(event); type="search" and onClear for a search field)
   - Groups of icon buttons → GlassToolbar (items: { label, icon, active, disabled, onSelect }[], aria-label)
   - "More" menus → GlassMenu (icon, aria-label, items: { label, icon, checked, destructive, separator, compact, onSelect }[])
   - Select boxes → GlassSelect (options: string[] or { value, label }[], value, onChange(value), aria-label)
   - Menu above selected text → GlassEditMenu (open, onClose, items: { label, onSelect }[])
   - Date fields → GlassDatePicker (value: Date, onChange(date), min, max, aria-label)
   - Time fields → GlassTimePicker (value: 'HH:MM' in 24-hour time, onChange(value), hour12, minuteStep)
   - Panels → GlassCard (padding, radius, tint, variant: regular | clear | control, interactive) · Bottom sheets / modals → GlassSheet (open, onClose)
   - Confirmations / messages → GlassAlert (open, onClose, title, message, actions: { label, role, onSelect }[])
   - Choices about one action → GlassActionSheet (children: the button's text, message, actions: { label, role, onSelect }[]). It draws its own button and opens from it
   - Loading → GlassSpinner (size, aria-label)
4. Glass needs something behind it to bend: place bars and controls over images, gradients or scrolling content, not flat white. Images from another domain need CORS headers and crossOrigin="anonymous", or the glass can't bend them.
5. Theme: follow the system, or set data-theme="light" | "dark" on <html>.
6. In Next.js, add 'use client' to components that own interactive state. Import the stylesheet from app/layout.tsx (App Router) or pages/_app.tsx (Pages Router).
7. Keep what already works: same state, handlers, routes, text and accessibility labels. Change only the UI layer.
8. Don't add your own backdrop-filter, blur, border or press animation to these components, and don't put overflow: hidden, opacity or filter on their direct parent: it clips or breaks the glass. Use the props, or the --lg-* CSS variables.
9. Use my existing icons, or any icon set already installed. Don't use emoji as icons.
10. When done, run the type check and build, open the app in light and dark mode and at phone width, and tell me what you changed.

Props and live examples: https://liquidglass.theatom.lk/docs
README: https://github.com/zakisheriff/Liquid-Glass#readme`;

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((k) => (k === key ? null : k)), 1600);
    } catch {
      /* clipboard blocked */
    }
  };
  return { copied, copy };
}

/** The npm install command with a copy button. */
export function InstallCommand({ className }: { className?: string }) {
  const { copied, copy } = useCopy();
  return (
    <div className={['install__command', className].filter(Boolean).join(' ')}>
      <code>{COMMAND}</code>
      <GlassButton
        size="sm"
        icon={copied === 'cmd' ? <Check size={16} /> : <Copy size={16} />}
        aria-label={copied === 'cmd' ? 'Copied' : 'Copy install command'}
        onClick={() => copy('cmd', COMMAND)}
      />
    </div>
  );
}

/** Copies the AI agent prompt in one tap. */
export function CopyPrompt({ className }: { className?: string }) {
  const { copied, copy } = useCopy();
  return (
    <GlassButton
      className={className}
      variant={copied === 'prompt' ? 'tinted' : 'glass'}
      icon={copied === 'prompt' ? <Check size={16} /> : <Copy size={16} />}
      title="Paste it into Claude Code, Cursor, Codex or Copilot and it adds Liquid Glass to your app"
      onClick={() => copy('prompt', PROMPT)}
    >
      {copied === 'prompt' ? 'Copied, paste it into your AI agent' : 'Copy setup prompt for AI agents'}
    </GlassButton>
  );
}

export function Install() {
  const { copied, copy } = useCopy();

  return (
    <section className="install" id="install">
      <header className="section-head">
        <h2>Get Started</h2>
      </header>
      <InstallCommand />
      <CodeBlock className="install__snippet" code={SNIPPET} label="example component" />
      <div className="install__links">
        <a className="install__docs" href="/docs">Documentation →</a>
        <GlassButton href="https://www.npmjs.com/package/@zakisheriff/liquid-glass" target="_blank">
          npm
        </GlassButton>
        <GlassButton href="https://github.com/zakisheriff/Liquid-Glass" target="_blank">GitHub</GlassButton>
      </div>

      <div className="agent">
        <header className="section-head">
          <h2>Prompt your AI agent.</h2>
        </header>
        <div className="agent__card">
          <div className="agent__bar">
            <span className="agent__label">Claude Code · Codex · Cursor · Copilot</span>
            <GlassButton
              size="sm"
              variant={copied === 'prompt' ? 'tinted' : 'filled'}
              icon={copied === 'prompt' ? <Check size={16} /> : <Copy size={16} />}
              onClick={() => copy('prompt', PROMPT)}
            >
              {copied === 'prompt' ? 'Copied' : 'Copy prompt'}
            </GlassButton>
          </div>
          <pre className="agent__prompt">
            <code>{PROMPT}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
