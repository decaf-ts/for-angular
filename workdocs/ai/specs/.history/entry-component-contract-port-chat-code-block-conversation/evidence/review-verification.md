# Review verification — entry component contract port, agent slice: chat code block + chat conversation

Reviewer run 2026-12-16/17 in `.claude/worktrees/eccp-wave2`, branch
`spec/entry-component-contract-port-program`, base `dee91418`, lane B head `5a8e0431`
(S1 `0ec50efc`, S2 `5a8e0431`). Read directly: `REPORT.md`, `plan.md`, `checks.md`,
`evidence/index.md`, `policy` (`entry-component-contract-port-program/POLICY.md`),
`prompt-frontend.md`, the contract gate, and the whole diff
`git diff dee91418..HEAD -- src/agent/components/chat-code-block src/agent/components/chat-conversation
workdocs/ai/specs/features/entry-component-contract-port-chat-code-block-conversation`.

Lane boundary: other lanes' commits and uncommitted files (charts, primitives, files) are not
reviewed here; the files lane's story edit and the primitives lane's in-flight files are excluded.

## Gates at the reviewed HEAD (reviewer rerun, one heavy job at a time)

| Gate | Command | Output |
| --- | --- | --- |
| Pin (scoped Vitest, ONE call) | `npm run test:fast -- --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'` | `Test Files 2 passed (2)` / `Tests 35 passed (35)`; 3.14 s |
| Lint | `rtk proxy npm run lint` | `All files pass linting.` |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | no diagnostics, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | no diagnostics, exit 0 |
| Contract (state) | `node .../check-chat-code-block-conversation-contract.mjs` | `check-chat-code-block-conversation-contract: rows 46,47 assigned to this spec`, exit 0 |
| Contract (gate) | `node .../check-chat-code-block-conversation-contract.mjs --contract` | `..., contract green`, exit 0 |
| Parent roadmap | `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 34 pending, 46 done, 8 in spec, 37 excluded`, exit 0 |
| Plan validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_plan.py <spec> --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Checks validator | `python3 workdocs/ai/skills/spec-lean/scripts/validate_checks.py <spec> --root .` | `0 error(s), 0 warning(s)`, exit 0 |
| Shipped CSS freshness (repo gate) | `npm run check:lib-css` | **exit 1** — `FAIL src/assets/core.css (committed 217668 bytes, fresh 217785 bytes)`; `Stale generated CSS: src/assets/core.css`; `Regenerate with: npm run build:lib-css` |

Base evidence: the planner's recorded base run in `evidence/index.md` (2 files, 35 tests, 2.68 s)
plus the diff proving the parity of the spec files (base strict `it(` counts 16 and 19, same at
head; the only replaced test in each spec is the theme test the plan directs to replace, see AC 5
and AC 9). Per `POLICY.md` (2026-12-16) no second worktree was created to re-run the pin at base,
and no screenshot was produced, stored or indexed (`find` over the spec folder returns none; the
contract gate also fails on any image).

First pin attempt hit a sibling lane's transient file
(`src/primitives/primitive-model/probe.spec.ts`, `TS6053 ... not found`) that disappeared with that
lane's churn; the retry above is the pinned run.

## Contract items on the code (all verified at head)

- Six-artifact folders complete for both components (`component.ts/.html/.scss/theme.ts/README.md/spec`).
- `chat-code-block/theme.ts`: documented (`@module`, `@interface IChatCodeBlockTheme`, `@const`,
  `@type`, `@memberOf module:`); token map exactly the AC 1 palette map (`plain` `text-neutral-100`,
  `comment` `italic text-gray-400`, `string` `text-success-300`, `number` `text-warning-300`,
  `keyword` `font-semibold text-primary-300`, `literal` `text-secondary-light-300`,
  `punctuation` `text-gray-300`); no hex/rgb/hsl/`color-mix`/`--gx-code-*` in `.ts/.html/.scss/theme.ts`
  (`rg` returns only the README prose that forbids them); dead `state` record absent from interface,
  constant, template and spec.
- `chat-conversation/theme.ts`: JSDoc added in the builder-dashboard style; class strings
  byte-identical to base — `git show dee91418:...theme.ts | diff - ...theme.ts` prints only `>` added
  JSDoc lines.
