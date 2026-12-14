# REPORT - BUG-14-12-2026-02 crud-form ignores buttons.submit.icon

**Base commit:** f9ea4aa93a7187fef4e50997a3ff1b94bbbf8fa8

Source artifact: `workdocs/ai/artifacts/BUG-14-12-2026-02-crud-form-ignores-buttons-submit-icon.md`
Route: bug (classification rule 3: it is a fix). Still applicable at HEAD: yes.

## Playbook

`bug-fix` (`/home/demerson/.claude/skills/skt-teams/references/playbooks/bug-fix.md`). Sequential, one batch,
one implementer.

## Reproduction

Reproduced 2/2 on the live dev server (`/login`, `playwright-cli`): with
`buttons = { submit: { icon: 'ti-file-text', iconSlot: 'start', ... }, clear: { icon: 'ti-arrow-left', ... } }`
set on the live form, the submit and back buttons render 0 icons. Details, runs and screenshots:
`evidence/REPRO.md`, `evidence/before-run1-login-submit-no-icon.png`, `evidence/before-run2-login-submit-no-icon.png`.

## Hypotheses

- **H1 (artifact): the template never reads `buttons.submit.icon` / `iconSlot`.** KEPT.
  `src/lib/components/crud-form/crud-form.component.html` submit button (create/update branch, the
  `<ngx-decaf-button type="submit" data-testid="submit-btn">`) projects only the label; the back buttons of both
  branches project only `clearButtonLabel()`. `crud-form.component.ts` has no `icon` reference and its
  `imports` (lines 60-68) lack `DcfIconComponent`. Runtime: 0 icons after the input write (REPRO runs 1-2).
- **H2: the input never reaches the component (engine/props path).** DROPPED. After the write,
  `comp.buttons()` returns the new object and the back button appears (`backRendered: true`), so the input is live.
- **H3: the icon renders but the sprite lacks the glyph.** DROPPED. No `ngx-decaf-icon` element exists in either
  button at all; the sprite has `tabler-file-text` and `tabler-arrow-left`.
- **Regression origin:** merge commit `c116919a` (2026-12-10) replaced the upstream template, which rendered
  `<ngx-decaf-icon [slot]="buttons.submit.iconSlot" [name]="buttons.submit.icon" />` (and the same for clear),
  with the local template that has none. `ICrudFormButtons` (`src/lib/shared/interfaces.ts:763-787`) kept the
  fields, so the public contract still promises them.

## Decision

**P1, template-local, one obvious shape (proposal subagent skipped).** Reasons:

- `ngx-decaf-button` already supports projected content, and its base theme carries `flex items-center gap-2`
  (`src/lib/components/button/theme.ts:104`), so an `ngx-decaf-icon` projected beside the label is spaced by
  the button itself. Analog: `src/lib/components/form-elements/multi-input/multi-input.component.html:121-131`
  (an `ngx-decaf-icon` projected next to a translated label inside `ngx-decaf-button`).
- Reusing `DcfButtonComponent.startIcon` / `endIcon` was rejected: those inputs take raw SVG markup through
  `safeHtml` (trusted constants only, `src/lib/components/button/button.component.ts:133-146`), not an icon
  name. Binding a model-declared string there would be an `innerHTML` sink for decorator data.
- Adding a new `icon` input to `ngx-decaf-button` was rejected: it widens another component's public API for one
  caller.

What to change:

1. `crud-form.component.ts`: add `DcfIconComponent` to `imports`. Add the resolved clear-button config next to
   `clearButtonLabel` (e.g. a computed returning `buttons().clear` only when it is an object), so the template does
   not narrow `boolean | {...}` itself. JSDoc on the new member.
