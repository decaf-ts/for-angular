# REPORT - BUG-14-12-2026-03 toast renders behind the modal overlay

**Base commit:** 05ef0db1ce972f4c53927100fac95221d475d932

Source artifact: `workdocs/ai/artifacts/BUG-14-12-2026-03-toast-renders-behind-modal-overlay.md` (open, still applicable).

## Route

Bug (classification rule 3: it is a fix). The open BUG file is the source; no new artifact written.

## Playbook

bug-fix (`/home/demerson/.claude/skills/skt-teams/references/playbooks/bug-fix.md`)

## Still applicable?

Yes. Nothing changed the toast stacking since the artifact was written:

- `git log -S "z-index: 20000" -- src/lib/components/toast/` returns only `c116919a chore(merge): sync src/lib with i18n union`, the commit that brought the rule in. No later commit touches it.
- `git log` of `src/lib/utils/NgxToast.ts`, `src/lib/components/toast/` and `src/lib/engine/NgxRenderingEngine.ts`: no commit after the artifact date (2026-12-14) and none about stacking.
- Reproduced at the base, 2/2, in a real Chromium (`evidence/REPRO.md`).

## Reproduction

`evidence/REPRO.md`: reproduced 2/2 on `/features/user-request` (real `ngx-decaf-modal` + real `getNgxToast()` toast).
Broken state in both runs: toast container `z-index: 20000`, `ion-modal` `z-index: 20002`, hit-test at the toast
centre lands inside `ion-modal` (`hitInsideToast: false`, `hitInsideModal: true`); `evidence/before-run1.png`,
`evidence/before-run2.png` show the toast dimmed under the backdrop.

## Hypotheses

- **H1 (artifact): z-index stacking between the toast host and Ionic overlays. KEPT, confirmed.**
  `src/lib/components/toast/toast.component.scss:12` sets `.dcf-toast-container { position: fixed; z-index: 20000 }`.
  Ionic 9.0.14 gives every overlay inline `z-index: 20000 + overlayIndex`
  (`node_modules/@ionic/core/dist/esm/ion-modal.entry.js`; counter in
  `node_modules/@ionic/core/dist/esm/overlays-IKvNe-3C.js:298`, `lastOverlayIndex++`, starts at 1, never decremented).
  Runtime: modal 20002 vs toast 20000, toast loses in every run.
- **H2: an ancestor creates a stacking context that traps the toast (`ion-app` / `ngx-decaf-shell` with z-index or `contain`). DROPPED.**
  Runtime chain of the toast container: `div(fixed,z=20000) > div(static,auto) > ngx-decaf-shell(static,auto,contain none) > app-root(static,auto) > body`. No stacking context; the comparison happens at the root.
- **H3: the toast is attached to the wrong container (`ngx-decaf-shell` vs `body`). DROPPED as cause, secondary factor.**
  `NgxRenderingEngine.attachHost` (`src/lib/engine/NgxRenderingEngine.ts:1071-1077`) puts the host in `ngx-decaf-shell`;
  Ionic moves the modal to `body` (later in DOM). DOM order decides only a tie; 20000 < 20002 is not a tie. Moving the host
  would also break the owner decision of 2026-11-25 (hosts attach to `ngx-decaf-shell` first).
- **H4: Ionic present order / the toast never presents. DROPPED.** The toast is in the DOM with its text and a 600x62 box at
  `[340,642]`; the screenshot shows it painted under the backdrop.

Cause: the toast's fixed z-index (20000) sits at the bottom of Ionic's overlay band (20000 + n, n >= 1), so any presented Ionic overlay paints over it.

## Decision

Proposals in `evidence/PROPOSALS.md` (P1 local z-index, P2 host placement / computed z-index, P3 native top layer via `popover`).

### Round 2 (current): P1' — `z-index: 50000` on `.dcf-toast-container`

Owner requirement (2026-12-14): toasts render ABOVE the 40000 blocking spinner. The `zIndex`/container option on `getNgxToast().create()` stays out (owner accepted).

Choice between P1' (a value above 40000) and P3 (native top layer), on the evidence:
- Spinner: `src/lib/components/loading/loading.component.scss:12`, `z-index: var(--z-index, 40000)` on a fixed full-viewport host. P1' at 50000 sits above it by default; both stay plain z-index, same mechanism as the analog.
- Ionic: overlays use `20000 + overlayIndex` (counter never decremented). At 50000 the counter would need about 30000 overlays in one page session to win: far out of any real session. Mark the ceiling with a `ponytail:` comment.
- Attach rule (owner, 2026-11-25): hosts stay in `ngx-decaf-shell`. P1' needs no DOM move; P3 does not either, but adds `popover="manual"`, `showPopover`/`hidePopover` tied to present/dismiss and the 250 ms exit animation, UA popover style resets, an inline-mode guard, a feature check plus fallback (which still needs P1's z-index), and jsdom stubs in specs (`showPopover` absent in jsdom 28.1.0).
- Rubric: same boundary (the toast stylesheet), blast radius 1 declaration vs ~3 files of lifecycle code, same Chromium proof, smallest diff. P1' wins.

