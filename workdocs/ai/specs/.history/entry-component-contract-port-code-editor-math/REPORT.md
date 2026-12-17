# REPORT — entry component contract port, code editor and math input

**Base commit:** c7868d45 (branch `spec/wave5`, 2026-12-17; the working tree also carries the
orchestrator's rows 136/161 assignment edits in `roadmap.md` and `evidence/inventory.tsv`,
preserved unchanged by this planning run)

## Playbook

`feature` (`spec-fast` spec route). The task already carries an assigned spec folder and the
program's `POLICY.md`; the planner wrote `plan.md` and `checks.md` in the spec-lean schema, the
mechanical contract gate, the two dispatch prompts and the frontend complement, and recorded the
scoped baseline gates. Two slices, one per roadmap row, sequential: S1 `DcfCodeEditorComponent`
(row 161), S2 `DcfMathInputComponent` (row 136).

## Lane and scope

Lane 4 of four parallel lanes in this wave. The lane owns the `code-editor` and `math` entries only:
`src/code-editor/**`, `src/math/**`, their stories under `src/stories/code-editor/` and
`src/stories/math/`, and this spec folder. Other lanes own their entries; this delivery never edits
them, and both prompt files state that rule. Rows 136/161 already read
`in spec entry-component-contract-port-code-editor-math` in the roadmap and the inventory;
`roadmap.md` and `evidence/inventory.tsv` are not edited (the orchestrator folds status at close).
The optional-peer allowlists (`tests/package/bundle-isolation.spec.ts` `FEATURE_SPECIFIERS`
`'./code-editor'` and `'./math'`, and the `package.json` declarations) are preserved; no dependency
needs to become a peer, so the owner's single bug/ticket exception is not triggered.

## Decision

- **Route:** spec, `spec-fast`. The task has an assigned spec folder, a program policy and a
  mechanical gate convention; no `BUG-*.md`/`TICKET-*.md` is created (owner rule: stay on the spec
  program).
- **The inventory gaps are stale in part.** The 2026-12-16 audit says "no IDecafComponent/base" for
  both rows; on the current tree the code editor implements `IDecafComponent` (line 154) and the
  math input extends `DcfInputFieldComponent` (line 76). The real remaining gaps are the palette,
  the stale documentation and the story set, and the plan is written against the code, not the
  audit text.
- **Shape:** the contract shape of the delivered lanes (`theme.ts` class slots, `@Dynamic()`,
  `IDecafComponent`, external template/styles, README with Gotchas/Testing, canonical story closed
  by `enterDarkMode()` plus a story spec). The behavior-bearing logic stays in the component
  classes.
- **Code-editor palette:** the three One Dark syntax colours become palette classes
  (`text-primary-300`, `text-error-300`, `text-gray-400`) applied through `TagStyle.class`, keyed by
  the package's exported `color.violet/coral/stone` so no hex literal stays in our source. The
  `TagStyle.class` path is the package's documented external-styling mechanism
  (`@codemirror/language` d.ts 916-932; `style.class || def(...)` in its dist).
- **Math palette:** every hex/rgb value names a library value (`#5b2ecc` = `--dcf-color-primary`,
  `#4c25b8` = `--color-primary-shade`, `#f0eaff` = `--color-primary-tint`, `#6a7282`/`#6b7280` =
  gray-500, `#9ca3af` = gray-400); the fallbacks are dropped and the tokens are used, exactly as
  the dispatch instructs for a hex matching the palette.
- **One obvious shape after the rules; no proposals subagent.** The program fixes the artifact set
  and the two precedent deliveries fix the pattern; the palette alternatives (keep the hex as a
  gate exception; move One Dark values into CSS variables) collide with the palette rule or with
  the runtime-token gotcha (`primary-*` scales are `@theme inline` and emit no variables), so the
  planner wrote no `PROPOSALS.md` and started no subagent.
- **DECISION FLAGGED FOR REVIEW:** the editor keeps its unconditional One Dark surface and the
  documentation is corrected to match it, versus implementing palette-following theming. Reason:
  the code comment, the upstream contract and two spec tests (`always applies the One Dark theme
  regardless of the palette`, `keeps the One Dark theme when enableDarkMode is false`) pin the
  current behaviour; changing it would redesign the editor.
- **DECISION FLAGGED FOR REVIEW:** the syntax palette steps are `primary-300` (violet family),
  `error-300` (coral family) and `gray-400` (stone family), versus keeping the current
  contrast-adjusted One Dark hexes as an explicit gate exception. Reason: the styling skill forbids
  hex and the chat-code-block precedent mapped syntax tokens onto palette steps by hue family; the
  step-300 values are the light steps for a permanently dark surface.
