'use client';

import { useState, type ReactNode } from 'react';
import {
  GlassActionSheet,
  GlassAgentTabBar,
  GlassAlert,
  GlassButton,
  GlassCard,
  GlassDatePicker,
  GlassEditMenu,
  GlassInput,
  GlassMenu,
  GlassNav,
  GlassSegmented,
  GlassSelect,
  GlassSheet,
  GlassSlider,
  GlassSpinner,
  GlassSwitch,
  GlassTabDock,
  GlassTimePicker,
  GlassToolbar,
} from '@zakisheriff/liquid-glass';
import { useToday } from './useToday';
import { AGENT_TABS } from './AgentDemo';
import { PreviewThemeToggle, usePreviewMode } from './PreviewTheme';
import { Bookmark, Check, Close, Compass, Copy, Ellipsis, Heart, HeartFill, Menu, Mic, Moon, Note, Plus, Search, Share, Star, Sun } from './icons';

const TABS = [
  { label: 'Home', icon: <Compass size={22} /> },
  { label: 'Saved', icon: <Bookmark size={22} /> },
  { label: 'Favorites', icon: <HeartFill size={22} /> },
  { label: 'Search', icon: <Search size={22} /> },
];

function Buttons() {
  return <>
    <GlassButton>Glass</GlassButton>
    <GlassButton variant="clear">Clear</GlassButton>
    <GlassButton variant="tinted">Tinted</GlassButton>
    <GlassButton variant="filled">Filled</GlassButton>
    <GlassButton variant="tinted-filled" tint="#af52de">Tinted filled</GlassButton>
  </>;
}

function Clicks() {
  const [saving, setSaving] = useState(false);
  return (
    <GlassButton variant="filled" disabled={saving} onClick={() => { setSaving(true); window.setTimeout(() => setSaving(false), 1200); }}>
      {saving ? 'Saving…' : 'Save'}
    </GlassButton>
  );
}

function Switch({ tint, start = true }: { tint?: string; start?: boolean }) {
  const [on, setOn] = useState(start);
  return <GlassSwitch checked={on} onChange={setOn} tint={tint} aria-label="Example switch" />;
}

function SettingRow() {
  const [on, setOn] = useState(true);
  return (
    <GlassCard className="docs__preview-card" padding="6px 18px" radius="24px">
      <label className="setting"><span className="setting__label">Live Activities</span><GlassSwitch checked={on} onChange={setOn} /></label>
    </GlassCard>
  );
}

function Slider(props: { block?: boolean; ranged?: boolean }) {
  const [value, setValue] = useState(props.ranged ? 20 : props.block ? 64 : 40);
  if (props.block) return <GlassSlider showThumb={false} value={value} onChange={setValue} icon={<Sun size={18} />} label="Display" />;
  if (props.ranged) return <GlassSlider min={10} max={30} step={5} value={value} onChange={setValue} tint="#ff9f0a" aria-label="Temperature" />;
  return <GlassSlider value={value} onChange={setValue} aria-label="Volume" />;
}

function Segmented({ kind }: { kind: 'text' | 'icons' | 'compact' }) {
  const [value, setValue] = useState(0);
  if (kind === 'icons') {
    return <GlassSegmented options={[{ label: 'Light', icon: <Sun size={16} /> }, { label: 'Dark', icon: <Moon size={16} /> }]} value={value} onChange={setValue} aria-label="Appearance" />;
  }
  if (kind === 'compact') return <GlassSegmented size="sm" options={['Day', 'Week', 'Month']} value={value} onChange={setValue} aria-label="Range" />;
  return <GlassSegmented options={['Chat', 'Work', 'Study']} value={value} onChange={setValue} aria-label="Mode" />;
}

function Tabs({ labels = true, search = false }: { labels?: boolean; search?: boolean }) {
  const [tab, setTab] = useState(0);
  const items = search ? TABS.slice(0, 3) : TABS;
  return (
    <div className="docs__preview-row">
      <GlassNav activeIndex={tab} onChange={setTab} showLabels={labels} items={items} aria-label="Sections" />
      {search && <GlassButton icon={<Search size={22} />} aria-label="Search" size="lg" />}
    </div>
  );
}

