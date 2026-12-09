# Handoff — Artifact Queue Resume (after fieldset hydration, relations and tsconfig)

**Updated:** 2026-09-22 (second session of the day)
**Branch:** `refs#1_newEngine`
**Next focus:** land the uncommitted work by topic, then resume the artifact queue (tickets).

## Goal of next session

Commit the uncommitted work by topic (the user decides when; this session committed nothing, by
user instruction), then dispatch the remaining tickets: TICKET-04 (crud-field), Round B
(`PROMPT-lote-final.txt`) and Round C (BUG-01 docs).

## Current state

| Gate | Result (last run) |
|---|---|
| `npx tsc -p tsconfig.lib.json --noEmit` | PASS |
| `npx ng lint lib` | PASS |
| `npx tsc -p tsconfig.spec.json --noEmit` | FAIL, only in the user's untracked WIP: `src/lib/components/dropdown/dropdown.component.spec.ts` and `src/lib/components/primitives/image/image.component.spec.ts` still import `Skt*` names (now `Dcf*`) and use `jest` |
| `npx ng test app --no-watch` | Blocked by the same two specs. Last full green run before them: 755 passed / 1 skipped |
| `npm run docs` | Not run, known-failing (BUG-22-09-2026-01) |

The user owns `dropdown/`, `image/`, `model.page.html` and the commits `51d9b7e` and earlier
(theme-toggle, card, list-view). Do not touch or report those as bugs.

## Completed this session (all uncommitted)

| Work | Files | Notes |
|---|---|---|
| BUG-05 + BUG-11 fixed and archived | `src/lib/engine/NgxRenderingEngine.ts` (+spec), `src/lib/components/fieldset/fieldset.component.{ts,html}` (+spec C22) | Two root causes. (1) `applyToInstance` threw on the getter-only `activeFormGroup`, which aborted `hydrate` before `children`; it now skips getter-only accessors. (2) The fieldset had no `session`/`formId` inputs, so depth-2 fields got no form controls; it now forwards both, like crud-form. Both files moved to `workdocs/ai/artifacts/.history/`. |
| BUG-08 CREATE fixed | `src/app/models/{DemoModel,UserModel}.ts` (+`DemoModel.spec`), `src/app/ram/seed.ts` | Nested entities are now `@oneToOne` relations (`DemoModel.category`, `DemoModel.user`, `UserModel.category`). `enforceDBDecorators` only runs root handlers by design. The cross-model `@eq` validators were replaced by a form-level `equals: 'user.secret'` prop on `DemoModel.password` (user decision b). The seed references categories by pk with a cast; the user said to leave the seed as is. |
| UPDATE Date round-trip | `src/lib/engine/SessionRamAdapter.ts` (+spec) | The snapshot JSON lost `Date` types, so every update after a reload failed with `createdAt - Invalid type` (Categories too). It now uses a tagged `$date` replacer/reviver. **Not yet browser-verified.** Old snapshots need `localStorage` cleared once. |
| Menu | `src/app/app.component.ts` (+spec) | DemoModel removed (layout showcase only). The menu is Dashboard, Categories, Users. `UserModel` regained upstream's `@uilistmodel` plus `@uilistprop` uid/title. |
| tsconfig mirrors for-angular | `tsconfig.json`, backup `tsconfig.angular21.json.bak` | Reason: `useDefineForClassFields`. ng-packagr (lib build) never forces it, so ES2022 defaulted it to true. Kept `strictTemplates: true` (user). Dropped upstream `typeRoots` (it hides `vitest/globals`). Restoring the modern config after the port is TICKET-22-09-2026-09. |
| Cleanup | repo root | Deleted the consumed prompts: ticket-02, ticket-06, ticket-07, bug-07, bug-05, bug-08. |

## Decisions (do not re-litigate)

- DemoModel is only a layout showcase: kept out of the menu.
- The seed is a known hack: leave it. Seeded users 1/2 have no category, so their UPDATE form
  blocks on `user.category.name` required. That is expected.
- Cross-model validators do not coexist with `@oneToOne`: the match stays form-level.
- tsconfig stays upstream-mirrored until the port ends (TICKET-22-09-2026-09).
- TICKET-22-09-2026-08 (ion-text to span) is NOT the same as BUG-08; it is still open and separate.

## Pending (in order)

1. **Verify the UPDATE fix** once `ng test` compiles. Run the full chain, then in the browser
   (`npm start`): clear `localStorage`, reload, UPDATE a Category and DemoModel 77-style records
   (create one with a full nested chain first). If it passes, move `BUG-22-09-2026-08.md` to
   `.history/`. Its remaining open note is `agree` string vs checkbox boolean, still awaiting the
   user's symptom; move that to its own artifact if the user confirms.
2. **Commit by topic** (ask first; stage by path; `refs #1:` prefix; no AI attribution):
   engine/fieldset hydration (BUG-05/11), models + seed + menu (BUG-08), SessionRamAdapter dates,
   tsconfig + backup + TICKET-09, artifacts (BUG-08 edit, `.history` moves, TICKET-08 new),
   plus the leftovers from the earlier session: design-type parity, SessionRamAdapter alias,
   DecafFakerRepository, Badge, lessons. User edits (`radio.component.scss`, `DashboardLayout`):
   ask before committing.
3. **design-type-parity report:** `REPORT-design-type-parity.md` still has 2 flagged decisions
   (resolver pk/pkType in the repository getter; `type: FILE` removed from `DemoModel.avatar`).
   Ask the user, then delete `PROMPT-design-type-parity.txt` and the report.
4. **Round A:** `PROMPT-ticket-04-crudfield.txt` (TICKET-22-09-2026-04). BUG-05 is already done.
5. **Round B:** `PROMPT-lote-final.txt` (TICKET-08 ion-text, TICKET-01 innerHTML,
   TICKET-18-09-2026-01 reconcile, verify/archive specs/features/migration-phase-3).
6. **Round C (last):** `PROMPT-bug-01-docs.txt` (BUG-22-09-2026-01, `npm run docs` JSDoc errors).
7. Open artifacts not in a round yet: BUG-22-09-2026-09 and BUG-22-09-2026-10 (`list.directive`
   customSource).

## Open artifacts (`workdocs/ai/artifacts/`)

BUG-22-09-2026-01, -08, -09, -10 · TICKET-18-09-2026-01 · TICKET-22-09-2026-01, -04, -08, -09.

## Standing rules

- Validation chain: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch`.
  Report `npm run docs` as "not run, known-failing" until BUG-01 is fixed.
- Upstream (`/home/demerson/development/pdm/decaf/decaf-ts/for-angular`) is read-only and is the reference: read it before judging local code.
- Stage by path; never `git add . / -A`; no push without asking; no AI co-author line.
- Code review of ported diffs: `code-reviewer` agent against upstream.
- UI work: delegated subagent with `frontend-design` + `angular`.
- Do not author new specs for `src/app/models/**`; only update existing ones.

## Lesson candidate (ask the user before recording via `/dmc-learn`)

One throwing key in `NgxRenderingEngine.hydrate` silently aborted every later key (here
`children`). When a dynamic child renders empty, check the console for a hydrate TypeError first.