- `chat-conversation.component.ts`: `implements IDecafComponent, AfterViewChecked`; the diff is that
  one line.
- `templateUrl`/`styleUrl`, `@Dynamic()`, `OnPush`, `elementClass`, every public member, the
  `copy`/`download` outputs and the selectors intact (diff touches no other member; the unchanged
  "exposes the upstream inputs and outputs" assertions pass).
- No relative `src/lib` import; component imports stay on `@decaf-ts/for-angular`.
- Both stories untouched by this lane; `src/stories/agent/chat-code-block.stories.ts`
  (`Libraries/Agent/Code Block`, closing `DarkMode`/`Dark mode`) and
  `chat-conversation.stories.ts` (`Libraries/Agent/Chat Conversation`, closing `Dark mode`) as
  reported. Both i18n catalogs keep `component.agent.codeBlock.*` and
  `component.agent.conversation.*` (gate checkI18n green; catalogs untouched by the diff).
- Shared roadmap: lane commits touch only lane B paths plus its own spec folder
  (`git show --name-only 0ec50efc 5a8e0431`); `roadmap.md` and `evidence/inventory.tsv` carry rows
  46/47 `in spec entry-component-contract-port-chat-code-block-conversation` and rows 45/48 outside
  (contract gate green); the current working-tree edits of those two files belong to the wave, not
  to this delivery.

## Test quality (judged, not only exit code)

- `expectSlotRendered` fails when no element carries the full slot class list and asserts each token
  individually; every call reads its class string from `chatCodeBlockTheme`/`chatConversationTheme`,
  never a hardcoded string.
- Code block: all 7 top-level slots render in the mounted default state; all 7 token types are
  produced by the `TYPESCRIPT` sample (`const total = 3; // note` / `const ready = true;` /
  `const name = "Ada";` → keyword, number, punctuation, comment, literal, string, plain), and the
  walk only passes if each type's span is in the DOM.
- Conversation: `root`, `transcript`, `empty`, `emptyMessage`, `toolbar`, `download` are asserted in
  the default state that renders them; `scroll` is asserted only after `scrolledUp.set(true)`.
- The removed `state` record has no assertion left; no other test body in either spec changed.

## Code-reviewer skill (process and checklists applied)

No high-severity finding in the diff: no security, async, resource or exception-handling change, no
`any`/`@ts-ignore`/`console.log`/`debugger` added. The duplicated `expectSlotRendered` helper in the
two specs mirrors the delivered builder-dashboard analog by design. Notes only, listed below.

## BLOCKING finding

### B1 — shipped `src/assets/core.css` is stale: `npm run check:lib-css` fails at head

Proof (run at head `5a8e0431`):

```
$ npm run check:lib-css
FAIL src/assets/core.css (committed 217668 bytes, fresh 217785 bytes)
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css

Stale generated CSS: src/assets/core.css
Regenerate with: npm run build:lib-css
(exit 1)
```

The task requires the repo's shipped-CSS gate to exit 0 with every asset `ok` (`bin/check-lib-css.mjs`
header: "A commit that changes a `theme.ts` (or any scanned source) without running that build ships
a stale sheet"; the gate exists at base, commit `9f70bd85`). Lane B's share is proven independently:

- `src/agent/components/chat-code-block/theme.ts` now declares `text-success-300`,
  `text-warning-300`, `text-secondary-light-300`; the committed sheet contains 0 occurrences of each
  (`rg -o -F ".text-success-300" src/assets/core.css` → 0; same for the other two), while a fresh
  build with the same Tailwind entry (`node_modules/.bin/tailwindcss -i src/lib/tailwind.lib.css -o
  /tmp/eccp-lane-b-fresh.css --minify`, exit 0, 217785 bytes — the exact fresh size the gate
  reports) contains 2 occurrences of each.
- Head sources contain 0 `--gx-code` occurrences outside the README prose; the committed sheet
  still carries 12 (the six removed arbitrary utilities).

User impact: `src/assets/main.scss` does `@use "./core.css"` and the package exports `./assets/*`,
so consumers without their own Tailwind compile import the shipped sheet; with it stale, the
`string`, `number` and `literal` tokens render with no colour rule and six dead rules keep shipping.

