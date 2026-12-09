---
author: zcode/GLM-5.3-Flash
session: sess_d31b62fa-940c-4782-b264-d2b386e1edf5
date: 2026-09-28
resolved_by: "zcode/GLM-5.3-Flash"
resolved_session: "2f88b9a9-f916-573b-bff3-cb40ed84b8b5"
resolved_at: "2026-09-29"
resolution: "fixed"
resolution_note: "All 4 confirmed findings fixed and live-proven: (1) component.list i18n keys (role/lastLogin/notes/actions/title) added; (2) grid-image assets created + paths fixed to /assets; (4) list projected-content fixed at the component (ngOnInit detectChanges for zoneless/async-resolved fetches) and the story rebuilt via getStoryMeta; (3) blank pages resolved by the ion-page host-class fix on the 4 page stories (router parity). Live-gate rounds also fixed: badge tooltip-adjacent icon contract, canonical Dark mode stories, page-shell habitats. Story wave: 49/49 files migrated to the canonical getStoryMeta pattern; npm run test:all green (1334 tests, build:lib, storybook:build)."
---

# Storybook Visual Sweep Findings (265 stories)

## Context

Full visual sweep of every Storybook story (`ng run lib:storybook` on port 6006, `iframe.html?id=<id>` per story, screenshot-judged) requested on 2026-09-28 after the dashboard-builder/checkbox/radio/crud-form work. 265 stories swept (300 total minus the 35 in the already-audited checkbox/radio/crud-form/dashboard-builder groups); 258 clean, 7 confirmed findings below. Several issues found in the audited groups during the same session (checkbox stacked inversion, `[checked]` value-effect override, radio stories duplicate `argTypes`, raw `component.*` i18n keys in the Storybook preview, missing `[modelId]`/`[helperText]` bindings in the crud-form stories meta) were fixed inline and are NOT part of this report.

## Confirmed findings

1. **Raw i18n keys as table column headers** — `components-table--read-only`, `components-table--read-only-actions`, `components-table--truncated-content` render `component.list.role.label`, `component.list.la…` (clipped, likely `component.list.last-update.label`) and `component.list.notes.label` as header text. Root cause candidate: the table's column `labelKey`s are absent from `src/lib/i18n/data/*.json` (the catalogs the lib loader now serves after the app-catalog split) — verify the `component.list` subtree covers every column key the table stories declare.
2. **Broken images** — `components-image--fixed-variants`: the responsive-image variant shows the browser broken-image glyph (alt "Cover"); `ngx-decaf-two-column-image-grid` and `ngx-decaf-three-column-image-grid` render only empty placeholder strips. Story asset URLs likely point outside the Storybook static dirs.
3. **Blank pages** — `pages-dashboard--default` and `pages-model-builder--default` render completely blank white (no header, no content). Both wrap heavy engine-driven trees; suspect a provider/render failure swallowed silently (cf. the known zoneless silent-error pattern in the model-builder preview history).
4. **Empty projected content** — `components-list--projected-content` renders an empty card shell; the projected body never mounts. Same family as the renderer stories below.

## Suspected (visual-only, needs confirmation before fixing)

- `components-imenu` (all 7 variants) and `components-menu` (5 variants): state chips stay `collapsed=false · fixed=false` regardless of the story's declared state; no rail/menu difference visible. Either the story inputs don't bind or the screenshots catch a pre-hydration frame.
- `components-renderer--projected-content` / `--component-type-source` / `--operation-renderers` / `--event-bubbling`: empty body region below the card divider.
- `components-modal--fullscreen` / `--expandable` / `--transparent-header`: render identical to `--init` (no fullscreen, no expand affordance, solid header).
- `components-loading--translucent`: gradient panel only, no spinner/message.
- `form-elements-file-input--with-error`: no error styling (other fields show red borders in their `with-error` stories).
- `components-cron-selector-field--optional`: Quick-presets panel absent.
- `components-icon--theme-reaction-gallery`: light-tinted heart glyph is white-on-white in the NO-FILL row.

## Impact

Storybook is the component contract surface: the raw-key tables and blank pages make 4 stories useless as reference, and the suspected groups may be hiding real binding bugs.

## Suggested fix

Triage top-down: (1) add/repair the `component.list` column keys in `src/lib/i18n/data/*.json`; (2) move the image story assets into the Storybook static dirs; (3) debug the two blank page stories against the console for swallowed render errors; (4) confirm each suspected group against the live app before changing anything — several may be story-authoring gaps rather than component bugs.

The agent that resolves this MUST move this file to workdocs/ai/artifacts/.history/ in the same change that completes it.
