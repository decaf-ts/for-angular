# Entry component contract port — harness-ui slice: agent studio checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`
Run unit-lib: `npm run test:fast -- --include='**/harness-agent-editor*.spec.ts' --include='**/harness-agent-library*.spec.ts' --include='**/workflow/i18n.spec.ts'`
Run contract: `node workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/check-harness-agent-studio-contract.mjs --contract`
Run contract-state: `node workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/check-harness-agent-studio-contract.mjs`
Run roadmap: `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs`
Run lint: `rtk proxy npm run lint`
Run spec-types: `npx tsc -p tsconfig.spec.json --noEmit`
Run lib-types: `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`
Plan: `workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/plan.md`

25 checks in 3 slices · 0 one-way doors · 0 open, of which 0 block

Evidence policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
(2026-12-16) — no before/after screenshots; evidence is the contract gate, the deterministic specs
and the recorded gate commands. A visual check may be noted as prose in `REPORT.md`.

## Checks

### S1 - HarnessAgentEditor

**C1** - The editor folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 1)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green
Proof: run contract-state | check-harness-agent-studio-contract: rows 76-77 assigned to this spec

**C2** - The editor class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` class metadata, and its `.scss` holds only the host display rule (AC 2)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C3** - The editor selector, the `agent` input default, the `save`/`publish` outputs, the kept `OnPush`, the ten field signals, the `initials`/`toolList` computeds, `setting` and `onSubmit` are unchanged, and the spec drives them through the rendered DOM (AC 3)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.spec.ts
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C4** - `theme.ts` exposes `IHarnessAgentEditorTheme` and `harnessAgentEditorTheme` with the 32 slots, the `pillSuccess`/`scopeItemActive`/`buttonPrimary` variants compose their base slots, and the spec asserts every slot through the rendered DOM from the theme constant (AC 4)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.spec.ts
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C5** - The editor `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix` literals, zero non-white/black functional colour literals and zero relative `src/lib` imports, and the `#fff` occurrences are palette utilities (AC 5)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C6** - The 13 existing editor data-testids plus the additive `agent-title` render, `role="list"`/`role="group"`/`aria-label`/`aria-hidden` stay wired, every rendered `harness.studio.*` key stays, and the memory-scope mark comes from the `scopeItemActive` slot instead of a literal `is-active` class (AC 6)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.spec.ts

**C7** - The agent-to-signal projection, `initials` (`AI` fallback, one-word and two-word forms), `toolList`, `setting` (`—` fallback and `String(value)`), submit `preventDefault` plus `onSubmit` normalization (trimmed tools, `undefined` optional fields), the publish-disabled rule and the responsive stacking are preserved, and the 4 behavior tests pass (AC 7)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.spec.ts

**C8** - The editor implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 8)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.spec.ts
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C9** - The editor README documents what it is, the consumer API, the request normalization and publish-disabled rules, the i18n keys, the data-testid contract, the gotchas and the spec command (AC 9)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/studio/harness-agent-editor/README.md` and read each named section

### S2 - HarnessAgentLibrary

**C10** - The library folder carries the six contract artifacts, the flat files are gone, and `public-api.ts` exports the class from the folder path (AC 10)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green
Proof: run contract-state | check-harness-agent-studio-contract: rows 76-77 assigned to this spec

**C11** - The library class renders through `templateUrl`/`styleUrl`, keeps no inline `template:`/`styles:`/`host` class metadata, and its `.scss` holds only the `:host` layout rule (AC 11)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C12** - The library selector, the absence of product inputs/outputs, the kept `OnPush`, the seven signals, the `selectedId`/`filteredAgents` computeds, the public methods and the private `load`/`loadVersions` are unchanged, and the spec drives them through the rendered DOM and the fake API (AC 12)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-library/harness-agent-library.component.spec.ts
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C13** - `theme.ts` exposes `IHarnessAgentLibraryTheme` and `harnessAgentLibraryTheme` with the 30 slots, the `cardActive` and `cardPublishDraft` variants compose their base slots, and the spec asserts every slot through the rendered DOM from the theme constant (AC 13)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-library/harness-agent-library.component.spec.ts
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C14** - The library `.ts`, `.html`, `.scss` and `theme.ts` carry zero off-palette hex values, zero `color-mix` literals, zero non-white/black functional colour literals and zero relative `src/lib` imports, and the `#fff` occurrence is a palette utility (AC 14)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C15** - The existing library data-testids plus the additive `studio-agent-search`, `studio-agent-row` and `studio-agent-status` render, the `aria-pressed` selected state renders, `role="alert"`/`role="status"`/`role="list"`/`aria-busy`/`aria-label` stay wired, the hosted editor and test-bench tags keep their bindings, and every rendered `harness.studio.*` key stays (AC 15)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-library/harness-agent-library.component.spec.ts

