# REPORT — append waves 4-7 to the root component checklist

**Base commit:** 98316565 (branch `newForAngularMigrations`)

## Playbook: small-fix

Documentation-only change in the current checkout: one root Markdown file, no source file, no
one-way door. The planner also implements, in this run.

Note: the isolated worktree `wave7` no longer exists; the shell recovered to the primary working
directory `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, which is the repository and
base commit the dispatch page names. Work was done there.

## Task

`COMPONENTS-TO-CHECK.md` listed rounds up to wave 3. Append the rounds delivered since, newest
first, keeping the file's table shape and rules: wave 7, wave 6, wave 5 and wave 4 (progress bar plus
the Apex visual-parity entry), plus a one-line program-close footer.

## Sources read, in the dispatch's order

1. Archived flow folders under `workdocs/ai/specs/.history/**/REPORT.md`:
   `entry-component-contract-port-echarts-wrappers-final` (rows 26-28, 135),
   `entry-component-contract-port-echarts-bar-chart` (rows 24, 25),
   `entry-component-contract-port-dsw-agent-final` (rows 106-108, 133),
   `entry-component-contract-port-primitive-text-storyboard` (rows 99, 137),
   `entry-component-contract-port-chat-skill-row-message` (rows 94, 105),
   `entry-component-contract-port-cron-components` (rows 154, 159),
   `entry-component-contract-port-code-editor-math` (rows 161, 136),
   `entry-component-contract-port-apex-radar-radial` (rows 22, 23),
   `entry-component-contract-port-primitive-stack-surface` (rows 97, 98),
   `entry-component-contract-port-chat-structured-object-reference-text` (rows 62, 93),
   `entry-component-contract-port-terminal-surface-slot-outlet` (rows 129, 100),
   `progress-bar-tailadmin-parity` (progress bar story, reference URL and print),
   `apex-tailadmin-visual-parity` (family ids, chart references, defaults note).
2. The story files themselves under `src/stories/**` — the `title` of each `meta` and every
   `export const X: Story` decide the ids. Opened and read this run:
   `src/stories/charts/chart.stories.ts`, `charts/apex-chart.stories.ts`,
   `charts/curve-editor.stories.ts`, `agent/dsw-composer-shell.stories.ts`,
   `agent/dsw-session-header.stories.ts`, `agent/dsw-settings-drawer.stories.ts`,
   `agent/agent-chat.stories.ts`, `agent/agent-chat-fake.stories.ts`,
   `agent/chat-skill-row.stories.ts`, `agent/chat-message.stories.ts`,
   `agent/chat-structured-object.stories.ts`, `agent/chat-reference-text.stories.ts`,
   `primitives/primitives.stories.ts`, `storyboard/storyboard-tutorial.stories.ts`,
   `cron/cron-builder.stories.ts`, `cron/cron-selector-field.stories.ts`,
   `code-editor/code-editor.stories.ts`, `math/math-input.stories.ts`,
   `terminal/terminal.stories.ts`, `slots/slot-outlet.stories.ts`, `progress.stories.ts`.
3. The component files for the tag column (`selector:` of each of the 26 component classes).
4. `workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md` (row numbers and
   exclusions), and the prior task folder `workdocs/ai/tasks/components-checklist/`.

## Rows added

28 rows, newest round first:

- Wave 7: 26, 27, 28, 135, 106, 107, 108, 133, 99, 137.
- Wave 6: 24, 25, 94, 105, 154, 159, 161, 136.
- Wave 5: 22, 23, 97, 98, 62, 93, 129, 100.
- Wave 4: the progress bar (`ngx-decaf-progress`) and one Apex family row (rows 18-23) noting the
  option-builder defaults changed.

Footer: program close note (0 pending rows on 2026-12-17; 88 done, 48 ported, 37 excluded).

## Id re-derivation (proof)

Command:

```text
node workdocs/ai/tasks/components-checklist-round2/evidence/verify-ids.mjs
```

Output at this head:

```text
derived ids: 2022, ids checked in COMPONENTS-TO-CHECK.md: 241
OK: every id in the checklist is produced by a story file.
```

The script extracts every `meta.title` and every `export const X: Story` from all story files under
`src/stories/**`, derives `<sanitized title>--<sanitized export>` (camelCase split, lowercased,
non-alphanumerics to `-`), expands the shorthand `--story` entries in the table's id cells against
their row's family kind, reads the URL column too, and fails on any id no story file produces. Full
extraction: `evidence/story-ids.txt`; output: `evidence/verify-ids.txt`.

No id had to be written as `derive from title`: every id in the new rows was derived from the file.

## Baseline gates

The change touches no test, source or configuration file:

- unit tests: not applicable — no `src/**` file changes; no test targets a root Markdown file.
- `typecheck` / `lint`: not applicable — neither reads `COMPONENTS-TO-CHECK.md`.
- Full suite: not run — the change cannot affect it.
- Named proof: the id re-derivation above (deterministic, re-runnable by the reviewer).

## Decision

One obvious shape: append rows to the existing table, ids mechanically derived and verified. No
competing hypothesis, so no fix-proposal subagent and no `IMPLEMENTER-PROMPT.md`.

DECISION FLAGGED FOR REVIEW: the two wave-4 rows carry `—` and `18-23` in the Row column vs
inventing roadmap numbers — the progress bar has no roadmap row, and the parity entry covers the
existing apex rows, so the column points at what exists instead of a number no document holds.

DECISION FLAGGED FOR REVIEW: wave-5 rows 22 and 23 (Apex radar/radial) got the TailAdmin
`radar-chart` / `radial-chart` references and prints vs leaving them empty — the parity report
documents both pages and prints, and the file's rule fills the column wherever an external reference
exists. Wave 4's family row cites the line/bar/pie pages that already carry prints.

## Complexity

2/10 — one root Markdown file appended from already-recorded facts, with a mechanical id check; no
code, no behaviour, no one-way door.

## Tokens

- planner (this run): not available (harness exposes no token counts)
