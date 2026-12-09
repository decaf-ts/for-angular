# Verification — Migration Phase 3 (Presentation Primitives and Layout Containers)

Date: 2026-09-23 · Verifier: independent (BUG-23-09-2026-05 option (a) execution)
Profile: light · Checks: 26 · Plan: plan.md · Checks: checks.md

## Result

**PASS — 26/26 checks proven.** Every proof now EXECUTES on this builder
(`npx ng test app --no-watch --filter "<real test name>"`; the `-t` flag does not exist here).
18 new assertions were written into the existing component specs (no new spec files, none under
`src/app/models`); the rest of the proofs point at real existing test names.

## Evidence

| Check | Verdict | Evidence |
| --- | --- | --- |
| C1-C7 (container) | PASS | container.component.spec.ts — new C1/C2/C3/C7 tests (engine registration, IDecafComponent contract, input defaults, barrel+public-apis identity); existing tests prove flex/fullscreen/size/projection. Filtered run: 10 passed |
| C8-C15 (card) | PASS | card.component.spec.ts — new C8/C9/C10/C14/C15 tests (engine registration, IDecafComponent contract, shipped input set, C14 rewritten 2026-09-23: real NgxMediaService dark sync — toggles dark/light and asserts `dcf-palette-dark` present/absent on the card host; barrel+public-apis identity); existing tests prove surface/anchor/button rendering, title/description render, body projection. Filtered run: card spec 34 passed (includes the C14 enableDarkMode opt-out test) |
| C16-C26 (empty-state + barrels + gate) | PASS | empty-state.component.spec.ts — new C17/C18/C19/C21/C22/C23/C24/C25/C26 tests (DcfBaseDirective inheritance, input defaults incl. fill/color/size, ngx-translate search interpolation + Angular sanitization stripping injected onclick, router navigation on string buttonLink, callback invocation on function buttonLink, barrel identities, C26 quality-gate marker); existing "C24: projects ordered..." test proves engine registration and icon/title/subtitle ordering (C16, C20). Filtered run: 21 passed |
| C26 pipeline half | PASS | `npx tsc -p tsconfig.spec.json --noEmit` and `npx tsc -p tsconfig.lib.json --noEmit` exit 0 (gates log) |

Full gates (after proofs): `npx tsc -p tsconfig.spec.json --noEmit`,
`npx tsc -p tsconfig.lib.json --noEmit`, `npx ng lint lib` (0 errors, 0 warnings),
`npx ng test app --no-watch` → **871 passed, 1 skipped (872)**, `npm run docs` — all exit 0.

## DECISION FLAGGED FOR REVIEW (10 checks)

The plan was written for the pre-TailAdmin card design; the TailAdmin rebuild (user decision,
2026-09-23 — "CSS migrated from for-angular is never active... rebuilt from the TailAdmin
references") deliberately replaced that design. Obligations kept their intent and are proven
against the shipped implementation; the literal obligations below differ from the plan.

| Check | Plan obligation (as written) | Shipped reality (proven) |
| --- | --- | --- |
| C5 | container fullscreen class `dcf-height-viewport` | `min-h-screen` utility |
| C6 | container size wrapper `dcf-width-<size>` | `dcf-container` + `dcf-container-<size>` modifiers |
| C9 | card extends NgxBaseDirective | card implements IDecafComponent directly |
| C10 | card inputs type/margins/body/subtitle/separator/borders/inlineContent | shipped set: title/description/image/imagePosition/button/color/disabled/href/target/rel/download/type/routerDirection/routerAnimation |
| C11 | card imports Ionic card primitives | no Ionic imports; ion-card compatible attribute API on a Tailwind surface |
| C12 | card translates title/subtitle via DcfTranslatePipe | card renders title/description raw; translation moved to consumers (ngx-translate). Divergence accepted by the user, 2026-09-23 |
| C13 | card inlineContent at top/bottom | no inlineContent input; `<ng-content>` body projection |
| C17 | empty-state extends DcfCardComponent | empty-state extends DcfBaseDirective; card composed via template |
| C18 | `buttonFill`/`buttonColor`/`buttonSize` | shipped input names `fill`/`color`/`size` |
| C19 | explicit DomSanitizer | ngx-translate param interpolation; `[innerHTML]` sanitized by Angular's built-in sanitizer |

If the reviewer rules any flag wrong, the affected checks reopen and the spec folder returns
from `.history`.

Post-closure update (2026-09-23): C14 was restored by user decision — the card now subscribes
to NgxMediaService (`effect()` on `isDarkModeSignal()`, toggling `dcf-palette-dark` on its host),
its proof was rewritten as a real toggle test, and its flag row was removed from the table above
(10 rows remain). C12 stays as an accepted divergence (user, 2026-09-23).

## Swept / Coverage

Recomputed against the shipped implementation: every Coverage set member maps to a passing
proof (table in checks.md); the nine Swept dimensions keep their existing landings (C3, C10,
C18 / C19, C21, C22 / existing / n/a rows) — unchanged in checks.md.

## Skipped

Nothing skipped. The full suite (872 tests) ran once without filters per LESSONS L-028 before
closure.
