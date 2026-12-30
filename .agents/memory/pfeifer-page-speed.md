---
name: Pfeifer page speed rules
description: What keeps the live site fast, and how to measure it without misleading numbers.
---

- Route files must not import the article data at the top (including via taxonomy in `beforeLoad`/`head`), or every page downloads it.
- Code that reads browser-only or live-only values during render must match the prerendered HTML, or signed-in admin pages throw hydration errors.

**Why:** both happened and were only visible in a real browser against the static build.

**How to apply:** test the `build:static` output under real Apache + PHP, signed in and out. Simulated mobile LCP swings by about 0.7 s between runs, so compare medians of 3+ runs with no other browser test running.