function AgentTabs({ varied = false }: { varied?: boolean }) {
  const [tab, setTab] = useState(0);
  const items = varied ? AGENT_TABS : AGENT_TABS.map(({ label, icon, activeIcon }) => ({ label, icon, activeIcon }));
  return (
    <div className="docs__preview-agent">
      <GlassAgentTabBar items={items} activeIndex={tab} onChange={setTab} onMicClick={() => {}} fade={false} aria-label="Agent tabs" />
    </div>
  );
}

function Menus({ kind }: { kind: 'actions' | 'choices' | 'placement' }) {
  const [sort, setSort] = useState('Date');
  if (kind === 'choices') {
    return <GlassMenu icon={<Menu size={18} />} aria-label="Sort by" items={['Date', 'Name', 'Size'].map((label) => ({ label, checked: label === sort, onSelect: () => setSort(label) }))} />;
  }
  const items = [
    { label: 'Share', icon: <Share size={17} /> },
    { label: 'Duplicate', icon: <Copy size={17} /> },
    { label: 'Favourite', icon: <Star size={17} /> },
    { label: 'Delete', icon: <Close size={17} />, destructive: true },
  ];
  if (kind === 'placement') return <GlassMenu icon={<Ellipsis size={18} />} aria-label="More" align="start" size="sm" width={260} items={items} />;
  return <GlassMenu icon={<Ellipsis size={18} />} aria-label="More" items={items} />;
}

function Inputs({ kind }: { kind: 'search' | 'label' | 'icon' }) {
  const [text, setText] = useState(kind === 'icon' ? 'hello@example.com' : '');
  if (kind === 'label') return <GlassInput label="Name" placeholder="Your name" value={text} onChange={(event) => setText(event.target.value)} />;
  if (kind === 'icon') {
    return <GlassInput icon={<Heart size={17} />} type="email" placeholder="Email" value={text} onChange={(event) => setText(event.target.value)} onClear={() => setText('')} tint="#30d158" aria-label="Email" />;
  }
  return <GlassInput type="search" placeholder="Search" value={text} onChange={(event) => setText(event.target.value)} trailing={<Mic size={17} />} aria-label="Search" />;
}

function Sheet({ detents, label }: { detents?: boolean; label: string }) {
  const [open, setOpen] = useState(false);
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setFrame} className="docs__preview-frame">
      <GlassButton variant="filled" onClick={() => setOpen(true)}>{label}</GlassButton>
      <GlassSheet open={open} onClose={() => setOpen(false)} container={frame} detents={detents ? ['medium', 'large'] : undefined} aria-label={label}>
        <div className="docs__preview-sheet">
          <strong>{label}</strong>
          <p>{detents ? 'Drag up for full height, down to close.' : 'Swipe down or tap outside to close.'}</p>
          <GlassButton onClick={() => setOpen(false)}>Done</GlassButton>
        </div>
      </GlassSheet>
    </div>
  );
}

function Alert({ kind }: { kind: 'delete' | 'message' | 'choices' }) {
  const [open, setOpen] = useState(false);
  const alert = {
    delete: {
      button: 'Delete',
      title: 'Delete “Bixby Bridge”?',
      message: 'It will be removed from all your devices. This can’t be undone.',
      actions: [{ label: 'Cancel', role: 'cancel' as const }, { label: 'Delete', role: 'destructive' as const }],
    },
    message: { button: 'Back up', title: 'Backup Complete', message: 'All 248 photos are safe in your library.', actions: undefined },
    choices: {
      button: 'Close',
      title: 'Save changes to “Road Trip”?',
      message: undefined,
      actions: [{ label: 'Save' }, { label: 'Don’t Save', role: 'destructive' as const }, { label: 'Cancel', role: 'cancel' as const }],
    },
  }[kind];
  return (
    <>
      <GlassButton destructive={kind === 'delete'} onClick={() => setOpen(true)}>{alert.button}</GlassButton>
      <GlassAlert open={open} onClose={() => setOpen(false)} title={alert.title} message={alert.message} actions={alert.actions} />
    </>
  );
}

function Dock() {
  const [tab, setTab] = useState(0);
  return <GlassTabDock style={{ width: 'min(360px, 100%)' }} items={TABS.slice(0, 3)} activeIndex={tab} onChange={setTab} searchIcon={<Search size={22} />} aria-label="Sections" />;
}