- **DECISION FLAGGED FOR REVIEW:** the math SCSS drops the hex fallbacks instead of keeping them
  behind the tokens. A consumer that never defines the library variables now gets the fallback of
  `var()` (invalid colour) rather than a hex; every library consumer gets them from
  `src/assets/theme/variables.scss`, and the dispatch names `#5b2ecc` as the library's own primary.
  The alternative (keep `var(--token, #hex)`) leaves six off-palette hexes the row must close.
- **Kept on purpose:** the legacy `dcf-code-editor-*` hooks inside the theme slots, the `on*`/
  `handle*` method names, the `theme` member names, the `MIGRATION NOTES` block, the existing
  `OnPush` on the editor (none added to the math input), and the `color-mix(` structure in the math
  SCSS (structure, with token sources).

## Throughput

- **Blocking first steps:** none — the two rows are independent; S1 must not touch the math entry
  and S2 must not touch the code-editor entry.
- **Independent workstreams:** S1 (code editor) and S2 (math) touch disjoint files; they could run
  in parallel, but the session contract and the small size favour one implementer running them in
  sequence.
- **Shared mutable state:** none — no file is touched by both slices; the lane gate, roadmap and
  inventory are read-only for the delivery.
- **Smallest safe decomposition:** one implementer, two commits (one per slice). A second
  implementer would add harness cost with no wall-clock gain at this size.

## Baseline gates (real output at the base commit)

| Gate | Command | Output | Exit |
| --- | --- | --- | --- |
| Scoped lane run | `npm run test:fast -- --include='**/code-editor.component.spec.ts' --include='**/math-input.component.spec.ts'` | `2 passed` files, `47 passed` tests, 4.74s | 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no output | 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no output | 0 |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| Program roadmap gate | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 10 pending, 70 done, 8 in spec, 37 excluded` | 0 |
| Lane gate, default | `node .../check-code-editor-math-contract.mjs` | `rows 136,161 reserved for this spec` | 0 |
| Lane gate, `--contract` | same, `--contract` | `30 error(s)` — red before implementation by design | 1 |

Plan and checks validators: `validate_plan.py` exits 0 with no warning, `validate_checks.py` exits
0 with no warning (recorded in `evidence/index.md`).

## Artifacts

- `plan.md` — 17 acceptance criteria in two slices, shape, surface, no one-way door, assumptions,
  sources.
- `checks.md` — 18 checks in 2 slices, coverage join, the nine swept dimensions, handoff with the
  baseline boundary.
- `check-code-editor-math-contract.mjs` — the mechanical gate (default = roadmap state,
  `--contract` = both component contracts plus the allowlists).
- `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `prompt-frontend.md`.
- `evidence/index.md` — planner baseline block plus the implementation gate table to fill at HEAD.

## Stories (owner checklist — implementer confirms the final ids)

- `DcfCodeEditorComponent` — `src/stories/code-editor/code-editor.stories.ts`, title
  `Libraries/Code Editor`; exports `Default`, `CodeWithSyntaxError`, `Formula`, `Empty`,
  `CallerClasses`, `CustomHeight`, `DarkMode`; story spec
  `src/stories/code-editor/code-editor.stories.spec.ts`.
- `DcfMathInputComponent` — `src/stories/math/math-input.stories.ts`, title
  `Libraries/Math/Math Input`; exports `Default`, `Empty`, `Disabled`, `CallerClasses`, `Sizes`,
  `States`, `DarkMode`; story spec `src/stories/math/math-input.stories.spec.ts`.

## Complexity

**Complexity: 4/10** — two single-component entries with small diffs (a three-entry class map plus a
derivation in the editor, colour-source replacement in one stylesheet), four spec files, two
documentation corrections and no public API, dependency or stored-shape change; the only judgement
content is the palette mapping and the doc-versus-code conflict.

## Implementation (2026-12-17, implementer, worktree `.claude/worktrees/wave6`, branch `spec/wave6`)

### What was built

**S1 — `DcfCodeEditorComponent` (commit `ea76680`):**

- `theme.ts` gains `ICodeEditorSyntaxTokens` and `codeEditorSyntaxTokens`
  (`violet: 'text-primary-300'`, `coral: 'text-error-300'`, `stone: 'text-gray-400'`,
  `as const satisfies`). `ICodeEditorTheme`/`codeEditorTheme` are unchanged.
