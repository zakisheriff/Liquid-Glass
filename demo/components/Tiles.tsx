'use client';

import { Children, cloneElement, isValidElement, useState } from 'react';
import { GlassAgentTabBar, GlassSegmented } from '@zakisheriff/liquid-glass';
import { AGENT_TABS, AgentScreen } from './AgentDemo';
import { PreviewThemeContext, PreviewThemeControlsContext, PreviewThemeToggle, usePreviewMode } from './PreviewTheme';
import { PreviewMorphContext, usePreviewChange, usePreviewMorph } from './PreviewMorph';
import { CodePanel, SeeCode } from './CodePanel';
import { CLOSING_ITEMS, SHOWCASE_ITEMS } from './GlassShowcase';
import { STAGES, SpinnerStage } from './Stages';

function Tile({
  title,
  options,
  code,
  children,
}: {
  title: string;
  options?: React.ReactNode;
  code?: string;
  children: React.ReactNode;
}) {
  const [mode, setMode] = usePreviewMode();
  const { ref: stage, morph } = usePreviewMorph();
  const [showCode, setShowCode] = useState(false);
  const closeCode = () => {
    setShowCode(false);
    requestAnimationFrame(() => stage.current?.querySelector<HTMLElement>('.see-code')?.focus({ preventScroll: true }));
  };
  return (
    <PreviewThemeContext.Provider value={mode}>
      <PreviewThemeControlsContext.Provider value={{ mode, onChange: setMode }}>
        <PreviewMorphContext.Provider value={morph}>
          <article data-theme={mode} className="tile preview-scope">
            <header className="tile__copy">
              <h2 className="tile__title">{title}</h2>
              {options && <div className="tile__options">{options}</div>}
            </header>
            <div ref={stage} className="tile__stage">
              {Children.map(children, (child) => {
                if (!isValidElement<React.HTMLAttributes<HTMLDivElement> & { 'data-theme'?: string; 'data-tall'?: string }>(child) || !child.props.className?.split(' ').includes('stage')) return child;
                return cloneElement(child, {
                  className: `${child.props.className} preview-scope`,
                  'data-theme': mode,
                  inert: showCode,
                  children: (
                    <>
                      {code && <SeeCode title={title} onClick={() => setShowCode(true)} />}
                      <PreviewThemeToggle label={title} mode={mode} onChange={setMode} />
                      {child.props.children}
                    </>
                  ),
                });
              })}
              {code && <CodePanel open={showCode} title={title} code={code} onClose={closeCode} />}
            </div>
          </article>
        </PreviewMorphContext.Provider>
      </PreviewThemeControlsContext.Provider>
    </PreviewThemeContext.Provider>
  );
}

function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<T | { value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
}) {
  const change = usePreviewChange();
  const items = options.map((option) => (typeof option === 'object' ? option : { value: option, label: String(option) }));
  return (
    <div className="choice">
      <span>{label}</span>
      <GlassSegmented
        size="sm"
        options={items.map((item) => item.label)}
        value={Math.max(0, items.findIndex((item) => item.value === value))}
        onChange={(index) => change(() => onChange(items[index].value))}
        aria-label={label}
      />
    </div>
  );
}

const SPINNER_CODE = `'use client';

import { GlassSpinner } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function LoadingStates() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
      <GlassSpinner size="sm" aria-label="Small loading" />
      <GlassSpinner aria-label="Loading messages" />
      <GlassSpinner size="lg" aria-label="Large loading" />
    </div>
  );
}`;

function SpinnerTile() {
  return (
    <Tile title="Spinner" code={SPINNER_CODE}>
      <div className="stage stage--rose">
        <SpinnerStage />
      </div>
    </Tile>
  );
}

function agentCode(count: number) {
  const items = [
    `  { label: 'Home', icon: <HomeIcon />, activeIcon: <HomeFillIcon /> },`,
    `  { label: 'Agent', icon: <AgentIcon />, activeIcon: <AgentFillIcon />, action: { label: 'Start your agent' } },`,
    `  { label: 'Images', icon: <ImagesIcon />, activeIcon: <ImagesFillIcon />, placeholder: 'Create image' },`,
    `  { label: 'More', icon: <MoreIcon />, activeIcon: <MoreFillIcon />, placeholder: 'Search', leading: <SearchIcon /> },`,
  ];
  return `'use client';

import { useState } from 'react';
import { GlassAgentTabBar } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

const tabs = [
${items.slice(0, count).join('\n')}
];

export function AgentBar() {
  const [tab, setTab] = useState(0);

  return (
    <GlassAgentTabBar
      items={tabs}
      activeIndex={tab}
      onChange={setTab}
      onSubmit={(text) => console.log(text)}
      onMicClick={() => {}}
      style={{ position: 'fixed', bottom: 0, left: 0 }}
    />
  );
}`;
}

function AgentTile() {
  const [tab, setTab] = useState(0);
  const [count, setCount] = useState(4);
  const [sent, setSent] = useState<string[]>([]);
  const selected = Math.min(tab, count - 1);
  return (
    <Tile
      title="Agent Tab Bar"
      code={agentCode(count)}
      options={<Choice label="Tabs" options={[2, 3, 4]} value={count} onChange={setCount} />}
    >
      <div className="stage stage--agent">
        <AgentScreen key={selected} tab={selected} sent={sent} />
        <GlassAgentTabBar
          items={AGENT_TABS.slice(0, count)}
          activeIndex={selected}
          onChange={setTab}
          onMicClick={() => {}}
          onSubmit={(text) => {
            setSent((all) => [...all, text]);
            setTab(0);
          }}
          aria-label="Agent tabs"
        />
      </div>
    </Tile>
  );
}

const showcaseTile = ({ key, title, code }: (typeof SHOWCASE_ITEMS)[number]) => {
  const { className, Stage } = STAGES[key];
  return (
    <Tile key={key} title={title} code={code}>
      <div className={`stage ${className}`}>
        <Stage />
      </div>
    </Tile>
  );
};

export function Tiles() {
  return (
    <section className="tiles" id="components">
      <header className="section-head tiles__head">
        <h2>Components</h2>
      </header>
      {SHOWCASE_ITEMS.map(showcaseTile)}
      <SpinnerTile />
      <AgentTile />
      {CLOSING_ITEMS.map(showcaseTile)}
    </section>
  );
}
