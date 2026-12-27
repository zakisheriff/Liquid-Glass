'use client';

import { useContext, useEffect, useRef, useState } from 'react';
import {
  GlassAlert,
  GlassButton,
  GlassCard,
  GlassInput,
  GlassMenu,
  GlassSegmented,
  GlassSelect,
  GlassSheet,
  GlassSlider,
  GlassSpinner,
  GlassSwitch,
  GlassTabDock,
} from '@zakisheriff/liquid-glass';
import { Copy, Ellipsis, Heart, HeartFill, Mic, Play, Search, Share, Sun } from './icons';
import { PreviewThemeControlsContext } from './PreviewTheme';
import { BookmarkLine, Pause, Pencil, SCENES, Scene, Shuffle, Stack, Trash } from './scenery';
import { ActionSheetDemo, DatePickerDemo, EditMenuDemo, TimePickerDemo, ToolbarDemo } from './Showcase';
import { SEARCH_TAB, TABS } from './tabIcons';

/* What each Components preview shows, all of it from the package. */

// Solid at rest too, as on a phone.
const DOCK_TABS = TABS.slice(0, 4).map((item) => ({ ...item, icon: item.activeIcon, activeIcon: undefined }));

const GLASS = [
  { variant: 'regular', name: 'Regular', note: 'Frosted' },
  { variant: 'clear', name: 'Clear', note: 'See-through' },
  { variant: 'control', name: 'Default', note: 'For controls' },
] as const;

function GlassStage() {
  return (
    <div className="stage__glass">
      {GLASS.map(({ variant, name, note }) => (
        <GlassCard key={variant} interactive variant={variant} padding="18px 20px" radius="26px">
          <strong>{name}</strong>
          <small>{note}</small>
        </GlassCard>
      ))}
    </div>
  );
}

function InputStage() {
  const [query, setQuery] = useState('');
  const [name, setName] = useState('');
  return (
    <div className="stage__search">
      <GlassInput type="search" placeholder="Search" value={query} onChange={(event) => setQuery(event.target.value)} trailing={<Mic size={18} />} aria-label="Search preview" />
      <GlassInput placeholder="Your name" value={name} onChange={(event) => setName(event.target.value)} aria-label="Name preview" />
    </div>
  );
}

function TabsStage() {
  const [tab, setTab] = useState(0);
  return (
    <>
      <Scene index={tab} />
      <GlassTabDock className="stage__dock" items={DOCK_TABS} activeIndex={tab} onChange={setTab} searchIcon={SEARCH_TAB.icon} style={{ maxWidth: '360px' }} aria-label="App navigation" />
    </>
  );
}

function ButtonsStage() {
  const [followed, setFollowed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [liked, setLiked] = useState(true);
  const [saved, setSaved] = useState(false);
  const [photo, setPhoto] = useState(2);
  const step = (by: number) => setPhoto((photo + by + SCENES.length) % SCENES.length);
  return (
    <>
      <Scene index={photo} />
      <div className="stage__buttons">
        <div className="stage__pairs">
          <GlassButton size="lg" aria-pressed={followed} onClick={() => setFollowed(!followed)}>{followed ? 'Joined' : 'Join'}</GlassButton>
          <GlassButton size="lg" variant="filled" onClick={() => step(1)}>New View</GlassButton>
          <GlassButton size="lg" variant="clear" onClick={() => step(-1)}>Go Back</GlassButton>
          <GlassButton size="lg" icon={playing ? <Pause /> : <Play size={20} />} onClick={() => setPlaying(!playing)}>{playing ? 'Stop' : 'Watch'}</GlassButton>
        </div>
        <div className="stage__row">
          <GlassButton size="lg" icon={liked ? <HeartFill size={24} /> : <Heart size={24} />} aria-label="Love this view" aria-pressed={liked} onClick={() => setLiked(!liked)} />
          <GlassButton size="lg" icon={<Shuffle />} aria-label="Surprise me" onClick={() => step(2)} />
          <GlassButton size="lg" icon={<BookmarkLine solid={saved} />} aria-label="Keep this view" aria-pressed={saved} onClick={() => setSaved(!saved)} />
        </div>
      </div>
    </>
  );
}

function SegmentsStage() {
  const [place, setPlace] = useState(1);
  return (
    <>
      <Scene index={place} />
      <div className="stage__segments">
        <GlassSegmented options={['Peak', 'Bay', 'Mesa']} value={place} onChange={setPlace} aria-label="Backdrop" />
      </div>
    </>
  );
}

/** Switches its own preview, like the setting it is. */
function SwitchStage() {
  const controls = useContext(PreviewThemeControlsContext);
  const ref = useRef<HTMLDivElement>(null);
  const [dark, setDark] = useState(controls?.mode === 'dark');
  useEffect(() => setDark(controls?.mode === 'dark'), [controls?.mode]);
  return (
    <div ref={ref} className="stage__pills stage__pills--one">
      <GlassCard variant="control" className="stage__pill" padding="0 14px 0 20px" radius="26px">
        <span className="setting__label">Night Sky</span>
        <GlassSwitch
          aria-label="Night Sky"
          checked={dark}
          onChange={(on) => {
            setDark(on);
            controls?.onChange(on ? 'dark' : 'light', ref.current?.closest('.tile') ?? undefined);
          }}
        />
      </GlassCard>
    </div>
  );
}

function SliderStage() {
  const [level, setLevel] = useState(64);
  return (
    <>
      <span className="stage__slider-backdrop" aria-hidden="true">
        <span className="stage__slider-shade" style={{ opacity: (1 - level / 100) * 0.6 }} />
      </span>
      <div className="stage__pills">
        <GlassCard variant="control" className="stage__pill" padding="0 18px" radius="26px">
          <Sun size={17} />
          <GlassSlider value={level} onChange={setLevel} aria-label="Daylight" />
          <Sun size={24} />
        </GlassCard>
      </div>
    </>
  );
}

const PLACES = ['Mountain Lake', 'Quiet Coast', 'Red Desert', 'Dusk Peaks'];
const REGIONS = ['High Country', 'West Shore', 'Dry Basin', 'North Range'];

function SelectStage() {
  const [place, setPlace] = useState(PLACES[0]);
  return (
    <>
      <Scene index={PLACES.indexOf(place)} />
      <GlassSelect aria-label="Backdrop" options={PLACES} value={place} onChange={setPlace} size="lg" />
    </>
  );
}

function MenuStage() {
  const [liked, setLiked] = useState(false);
  const [photo, setPhoto] = useState(1);
  return (
    <>
      <Scene index={photo} />
      <span className="stage__center"><GlassMenu
        icon={<Ellipsis size={24} />}
        size="lg"
        aria-label="View options"
        align="center"
        items={[
          { label: 'Link', icon: <Copy size={22} />, compact: true },
          { label: 'Send', icon: <Share size={22} />, compact: true },
          { label: liked ? 'Loved' : 'Love', icon: liked ? <HeartFill size={22} /> : <Heart size={22} />, compact: true, onSelect: () => setLiked(!liked) },
          { label: 'Edit Name', icon: <Pencil size={22} /> },
          { label: 'Make a Copy', icon: <Stack size={22} /> },
          { label: 'Move to Bin', icon: <Trash size={22} />, destructive: true, separator: true, onSelect: () => setPhoto((photo + 1) % SCENES.length) },
        ]}
      /></span>
    </>
  );
}

function AlertStage() {
  const [open, setOpen] = useState(false);
  const [photo, setPhoto] = useState(2);
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <Scene index={photo} />
      <GlassButton size="lg" icon={<Trash size={24} />} aria-label="Remove this view" onClick={() => setOpen(true)} />
      <div ref={setHost} className="stage__cover" />
      <GlassAlert
        container={host}
        open={open}
        onClose={() => setOpen(false)}
        title="Remove This View?"
        message="It will be taken out of your collection."
        actions={[
          { label: 'Keep It', role: 'cancel' },
          { label: 'Remove', role: 'destructive', onSelect: () => setPhoto((photo + 1) % SCENES.length) },
        ]}
      />
    </>
  );
}

