---
title: "Building GlassDatePicker and GlassTimePicker"
slug: "building-glass-date-and-time-pickers"
date: "2026-12-07"
category: "Components"
track: "Track 4: Component Engineering & Accessibility"
readingTime: "2 min read"
summary: "A month grid you can use from the keyboard, and spring-driven wheels that behave like the ones on iOS."
tags: ["glass-date-picker", "glass-time-picker", "wheel", "calendar", "accessibility"]
author: "Zaki Sheriff"
---

Browsers have built-in date and time fields, and each one looks different. These two look like iOS everywhere, and use the same plain values: `YYYY-MM-DD` and `HH:MM`.

## GlassDatePicker

A glass pill shows the date. Tap it and a calendar springs out beside it.

The grid follows the usual keyboard pattern for calendars. It is a single tab stop, arrow keys move by day and week, and Page Up and Page Down change the month. Tap the month's name and the grid gives way to two wheels, for jumping several years without tapping an arrow sixty times.

`min` and `max` limit the range. `locale` sets the language of the names, and `weekStart` the first day of the week.

## GlassTimePicker

Hour, minute, and AM/PM wheels on one piece of glass. Set `hour12={false}` for 24 hours, and `minuteStep` for larger steps:

```tsx
<GlassTimePicker value={time} onChange={setTime} minuteStep={5} />
```

The value is always 24-hour `HH:MM`, whatever the wheels show.

## The Wheel

Both use the same internal `Wheel`. Rows are 36 pixels tall and sit 19 degrees apart on a drum, so they tilt and shrink as they turn away.

You might expect a scrolling list with CSS `scroll-snap`. We use a spring instead, for three reasons:

- A flick can be aimed. The wheel works out which row it will stop on and settles there exactly.
- Hours and minutes can loop forever, with no trick at the ends.
- Each row can tick as it passes, on devices with haptics.

You can drag it, flick it, tap a row, use a mouse wheel, or press the arrow keys. Lists that do not loop, such as AM and PM, give a little at the ends.

## Reduced Motion

With reduced motion on, wheels and calendars move straight to their place.
