# Lib form field accessibility checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/{form-elements,directives/form-field}/**/*.spec.ts'`

**Approved**: 2026-11-12 - user: "manda 1 subagent corrigir na lib, vc revisa"

## Intent

The scrum Verifier found two lib-wide defects behind every form field (AD-021). (1) Focus is never visible: the shared field base in `src/lib/directives/form-field/config.ts` carries `focus:outline-hidden`, which sets `--tw-outline-style:none`, so any `focus-visible:outline-*` resolves to no outline, and what remains (`focus:ring-primary-500/20`, `focus:border-primary-300`) is under 3:1 in both palettes (WCAG 2.4.7, 2.4.11, 1.4.11). (2) `ngx-decaf-label` renders its text through `[innerHTML]`, so caller text (a task title) becomes real markup and the accessible name loses the text. Fix both at the shared source so every field and label is corrected once, prove it, and keep every existing form-element spec green.

## Checks

**C1** - Every form field shows a visible focus indicator with at least 3:1 against its surroundings in light and dark: the shared base no longer cancels the outline, and the focus treatment uses tokens that exist in `src/assets/theme`
Proof: run unit | ✓ form-field focus > the shared field classes produce a visible focus-visible outline in light and dark
Proof: `! grep -n "focus:outline-hidden" src/lib/directives/form-field/config.ts`

**C2** - The focus indicator renders on the real focusable control of each field family (input, select, textarea, date, multi-select) and not on its label or wrapper
Proof: run unit | ✓ form-field focus > puts the focus indicator on the focusable control of every field family

**C3** - `ngx-decaf-label` renders its text as text: markup in the label value is shown literally, no element is created, and the accessible name of the labelled control contains the full text; a translation key still resolves
Proof: run unit | ✓ DcfLabelComponent > renders label text as text and never as markup
Proof: run unit | ✓ DcfLabelComponent > still resolves a translation key
Proof: `! grep -rn "innerHTML" src/lib/components/form-elements/label`

**C4** - Existing form-element specs pass unchanged and the full suite passes
Proof: `NO_COLOR=1 npx ng test app --watch=false`

**C5** - The checkbox switch shows a focus indicator on its focusable control: the indicator is placed where the compiled CSS matches (not under a `peer-focus-visible` sibling rule that cannot match the nested track), proven by a resolved outline with the compiled `core.css` loaded (Verifier finding 1)
Proof: run unit | ✓ form-field focus > resolves a visible outline for the checkbox, the switch and the radio with the compiled stylesheet

**C6** - Every inner action button of the fields (clear in input-field, text-area, date-picker, time-picker and select; the password visibility toggle; the multi-select chevron) shows a visible focus indicator and its icon keeps 3:1 against the field background in light and dark: no `focus:outline-hidden` remains in the field themes and templates (Verifier findings 2, charts finding 16)
Proof: run unit | ✓ form-field focus > gives every inner action button a resolved focus outline and an icon colour with 3:1 contrast in light and dark
Proof: `! grep -rnE "focus:outline-hidden" src/lib/components/form-elements src/lib/directives/form-field --include=*.ts --include=*.html`

**C7** - The focus indicator is proven by a resolved outline (outline style solid and width at least 2px from the compiled stylesheet) on the real focusable control of every field family: input, textarea, native select, date, time, password, file, checkbox, radio, switch and multi-select (finding 3)
Proof: run unit | ✓ form-field focus > resolves a solid outline of at least 2px on the focusable control of every field family

**C8** - The shared library button keeps a focus ring of at least 3:1 in dark mode (the ring colour has a dark variant; the contrast is computed from the real token values against the dark card surface) (kanban finding 9)
Proof: run unit | ✓ DcfButtonComponent > keeps a focus ring with 3:1 contrast against gray-900 and gray-950 in dark mode

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| defects (2) | focus C1 C2 · label markup C3 | - |
| consumers (1) | all form elements C4 | - |
| verifier findings (4) | switch C5 · inner buttons C6 · computed outline for every family C7 · button dark ring C8 | - |

## Swept

- validation: n/a - presentation only
- failure modes: n/a - no I/O
- idempotency: n/a - stateless rendering
- authorization: n/a - client components
- concurrency: n/a - synchronous rendering
- data lifecycle: n/a - no stored data
- dependency failure: n/a - no remote dependency
- state transitions: C1 (focus)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** Codex Luna (gpt-6-luna, high) in `.claude/worktrees/lib-a11y` (branch `wt/lib-a11y`)
- **Boundary:** none yet
- **Abandoned:** none
- **Walked:** n/a - no capture binds
