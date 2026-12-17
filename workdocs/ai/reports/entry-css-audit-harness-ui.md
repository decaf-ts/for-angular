# Compiled-CSS audit — `harness-ui` (legacy class inventory, step 1)

TICKET-16-12-2026-07 / roadmap follow-up step 1 ("Inventory per entry").
Entry: `harness-ui` — roadmap row 1 (`HarnessFilePreviewComponent`) and the largest hook surface of
the ported entries.

No hook is removed by this delivery: roadmap step 4 removes hooks, and a `theme.ts` class value is
part of the entry's exported surface.

## Method

The audit compiles nothing itself. It reads the compiled Storybook sheet and the entry's class
sources, one record per token (`{ token, sources, verdict }`):

1. **Compiled set by exact escaped selector.** A token is compiled when the sheet contains
   `'.' + token.replace(/[^A-Za-z0-9_-]/g, c => '\\' + c)`. Parsing the sheet back is what
   produces wrong answers: `gap-0.5` is emitted as `.gap-0\.5`, arbitrary values carry escaped
   brackets and colons, and a split on `.` picks up decimals inside declarations.
2. **Token sources.** `theme.ts` string literals (comments stripped first: a quoted sentence in a
   JSDoc block is prose, not a class slot), template `class="…"` attributes and `[class.x]`
   bindings. A `theme.ts` literal counts as a class slot only when it compiles or holds more than
   one token, which filters the union-type member literals (`'previous' | 'next' | 'today'`).
