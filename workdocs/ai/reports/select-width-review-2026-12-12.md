# Select width fix — review, 2026-12-12

Reviewer run (read-only) of the uncommitted change for
`workdocs/ai/artifacts/BUG-12-12-2026-01-select-does-not-fill-column-width.md`, checked against
`workdocs/ai/reports/select-width-2026-12-12.md`. Tests and lint were NOT run (orchestrator owns
them). `AGENTS.md` (owner) and `PERMISSION-ALLOW-CANDIDATES.md` (orchestrator) are outside the
diff and were not reviewed.

## Scope reviewed

| File | Change |
| --- | --- |
| `src/lib/components/form-elements/select/select.component.scss` (new) | `:host { display: block }` (`:11`), `:host:not([class*='w-']) { width: 100% }` (`:15`) |
| `src/lib/components/form-elements/multi-select/multi-select.component.scss` (new) | Same 8-line host contract (`:10`, `:14`) |
| `select.component.ts:79`, `multi-select.component.ts:51` | `styleUrl` wired |
| `select.component.spec.ts:55`, `multi-select.component.spec.ts:43` | `C-host` case |
| Both READMEs (`select:175`, `multi-select:142`) | Gotcha + testing note |

## Claims verified

| Claim | Result | Evidence |
| --- | --- | --- |
| `23dd19e2` is the commit that put the page into a flex layout | Confirmed | `git show 23dd19e2 -- src/app/pages/form-elements/form-elements.page.html`: renderers moved into `<section>`s inside `<div dcf-grid class="dcf-child-width-1-1 dcf-child-width-1-2@l">`; `DcfGridDirective` adds `dcf-grid`; `grid.scss:12` `.dcf-grid { display: flex }`. |
| `dcf-grid` children get no width from the grid | Confirmed | `grid.scss:30-34` only resets margin; `width.scss` `dcf-child-width-*` is set by the page and only on the direct `section` children. |
| The inner `ion-select` was already `display:block; width:100%` | Confirmed | `src/assets/theme/overrides/ionic.scss:562-564`. The missing piece was indeed the host box. |
| File/line map in the implementer report matches the diff | Confirmed | See table above. |

## Findings

| Severity | Finding | File:line | Type | Evidence | Recommendation |
| --- | --- | --- | --- | --- | --- |
| medium | The artifact's causal narrative is not supported. The previous form-elements page had **no** Tailwind CSS grid: the renderers were direct children of the card, and `form-elements.page.scss` is empty. The implementer's own measurement table shows the page field was 527/527 (filled) **before and after**; the defect was only reproduced in a synthetic 300 px flex column. As filed, the bug states a page-visible regression that the evidence does not show. The code fix is still correct as a library host contract. | `BUG-12-12-2026-01...md:19-24` | doc | `git show 23dd19e2^:src/app/pages/form-elements/form-elements.page.html`; `select-width-2026-12-12.md:44-48` | Correct the Cause/Regressing-commit section: the trigger is the new flex/column context exposing a missing host width, not a previous `grid grid-cols-*`; record the owner's actual reproduction path (the page itself measured filled at 1280 and 390). |
| medium | The guard semantics are mis-stated. `[class*='w-']` is a raw substring match over the whole class attribute, not a Tailwind width-utility check: it also matches `shadow-sm`, `overflow-hidden`, `flex-nowrap`, `min-w-*`, `max-w-*`, `nowrap`. A host carrying any of those silently loses the 100% fill. The repo's precedent for this pattern is the namespaced `:not([class*='dcf-width'])` (`width.scss:26`); `w-` is far more collision-prone. The heuristic itself is accepted: no CSS-only token-prefix selector tolerates arbitrary whitespace/newlines in a multi-line `class` attribute. | `select.component.scss:15`, `multi-select.component.scss:14`, `select/README.md:175`, `multi-select/README.md:142` | doc | `grep -rn ":not(\[class" src --include=*.scss` | Keep the rule; fix the wording to "any class containing the `w-` sequence (intended: a `w-*` width utility)" and list the known false positives in the SCSS header and both READMEs. |
| low | The 8-line host contract is duplicated. `DcfMultiSelectComponent` already extends `DcfSelectComponent`; Angular does not share component styles, but either `styleUrl: '../select/select.component.scss'` or one shared partial keeps one source. Optional. | `multi-select.component.scss` | refactor | — | Optional; not a blocker. |
| low | `C-host` proves declared values, not layout. jsdom has no layout, and the `w-44` branch has no Tailwind stylesheet in the test bundle, so it asserts the default is suppressed (`''`), not that an explicit width applies. Acceptable because the browser evidence covers it. | `select.component.spec.ts:55`, `multi-select.component.spec.ts:43` | test | — | Optional: assert `''`/`'auto'` explicitly and point the browser proof in a comment. |
| low | The sibling-controls gap is deferred without a ticket. The report flags `multi-input`, `input`, `password-field`, `date-picker`, `time-picker`, `text-area`, `range` (`select-width-2026-12-12.md:54-74`) but no `TICKET-*` exists under `workdocs/ai/artifacts/`. The repository contract requires deferred findings to become a ticket file. | `select-width-2026-12-12.md:71` | doc | `ls workdocs/ai/artifacts/` | Open one ticket covering the same `w-*`-guarded host contract per component (checkbox/radio stay inline; exclude them by design). |