function SheetStage() {
  const [open, setOpen] = useState(true);
  const [spot, setSpot] = useState(0);
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const [query, setQuery] = useState('');
  const found = PLACES.map((name, index) => ({ name, region: REGIONS[index], index })).filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <Scene index={spot} />
      <span className="stage__opener" data-hidden={open ? '' : undefined} inert={open || undefined}>
        <GlassButton size="lg" onClick={() => setOpen(true)}>Open Sheet</GlassButton>
      </span>
      <div ref={setHost} className="stage__screen" />
      {host && (
        <GlassSheet open={open} onClose={() => setOpen(false)} detents={['medium', 'large']} container={host} aria-label="Views">
          <div className="places">
            <label className="places__search">
              <Search size={18} />
              <input type="text" placeholder="Find a View" aria-label="Find a view" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
            {found.map(({ name, region, index }) => (
              <button key={name} type="button" className="places__row" aria-pressed={index === spot} onClick={() => setSpot(index)}>
                <span className="places__photo" style={{ background: `${SCENES[index]} center / cover` }} />
                <span><strong>{name}</strong><small>{region}</small></span>
              </button>
            ))}
            {!found.length && <p className="places__none">No views found</p>}
          </div>
        </GlassSheet>
      )}
    </>
  );
}

export function SpinnerStage() {
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!saving) return;
    const done = setTimeout(() => setSaving(false), 2000);
    return () => clearTimeout(done);
  }, [saving]);
  return (
    <div className="stage__column">
      <GlassCard variant="control" className="stage__spinners" padding="0 40px" radius="34px">
        <GlassSpinner size="sm" aria-label="Small spinner" />
        <GlassSpinner aria-label="Medium spinner" />
        <GlassSpinner size="lg" aria-label="Large spinner" />
      </GlassCard>
      <GlassButton className="stage__save" size="lg" variant="filled" aria-busy={saving || undefined} disabled={saving} icon={saving ? <GlassSpinner size="sm" aria-hidden="true" /> : undefined} onClick={() => setSaving(true)}>
        {saving ? 'Saving…' : 'Save'}
      </GlassButton>
    </div>
  );
}

/** Each preview, with the classes its stage needs. */
export const STAGES = {
  glass: { className: 'stage--meadow', Stage: GlassStage },
  input: { className: 'stage--rose', Stage: InputStage },
  tabs: { className: 'stage--mint', Stage: TabsStage },
  toolbar: { className: 'stage--show stage--violet', Stage: ToolbarDemo },
  buttons: { className: 'stage--amber', Stage: ButtonsStage },
  segments: { className: 'stage--mint', Stage: SegmentsStage },
  switch: { className: 'stage--meadow', Stage: SwitchStage },
  slider: { className: 'stage--canyon', Stage: SliderStage },
  select: { className: 'stage--violet', Stage: SelectStage },
  menu: { className: 'stage--mint stage--drop', Stage: MenuStage },
  edit: { className: 'stage--show stage--canyon', Stage: EditMenuDemo },
  alert: { className: 'stage--amber', Stage: AlertStage },
  action: { className: 'stage--show stage--violet stage--low', Stage: ActionSheetDemo },
  sheet: { className: 'stage--candy', Stage: SheetStage },
  date: { className: 'stage--show stage--mint', Stage: DatePickerDemo },
  picker: { className: 'stage--show stage--amber', Stage: TimePickerDemo },
} as const;