**C16** - Loading, error, empty, first-row auto-selection, version loading, `createNew`, create-versus-update save with `Saved`, publish with `Published v<revision>` and the selected-revision update, versions failure, the case-insensitive filter, the `–` initials fallback, the verbatim hardcoded messages and the responsive three-to-two-to-one column stacking are preserved, and the 9 behavior tests pass (AC 16)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-library/harness-agent-library.component.spec.ts

**C17** - The library implements `IDecafComponent` (`className`, generated `uid` default, `locale`, `refreshing`, `enableDarkMode`, `elementClass`), carries `@Dynamic()`, and toggles the dark palette class from the media signal inside `untracked` (AC 17)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-library/harness-agent-library.component.spec.ts
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C18** - The library README documents what it is, the consumer API and absent product inputs/outputs, the states, the `HarnessUiApi` calls, the hardcoded messages gotcha, the i18n keys, the data-testid contract, the gotchas and the spec command (AC 18)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/studio/harness-agent-library/README.md` and read each named section

**C19** - Both `public-api.ts` export lines and the library's editor import point at the new folders, no file imports the flat `src/harness-ui/studio/harness-agent-*.component` path, and the barrel-only `workflow/i18n.spec.ts` stays unchanged and green (AC 19)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/i18n.spec.ts

### S3 - Stories, entry README, evidence, roadmap and gates

**C20** - Both story sets keep every export with the in-canvas toggle and the closing `Dark mode` entry, both module JSDoc blocks keep the characteristics enumeration, both story specs pass unchanged, and the library plays use `aria-pressed`, `studio-agent-search`, `studio-agent-row` and `studio-agent-status` instead of the old classes (AC 20)
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-agent-editor.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-agent-library.stories.spec.ts
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green

**C21** - The entry README names `HarnessAgentEditor` and `HarnessAgentLibrary` among the `theme.ts`-converted components, additively, and keeps the remaining-inline parity statement true (AC 21)
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green
Proof: walk - open `src/harness-ui/README.md` and read the converted-screens statement

**C22** - The evidence index records every gate command with its real output at the reviewed HEAD (AC 22)
Proof: walk - open `workdocs/ai/specs/features/entry-component-contract-port-harness-agent-studio/evidence/index.md` and read the implementation block

**C23** - Shared roadmap rows 76 and 77 are `in spec entry-component-contract-port-harness-agent-studio` in `roadmap.md` and `evidence/inventory.tsv`, row 78 stays outside this spec, and the roadmap and contract gates exit 0 in both modes at HEAD (AC 23)
Proof: run roadmap | check-roadmap: 173 rows
Proof: run contract | check-harness-agent-studio-contract: rows 76-77 assigned to this spec, contract green
Proof: run contract-state | check-harness-agent-studio-contract: rows 76-77 assigned to this spec

**C24** - The scoped lib run passes the editor component spec (4 behavior tests plus the theme and dark-mode tests), the editor story spec (3 tests), the library component spec (9 behavior tests plus the theme and dark-mode tests), the library story spec (2 tests) and `workflow/i18n.spec.ts` (4 tests) (AC 24)
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-agent-editor.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/studio/harness-agent-library/harness-agent-library.component.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/stories/harness-ui/harness-agent-library.stories.spec.ts
Proof: run unit-lib | ✓ for-angular-app src/harness-ui/workflow/i18n.spec.ts

**C25** - Lint passes and both TypeScript gates pass (AC 25)
Proof: run lint | All files pass linting.
Proof: run spec-types | exit 0, no diagnostics printed
Proof: run lib-types | exit 0, no diagnostics printed

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| editor contract artifacts (6) | `.ts` C1 · `.html` C1 · `.scss` C2 · `theme.ts` C4 · README C9 · spec C1 | - |
| editor theme slots (32) | root C4 · header C4 · avatar C4 · heading C4 · title C4 · revision C4 · spacer C4 · pill C4 · pillSuccess C4 · grid C4 · panel C4 · panelSpan C4 · plabel C4 · row C4 · field C4 · input C4 · vars C4 · var C4 · kv C4 · kvValue C4 · mono C4 · toolList C4 · toolRow C4 · toolDot C4 · toggle C4 · muted C4 · scope C4 · scopeItem C4 · scopeItemActive C4 · actions C4 · button C4 · buttonPrimary C4 | - |
| editor data-testids (14) | agent-title C6 · agent-revision C6 · agent-name-input C6 · agent-description-input C6 · agent-persona-input C6 · agent-provider-input C6 · agent-model-input C6 · agent-cheap-model-input C6 · agent-fallback-model-input C6 · agent-tools-input C6 · agent-memory-input C6 · agent-handoff-input C6 · agent-save C6 · agent-publish C6 | - |
| editor i18n keys (31) | editTitle C6 · newTitle C6 · published C6 · draft C6 · panel.identity C6 · panel.persona C6 · panel.model C6 · panel.tools C6 · panel.memory C6 · panel.handoff C6 · field.name C6 · field.description C6 · field.persona C6 · field.provider C6 · field.model C6 · field.cheapModel C6 · field.fallbackModel C6 · field.tools C6 · field.memory C6 · field.handoff C6 · field.temperature C6 · field.maxTokens C6 · field.costCap C6 · tools.empty C6 · memory.none C6 · memory.session C6 · memory.project C6 · memory.cross C6 · handoff.reviews C6 · action.save C6 · action.publish C6 | - |
| editor public API (18) | selector C3 · agent C3 · save C3 · publish C3 · name C3 · description C3 · persona C3 · provider C3 · model C3 · cheapModel C3 · fallbackModel C3 · tools C3 · memory C3 · handoff C3 · initials C3 · toolList C3 · setting C3 · onSubmit C3 | - |
| editor contract members (7) | `@Dynamic` C8 · className C8 · uid C8 · locale C8 · refreshing C8 · enableDarkMode C8 · elementClass C8 | - |
| library contract artifacts (6) | `.ts` C10 · `.html` C10 · `.scss` C11 · `theme.ts` C13 · README C18 · spec C10 | - |
| library theme slots (30) | root C13 · header C13 · headerActions C13 · title C13 · link C13 · button C13 · alert C13 · status C13 · studio C13 · list C13 · listHead C13 · listTitle C13 · search C13 · group C13 · card C13 · cardActive C13 · avatar C13 · cardBody C13 · cardName C13 · cardRole C13 · cardMeta C13 · cardPublish C13 · cardPublishDraft C13 · empty C13 · listFoot C13 · editor C13 · bench C13 · subtitle C13 · versions C13 · version C13 | - |
| library data-testids (11) | studio-agents-page C15 · studio-hierarchy-link C15 · studio-team-run-link C15 · studio-agent-new C15 · studio-agent-versions C15 · studio-agent-search C15 · studio-agent-row C15 · studio-agent-status C15 · studio-agent-id family C15 · studio-agent-publish-state family C15 · studio-agent-version family C15 | - |
| library i18n keys (11) | title C15 · hierarchy.list.title C15 · agentic.title C15 · action.new C15 · list.label C15 · list.filter C15 · list.agents C15 · list.empty C15 · list.note C15 · editor.draft C15 · versions.title C15 | - |
| library public API (17) | selector C12 · loading C12 · error C12 · message C12 · agents C12 · selected C12 · versions C12 · search C12 · selectedId C12 · filteredAgents C12 · onSearch C12 · initials C12 · ngOnInit C12 · select C12 · createNew C12 · save C12 · publish C12 | - |
| library contract members (7) | `@Dynamic` C17 · className C17 · uid C17 · locale C17 · refreshing C17 · enableDarkMode C17 · elementClass C17 | - |
| importers (3) | public-api editor C1 · public-api library C10 · library -> editor C19 | - |
| editor stories (7) | Default C20 · Draft C20 · New profile C20 · Validation C20 · Save C20 · Publish C20 · Dark mode C20 | - |
| library stories (10) | Default C20 · Selection C20 · Filter agents C20 · New profile C20 · Save C20 · Publish C20 · Loading C20 · Error C20 · Empty C20 · Dark mode C20 | - |
| additive hooks (5) | editor `agent-title` C6 · library `studio-agent-search` C15 · `studio-agent-row` C15 · `studio-agent-status` C15 · selected `aria-pressed` C15 | - |
| entry README (2) | editor C21 · library C21 | - |
| shared roadmap state (3) | `roadmap.md` rows 76-77 C23 · `inventory.tsv` rows 76-77 C23 · row 78 out of scope C23 | - |
| gates (7) | unit-lib C24 · contract C23 · contract-state C23 · roadmap C23 · lint C25 · spec typecheck C25 · lib typecheck C25 | - |

- Claims naming a selector, a testid, an importer path or a theme slot: C1, C3, C6, C10, C12, C15, C19 - each has a contract-gate or unit proof that would fail if the name or path were lost

## Swept

- validation: n/a - neither screen validates input; the editor emits a normalized request and the library surfaces API errors
- failure modes: C16 - an agent list failure renders the `role="alert"` banner, a versions failure resets to an empty list, and an empty registry explains itself; C7 - a blank optional field becomes `undefined` instead of an empty string
- idempotency: C16 - reloading the list and re-selecting a profile are safe; `save` and `publish` always re-read through `takeUntilDestroyed`
- authorization: n/a - no route guard or credential handling; the library renders what the API returns
- concurrency: C16 - every API subscription is tied to the component `DestroyRef`; no parallel merge or race between save and publish
- data lifecycle: C7/C16 - the editor repopulates all signals when `agent` changes; `createNew` clears the selection, versions and messages; publishing updates the selected revision from the returned version
- dependency failure: C16 - the library degrades to the error or empty state; the editor depends only on its input
- state transitions: C15/C16 - loading, error, empty, selected/draft/published card states, version list, and the dark palette reaction
- observability: C6/C15 - `role="alert"`, `role="status"`, `role="list"`, `aria-busy`, `aria-label`, `aria-pressed` and the data-testid families are the observable structure

## Handoff

- **Base commit:** `ba71e815f114934189127f8317771fab340e74a0` (branch `newForAngularMigrations`, 2026-12-16; the planning baselines first ran at `0a1938c5` and were re-run green at this HEAD, which the sibling rows 9-10 closing commit landed on during the run; the working tree carries the rows 11-12 implementation in flight, preserved unchanged)
- **Settled mid-build:** none yet
- **Dispatched:** planner run 2026-12-16 (this artifact set); implementer and reviewer not dispatched by the planner
- **Boundary:** baselines at the planning tree: scoped lib run green (5 files, 22 tests); lint green; both typechecks green; roadmap gate green (`check-roadmap: 173 rows, 48 ported, 73 pending, 3 done, 12 in spec, 37 excluded`); the new contract gate is green in default mode after the rows 76-77 assignment and red in `--contract` mode before implementation by design (6 errors: both flat files still present, both folders missing, the entry README does not name the two components)
- **Abandoned:** none
- **Walked:** not walked by the planner - the implementer may note a visual check of both stories in `REPORT.md` (no screenshots, per POLICY 2026-12-16)
