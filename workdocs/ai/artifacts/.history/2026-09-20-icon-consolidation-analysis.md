# Handoff — Icon Consolidation Analysis (Tabler)

**Date:** 2026-09-20
**Repo:** `~/development/saaskit/angular` (branch `refs#1_newEngine`)
**Status:** Open analysis — explicitly deferred by the user ("analisamos outra hora")
**Author:** ZCode orchestrator session

---

## Context

The project currently installs three Tabler packages:

| Package | Declared as | Why it is there today |
| --- | --- | --- |
| `@tabler/icons` | lib peer + dev | Icon data core consumed by the Angular wrappers |
| `@tabler/icons-angular` | lib peer + dev | `TablerIconComponent` + `provideTablerIcons()` used by `DcfIconComponent` and `app.config.ts` |
| `@tabler/icons-webfont` | dependency | CSS icon font loaded in `angular.json:150` and `.storybook/preview-head.html`; provides `ti-*` classes |

The user asked whether the webfont installation is necessary given `@tabler/icons-angular` already exists, and provisionally decided how to consolidate when this work is picked up.

## User's provisional decision (to validate, not re-litigate)

1. **Replace inline `ti-*` string usages in components with `DcfIconComponent`** (which wraps `TablerIconComponent`) wherever a component template renders the icon.
2. **For the checkbox specifically:** keep the glyphs but inline the check/indeterminate SVG directly in the component SCSS instead of relying on the webfont.

Goal: end up with a single rendering mechanism (the Angular icon component) plus embedded SVG where a component would be overkill, and drop `@tabler/icons-webfont` if nothing else consumes it.

## Known usage points to migrate

- `src/lib/components/form-elements/checkbox/checkbox.component.html` — `ti-check` / `ti-minus` classes in templates (lines ~57, ~72, ~135, ~150). Candidate for inline SVG in SCSS per the user's decision.
- `src/lib/shared/constants.ts:113` — `DefaultListEmptyOptions.icon: 'ti-folder-open'` (string metadata consumed by the future list empty-state port).
- `src/lib/components/renderer/testing/fixture-models.ts:117` — `@uilistmodel('ngx-decaf-list-item', { icon: 'ti-cup' })` (test fixture mirroring upstream Category metadata).
- Webfont CSS loading: `angular.json:150`, `.storybook/preview-head.html:11`.
- Legit component-based usage that stays: `src/lib/components/primitives/icon/icon.component.ts` (`TablerIconComponent`), `src/app/app.config.ts` (`provideTablerIcons`).

## Open questions to resolve when resuming

1. Upstream `for-angular` renders list item / empty state icons from string metadata (`ti-*`). If we drop the webfont, we must decide how those strings resolve: map `ti-*` names to registered `TablerIconComponent` icons inside the future `DcfListItemComponent`/`DcfEmptyStateComponent`, or keep webfont only for those dynamic metadata cases.
2. Does anything else (Ionic overlays created outside Angular templates, e.g. `NgxSpinner`/toast internals) inject `ti-*` classes? Grep before removing the webfont CSS from `angular.json` and Storybook.
3. `@tabler/icons` must stay as a peer dependency regardless — `icons-angular` depends on its data. Only the webfont package is a removal candidate.
4. Inline SVG in checkbox SCSS: confirm the Tabler license block needs to be preserved in the stylesheet, and whether check/indeterminate need `currentColor` support for the existing white-on-color styling.

## Suggested execution order (when scheduled)

1. Grep the full repo (including `src/lib/utils/NgxSpinner.ts` and toast presentation paths) for remaining `ti-` consumers.
2. Migrate checkbox templates to inline SVG per the user's decision; keep visual parity via existing spec/story screenshots.
3. Decide the metadata-string strategy (component mapping vs webfont) for list/empty-state icons **before** porting those components.
4. If no consumer remains, remove `@tabler/icons-webfont` from `package.json`, `angular.json` styles, and `.storybook/preview-head.html`; run the full gate (tests, storybook build, app build) after removal.

## Do-not-forget

- Do not start this work while the engine remediation (`engine-review-fixes` Claudez session) is still modifying `src/lib` — the checkbox HTML is currently dirty in the working tree from migration work.
- The port must never be aligned to upstream dependency versions (project decision in `instructions.md`); consolidation is a local API/UX choice, safe to diverge.
