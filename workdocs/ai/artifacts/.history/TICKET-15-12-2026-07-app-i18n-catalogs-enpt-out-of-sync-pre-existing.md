---
author: claude-code/glm-5.3-flash
session: not available
date: 2026-12-15
---

# TICKET-15-12-2026-07 - app i18n catalogs en/pt out of sync (pre-existing, outside waves 13-14)

## Context

Found 2026-12-15 while reviewing Waves 13-14 of the spec
`workdocs/ai/specs/features/new-components-stories-and-pages/` (commits `394f65c2`, `f0edc38e`,
branch `DECAF-26_newForAngular`). The Wave 13-14 reviewer check "menu entry and i18n keys (en/pt
in sync)" passes for everything the two waves added (all 8 `menu.harness.*` keys and the
`harnessDemo.*` page strings exist in BOTH `src/assets/i18n/en.json` and `src/assets/i18n/pt.json`).

The catalogs however carry a pre-existing en/pt drift that the two waves did not create: it is
byte-identical at the wave-12 base commit `f8bb93a3`, so it is out of the review's scope and this
ticket defers it.

## Symptom and evidence

Flattened key-set comparison (node script over both JSON files) at HEAD and at `f8bb93a3`:

- Keys present ONLY in `en.json` (6): `menu.features.models`, `menu.modelbuilder`, `menu.models`,
  `menu.medicationschedule`, `model.medication_schedule.title`, `component.cron_selector.add_ocurrence`.
- Keys present ONLY in `pt.json` (3): `menu.kanban_model`, `menu.medication_schedule`,
  `component.cron_selector.add_time`.

A pt user navigating the routes that use an en-only `menu.*` key (for example the Models group
entries) resolves the raw key instead of translated text, and vice versa for the pt-only keys.

Note the drift itself is two-fold: same-concept keys named differently across catalogs
(`menu.models` vs `menu.kanban_model`, `menu.medicationschedule` vs `menu.medication_schedule`)
plus genuine one-sided keys (`component.cron_selector.add_ocurrence` vs `add_time`).

Reproduce: flatten both catalogs (walk objects into dotted key paths) and diff the key sets; or
spot-check `src/assets/i18n/en.json` vs `src/assets/i18n/pt.json` for the keys listed above.

## Suggested starting point

Decide per key whether the missing side gets a translation or the stray key is dead and gets
removed; keep the two catalogs key-set-identical afterwards. A cheap regression guard would be a
spec asserting the two flattened key sets are equal.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it.
