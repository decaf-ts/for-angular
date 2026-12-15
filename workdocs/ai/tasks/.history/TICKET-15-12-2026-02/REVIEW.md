# Review: TICKET-15-12-2026-02 (port add-properties to the new component standard)

Date: 2026-12-15. Delegate reviewer, own run in worktree `.agents/worktrees/c31ee946`.
Diff reviewed: `git diff 93cedec2..HEAD -- . ':(exclude)graphify-out'` (5 commits, 12 files, +1175).
Reviewed against `workdocs/ai/artifacts/TICKET-15-12-2026-02-port-add-properties-to-the-new-component.md`
(three defects + acceptance), the implementer report `REPORT.md`, `AGENTS.md`, and the skills
`code-reviewer` (SKILL + universal + typescript), `decaf-angular-component`, `decaf-angular-styling`,
`decaf-angular-storybook`, `decaf-angular-testing`.

## Findings (blocking)

None.

## Verified checks

- **Defect 1 fixed.** Template `add-properties.component.html:31` calls
  `modifyProperty(key, propValue.value)` — row key and value input only, never `$index`, never the
  name input. Spec `defect 1: ...` asserts row 0 edits emit and `Object.keys` stay `['name', 'role']`.
- **Defect 2 fixed.** `deleteProperty` tombstones into `deletedKeys`
  (`add-properties.component.ts:218-227`); `snapshot()` (296-300) drops tombstoned keys from
  `objectKeys()`, the rendered rows and every emit; `constructObject` (180-192) re-enables a key
  added again through the new-property row. Spec `defect 2: ...` asserts the deleted key leaves the
  list and the emitted object.
- **Defect 3 fixed.** `isReadonly` guard inside `modifyProperty` (202-203) and `deleteProperty`
  (218-219), on top of the template's disabled buttons and readonly inputs. Spec `defect 3: ...`
  asserts zero emissions and preserved values for a readonly key through the methods directly.
