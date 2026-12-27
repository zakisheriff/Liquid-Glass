---
title: "Choreographing the Lens: Lift, Hang Time, Glide, and Landing"
slug: "lens-track-choreography"
date: "2026-12-03"
category: "Spring Physics"
track: "Track 2: Spring Physics & Tactile Interaction"
readingTime: "2 min read"
summary: "How the lens in a tab bar or segmented control rises, waits, follows the finger, and lands."
tags: ["lens", "tab-bar", "segmented-control", "springs", "choreography"]
author: "Zaki Sheriff"
---

Tap a tab and a lot happens in half a second. The pill rises into clear glass, slides across, waits for a moment, and settles into its new place as a solid pill. Each part runs on its own spring, and most of the feel is in how they overlap.

## Rising

When you press, the lens grows by 16 pixels on a tab bar, or 24 by 16 on a segmented control. The solid fill fades out as it grows, and the rim starts to bend. All of it shares one timing (`rise: [0.25, 1]`, a quarter of a second with no bounce), so the lens becomes glass in a single movement.

## Hang Time

If you tap quickly, your finger is gone before the lens has finished rising. Dropping it straight away would hide the whole effect. So it stays up until two things are true:

1. At least 0.22 seconds have passed since it lifted.
2. It is within 16 pixels of where it is going.

Then it comes down. A quick tap still shows the full lens, and a long journey lands at the end instead of halfway.

## Following the Finger

While you drag, the lens follows with a fast spring (`follow: [0.2, 0.85]`), not a fixed attachment. That tiny lag is what makes it feel like it has weight.

It also stretches. Sixty times a second, the engine smooths the lens's speed and works out how fast that speed is changing. Speeding up draws the droplet out along its path, and braking presses it together. The amount is limited, so a hard flick never smears it.

## Landing

On a tab bar and a segmented control the slide settles at `[0.4, 0.85]`, which gives a very small overshoot. The solid fill fades back on a slower spring than the size, so the pill is in place just before it turns solid.

## Exact at Any Frame Rate

The springs are solved between beats, not once per frame. Whether your screen runs at 60 or 120 frames a second, the lens passes through the same places at the same times.