function Toolbar() {
  const [liked, setLiked] = useState(false);
  return (
    <GlassToolbar
      aria-label="Photo"
      items={[
        { label: 'Love', icon: liked ? <HeartFill size={20} /> : <Heart size={20} />, active: liked, onSelect: () => setLiked(!liked) },
        { label: 'Share', icon: <Share size={20} /> },
        { label: 'More', icon: <Ellipsis size={20} /> },
      ]}
    />
  );
}

const CITIES = ['Colombo', 'Kandy', 'Galle', 'Jaffna'];
const CURRENCIES = [{ value: 'usd', label: 'US Dollar' }, { value: 'eur', label: 'Euro' }, { value: 'jpy', label: 'Yen', disabled: true }];

function Select({ blank = false }: { blank?: boolean }) {
  const [value, setValue] = useState(blank ? '' : CITIES[0]);
  if (blank) return <GlassSelect aria-label="Currency" placeholder="Currency" options={CURRENCIES} value={value} onChange={setValue} />;
  return <GlassSelect aria-label="City" options={CITIES} value={value} onChange={setValue} />;
}

function EditMenu() {
  const [open, setOpen] = useState(true);
  return (
    <>
      <GlassEditMenu open={open} onClose={() => setOpen(false)} items={['Copy', 'Look Up', 'Translate', 'Search Web', 'Share'].map((label) => ({ label }))} />
      {!open && <GlassButton onClick={() => setOpen(true)}>Show Menu</GlassButton>}
    </>
  );
}

function DatePicker({ limited = false }: { limited?: boolean }) {
  const [date, setDate] = useToday();
  const [bounded, setBounded] = useState(() => new Date(2027, 0, 15));
  if (limited) return <GlassDatePicker value={bounded} onChange={setBounded} min={new Date(2027, 0, 1)} max={new Date(2027, 11, 31)} locale="en-GB" weekStart={1} />;
  return <GlassDatePicker value={date} onChange={setDate} />;
}

function TimePicker({ full = false }: { full?: boolean }) {
  const [time, setTime] = useState(full ? '18:30' : '09:41');
  return <GlassTimePicker hour12={!full} minuteStep={full ? 5 : 1} value={time} onChange={setTime} />;
}

function SavingButton() {
  const [saving, setSaving] = useState(false);
  return (
    <GlassButton variant="filled" disabled={saving} icon={saving ? <GlassSpinner size="sm" aria-hidden="true" /> : undefined} onClick={() => { setSaving(true); window.setTimeout(() => setSaving(false), 1800); }}>
      {saving ? 'Saving…' : 'Save'}
    </GlassButton>
  );
}