2. `crud-form.component.html`:
   - submit button (create/update branch): render `<ngx-decaf-icon [name]="..." />` before the label when
     `buttons().submit.icon` is set and `iconSlot` is not `'end'`; after the label when `iconSlot === 'end'`.
     Default slot `start`.
   - back/clear button in BOTH branches (form and read/delete section): the same with `buttons.clear.icon` /
     `iconSlot`, only when `buttons.clear` is an object with `icon`.
   - No icon configured: markup identical to today (no `ngx-decaf-icon` element).
   - Icon is decorative: no `ariaLabel` (the icon then sets `aria-hidden="true"` on its svg,
     `src/lib/components/icon/icon.component.html:29`); the button keeps the label as its accessible name.
3. `crud-form.component.spec.ts`: extend `describe('buttons customization contract')` with cases for submit icon
   at start (default) and end, clear icon at start and end, clear icon in the read branch, and no icon element
   when none is configured. Assert through the DOM (`ngx-decaf-icon` inside `[data-testid=submit-btn]` /
   `[data-testid=back-btn]`, its `use` href ending `#tabler-<name>`, and order relative to the label text).
4. `src/lib/components/crud-form/README.md`: document `buttons.submit.icon` / `iconSlot` and
   `buttons.clear.icon` / `iconSlot` in the consumer API and the behavior list, with the spec pointer.

`buttons.clear.icon` (cross-cutting part of the artifact): **included**. Same interface, same mechanism, same
regression; leaving it out keeps a declared field dead.

Out of scope, deliberately: the delete button of the read/delete branch (upstream reused the submit icon there;
the artifact does not ask for it), `theme.ts` (no new class: the spacing is the button's `gap-2`, so the theme
contract spec is unchanged), stories (no input, output or variant of the component changes; `buttons` exists).

DECISION FLAGGED FOR REVIEW: no story change vs adding a `src/stories/crud-form.stories.ts` variant with
submit/clear icons — the `buttons` input already exists and its type is unchanged, so the storybook skill's
trigger (inputs, outputs or variants change) is not met; a showcase story is cheap to add later.

DECISION FLAGGED FOR REVIEW: no icon on the delete button vs reusing `buttons.submit.icon` there as upstream
did — the artifact scopes the fix to submit and clear, and a submit icon (e.g. a file icon) on a destructive
action would mislead.

## Complexity

- Score: 2
- Justification: 4 files (template, component imports + one computed, spec, README), 0 one-way doors, no public
  API or theme change, render-only path with an existing spec block to extend; low regression risk (no icon
  configured = identical markup).

## Tokens

- planner: not available

## Implementation

**Commits**

- `8f14f687` DECAF-26 test(crud-form): reproduce missing submit and clear button icons. Four new cases in
  `buttons customization contract`; 4 failed on base as intended (icon missing), the no-icon case passed.
- `05ef0db1` DECAF-26 fix(crud-form): render buttons.submit and buttons.clear icons.

**Files changed**

- `src/lib/components/crud-form/crud-form.component.ts`: `DcfIconComponent` added to `imports`. New computeds
  `submitIcon`, `submitIconEnd`, `clearIcon`, `clearIconEnd` (JSDoc on each), beside `clearButtonLabel`.
- `src/lib/components/crud-form/crud-form.component.html`: `ngx-decaf-icon [name]` in the submit button (create/update
  branch) and in the back button of both branches; before the label by default, after it when `iconSlot === 'end'`.
  No icon configured = no icon element, markup otherwise unchanged. Delete button untouched.
- `src/lib/components/crud-form/crud-form.component.spec.ts`: 4 cases (submit start, submit end, clear editable,
  clear read branch) plus the no-icon case, asserted through the DOM (`use` href `#tabler-<name>`, text/icon order).
- `src/lib/components/crud-form/README.md`: "Button icons" bullet with spec pointer.

Deviations from the decision: none. `theme.ts`, `interfaces.ts`, stories, i18n, `package.json` untouched.

**REPRO before (base f9ea4aa9)**, from `evidence/REPRO.md`

```
{"buttonsInput":{"submit":{"label":"login.button","icon":"ti-file-text","iconSlot":"start"},"clear":{"text":"common.back","icon":"ti-arrow-left"}},"submitIcons":0,"backRendered":true,"backIcons":0,"submitText":"login"}
```