Coordination: the fresh-vs-committed delta also contains classes owned by other lanes
(`px-[0.3rem]`, `bottom-[calc(100%+0.35rem)]` from `src/files/components/at-file-dock|at-file-composer/theme.ts`;
a removed `.bg-gray-900/45`), so the regeneration is a shared generated file and must run once after
every lane's theme changes land, or be owned by the orchestrator. Lane B's contribution alone would
still leave the gate red. Fix: `npm run build:lib-css` at the wave head and commit
`src/assets/core.css` (and the consumer sheet if it changes).

## Notes (non-blocking)

1. `plan.md`, `checks.md`, `prompt-frontend.md` and the contract gate are untracked in the spec
   folder; only `REPORT.md` and `evidence/index.md` are committed (S2). The gate that proves the
   delivery is not in git; sibling lanes share the pattern.
2. `checks.md` and `REVIEWER-PROMPT.md` name the branch `spec/entry-component-contract-port-builder-dashboard`;
   the worktree branch is `spec/entry-component-contract-port-program`. Planner copy drift; no
   effect on the proofs.
3. The `--contract` gate proves palette-only, JSDoc tags, slot references and README sections, but
   not the exact AC 1 palette string per token; exactness was verified by review (code matches AC 1
   byte for byte). Optionally assert the exact values in the gate in a later slice.
4. Storybook visual check not performed: no dev server answers on 8110 (`curl` → 000); optional per
   `prompt-frontend.md` BROWSER. No screenshot was produced.
5. Review evidence written to `evidence/review-verification.md` and the token report carried in the
   verdict message, instead of a spec-root `verification.md` plus a `REPORT.md` edit, because the
   reviewer dispatch restricts writes to `evidence/`.

## Tokens

- reviewer: not available (this harness exposes no token counters for the run)

## Verdict (round 1)

CHANGES REQUESTED - 1 blocking finding (B1).

## Fix round 1 review (incremental, head `cedff5c9`)

Incremental range `git diff 5a8e0431..HEAD`. Coordinator scope: commit `cedff5c9` plus the
uncommitted REPORT.md section; nothing else in lane B.

- `git diff --name-only 5a8e0431..HEAD -- src/agent src/stories/agent` prints nothing: no lane B
  code, spec or story moved. The residual deltas in `5a8e0431..HEAD` belong to the files, charts,
  primitives and toast work of other lanes and are out of this review.
- `cedff5c9` touches only `src/assets/core.css` (one minified line, `@@ -1,2 +1,2 @@`); the commit
  body names B1 and regenerates through `npm run build:lib-css` after every lane's theme change.
- `npm run check:lib-css` at `cedff5c9`:

  ```
  ok   src/assets/core.css
  ok   src/assets/tailwind.consumer.css
  ok   src/assets/tailwind.theme.css
  All committed generated CSS matches its sources.
  (exit 0)
  ```

  B1 is closed.
- Sheet content: `.text-success-300` → 2 occurrences, `.text-warning-300` → 2,
  `.text-secondary-light-300` → 2 (lane B's palette classes present); `--gx-code` → 0 (the six dead
  arbitrary utilities dropped); sheet size 217785 bytes, the fresh size the failing gate reported.
- Pin rerun because both specs read `src/assets/core.css`
  (`utilityValue`/`resolvedUtilityValue` and the computed-style test): `npm run test:fast --
  --include='**/chat-code-block.component.spec.ts' --include='**/chat-conversation.component.spec.ts'`
  → `Test Files 2 passed (2)` / `Tests 35 passed (35)`, 2.57 s.
- Contract gate not rerun: it reads `theme.ts`, component `.ts/.html/.scss`, spec, README, stories,
  i18n and the roadmap/inventory — never `src/assets/core.css` — and every one of those inputs is
  unchanged since `5a8e0431` (name-only diff above), where it was green.
- The uncommitted `## Fix round 1` REPORT.md section matches the run: root cause, single-file
  regeneration, gate outputs (check:lib-css, pin 35 tests, both typechecks, lint, both contract
  modes), and "no other lane paths, roadmap.md or evidence/inventory.tsv touched".

## Verdict (final)

APPROVED - B1 closed at `cedff5c9`; no new blocking finding in the incremental diff.

Tokens: reviewer — not available (harness exposes no token counters).
