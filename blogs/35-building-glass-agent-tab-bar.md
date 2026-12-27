---
title: "Building GlassAgentTabBar: A Prompt Field and Tabs in One Bar"
slug: "building-glass-agent-tab-bar"
date: "2026-12-06"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "How GlassAgentTabBar joins a message field to an icon-only tab row, and changes the field with each tab."
tags: ["glass-agent-tab-bar", "ai", "input", "tab-bar", "ios26"]
author: "Zaki Sheriff"
---

Apps built around an assistant put the message field where the tab bar used to be, then need somewhere for the tabs. `GlassAgentTabBar` holds both: a glass field on top, and a row of icons below it.

```tsx
<GlassAgentTabBar
  items={[
    { label: 'Chat', icon: <Chat />, activeIcon: <ChatFill />, placeholder: 'Ask anything' },
    { label: 'Search', icon: <Magnifier />, placeholder: 'Search chats', leading: <Magnifier /> },
    { label: 'Team', icon: <People />, action: { label: 'Invite', onClick: invite } },
  ]}
  activeIndex={tab}
  onChange={setTab}
  onSubmit={(text, tab) => send(text, tab)}
/>
```

## The Field Belongs to the Tab

Each tab can change the field above it:

- `placeholder` sets the hint.
- `leading` swaps the plus for another icon, such as a magnifier.
- `action` replaces the whole field with one solid button.

The placeholder is its own element, because a native placeholder cannot cross-fade when the tab changes. It is hidden from screen readers, and the input has the same text as its label.

## A Lens With No Bar

The icons sit directly on the page. Only the lens is glass, so it uses `LiquidBar` in its `bare` form: the same dragging, the same keyboard support, and no surface behind it.

## Sending

Return or the send button calls `onSubmit` with the trimmed text and the tab's index. The send button appears once there is something to send. Until then that place holds a microphone, if you pass `onMicClick`.

Leave out `value` and the bar keeps its own text and clears it after sending. Pass `value` and clearing is up to you.

## Blending Into the Page

`fade` softens the content that scrolls under the bar, so messages dissolve before they reach the field. It is on by default. Turn it off when the bar sits on a plain background.
