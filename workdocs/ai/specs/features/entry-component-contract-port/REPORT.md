# REPORT — entry component contract port, slice 1

**Base commit:** `dad2711617f9e4914e95047d4e16a76f1916a3cc` (branch `newForAngularMigrations`)

## Playbook: feature

Route: **spec** via `spec-lean`. Two newest non-ported secondary-entry components reach the
component contract; story, evidence and the ordered roadmap ship with them.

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

## Tokens

- planner: not available
- implementer: not available (to be filled by the implementer)
- reviewer: not available (to be filled by the reviewer)

## Open questions

None - the `harness-ui` scope call is flagged above for the owner and does not block.
