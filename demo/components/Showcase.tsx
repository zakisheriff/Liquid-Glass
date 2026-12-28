'use client';

import { useEffect, useRef, useState } from 'react';
import {
  GlassActionSheet,
  GlassButton,
  GlassDatePicker,
  GlassEditMenu,
  GlassSelect,
  GlassTimePicker,
  GlassToolbar,
} from '@zakisheriff/liquid-glass';
import { useToday } from './useToday';
import { Adjust, Heart, HeartFill, Share, Ellipsis } from './icons';
import { Back, Info, SCENES, SCENE_NAMES, Scene, Tick, Trash } from './scenery';

/* Live demos shared by the Components tiles and the Playground. */

export function ToolbarDemo() {
  const [liked, setLiked] = useState(false);
  const [editing, setEditing] = useState(false);
  const [photo, setPhoto] = useState(0);
  const step = (by: number) => setPhoto((photo + by + SCENES.length) % SCENES.length);
  return (
    <>
      <Scene index={photo} />
      <div className="show-toolbar" data-editing={editing ? '' : undefined}>
        <div className="show-toolbar__row">
          <GlassToolbar aria-label="Navigation" items={[{ label: 'Last view', icon: <Back />, onSelect: () => step(-1) }]} />
          <strong>{SCENE_NAMES[photo]}</strong>
          <div className="show-toolbar__end">
            <div className="show-toolbar__pair" inert={editing || undefined}>
              <GlassToolbar aria-label="Actions" items={[{ label: 'Send', icon: <Share size={22} /> }, { label: 'Options', icon: <Ellipsis size={22} /> }]} />
            </div>
            <GlassButton className="show-toolbar__edit" variant={editing ? 'filled' : 'glass'} aria-pressed={editing} aria-label={editing ? 'Finish' : 'Style'} onClick={() => setEditing(!editing)}>
              <span key={String(editing)} className="show-toolbar__face">{editing ? <Tick /> : 'Style'}</span>
            </GlassButton>
          </div>
        </div>
        <div className="show-toolbar__row">
          <GlassToolbar
            aria-label="View"
            items={[
              { label: 'Love', icon: liked ? <HeartFill size={22} /> : <Heart size={22} />, active: liked, onSelect: () => setLiked(!liked) },
              { label: 'About', icon: <Info /> },
              { label: 'Tune', icon: <Adjust size={22} />, active: editing, onSelect: () => setEditing(!editing) },
            ]}
          />
          <GlassToolbar aria-label="Remove" items={[{ label: 'Remove', icon: <Trash />, onSelect: () => step(1) }]} />
        </div>
      </div>
    </>
  );
}

export const PLACES = ['Misty Harbor', 'Pine Valley', 'Silver Dunes', 'North Fjord'];

export function SelectDemo() {
  const [place, setPlace] = useState(PLACES[0]);
  return <GlassSelect aria-label="View" options={PLACES} value={place} onChange={setPlace} size="lg" />;
}

const WORDS = 'Glass bends the light that passes through it'.split(' ');

export function EditMenuDemo() {
  const root = useRef<HTMLParagraphElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [word, setWord] = useState(3);
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const place = () => {
      const target = root.current?.querySelectorAll<HTMLElement>('button')[word];
      const bubble = menu.current;
      if (!target || !bubble) return;
      const half = bubble.offsetWidth / 2;
      const middle = target.offsetLeft + target.offsetWidth / 2;
      bubble.style.left = `${Math.max(0, Math.min(root.current!.offsetWidth - half * 2, middle - half))}px`;
      bubble.style.top = `${target.offsetTop - 60}px`;
    };
    place();
    const resize = new ResizeObserver(place);
    if (root.current) resize.observe(root.current);
    if (menu.current) resize.observe(menu.current);
    return () => resize.disconnect();
  }, [word, open]);
  return (
    <div className="show-edit">
      <p ref={root}>
        {WORDS.map((text, i) => (
          <button key={i} type="button" data-selected={open && i === word ? '' : undefined} onClick={() => { setOpen(!open || i !== word); setWord(i); }}>{text}</button>
        ))}
      </p>
      <div ref={menu} className="show-edit__menu">
        <GlassEditMenu open={open} onClose={() => setOpen(false)} items={['Copy', 'Look Up', 'Translate', 'Search Web', 'Share'].map((label) => ({ label }))} />
      </div>
    </div>
  );
}

export function ActionSheetDemo() {
  return (
    <GlassActionSheet
      size="lg"
      message="Your changes will be lost."
      actions={[{ label: 'Discard Changes', role: 'destructive' }, { label: 'Save Draft' }]}
    >
      Close Draft
    </GlassActionSheet>
  );
}

export function DatePickerDemo() {
  const [date, setDate] = useToday();
  return <GlassDatePicker value={date} onChange={setDate} size="lg" />;
}

export function TimePickerDemo() {
  const [time, setTime] = useState('09:41');
  return <GlassTimePicker value={time} onChange={setTime} />;
}
