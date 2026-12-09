<!-- ORCHESTRATOR NOTES (do not act on this block)
Q1 (independent reviewer): No
Reviewer harness: none
Harness: claudez | Model: opus (backing glm-5.4) | Effort: high
Spec folder: /home/demerson/development/saaskit/angular/workdocs/ai/specs/features/camera-scanner
Batch: all
-->

# Task: implement the camera-scanner spec

Respond and write your own output in caveman mode (terse, all technical facts kept). Code, comments, docs, commit messages are English.

Repository (working directory): `/home/demerson/development/saaskit/angular`. Current branch is the owner's new feature branch; stay on it.

Implement the spec. Read, in order: `workdocs/ai/specs/features/camera-scanner/plan.md` (approved, binding) and `checks.md` (39 checks, each with its proof). Do not write a new plan. The plan's `Sources` (lwa scan page, aeon qrcode-reader, cleancrew kiosk panel) are non-binding references to copy logic from; read them for the scanner logic (lwa `src/app/pages/scan/*`, path in plan `Sources`).

Process: follow `spec-lean` build phase. Tests come from the checks, not from the code: every test title starts with `[C<n>]` so the proof line `✓ [C<n>]` appears in the verbose run. Commit locally in small commits (conventional style, English, no AI/tool attribution, no Co-Authored-By). Before each commit run what `checks.md` lists as `Build:`.

## Skills to use (invoke them via the Skill tool)

`decaf-angular-component`, `decaf-angular-styling`, `decaf-angular-storybook`, `decaf-angular-testing`, `angular`, `typescript`, `frontend-design`, `accessibility-audit`. Also search your own skill catalog for anything else that fits. Repo skills live in `workdocs/ai/skills/`; read `AGENTS.md` first. Do NOT modify any file under `workdocs/ai/skills/`.

## Scope

Allowed to create or edit:
- `src/camera/**` and `src/scanner/**` (components, `theme.ts`, README, specs, `ng-package.json`, `public-api.ts`)
- Storybook stories for both under `src/stories/**`
- `src/assets/i18n/en.json`, `src/assets/i18n/pt.json` (keys `camera.*`, `scanner.*` only)
- `package.json`, `package-lock.json`: ONLY to add `@zxing/ngx-scanner@^21.0.0` and `@zxing/library@^0.21.3` as optional `peerDependencies` (+ `peerDependenciesMeta.<name>.optional = true`) and as `devDependencies`. Run `npm install --save-dev` for these two, then move/add the peer entries. Never add them to `dependencies`.
- `tsconfig.lib.json`, `workdocs/jsdocs.json` (register `src/camera`, `src/scanner`)
- this spec folder: `checks.md` (append only, Handoff lines), `REPORT.md`

Forbidden: any other dependency install; remote git (push, fetch, pull); editing outside the list above; switching or deleting branches; touching `angular-lib` or any other repository; starting a dev server on port 4200 or any server (run `ng test`/`build` only; Storybook story is written, not served); reading `.env` or any credentials; unrelated formatting changes. Other files in the working tree are modified by the owner: never revert or stage them (`git add` only your own paths).

## Gates

1. Run only through package.json scripts: `npm run build:lib`, `npm run lint`, and the `Run unit:` command in `checks.md` (see lessons in `workdocs/ai/LESSONS.md`; include spec files by exact glob if the builder bundles non-spec files).
2. Completion gate: finish only when every check proof passes. Run `python3 /home/demerson/.claude/skills/spec-lean/scripts/check_proofs.py camera-scanner --root .` and fix until it is green, or say precisely which checks fail and why.
3. Then write `workdocs/ai/specs/features/camera-scanner/REPORT.md`: files created/changed, check results, deviations from the plan, difficulties, tokens/cost via `caveman-stats`, and every decision flagged. Do not ask questions mid-run; the final message is a short summary pointing at REPORT.md.
4. Decision gate: on any ambiguity, choose the best-reasoned option, apply it, and record `DECISION FLAGGED FOR REVIEW: <decided> vs <alternative> — <reasoning>` in REPORT.md.
5. Cleanup: delete any scratch files you created outside the repo when done. Do not delete `IMPLEMENTER-PROMPT.md`.
6. Real camera hardware cannot be verified; say so in REPORT.md. Mock `navigator.mediaDevices` in specs.
