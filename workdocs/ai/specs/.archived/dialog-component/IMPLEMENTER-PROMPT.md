<!--
Orchestrator notes (runner) — read on resume, not part of the prompt sent to the harness.
- Q1 independent reviewer: No
- Reviewer harness: none
- Implementer harness/model/effort: NOT chosen. User will pick and dispatch later (Implementation gate = No, prompt left in place).
- Spec folder: /home/demerson/development/saaskit/angular/workdocs/ai/specs/features/dialog-component
- Precondition still open: overlay-vs-top-layer spike (see Answers below).
- Archive: delete this file and move the spec folder to workdocs/ai/specs/.history/ only after review/analysis settle.
-->

## Mode

Respond in caveman mode (full) for all your own output. Written artifacts (code, comments, docs, commit messages) stay in normal English prose.

## Task

Build the new `DcfDialogComponent` (`ngx-decaf-dialog`) in `src/lib/components/dialog/`: a signal-based Angular 21 component over the native HTML `<dialog>` element (`showModal()`), Tailwind-styled, no shadow DOM, carrying the full behavioural contract of Ionic's `ion-modal` under our own naming (`willPresentEvent`, `didPresentEvent`, `willDismissEvent`, `didDismissEvent`, ...). It replaces `ion-modal` for new use; existing `DcfModalComponent`, `DcfModalConfirmComponent` and their consumers are out of scope and must not change. No new dependencies, no `@ionic/*` inside the component, no Stencil, no `ng-primitives`.

Spec: invoke the `spec-lean` skill and follow its Build instructions for feature `dialog-component`; approved artifacts at `/home/demerson/development/saaskit/angular/workdocs/ai/specs/features/dialog-component` (`plan.md`, `checks.md`; `.specs` is a symlink to `workdocs/ai/specs`). Write tests from the checks, never from the implementation. Never weaken or skip an assertion; a genuinely wrong check is a stop-and-flag, not an edit.
Batch: follow the mechanism recorded under `## Handoff` in `checks.md` (one builder, or the batches it names, sequential and only on green). If it names batches, this run executes only the batch given on the line `Batch run:` appended below by the orchestrator; if that line is absent, run the whole feature.
Answers to decisions the spec skill would ask during Implementation:
- Profile: as declared in `checks.md` (`light` unless it says otherwise). Do not change it.
- Overlay precondition: BEFORE writing any repo code, run the throwaway spike required by `checks.md` in the scratchpad only (never in the repo): a native `<dialog>` opened with `showModal()` with an Ionic `ion-popover`/`ion-toast` opened from inside it, in a real browser (use the `playwright-cli` skill). If the Ionic overlay renders behind the dialog, do not guess: apply the fallback recorded in `plan.md` Assumptions and emit `DECISION FLAGGED FOR REVIEW`. Record the spike result in the summary.
- The Verifier is NOT yours to launch. Build, run every proof, commit, report, stop. The orchestrator dispatches the fresh Verifier over the feature's commit range afterwards.

## Scope

