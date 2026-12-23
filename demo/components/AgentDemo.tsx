'use client';

import { useState } from 'react';
import { GlassAgentTabBar, GlassButton, type GlassAgentTabBarItem } from '@zakisheriff/liquid-glass';
import { Cover } from './art';
import { Moon, Search, Sun } from './icons';
import { flipTheme } from './theme';
import './agent.css';

const Line = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const Solid = ({ children }: { children: React.ReactNode }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

const house = 'M4 10.6c0-.8.4-1.5 1-2l5.500-4.500a2.400 2.400 0 0 1 3 0l5.500 4.500c.6.5 1 1.200 1 2v7.400a2.200 2.200 0 0 1-2.200 2.200h-2.300a1 1 0 0 1-1-1V16.500a2.500 2.500 0 0 0-5 0v2.700a1 1 0 0 1-1 1H6.200A2.200 2.200 0 0 1 4 18z';
/** A round six-petal body, drawn as arcs between points on a circle. */
const petals = (() => {
  const at = (i: number) => {
    const angle = ((i * 60 - 78) * Math.PI) / 180;
    return `${(12 + 7.4 * Math.cos(angle)).toFixed(2)} ${(12 + 7.4 * Math.sin(angle)).toFixed(2)}`;
  };
  return `M${at(0)}${[1, 2, 3, 4, 5, 6].map((i) => `A4.100 4.100 0 0 1 ${at(i)}`).join('')}z`;
})();
const eyes = 'M8.200 11.700c.5-.9 1.700-1.100 2.500-.4M13.400 10.800c.5-.9 1.700-1.100 2.500-.4';
const dots = [6.6, 17.4].flatMap((x) => [6.6, 17.4].map((y) => [x, y]));

export const AGENT_TABS: GlassAgentTabBarItem[] = [
  {
    label: 'Home',
    icon: <Line><path d={house} /></Line>,
    activeIcon: <Solid><path d={house} /></Solid>,
  },
  {
    label: 'Agent',
    icon: <Line><path d={petals} /><path d={eyes} /></Line>,
    activeIcon: (
      <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <mask id="agent-eyes" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#fff" />
          <path d={eyes} fill="none" stroke="#000" />
        </mask>
        <path d={petals} fill="currentColor" stroke="currentColor" mask="url(#agent-eyes)" />
      </svg>
    ),
    action: { label: 'Start your agent' },
  },
  {
    label: 'Images',
    icon: (
      <Line>
        <path d="M9.500 6.200l.4-1.700A2 2 0 0 1 12.300 3l6.700 1.400a2 2 0 0 1 1.600 2.400l-1.500 6.900a2 2 0 0 1-2 1.600" />
        <rect x="3.600" y="8.800" width="11.800" height="11.800" rx="2.400" transform="rotate(-7 9.500 14.700)" />
        <path d="M4.900 19.200l3.200-3.700 5.400 4" /><circle cx="11.600" cy="12.700" r=".6" fill="currentColor" />
      </Line>
    ),
    activeIcon: (
      <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
        <mask id="agent-photo" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#fff" />
          <path d="M5.200 18.600l3-3.400 5 3.600z" fill="#000" stroke="#000" /><circle cx="11.600" cy="12.700" r="1.500" fill="#000" />
        </mask>
        <mask id="agent-behind" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect width="24" height="24" fill="#fff" />
          <rect x="3.600" y="8.800" width="11.800" height="11.800" rx="2.400" transform="rotate(-7 9.500 14.700)" fill="#000" stroke="#000" strokeWidth="4.600" />
        </mask>
        <rect x="9.300" y="3" width="10.800" height="11.800" rx="2.400" transform="rotate(12 14.700 8.900)" fill="currentColor" stroke="currentColor" strokeWidth="1.600" mask="url(#agent-behind)" />
        <rect x="3.600" y="8.800" width="11.800" height="11.800" rx="2.400" transform="rotate(-7 9.500 14.700)" fill="currentColor" stroke="currentColor" strokeWidth="2" mask="url(#agent-photo)" />
      </svg>
    ),
    placeholder: 'Create image',
  },
  {
    label: 'More',
    icon: <Line>{dots.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.400" />)}</Line>,
    activeIcon: <Solid>{dots.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3.500" />)}</Solid>,
    placeholder: 'Search',
    leading: <Search size={22} />,
  },
];

const MORE = ['Library', 'Projects', 'Scheduled', 'Remote', 'Plugins', 'Customize'];
const HEIGHTS = [190, 130, 128, 262, 188, 240, 210, 170, 240, 190];

/** What each tab shows behind the bar. */
export function AgentScreen({ tab, sent }: { tab: number; sent: string[] }) {
  return (
    <div className="agent-screen" key={tab}>
      {tab === 0 && (
        <div className="agent-home">
          {sent.length ? (
            <ul>{sent.map((text, i) => <li key={i}>{text}</li>)}</ul>
          ) : (
            <h1>Good afternoon</h1>
          )}
        </div>
      )}
      {tab === 1 && (
        <div className="agent-meet">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={petals} /><ellipse cx="10" cy="11.200" rx=".9" ry="1.300" /><ellipse cx="14" cy="11.200" rx=".9" ry="1.300" /></svg>
          <h1>Meet your agent</h1>
          <p>Hand off a task and it keeps working while you’re away.</p>
        </div>
      )}
      {tab === 2 && (
        <div className="agent-gallery">
          {HEIGHTS.map((height, i) => <div key={i} style={{ height }}><Cover index={i} /></div>)}
        </div>
      )}
      {tab === 3 && (
        <div className="agent-more">{MORE.map((name) => <div key={name}>{name}</div>)}</div>
      )}
    </div>
  );
}

export function AgentDemo() {
  const [tab, setTab] = useState(0);
  const [dark, setDark] = useState(true);
  const [sent, setSent] = useState<string[]>([]);

  return (
    <main className="agent-page" data-theme={dark ? 'dark' : 'light'}>
      <div className="agent-phone">
        <div className="agent-top">
          <GlassButton icon={dark ? <Sun size={20} /> : <Moon size={20} />} aria-label={dark ? 'Light appearance' : 'Dark appearance'} onClick={() => flipTheme(() => setDark(!dark))} />
        </div>

        <AgentScreen tab={tab} sent={sent} />

        <GlassAgentTabBar
          className="agent-bar"
          items={AGENT_TABS}
          activeIndex={tab}
          onChange={setTab}
          onMicClick={() => {}}
          onSubmit={(text) => {
            setSent((all) => [...all, text]);
            setTab(0);
          }}
        />
      </div>
    </main>
  );
}
