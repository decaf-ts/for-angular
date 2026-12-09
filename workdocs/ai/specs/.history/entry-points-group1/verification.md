# Entry points group 1 verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 140dec4
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | grep proof on `src/math/public-api.ts`, selector, repo-wide upstream names | yes |
| C2 | grep + `test ! -e` | yes |
| C3 | `math-input.component.spec.ts` `exposes the IDecafComponent contract members as signals` | no - asserts `isSignal` for 4 of 8 members (fixed 05a301d) |
| C4 | `math-input.component.spec.ts` `emits the LaTeX value on input`, `receives the dark palette class from NgxMediaService` | yes |
| C5 | grep proof | yes |
| C6 | grep + `test ! -e` | yes |
| C7 | `curve-editor.component.spec.ts` and `curve-interpolation.spec.ts` (20 + 12 tests, same counts as before) | yes |
| C8 | grep `readonly <m> = (model/input/output)` | no - declaration presence only, not its kind |
| C9 | greps on `index.ts`, `theme.ts`, `public-api.ts` | no - `grep -q "theme"` matches any occurrence |
| C10 | `bubble navigation controls` `focuses the bubble, traps Tab, aborts on Escape and restores prior focus` | yes |
| C11 | `bubble accessibility` wrap tests | no - they do not assert `defaultPrevented` |
| C12 | `bubble accessibility` `aborts on Escape and emits aborted` | yes |
| C13 | `restores prior focus on finish`, `on abort`, `on destroy`, `does not focus a disconnected opener` | yes |
| C14 | `! grep NgxStorage` and the three `StoryboardTutorialService` tests | yes |
| C15 | engine (20) and completion (15) specs plus exclusion grep | yes |
| C16 | node/grep proof on `dist/lib` | yes |
| C17 | grep on three story imports | no - claim promised `storybook:build` |
| C18 | full `ng test app` | no - claim promised a baseline comparison |
| C20 | `bubble accessibility` `keeps Shift+Tab from the bubble itself inside the dialog`, `keeps focus on the bubble when no button is enabled` (added after the Verifier; assert focus target and `defaultPrevented`) | yes |
| C19 | `test -f` and negative grep | no - math README and `.storybook`/`AGENTS.md` not covered |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| Shift+Tab escapes the trap when focus is on the bubble itself (initial state) | `storyboard-tutorial.message.ts` keydown: `active === bubble` matches no branch, no `preventDefault` | treat the bubble like "outside" for Shift+Tab; add test | 05a301d - C20 |
| Tab with no enabled button leaks focus out of the dialog | `if (!focusables.length) return;` before `preventDefault` | `preventDefault`, keep focus on the bubble; add test | 05a301d - C20 |
| C11 tests do not assert `defaultPrevented` | the three wrap tests assert only `activeElement` | assert `defaultPrevented` in all three | 05a301d - C11 |
| C3 proves 4 of 8 inputs | `math-input.component.spec.ts` asserts `isSignal` for `className`, `uid`, `locale`, `refreshing` | assert all 8 | 05a301d - C3 |
| C8/C9 presence-greps looser than their claims | greps without kind / any "theme" occurrence | tighten the proofs | 05a301d - C8, C9 |
| C17 and C18 claims exceed their proofs | claim text vs proof lines | reword claims | 05a301d - C17, C18, C19 |
| Two async-race tests of the old NgxStorage service were dropped silently | spec diff vs b61c10d | record the intentional drop in the plan | 05a301d - plan.md Out of scope |