## Verdict

Code: correct, minimal, matches the component/styling skills (Tailwind geometry only, no ported
CSS, no new class names, README updated). No code change required.

CHANGES REQUESTED

Doc/process only: correct the bug artifact's causal narrative (finding 1), state the guard's exact
semantics in the SCSS header and both READMEs (finding 2), and open the sibling-controls ticket
(finding 5). Findings 3 and 4 are optional.

STATUS: DONE

## Fix round 1

Read-only check of the increment described in `select-width-2026-12-12.md` → `## Fix round 1`.
No tests, lint or browser run (out of scope). No commit exists: `git log -1` is still `23dd19e2`.

Scope check: the diff since the review is documentation only. `select.component.ts`,
`multi-select.component.ts` and both spec files are byte-identical to the reviewed state
(`git diff` shows the same `styleUrl` lines and the same `C-host` body), and the two `.scss` files
differ from the reviewed version only in their comment header — the two rule blocks are unchanged.

| Finding | Status | Evidence |
| --- | --- | --- |
| 1 — unsupported causal narrative | Fixed | `BUG-12-12-2026-01...md:1-4`, `:19-30`: title now says "latent host-width gap, exposed by the new flex layout"; Symptom states the page measured filled at 1280 and 390 (527/527) and that the defect reproduces only in the narrower flex column; the section is retitled "Trigger (not a page-layout regression)" and states the previous page had no Tailwind grid, renderers were direct children of the card, `form-elements.page.scss` empty. Matches `git show 23dd19e2^:src/app/pages/form-elements/form-elements.page.html`. |
| 2 — guard semantics mis-stated | Fixed | `select.component.scss:8-13`, `multi-select.component.scss:7-12`, `select/README.md:175-181`, `multi-select/README.md:142-147`: all four now state raw substring match over the whole `class` attribute, not a Tailwind token check, and list `shadow-sm`, `overflow-hidden`, `min-w-*`, `max-w-*`. The rule itself is untouched. |
| 5 — deferred gap without a ticket | Fixed | `workdocs/ai/artifacts/TICKET-12-12-2026-03-host-width-on-text-like-controls.md`: names the seven controls plus their measured widths, excludes checkbox/radio by design, gives the suggested per-component fix, and carries the resolution instruction (move to `.history/`). Frontmatter matches the existing tickets (`author`/`session`/`date`). |
| 3, 4 — optional | Open by agreement | Not part of this round; still non-blocking. |

Correction to my own finding 2: `flex-nowrap` and `nowrap` do not contain the `w-` sequence and
were wrong examples. The implementer's note is right; the remaining false-positive list is
accurate.

Residual nit, not blocking: each SCSS `@summary` still says "only while the host carries no `w-*`
width utility" a paragraph above the paragraph that states the real substring semantics. The
correction is in the same header; only the shorthand sentence is loose.

Verdict: the three requested findings are addressed and the increment changed no behavior.

REVIEW1: APPROVED