- `loadCodeMirror` builds the replacement map from the package's exported colours
  (`themeMod.color.violet/coral/stone`), derives `oneDarkHighlightStyle` with the
  CodeMirror `TagStyle.class` field (the `color` key is dropped only on matched specs, every
  other property and every unmatched spec is untouched) and deletes `contrastSafeTokens`.
  The `CodeMirrorModules` interface gains `color`. `themeExtensions` still applies One Dark
  unconditionally.
- Documentation corrected to the real behaviour (statically One Dark; `enableDarkMode` only
  gates the host `dcf-palette-dark` class): the class `@summary`, the `enableDarkMode` member
  doc, the component README (`enableDarkMode` row, theme/Compartment bullet, styling paragraph,
  `Gotchas (do not regress)` heading, `Testing` section) and the entry README (controlled-view
  paragraph and API row).
- Spec: the 34 existing tests are untouched; two proofs added — a rendered-DOM proof that a
  keyword span carries `text-primary-300` and a comment span carries `text-gray-400`
  (`.cm-content .text-…`, `vi.waitFor`), and `codeEditorSyntaxTokens` equal to exactly the three
  palette classes. 36 tests total.
- Story rewritten to the canonical shape: title and five existing exports kept, `CustomHeight`
  added (`height: '240px'`, `minHeight: '120px'`), `Default` gains a `play` that focuses
  `.cm-content`, types one character and waits for the `codeChange` spy, `DarkMode` uses
  `decorators: [enterDarkMode()]` plus `darkModeTemplate`; the `@summary` records the deliberate
  omissions. New `code-editor.stories.spec.ts` with the three-test shape.

**S2 — `DcfMathInputComponent` (second slice commit, this delivery):**

- `math-input.component.scss`: every colour source is now a palette token —
  `var(--dcf-color-primary)` (replaces the seven `#5b2ecc` fallbacks), `var(--color-primary-shade)`,
  `var(--color-primary-tint)`, `var(--dcf-color-gray-5)` (replaces `#6a7282` and `#6b7280`),
  `var(--dcf-color-gray-4)` (replaces `#9ca3af` and the `rgb(255 255 255 / 50%)` dark
  placeholder). Selectors, declarations, `color-mix(` expressions, `--hue`, part rules and size
  blocks are unchanged.
- `math-input/README.md`: the behaviour contracts now name the five palette tokens with no hex
  fallback, gotcha 5 records the no-hex/no-rgb rule, and `Testing` names both spec files.
- `src/math/README.md` was stale in two statements and was corrected: `value` is a
  `model<unknown>` (a LaTeX string in normal use), and the component also emits the inherited
  `inputEvent`/`changeEvent`, not only the model change.
- No component-code change; the 13 existing tests are untouched.
- Story rewritten: title and four existing exports kept, `Sizes` gallery (`small`/`default`/`large`)
  and `States` gallery (`error`/`success`/`readonly`) added, `DarkMode` uses
  `decorators: [enterDarkMode()]` plus `darkModeTemplate`; the `@summary` records the omissions.
  New `math-input.stories.spec.ts` with the three-test shape.

### Deviations from the plan

- Story display names: `CodeWithSyntaxError` and `CustomHeight` carry `name:` display labels
  (`Code with syntax error`, `Custom height`), matching the analog's convention; export names are
  unchanged, as the plan requires.
- Story-spec coverage of the galleries asserts the presence of their `render` function instead of
  string-matching the template, because the gallery content is a render template rather than
  `args`. Behaviour is still pinned (the galleries must exist and be renderable).
- The `States` gallery uses the inherited `hint` input for the error example (`helperText` remains
  uncovered by a story, as it did before this delivery).

### Difficulties / notes

- The shared worktree was also being edited by the charts lane mid-run; one scoped test invocation
  failed to compile `src/charts/public-api.ts` while that lane was between file moves. Nothing in
  this lane changed; the rerun (and every later gate) was green. No action taken on other lanes.
- A pre-existing Storybook dev server (started 2026-12-16) occupies port 6006 and does not serve
  this worktree's edits; per the repository rule no second server was started. The visual check is
  therefore the built output of `npm run storybook:build` (see below), not a dev-server visit.

### Reference Map (frontend, `file:line` of files opened in this run)

- Target editor: `code-editor.component.ts:70-119` (`loadCodeMirror`), `:125-143` (class JSDoc),
  `:191` (`enableDarkMode`), `:363-368` (`themeExtensions`); `theme.ts:37-52`; `README.md:45,63-69`;
  `src/code-editor/README.md:45-49,89`.
