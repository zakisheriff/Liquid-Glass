---
title: "Single-Source-of-Truth Documentation: Generating Docs, README.md, docs.md, and llms-full.txt"
slug: "single-source-of-truth-docs-and-llms-txt"
date: "2026-12-08"
category: "Developer Experience"
track: "Track 5: Packaging, Performance & DX"
readingTime: "2 min read"
summary: "How demo/lib/guides.ts drives the interactive HTML docs, /docs.md, /llms.txt, /llms-full.txt, and README.md without ever drifting apart."
tags: ["documentation", "llms-txt", "automation", "dx", "nextjs"]
author: "Zaki Sheriff"
---

Documentation rot happens the moment you maintain a `README.md`, an HTML docs site, and AI-friendly context files separately. Update a prop in one place and the other two go stale.

In `liquid-glass`, **`demo/lib/guides.ts` is the single source of truth** for every component's summary, copy-paste code examples, props table, passthrough attributes, and notes.

## Four Outputs from One TypeScript Array

From `GUIDES` in `demo/lib/guides.ts` and `demo/lib/docs.ts`:
1. **`/docs` (`demo/app/docs/page.tsx`)**: Renders interactive live previews (`DocsPreview`) paired directly above syntax-highlighted `CodeBlock`s and accessible HTML prop tables, plus JSON-LD `TechArticle`, `FAQPage`, and `HowTo` structured data.
2. **`/docs.md` (`demo/app/docs.md/route.ts`)**: Generates clean Markdown via `guidesMarkdown(3)`.
3. **`/llms.txt` & `/llms-full.txt`**: Follows the `llmstxt.org` specification so coding agents and LLMs can ingest the entire library API in one plain-text fetch.
4. **`npm run readme` (`scripts/readme.mjs`)**: Injects the exact same `guidesMarkdown` output between `<!-- components:start -->` and `<!-- components:end -->` in the repository `README.md`.

These articles are the exception. They are written by hand, in `blogs/`, and have to be checked against the code when the library changes.

Result: one edit to `guides.ts` updates the website, Markdown endpoint, LLM context, and GitHub README simultaneously.
