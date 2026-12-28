import type { STAGES } from './Stages';

export type SceneKey = keyof typeof STAGES;

/** The Components previews in order, each with the code it runs. */
export const SHOWCASE_ITEMS: Array<{ key: SceneKey; title: string; code: string }> = [
  {
    key: 'tabs',
    title: 'Tab Bar',
    code: `'use client';

import { useState } from 'react';
import { GlassTabDock } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function TabBar() {
  const [tab, setTab] = useState(0);
  return (
    <GlassTabDock
      items={[
        { label: 'Home', icon: <HomeIcon /> },
        { label: 'Unlock', icon: <LockIcon /> },
        { label: 'Blog', icon: <PageIcon /> },
        { label: 'Help', icon: <HelpIcon /> },
      ]}
      activeIndex={tab}
      onChange={setTab}
      searchIcon={<SearchIcon />}
      onSearch={(q) => console.log(q)}
    />
  );
}`,
  },
  {
    key: 'toolbar',
    title: 'Toolbar',
    code: `'use client';

import { useState } from 'react';
import { GlassToolbar } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function ViewToolbar() {
  const [liked, setLiked] = useState(false);
  return (
    <GlassToolbar
      aria-label="View"
      items={[
        { label: 'Love', icon: <HeartIcon />, active: liked, onSelect: () => setLiked(!liked) },
        { label: 'About', icon: <InfoIcon /> },
        { label: 'Tune', icon: <AdjustIcon /> },
      ]}
    />
  );
}`,
  },
  {
    key: 'buttons',
    title: 'Buttons',
    code: `'use client';

import { useState } from 'react';
import { GlassButton } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function Buttons() {
  const [joined, setJoined] = useState(false);
  return (
    <>
      <GlassButton onClick={() => setJoined(!joined)}>{joined ? 'Joined' : 'Join'}</GlassButton>
      <GlassButton variant="filled">New View</GlassButton>
      <GlassButton variant="clear">Go Back</GlassButton>
    </>
  );
}`,
  },
  {
    key: 'segments',
    title: 'Segmented Control',
    code: `'use client';

import { useState } from 'react';
import { GlassSegmented } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function SegmentedControl() {
  const [view, setView] = useState(1);
  return (
    <GlassSegmented
      options={['Peak', 'Bay', 'Mesa']}
      value={view}
      onChange={setView}
      aria-label="Backdrop"
    />
  );
}`,
  },
  {
    key: 'switch',
    title: 'Switch',
    code: `'use client';

import { useState } from 'react';
import { GlassCard, GlassSwitch } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function NightSwitch() {
  const [night, setNight] = useState(false);
  return (
    <GlassCard variant="control" padding="0 14px 0 20px" radius="26px">
      <label>
        Night Sky
        <GlassSwitch checked={night} onChange={setNight} />
      </label>
    </GlassCard>
  );
}`,
  },
  {
    key: 'slider',
    title: 'Slider',
    code: `'use client';

import { useState } from 'react';
import { GlassCard, GlassSlider } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function DaylightSlider() {
  const [level, setLevel] = useState(60);
  return (
    <GlassCard variant="control" padding="0 18px" radius="26px">
      <GlassSlider value={level} onChange={setLevel} aria-label="Daylight" />
    </GlassCard>
  );
}`,
  },
  {
    key: 'select',
    title: 'Select',
    code: `'use client';

import { useState } from 'react';
import { GlassSelect } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function PlaceSelect() {
  const [place, setPlace] = useState('Mountain Lake');
  return (
    <GlassSelect
      aria-label="Backdrop"
      options={['Mountain Lake', 'Quiet Coast', 'Red Desert', 'Dusk Peaks']}
      value={place}
      onChange={setPlace}
    />
  );
}`,
  },
  {
    key: 'menu',
    title: 'Menu',
    code: `'use client';

import { GlassMenu } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function OptionsMenu() {
  return (
    <GlassMenu
      icon={<EllipsisIcon />}
      aria-label="Options"
      items={[
        { label: 'Link', icon: <CopyIcon />, compact: true },
        { label: 'Send', icon: <ShareIcon />, compact: true },
        { label: 'Love', icon: <HeartIcon />, compact: true },
        { label: 'Edit Name', icon: <PencilIcon /> },
        { label: 'Make a Copy', icon: <DuplicateIcon /> },
        { label: 'Move to Bin', icon: <TrashIcon />, destructive: true, separator: true },
      ]}
    />
  );
}`,
  },
  {
    key: 'edit',
    title: 'Edit Menu',
    code: `'use client';

import { useState } from 'react';
import { GlassEditMenu } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function TextEditMenu() {
  const [open, setOpen] = useState(true);
  return (
    <GlassEditMenu
      open={open}
      onClose={() => setOpen(false)}
      items={[
        { label: 'Copy' },
        { label: 'Look Up' },
        { label: 'Translate' },
        { label: 'Search Web' },
        { label: 'Share' },
      ]}
    />
  );
}`,
  },
  {
    key: 'alert',
    title: 'Alert',
    code: `'use client';

import { useState } from 'react';
import { GlassAlert, GlassButton } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function RemoveAlert() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <GlassButton onClick={() => setOpen(true)}>Remove View</GlassButton>
      <GlassAlert
        open={open}
        onClose={() => setOpen(false)}
        title="Remove This View?"
        message="It will be taken out of your collection."
        actions={[
          { label: 'Keep It', role: 'cancel' },
          { label: 'Remove', role: 'destructive' },
        ]}
      />
    </>
  );
}`,
  },
  {
    key: 'action',
    title: 'Action Sheet',
    code: `'use client';

import { GlassActionSheet } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function DraftActionSheet() {
  return (
    <GlassActionSheet
      message="Your changes will be lost."
      actions={[
        { label: 'Discard Changes', role: 'destructive' },
        { label: 'Save Draft' },
      ]}
    >
      Close Draft
    </GlassActionSheet>
  );
}`,
  },
  {
    key: 'sheet',
    title: 'Sheet',
    code: `'use client';

import { useState } from 'react';
import { GlassButton, GlassSheet } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function PlacesSheet() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <GlassButton onClick={() => setOpen(true)}>Open Sheet</GlassButton>
      <GlassSheet open={open} onClose={() => setOpen(false)} detents={['medium', 'large']}>
        <p>Drag to expand or dismiss.</p>
      </GlassSheet>
    </>
  );
}`,
  },
  {
    key: 'date',
    title: 'Date Picker',
    code: `'use client';

import { useState } from 'react';
import { GlassDatePicker } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function EventDate() {
  const [date, setDate] = useState(() => new Date(2027, 0, 15));
  return <GlassDatePicker value={date} onChange={setDate} />;
}`,
  },
  {
    key: 'picker',
    title: 'Time Picker',
    code: `'use client';

import { useState } from 'react';
import { GlassTimePicker } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function AlarmTime() {
  const [time, setTime] = useState('09:41');
  return <GlassTimePicker value={time} onChange={setTime} />;
}`,
  },
];

/** Shown at the end of Components, after the rest. */
export const CLOSING_ITEMS: typeof SHOWCASE_ITEMS = [
  {
    key: 'glass',
    title: 'Glass',
    code: `'use client';

import { GlassCard } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function GlassCards() {
  return (
    <>
      <GlassCard interactive>Regular</GlassCard>
      <GlassCard interactive variant="clear">Clear</GlassCard>
      <GlassCard interactive variant="control">Default</GlassCard>
    </>
  );
}`,
  },
  {
    key: 'input',
    title: 'Text Input',
    code: `'use client';

import { useState } from 'react';
import { GlassInput } from '@zakisheriff/liquid-glass';
import '@zakisheriff/liquid-glass/styles.css';

export function TextInputs() {
  const [query, setQuery] = useState('');
  const [name, setName] = useState('');
  return (
    <>
      <GlassInput
        type="search"
        placeholder="Search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        trailing={<MicIcon />}
        aria-label="Search"
      />
      <GlassInput
        placeholder="Your name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        aria-label="Name"
      />
    </>
  );
}`,
  },
];
