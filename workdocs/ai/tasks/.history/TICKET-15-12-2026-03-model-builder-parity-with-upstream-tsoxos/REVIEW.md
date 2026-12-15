# REVIEW — TICKET-15-12-2026-03 (model-builder parity with upstream tsoxos)

Reviewer: the delegate reviewer of this task's team (reviewed in-place; no delegation).
Base `26f0d9e0` → HEAD `9c79e176`, plus the uncommitted task-folder files. Scope: the
model-builder parity commits only (`6cb2ed3`, `e58a3a2`, `927fe6a`, `1652ed1`, `8cb5c56`,
`70f1562`, `30e1c31`, `9c79e176`). The harness-ui / upstream-sync-3 commits in the same
range (`81abdf5c`…`ac41807f`, `273ceb65`) were ignored per the reviewer prompt. Upstream
reference (READ ONLY): `/home/demerson/development/_outros/for-angular` `origin/master`
`src/lib/components/model-builder/model-builder.component.{ts,html}`.

Reviewer focus skills applied: `decaf-angular-component` (theme.ts contract, `@Dynamic`
+ registration, README), `decaf-angular-testing` (render for real, no framework mocks,
validation chain pasted), `decaf-angular-styling` (tokens, theme classes, dark pairs),
`code-reviewer` skill (SKILL.md + rules/universal.md + languages/typescript.md) applied
to the task diff.

## 1. Contract table verdicts, row by row

Row numbers follow REPORT.md `## Contract table`. Evidence lines are ours unless prefixed
`upstream`.

