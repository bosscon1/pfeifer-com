---
name: Pfeifer FAQs
description: Where FAQ content lives, why the built-in list is overwritten in CI, and how to test the SiteGround PHP bridge locally.
---

FAQs are edited in Site admin and stored in the database. The committed JSON list is only the first-run import and the fallback baked into pre-built pages.

**Why:** the public site is pre-built. The deploy workflow does not copy the live list into builds yet: the GitHub login used for pushing lacks the `workflow` permission, so workflow-file edits are rejected. The user also wants no search-engine visibility until go-live. At go-live, `scripts/fetch-faqs.mjs` can be run before the build.

**How to apply:** change FAQ wording in admin, not in the JSON. Group and town keys are duplicated in the PHP bridge and the TypeScript list; change both.

**Testing the PHP bridge:** `nix-shell -p php mariadb` gives a throwaway server without changing project config. A local server on a non-default port fails the bridge's origin check unless the Host header omits the port.