/** Live versions of each docs example, keyed by guide id and example title. */
const PREVIEWS: Record<string, () => ReactNode> = {
  'button:Variants': () => <Buttons />,
  'button:Any colour': () => <>
    <GlassButton variant="tinted" tint="#c2255c">Burgundy label</GlassButton>
    <GlassButton variant="filled" tint="#af52de">Purple fill</GlassButton>
  </>,
  'button:Destructive': () => <>
    <GlassButton destructive>Delete</GlassButton>
    <GlassButton variant="filled" destructive>Delete</GlassButton>
  </>,
  'button:Icons': () => <>
    <GlassButton icon={<Plus size={18} />}>New note</GlassButton>
    <GlassButton icon={<Plus size={18} />} aria-label="Add" />
  </>,
  'button:Sizes': () => <>
    <GlassButton size="sm">Small</GlassButton>
    <GlassButton size="md">Medium</GlassButton>
    <GlassButton size="lg">Large</GlassButton>
  </>,
  'button:As a link': () => <>
    <GlassButton href="/docs">Documentation</GlassButton>
    <GlassButton href="https://github.com/zakisheriff/Liquid-Glass" target="_blank">GitHub</GlassButton>
  </>,
  'button:Handling clicks': () => <Clicks />,
  'switch:Controlled': () => <Switch />,
  'switch:Uncontrolled': () => <GlassSwitch defaultChecked aria-label="Bluetooth" />,
  'switch:Custom on colour': () => <Switch tint="#ff9f0a" />,
  'switch:In a settings list, with a visible label': () => <SettingRow />,
  'switch:Disabled': () => <GlassSwitch checked disabled aria-label="Managed by your organisation" />,
  'slider:Track with a lens thumb': () => <Slider />,
  'slider:Control Center block': () => <Slider block />,
  'slider:Range, steps and colour': () => <Slider ranged />,
  'segmented:Text segments': () => <Segmented kind="text" />,
  'segmented:With icons': () => <Segmented kind="icons" />,
  'segmented:Compact': () => <Segmented kind="compact" />,
  'tab-bar:Icons and Labels': () => <Tabs />,
  'tab-bar:Icons Only': () => <Tabs labels={false} />,
  'tab-bar:Tabs plus a separate search button': () => <Tabs search />,
  'agent-tab-bar:Message field and tabs': () => <AgentTabs />,
  'agent-tab-bar:A different field on each tab': () => <AgentTabs varied />,
  'menu:Actions': () => <Menus kind="actions" />,
  'menu:Choices with a checkmark': () => <Menus kind="choices" />,
  'menu:Placement and size': () => <Menus kind="placement" />,
  'input:Search': () => <Inputs kind="search" />,
  'input:Text field with a label': () => <Inputs kind="label" />,
  'input:Custom icon and clear behaviour': () => <Inputs kind="icon" />,
  'card:Regular, clear and control': () => <>
    <GlassCard className="docs__preview-card">Frosted panel</GlassCard>
    <GlassCard className="docs__preview-card" variant="clear">See-through panel</GlassCard>
    <GlassCard className="docs__preview-card" variant="control" interactive>Press and drag me</GlassCard>
  </>,
  'card:Spacing, corners and tint': () => (
    <GlassCard className="docs__preview-card" padding="20px" radius="32px" tint="rgb(255 55 95 / 0.18)">
      <strong>Now playing</strong>
      <Slider />
      <span className="docs__preview-meta"><Note size={14} /> Sunset mix <Check size={14} /></span>
    </GlassCard>
  ),
  'sheet:Fits its content': () => <Sheet label="Details" />,
  'sheet:Half height, then full screen': () => <Sheet detents label="Comments" />,
  'sheet:Inside a container': () => <Sheet label="Inside this box" />,
  'alert:Ask before deleting': () => <Alert kind="delete" />,
  'alert:A message with one button': () => <Alert kind="message" />,
  'alert:More choices': () => <Alert kind="choices" />,
  'tab-dock:Tabs and search': () => <Dock />,
  'toolbar:Icon buttons': () => <Toolbar />,
  'toolbar:Text and sizes': () => <>
    <GlassToolbar aria-label="Edit" items={[{ label: 'Undo' }, { label: 'Redo' }]} />
    <GlassToolbar size="lg" aria-label="Add" items={[{ label: 'Add', icon: <Plus size={22} /> }]} />
  </>,
  'select:Pick one': () => <Select />,
  'select:Values, labels and a placeholder': () => <Select blank />,
  'edit-menu:Actions for selected text': () => <EditMenu />,
  'action-sheet:Choices from a button': () => (
    <GlassActionSheet message="Your changes will be lost." actions={[{ label: 'Discard Changes', role: 'destructive' }, { label: 'Save Draft' }]}>Close Draft</GlassActionSheet>
  ),
  'date-picker:Pick a day': () => <DatePicker />,
  'date-picker:Limits and language': () => <DatePicker limited />,
  'time-picker:Hours and minutes': () => <TimePicker />,
  'time-picker:24-hour, in steps': () => <TimePicker full />,
  'spinner:Sizes': () => <>
    <GlassSpinner size="sm" aria-label="Small spinner" />
    <GlassSpinner aria-label="Medium spinner" />
    <GlassSpinner size="lg" aria-label="Large spinner" />
  </>,
  'spinner:Inside a button': () => <SavingButton />,
};

/** The example running live over a wallpaper, above its code. */
export function DocsPreview({ guide, example }: { guide: string; example: string }) {
  const [mode, setMode] = usePreviewMode();
  const render = PREVIEWS[`${guide}:${example}`];
  if (!render) return null;
  const tall = ['sheet', 'menu', 'select', 'date-picker', 'time-picker', 'action-sheet'].includes(guide);
  return (
    <div className="docs__preview preview-scope" data-theme={mode} data-tall={tall ? (guide === 'date-picker' ? 'calendar' : guide === 'action-sheet' ? 'up' : '') : undefined} aria-label={`Live example: ${example}`}>
      <PreviewThemeToggle label={example} mode={mode} onChange={setMode} />
      {render()}
    </div>
  );
}