3. **Verdict order.** `compiled` → `custom-scss` (declared in the entry's `.scss`) →
   `legacy-hook` (BEM `__`/`--`, `dcf-*` prefix, referenced by an entry spec, or sharing its family
   — first hyphen/underscore segment — with another non-compiled token of the entry) →
   `dead-utility` (nothing compiles, declares or names it). The family rule is the mechanical
   encoding of the block-level hook reclassification the planner applied by hand (a bare block name
   such as `hms`, `rcg` or `rw-dialog` with no `__`/`--` suffix).

The report folds over that single record array; a count and a table line cannot disagree.

## Commands

```bash
cd <worktree>
./node_modules/.bin/tailwindcss -i src/tailwind.css -o /tmp/sb.css --minify   # Storybook sheet
node bin/audit-entry-css.mjs --self-check                                     # 7 fixtures ok
node bin/audit-entry-css.mjs harness-ui                                       # this inventory
node bin/audit-entry-css.mjs harness-ui --json                                # machine-readable
```

Any other entry: `node bin/audit-entry-css.mjs <entry>` (sheet defaults to `/tmp/sb.css`; pass
`--sheet <path>` to read another compiled sheet).

## Result — `harness-ui`

```text
entry: harness-ui  theme.ts=29 templates=29 component.ts=29 scss=30 specs=63  tokens=1512

--- (a) DEAD UTILITY (0) ---
  (none)

--- (b) LEGACY SELECTOR HOOK (779) ---
  (779 rows; full list via --json)

--- (c) CUSTOM SCSS CLASS (0) ---
  (none)

resolved by the compiled sheet: 733
```

Zero dead utilities: the first sweep (`2ea8653` plus the library follow-up) already reached this
entry, so nothing here names a utility that no Tailwind token defines.

### (b) by family

| family | tokens | what it is |
| --- | --- | --- |
| `dcf` | 675 | `dcf-harness-*` component selector hooks |
| `hms` | 42 | `hms` / `hms__*` memory-skills hooks |
| `hpm` | 38 | `hpm__*` hooks |
| `rw` | 12 | `rw-*` rewind-confirm hooks |
| `harness` | 6 | `harness-file-preview` / `harness-file-preview__*` hooks |
| `rcg` | 6 | `rcg` / `rcg-*` recoverable-group hooks |

### Block-level hooks (no `__`/`--` suffix)

These were the 16 tokens the planner reclassified by hand; the family rule now classifies them
mechanically. The last column is `git grep -l -- <token> -- src tests | grep -v '/theme.ts$' | wc -l`.

| token | theme.ts | consumers outside theme.ts |
| --- | --- | --- |
| `dcf-harness-credentials` | `projects/harness-scoped-credentials` | 0 |
| `dcf-harness-int-bindings` | `projects/harness-scoped-integrations` | 0 |
| `dcf-harness-workflow-canvas` | `workflow/harness-workflow-canvas` | 2 |
| `hms` | `memory/harness-memory-skills` | 7 |
| `rcg` | `recovery/harness-recoverable-group` | 2 |
| `rcg-badge` | `recovery/harness-recoverable-group` | 0 |
| `rcg-item` | `recovery/harness-recoverable-group` | 0 |
| `rcg-label` | `recovery/harness-recoverable-group` | 0 |
| `rcg-list` | `recovery/harness-recoverable-group` | 0 |
| `rw-actions` | `chat/harness-rewind-confirm` | 1 |
| `rw-backdrop` | `chat/harness-rewind-confirm` | 0 |
| `rw-button` | `chat/harness-rewind-confirm` | 0 |
| `rw-dialog` | `chat/harness-rewind-confirm` | 1 |
| `rw-error` | `chat/harness-rewind-confirm` | 1 |
| `rw-fact-running` | `chat/harness-rewind-confirm` | 0 |
| `rw-preview` | `chat/harness-rewind-confirm` | 1 |

Nine of them have no consumer outside their own `theme.ts`, so they meet roadmap step 4's removal
precondition already: `dcf-harness-credentials`, `dcf-harness-int-bindings`, `rcg-badge`,
`rcg-item`, `rcg-label`, `rcg-list`, `rw-backdrop`, `rw-button`, `rw-fact-running`. That is step 4's
input, not this delivery's.

## Cross-check on other entries

```text
entry        tokens  dead  hooks  custom  compiled
cron             79     0      1       0        78
agent          1202     0    563      52       587
calendar        117     0     21       0        96
kanban          195     0     33       1       161
scrum            27     0     10       0        17
gantt           136     0     30       6       100
charts           25     0      7       0        18
camera           38     0      5       0        33
scanner         101     0      9       0        92
code-editor      28     0      1       0        27
gen-ui           12     0      0      12         0
```

The pattern holds: the entries carry legacy selector hooks, not dead utilities.

## Deviations from `evidence/METHOD.md` (flagged)

1. **`harness-ui` counts moved by the comment strip.** The planner's reference implementation read
   quoted prose inside `theme.ts` JSDoc as class strings, so words such as `decision`, `more`,
   `need` and `sessions` (from `'+N more sessions need a decision'`) entered the inventory, and
   one compiled token came from a comment as well. After stripping comments: tokens `1512`
   (was 1517), hooks `779` (was 767 + 16 hand-reclassified = 783 equivalent), compiled `733`
   (was 734). The report follows the run.
2. **`agent` cross-check row.** The script reports hooks `563`, custom `52`, compiled `587`,
   dead `0`; `METHOD.md` records hooks `470` for the same entry, but `1202 − 470 − 52 = 680`
   compiled, which contradicts its own `ok` derivation. The run's numbers are recorded above.
   The `agent` entry has 4 `dcf-*` tokens the reference left in (a) (`dcf-chat-attachment-input`,
   `dcf-chat-attachment-preview`, `dcf-chat-knowledge-base-selector`, `dcf-touch-target-hit`);
   the `dcf-*` rule classifies them as hooks, so dead stays 0 as the roadmap requires.
3. **`gen-ui` cross-check row**: tokens `12` / compiled `0` (was 13 / 1); the removed token was a
   word quoted in a comment.

## Known limitations

- Hook detection is family-based: two unknown utility tokens sharing a family (`bg-foo-500` next to
  `bg-bar-500`) would be classified as hooks. No such pair exists in the audited entries; a future
  false negative surfaces as a hook with no spec selector, reviewable in the `--json` output.
- Template `class="…"` attributes inside HTML comments are scanned (only `theme.ts` comments are
  stripped); no commented class attributes exist in the audited entries today.
- The audit sees only the Storybook sheet: a class that a shipped consumer sheet compiles (e.g. a
  global `a11y.scss` utility such as `dcf-touch-target-hit`) is not "compiled" here.

## Follow-up

- Step 1 repeats per entry with the command above; `--json` is the machine-readable inventory.
- Step 4 starts from the nine hooks in the table; removal changes an exported `theme.ts` value and
  belongs to its own delivery.
- Step 5's gate "compiled-CSS audit (zero dead utilities)" now runs as
  `node bin/audit-entry-css.mjs <entry>` instead of a hand procedure.
