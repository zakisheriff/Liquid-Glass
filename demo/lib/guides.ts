/**
 * One guide per component: what it is, copy-paste examples for every
 * variant, and the full props table. The docs page, /docs.md and
 * llms-full.txt render this directly; `npm run readme` writes it into the
 * README's Components section, so the two never drift apart.
 *
 * Icons in the examples (`<PlusIcon />` and so on) stand for any React node,
 * such as an SVG icon component.
 */

export type Prop = { name: string; type: string; default?: string; description: string };
export type Example = { title: string; code: string };
export type Guide = {
  name: string;
  /** Anchor on the docs page and in the README. */
  id: string;
  title: string;
  summary: string;
  examples: Example[];
  props: Prop[];
  /** Extra props passed straight through to the underlying element. */
  passthrough?: string;
  notes?: string[];
};

const intensity: Prop = { name: 'intensity', type: 'number (1–10)', default: '5', description: 'Refraction strength, from subtle to heavy.' };

export const GUIDES: Guide[] = [
  {
    name: 'GlassButton',
    id: 'button',
    title: 'Button',
    summary: 'A pill, or a circle when it has an icon and no label. It swells under the finger, leans toward a drag and wobbles as it settles.',
    examples: [
      { title: 'Variants', code: `import { GlassButton } from '@zakisheriff/liquid-glass';

<GlassButton>Glass</GlassButton>
<GlassButton variant="clear">Clear</GlassButton>
<GlassButton variant="tinted">Tinted</GlassButton>
<GlassButton variant="filled">Filled</GlassButton>
<GlassButton variant="tinted-filled" tint="#af52de">Tinted filled</GlassButton>` },
      { title: 'Any colour', code: `<GlassButton variant="tinted" tint="#c2255c">Burgundy label</GlassButton>
<GlassButton variant="filled" tint="#af52de">Purple fill</GlassButton>` },
      { title: 'Destructive', code: `<GlassButton destructive>Delete</GlassButton>
<GlassButton variant="filled" destructive>Delete</GlassButton>` },
      { title: 'Icons', code: `{/* Icon with a label */}
<GlassButton icon={<PlusIcon />}>New note</GlassButton>

{/* Icon only: becomes a circle, so give it an accessible name */}
<GlassButton icon={<PlusIcon />} aria-label="Add" />` },
      { title: 'Sizes', code: `<GlassButton size="sm">Small</GlassButton>   {/* 36px */}
<GlassButton size="md">Medium</GlassButton>  {/* 44px, default */}
<GlassButton size="lg">Large</GlassButton>   {/* 52px */}` },
      { title: 'As a link', code: `{/* Renders an <a>: opens in a new tab with cmd/ctrl-click, shows its URL on hover */}
<GlassButton href="/docs">Documentation</GlassButton>
<GlassButton href="https://github.com/you/repo" target="_blank">GitHub</GlassButton>` },
      { title: 'Handling clicks', code: `<GlassButton variant="filled" onClick={() => save()} disabled={saving}>
  Save
</GlassButton>` },
    ],
    props: [
      { name: 'variant', type: "'glass' | 'clear' | 'tinted' | 'tinted-filled' | 'filled'", default: "'glass'", description: 'Regular glass, see-through glass, glass with a coloured label, a soft wash of the colour with a matching label, or a solid colour.' },
      { name: 'tint', type: 'string', default: 'accent blue', description: 'Any CSS colour. Colours the label for `tinted` and the fill for `filled`.' },
      { name: 'destructive', type: 'boolean', default: 'false', description: 'Red label, or a red fill with `filled`, for delete and other irreversible actions.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Height: 36, 44 or 52 px.' },
      { name: 'icon', type: 'ReactNode', description: 'Leading icon. With no children the button becomes a circle.' },
      { name: 'shimmer', type: 'boolean', default: 'true', description: 'Light bloom under the finger while pressed.' },
      { name: 'thickness', type: 'number (1–4)', default: '1', description: 'Rim bevel scale. Wider bevels bend more of the backdrop.' },
      intensity,
    ],
    passthrough: 'every `<button>` prop (`onClick`, `disabled`, `type`, `aria-*`, …)',
  },
  {
    name: 'GlassSwitch',
    id: 'switch',
    title: 'Toggle Switch',
    summary: 'An iOS toggle. On press the knob lifts into a clear lens that refracts the track. Tap it, or drag the knob with rubber-banding at the ends.',
    examples: [
      { title: 'Controlled', code: `import { useState } from 'react';
import { GlassSwitch } from '@zakisheriff/liquid-glass';

function WifiSetting() {
  const [on, setOn] = useState(true);
  return <GlassSwitch checked={on} onChange={setOn} aria-label="Wi-Fi" />;
}` },
      { title: 'Uncontrolled', code: `<GlassSwitch defaultChecked onChange={(on) => console.log(on)} aria-label="Bluetooth" />` },
      { title: 'Custom on colour', code: `<GlassSwitch checked={focus} onChange={setFocus} tint="#ff9f0a" aria-label="Focus" />` },
      { title: 'In a settings list, with a visible label', code: `<label className="setting">
  <span>Live Activities</span>
  <GlassSwitch checked={live} onChange={setLive} />
</label>` },
      { title: 'Disabled', code: `<GlassSwitch checked disabled aria-label="Managed by your organisation" />` },
    ],
    props: [
      { name: 'checked', type: 'boolean', description: 'On or off, when you control the state.' },
      { name: 'defaultChecked', type: 'boolean', description: 'Starting state, when the switch manages its own state.' },
      { name: 'onChange', type: '(checked: boolean) => void', description: 'Called with the new state after a tap or a drag.' },
      { name: 'tint', type: 'string', default: 'system green', description: 'On-state colour. Any CSS colour.' },
      { name: 'disabled', type: 'boolean', default: 'false', description: 'Dims the switch and ignores input.' },
      intensity,
    ],
    passthrough: 'other `<button>` props (`aria-label`, `id`, `className`, …)',
    notes: ['The switch is a `role="switch"` button: Space and Enter toggle it. Give it an `aria-label`, or wrap it in a `<label>` with visible text.'],
  },
  {
    name: 'GlassSlider',
    id: 'slider',
    title: 'Slider',
    summary: 'A thin iOS track whose thumb lifts into a lens that magnifies the rail, or a Control Center block that fills and stretches under the finger.',
    examples: [
      { title: 'Track with a lens thumb', code: `import { GlassSlider } from '@zakisheriff/liquid-glass';

const [volume, setVolume] = useState(40);
<GlassSlider value={volume} onChange={setVolume} aria-label="Volume" />` },
      { title: 'Control Center block', code: `<GlassSlider
  showThumb={false}
  value={brightness}
  onChange={setBrightness}
  icon={<SunIcon />}
  label="Display"
/>` },
      { title: 'Range, steps and colour', code: `{/* Snaps to 5 °C steps between 10 and 30 */}
<GlassSlider min={10} max={30} step={5} value={temp} onChange={setTemp} tint="#ff9f0a" aria-label="Temperature" />` },
    ],
    props: [
      { name: 'value', type: 'number', default: '0', description: 'Current value.' },
      { name: 'onChange', type: '(value: number) => void', description: 'Called while dragging, with the full-precision value.' },
      { name: 'min', type: 'number', default: '0', description: 'Lowest value.' },
      { name: 'max', type: 'number', default: '100', description: 'Highest value.' },
      { name: 'step', type: "number | 'any'", default: "'any'", description: 'Continuous by default. A number snaps to fixed increments.' },
      { name: 'showThumb', type: 'boolean', default: 'true', description: '`true`: thin track with a lens thumb. `false`: Control Center block.' },
      { name: 'icon', type: 'ReactNode', description: 'Icon inside the block slider.' },
      { name: 'label', type: 'string', description: 'Label inside the block slider. Its number is rounded for display.' },
      { name: 'tint', type: 'string', default: 'accent blue (white for blocks)', description: 'Fill colour.' },
      intensity,
    ],
    passthrough: 'other `<input type="range">` props (`aria-label`, `disabled`, `name`, …)',
    notes: ['Arrow keys, Page Up/Down, Home and End work as on a native range input.'],
  },
  {
    name: 'GlassSegmented',
    id: 'segmented',
    title: 'Segmented Control',
    summary: 'A row of choices. On press the whole control swells and the selection becomes a lens you can drag between segments.',
    examples: [
      { title: 'Text segments', code: `import { GlassSegmented } from '@zakisheriff/liquid-glass';

const [mode, setMode] = useState(0);
<GlassSegmented options={['Chat', 'Work', 'Study']} value={mode} onChange={setMode} aria-label="Mode" />` },
      { title: 'With icons', code: `<GlassSegmented
  options={[{ label: 'Light', icon: <SunIcon /> }, { label: 'Dark', icon: <MoonIcon /> }]}
  value={theme}
  onChange={setTheme}
  aria-label="Appearance"
/>` },
      { title: 'Compact', code: `<GlassSegmented size="sm" options={['Day', 'Week', 'Month']} value={range} onChange={setRange} />` },
    ],
    props: [
      { name: 'options', type: 'Array<string | { label, icon? }>', description: 'Segment labels, or label and icon pairs.' },
      { name: 'value', type: 'number', description: 'Index of the selected segment.' },
      { name: 'onChange', type: '(index: number) => void', description: 'Called with the index of the newly selected segment.' },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", description: 'Height: 28 or 36 px.' },
      intensity,
      { name: 'aria-label', type: 'string', description: 'Accessible name for the group.' },
      { name: 'className, style', type: '', description: 'Applied to the control.' },
    ],
    notes: ['Arrow keys, Home and End move the selection.'],
  },
  {
    name: 'GlassNav',
    id: 'tab-bar',
    title: 'Tab Bar',
    summary: 'A floating iOS 26 tab bar. The selection inflates into a lens you can drag across the tabs. Icons with labels, or icons only.',
    examples: [
      { title: 'Icons and Labels', code: `import { GlassNav } from '@zakisheriff/liquid-glass';

const [tab, setTab] = useState(0);
<GlassNav
  activeIndex={tab}
  onChange={setTab}
  aria-label="Sections"
  items={[
    { label: 'Home', icon: <HomeIcon /> },
    { label: 'Saved', icon: <BookmarkIcon /> },
    { label: 'Library', icon: <GridIcon /> },
    { label: 'Search', icon: <SearchIcon /> },
  ]}
/>` },
      { title: 'Icons Only', code: `{/* Labels become each tab's accessible name */}
<GlassNav showLabels={false} activeIndex={tab} onChange={setTab} items={tabs} />` },
      { title: 'Tabs plus a separate search button', code: `<div style={{ display: 'flex', gap: 12 }}>
  <GlassNav activeIndex={tab} onChange={setTab} items={tabs} />
  <GlassButton icon={<SearchIcon />} aria-label="Search" size="lg" />
</div>` },
    ],
    props: [
      { name: 'items', type: 'Array<{ label: string; icon?: ReactNode; activeIcon?: ReactNode }>', description: 'The tabs. Icons sit above labels. `activeIcon` is the selected look (e.g. filled): the selected tab shows it, and the lens fills in whatever icon it covers.' },
      { name: 'activeIndex', type: 'number', default: '0', description: 'Index of the selected tab.' },
      { name: 'onChange', type: '(index: number) => void', description: 'Called when a tab is tapped, or when the lens is dragged onto one.' },
      { name: 'showLabels', type: 'boolean', default: 'true', description: '`false` shows icons only.' },
      intensity,
      { name: 'aria-label', type: 'string', description: 'Accessible name for the tab list.' },
      { name: 'className, style', type: '', description: 'Applied to the bar.' },
    ],
    notes: ['Arrow keys, Home and End move between tabs. Position the bar yourself, for example `position: fixed; bottom: 24px`.'],
  },
  {
    name: 'GlassAgentTabBar',
    id: 'agent-tab-bar',
    title: 'Agent Tab Bar',
    summary: 'A bottom bar for AI and chat apps: a glass message field above a row of icons, with a clear lens you can drag across the tabs. The page blurs softly into it as content scrolls beneath.',
    examples: [
      { title: 'Message field and tabs', code: `import { GlassAgentTabBar } from '@zakisheriff/liquid-glass';

const [tab, setTab] = useState(0);
<GlassAgentTabBar
  activeIndex={tab}
  onChange={setTab}
  onSubmit={(text) => send(text)}
  onMicClick={() => startDictation()}
  aria-label="Main"
  items={[
    { label: 'Home', icon: <HomeIcon />, activeIcon: <HomeFillIcon /> },
    { label: 'Agent', icon: <AgentIcon />, activeIcon: <AgentFillIcon /> },
    { label: 'Images', icon: <ImagesIcon />, activeIcon: <ImagesFillIcon /> },
    { label: 'Apps', icon: <AppsIcon />, activeIcon: <AppsFillIcon /> },
  ]}
/>` },
      { title: 'A different field on each tab', code: `<GlassAgentTabBar
  activeIndex={tab}
  onChange={setTab}
  items={[
    { label: 'Home', icon: <HomeIcon /> },
    { label: 'Agent', icon: <AgentIcon />, action: { label: 'Get started', onClick: start } },
    { label: 'Images', icon: <ImagesIcon />, placeholder: 'Describe an image' },
    { label: 'Apps', icon: <AppsIcon />, placeholder: 'Search apps', leading: <SearchIcon /> },
  ]}
/>` },
    ],
    props: [
      { name: 'items', type: 'Array<{ label: string; icon: ReactNode; activeIcon?: ReactNode; placeholder?: string; leading?: ReactNode; action?: { label, onClick? } }>', description: 'The tabs. `label` is the accessible name. `activeIcon` is the selected look, which the lens fills in as it covers an icon. `placeholder` and `leading` change the field on that tab; `action` shows one solid button in its place.' },
      { name: 'activeIndex', type: 'number', default: '0', description: 'Index of the selected tab.' },
      { name: 'onChange', type: '(index: number) => void', description: 'Called when a tab is tapped, or when the lens is dragged onto one.' },
      { name: 'value', type: 'string', description: "The field's text. Leave it out to let the bar keep its own." },
      { name: 'onValueChange', type: '(value: string) => void', description: 'Called as the text changes.' },
      { name: 'onSubmit', type: '(value: string, index: number) => void', description: 'Called with the trimmed text on Return or the send button. The bar clears its own text afterwards; a controlled `value` is yours to clear.' },
      { name: 'onLeadingClick', type: '(index: number) => void', description: 'Makes the plus at the start of the field a button. Without it, tapping the plus focuses the field.' },
      { name: 'onMicClick', type: '(index: number) => void', description: 'Shows a microphone at the end of the field.' },
      { name: 'fade', type: 'boolean', default: 'true', description: 'Blurs the page into the bar as content scrolls beneath it.' },
      intensity,
      { name: 'aria-label', type: 'string', description: 'Accessible name for the tab list.' },
      { name: 'className, style', type: '', description: 'Applied to the bar.' },
    ],
    notes: ['Arrow keys, Home and End move between tabs. Position the bar yourself, for example `position: fixed; inset: auto 0 0`.'],
  },
  {
    name: 'GlassMenu',
    id: 'menu',
    title: 'Menu',
    summary: 'A pull-down menu that grows out of its glass button and folds back into it with a jiggle. Slide a finger across the items to pick one.',
    examples: [
      { title: 'Actions', code: `import { GlassMenu } from '@zakisheriff/liquid-glass';

<GlassMenu
  icon={<EllipsisIcon />}
  aria-label="More"
  items={[
    { label: 'Share', icon: <ShareIcon />, onSelect: share },
    { label: 'Duplicate', icon: <CopyIcon />, onSelect: duplicate },
    { label: 'Delete', icon: <TrashIcon />, destructive: true, onSelect: remove },
  ]}
/>` },
      { title: 'Choices with a checkmark', code: `<GlassMenu
  icon={<SortIcon />}
  aria-label="Sort by"
  items={['Date', 'Name', 'Size'].map((sort) => ({
    label: sort,
    checked: sort === current,
    onSelect: () => setCurrent(sort),
  }))}
/>` },
      { title: 'Placement and size', code: `{/* Grows from the left edge of a small trigger, 260px wide */}
<GlassMenu icon={<EllipsisIcon />} aria-label="More" align="start" size="sm" width={260} items={items} />` },
    ],
    props: [
      { name: 'icon', type: 'ReactNode', description: 'Icon on the trigger button, such as an ellipsis.' },
      { name: 'items', type: 'Array<{ label, icon?, checked?, destructive?, separator?, compact?, disabled?, onSelect? }>', description: 'Menu rows. `checked` adds a trailing checkmark, `destructive` makes the label red, `separator` draws a line above, and `compact` puts items side by side in a row of icons.' },
      { name: 'aria-label', type: 'string', description: 'Accessible name for the trigger. Required.' },
      { name: 'align', type: "'start' | 'center' | 'end'", default: "'end'", description: 'Where on the trigger the menu grows from.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Trigger size, as for GlassButton.' },
      { name: 'width', type: 'number', default: '230', description: 'Menu width in px.' },
      { name: 'check', type: 'ReactNode', description: 'Replaces the trailing checkmark icon.' },
      { name: 'className', type: 'string', description: 'Applied to the menu wrapper.' },
    ],
    notes: ['Setting `checked` (true or false) on each item makes them `menuitemradio` with `aria-checked`, so screen readers announce which one is selected.', 'Escape or a tap outside closes the menu. Arrow keys move between items.'],
  },
  {
    name: 'GlassInput',
    id: 'input',
    title: 'Search and Text Field',
    summary: 'A glass text field with a leading icon, an optional trailing accessory and a clear button.',
    examples: [
      { title: 'Search', code: `import { GlassInput } from '@zakisheriff/liquid-glass';

const [query, setQuery] = useState('');
<GlassInput
  type="search"
  placeholder="Search"
  value={query}
  onChange={(event) => setQuery(event.target.value)}
  trailing={<MicIcon />}
  aria-label="Search"
/>` },
      { title: 'Text field with a label', code: `<GlassInput label="Name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />` },
      { title: 'Custom icon and clear behaviour', code: `<GlassInput
  icon={<MailIcon />}
  type="email"
  placeholder="Email"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  onClear={() => setEmail('')}
  tint="#30d158"
/>` },
    ],
    props: [
      { name: 'type', type: 'string', default: "'text'", description: "Any input type. `'search'` adds a magnifier icon." },
      { name: 'value', type: 'string', description: 'Current text.' },
      { name: 'onChange', type: '(event) => void', description: 'Standard input change event.' },
      { name: 'placeholder', type: 'string', description: 'Hint shown while empty.' },
      { name: 'label', type: 'string', description: 'Small label above the field.' },
      { name: 'icon', type: 'ReactNode', description: 'Leading icon.' },
      { name: 'trailing', type: 'ReactNode', description: 'Trailing accessory, such as a microphone.' },
      { name: 'onClear', type: '() => void', description: 'Called by the clear button. Without it, clearing sends an empty `onChange`.' },
      { name: 'tint', type: 'string', description: 'Caret and focus glow colour.' },
      intensity,
    ],
    passthrough: 'every other `<input>` prop (`name`, `autoFocus`, `disabled`, …), and `ref` reaches the input',
  },
  {
    name: 'GlassCard',
    id: 'card',
    title: 'Card',
    summary: 'A refracting glass panel for grouping content and controls: frosted, clear, or the glass the controls are made of.',
    examples: [
      { title: 'Regular, clear and control', code: `import { GlassCard } from '@zakisheriff/liquid-glass';

<GlassCard>Frosted panel</GlassCard>
<GlassCard variant="clear">See-through panel</GlassCard>
<GlassCard variant="control" interactive>Press and drag me</GlassCard>` },
      { title: 'Spacing, corners and tint', code: `<GlassCard padding="20px" radius="32px" tint="rgb(255 55 95 / 0.18)">
  <h3>Now playing</h3>
  <GlassSlider value={progress} onChange={seek} aria-label="Position" />
</GlassCard>` },
    ],
    props: [
      { name: 'variant', type: "'regular' | 'clear' | 'control'", default: "'regular'", description: 'Frosted glass, see-through glass, or the glass buttons and bars are made of.' },
      { name: 'interactive', type: 'boolean', default: 'false', description: 'Swells when pressed and leans toward a drag.' },
      { name: 'padding', type: 'string', default: "'24px'", description: 'Inner padding, any CSS length.' },
      { name: 'radius', type: 'string', default: "'28px'", description: 'Corner radius, any CSS length.' },
      { name: 'tint', type: 'string', description: 'CSS colour washed over the glass.' },
      { name: 'thickness', type: 'number (1–4)', default: '1', description: 'Rim bevel scale.' },
      intensity,
    ],
    passthrough: 'every `<div>` prop (`className`, `style`, `onClick`, …)',
  },
  {
    name: 'GlassSheet',
    id: 'sheet',
    title: 'Sheet',
    summary: 'A floating bottom sheet with a spring entrance. Drag or flick it down to dismiss. With detents it opens at half height and drags up to full screen.',
    examples: [
      { title: 'Fits its content', code: `import { GlassSheet, GlassButton } from '@zakisheriff/liquid-glass';

const [open, setOpen] = useState(false);
<GlassButton onClick={() => setOpen(true)}>Details</GlassButton>
<GlassSheet open={open} onClose={() => setOpen(false)} aria-label="Details">
  <p>Anything goes here.</p>
</GlassSheet>` },
      { title: 'Half height, then full screen', code: `<GlassSheet open={open} onClose={() => setOpen(false)} detents={['medium', 'large']} aria-label="Comments">
  {comments}
</GlassSheet>` },
      { title: 'Inside a container', code: `{/* Stays inside a positioned element (e.g. a phone mockup) without locking page scroll */}
const [frame, setFrame] = useState<HTMLDivElement | null>(null);
<div ref={setFrame} style={{ position: 'relative', height: 600, overflow: 'hidden' }}>
  <GlassSheet open={open} onClose={() => setOpen(false)} container={frame}>…</GlassSheet>
</div>` },
    ],
    props: [
      { name: 'open', type: 'boolean', description: 'Whether the sheet is shown.' },
      { name: 'onClose', type: '() => void', description: 'Called when the scrim is tapped, Escape is pressed or the sheet is swiped down.' },
      { name: 'detents', type: "Array<'medium' | 'large'>", description: "Resting heights. `['medium', 'large']` opens at half height. Unset: fits its content." },
      { name: 'container', type: 'HTMLElement | null', default: 'viewport', description: 'Positioned element to keep the sheet inside.' },
      { name: 'tint', type: 'string', description: 'CSS colour washed over the glass.' },
      { name: 'aria-label', type: 'string', description: 'Accessible name for the dialog.' },
      intensity,
    ],
  },
  {
    name: 'GlassAlert',
    id: 'alert',
    title: 'Alert',
    summary: 'A small question or message in the middle of the screen, like an iPhone alert. It gives a little when pulled and springs back. The page behind it can’t be used until it closes.',
    examples: [
      { title: 'Ask before deleting', code: `import { GlassAlert, GlassButton } from '@zakisheriff/liquid-glass';

const [open, setOpen] = useState(false);
<GlassButton destructive onClick={() => setOpen(true)}>Delete</GlassButton>
<GlassAlert
  open={open}
  onClose={() => setOpen(false)}
  title="Delete “Bixby Bridge”?"
  message="It will be removed from all your devices. This can’t be undone."
  actions={[
    { label: 'Cancel', role: 'cancel' },
    { label: 'Delete', role: 'destructive', onSelect: deletePhoto },
  ]}
/>` },
      { title: 'A message with one button', code: `{/* Without actions the alert shows a single OK */}
<GlassAlert
  open={open}
  onClose={() => setOpen(false)}
  title="Backup Complete"
  message="All 248 photos are safe in your library."
/>` },
      { title: 'More choices', code: `{/* Three or more buttons stack, and so do two with long labels */}
<GlassAlert
  open={open}
  onClose={() => setOpen(false)}
  title="Save changes to “Road Trip”?"
  actions={[
    { label: 'Save', onSelect: save },
    { label: 'Don’t Save', role: 'destructive', onSelect: discard },
    { label: 'Cancel', role: 'cancel' },
  ]}
/>` },
    ],
    props: [
      { name: 'open', type: 'boolean', description: 'Whether the alert is shown.' },
      { name: 'onClose', type: '() => void', description: 'Called when a button is pressed, Escape is pressed or the area outside is tapped.' },
      { name: 'title', type: 'ReactNode', description: 'The question or statement, in one short line.' },
      { name: 'message', type: 'ReactNode', description: 'Supporting text under the title.' },
      { name: 'actions', type: "{ label, role?, onSelect?, disabled? }[]", default: 'OK', description: "The buttons. `role` is `'cancel'` or `'destructive'` (red label). `onSelect` runs just before the alert closes." },
      { name: 'children', type: 'ReactNode', description: 'Extra content above the buttons, such as a `GlassInput`.' },
      { name: 'container', type: 'HTMLElement | null', default: 'viewport', description: 'Positioned element to keep the alert inside.' },
      { name: 'tint', type: 'string', description: 'CSS colour washed over the glass.' },
      intensity,
    ],
  },
  {
    name: 'GlassTabDock',
    id: 'tab-dock',
    title: 'Tab Bar with Search',
    summary: 'A tab bar with a search circle beside it. Tap the circle and it opens into a field while the tabs fold away into the selected one’s icon.',
    examples: [
      { title: 'Tabs and search', code: `import { GlassTabDock } from '@zakisheriff/liquid-glass';

const [tab, setTab] = useState(0);
<GlassTabDock
  items={[
    { label: 'Home', icon: <HomeIcon /> },
    { label: 'Saved', icon: <BookmarkIcon /> },
    { label: 'Favorites', icon: <HeartIcon /> },
  ]}
  activeIndex={tab}
  onChange={setTab}
  searchIcon={<SearchIcon />}
  onSearch={(text) => find(text)}
  aria-label="Sections"
/>` },
    ],
    props: [
      { name: 'items', type: 'Array<{ label, icon?, activeIcon? }>', description: 'The tabs, as for `GlassNav`.' },
      { name: 'activeIndex', type: 'number', description: 'Index of the selected tab.' },
      { name: 'onChange', type: '(index: number) => void', description: 'Called with the new tab index.' },
      { name: 'showLabels', type: 'boolean', default: 'true', description: 'Shows the text under each icon.' },
      { name: 'searchIcon', type: 'ReactNode', description: 'Icon in the search circle. Required.' },
      { name: 'searchPlaceholder', type: 'string', default: "'Search'", description: 'Placeholder and accessible name of the field.' },
      { name: 'searchValue', type: 'string', description: 'Controls the text. Leave it out and the bar keeps its own.' },
      { name: 'onSearch', type: '(value: string) => void', description: 'Called as the text changes, and with an empty string when search closes.' },
      { name: 'aria-label', type: 'string', description: 'Accessible name for the tab bar.' },
    ],
    notes: ['Escape closes search and puts focus back on the circle.'],
  },
  {
    name: 'GlassToolbar',
    id: 'toolbar',
    title: 'Toolbar',
    summary: 'Buttons that share one piece of glass, as at the top or bottom of an iPhone app. One icon makes a circle.',
    examples: [
      { title: 'Icon buttons', code: `import { GlassToolbar } from '@zakisheriff/liquid-glass';

const [liked, setLiked] = useState(false);
<GlassToolbar
  aria-label="Photo"
  items={[
    { label: 'Love', icon: <HeartIcon />, active: liked, onSelect: () => setLiked(!liked) },
    { label: 'Share', icon: <ShareIcon />, onSelect: share },
    { label: 'More', icon: <EllipsisIcon />, onSelect: more },
  ]}
/>` },
      { title: 'Text and sizes', code: `{/* Items without an icon show their label */}
<GlassToolbar aria-label="Edit" items={[{ label: 'Undo', onSelect: undo }, { label: 'Redo', onSelect: redo }]} />
<GlassToolbar size="lg" aria-label="Add" items={[{ label: 'Add', icon: <PlusIcon />, onSelect: add }]} />` },
    ],
    props: [
      { name: 'items', type: 'Array<{ label, icon?, active?, tint?, disabled?, onSelect? }>', description: 'The buttons. `label` is the text, or the accessible name when there is an icon. `active` shows a toggle as on.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Height: 36, 44 or 52px.' },
      intensity,
    ],
    passthrough: 'any `<div>` attribute, such as `aria-label` or `className`',
  },
  {
    name: 'GlassSelect',
    id: 'select',
    title: 'Select',
    summary: 'A button showing the current choice that melts into a list of the others. Slide straight to one and let go to pick it.',
    examples: [
      { title: 'Pick one', code: `import { GlassSelect } from '@zakisheriff/liquid-glass';

const [city, setCity] = useState('Colombo');
<GlassSelect
  aria-label="City"
  options={['Colombo', 'Kandy', 'Galle', 'Jaffna']}
  value={city}
  onChange={setCity}
/>` },
      { title: 'Values, labels and a placeholder', code: `<GlassSelect
  aria-label="Currency"
  placeholder="Currency"
  options={[
    { value: 'usd', label: 'US Dollar' },
    { value: 'eur', label: 'Euro' },
    { value: 'jpy', label: 'Yen', disabled: true },
  ]}
  value={currency}
  onChange={setCurrency}
/>` },
    ],
    props: [
      { name: 'options', type: 'Array<string | { value, label, icon?, disabled? }>', description: 'The choices. A string is both value and label.' },
      { name: 'value', type: 'string', description: 'The chosen value.' },
      { name: 'onChange', type: '(value: string) => void', description: 'Called with the new value.' },
      { name: 'aria-label', type: 'string', description: 'Accessible name. Required.' },
      { name: 'placeholder', type: 'string', default: "'Select'", description: 'Shown while no option matches `value`.' },
      { name: 'align', type: "'start' | 'end'", default: "'start'", description: 'Edge the list grows from.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size, as for GlassButton.' },
      { name: 'width', type: 'number', default: '230', description: 'Width of the open list in px.' },
      { name: 'className', type: 'string', description: 'Applied to the wrapper.' },
    ],
    notes: ['The button is always as wide as its longest option, so picking another never moves it.'],
  },
  {
    name: 'GlassEditMenu',
    id: 'edit-menu',
    title: 'Edit Menu',
    summary: 'The row of actions that floats above selected text. It shows a few at a time, with arrows for the rest.',
    examples: [
      { title: 'Actions for selected text', code: `import { GlassEditMenu } from '@zakisheriff/liquid-glass';

const [open, setOpen] = useState(true);
<GlassEditMenu
  open={open}
  onClose={() => setOpen(false)}
  items={[
    { label: 'Copy', onSelect: copy },
    { label: 'Look Up', onSelect: lookUp },
    { label: 'Translate', onSelect: translate },
    { label: 'Search Web', onSelect: searchWeb },
    { label: 'Share', onSelect: share },
  ]}
/>` },
    ],
    props: [
      { name: 'open', type: 'boolean', description: 'Whether the menu is shown.' },
      { name: 'items', type: 'Array<{ label, icon?, destructive?, onSelect? }>', description: 'The actions, in order.' },
      { name: 'pageSize', type: 'number', default: '3', description: 'How many show before the arrow.' },
      { name: 'onClose', type: '() => void', description: 'Runs after an item is picked, and on Escape.' },
    ],
    passthrough: 'any `<div>` attribute, such as `style` or `className`',
    notes: ['It appears where you put it: place it above the selection with your own positioned wrapper.'],
  },
  {
    name: 'GlassActionSheet',
    id: 'action-sheet',
    title: 'Action Sheet',
    summary: 'A button that opens a short list of choices about what it is about to do. The choices grow out of the button itself.',
    examples: [
      { title: 'Choices from a button', code: `import { GlassActionSheet } from '@zakisheriff/liquid-glass';

<GlassActionSheet
  message="Your changes will be lost."
  actions={[
    { label: 'Discard Changes', role: 'destructive', onSelect: discard },
    { label: 'Save Draft', onSelect: save },
  ]}
>
  Close Draft
</GlassActionSheet>` },
    ],
    props: [
      { name: 'actions', type: "Array<{ label, role?: 'default' | 'destructive', disabled?, onSelect? }>", description: 'The choices, top to bottom.' },
      { name: 'message', type: 'ReactNode', description: 'Why it is asking, in a line or two.' },
      { name: 'title', type: 'ReactNode', description: 'A bold line above the message.' },
      { name: 'side', type: "'top' | 'bottom'", default: "'top'", description: 'Preferred side of the button. Flips when there is no room.' },
      { name: 'children', type: 'ReactNode', description: 'The button’s text.' },
    ],
    passthrough: 'every `GlassButton` prop except `onClick`, such as `size`, `variant` or `icon`',
  },
  {
    name: 'GlassDatePicker',
    id: 'date-picker',
    title: 'Date Picker',
    summary: 'A button showing the date that opens a glass calendar. Tap the month to spin straight to another month and year. In Next.js, start from a fixed date and set today’s in `useEffect`, so the server and the browser agree.',
    examples: [
      { title: 'Pick a day', code: `import { GlassDatePicker } from '@zakisheriff/liquid-glass';

const [date, setDate] = useState(() => new Date(2027, 0, 15));
<GlassDatePicker value={date} onChange={setDate} />` },
      { title: 'Limits and language', code: `{/* Weeks start on Monday, and only 2027 can be picked */}
<GlassDatePicker
  value={date}
  onChange={setDate}
  min={new Date(2027, 0, 1)}
  max={new Date(2027, 11, 31)}
  locale="en-GB"
  weekStart={1}
/>` },
    ],
    props: [
      { name: 'value', type: 'Date', description: 'The chosen day.' },
      { name: 'onChange', type: '(value: Date) => void', description: 'Called with the new day.' },
      { name: 'min', type: 'Date', description: 'Earliest day that can be picked.' },
      { name: 'max', type: 'Date', description: 'Latest day that can be picked.' },
      { name: 'locale', type: 'string', default: "'en-US'", description: 'Language for month and day names.' },
      { name: 'weekStart', type: '0 | 1', default: '0', description: 'First column: 0 is Sunday, 1 is Monday.' },
      { name: 'side', type: "'top' | 'bottom'", default: "'bottom'", description: 'Preferred side of the button. Flips when there is no room.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size, as for GlassButton.' },
      { name: 'aria-label', type: 'string', default: "'Date'", description: 'Accessible name.' },
      { name: 'className', type: 'string', description: 'Applied to the wrapper.' },
    ],
  },
  {
    name: 'GlassTimePicker',
    id: 'time-picker',
    title: 'Time Picker',
    summary: 'Drums for the hour and minute under a band of glass. Flick, drag or use the arrow keys.',
    examples: [
      { title: 'Hours and minutes', code: `import { GlassTimePicker } from '@zakisheriff/liquid-glass';

const [time, setTime] = useState('09:41');
<GlassTimePicker value={time} onChange={setTime} />` },
      { title: '24-hour, in steps', code: `<GlassTimePicker hour12={false} minuteStep={5} value={time} onChange={setTime} />` },
    ],
    props: [
      { name: 'value', type: 'string', description: '24-hour time as `HH:MM`, like a native time input.' },
      { name: 'onChange', type: '(value: string) => void', description: 'Called with the new time, also as `HH:MM`.' },
      { name: 'hour12', type: 'boolean', default: 'true', description: 'Shows 12-hour drums with AM and PM.' },
      { name: 'minuteStep', type: 'number', default: '1', description: 'Minutes between two rows.' },
    ],
    passthrough: 'any `<div>` attribute, such as `className`',
  },
  {
    name: 'GlassSpinner',
    id: 'spinner',
    title: 'Spinner',
    summary: 'A loading spinner that takes the colour of the text around it.',
    examples: [
      { title: 'Sizes', code: `import { GlassSpinner } from '@zakisheriff/liquid-glass';

<GlassSpinner size="sm" aria-label="Loading" />
<GlassSpinner aria-label="Loading" />
<GlassSpinner size="lg" aria-label="Loading" />` },
      { title: 'Inside a button', code: `<GlassButton
  variant="filled"
  disabled={saving}
  icon={saving ? <GlassSpinner size="sm" aria-hidden="true" /> : undefined}
  onClick={save}
>
  {saving ? 'Saving…' : 'Save'}
</GlassButton>` },
    ],
    props: [
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Diameter: 16, 20 or 32px.' },
    ],
    passthrough: 'any `<span>` attribute, such as `aria-label`',
  },
];

const cell = (text: string) => text.replace(/\|/g, '\\|');

/** The guides as Markdown, headed at `level` (2 for the README's ###). */
export function guidesMarkdown(level = 3) {
  const h = '#'.repeat(level);
  return GUIDES.map((g) => [
    `${h} ${g.title} · \`${g.name}\``,
    '',
    g.summary,
    '',
    ...g.examples.flatMap((e) => [`**${e.title}**`, '', '```tsx', e.code, '```', '']),
    '| Prop | Type | Default | Description |',
    '| --- | --- | --- | --- |',
    ...g.props.map((p) => `| \`${p.name}\` | ${p.type ? `\`${cell(p.type)}\`` : ''} | ${p.default ? `\`${cell(p.default)}\`` : ''} | ${cell(p.description)} |`),
    ...(g.passthrough ? ['', `Also accepts ${g.passthrough}.`] : []),
    ...(g.notes ?? []).flatMap((n) => ['', n]),
  ].join('\n')).join('\n\n');
}