**REPRO after (run 1, fresh page)**

```
{"buttonsInput":{"submit":{"label":"login.button","icon":"ti-file-text","iconSlot":"start"},"clear":{"text":"common.back","icon":"ti-arrow-left"}},"submitIcons":2,"backRendered":true,"backIcons":2,"submitText":"login"}
```

**REPRO after (run 2, after reload)**

```
{"buttonsInput":{"submit":{"label":"login.button","icon":"ti-file-text","iconSlot":"start"},"clear":{"text":"common.back","icon":"ti-arrow-left"}},"submitIcons":2,"backRendered":true,"backIcons":2,"submitText":"login"}
```

Note: the eval counts `ngx-decaf-icon, svg`, so each button shows 2 matches for 1 icon (host element + its svg).
Icon present in both buttons, submit icon before label. `iconSlot: 'end'` run: `submitIcons: 2` (icon after label, screenshot shows it).

**Gates**

| Gate | Result | Duration |
|---|---|---|
| `npm run test:fast -- --include='**/crud-form/crud-form.component.spec.ts' --include='**/engine/contract/crud-form-read-hook-contract.spec.ts'` | 2 files, 45 tests passed | not timed |
| `npm run lint` | exit 0, "All files pass linting" | 13 s |
| `npm run test:fast` (whole suite) | exit 0, 477 files passed | 146 s |

Not run (per prompt): build, storybook build, docs.

**Evidence** (`evidence/`): `after-run1-login-submit-icon.png`, `after-run2-login-submit-icon.png` (checked: Back with
arrow, Login with file icon, both before label), `after-iconslot-end-login-submit-icon.png`. Browser session `bug1402`
closed; dev server on 8110 left running (started by someone else, not stopped).

**Frontend report**

- Reference Map: target `crud-form.component.html` submit/back buttons; analog
  `src/lib/components/form-elements/multi-input/multi-input.component.html:121-131` (ngx-decaf-icon projected in
  ngx-decaf-button next to label, no wrapper, no size override). Kit: `ngx-decaf-button` (projected content, base
  `flex items-center gap-2` at `src/lib/components/button/theme.ts:104`), `ngx-decaf-icon`
  (`src/lib/components/icon/icon.component.ts`, decorative `aria-hidden` when no label). Tokens: none added; spacing from the button.
- Deviation from analog: none; the analog's `ti-` name form is used via `[name]` binding of the model value.
- Quality checklist:
  - decoration: verified (no new decoration).
  - states: not applicable (no data-driven view change).
  - accessibility: icon decorative, button keeps the text as accessible name; focus/keyboard unchanged; contrast of icon
    follows the button colour (visible in screenshot). Not checked by audit tool.
  - pointer/labels: unchanged, labels not wrapped at 1280 px.
- Screenshots: BEFORE `before-run1-login-submit-no-icon.png`, `before-run2-login-submit-no-icon.png`; AFTER
  `after-run1-login-submit-icon.png`, `after-run2-login-submit-icon.png`, `after-iconslot-end-login-submit-icon.png`.
  Pairs are the `/login` page at 1280 px, light theme.
- Not visually verified: 390 px width and dark theme were not captured; the keyboard walk was not done. Owner must check:
  `/login` (Back + Login) at 390 px and in dark mode, and a `buttons.clear` read-branch screen (no live route renders it;
  covered by spec only).
- Kit findings: the BEFORE shot shows a stale Vite TS2739 overlay from `src/storyboard/.../storyboard-tutorial.message.ts`
  (pre-existing, reload clears it). Not part of this bug; not ticketed here.
- Test noise seen in the crud-form run: `InternalError [500] No Component registered under ngx-decaf-fieldset` and a
  form-invalid WARN. Logged by existing specs; not checked against base for this change.

**Flagged decisions**

- Decision for review (from planner, kept): no delete-button icon; no story change. Nothing new flagged.

**Not done**

- Artifact not moved to `.history/` (orchestrator does it at close).
- No push.

- implementer: not available
