# Verification — entry component contract port, agent slice: chat structured object + chat reference text

Reviewer run 2026-12-17 in the session worktree
`.claude/worktrees/wave5`, branch `spec/wave5`, base `abba34bc`.

Reviewed lane commits: `e4012384` (S1), `01731d16` (S2 pin), `7d70aa7b` (S2 reshape),
`c9c771ae` (evidence). The branch HEAD advanced during the review with sibling-lane commits
(`6944c07e`, `62899fd8`, `f1d979c3`, other paths only); the lane-path diff is unchanged and every
gate below was re-run at the final head `f1d979c3`.

Lane boundary respected: the lane diff touches only
`src/agent/components/chat-structured-object/**`, `src/agent/components/chat-reference-text/**` and
this spec folder. No lane commit touches the shared `roadmap.md` / `evidence/inventory.tsv` (their
working-tree change is orchestrator state), no other lane's paths, and no screenshot exists in this
folder.

## Gates at the reviewed head

| Gate | Command | Real output |
| --- | --- | --- |
| Scoped unit + stories (ONE call) | `npm run test:fast -- --include='**/chat-structured-object.component.spec.ts' --include='**/chat-reference-text.component.spec.ts' --include='**/chat-structured-object.stories.spec.ts' --include='**/chat-reference-text.stories.spec.ts'` | `✓ chat-reference-text.component.spec.ts (15 tests)`, `✓ chat-structured-object.component.spec.ts (21 tests)`, `✓ chat-structured-object.stories.spec.ts (3 tests)`, `✓ chat-reference-text.stories.spec.ts (3 tests)` — `Test Files 4 passed (4)`, `Tests 42 passed (42)`, `Duration 4.10s` |
| Lint | `rtk proxy npm run lint` | `Linting "for-angular"...` / `All files pass linting.` (exit 0) |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | exit 0, no diagnostics |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0, no diagnostics |
| Contract state | `node workdocs/ai/specs/features/entry-component-contract-port-chat-structured-object-reference-text/check-chat-structured-object-reference-text-contract.mjs` | `check-chat-structured-object-reference-text-contract: rows 62,93 assigned to this spec` (exit 0) |
| Contract | `node .../check-chat-structured-object-reference-text-contract.mjs --contract` | `check-chat-structured-object-reference-text-contract: rows 62,93 assigned to this spec, contract green` (exit 0) |
| Roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 18 pending, 62 done, 8 in spec, 37 excluded` (exit 0) |
| Library CSS parity (wave gate) | `npm run check:lib-css` | `ok src/assets/core.css` / `ok src/assets/tailwind.consumer.css` / `ok src/assets/tailwind.theme.css` / `All committed generated CSS matches its sources.` (exit 0) |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py <spec> --root .` | `validate_plan: 0 error(s), 0 warning(s)` (exit 0) |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py <spec> --root .` | `validate_checks: 0 error(s), 0 warning(s)` (exit 0) |

Lane-class shipping probe (the wave gate is green, and the lane's own classes are present in the
committed asset): every utility the two themes use resolves in `src/assets/core.css` —
`animate-spin`, `motion-reduce:animate-none`, `cursor-pointer`, `dark:focus-visible:outline-primary-300`,
`border-success-600`, `dark:border-success-400`, `bg-gray-100`, `dark:bg-gray-800`, `max-w-80`,
`border-dashed`, `dark:border-gray-600`, `mx-0.5`, `break-words`, `min-w-24`, `max-h-96`,
`wrap-anywhere`, `min-w-[24px]`, `forced-colors:border-[ButtonText]` and the arbitrary sizes
`text-[0.68rem]` / `text-[0.7rem]` / `text-[0.66rem]` all exist; `text-[0.82em]` does not (the
justification for `text-xs`). No lane 3 CSS finding.

## Pin and base evidence

- Planner base run recorded in `evidence/index.md`: 3 files, 27 tests green at the planning tree
  (21 structured-object component + 3 + 3 story). Per POLICY 2026-12-16 the base is settled by that
  record plus the diff; no second worktree was created.
- Head: 4 files, 42 tests green (21 + 15 + 3 + 3).
- Structured-object spec, base vs head: 21 `it(` blocks on both sides; the diff has exactly two
  hunks — the `expectSlotRendered` helper added, and the former partial walk
  ("renders every theme slot and every union key with its fallback": 10 first-class assertions plus
  `Object.values(state)` truthiness) replaced in place by the DOM walk over all 23 slots and all
  five `state` keys. The other 20 test bodies are byte-identical (no other hunk); the replaced one
  is strictly stronger, which plan AC 4 allows.
- Each asserted slot is entered in a state that renders it: `raw` with `rawMode: true`, `emptyLine`
  with `emptyVariant: false`, `history*` with a supplied entry carrying `committedAt`, `container`
  with a nested object value, `ghost`/`stateLabelGhost`/`rowsGhost`/`waiting` with
  `streaming: true`, `empty*` on the default empty variant. Every class list is read from
  `chatStructuredObjectTheme`, never hardcoded.
- S2 pin: the new behaviour spec existed before the reshape (14 tests, implementer evidence) and
  stays green after it (15 tests with the walk). Parser tests assert full token sequences (not
  counts), including `a@b.com`, a mid-path slash, trailing punctuation and empty text; the render
  tests enter all three chip kinds in one mount and assert the slot + chips walk through the DOM.

## `checks.md` rows

| Check | Result | Evidence |
| --- | --- | --- |
| C1 | pass | `--contract` green; both stylesheets are the `:host` box rule only (217 and 46 presentation lines removed); grep over the four contract files of each component finds no `#hex` (non-white/black), no `rgb()/hsl()`, no `color-mix`, no `--gx-` |
| C2 | pass | Template references all 23 slots and the five `state` keys (`elementClass` carries `state.ghost`, `stateLabelGhost` on the badge, `rowsGhost` on the list, `committed` on the badge, `container` on non-primitive rows); `rowsGhost`/`container` carry their tint in their own strings |
| C3 | pass | `theme.ts` matches the `chat-code-block/theme.ts` doc style (`@module`, `@interface` with every `@property`, `@const`, `@type`, `@memberOf module:`) |
| C4 | pass | 21 tests kept (see pin); named walk over 23 slots + 5 keys through the DOM |
| C5 | pass | README carries What it is / Consumer API / behavior contracts / Gotchas / Testing with the scoped include; selector, `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, `implements IDecafComponent`, `elementClass`, 14 inputs, 2 outputs and `tokens`/`elementClass` intact (component `.ts` not in the diff); story and story spec untouched; i18n keys present (gate) |
| C6 | pass | Every class in the reference template binds through `theme` (root via `elementClass`, run, chip + `theme.chips[kind]`, label); stylesheet `:host` only; no palette literal or `--gx-` in the four files |
| C7 | pass | Theme documented; `chips: Readonly<Record<ReferenceTokenKind, string>>` with `as const satisfies`; lib-types green |
| C8 | pass | 15 tests: parser (runs, file/folder/skill, boundaries, punctuation, empty, `hasReferenceTokens`, `referenceBasename`), rendering (kind attribute, raw `title`/`aria-label`, icons, plain run, empty), `elementClass`, dark palette + `enableDarkMode: false`, signal members, slot/chips walk |
| C9 | pass | README five sections with the scoped include |
| C10 | pass | `reference-tokens.ts`, `src/agent/index.ts`, both reference stories, its story spec and `chat-message` print no diff from `abba34bc`; spec-types green |
| C11 | pass | Contract state + contract + roadmap green; rows 62/93 read `in spec entry-component-contract-port-chat-structured-object-reference-text` in both shared files (orchestrator working-tree state); rows 61/94 outside; no lane commit touches either shared file |
| C12 | pass | Scoped run 4 files / 42 tests, lint, spec-types and lib-types green |

## Planner decisions (reviewed)

1. Stylesheet → theme (vs delete-only fallbacks): concur. The program's delivered shape is
   theme-only presentation; the `--gx-*` hooks are graph-editor tokens and `--gx-surface-hover` is
   defined nowhere (planner audit), so keeping them would keep dead CSS.
2. Teal → `primary` (structured object) and `success`/`primary` (file/skill chips): concur. The
   palette has no teal family; `success` keeps the file chip hue-adjacent while staying on the
   documented scale; the skill chip on `primary` stays distinct.
3. `@keyframes` → `animate-spin` / `motion-reduce:animate-none`: concur. Both utilities ship in
   `src/assets/core.css` (probe above), reduced motion stays respected.
4. `0.82em` → `text-xs`: concur. `text-[0.82em]` is absent from the shipped CSS; the arbitrary
   sizes the theme does use were already shipped at the base.

## Implementer's flagged call — literal `theme.chips.file|folder|skill`

The gate's literal-key check (`\b(?:theme|chatReferenceTextTheme)\.chips\.(file|folder|skill)\b` on
template or component) is satisfied by the documentation comment at
`chat-reference-text.component.html:6`, while the runtime binding stays
`theme.chips[asReference(token).reference]` (line 8). Judgement: honest, not a gate dodge — plan
AC 6 asks for the map binding, the `Record<ReferenceTokenKind, string>` type fails the compile if a
kind is unstyled, and the spec's DOM walk proves all three keys with all three chip kinds entered;
duplicating a per-kind ternary would repeat class tokens and risk drift. Note for the planner: the
literal check is a proxy weaker than its wording; either tighten the gate or document the comment
convention for map bindings.

## code-reviewer skill

Loaded `SKILL.md`, `rules/universal.md`, `languages/typescript.md`; ran the bundled analyzers over
the delivery.

- `pr_analyzer.py` over `abba34bc..HEAD`: the lane 3 paths appear only as MEDIUM review order. The
  three CRITICAL hits are outside this lane — `src/assets/core.css` (minified CSS matched as "SQL
  injection"), and two charts specs of a sibling lane (fixture strings matched as secrets). The
  commit-format issues belong to sibling commits (`f1d979c`, `62899fd`, `6944c07`); the four lane
  commits follow `DECAF-26 <type>(<scope>): <summary>` with a spec body and a `Status:` line.
- `code_quality_checker.py`: structured theme scores 64/D purely from "magic number" matches on
  palette step names inside class strings (`gray-200`, `primary-600`, …) — false positives per the
  universal magic-number rule for obvious mapping tables; reference folder 98/A; component 97/100,
  spec 98/100. No `any`, `!`, `==`, `var`, `@ts-ignore`, floating promise or `console` introduced;
  no `innerHTML`; no resource or exception-path concern in the changed code.

## Findings

Blocking: none.

Notes (non-blocking):

1. Gate design: the `chips` literal-key check can be satisfied by a comment (see above); the
   behaviour is proven by the spec, so this is a planner/gate note, not a delivery defect.
2. Visual drift inherent to the utility mapping (e.g. `rounded-lg` 8px vs the former 10px,
   `text-sm` vs 0.8rem, spacing/`tracking` steps, the dropped inert `border-top: transparent` on
   depth-0 rows): accepted numeric approximation inside the documented palette scale; POLICY
   2026-12-16 makes the specs the visual contract, and no run shows a broken surface.
3. `[class.animate-spin]="ghost()"` sits inside `@if (ghost())`, so the condition is always true —
   harmless, and it matches the plan's conditional-spin wording.
4. Visual verification in Storybook was not performed (no server serves this worktree; no second
   server started), as recorded by the implementer; acceptable under POLICY 2026-12-16.

Verdict: APPROVED.
