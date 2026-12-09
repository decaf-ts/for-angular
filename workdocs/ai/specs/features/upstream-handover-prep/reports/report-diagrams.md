# Report: diagrams batch
Method: base = upstream bba76aea (2026-11-10). 55 of 88 shared files equalled base -> upstream copied whole. 33 diverged -> git merge-file 3-way, 10 conflicting files resolved by hand. 5 shared stories: upstream patch applied, rejected hunks ported by hand.
Files: 58 new (+3 extra: n8n/index.ts, n8n/README.md, templates/index.ts) ; 88 shared (82 diagrams + 6 stories). 20 specs Jest->Vitest (vi/Mock/MockInstance/MockedObject). 6 new stories adapted to @storybook/angular-vite + getStoryMeta, title Components/Diagrams/...
port-map.md `## diagrams`: 58 ported + 3 ported extra + 1 dropped (.vscode/launch.json) + 1 superseded (cron-builder.stories.ts:57-65) + 87 applied. check-port.mjs: 0 missing for my paths.
Checks: C1/C2 ok (my paths). C3 ok (grep empty). C9 `npm run test:graph`: 90 files, 1332 passed. build:lib ok. build:app ok. storybook:build rc=0. tsc over diagrams+graph/cron stories: 0 errors in my files. Prettier: most upstream-sourced files were already prettier-dirty at HEAD; formatted new files and the HEAD-clean ones only (54).
Not run: `ng test` for src/stories/graph-sticky-note.stories.spec.ts (whole bundle currently fails on other batches' in-flight src/agent/src/lib/src/scrum compile errors).
Fixes beyond port: bundle-wall.spec.ts `ng build app ...` -> `ng build for-angular-app --configuration development` (dropped --output-hashing/--source-map/--named-chunks: builder rejects them); ResizeObserver stub (vi.stubGlobal) in 3 graph-renderer specs (annotations, canvas-controls, capabilities) because jsdom lacks it.
Deviations / DECISION FLAGGED FOR REVIEW:
- DECISION FLAGGED FOR REVIEW: kept our `if (node.loop?.body?.nodes?.length) continue;` ghost guard in GraphDiagramAdapter (upstream dropped nested loop.body projection and its test) vs upstream behaviour — our spec "projects canonical nested loop body..." fails otherwise.
- DECISION FLAGGED FOR REVIEW: kept our stricter isSameOriginRelativePath (GraphRunClient.ts) vs upstream weaker scheme regex.
- DECISION FLAGGED FOR REVIEW: kept `@ionic/angular` (not /standalone) in edit-modal and 2 specs, our `$any` casts, our story titles, getStoryMeta.
- DECISION FLAGGED FOR REVIEW: added export of graph-canvas-control.service to components/index.ts (upstream does not) so graph-toolbar story can import from the barrel.
- i18n: no pending keys (upstream has no graph.* keys; code uses fallbacks). Wrote src/assets/i18n/pending/diagrams.json = {"en":{},"pt":{}}.
Needs outside my paths: src/cron/components/cron-selector-field/cron-selector-field.component.ts:141 tsc error 'boolean | undefined' (agent batch; collapsable input); src/cron must keep `collapsable` input used by cron-selector-field.stories.ts.
Difficulties: shell `diff` and grep are rtk-wrapped (use /usr/bin/diff); story files diverged heavily so patch fuzz needed manual repair (graph-toolbar misplaced provider).
