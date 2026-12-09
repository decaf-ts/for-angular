---
author: claude/sonnet-5.5
session: session_01RD8YPo8qaYNxE9EUkCSSr2
date: 2026-11-06
---

# TICKET — Port for-angular accessibility and SVG sanitization fixes to saaskit angular

## Context: what was being done

- **Task:** accessibility (WCAG 2.2) and security review of `src/lib` in the sibling library repo.
- **Repo:** `@decaf-ts/for-angular` at `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF26-fixingAccessibilityIssuesV2`, commit `f585c21`.
- **Date:** 2026-11-06.
- **Outcome:** the fixes below were applied in for-angular. This repo (saaskit angular, `/home/demerson/development/saaskit/angular`) has similar or equivalent components. Nothing has been checked or changed here yet.

## What is missing here

Nothing is known to be broken in this repo. This is a **verify-and-port** task. For each item, the resolver must:

1. Find the equivalent component or file here. Search by name, selector, or purpose. The for-angular names are listed below.
2. Confirm the same defect really exists here. Do not assume. Check the real DOM, because Ionic components use shadow DOM and their inner elements may already receive attributes.
3. Fix it if it applies. Record "not applicable" with a one-line reason if it does not.

Rules for the port:

- Change only accessibility attributes of existing elements, and the security fixes. Do not redesign working components.
- All user-facing strings go through the translate pipe and locale keys. Never hardcode them.
- Do not use `[required]` on Ionic hosts that use `formControlName`. It activates Angular `RequiredValidator`. Use `[attr.aria-required]`.

Partial observations from a spot check (not a full audit; verify):

- `src/lib/services/media/media.service.ts` `sanitizeSvg` already drops `href`/`xlink:href` values starting with `javascript:`, `data:`, or `vbscript:`. It does **not** drop non-`#` hrefs (item 14 below appears not covered).
- `src/lib/directives/svg/svg.directive.ts` has no function named `isLocalAsset` under that name. Locate the equivalent local-asset check before applying item 13.
- Several components listed below exist under `src/lib/components/` (`table`, `crud-field`, `modal`, `file-upload`, `layout`, `list/list-item`, `filter`, `searchbar`, `builders/model`).

## Items to verify and port

For-angular component → what was changed there:

