# Verification — entry component contract port, gen-ui mermaid and plot (review round 1)

Reviewed head: commits `c2227867` (S1 mermaid), `42970a98` (S2 plot), `a6f3aec5` (S3 docs), on
`newForAngularMigrations`, no push, no branch switch. Base `6f6cba0599eaa91b4433ccef5f63b91adf88da58`.
The spec's own files are clean at the reviewed head. The shared checkout carried sibling work
(rows 102-112 delivered; the rows 115-116 scene3d/svg move landed in the working tree during this
review); none of it is judged here and none of it is staged in the reviewed commits.

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16). No screenshot was produced, stored or indexed; the live check is prose below.

## Commit content checks

- `git show --name-only --format='' c2227867 42970a98 a6f3aec5` outside the spec folder lists only
  `src/gen-ui/components/genui-mermaid/**`, `genui-plot/**`, the move deletions at
  `src/gen-ui/components/engines/genui-{mermaid,plot}.component.ts`, the three wiring files
  (`src/gen-ui/index.ts`, `genui-node.component.ts`, `genui-palette.spec.ts`), the two story files
  and their specs, `src/gen-ui/README.md`, and the `graphify-out/` regeneration the lefthook
  `pre-commit` job staged (reported and flagged by the implementer).
- Commit messages follow the owner format (`DECAF-26 <type>(<scope>): <summary>`, `Spec:` and
  `Status:` lines, no co-author/tool attribution); S1/S2 say `Status: in progress`, S3
  `Status: in review`.
- `42970a98` (reported amended/restored by a sibling) was compared against the reviewed head:
  `git diff 42970a98..HEAD -- src/gen-ui/components/genui-plot src/stories/gen-ui/genui-plot.*`
  is empty and every plot artifact blob at `42970a98` equals its `HEAD` blob (`git rev-parse`
  comparison, six files `same`). Its content is the plot slice the implementer describes (folder
  move, 4-slot theme, six token chains, style bindings, spec, README, wiring, story play).
- Behaviour diff against the base files: the mermaid `render`/`renderSource`/`applySvg` bodies and
  the plot `series`/`title` bodies are byte-identical (only the template/styles extraction, the
  contract surface, the palette constant and the dark effect are new).

## Gates re-run at the reviewed head

Run one heavy job at a time from the repository root.