- **Scoped spec re-run by the reviewer (own proof).** Command:
  `npm run test:fast -- --include='**/add-properties.component.spec.ts'` →
  `Test Files 1 passed (1) / Tests 13 passed (13)` (13 tests, 742ms). No test process was running
  before the run (`pgrep` for the prompt's wait loop matched nothing).
- **theme.ts contract.** `IAddPropertiesTheme` + `addPropertiesTheme` (`as const satisfies`), nine
  slots (`root`, `row`, `field`, `label`, `input`, `actions`, `saveButton`, `removeButton`,
  `addRow`), every slot used in the template, `dcf-` prefixed hooks, `dark:` counterparts in the
  same strings, `.dcf-touch-target` on the icon buttons, the shared text-field focus pattern on the
  input and outline-only indicators kept on the buttons, approved muted pairing
  `text-gray-500 dark:text-gray-400`, no hex values. Spec asserts every slot through the DOM with
  `expectSlotRendered` over all nine slots (`theme slot sweep` test).
- **i18n.** 10 keys under `component.add_properties` in BOTH `en.json` and `pt.json`; every
  user-visible string in the template resolves through `translate`; the spec enumerates the
  template's keys against both catalogs from the file source.
- **A11y.** Icon-only buttons carry translated `aria-label`s; every input is wrapped in a label;
  no static `id`s; no inline `style` attributes outside the `ngx-decaf-icon` child (which sets its
  internal SVG style by contract); disabled is native `disabled` + `readonly` attributes.
- **Component standard.** `DcfAddPropertiesComponent`, `@Dynamic()`, implements `IDecafComponent`
  (`className`/`elementClass`/`uid`/`locale`/`refreshing`), signals API only (no
  `@Input`/`@Output`/`EventEmitter`/`ngOnChanges`), OnPush, standalone with `CommonModule`,
  `templateUrl`/`styleUrl`, explicit return types, no `any` (`unknown` used), full JSDoc,
  dark palette through `NgxMediaService.isDarkModeSignal()` in an `effect` with `untracked`
  (the `DcfCardComponent` reference pattern), `theme` property name, no Ionic imports needed.
- **Barrels.** `src/lib/components/index.ts` exports the component alphabetically (first entry);
  spec asserts registration under `ngx-decaf-add-properties` and the export from both
  `../index` and `../../public-apis`.
- **Story.** `src/stories/add-properties.stories.ts` follows the `getStoryMeta` pattern with the
  real component, args-driven stories (Default, Readonly properties, Empty), flow stories with
  `play()` interactions (Add property, Discard draft), outputs wired with `fn()`, and the closing
  `Dark mode` story that enters in dark and carries the in-canvas toggle. Upstream shipped no
  story; the coverage rule is met.
- **Visual verification (reviewer's own Storybook dev server, port 6007, stopped by PID).**
  Light `Default`: two rows with translated labels/placeholders, readonly row's buttons visibly
  dimmed, editable row's actions active, dashed new-property row. Light `Readonly properties`:
  id/name rows read-only with disabled actions, role row editable. `Dark mode`: enters dark, dark
  surfaces/borders/inputs on both instances, in-canvas theme toggle rendered. Console on all three
  stories: only the documented `favicon.ico` 404 and the global `useDefaultLang` deprecation
  warning; no story errors. Reviewer screenshots (gitignored):
  `workdocs/ai/reports/TICKET-15-12-2026-02-shots/review-default-light.png`,
  `review-readonly-light.png`, `review-dark-mode.png`. Server lifecycle: started
  `npm run storybook -- --port 6007`, listening PID 1552281, killed by that PID, port refused
  afterwards.
- **Model-builder wiring (ticket item) not applicable — claim verified.** `grep -rn
  "add-properties|AddProperties|addProperties"` over `src/lib`, `src/app`, `src/stories` returns
  only the component's own files, `src/lib/components/index.ts` and the story: no consumer, and
  the local model builder owns its property editor.

## Flagged decisions (from the implementer report) — reviewer rulings

1. **Upstream `.scss` deleted vs commented out** — ACCEPTED. Proof: upstream
   `add-properties.component.scss` is 404 lines with 8 `model-builder` matches; only two
   non-`model-builder` selectors exist (`.uilistprop__property-advanced`, `.action-buttons`), and
   this template renders none of the upstream classes (its `dcf-flex*` wrappers are replaced by
   theme Tailwind slots). The component-relevant visuals were rebuilt in `theme.ts`; keeping 402
   dead page styles as a consultation block would be noise, not consultation.
2. **Barrel exports the component only, not `theme.ts`** — ACCEPTED. The component skill exports
   a theme by path only when consumers need the types; none exist yet (grep above). The spec pins
   the component's barrel export; a consumer that needs `IAddPropertiesTheme` adds the export then.
3. **Story commit typed `feat(stories)` vs `docs(stories)`** — ACCEPTED. Recent `docs(stories)`
   commits were docs-only edits; this adds the new component's full story set, which is a feature
   deliverable of the port.
4. **No-inline-style assertion scoped outside `ngx-decaf-icon`** — ACCEPTED. The icon child
   component sets `style` on its internal SVG by its own contract; scoping the assertion to the
   elements this template owns is the correct precision, and the icon's contract is covered by its
   own spec.

## Notes (non-blocking)

- **N1 — pre-existing lint fatal outside the diff; report's lint claim conflicts.** Proof: my
  `npm run lint` exits 1 with exactly one fatal parsing error on `.storybook/main.ts` ("not found
  by the project service"), and `eslint.config.mjs:29` sets
  `projectService: { allowDefaultProject: ['*.config.ts'] }`, which structurally cannot match that
  file; `.storybook/main.ts` is untouched by this diff and zero messages were reported on any of
  the diff's files (grep for `add-properties` in the lint output: 0 hits). The report claims
  `rtk proxy npm run lint` printed "All files pass linting." — my run contradicts that; likely an
  rtk/environment difference. Either way the diff introduces no lint error, so this does not block.
- **N2 — fails-before/pass-after accepted from the report's own run.** The report documents
  reintroducing the three upstream behaviors and getting exactly `3 failed | 10 passed (13)`, then
  `13 passed (13)` after restore. Re-running that proof would require editing source files, which
  this review is prohibited from doing. Reading each defect spec confirms it targets exactly the
  defect behavior, so the claimed failures map to the right tests.
- **N3 — editable rows' name input is effectively display-only.** It binds `[value]="key"` and has
  no input handler, so typed name edits are silently discarded on save (upstream kept the same
  `[value]="key"` binding, and its 3-argument call made the name input corrupt data — the ticket's
  prescribed fix removed it from the write path). The README documents "the name input is never
  written into the object". Consider making it always `readonly` in a follow-up; not a defect.
- **N4 — heavy gates accepted from the report, not re-run.** The report cites clean
  `tsc -p tsconfig.app.json` / `tsconfig.spec.json`, a successful `npm run build:lib` with
  `DcfAddPropertiesComponent` in `dist/lib/types/decaf-ts-for-angular.d.ts`, and a full
  `npm run test:fast` with JUnit `failures=0 errors=0`. The reviewer re-ran the scoped spec (own
  proof above) and skipped repeating build/full-suite (test economy; the barrel export is the
  packaging-sensitive part and the report's dts citation covers it).
- **N5 — unrelated local worktree changes.** The worktree carries local modifications outside the
  review range (`graphify-out/GRAPH_REPORT.md`, `graphify-out/graph.json`, `src/assets/core.css`);
  not part of this ticket and not reviewed.
- **N6 — minor story style point.** The `Add property` story's custom `render` re-binds args the
  default render already binds (the storybook skill calls such a render noise). Behavior is
  identical; harmless.

## Token usage

not available

VERDICT: APPROVED
STATUS: DONE