1. **table (TableComponent)** — `<table>` gets `aria-label` from the model name (not shown in UI). The READ action triggered by clicking a column cell becomes keyboard-operable: `tabindex="0"` plus Enter/Space on the `td`, reusing the same handler. Only when READ plus UPDATE/DELETE exist and the cell has no own button. Cells with a custom handler render an unstyled `<button type="button">` inside the `td`. The `td` click handler stays the single source of logic.
2. **crud-field (CrudFieldComponent)** — `[attr.aria-required]="required"` on every form host (`ion-input`, `ion-textarea`, `ion-checkbox`, `ion-radio-group`, `ion-select`). Wrapper id changed to `uid + '-' + name` to avoid duplicate ids.
3. **modal (ModalComponent)** — `ion-modal` gets `[attr.role]="'dialog'"`, `[attr.aria-label]` from the translated title, and `[attr.aria-labelledby]` pointing to the title id. Expand/collapse button `aria-label` toggles with state via `modal.buttons.expand` / `modal.buttons.collapse` (added to `en.json` and `pt.json`).
4. **modal-confirm (ModalConfirmComponent)** — the confirm-code message gets an id. The code input and the confirm button get `aria-describedby` pointing to it (button only when a confirm code is required). Add `:focus-visible` outline 2px (primary colour var, offset 2px) on the code input in the modal scss, which had `outline: none !important`.
5. **stepped-form (SteppedFormComponent)** — step indicator container gets `role="group"` and a translated `aria-label` (current/total).
6. **file-upload (FileUploadComponent)** — drop area changes from `role="button"` + tabindex + keydown (nested interactive controls with the inner `ion-button`) to `role="group"` with `aria-label`. The select `ion-button` is the only control. Remove the unused keydown handler. The error span gets `role="alert"`.
7. **layout (LayoutComponent)** — accordion toggle was `ngx-decaf-icon [button]` with a generic label. Replace with a real `ion-button` (fill clear, shape round, type button) with `[attr.aria-label]` and `[attr.aria-expanded]="!collapsed"`, wrapping the icon (slot icon-only). Logic stays in layout, not in the icon component. Also remove duplicate ids.
8. **list-item (ListItemComponent)** — static `id="dcf-actions"` and `id="end"` repeated per item become classes `dcf-actions` / `dcf-end` (scss and specs updated). Remove the duplicate `[attr.aria-label]` on the icon host; the `[ariaLabel]` input already reaches the inner button.
9. **filter (FilterComponent)** — combobox input gets an `aria-label` (locale search key). An always-present visually hidden `role="status"` element announces the empty-suggestions text when the dropdown is open with no results. Place it outside the listbox, with an sr-only class declared in the component scss.
10. **searchbar (SearchbarComponent)** — `aria-label` falls back to a translated default (`component.searchbar.search`) when the `ariaLabel` input is not set.
11. **model-builder (ModelBuilderComponent)** — hardcoded "Structured Output" title becomes `component.model_builder.structured_output`. Keys go inside the component's own locale object. Naming uses underscore `model_builder`.
12. **Global styles (`assets/main.scss` in for-angular)** — `@media (prefers-reduced-motion: reduce)` rule zeroing `animation` and `transition`.
13. **SECURITY — svg.directive (NgxSvgDirective)** — the local-asset check also rejects paths containing a backslash. Browsers normalise `\` to `/`, so `\\host/a.svg` becomes cross-origin.
14. **SECURITY — NgxMediaService.sanitizeSvg** — after blocking `javascript:` / `data:` / `vbscript:` schemes, remove any `href` / `xlink:href` that does not start with `#`. This blocks phishing links and external references and tracking inside SVGs from any source. Add tests alongside `media.service.spec.ts`.

## Suggested starting point

- Grep this repo's `src/lib` and `src/app` for:
  - the component names and selectors above;
  - `ngx-decaf-icon [button]`;
  - `role="button"` on non-button elements;
  - hardcoded UI strings (`>Text<`, `placeholder="`, `aria-label="`);
  - `sanitizeSvg`, `isLocalAsset`, or similar SVG helpers;
  - static `id=` attributes inside `@for` / `*ngFor` loops.
- Use the CodeGraph index if present (`codegraph explore`) before broad grep.
- Add or update locale keys in every locale file the component library uses (`en.json` and `pt.json` at minimum).
- Run the repo's lint, type check, and test gates after the change.

## Closing instruction

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**

## Resolution (2026-11-11, spec `a11y-svg-port`)

Applied (spec checks C1-C11): 3 modal expand/collapse label, 4 modal-confirm describedby and focus outline, 6 file-upload, 8 list-item id to class, 9 filter, 2 (select only) aria-required, 13 `loadSvg` rejects `\` and a leading `//` (absolute https stays allowed, owner decision), 14 `sanitizeSvg` keeps only `#` hrefs. Out-of-scope finding tracked in BUG-11-11-2026-01 (duplicate id on the list host and `ion-list`).

Recorded, no change needed:

| Item | Reason |
| --- | --- |
| 1 | `<table>` already has a `sr-only` caption; cells with a handler already have `tabindex`, `role="button"` and Enter/Space |
| 2 | other hosts: only `select` uses an `ion-*` host; native inputs use `[required]` |
| 5 | no `SteppedFormComponent`; the wizard `<nav>` already has a translated `aria-label` |
| 7 | `layout` has no accordion toggle; fieldset icon buttons already carry `ariaLabel` |
| 10 | searchbar already falls back to `component.searchbar.search` |
| 11 | "Structured Output" is not hardcoded in `builders/model` |
| 12 | `prefers-reduced-motion` already in `assets/theme/utils/a11y.scss` |