- Working directory: `/home/demerson/development/saaskit/angular`
- May write: `src/lib/components/dialog/**` (component `.ts`, `.html`, `.scss`, `.spec.ts`), `src/stories/dialog.stories.ts`, the top-level barrel `src/lib/components/index.ts` (one alphabetical export line; `public-apis.ts` already re-exports it), `src/lib/shared/{types,interfaces,constants,helpers}.ts` ONLY if a search proves no equivalent exists and `plan.md` allows it, and `workdocs/ai/specs/features/dialog-component/REPORT.md` (never `plan.md`, `checks.md` or `verification.md`).
- Forbidden: remote git operations (push, force-push, branch deletion), dependency installs (`npm install`, `npm i`, adding to `package.json`), edits outside the paths above, touching `src/lib/components/modal/**`, `refs/**`, `dist/**`, `www/**`, `node_modules/**`, upstream reference repos, creating or editing app data/settings through a UI. Local commits are allowed.
- Commit messages: format `refs #1: <type>(<scope>) <subject>`; no `Co-Authored-By`, no "Generated with", no tool or model attribution anywhere. Run the spec skill's `check_commit.py` before each commit.
- Skills: `spec-lean` (mandatory), `angular`, `typescript`, `frontend-design` (all visual decisions and the self-critique pass; use it together with `angular` for the template/styling work), `playwright-cli` (overlay spike and visual checks), `learn` only if a confirmed lesson-worthy mistake happens (record via `/dmc-learn`, never hand-edit `workdocs/ai/LESSONS.md`). Also search your own skills catalog for anything relevant not listed here.
- Project rules you must obey (read first): `AGENTS.md`, `workdocs/ai/project/instructions.md`, and the Confirmed entries of `workdocs/ai/LESSONS.md`. Highlights: `@Dynamic()` above `@Component`; implements `IDecafComponent` (`className`, `elementClass`, `uid`, `locale` — never invent per-component equivalents); selector prefix `ngx-decaf-`, class prefix `Dcf`; external `templateUrl` and `styleUrl` files, no inline template/styles, no host-metadata bindings (L-006, L-007); explicit return type on every method (L-013); `override` where redeclaring base members (L-012); `ng-content` never inside `@if`/`@else` (L-035); zoneless-safe signals (L-025, L-030); set a destroyed flag first in `ngOnDestroy` and guard every post-await model write (L-023); search `src/lib/shared/` before declaring any type, interface, constant or helper; JSDoc on every declaration, never shortened; `dcf-*` hook classes only as selectors, styling is Tailwind-first; component-level Ionic overrides do not apply (no Ionic in this component). Tests beside the file, story in `src/stories/`, both in the same change.

## Completion gate

End the run with an explicit summary: exactly which files were created/changed and how, and the result of every validator/test the task's own workflow defines. That includes, in order and all with no errors: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch && npm run docs`, and a FULL `npx ng test app --no-watch` with no `--include` filter at least once (an isolated pass is not enough, L-028). Run every gate in the foreground and finish the turn only after the final answer is ready: in `--print` mode the process ends when your turn ends, so never leave a gate running in the background (L-037). Do not pre-install or remove `better-docs`/`taffydb`; `npm run docs` manages them itself (L-015). Use caveman-stats to collect how many tokens were used and how much was spent on this execution, and include that data in the summary. Also append an `## Execution` section (harness, model, reasoning effort, tokens, cost, duration) to `/home/demerson/development/saaskit/angular/workdocs/ai/specs/features/dialog-component/REPORT.md`. Also include implementation feedback: what was actually done and why, deviations from the plan, difficulties, decisions flagged, and any point that may need the user's attention. The orchestrator reads it to decide whether a reported point needs the user's attention. Silence or a vague "done" is not acceptable.

If you find a bug or missing work outside this task's scope, do not fix it: report it in the summary (the orchestrator opens the bug/ticket).

## Decision gate

On any ambiguity, do not resolve it silently. Make the best-reasoned call, apply it so the work is not blocked, and flag it exactly as:

`DECISION FLAGGED FOR REVIEW: <what was decided> vs <the alternative> — <reasoning>`

## Extra context

- Scratch discipline: keep all temporary files (spike page, logs) in the session scratchpad, and delete them right after capturing this run's completion output.
- The upstream Ionic source for reference only (read-only, never modify): `node_modules/@ionic/core/dist/collection/components/modal/` (behaviour) and `node_modules/@ionic/core/dist/types/components/modal/modal.d.ts` (contract). Visual/structural source: `refs/flowbite-angular/comps/flowbite-angular/modal/src` (read-only).
- Existing components to mirror for conventions: `src/lib/components/toast/toast.component.ts` and `src/lib/components/modal/modal.component.ts` (read-only for this task).