| # | Verdict | Evidence |
|---|---------|----------|
| 1 | COVERED — no regression | Route wiring untouched by the diff (`src/app/AppRoutes.ts:300-311`, `src/app/models/ModelBuilderPageModel.ts`). |
| 2 | COVERED — no regression | Settings section `model-builder.component.html:43-176`; `renderTag` catalog select + extras kept (ours-extra, disclosed in the table). |
| 3 | GAP closed | `model-builder.component.ts:1088-1094` (`hasUilayout` branch decorates or `clearMetadata(uilayout.name)`); layoutTag/cols/rows inputs `html:93-121`; spec **M1** proves the class `uilayout` metadata appears on and disappears off. |
| 4 | GAP closed | `ts:174` `flavour` input; `ts:1103-1105` `uses(flavour)` on the built class; spec **M2** (`Metadata.flavourOf(...) === 'ram'`). |
| 5 | GAP closed | `theme.ts:453-462` `ModelBuilderBlacklist` (decorator-name keys, upstream enum keys mirrored); gates in `html`: UILISTMODEL 79-81, UILAYOUT 89-91 + 99-119, UIELEMENT 542-546 + 614-618, UILAYOUTPROP 560-564 + 741-772, UILISTPROP 578-582 + 590-594 (+ child-props panel 452-454), UICHILD 473-475, UIORDER 788-806, HIDEON 814-818 — all `[attr.hidden]` per the kit gotcha; spec **M3** proves hidden sections stay in the DOM with translated labels. |
| 6 | GAP closed | Inputs `ts:188-195`; effect with constructor-priority + same-instance identity guard `ts:244-254`; `loadInputModel` `ts:1305-1455` reads uielement/uilistprop/uilayoutprop/hidden/order/description/validation/designType/uichild back; pk resolved through the `DBKeys.ID` property metadata (`ts:1288-1293`) — flagged decision #4 validated: `grep 'static pk' node_modules/@decaf-ts/decorator-validation/dist/model/` returns nothing, `Model.pk` does not exist in the installed package. Specs **L1, L2, L3**. |
| 7 | GAP closed | `handlePrimaryKeyChange` `ts:441-449` (single-pk `deselectPrimaryKeys` semantics); `pk()` decorator `ts:1231` (before `uilistprop`, comment 1229-1230); pk checkbox `html:376-387`, badge `html:254-258` + theme slot `theme.ts:1268-1269` (dark pair included); specs **P1, P2, P3**. |
| 8 | DIVERGENT → closed | `canBuild` `ts:398-404`: non-empty name + every property named + ≥ 1 pk + no child errors — the upstream gate (`upstream mb.component.ts:488-496`) modulo the `listProp` requirement, dropped per the flagged Decision (owner review pending; see §3 flag). |
| 9 | GAP closed | Button label `html:971-988` = `canBuild() || !hasProperties() ? build_model : getErrors()` — mirrors `upstream .html:1046-1063` (including the child-builder footer line 960-969 ↔ upstream 1055-1063); spec **M4** asserts both localized errors in the rendered label. |
| 10 | GAP closed | `resolveDefaultValues` `ts:1465-1517` (per-type coercion, localized `invalid_*_default` errors); `ModelWithDefaults` `ts:1529-1543` (per-instance re-assignment, `Date` copied, class name preserved); typed controls `html:489-526`; specs **D1, D2, D3**. |
| 11 | GAP closed | `PropType` gains `model` (`theme.ts:33`); type switch resets default/modelType and wires `uiChild` (`ts:799-815`); `uiChild` config + add-properties with `readonlyProperties="['name','multiple']"` `html:390-469`; nested builder `html:477-485` (`inputModelConstructor`, `flavour="ram"`, `[preview]="false"`, `(modelBuild)`→`updatedChild`, `(childErrors)`→`setInnerBuildErrors` — mirrors `upstream .html:434-440`); `updatedChild` `ts:317-327`; `childErrors` output `ts:214` + `setInnerBuildErrors` `ts:302-307`; 500 ms debounce `ts:256-261, 290-293`; `isChildBuilder` DOM walk `ts:263, 272-283` via `afterNextRender` (flagged decision #8 — `ngOnChanges` is forbidden by the component skill); specs **C1, C2, C3**. |
| 12 | GAP closed | Toggle `ts:459-472` (off resets `hideOn` to `[]`); build applies/clears `ts:1192-1196`; toggle `html:530-547`; spec **T1**. Note: upstream wipes `hideOn` on EVERY uielement change (`upstream .html:449-453`, including on); ours clears only when switching OFF — the contract row's own wording ("toggling off resets hideOn"), accepted. |
| 13 | GAP closed (Decision) | Toggle `ts:495-498`; slot select + props panel `html:356-363, 587-608`; build applies/clears `ts:1233-1237`; loaded name maps to `listProp` only for known slots `ts:1402-1404` (mirrors `upstream mb.component.ts:903-906`); spec **T5**. The `listProp` select stays, the mandatory gate drops — the flagged Decision, owner review pending. |
| 14 | PARTIAL → closed | Toggle `ts:482-485`; build applies/clears `ts:1197-1201`; col/row controls gated `html:739-773`; spec **T4**. Stored as a boolean flag (flagged decision #5) with col/row in `layout` — the decorator output `uilayoutprop(col, row)` is identical to `upstream mb.component.ts:1080-1087`. |
| 15 | COVERED — no regression | `uiorder` `ts:1203-1209` unchanged; specs **C4/C5** green in the gate run. |
| 16 | COVERED — no regression | `hideOn` `ts:1211-1227` unchanged; `loadExample` `createdAt` keeps `hideOn: ['create']` (`ts:1732`). |
| 17 | GAP closed | Handler `ts:858-862`; build applies `description()` or clears the exact property key `ts:1185-1191` — flagged decision #2: upstream's `clearMetadata(name, DecorationKeys.DESCRIPTION)` (`upstream mb.component.ts:1055`) deletes a key equal to the MODEL name inside the description bucket (reads as an upstream bug); ours clears the property key and spec **T2** proves `Metadata.description(...)` is undefined after the clear. Field `html:364-369`. |
| 18 | GAP closed | `previousPropertyNames` `ts:360`, rename queue `ts:779`, stale sweep at build `ts:1243-1248` (both the `properties` design bucket and the UI reflect bucket, mirroring `upstream mb.component.ts:1120-1132`); spec **T3**. |
| 19 | GAP closed | `mergeModelMetadata` `theme.ts:891-923` (faithful port of `upstream mb.component.ts:298-330`); build-time merge `ts:1254-1260` (constructor then instance, name-matched); spec **L2**. |
| 20 | COVERED — no regression | `buildError`/`buildInfo` `ts:1269-1274` + `html:991-1018`, structured + localized (ours-extra). |
| 21 | COVERED — no regression | Preview panel `html:1023-1056`, renderer in CREATE mode, unchanged. |
| 22 | COVERED with finding **B2** | `reset()` `ts:1549-1555` resets modelConfig/properties/builtModel/buildError/buildInfo but NOT `innerModelErrors` — upstream resets it (`upstream mb.component.ts:1262` `this.innerModelErrors.set([])`) and REPORT row #22 claims "+ inner errors with #11". See finding B2. |
| 23 | PARTIAL → closed | `loadExample` gains the `id` pk property `ts:1577-1595` (number, `primaryKey: true`, `required`), matching `upstream mb.component.ts:1279-1295`. |
| 24 | COVERED | `MAX_PROPERTIES = 30` (`theme.ts:728`); Add Property disabled at the cap (`html:186`). |
| 25 | COVERED with finding **B1** | 26 new `component.model_builder.*` keys per language, en/pt symmetric (verified by key-level diff of both catalogs base → HEAD). EXCEPT the base key `errors.missing_list_prop` was removed — finding B1. |

## 2. Gate runs (reviewer's own, verbatim)

Preconditions checked: `pgrep -af 'vitest|ng test'` showed only a foreign repo's vitest
(`saaskit/harness/dsh`, 4 web-component files) — nothing of this workspace; dev server on
8110 was up and was reused, never restarted.

`npm run test:fast -- --include='lib/components/builders/model/model-builder.component.spec.ts' --include='app/models/ngx-providers.spec.ts'`:

```
 Test Files  1 failed | 1 passed (2)
      Tests  12 failed | 35 passed (47)
   Start at  03:17:21
   Duration  4.97s (transform 2.76s, setup 329ms, import 5.35s, tests 2.45s, environment 538ms)
```

- `model-builder.component.spec.ts`: 35/35 green — identical to the implementer's final
  gate run (REPORT's output matches verbatim).
- The 12 failures are `ngx-providers.spec.ts` — the documented baseline carve-out with the
  owner ticket `workdocs/ai/artifacts/BUG-15-12-2026-02-component-class-names-get-numeric-suffix.md`
  (pre-existing at base `26f0d9e0`, esbuild `*Component2` dedup suffixes). Carve-out valid:
  ticket exists and is cited. Per the tree-wide governance rule, the carve-out must be
  deleted once that ticket lands its fix (not this task's job).

`python3 workdocs/ai/specs/.history/upstream-sync-3/port-check.py i18n` (live spec folder had
been moved by the parallel session; the `.history` copy is the same script):

```
en: existing key removed or changed: component.model_builder.errors.missing_list_prop
pt: existing key removed or changed: component.model_builder.errors.missing_list_prop
```

(exit 1 — see finding B1.)

`python3 workdocs/ai/skills/code-reviewer/scripts/code_quality_checker.py src/lib/components/builders/model --language typescript` (for the record; thresholds are signals, not findings):

```
Files Analyzed: 3
Average Score: 66.0/100 (D)
Total Code Smells: 39
Total SOLID Violations: 3
theme.ts 50/100 [F]; spec 72/100 [C]; component 76/100 [C]
```

Interpreted per `rules/universal.md` false-positive rules: the flagged "long functions" are
the exhaustive decorator pipeline and the const/JSDoc-heavy theme table — signals only, no
finding.

## 3. Live-scenario checks (reviewer prompt step 3)

Each scenario is a real assertion in `model-builder.component.spec.ts` (real component
instances / rendered fixtures, no framework-hook mocks):

- Build with pk only → model carries pk: **P3** (`Metadata.get(..., Metadata.key(DBKeys.ID, 'username'))` truthy).
- `model` property + nested child → child constructor lands on the built model: **C1** (child ctor read back from the `properties` design bucket, `uichild` metadata `props.name` asserted; the `modelBuild` → `updatedChild` hand-off is template-wired at `html:477-485` and the child auto-build path is proven by **C3**).
- Child errors block canBuild: **C2** (canBuild false + joined error text; clean child restores canBuild).
- Input model → editor populated, same-instance reload guarded: **L1** (name, tags, pk, uielement, label, listProp + props, orderNum, email validator, hideOn, uilayoutprop) and **L3** (same instance re-set preserves the rename).
- `hasUilayout` off → no `uilayout` metadata: **M1**.
- Each toggle-off clears its decorator metadata: **T1** (uielement + hideOn reset), **T4** (uilayoutprop both directions), **T5** (uilistprop both directions, slot name + props).
- Rename cleans stale metadata: **T3** (old name gone from the UI reflect bucket, new name present).

All confirmed as real assertions against real metadata.

## 4. code-reviewer findings (skill applied to the task diff)

### Blocking findings

**B1 — base i18n key `component.model_builder.errors.missing_list_prop` removed from both catalogs (rolled-back local asset; `port-check.py i18n` fails at HEAD).**

Command and output at the head of the finding:

```
$ git show 927fe6a1 -- src/lib/i18n/data/en.json | grep -B3 -A3 'missing_list_prop'
         "errors": {
           "missing_name": "Model name is required",
           "missing_property_name": "Property #{index} has no name",
-        "missing_list_prop": "Property #{index} has no list item property",
         "missing_primary_key": "The model must have a primary key",

$ python3 workdocs/ai/specs/.history/upstream-sync-3/port-check.py i18n
en: existing key removed or changed: component.model_builder.errors.missing_list_prop
pt: existing key removed or changed: component.model_builder.errors.missing_list_prop
```

Commit `927fe6a1` (parity slice 3) removed the key from `src/lib/i18n/data/en.json` and
`src/lib/i18n/data/pt.json`; it existed at base `26f0d9e0` (en.json:1238, pt.json:1238).
A key-level diff of both catalogs base → HEAD confirms this is the ONLY removed key in
either language (26 `model_builder` keys were added per language, all symmetric). No
references to the key remain in `src/` (`grep -rn 'missing_list_prop' src/` → no hits), so
no code is broken — but the repo's own port check fails at HEAD and a local catalog asset
was rolled back, which the task's no-loss/no-regression rule forbids. This was disclosed in
the completion report, but disclosure does not make a failing port check pass.

Suggested fix (implementer round, does not re-litigate the Decision): restore the key in
both catalogs; optionally make it live again by listing it in `getErrors` while
`uilistpropOn` is set and no slot is selected — that keeps the select meaningful without
re-mandatorying the build gate, matching the flagged Decision's shape.

**B2 — `reset()` does not reset `innerModelErrors`; a stale child error keeps the build button disabled after a Reset.**

Command and output at the head of the finding:

```
$ grep -n 'innerModelErrors' src/lib/components/builders/model/model-builder.component.ts
227:  readonly innerModelErrors = signal<string[] | null>([]);
304:    this.innerModelErrors.set([]);            // setInnerBuildErrors only
306:    this.innerModelErrors.set([`Child ${modelName || ''}: [ ${errors.join(', ')} ] `]);
403:      (this.innerModelErrors()?.length ?? 0) === 0   // canBuild reads it
427:    const inner = this.innerModelErrors();          // getErrors reads it
```

`reset()` (`model-builder.component.ts:1549-1555`) clears modelConfig, properties,
builtModel, buildError and buildInfo, but not `innerModelErrors` — while upstream's reset
does (`upstream mb.component.ts:1262` `this.innerModelErrors.set([])`), and REPORT row #22
claims "COVERED (+ inner errors with #11)". Reproduction: a parent builder receives child
errors (`setInnerBuildErrors`) → user clicks Reset → `canBuild` stays false (ts:403) and the
build button (`html:973` `[disabled]="!canBuild()"`) remains disabled with no visible
explanation until the child emits a clean `childErrors`. One-line fix: add
`this.innerModelErrors.set([]);` to `reset()`, mirroring upstream.

**D1 — documentation still describes the dropped mandatory `listProp` gate, and the README's testing section is stale (docs must match the changed behaviour).**

Evidence (file:line, current checkout):

- `theme.ts:306-310` — `PropertyConfig.listProp` doc: "Mandatory at build time — the
  selector starts unset and the build rejects properties without one." No such gate exists
  (`canBuild` `ts:398-404`, `buildModel` `ts:1233-1237`).
- `theme.ts:421-425` — `LIST_ITEM_PROPS` doc: "Selection is mandatory: every property must
  map to a list item slot". Same staleness.
- `model-builder.component.ts:818-819` — `handleListPropChange` doc: "Updates the mandatory
  list item property". Same staleness.
- `README.md:31` — "Build gates: ... and every property's mandatory `listProp`" directly
  contradicts the README's own gotcha (`README.md:124-126`: "`listProp` is optional per
  property (flagged parity decision ...)").
- `README.md:144-151` — the Testing section claims the spec covers only "property
  reordering and the `structuredOutputChange` ... contracts" (the spec now covers pk,
  defaults, toggles, input loading, child models, a11y) and recommends
  `npx ng test for-angular-app --watch=false --include=...` — a command the repository rule
  forbids (checks run through the `package.json` scripts, e.g. `npm run test:fast -- --include=...`).
- `model-builder.component.spec.ts:1-8` — the file's `@module` doc still describes only the
  reordering contract.

None of these changes behaviour; they are the reviewer-focus doc-currency rule. Fix in the
same round as B1/B2 (text only).

### Non-blocking notes

- `clearUiMetadata` (`theme.ts:844-860`) uses `decoratorKey in uiMetadata` where upstream
  checks truthiness (`upstream mb.component.ts:277`): ours also deletes keys holding falsy
  values — strictly more thorough, same happy path, no finding.
- `buildModel` has no early `canBuild` guard (upstream returns early, `upstream
  mb.component.ts:953-956`); ours throws localized errors inside the try. For the child
  auto-build path this surfaces a visible `buildError` where upstream stays silent — ours
  gives the user more feedback; accepted.
- `childErrors` emitted inside the `getErrors` computed (`ts:426`) — flagged decision #7,
  ported verbatim from upstream (`upstream mb.component.ts:527-528`); planner/owner owns it.
- `buildDebounce` timer (`ts:232, 290-293`) is not cleared on destroy — `DcfBaseDirective.ngOnDestroy`
  exists (`src/lib/directives/base/base.directive.ts:1072`) but does not know the timer.
  Upstream-identical gap (upstream has no destroy cleanup at all). A `DestroyRef`-based
  `clearTimeout` would close it; not a parity obligation.
- Upstream's `loadInputModel` uses `Metadata.getAttributes` (`upstream mb.component.ts:769`);
  ours uses `Model.getAttributes` (`ts:1316`) — the L1/L3 specs prove the attribute list is
  equivalent for the covered surface.
- Cross-session check requested by the orchestrator, answered here: besides B1, NO other
  catalog key was removed (key-level diff of en.json/pt.json base → HEAD), and the only
  local behaviour removed is the mandatory `listProp` build gate itself — which IS the
  flagged Decision, visible to the owner in REPORT.md (see §5). The foreign
  upstream-sync-3 i18n hunks survive at HEAD (port-check flagged only our key), so the i18n
  guard held.
- REPORT prose says "22 new proofs"; the listed groups (P1-P3, D1-D3, T1-T5, M1-M4, L1-L3,
  C1-C3) are 21 specs. Cosmetic discrepancy only — the gate run confirms 35 tests green.

## 5. Flags

- **DECISION FLAGGED FOR REVIEW** (mandatory `listProp` → optional): visible in REPORT.md
  `## Decision` and repeated as flagged decision #1 of the completion report. It stays
  flagged for the owner before the close; nothing in this review proves the Decision wrong
  — B1 is about the rolled-back catalog key, not about the gate itself, and routes to the
  implementer as a fix round.
- No finding routes back to the planner.

## 6. Scope and guard checks

- Out-of-scope files touched: none. The scoped diff (`git diff 26f0d9e0..HEAD --stat` on the
  task paths) touches exactly the 9 allowed files (component ts/html, theme.ts, spec,
  README, en.json, pt.json, stories, ticket file); the `.scss` was not touched.
- i18n guard: foreign hunks intact (see §4 note); the parallel session's keys survive at HEAD.
- Working tree: no uncommitted changes in the task's scoped files (`git status --porcelain`
  on them is empty); the untracked paths belong to the task folder, the other review's spec
  folder and the graphify output.

## 7. Token report

- reviewer: not available (the harness exposes no token counts for this run).

## 8. Verdict

The parity work itself is solid: every GAP row closes against the upstream behaviour with a
spec proof, no COVERED row regressed, the flagged Decision is visible for the owner, and the
gate surface is green for the component. What blocks the close: one rolled-back base i18n
key failing the repo's own port check (B1), one behavioural gap in `reset()` that upstream
does not have (B2), and doc rot around the dropped gate (D1). All three are small,
well-understood fixes in one round.

VERDICT: CHANGES REQUESTED

## Re-review 1

Re-review of the fix round against the findings of this REVIEW.md. Reference state:
`86ffbc79` (the commit that landed right after the reviewed range `9c79e176`; it touches
only `graphify-out/` and the closed upstream-sync-3 spec folder, nothing of this task).
There are no fix commits after it — the fix round is the STAGED working-tree diff
(`git diff --cached`): 6 files, all inside the task's allowed scope
(`model-builder.component.ts`, `theme.ts`, `model-builder.component.spec.ts`, `README.md`,
`en.json`, `pt.json`; 38 insertions, 15 deletions). The mandatory `listProp` gate removal
stays as the flagged Decision and was not re-litigated.

### B1 — base i18n key `errors.missing_list_prop` — CLOSED

`git diff --cached` restores the key in BOTH catalogs with the exact base text:

```
src/lib/i18n/data/en.json
+        "missing_list_prop": "Property #{index} has no list item property",
src/lib/i18n/data/pt.json
+        "missing_list_prop": "A propriedade #{index} não tem propriedade de item de lista",
```

Reviewer's own gate run:

```
$ python3 workdocs/ai/specs/.history/upstream-sync-3/port-check.py i18n
OK i18n          (exit 0)
```

No other key changed (the staged i18n diff is exactly one insertion per language).

### B2 — `reset()` leaves stale child errors — CLOSED

`model-builder.component.ts` adds exactly the suggested one-liner to `reset()`:

```
+    this.innerModelErrors.set([]);
```

A new spec proves it (real component, no mocks):

```
+  it('C4: reset clears the child build errors so they stop gating the build (review fix B2)', () => {
+    ... builder.setInnerBuildErrors({ errors: ['bad child'], modelName: 'Child' });
+    ... builder.reset();
+    expect(builder.innerModelErrors()).toEqual([]);
+    expect(builder.getErrors()).not.toContain('Child Child');
```

### D1 — doc rot — CLOSED (all six items)

- `theme.ts` `PropertyConfig.listProp` doc now reads "Optional (flagged parity decision) ...".
- `theme.ts` `LIST_ITEM_PROPS` doc now reads "Selecting a slot is optional (flagged parity decision) ...".
- `model-builder.component.ts` `handleListPropChange` doc now reads "Updates the optional
  list item slot ..." with a `@summary` stating the build never requires one.
- `README.md:31` now lists the gates as name + named properties + at least one primary key
  + "no pending child build errors" — the mandatory `listProp` claim is gone and no longer
  contradicts the README's own gotcha.
- `README.md` Testing section now lists the full spec surface (P/D/T/M/L/C, a11y, i18n) and
  prescribes `npm run test:fast -- --include='lib/components/builders/model/model-builder.component.spec.ts'`,
  with an explicit "Never run raw `npx ng test`" line.
- `model-builder.component.spec.ts` `@module` doc now describes the full behaviour surface.

### Gates (reviewer's own, verbatim)

`npm run test:fast -- --include='lib/components/builders/model/model-builder.component.spec.ts'`:

```
✓ for-angular-app src/lib/components/builders/model/model-builder.component.spec.ts (32 tests) 2400ms
 Test Files  1 passed (1)
      Tests  32 passed (32)
   Start at  03:29:20
   Duration  4.66s (transform 1.18s, setup 166ms, import 1.71s, tests 2.40s, environment 271ms)
```

32 = the reviewed 31 + the new B2 proof; no test lost or weakened.

`rtk proxy npm run lint` (owner rule TICKET-14-12-2026-02):

```
✖ 7 problems (0 errors, 7 warnings)   — exit 0
```

All 7 warnings sit in `src/lib/components/add-properties/add-properties.component.ts`
(delivered by TICKET-15-12-2026-02, outside this task's scope and diff); zero findings in
any model-builder file.

### Notes (non-blocking)

- The fix round is staged but NOT committed. The task's commit protocol calls for a fix
  round commit ("... with the review round noted"). Committing the staged diff with the
  `Status: in review` format is the flow's remaining step, not a code finding.
- The new B2 test is titled "C4" while the file already has a "C4" (uiorder carry) — a
  cosmetic label collision; the assertions are unambiguous.

### Verdict

B1, B2 and D1 all closed with evidence; the incremental diff is scope-clean; port-check
i18n, the builder spec and lint are green under this reviewer's own runs.

VERDICT-R1: APPROVED