Known limits of P1' (accepted): a consumer that raises the spinner through `--z-index` above 50000, or any third-party overlay above 50000, still covers the toast; P3 would not have that limit. A fullscreen offcanvas in the top layer (`src/lib/components/offcanvas/offcanvas.component.ts`, `popover="manual"`) paints over the toast under both P1 and P1' (top layer beats every z-index); P3 would put a later toast above it. Neither is in this bug's scope.

Implementation: a fix round on top of `bfb66150` (new commit): change `30000` to `50000`, update the SCSS comment (above the spinner at 40000) and the README line accordingly.

DECISION FLAGGED FOR REVIEW: P1' `z-index: 50000` vs P3 native top layer — P1' is one value change on top of bfb66150 and matches the spinner analog; P3 only if toasts must also beat a fullscreen offcanvas or a consumer-raised spinner `--z-index`.

### Round 1 (rejected): P1 — `z-index: 30000`

Was: raise the container above Ionic's band and BELOW the 40000 spinner, keeping the base relation where the spinner covers the toast. Implemented as `bfb66150`.
Rejected by the owner (2026-12-14): toasts must render ABOVE the 40000 blocking spinner, not below it.
Evidence at `bfb66150` (`evidence/probe-spinner-modal-toast.js`, `evidence/round1-head-spinner-run1.json`, `.png`): `spinnerZ: "40000"`, `toastZ: "30000"`, hit lands on `DIV.dcf-loading-backdrop`, `hitInsideToast: false`: the toast is under the spinner. The Round 2 implementer and reviewer rerun this probe and expect `hitInsideToast: true`.

