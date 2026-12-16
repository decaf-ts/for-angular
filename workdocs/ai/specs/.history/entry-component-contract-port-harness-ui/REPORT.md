# REPORT — entry component contract port, harness-ui slice (session activities)

**Base commit:** `77b8118acaf6ce22340a949f0a91ba0490ec0b5d` (branch `newForAngularMigrations`)

## Cross-reference and owner decision

This is the second spec of the `entry-component-contract-port` series. The parent spec
`workdocs/ai/specs/features/entry-component-contract-port/` holds the contract rules and the
173-component `roadmap.md`; its rows 1-2 (`HarnessFilePreviewComponent`,
`HarnessRewindConfirmComponent`) are in flight in that spec. This spec takes the next pending
harness-ui row.

Owner decision, 2026-12-16 (verbatim): "harness ui foi deixada de fora de proposito, mas agora ela
entra e a regra muda, ela segue os componentes com a skill determina, mas pra fazemos uma spec
indidivual, entregar essa vc manda escrever a dela".

The shared roadmap row 3 is set to `in spec entry-component-contract-port-harness-ui` in
`roadmap.md` and in `evidence/inventory.tsv` (the parent gate compares the two files, so both move
together). Row 4 stays `pending`.

DECISION FLAGGED FOR REVIEW: the row 3 assignment was written to both `roadmap.md` and
`evidence/inventory.tsv` vs `roadmap.md` only - the parent `check-roadmap.mjs` fails any row whose
`roadmap.md` status differs from `inventory.tsv` (`inv.status !== row.status`), so a roadmap-only
edit would leave the delivered parent spec's gate red; the inventory is the machine twin of the
same shared roadmap, not a separate artifact.

## Playbook: feature

Route: **spec** via `spec-lean`. One harness-ui component reaches the component contract; story,
evidence and the shared roadmap state ship with it.

## Trace

- Entry surface: `src/harness-ui/public-api.ts:191` exports the class and `:192-204` exports the
  projection model and its types; the folder path does not change, so no consumer import moves.
- Current state: single component file with an inline template (line 30) and inline styles (line
  111), no `theme.ts`, no component README, no `@Dynamic()`, no `IDecafComponent`; the styles carry
  nine off-palette hex fallbacks inside `var(--dcf-alias-*, <hex>)`; the class already has OnPush.
- Consumers: no in-repo host renders `ngx-decaf-harness-session-activities` today; the Storybook
  story and the component/model specs are the only surface. `session-activities-model.ts` is the
  projection/ordering helper (29 tests) and stays unchanged.
- The contract analog is `src/agent/components/chat-greeting/`: external template/styles,
  `theme.ts` class slots, `IDecafComponent`, dark-palette effect, README, canonical story.
- `src/harness-ui/README.md:10` still says the entry keeps inline styles as upstream parity; the
  parent slice edits that line for its two screens, so this spec's edit lands after it.

## Data shape

One stateless presentational component. The only structured state is the projected section list
(`HarnessSessionActivitySection[]` → `sessionActivityViews` → ordered, non-empty views with their
counts) and the local `open` toggle. Both stay where they are; the contract only changes where the
markup and class strings come from.

## Throughput

- Single component: one implementer, sequential. The entry README is the only file shared with the
  in-flight parent slice; it is edited after that slice's implementation lands.
- `public-api.ts` is untouched (the export path is already the folder path), so this spec does not
  race the parent slice on it.
- Independent within the slice: theme/template conversion and the spec expansion are one coherent
  change; the story update and the shots follow the component.

## Decision

One shape is settled by the owner decision and the repository contract: keep the component in its
folder, move the markup and styles out of the class, express the look through `theme.ts` class
slots, add `IDecafComponent` + `@Dynamic()` + the media-service dark toggle, keep every behavior and
data-testid, write the README and keep the story. No subagent proposals were needed.

DECISION FLAGGED FOR REVIEW: this spec covers row 3 only (`HarnessSessionActivitiesComponent`) vs
covering rows 3-4 together - row 4 `HarnessProviderManagerComponent` is a 1308-line component with
39 tests and 12 story exports, more than double the 630-line component the parent roadmap already
labels very large, and the owner rule gives a very large component a spec of its own. Pairing it
here would also force a `public-api.ts` and consumer-path edit that races the parent slice.

## Live scenario

Open Storybook (`npm run storybook`), read `Components/Harness/Session Activities` in light and
dark: the group renders Default, every status, uncounted and hidden-section variants, collapses and
expands from the toggle with `aria-expanded`, and the dark story enters dark with the in-canvas
toggle. It passes when the scoped spec run is green and the after shots match the before
composition except the palette-class substitution.

## Already there

Partially - the component, its projection model and its story exist and behave as specified; the
contract artifacts (`theme.ts`, `.html`, `.scss`, README, `@Dynamic()`, `IDecafComponent`, dark
toggle, palette-only styling) are missing.

## Baseline gates

At `77b8118a`: scoped unit 3 files / 40 tests green (4.77 s); `rtk proxy npm run lint` green; both
typechecks exit 0. Parent roadmap gate green after the row 3 assignment; the new contract gate is
red before implementation by design. Commands and outputs: `evidence/index.md`.

## Complexity

**4/10** - one 343-line presentational component with an established analog, but the slice moves
the markup and styles into contract artifacts, rewrites ~19 class slots into Tailwind theme slots,
adds the `IDecafComponent`/dark-mode wiring, expands the spec, updates the story and produces
before/after evidence; no route, persistence or public API change.

## Implementation (implementer, 2026-12-16)

Delivered in two slices, one commit each, on top of `77b8118a`:

| Slice | Commit | Content |
| --- | --- | --- |
| S1 component contract (criteria 1-14) | `f49efa4e` | `harness-session-activities.component.html` and `.scss` (external artifacts), `theme.ts` (`IHarnessSessionActivitiesTheme` + `harnessSessionActivitiesTheme`), `IDecafComponent` + `@Dynamic()` + the media-service dark toggle, the component README, and the expanded spec. |
| S2 story/evidence (criteria 15-19) | `HEAD` of this report | Story kept canonical and green, before/after shots indexed, `src/harness-ui/README.md` names the third converted screen, evidence gate block filled. |

What the implementation does:

- The component keeps its selector `ngx-decaf-harness-session-activities`, the `sections` input
  (`[]` default), the public `open` signal, `toggle()` and the helper methods; it gains the
  `IDecafComponent` members (`className`, `uid`, `locale`, `refreshing`, `elementClass`) and the
  analog's `enableDarkMode` input. No outputs.
- `theme.ts` exposes exactly the 18 contract slots and the seven-key `dot` map; every class string
  is Tailwind palette utilities with its `dark:` counterpart. Status dots: attention
  `warning-500/400`, running `primary-500/400`, waiting `gray-400/500`, done `success-500/400`,
  failed `error-500/400`, canceled and inactive `gray-300/600`.
- The projection model `session-activities-model.ts` and its 29 tests are untouched; the
  component spec grew from 8 to 16 tests and now proves every slot and every dot status through
  the rendered DOM, the seven status keys (through a translate stub) and fallbacks (without one),
  ordering by `order` then `key`, the data-testid contract, the empty/disabled/uncounted rules,
  the `IDecafComponent` surface and the dark-palette reaction.
- The dark palette follows `NgxMediaService.isDarkModeSignal()` inside `untracked`; the story's
  `Dark mode` entry now renders a dark card where the before shot stayed white.

Deviations from `plan.md`:

- The story file needed no edit: the conversion changed nothing its JSDoc or story set states,
  and it already closes with `Dark mode` plus the in-canvas toggle (criterion 15 is satisfied by
  keeping it; `harness-session-activities.stories.spec.ts` stays green).
- Hook classes moved from `.hsa__*` to `dcf-harness-session-activities__*`, as the styling skill
  mandates the `dcf-` prefix for project-authored selectors. A repo-wide search found no consumer
  querying `.hsa__*`; the only hit was the component spec's own `.hsa__time` query, updated to the
  new hook.
- The toggle slot gained `min-h-6` (24 px): the previous row measured 20.5 px high, below the
  WCAG 2.2 target-size minimum. Flagged below.
- `src/harness-ui/README.md` was edited after the parent slice's paragraph landed in the shared
  working tree; the paragraph now names three converted screens.

DECISION FLAGGED FOR REVIEW: toggle `min-h-6` (24 px) vs moving the old 20.5 px row height
byte-for-byte - the owner's accessibility contract requires WCAG 2.2 AA out of the box and the
2.5.8 target-size minimum is 24x24 CSS px; the visual change is a 3.5 px taller header row.

DECISION FLAGGED FOR REVIEW: `dcf-harness-session-activities__*` hook names vs preserving the old
`.hsa__*` selectors - `decaf-angular-styling` requires the `dcf-` prefix for every project-authored
selector, and no repository or story code queried `.hsa__*` outside the component spec.

DECISION FLAGGED FOR REVIEW: roadmap row 3 kept `in spec entry-component-contract-port-harness-ui`
instead of `done <sha>` - the spec's own `check-harness-contract.mjs` default mode requires that
exact status at the reviewed HEAD (criterion 18) and the reviewer prompt repeats it; the parent
`check-roadmap.mjs` accepts it and stays green (`173 rows, 48 ported, 125 pending`). The
orchestrator's "update row 3 when done" is therefore satisfied by the planner-set state, and the
`done <sha>` move is left to the closing/archival step.

## Documented symbols (common rules)

- `IHarnessSessionActivitiesTheme` and `harnessSessionActivitiesTheme` (`theme.ts`): new JSDoc with
  `@description`, one `@property` per slot, `@interface`/`@const` and `@memberOf`.
- `HarnessSessionActivitiesComponent`: module header added; class JSDoc updated to state the
  external template, theme slots and media-service palette; every new member (`theme`, `className`,
  `uid`, `locale`, `refreshing`, `enableDarkMode`, `elementClass`, the constructor effect) carries
  its doc comment; every pre-existing member keeps its original documentation.
- `README.md` (component): new consumer-facing documentation of the API, projection/ordering, i18n
  keys and fallbacks, data-testid contract, gotchas and the scoped spec command.
- `harness-session-activities.component.spec.ts`: module JSDoc `@summary` rewritten to match the
  expanded coverage.

## Live scenario result

Ran on the Storybook dev server already up in this checkout (port 6006, reused, never a second
server). Light and dark render as the four indexed shots show; the Statuses/Uncounted/Empty/Hidden
stories render their variants; the toggle collapses and expands by mouse and by keyboard (Enter and
Space), with `aria-expanded` and a 2 px `primary` focus ring; the dark story paints
`dcf-palette-dark` on the host and the dark surface; at 390 px there is no horizontal overflow and
the label does not wrap. One Storybook-internal console error
(`SB_CORE-COMMON_0015 core/story-docs.extractStoryDocs`) appears on some loads and is unrelated to
the component. Measurements and commands: `evidence/index.md`.

## Tokens

- planner: not available
- implementer: not available (the harness exposes no per-run token counters)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None - the one-component scope call is flagged above for the owner and does not block.