- Target math: `math-input.component.scss:14-80`; `README.md:47-50,51-70`; `src/math/README.md:43-51,78-84`.
- Analog: `src/stories/files/at-file-dock.stories.ts:1-76` (`fn()` spies, `getStoryMeta`,
  `Default` play, `enterDarkMode()`), `at-file-dock.stories.spec.ts:1-34` (three-test shape),
  `src/stories/utils/dark-mode.ts:26-75`, `src/stories/utils/story-meta.ts:38-70`.
- Tokens: `src/tailwind.css:9-11` (`@source` scans TypeScript sources), palette classes
  `text-primary-300` / `text-error-300` / `text-gray-400` from the library scales.
- Contract package facts verified at runtime: `@codemirror/theme-one-dark` `color` map
  (`violet #c678dd`, `coral #e06c75`, `stone #7d8799`) and the 16 `TagStyle` specs; the
  `HighlightStyle` implementation uses `style.class || def(...)`.

### Quality checklist (frontend)

- Anti-decoration: verified — no new visual state, class set or layout was added.
- States and feedback: verified — the editor modes, syntax-error state and native fallback stay;
  the math field keeps disabled/readonly, error and success.
- Accessibility (WCAG 2.2 AA): verified by the kept specs — translated `aria-label` on the editor
  content and fallback textarea and on the math field, the math field's focus ring tokens were
  preserved as palette tokens.
- Localization: no user-visible string added; existing keys untouched.
- Visual verification: prose — the built Storybook (`npm run storybook:build`) exposes
  `libraries-code-editor--custom-height` and `libraries-math-math-input--sizes|--states`; no
  screenshot was produced (POLICY 2026-12-16), and a dev-server visit was not possible without a
  second server.

### Stories (owner checklist — final ids as built)

- `DcfCodeEditorComponent` — `src/stories/code-editor/code-editor.stories.ts`, title
  `Libraries/Code Editor`; ids: `libraries-code-editor--default`,
  `--code-with-syntax-error`, `--formula`, `--empty`, `--caller-classes`, `--custom-height`,
  `--dark-mode`.
- `DcfMathInputComponent` — `src/stories/math/math-input.stories.ts`, title
  `Libraries/Math/Math Input`; ids: `libraries-math-math-input--default`, `--empty`, `--disabled`,
  `--sizes`, `--states`, `--caller-classes`, `--dark-mode`.

### Flagged decisions carried from the planner (binding, implemented as decided)

- Unconditional One Dark kept and the documentation corrected (not palette-following theming).
- Syntax palette steps `primary-300`/`error-300`/`gray-400`, mapped by hue family.
- Math SCSS drops the `var(--token, #hex)` fallbacks.

### DECISION FLAGGED FOR REVIEW (implementer)

- Story-spec gallery assertion (presence of `render`) vs string-matching the gallery template:
  chosen the structural assertion because the gallery content lives in a render function, and a
  text match on the template would pin markup instead of the story contract.
- Gallery `States` error example uses `hint` vs `helperText`: chosen `hint` because the existing
  README documents it as the field's message and both inputs exist; neither is new.

### Changed files

- `src/code-editor/components/code-editor/theme.ts`
- `src/code-editor/components/code-editor/code-editor.component.ts`
- `src/code-editor/components/code-editor/code-editor.component.spec.ts`
- `src/code-editor/components/code-editor/README.md`
- `src/code-editor/README.md`
- `src/stories/code-editor/code-editor.stories.ts`
- `src/stories/code-editor/code-editor.stories.spec.ts` (new)
- `src/math/components/math-input/math-input.component.scss`
- `src/math/components/math-input/README.md`
- `src/math/README.md`
- `src/stories/math/math-input.stories.ts`
- `src/stories/math/math-input.stories.spec.ts` (new)
- `workdocs/ai/specs/features/entry-component-contract-port-code-editor-math/REPORT.md`
- `workdocs/ai/specs/features/entry-component-contract-port-code-editor-math/evidence/index.md`

### Gates (real output, see `evidence/index.md` for the table)

Scoped lane run 4 files / 55 tests passed; lint green; spec and lib typechecks exit 0; lane
contract gate green in both modes; roadmap gate green; `npm run storybook:build` completed
successfully.

## Tokens

- planner: input 169707, output 80446, cache read 12545006, cache write 0, cost_usd not available (session-usage.py)
- implementer: input 140516, output 37100, cache read 16279412, cache write 0, cost_usd not available (session-usage.py)
- reviewer: input 114207, output 32663, cache read 6318531, cache write 0, cost_usd not available (session-usage.py)
