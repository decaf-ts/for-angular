# A11y and SVG sanitization port

**Approved**: 2026-11-11 - user: "Faz A, fica por risco do usuario usar"

## Problem

`@decaf-ts/for-angular` fixed a set of WCAG 2.2 accessibility defects and two SVG security holes
(TICKET-06-11-2026-01). This repo has equivalent components and was never checked. Today:

- `NgxMediaService.sanitizeSvg` keeps any `href` / `xlink:href` that is not `javascript:`, `data:` or
  `vbscript:`, so an SVG from any source can carry `https://evil.example` links and external references.
- `loadSvg` fetches whatever string `[ngx-decaf-svg]` is given; a path like `\\host/a.svg` is normalised by
  browsers to `//host/a.svg` (cross-origin).
- `file-upload` drop area is `role="button"` with a nested `ion-button`; `list-item` repeats
  `id="dcf-actions"` per row; the filter input has only a placeholder and "no suggestions" is not announced;
  the modal confirm code message is not tied to its input; the modal expand button never says collapse;
  the `ion-select` carries no `aria-required`.

Evidence: ticket body plus the spot check in the session of 2026-11-11 (file:line in the ticket's analysis).
When this ships, keyboard and screen-reader users get unambiguous controls and announcements, and no SVG can
link or reference anything outside itself.

## Shape

Reuses the existing `translate` pipe, locale files (`src/assets/i18n`), per-component `theme.ts`, Tailwind's
`sr-only` (already used by `table`) and `src/assets/theme/utils/a11y.scss`. The security rules run in
`NgxMediaService` (reachable by `media.service.spec.ts`); a11y rules run in the component templates (reachable
by each component spec).

1. SVG markup or URL -> `NgxMediaService.loadSvg` (exists) - rejects a bad URL, then sanitises the text
2. `NgxMediaService.sanitizeSvg` (exists) - drops every `href` / `xlink:href` not starting with `#`
3. user opens a modal / list / filter / upload -> the component templates (exist) - expose roles, labels, ids

```mermaid
flowchart LR
    A[NgxSvgDirective] -->|1| B[NgxMediaService.loadSvg]
    B -->|2| C[sanitizeSvg]
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | `sanitizeSvg` meant "no script schemes", now means "internal `#` references only"; readers: every `ngx-decaf-svg`, icon and image using `loadSvg` |
| stored data | nothing to migrate |
| readers | list-item CSS and specs that select `#dcf-actions` move to `.dcf-actions` |

Data: none - no stored entity is touched.

## Surface

None - nothing consumed outside. (Only new locale keys `component.modal.buttons.collapse`, `component.filter.search_label` style keys, named by the builder inside each component's own locale object.)

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| `sanitizeSvg` removes non-`#` hrefs | `if (!cleanVal.startsWith('#')) el.removeAttribute(name)` after the scheme check | allow-list of "safe" external hosts: no list can be kept right for SVGs from any source |

- Nothing else in this change is hard to reverse

## Criteria

### S1: SVG cannot link or load outside itself (P1)

**Acceptance Criteria**

1. IF an SVG `href` or `xlink:href` value does not start with `#` (after trimming, entity decoding and lowercase) THEN `sanitizeSvg` SHALL remove the attribute
   - an absolute external address → removed; `//evil.example/x` → removed; `/local.svg` → removed; `#grad1` → kept; `  #grad1` → kept
2. WHEN a `<use xlink:href="#sym">` or `<a href="#top">` is sanitised THEN the attribute SHALL be kept
3. IF the path given to `loadSvg` contains a backslash or starts with `//` THEN `loadSvg` SHALL fetch nothing and emit empty SafeHtml
   - `\\host/a.svg` → nothing fetched; `//host/a.svg` → nothing fetched; `/assets/a.svg` → fetched; `assets/a.svg` → fetched; an absolute https address → fetched (owner accepts the risk)

### S2: Keyboard and screen-reader semantics (P1)

**Acceptance Criteria**

4. WHEN the modal is not expanded THEN the expand button SHALL have `aria-label` `component.modal.buttons.expand` text; WHEN expanded THEN `component.modal.buttons.collapse` text (key added to `en.json` and `pt.json`)
5. WHEN the modal-confirm renders the confirm-code message THEN the message SHALL have an id and the code input SHALL have `aria-describedby` equal to it; the confirm button SHALL have it only when a confirm code is required
6. WHILE the modal-confirm code input has keyboard focus THEN it SHALL show a 2px outline in the primary colour variable, offset 2px
7. The file-upload drop area SHALL be `role="group"` with an `aria-label`, SHALL NOT have `role="button"`, `tabindex` or keydown handlers; the select `ion-button` SHALL remain the only control; the error span SHALL be `role="alert"`
8. WHEN a list renders N items THEN the DOM SHALL contain no duplicated `id` from the item template (`dcf-actions` becomes a class; SCSS and specs updated)
9. The filter text input SHALL have an `aria-label` from the locale search key; WHEN the dropdown is open with no results THEN an always-present `role="status"` element outside the listbox SHALL contain the no-suggestions text, using Tailwind `sr-only`
10. The `ion-select` host SHALL carry `[attr.aria-required]="required()"` and SHALL NOT use `[required]`

### S3: Verified-and-recorded items (P2)

11. For each ticket item confirmed already covered or not applicable, the ticket SHALL be closed with a one-line reason per item (table in the ticket history file)

## Out of scope

| Excluded | Why |
| --- | --- |
| Item 1 table `aria-label` / cell keyboard | `<caption class="sr-only">` and cell `role="button"` + Enter/Space already exist |
| Item 5 stepped-form `role="group"` | no `SteppedFormComponent`; the wizard `<nav>` already has a translated `aria-label` |
| Item 7 layout accordion button | `layout` has no accordion toggle; fieldset icons already carry `ariaLabel` |
| Item 10 searchbar fallback | already falls back to `component.searchbar.search` |
| Item 11 model-builder string | "Structured Output" is not hardcoded here |
| Item 12 `prefers-reduced-motion` | exists in `assets/theme/utils/a11y.scss` |
| Item 2 other form hosts | only `select` uses an `ion-*` host; native inputs use `[required]` |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Classes used by more than one component go to a global stylesheet | `src/assets/theme/utils/a11y.scss`; component-only rules stay in that component's `theme.ts`/scss | user instruction 2026-11-11 | y |
| `sr-only` | Tailwind's `sr-only`, no new scss | `table` already uses it | n |
| Item 13 URL rule | reject `\` and leading `//` only; absolute https stays allowed | user: "Faz A, fica por risco do usuario usar" | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - the product matches the source (the ticket; no captures).

## Sources

- `workdocs/ai/artifacts/TICKET-06-11-2026-01-port-for-angular-accessibility-and-svg-s.md` - binding - the 14 items and the rules for the port
- user instruction 2026-11-11 - binding - shared classes to global css, adapt to our tokens, Terra builds (medium), Luna reviews in browser (medium), then commit and close ticket
