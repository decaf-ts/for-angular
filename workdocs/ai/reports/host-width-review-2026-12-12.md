# Review — global host width rule (2026-12-12)

Reviewer run for TICKET-12-12-2026-03, against the implementer report
`workdocs/ai/reports/host-width-2026-12-12.md` and the uncommitted diff.
Read-only review; the only write is this file. Tests and lint were not re-run (already
green in the report); the browser checks below used the dev server already running on
port 8110 with the current working tree.

Scope excluded per the prompt: the `AGENTS.md` change (owner's) and
`PERMISSION-ALLOW-CANDIDATES.md` (orchestrator's).

## Findings

| Severity | Finding | File | Type | Evidence | Recommendation |
| --- | --- | --- | --- | --- | --- |
| high | The rule is not delivered to consumers on the documented Tailwind path. `main.scss` is only used by consumers that do not compile Tailwind; Tailwind consumers register `main.no-core.scss` + their own Tailwind entry instead. One real consumer does exactly that, so the defect stays open for it. | [src/assets/main.scss:16-39](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/assets/main.scss), [For Developers.md:308-310](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/tutorials/For%20Developers.md), [cleancrew angular.json:52-58](file:///home/demerson/development/saaskit/cleancrew/angular.json), [cleancrew tailwind.css:1-2](file:///home/demerson/development/saaskit/cleancrew/src/tailwind.css) | code-change | Docs: Tailwind consumers register `@decaf-ts/for-angular/assets/main.no-core.scss`; `main.scss` is only for consumers without Tailwind. `cleancrew` loads `src/tailwind.css` + `main.no-core.scss` and never `main.scss`. The report's claim "every consumer of the library gets it without extra wiring" (`host-width-2026-12-12.md:53`) is false for that path. | Move the rule to `src/assets/main.no-core.scss` (already `@use`d by `main.scss:14`), which makes one source reach both documented paths; update `host-width.spec.ts` to read that file. |
| high | `display: block` is now gated by the `w-` guard. Previously `select`/`multi-select` had an unconditional `:host { display: block }` and guarded only `width: 100%`. A host with an explicit `w-*` utility therefore becomes `inline` outside flex/grid parents, and the width utility is inert. Verified in the browser: `ngx-decaf-select.w-44` in a plain block parent computes `display: inline`, `width: 176px` from the utility, but `getBoundingClientRect().width === 0`. | [src/assets/main.scss:28-39](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/assets/main.scss) | code-change | Browser probe on the running app (block parent, unknown upgraded element): `class="w-44"` → `display: inline`, used width 0. The same element as a flex item computes `block` only because flex items are blockified (charts toolbar, 176/224 px) — that does not protect a block context. Report decision 2 ("a host with `w-*` still becomes a block", `host-width-2026-12-12.md:82-85`) does not match the implemented rule. | Keep `display: block` unconditional for the nine tags and guard only `width: 100%` (two rules), restoring the previous select/multi-select contract. |
| high | Because the rule is unlayered, it beats Tailwind utilities that set `display`. A control that used `class="hidden"` to hide is now visible. Verified in the browser: fresh `ngx-decaf-input` with `class="hidden"` computes `display: block`. This is new for the seven controls that previously had no host rule (`select`/`multi-select` already had an unlayered `:host` rule, so they were already affected). | [src/assets/main.scss:28-39](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/assets/main.scss) | code-change | Browser probe: `ngx-decaf-input class="hidden"` → `display: block`; `.hidden{display:none}` exists only in the utilities layer of `src/assets/core.css`, which unlayered rules override. | Place the rule in `@layer base`. Utilities (`.hidden`, `w-*`, `flex`, `md:hidden`) then win by layer order, the `[class*='w-']` substring guard becomes unnecessary, and the false positives (`shadow-sm`, `overflow-hidden`, `min-w-*`, `max-w-*`) disappear. Verify layer order in both consumer paths (core.css already ships `theme`/`base`/`utilities`; the Tailwind entry declares the order). |
| low | The other seven affected components' READMEs are not updated. Only `select` and `multi-select` document the new host contract, although host behavior changed for `input`, `password-field`, `date-picker`, `time-picker`, `text-area`, `range` and `multi-input`. | [form-elements READMEs](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements) | doc | Repo convention: a component README is updated in the same change whenever its behavior or gotchas change. `grep` for the host-width phrasing finds only the select and multi-select READMEs. | Add the host-width gotcha (and the new global rule's location) to each affected README, or centralize the statement and link it from each. |
| low | The ticket was resolved in place instead of being archived. The ticket itself requires the resolving change to move it to `.history/`. | [TICKET-12-12-2026-03:32-35](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/artifacts/TICKET-12-12-2026-03-host-width-on-text-like-controls.md) | doc | The file still lives under `workdocs/ai/artifacts/` with an appended `## Resolution` section. | Move it to `workdocs/ai/artifacts/.history/` in the completing change, or let the orchestrator's archive step own it explicitly. |
| nit | The shared spec only locks the rule's text (labels present, `display`/`width` declared, guard on each selector). It cannot observe geometry, and it will need a path change with any move of the rule. | [host-width.spec.ts:27-52](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/host-width.spec.ts) | test | jsdom has no layout; the spec reads `src/assets/main.scss` from `process.cwd()`. | Acceptable as a shape lock. Keep it reading the same file the rule actually lives in (see first finding). |

## Checks performed

- `main.scss` content and its `@use` chain (`core.css`, `main.no-core.scss`).
- Consumer wiring: the two `ew-frontend` apps `@use` `main.scss`; `cleancrew` registers
  `main.no-core.scss` + `tailwind.css` only.
- Served CSS: the grouped rule is present in the running app and is the only selector matching
  `ngx-decaf-select`; `.w-44{width:calc(var(--spacing) * 44)}` is present.
- Computed-style probes on `localhost:8110/features/charts` (flex context, `block` + 176/224 px)
  and on synthetic hosts in a plain block parent (guard and `.hidden` cases). The synthetic
  *div/parent* elements were removed after measuring.
- Component selectors: all nine tags in the rule match real component selectors; checkbox and
  radio are absent as intended.
- Documentation: the consumer wiring tutorial, the two affected READMEs, the implementer report
  and the ticket.

## Conclusion

The measurements and the flex-context behavior in the report are reproducible, and the
`.w-44`/`.w-56` toolbar widths hold there. Three defects block the change: the rule never reaches
Tailwind consumers, `display: block` regressed for guarded hosts, and the unlayered rule now
overrides `display` utilities such as `.hidden`. The first and third are fixed by moving the rule
to `main.no-core.scss` and `@layer base`; the second by splitting the two declarations.

CHANGES REQUESTED

STATUS: DONE

## Fix round 1

Increment reviewed (read-only, no tests run): `main.no-core.scss`, `multi-input.component.scss`,
`host-width.spec.ts`, the nine READMEs and the ticket content.

### High findings, re-checked

| # | Previous finding | Result |
| --- | --- | --- |
| 1 | Rule not delivered to Tailwind consumers | Fixed. The rule now lives in [main.no-core.scss:180-205](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/assets/main.no-core.scss), which `main.scss` @uses and Tailwind consumers register directly. `main.scss` carries no copy (`grep` clean), so one source reaches both documented paths. |
| 2 | `display: block` gated by the `w-*` guard | Fixed. `display: block` is unconditional for the nine tags; no `:not(` guard remains. A `w-*` host stays a block and only its width changes. |
| 3 | Unlayered rule beat `display` utilities (`.hidden`) | Fixed. Rule is inside `@layer base`. Verified in the served bundle (`http://localhost:8110/styles.css`): layer order is fixed at first appearance (`properties` → `theme` → `base` → `components` → `utilities`), and both `.hidden { display: none }` and `.w-44 { width: calc(var(--spacing) * 44) }` sit in the `utilities` layer, so they win over `base` regardless of source order. Same holds on the `cleancrew` path, where the Tailwind entry declares `@layer theme, base, components, utilities;` before `main.no-core.scss` is loaded. |

### Follow-on change

Removing the unlayered `:host { display: block }` from [multi-input.component.scss](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/multi-input/multi-input.component.scss) is correct: component styles are unlayered and would have kept `class="hidden"` from hiding that tag. The global base rule covers the tag. Grep over `src/**/*.html` finds no `inline`/`flex`/`hidden`/`block` class on any of the nine hosts that would now interact unexpectedly.

### New guard

[host-width.spec.ts:62-75](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/host-width.spec.ts) locks the rule's location, layer, tag list, the absence of a class-name guard, and the absence of offending `:host` display rules.

### Non-blocking notes

| Severity | Note | File |
| --- | --- | --- |
| nit | The offender scan keys on `<dirname>/<dirname>.component.scss`, so it does not see `error.component.scss` (`ngx-decaf-field-error`), which still carries an unlayered `:host { display: block }`. That tag is not one of the nine and its shape is intentional, so the fix is unaffected; the test's stated claim ("no component-scoped `:host` display rule shadows utilities") is narrower than its title suggests. | [error.component.scss:3-7](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/error-message/error.component.scss) |
| nit | The select README's Testing paragraph still says "suppressed by a `w-*` utility"; the contract is now layer precedence plus an unconditional block. Wording only. | [select README](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/select/README.md) |
| nit | The ticket's verification block still shows the pre-fix round (3 files / 125 tests), not the fix-round run (4 files / 154 tests). | [TICKET-12-12-2026-03](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/artifacts/TICKET-12-12-2026-03-host-width-on-text-like-controls.md) |

The three blocking findings are resolved and the increment is internally consistent. Browser
re-measurement was not repeated (the Playwright browser profile was locked by another session);
the served CSS was inspected directly and confirms the layer order the fix depends on.

REVIEW1: APPROVED
