# REPORT — entry component contract port, slice 1

**Base commit:** `dad2711617f9e4914e95047d4e16a76f1916a3cc` (branch `newForAngularMigrations`)

## Playbook: feature

Route: **spec** via `spec-lean`. Two newest non-ported secondary-entry components reach the
component contract; story, evidence and the ordered roadmap ship with them.

## Owner decisions

Taken by the owner on 2026-12-16, after planning (they do not edit `plan.md` criteria):

- `harness-ui` **is in scope now**: it follows the same component contract this skill defines,
  and it gets its own dedicated spec later, written by a separate planner after this delivery.
- The two components stay together in this spec, sequenced on the shared files
  (`src/harness-ui/public-api.ts`, `src/harness-ui/README.md`), file-preview first and rewind
  second.

## Trace

- Entry surface: `src/harness-ui/public-api.ts` exports both classes; the `harness-ui` entry is
  registered in `tsconfig.lib.json` and packaged by `src/ng-package.json`.
- Consumers: `HarnessWorkspaceFilesTabComponent` and `HarnessWorkspacesPageComponent` render
  `ngx-decaf-harness-file-preview`; the rewind dialog has no in-repo host yet (it is exported for
  the harness chat surfaces). Its story and spec are the only surface today.
- Current state: both components are single `.component.ts` files with inline template and
  styles, no `theme.ts`, no component README, no `@Dynamic()`, no `IDecafComponent`; rewind carries
  off-palette hex fallbacks (`#0f172a`, `#0f766e`, `#475569`, `#b91c1c`, `#e2e8f0`, `#f8fafc`) over
  upstream `--gx-*` variables.
- The contract analog is `src/agent/components/chat-greeting/` (external template/styles,
  `theme.ts` slots, `IDecafComponent`, dark-palette effect, README, canonical story).
- The `harness-ui` entry README documents inline styles as deliberate upstream parity and keeps a
  1066-key `harness.*` catalog contract. That statement is superseded for these two components and
  must be updated in the same change.

## Data shape

Two stateless presentational components. The only structured state is the file-preview kind
(`markdown | image | text | code`) and the markdown block/token model produced by
`parseMarkdown`/`tokenizeInline`; the rewind dialog is a state machine over `open`, `busy`,
`running` and `error`. Both stay in the component classes; the contract only changes where their
classes come from (`theme.ts`) and where the markup lives (`.html`/`.scss`).

## Throughput

- Blocking first steps: the folder move for `harness-file-preview` (its two consumer imports and
  `public-api.ts`), then the same for `harness-rewind-confirm`; nothing else can start before its
  own move.
- Independent workstreams: the two components touch disjoint component folders and specs/stories;
  they can run in parallel.
- Shared mutable state: `src/harness-ui/public-api.ts` and `src/harness-ui/README.md` are shared;
  edit them once, file-preview first and rewind second. The stories are separate files.
- Smallest safe decomposition: one implementer can carry both; if two run in parallel, the second
  waits for the `public-api.ts`/entry-README edit or takes the file after the first lands. No other
  file is shared.

## Decision

One shape is settled by the owner's instruction and the repository contract: move each component
into its own folder and express its look through `theme.ts`, an external template and styles,
`IDecafComponent` + `@Dynamic()`, a component README and the existing story. The only live fork is
the rewind dialog shell: keep the bespoke dialog (it has a proven focus trap and 12 passing tests)
and reuse `ngx-decaf-button` for the actions, instead of replacing it with `ngx-decaf-modal`
(rejected: a modal swap changes the keyboard and overlay contract and expands the diff beyond the
component contract). No subagent proposals were needed for this slice.

DECISION FLAGGED FOR REVIEW: treat `harness-ui` as in scope and convert its two newest screens to
the `theme.ts` contract vs keeping the entry's documented inline-style parity (the prior
`upstream-sync-2` plan listed "Rewriting harness-ui to Tailwind and theme.ts" as out of scope) — the
owner's 2026-12-16 instruction asks for the contract on every component newest-first, and
`harness-ui` is a published secondary entry; the prior out-of-scope row predates it. The rest of the
entry stays untouched until its own specs.

## Live scenario

Open Storybook (`npm run storybook`), read the `Components/Harness/File Preview` and
`Components/Harness/Rewind Confirm` stories in light and dark: the file preview renders markdown,
image loading, code, text and safe links with the same composition, and the dialog opens with
Cancel focused, traps Tab, closes on Escape and disables both actions while busy. It passes when the
scoped spec run is green and the after shots match the before composition except the palette and
primitive substitutions.

## Already there

No - both components exist but miss theme.ts, README, @Dynamic, IDecafComponent, external template
and styles, and rewind misses the palette rule; the roadmap audit records the gaps.

## Baseline gates

At `dad27116`: scoped unit 4 files / 45 tests green; `rtk proxy npm run lint` green; both typechecks
exit 0. Commands and outputs: `evidence/index.md`.

## Complexity

**6/10** - two presentational components, but the slice moves two files into new folders, updates
their consumers, `public-api.ts`, both stories/specs and a 173-row roadmap; no route, persistence or
public-contract change, and the contract pattern already exists in the repo.

## Implementation (implementer)

### What was built

