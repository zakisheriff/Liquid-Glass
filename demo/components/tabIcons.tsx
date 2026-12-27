import { useId, type ReactNode } from 'react';
import type { GlassNavItem } from '@zakisheriff/liquid-glass';

/*
 * The tab bar's icons, as in PhotoCrypt and Song Finder: a rounded outline that
 * fills in when its tab is selected, with the details cut out of it.
 */
function Icon({ children, weight = 1.5, solid = false, size }: { children: ReactNode; weight?: number; solid?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="1.4 1.4 17.2 17.2" fill={solid ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

/** A filled shape with lines cut out of it, so the glass shows through them. */
function Cut({ shape, lines, size }: { shape: ReactNode; lines: string; size?: number }) {
  const id = `tab-cut-${useId().replace(/\W/g, '')}`;
  return (
    <svg width={size} height={size} viewBox="1.4 1.4 17.2 17.2" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="20" height="20">
        <rect width="20" height="20" fill="#fff" />
        <path d={lines} fill="none" stroke="#000" />
      </mask>
      <g fill="currentColor" stroke="currentColor" mask={`url(#${id})`}>{shape}</g>
    </svg>
  );
}

const house = 'M3.5 8.8 10 3.2l6.5 5.6V15a1.8 1.8 0 0 1-1.8 1.8h-2.5v-4.3H7.8v4.3H5.300A1.8 1.8 0 0 1 3.5 15z';
const lock = 'M6.2 9h7.6a2.2 2.2 0 0 1 2.2 2.2v3.6a2.2 2.2 0 0 1-2.2 2.2H6.200A2.2 2.2 0 0 1 4 14.8v-3.6A2.2 2.2 0 0 1 6.2 9z';
const shackle = 'M7 9V6.300a3 3 0 0 1 5.8-1.1';
const keyhole = 'M10 12.3v1.6';
const page = <rect x="3.8" y="3" width="12.4" height="14" rx="2.2" />;
const text = 'M7 7h6M7 10h6M7 13h3.5';
const round = <circle cx="10" cy="10" r="6.8" />;
const question = 'M8 8a2 2 0 1 1 2.8 1.9c-.5.2-.8.6-.8 1.1v.3M10 13.6v.01';
const person = <><circle cx="10" cy="6.600" r="3.3" /><path d="M3.800 16.800c.5-3 3-4.700 6.200-4.700s5.700 1.700 6.200 4.700z" /></>;
const steps = (dot: number) => <><path d="M8 5h9M8 10h9M8 15h9" /><path d="M3.500 5h.01M3.500 10h.01M3.500 15h.01" strokeWidth={dot} /></>;
const glass = <><circle cx="8.800" cy="8.800" r="5.600" /><path d="m13.200 13.200 4 4" /></>;

export const TABS: GlassNavItem[] = [
  { label: 'Home', icon: <Icon><path d={house} /></Icon>, activeIcon: <Icon solid><path d={house} /></Icon> },
  { label: 'Unlock', icon: <Icon><path d={`${lock}${shackle}${keyhole}`} /></Icon>, activeIcon: <Cut shape={<><path d={lock} /><path d={shackle} fill="none" /></>} lines={keyhole} /> },
  { label: 'Blog', icon: <Icon>{page}<path d={text} /></Icon>, activeIcon: <Cut shape={page} lines={text} /> },
  { label: 'Help', icon: <Icon>{round}<path d={question} /></Icon>, activeIcon: <Cut shape={round} lines={question} /> },
  { label: 'Steps', icon: <Icon>{steps(2.4)}</Icon>, activeIcon: <Icon weight={2.3}>{steps(3.2)}</Icon> },
  { label: 'Profile', icon: <Icon>{person}</Icon>, activeIcon: <Icon solid>{person}</Icon> },
];
export const SEARCH_TAB: GlassNavItem = { label: 'Search', icon: <Icon>{glass}</Icon>, activeIcon: <Icon weight={2.3}>{glass}</Icon> };