Round-1 rejections still hold: P2 (moving the host to `body` breaks the 2026-11-25 attach decision and theme inheritance; a computed `max+1` is a snapshot that loses to any overlay opened after the toast and couples to Ionic's inline-style detail).

## Order and batches

Sequential, one implementer, no batches.

## Complexity

- Score: 2
- Justification: round 2 changes one value in `src/lib/components/toast/toast.component.scss` plus the README line (2 files, already touched by bfb66150), 0 one-way doors, no API change; regression risk limited to toast-vs-spinner/offcanvas stacking, proven by the Chromium probes (`evidence/probe-measure-stacking.js`, `evidence/probe-spinner-modal-toast.js`).

## Baseline gates (base 05ef0db1)

- `npm run test:fast -- --include='lib/components/toast/**/*.spec.ts' --include='lib/utils/NgxToast*.spec.ts'`: 2 files, 33/33 passed (wall 25 s).
- `evidence/REPRO.md` probe: broken state 2/2 (above).

## Tokens

- planner: not available (this subagent harness exposes no per-run token count).

## Implementation

**Implementer:** delegate (this session), branch `task/BUG-14-12-2026-03`.

### Files changed

- `src/lib/components/toast/toast.component.scss`: `.dcf-toast-container` `z-index: 20000` to `30000`; added a comment on the Ionic band (`20000 + overlayIndex`), the spinner at 40000, and a `ponytail:` note (ceiling ~10000 overlays per page session, upgrade path: native top layer via `popover`). `.dcf-toast-inline` (`z-index: 1`) untouched.
- `src/lib/components/toast/README.md`: one gotcha line on the stacking band.
- Documented symbols: none (SCSS only, no TS symbol changed).

### Commits

- `bfb66150 DECAF-26 fix(toast): raise container z-index above Ionic overlays` (Status: in review).
- No test commit (see Deviations).

### Test result

- `npm run test:fast -- --include='lib/components/toast/**/*.spec.ts' --include='lib/utils/NgxToast*.spec.ts'`: 2 files, 33/33 passed, 25.9 s wall (baseline 33/33).

### REPRO before / after (`evidence/REPRO.md` steps 2-6, playwright-cli session `bug03`)

Before (base 05ef0db1, run1): `"modalZ":"20002"`, `toastContainerChain` first entry `div[pos=fixed,z=20000,contain=none]`, `"hitInsideToast":false,"hitInsideModal":true`.

After run1 (`evidence/after-run1.png`, `evidence/after-run1.json`):
```
"modalParent": "BODY", "modalZ": "20002", "modalOpen": true,
"toastContainerChain": ["div[pos=fixed,z=30000,contain=none]", ...],
"toastRect": [340, 642, 600, 62],
"hit": "DIV.toast-message text-gray-500 dark:text-gray-400",
"hitInsideToast": true, "hitInsideModal": false
```

After run2 (`evidence/after-run2.png`, `evidence/after-run2.json`): identical values to run1 (`z=30000`, `hitInsideToast: true`, `hitInsideModal: false`).

Extra check: 390 px light, `evidence/after-390-light.png`, `hitInsideToast: true`, `hitInsideModal: false`.

### Deviations

- No failing test first (playbook step 1). Reason: jsdom does not paint and the z-index lives in the component SCSS; asserting a computed `z-index` string in jsdom is not proven to resolve the stylesheet. REPRO.md is the check. Not verified that jsdom resolves the value, so no spec written.
- Visual AFTER limited: 1280 px light (2 runs) and 390 px light (1 run). Not taken: 390 px dark, 1280 px dark, keyboard walk. Not visually verified for dark mode: owner to check toast over open modal in dark theme.
- BEFORE shots from the base (`evidence/before-run1.png`, `before-run2.png`, 1280 px light).

### Frontend report

- Reference Map: target `src/lib/components/toast/toast.component.scss:5-13`; analog `src/lib/components/loading/loading.component.scss:9-12` (`z-index: var(--z-index, 40000)`); no kit primitive used (one-line token-free CSS value, consistent with the analog's numeric band); repo rules applied: `decaf-angular-styling` (SCSS only, no new class), `decaf-angular-component` (README gotcha, folder README kept current).
- Deviations from the analog: the toast uses a literal `30000` and no `var(--z-index)`. Reason: the planner decision P1 and no consumer asked for a tunable value. DECISION FLAGGED FOR REVIEW already in REPORT Decision.
- Quality checklist: decoration: not applicable (no visual style change); states: not applicable (no new state); accessibility: not checked (no markup or colour changed; contrast unaffected); keyboard: not checked.
- Screenshots: `workdocs/ai/tasks/BUG-14-12-2026-03-toast-renders-behind-modal-overlay/evidence/` (before-run1.png, before-run2.png, after-run1.png, after-run2.png, after-390-light.png). Not visually verified: dark mode (both widths), keyboard walk.
- Kit findings worth a ticket: none.
- Flagged decisions: none new beyond the planner's P1 vs P3 flag.

### Tokens

- implementer: not available (this harness exposes no per-run token count).

STATUS: DONE

### Fix round 1

Owner rejected 30000: toasts must paint above the 40000 spinner. Decision P1' (`## Decision` Round 2): `.dcf-toast-container` `z-index: 50000`. No zIndex/container option added.

Commits on top of `bfb66150` (one per file, not amended):
- `f3e170d1 DECAF-26 fix(toast): raise container z-index above the loading spinner`: SCSS 30000 -> 50000, comment (Ionic `20000 + overlayIndex`, spinner `var(--z-index, 40000)`) and ponytail note (ceiling: consumer `--z-index` or third-party overlay above 50000; ~30000 overlays per session; upgrade: popover top layer).
- `d44bd0ad DECAF-26 docs(toast): state the 50000 stacking band in the README`: README gotcha 30000 -> 50000, above the spinner. No `30000` left under `src/lib/components/toast/` except the overlay-count number in the ponytail note.

REPRO (`evidence/REPRO.md` steps 2-6, modal opened, 2 runs, reload between):
run1: `modalZ` "20002", toast container `div[pos=fixed,z=50000,contain=none]`, `hitInsideToast`: true, `hitInsideModal`: false (`evidence/after-run1.json`, `after-run1.png`)
run2: identical (`evidence/after-run2.json`, `after-run2.png`)

Spinner probe (`evidence/probe-spinner-modal-toast.js`, 2 runs, reload between):
run1: `spinnerFound`: true, `spinnerZ`: "40000", `toastZ`: "50000", `hitInsideToast`: true, `hitInsideModal`: false, `modalZ` "20002" (`evidence/after-spinner-run1.json`, `after-spinner-run1.png`)
run2: identical (`evidence/after-spinner-run2.json`, `after-spinner-run2.png`)

Note: a first REPRO attempt in this round skipped the open-modal probe and was discarded; the rows above are the valid reruns.

Gates:
- `npm run test:fast -- --include='lib/components/toast/**/*.spec.ts' --include='lib/utils/NgxToast*.spec.ts'`: 33/33 passed, 24.4 s wall.
- jsdom step 1 check: not applicable (no new test; the round-1 reason still holds, jsdom does not paint).
- Visual: 1280 light and 390 light (round 1 shot); dark mode and keyboard walk still not verified.

Tokens: fix round 1 implementer: not available (no per-run token count exposed).

STATUS: DONE