- **S2 — `HarnessFilePreviewComponent`.** Moved to
  `src/harness-ui/workspaces/harness-file-preview/` with the six contract artifacts. The
  component class keeps only logic (kind classification, markdown parser, safe-href policy)
  plus the `IDecafComponent` surface (`className`, `uid`, `locale`, `refreshing`,
  `elementClass`), `@Dynamic()`, OnPush and the `NgxMediaService` dark-palette effect. The
  look lives in `harnessFilePreviewTheme` (`root`, `surface`, `image`, `loading`, `pre`,
  `codeBlock`, `markdown`, `heading1`-`heading5`, `list`, `quote`, `hr`, `link`, `empty`);
  the image-loading branch renders `ngx-decaf-spinner` inside the `loading` row with the
  translated `harness.workspaces.fileLoading` text; all six consumer hook classes stay. Both
  workspace consumers and `public-api.ts` import from the new paths; the flat file and spec
  are deleted.
- **S3 — `HarnessRewindConfirmComponent`.** Moved to
  `src/harness-ui/chat/harness-rewind-confirm/` with the same six artifacts. The 12 slots
  (`backdrop`, `dialog`, `title`, `body`, `facts`, `running`, `preview`, `error`, `actions`,
  `cancel`, `confirm`, `focus`) carry palette-only Tailwind classes (zero off-palette hex,
  no `--gx-*`). Both actions render through `ngx-decaf-button` (confirm `color="danger"`,
  both `[disabled]="busy()"`), the focus trap reads the native buttons inside those hosts,
  initial focus is Cancel, and `role="dialog"`, `aria-modal`, both aria ids, Escape, backdrop
  and the busy lockout are unchanged. `public-api.ts` points at the new folder; the flat file
  and spec are deleted.
- **S4 — stories, docs, evidence.** Both stories gained `className`/`enableDarkMode` args and
  a `Caller classes` story, with the stories specs updated; the rewind `Focus and keyboard`
  play now queries the native buttons inside `ngx-decaf-button`. The entry README states that
  these two screens follow the `theme.ts` contract while the remaining screens keep inline
  style parity. `evidence/index.md` carries the eight indexed shots and the gate block;
  `roadmap.md` rows 1-2 stay `in spec entry-component-contract-port`.

### Deviations from the plan

- Added a `codeBlock` theme slot (not named in AC 9) so the fenced markdown code block keeps
  its surface while `pre` is shared with the plain-text/code preview — reusing `pre` for both
  silently dropped the code background seen in the before shot.
- Bound both `(keydown.tab)` and `(keydown.shift.tab)` in the rewind dialog: Angular's
  key-event filter matches the modifier-inclusive full key, so `keydown.tab` alone never
  fired for Shift+Tab. The trap behaviour is unchanged; this makes the Shift+Tab branch real.
- The rewind spec now provides the shared `createTranslateStub()` because the library button
  injects `TranslateService`; without it every mount failed with NG0201.

### Difficulties

- Prettier reformatted the token template into a block, adding whitespace inside the anchor;
  the safe-link assertion now normalizes whitespace (the documented formatter trap).
- A sibling session committed a different spec in the same checkout; the git index lock was
  held for a short while and the commit was retried after it cleared. No component files were
  shared. The same shared flow also updated the entry README (adding the third converted
  screen) and the roadmap/inventory rows 3-4; those pending roadmap edits belong to their
  specs and were deliberately left uncommitted here.

### Commits

- `7c76458` — slice 1: file preview move, contract, consumers, public API, spec folder.
- `d197cca` — slice 2: rewind confirm move, contract, library buttons, story play queries.
- slice 3 (HEAD at delivery) — stories coverage, code-block slot, evidence index and this
  report. The pre-commit hook stages the `graphify-out/` refresh into each of the three
  commits, as the repository's graph rule requires.

### Flagged decisions

- DECISION FLAGGED FOR REVIEW: extra `codeBlock` theme slot vs reusing `pre` for the fenced
  code block — chosen to preserve the before-shot code surface; it is an internal slot and
  the spec asserts it through the DOM.
- DECISION FLAGGED FOR REVIEW: the rewind dialog merges `theme.dialog` with `elementClass()`
  on the dialog element itself (the only root the component has) vs adding a wrapper element —
  chosen to avoid an extra layout box around two `position: fixed` children.
- DECISION FLAGGED FOR REVIEW: adding `(keydown.shift.tab)` alongside `(keydown.tab)` vs
  moving to a single `(keydown)` handler — chosen as the smaller diff that keeps the existing
  Escape binding untouched.

### Live scenario result

Storybook (`npm run storybook`, live reload, one server) rendered both stories in light and
dark. File preview: markdown headings 1-5, inline code, list markers, quote rule, fenced code
surface, safe links and plain-text/unsafe links match the before composition in both palettes.
Rewind: the dialog opens focused on Cancel, Tab and Shift+Tab wrap inside the two actions,
Enter accepts once, Escape and the backdrop dismiss, and the busy state disables both actions;
the dark shot shows the dialog on a dark surface instead of the previous white card. Spec
proofs for every one of these behaviours are in the scoped run (96 tests, 7 files).

## Tokens

- planner: not available
- implementer: not available (this harness exposes no token counts)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None - the `harness-ui` scope call is flagged above for the owner and does not block.
