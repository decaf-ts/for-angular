# Planner report — baseline failures (BUG-21-12-2026-11)

One-line report: route bug, playbook small-fix, reproduced 4/4 (two scoped runs), causes: math-keyboard.scss fixed font-size violates C14 / crud-field spec asserts removed `w-11` switch track / terminal bundle-isolation spec lacks xterm optional peers and still expects `/agent` cross-entry import, decision: fix each at its owning layer (scss token, two spec alignments), files: 3, score: 2/10, commit: `d87b5f0`, regression test: not needed (existing failing tests are the proof).

- Route: bug (`workdocs/ai/artifacts/BUG-21-12-2026-11-full-suite-baseline-failures-tokens-crud.md`), case-derived; one bug for the four baseline failures with three root causes.
- Playbook: `small-fix` (planner fixes in same run; no implementer prompt).
- Task folder: `workdocs/ai/tasks/BUG-21-12-2026-11-full-suite-baseline-failures-tokens-crud/` (`REPORT.md`, `REVIEWER-PROMPT.md`, `evidence/`).
- Causes:
  1. `src/lib/tokens.spec.ts` C14 — `src/assets/theme/utils/math-keyboard.scss` (added in `020f6e09`) used `font-size: 1.5rem`; changed to `var(--text-xl)`.
  2. `src/lib/components/crud-field/crud-field.component.spec.ts` — test searched the switcher track by `w-11`, removed by `d551c44a`; now searches `h-(--dcf-control-height)`.
  3. `tests/package/bundle-isolation.spec.ts` (2 tests) — terminal FESM dynamically imports `@xterm/xterm` and `@xterm/addon-fit` (optional peers, `eca5c181b`/`ee65dcd69`) but `FEATURE_SPECIFIERS['./terminal']` and `OPTIONAL_PEER_PACKAGES` omitted them; and `b0e8fe14` moved the pipe import to root so `CROSS_ENTRY_SPECIFIERS['./terminal']` is now `[]`.
- Files changed: `src/assets/theme/utils/math-keyboard.scss`, `src/lib/components/crud-field/crud-field.component.spec.ts`, `tests/package/bundle-isolation.spec.ts`.
- Commit: `d87b5f0` (only these three paths). Task folder, bug artifact and this report left uncommitted.
- Proof: base `4f859390` 4 failures; head `d87b5f0` scoped run 4 files / 219 tests passed, `rtk proxy npm run lint` passes, `npx tsc -p tsconfig.spec.json --noEmit` exit 0, `npm run check:lib-css` still fails on pre-existing stale `src/assets/core.css` (unrelated, tailwind scans `src/lib/**/*.{html,ts}`).
- Bundle-isolation check (owner question): consumer without `@xterm/xterm`/`@xterm/addon-fit` cannot bundle `@decaf-ts/for-angular/terminal` — esbuild fails with `Could not resolve "@xterm/xterm"` / `Could not resolve "@xterm/addon-fit"`, because the FESM keeps bare dynamic `import()` specifiers; succeeds only when both are externalized (same pattern as optional `mathlive` and `@bwip-js/browser`). Evidence: `evidence/xterm-consumer-check.txt`.
- Open owner questions: whether the xterm-needs-externalization behavior is acceptable (follows existing optional-dynamic-import pattern) or should be documented/configured in consumer setup; pre-existing stale `src/assets/core.css` from `d551c44a` (outside the four failures) maybe needs `npm run build:lib-css`.
- Documented symbols changed: none (no JSDoc/TSDoc-bearing symbol changed; only scss declaration and spec assertions).
- Tokens: planner input/output not available; implementer n/a (small-fix).
- Flagged decisions: none.

STATUS: DONE