| # | Gate | Command | Output | Exit |
| --- | --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/genui-mermaid*.spec.ts' --include='**/genui-plot*.spec.ts' --include='**/genui-palette.spec.ts'` | `Test Files 5 passed (5)`, `Tests 55 passed (55)` — mermaid component 18, plot component 15, mermaid story 3, plot story 3, palette 16 | 0 |
| 2 | Lint | `rtk proxy npm run lint` | `All files pass linting.` | 0 |
| 3 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`; `spec types exit 0` | 0 |
| 4 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`; `lib types exit 0` | 0 |
| 5 | Contract (state) | `node workdocs/ai/specs/features/entry-component-contract-port-genui-mermaid-plot/check-genui-mermaid-plot-contract.mjs` | `check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec` | 0 |
| 6 | Contract (gate) | `node .../check-genui-mermaid-plot-contract.mjs --contract` | `check-genui-mermaid-plot-contract: rows 113 and 114 assigned to this spec, contract green` | 0 |
| 7 | Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 43 pending, 3 done, 42 in spec, 37 excluded` | 0 |

The roadmap line matches `evidence/index.md`; the implementer's other recorded lines match 1-6.
Neighbour gates were re-scanned (`grep -rn -E '\b(113|114)\b' workdocs/ai/specs/features/*/check-*.mjs`):
the hits are the in-flight fence-node, echart-map, action-provenance and scene3d-svg gates listing
the rows under their status vocabulary; row 113/114 statuses are valid and assigned to this spec,
no neighbour gate pins either row, class, tag or old path, and no relaxation was applied.

## Live scenario (prose only, no PNG — POLICY 2026-12-16)

Reused the shared Storybook dev server on `http://localhost:6006` already running from this
checkout (no server started, none restarted; `npm start` on 8110 was left untouched). First load
failed exactly as the implementer reported (`Failed to fetch dynamically imported module:
.../genui-mermaid.stories.ts`, plus `ERR_NETWORK_CHANGED` on every module); the console showed the
trigger — `404` for `src/gen-ui/components/engines/genui-scene3d.component.ts`, a file the sibling
rows 115-116 were moving in the same working tree at that minute. Once the sibling's move settled in
the tree the same server rendered normally; no restart was needed. The failure was environmental,
not a component error — the implementer's `not visually verified` note is confirmed as such.

Seen in the preview iframe at the reviewed head:

- `Components/Gen UI/Mermaid` `Default`: `figure.genui-mermaid` with the stub `<svg>` (rendered
  ~1248x401) and the text `Storybook Mermaid stub`; the `Default` play's assertions hold.
- `Loading`: `p.genui-empty` "Loading map…", no figure. `Failure`: `p.genui-empty` "Diagram could
  not be rendered", no figure. `Unsupported kind`: renders the stub figure — see note N1.
- `Mermaid` `Dark mode`: `<html>` and the component host carry `dcf-palette-dark`, the host resolves
  `--decaf-surface-color` to `oklch(27.8% 0.033 256.848)`, the figure and stub SVG render, the
  in-canvas theme controls are present.
- `Components/Gen UI/Plot` `Default`: `figure.genui-plot`, figcaption and `aria-label` `Waveforms`,
  `viewBox="0 0 100 60"`, two open `fill="none"` paths (line + area) and 160 scatter circles, three
  legend items. Series 0 resolves the token chain to `rgb(37, 99, 235)`; series 1 and 2 use the
  story's explicit colours (`rgb(34, 160, 107)`, `rgb(232, 89, 12)`), proving the override
  precedence; the legend colour `span` measures 0 px wide — see note N3.
- `Series kinds`: three figures (Line/Area/Scatter), 2 paths, 160 circles. `Custom axes`: caption
  "Parabola bounds", 1 path, legend `x²`. `Expression params`: caption "Amplitude parameter",
  legend `a · sin(x)`. `Long labels`: caption and both labels render. `Empty` and `Failure`: the
  localized `plot.failed` fallback, no figure.
- `Plot` `Dark mode`: `<html>` and the plot host carry `dcf-palette-dark`; the host resolves
  `--decaf-surface-color` to gray-8 and `--decaf-accent-color` to
  `color(srgb 0.529804 0.663529 0.956863)` (the accent mix); the token chain of series 0 paints the
  mix (`rgb` 135/169/244), explicit colours win on series 1 and 2, caption/legend/aria intact.

## Checks

| Check | Result | Proof used |
| --- | --- | --- |
| C1 mermaid folder + six artifacts, flat file gone, wiring, palette row, module unchanged, no old import | pass | folder listing; `git ls-files`; contract gate both modes; `grep -rn "engines/genui-mermaid" src tests` empty; module not in any commit |
| C2 mermaid templateUrl/styleUrl, branches, palette `@use`+mixin first, 12 dark tokens | pass | component/template read; scss head; palette spec 16 green; contract gate |
| C3 mermaid public contract, no CDS, behavior/helpers unchanged | pass | class diff vs base (private bodies identical); `grep ChangeDetectionStrategy` empty; 18 component tests green |
| C4 mermaid 2 slots byte for byte, bound through `elementClass()`/`theme.empty`, DOM walk from the constant | pass | `theme.ts`; template; spec `renders the empty slot…`/`renders the root slot…`; contract gate |
| C5 mermaid zero off-palette literal, palette-only scss, trust path unchanged | pass | `grep` on `.ts/.html/.scss/theme.ts` empty; scss read; class diff vs base shows `securityLevel: 'strict'`, `/^<svg[\s>]/i`, `bypassSecurityTrustHtml` untouched |
| C6 mermaid `IDecafComponent` surface, uid default, `@Dynamic()`, registry, dark toggle in `untracked` | pass | spec `exposes the IDecafComponent surface…` and `registers under its selector…`; live host class toggle in `Dark mode` |
| C7 mermaid deterministic spec proves the 14 named behaviours | pass | spec read test by test; 18 tests green; stub loader only (no engine/network) |
| C8 mermaid story meta/exports/JSDoc/providers, `Default` play, 3-test spec pin | pass | story read; story spec 3 tests green; `Default` play ran live |
| C9 mermaid README sections | pass | README read against AC 9 (all sections present) |
| C10 plot folder + six artifacts, flat file gone, wiring, palette row, module unchanged, no old import | pass | as C1 for plot; contract gate; `grep` empty |
| C11 plot templateUrl/styleUrl, fallback/figure/title/SVG/legend markup, scss palette first + `height: 220px` | pass | file reads; palette spec; contract gate |
| C12 plot public contract, no CDS, sampling/projection/kinds/helpers unchanged | pass | class diff vs base (`title`/`series` identical); 15 component tests |
| C13 plot 4 slots byte for byte, every slot bound, DOM walk from the constant | pass | `theme.ts`; template; spec `renders every slot through the rendered DOM` |
| C14 zero off-palette literal, six token chains exact, `entry.color` precedence, style bindings, spec reads moved stylesheet | pass (chains) / see B1 for the WCAG consequence | `grep` clean; spec PALETTE constant equals the component chains; spec override/palette tests; live style attributes |
| C15 plot `IDecafComponent`, uid, `@Dynamic()`, registry, dark toggle in `untracked` | pass | spec contract tests; live dark story |
| C16 plot deterministic spec proves the 15 named behaviours | pass | spec read; 15 tests green; no engine/network |
| C17 plot story meta/exports/JSDoc/args/renders, `Default` play, 3-test spec pin | pass | story read; story spec 3 tests; live Default |
| C18 plot README sections | pass | README read against AC 18 |
| C19 entry README names both additively, other sections true | pass | `git diff` +9 lines only in the heavy-engines section; theming/security/additive sections untouched |
| C20 evidence index records every gate with real output, no screenshot | pass | re-runs match the index; no PNG in the spec folder |
| C21 rows 113/114 assigned in both files, row 101 excluded, 102-112/115 outside, gates exit 0 | pass | roadmap/inventory rows read; both gates exit 0 |
| C22 scoped run 5 files/55 tests, lint, both typechecks | pass | table above |
| C23 contract gate `--contract` green | pass | table above |

Coverage claims spot-checked: the assertions fail when the claim is false (the slot walks read the
theme constant against the DOM; the palette cycle compares against the documented chains; the
mermaid retry/Sankey/strict-init tests assert the engine stub's calls). No `attr.fill`/`attr.stroke`
assertion survives in the plot spec; no spec reads the old `engines/` path.

## code-reviewer findings

Process applied: `code-reviewer` skill (SKILL.md + `rules/universal.md` + `languages/typescript.md`)
over the three commits and their changed files.

- No correctness, security, resource, async or exception finding survived review. The
  `bypassSecurityTrustHtml` sink is unchanged and still gated by the trimmed `<svg` root check; the
  fire-and-forget `void this.render()` is the pre-existing effect and every awaited path is inside
  `try/catch`; the new `elementClass`/dark effect mirror the delivered `genui-visual` analog; no
  `any`, no non-null assertion without a fixed-length const, no `==`, no floating promise outside
  the documented effect.
- The findings that survive are the accessibility regression B1 and the notes below.

## Blocking finding

### B1 — the pinned default series chains put data-ink below the WCAG 2.2 AA non-text floor (3:1)

Rule applied: WCAG 2.2 SC 1.4.11 (non-text contrast) is part of this repository's mandatory
frontend quality floor (`AGENTS.md`, "Quality floor in every mode — anti-AI-slop, UX states and
feedback, and WCAG 2.2 AA accessibility") and of the implementer prompt's rule 7 ("Accessibility,
WCAG 2.2 AA, without being asked"). A plot series line is a graphical object required to understand
the content — it *is* the data — so the default series inks must clear 3:1 against the surface they
paint on. "Charts are non-text" is not an exemption; 1.4.11 is the rule that covers them.

Live proof at the head (reused Storybook `:6006`, `Components/Gen UI/Plot` `Dark mode`, reading
computed styles in the iframe):

```
--dcf-color-success  #00bfa5   --dcf-color-warning #ffa420  --dcf-color-primary #5b2ecc
--dcf-color-tertiary #0891b2   --dcf-color-danger  #dc2626  --dcf-color-secondary #2563eb
--decaf-surface-color (dark) oklch(27.8% 0.033 256.848) = gray-8 #1e293b
--decaf-accent-color (dark) color(srgb 0.529804 0.663529 0.956863) = #87a9f4
light surface: #ffffff (genui-block.component.scss:18 `var(--decaf-surface-color, #fff)`; no
`--decaf-surface-color` is defined outside the dark mixin: `grep -rn -- '--decaf-surface-color:' src`
returns only `_genui-palette.scss:16`)
```

Contrast computed with the WCAG 2.2 relative-luminance formula from those resolved tokens:

```
token       on #fff (light)   on gray-8 (dark)   on gray-9 (dark)
secondary   5.17              2.83*              3.45*     (*dark resolves the accent mix: 6.28)
success     2.33  <- FAIL     6.27               7.65
warning     1.98  <- FAIL     7.37               9.00
primary     7.76              1.89  <- FAIL      2.30  <- FAIL
tertiary    3.68              3.97               4.85
danger      4.83              3.03               3.70
```

The base palette the change replaced cleared the floor on white (computed on the base constants at
`6f6cba05`: `#3b5bdb` 5.67, `#22a06b` 3.33, `#e8590c` 3.58, `#9c36b5` 5.82, `#1f9ed4` 3.04,
`#c2255c` 5.66). The change therefore **newly introduces** the failure: with no explicit
`entry.color`, a light-themed consumer loses the success and warning series (1.98/2.33), and a
dark-themed consumer loses the primary series (1.89 on the block surface, 2.30 on gray-9). Index 0
is safe in both themes because dark resolves `--decaf-accent-color` first (6.28).

Routing: criterion 14 pins the exact six chains and the contract gate asserts them, and the semantic
palette has no warning ink that clears 3:1 on white (`--dcf-color-warning-shade` `#e28600` computes
2.75), so the implementer cannot fix this inside the spec without a criteria/palette decision. Per
the session contract ("a proof that the planner's `## Decision` was wrong goes back to the planner")
this is a planner/owner decision, not an implementer code change. Options: revise criterion 14 to
chain values (or a chart-ink rule) that clear 3:1 on both surfaces, or accept the gap as an explicit
owner decision with the host override (`--dsl-g-chart-N`/`--dsw-alias-chart-N`) documented as the
remedy. The implementation is faithful to AC14; the criterion is what fails.

## Notes (non-blocking)

1. **`Unsupported kind` story does not show the unsupported state.** Live at the head:
   `components-genui-mermaid--unsupported-kind` renders `figure.genui-mermaid` with the stub SVG
   ("Storybook Mermaid stub"), no `mermaid.unsupported` message. Root cause: the pre-existing args
   `unknownKind\n  A --> B` contain a flowchart edge, so `ensureFlowchartKind` prefixes `graph TD`
   and the kind is allowlisted. Base had the same args; criterion 8 keeps the story set. The plan's
   Live scenario ("Unsupported kind shows the localized unsupported message with the kind") is
   wrong — planner text, not an implementer deviation; the implementer flagged it. Recommended
   follow-up (one line): give that story a non-edge sample, e.g. `unknownKind\n  node one`, which
   the component spec already proves reaches the branch.
2. **Legend swatch is 0 px wide.** Live in `Plot Default`: each `span.genui-legend__swatch` measures
   width 0 (height 20). The `.genui-legend`/`.genui-legend__swatch` rules live in
   `genui-node.component.scss` (emulated encapsulation), so they never reach the plot's own
   template — pre-existing at base (same markup, same scoped styles). The legend renders as text
   only, so the series colour key is invisible. Out of scope for this delivery; recommended as a
   ticket (move the two rules into the plot stylesheet or make them global).
3. **Plot story uses explicit off-palette hexes.** `genui-plot.stories.ts` keeps base colours
   `#22a06b`, `#e8590c` (Default) and `#9c36b5` (Long labels) as explicit `entry.color`, so the
   visual story exercises only chain index 0 and does not display the default palette's failing
   inks; the story is not in the audited file set and the base had the same literals. Context for
   B1, not a separate finding.
4. **Docs minor:** `genui-plot/README.md` says "the contract gate and the component spec both fail
   on" a literal hex; the component spec only scans the stylesheet (the contract gate scans
   `.ts/.html/.scss/theme.ts`). Wording only.
5. **Visual-check evidence gap closed here.** `REPORT.md` records `not visually verified`; the live
   walk above was completed at the reviewed head, so both story sets and their dark stories are now
   verified in prose.

## Decisions flagged during this review

DECISION FLAGGED FOR REVIEW: the reviewer's `## Tokens` line is reported in the verdict instead of
being appended to `REPORT.md` — the orchestrator's task scopes this reviewer to write only under
`evidence/`. The prompt's instruction to edit `REPORT.md` is not followed.

DECISION FLAGGED FOR REVIEW: B1 is blocking but routed to the planner (criterion 14 / palette), not
to the implementer — the exact chains are pinned by the acceptance criteria and the contract gate,
and no palette token clears 3:1 for a warning ink on white, so no implementer-only change exists.

## Tokens

not available (the harness exposes no token counter for this run)
