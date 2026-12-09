# Ticket — Accessibility findings remediation (src/lib)

**Type:** TICKET — remediation work identified and deliberately deferred; nothing to reproduce in place.
**Opened:** 2026-09-25
**Severity mix:** 3 critical, 6 high, 9 medium, 6 low — 24 findings total.

## Context — what was being done

A WCAG 2.2 Level A/AA accessibility analysis of the library source (`src/lib`) was run on
2026-09-25, ordered by the user. Method: `accessibility-audit` skill — `a11y_scanner.py`
(regex pass) plus manual template review plus `contrast_checker.py` (token pairs). It was an
analysis-only pass: no code was touched. The full inventory, with file:line evidence per
finding, lives in the source report referenced under Artifacts — it is not duplicated here.

## What is missing

The 24 findings are documented but NOT remediated. Nothing stands in their place: no fix
branch, no tracking issue, no TODO in code — the analysis report is the only record.
Blocked by this absence:

- Engine-rendered forms ship without accessible names (C1: each visible label points at
  `name()` while the input id is a random `uid()`; the engine `crud-field` wires neither).
- Keyboard users cannot remove filter chips (C2: the remove control is a click-only span,
  no tabindex, no key handler, no role).
- Several icon-only controls are unnamed (C3: table row edit/delete, header menu/back,
  searchbar clear, filter icon buttons — icons are `aria-hidden` and no label is passed).

## Goal of next session

Remediate the 24 findings in `src/lib` following the fix order below, verify by re-running
the scanner and contrast scripts plus the Vitest suite, and keep AA conformance in BOTH light
and dark palettes. Items the report marks as not statically verifiable need live browser
checks (screen reader / focus traversal) and are out of this ticket's static scope.

## Suggested fix order

1. C1 — the label `for` points at `name()` while the input id is `uid()`; engine `crud-field`
   wires neither. Fix the engine wiring once (shared `inputId` computed, label and input point
   at the same value) and every rendered form field benefits. See report section C1.
2. C2 — filter chip remove is a click-only span; give it a real button/keyboard path (icon
   `button` mode plus a translated `ariaLabel`). See report section C2.
3. C3 — icon-only buttons with `aria-hidden` icons and no label: table edit/delete, header
   menu/back, searchbar clear, filter icons. Pass translated labels at every call site.
   See report section C3.
4. H1 — button base class `outline-none focus:outline-none` with no replacement focus ring;
   adopt the menu theme's focus-visible ring pattern repo-wide, opaque ring color.
   See report section H1.
5. H4 — white labels fail AA contrast on success (2.33:1), warning (1.98:1), danger/error
   (3.81:1) and tertiary/cyan (3.68:1); error-message text also fails. Move solid fills to
   darker shade steps or use dark text, and darken error text for small sizes — must hold in
   both palettes. See report section H4.
6. Medium and low items — take directly from report sections M1-M9 and L1-L6, which carry a
   per-finding recommendation.

## State of play

- Done: analysis pass complete, zero code changes — evidence per finding in `ANALYSIS-25-09-2026-01-a11y-lib-components.md` (workdocs/ai/artifacts/).
- Done: coverage table and three systemic root patterns captured in `ANALYSIS-25-09-2026-01-a11y-lib-components.md` sections 4 and 6.
- Not started: remediation of any of the 24 findings across `src/lib` — inventory in `ANALYSIS-25-09-2026-01-a11y-lib-components.md` section 3.
- Blocking: nothing external; work starts at C1, in `crud-field.component.html` and the field component templates.

## Open decisions

- C1 mechanism: shared `inputId` computed inside each field component vs passing the id down
  from `crud-field` — the report recommends the computed (it also unlocks H5 error/hint
  association); confirm before touching all eight field templates.
- H4 contrast strategy: darken solid-fill background tokens (600/700 steps) vs dark text on
  the 500 step for warning — pick one approach and apply it consistently across button, icon
  and toast palettes.

## Resolver brief

- Repository: /home/demerson/development/saaskit/angular — Angular 21 standalone component
  library (@decaf-ts/for-angular) plus Ionic 9, Tailwind CSS 4, Storybook 10, Vitest 4. Work area:
  `src/lib` (components, directives, engine, themes).
- Dark mode is the class `dcf-palette-dark` on `<html>` via `@custom-variant` in
  `src/tailwind.scss` — NOT an OS media query. Every contrast fix must hold in BOTH light and
  dark token values.
- `ion-*` elements are Ionic shadow-DOM components: do not try to fix Ionic's internals — only
  what this repo controls (templates, ARIA passed into ion-*, wrappers, SCSS/Tailwind).
- Verification expectations: re-run `a11y_scanner.py` and `contrast_checker.py` after fixes,
  plus `ng test app` (Vitest). Findings marked "not statically verifiable" (report section 5)
  need live browser checks — screen reader and focus traversal — out of this ticket's static
  scope.
- Script CLI notes: `a11y_scanner.py` has no `--framework` flag despite SKILL.md docs;
  `contrast_checker.py` takes positional arguments, not `--fg`/`--bg`. The skill's
  `references/` directory holds wcag-quick-ref.md, aria-patterns.md,
  framework-a11y-patterns.md (Angular section), audit-report-template.md and
  testing-checklist.md.

## Skills to use

- `fixing-accessibility` booster — ARIA, keyboard and contrast fix patterns that map directly onto these finding classes; siblings baseline-ui and improve-ui live in the same directory.
- `accessibility-audit` — re-run the scanner and contrast checker for post-fix verification; see the CLI notes in Resolver brief before invoking the scripts.
- `angular` — standalone component, signal input and computed patterns for the field-component and engine changes under `src/lib`.
- `typescript` — designing the shared typed `inputId` API and keeping import type discipline across the eight field components.

## Artifacts

Reference only — do NOT duplicate their content here.

- Analysis report (24 findings, file:line evidence, coverage table): /home/demerson/development/saaskit/angular/workdocs/ai/artifacts/ANALYSIS-25-09-2026-01-a11y-lib-components.md
- Analyst persona (reuse for verification judgment): /home/demerson/development/saaskit/utils/ai/agents/frontend-expert.md
- fixing-accessibility booster: /home/demerson/development/saaskit/utils/ai/boosters/ui-skills/skills/fixing-accessibility/
- accessibility-audit skill root (scripts and references): /home/demerson/development/saaskit/utils/ai/skills/utils/accessibility-audit/

## Closing instruction

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**
