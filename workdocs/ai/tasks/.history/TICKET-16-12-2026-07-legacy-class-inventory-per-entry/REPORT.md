# TICKET-16-12-2026-07 — legacy class inventory per entry (follow-up step 1)

**Base commit:** f1fe6c2afdacef4edc2cf0eda6edfd8ee2c5044b

## Playbook: feature

The lane delivers behaviour that did not exist — a repeatable compiled-CSS audit for one entry plus
the first entry's inventory — not a fix: nothing in the audited entry is broken.

## Decision

**Chosen: commit the audit as a runnable script and record `harness-ui`'s inventory; remove no
hook.**

- *vs doing the inventory by hand and filing the numbers in the flow folder only*: the follow-up
  runs the same procedure over 20 entries and step 5 makes it a gate, so a committed command is the
  smaller total diff than 20 hand derivations.
- *vs also deleting the nine hooks that have no consumer outside their `theme.ts`* (roadmap step 4):
  a `theme.ts` value is part of the entry's `public-api.ts` surface, so removing one is a public
  contract change and belongs on the spec route with its own gates, after step 2 migrates the specs.
  Rejected for this delivery; the nine are recorded as step 4's input.

Entry chosen: `harness-ui`, the entry of roadmap row 1 — the program's own first entry — and the
largest hook surface of the ported entries.

Results (`evidence/METHOD.md`, `evidence/harness-ui-inventory.txt`): 1517 class tokens across 29
`theme.ts`, 29 templates and 63 specs; **0 dead utilities**, **767 legacy selector hooks**, **0
custom SCSS classes**, 734 resolved by the compiled sheet, 16 block-level hooks reclassified by hand
into (b).

DECISION FLAGGED FOR REVIEW: the inventory is recorded under `workdocs/ai/reports/` (the repository's
audit home) and the flow folder vs. inside the port program's spec folder — the roadmap's step 1 does
not name a home, and the program folder is a spec folder, not a report folder.

DECISION FLAGGED FOR REVIEW: no hook removed vs. removing the nine already-unreferenced ones —
see above; the removal changes an exported contract.

## Throughput

- **Blocking first steps:** none. The script is self-contained; the inventory is its output.
- **Independent workstreams:** none inside the lane. Across lanes it is file-disjoint from Lane A
  (`workdocs/ai/specs/**`, its own tickets) and Lane B (`src/assets/**`, `bin/check-lib-css.mjs`,
  `package.json`, `.github/workflows/`).
- **Shared mutable state:** `package.json` is Lane B's file; this lane therefore exposes no npm
  script and runs the audit as `node bin/audit-entry-css.mjs <entry>`, which keeps the two lanes
  disjoint. `bin/` gets one new file per lane, no shared file.
- **Smallest safe decomposition:** one implementer, two slices (the script with its self-check; the
  `harness-ui` inventory it produces). Splitting further would ship a script with no recorded run.

## Complexity

**3** — one self-contained node script with no dependency, one generated report, no product code, no
public symbol, no test suite, no one-way door.

## Baseline gates

- `npm run test:fast` over the harness-ui specs — the lane changes no `theme.ts`, template or
  component, so this is a "did we break the entry" check, not a proof of the change.
- `node bin/audit-entry-css.mjs harness-ui` — the lane's own gate; must print `0` under
  `(a) DEAD UTILITY`.
- `npm run lint` — the new script is linted by the repository's ESLint config.
- Deliberately not run: `npm run build:lib` (no packaging change), `npm run storybook:build`
  (the audit compiles the same input with `tailwindcss` directly, which is the gate).

## Implementation

**Slice 1 — `bin/audit-entry-css.mjs` (commit `5d571422`).** A dependency-free node ESM CLI:
`node bin/audit-entry-css.mjs <entry> [--json] [--sheet <path>] [--self-check]`. It compiles
nothing; it reads the compiled sheet (default `/tmp/sb.css`), derives the entry root from its own
location (`bin/..`), and builds one `{ token, sources, verdict }` record per token. Exported
members (`auditEntry`, `classifyToken`, `fold`, `selfCheck`, `stripComments`, `escapeSelector`,
`isCompiled`), each with JSDoc. Verdict order is the planner's: compiled → custom-scss →
legacy-hook → dead-utility. The block-level reclassification the planner did by hand is now
mechanical: BEM `__`/`--`, `dcf-*`, a spec reference, or a family shared with another non-compiled
token. `--self-check` asserts six classifier fixtures (compiled utility, arbitrary-value utility
with escaped brackets, BEM hook, `dcf-*` hook, dead `bg-danger-500`, custom SCSS class) plus the
comment strip.

**Slice 2 — `workdocs/ai/reports/entry-css-audit-harness-ui.md`.** The inventory record, derived
from the run: method, commands, counts, the (b) family table, the 16 block-level hooks with their
consumer counts, the nine hooks that meet step 4's removal precondition, the cross-check table on
11 other entries, deviations from `METHOD.md` and the known limitations.

One departure made during slice 1 (inside the slice, amended into its commit): `theme.ts` comments
are stripped before string literals are read. The reference implementation inventoried quoted prose
from JSDoc (`'+N more sessions need a decision'` yielded the tokens `more`, `sessions`, `need`,
`decision`), which then showed up as zero-consumer "hooks". The fix is one helper applied at the
extraction step; every classification rule is unchanged.

## Proofs

```text
$ node bin/audit-entry-css.mjs --self-check
self-check: 7 fixtures ok
```

```text
$ node bin/audit-entry-css.mjs harness-ui
entry: harness-ui  theme.ts=29 templates=29 component.ts=29 scss=30 specs=63  tokens=1512

--- (a) DEAD UTILITY (0) ---
  (none)

--- (b) LEGACY SELECTOR HOOK (779) ---
  (779 rows, full list via --json)

--- (c) CUSTOM SCSS CLASS (0) ---
  (none)

resolved by the compiled sheet: 733
```

```text
$ rtk proxy npm run lint
> @decaf-ts/for-angular@1.7.2 lint
> ng lint for-angular

Linting "for-angular"...

All files pass linting.
```

Note: `eslint.config.mjs` only targets `**/*.ts`, so the new `.mjs` script is not covered by the
lint gate (the same is true of the existing `bin/*.mjs` tools). It is exercised by its own
`--self-check` and by both audit runs above.

```text
$ npm run test:fast -- --include='harness-ui/**/*.spec.ts'
 Test Files  63 passed (63)
      Tests  944 passed (944)
   Duration  20.04s
```

The entry is untouched; this proves it stayed that way.

## Deviations from the planner

- The planner's numbers include quoted JSDoc prose as class tokens (1517 tokens, 783 hooks, 734
  compiled). After the comment strip the run gives 1512 / 779 / 733. The report follows the run, as
  instructed.
- `METHOD.md`'s `agent` cross-check row (hooks 470) is internally inconsistent with its own tokens
  (1202) and custom count (52): that leaves 680 compiled, while the entry resolves 587. The run
  records hooks 563, custom 52, compiled 587, dead 0. `gen-ui` moves 13/1 → 12/0 for the same
  reason (one comment token).
- `cron`'s single hook (`dcf-cron-selector-field`) is a `dcf-*` token; the `dcf-*` rule classifies
  it as a hook, matching `METHOD.md` (dead 0, hooks 1).

DECISION FLAGGED FOR REVIEW: mechanical block-level hook rule vs. keeping the reference's 16 in
(a) and relying on the planner's hand table — the gate requires `(a) DEAD UTILITY (0)` and a
hand table is not repeatable per entry; the rule chosen (BEM, `dcf-*`, spec reference, shared
family) reproduces the planner's 16 for `harness-ui` and `cron`'s hook. Ceiling: two unknown
utility tokens sharing a family would read as hooks (documented in the report).

DECISION FLAGGED FOR REVIEW: stripping comments before theme.ts literal extraction vs. porting the
reference verbatim — verbatim keeps the planner's 1517/767/734 numbers but inventories JSDoc prose
words (`more`, `sessions`, `need`, `decision`) as legacy hooks; the strip is one helper and makes
the inventory truthful.

DECISION FLAGGED FOR REVIEW: report home is `workdocs/ai/reports/entry-css-audit-harness-ui.md`
(planner's own flag, confirmed: `workdocs/ai/reports/` is the repository's audit home) vs. the port
program's spec folder — no change from the planner's reasoning.

## Fix round 1 — shipped-CSS freshness gate

At HEAD after the lane's two commits, `npm run check:lib-css` (Lane B's gate) failed:

```text
$ npm run check:lib-css
FAIL src/assets/core.css (committed 217668 bytes, fresh 217769 bytes)
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
Stale generated CSS: src/assets/core.css
Regenerate with: npm run build:lib-css
```

**Root cause.** `src/lib/tailwind.lib.css` relies on Tailwind 4 automatic source detection, which
scans tracked files outside the explicit `@source "./**/*.{html,ts}"`. The new tool
`bin/audit-entry-css.mjs` carries class-name fixtures (`bg-primary-500`, `bg-[#013]`, `bg-white`,
`flex`, `bg-danger-500` in its six `--self-check` cases), so the library compile emitted utilities
nobody renders, including `:root,:host{--color-primary-500:var(--dcf-color-primary,#5b2ecc)}` — the
101-byte delta.

**Fix.** `src/lib/tailwind.lib.css` excludes the tool directory:

```css
@source not "../../bin";
```

with a comment naming the fixtures and the symptom. The shipped asset is regenerated with
`npm run build:lib-css`; `src/assets/core.css` comes out byte-identical to the committed copy
(`git status` after the regeneration lists only `tailwind.lib.css` and `tailwind.consumer.css`), so
the shipped sheet does not depend on any string inside a tool script.

Proof commands and output:

```text
$ npm run build:lib-css
> tailwindcss -i src/lib/tailwind.lib.css -o src/assets/core.css --minify && node bin/build-consumer-tailwind.mjs
≈ tailwindcss v4.3.5
Done in 4s

$ npm run check:lib-css
ok   src/assets/core.css
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
All committed generated CSS matches its sources.
```

`src/assets/tailwind.consumer.css` is derived from `tailwind.lib.css` by
`bin/tailwind-consumer-entry.mjs`, so the same `@source not "../../bin";` line reaches the consumer
entry; the committed copy was regenerated with it. Tailwind tolerates the unmatched path outside
this repository (probe: a stylesheet with `@source not "../../bin"` and no matching directory
compiles, exit 0), so consumers are unaffected.

Lane C gates re-run after the fix: `--self-check` (`7 fixtures ok`), `harness-ui` audit (`(a) DEAD
UTILITY (0)`, 1512 tokens, 779 hooks, 733 compiled), `rtk proxy npm run lint` (clean), scoped
`test:fast` over `harness-ui/**` (`Test Files 63 passed (63)`, `Tests 944 passed (944)`).

DECISION FLAGGED FOR REVIEW: exclude `bin/` from the library Tailwind scan and regenerate the
asset (`@source not "../../bin"` in `src/lib/tailwind.lib.css`) vs. regenerating `src/assets/core.css`
only — regenerating alone makes the shipped asset depend on class strings inside a tool script and
re-breaks on the next fixture edit; the exclusion fixes the cause, mirrors the existing
`@source not "../../workdocs"` precedent, and keeps `core.css` byte-identical. `src/assets/*` is
Lane B's file set: both generated files were touched only through the sanctioned
`npm run build:lib-css` script, no hand edit.

## Files changed

- `bin/audit-entry-css.mjs` — new; the audit CLI with its self-check.
- `workdocs/ai/reports/entry-css-audit-harness-ui.md` — new; the `harness-ui` inventory.
- `src/lib/tailwind.lib.css` — fix round 1; `@source not "../../bin"` so the audit tool's fixtures
  are not compiled into the shipped sheet.
- `src/assets/tailwind.consumer.css` — fix round 1; regenerated by `npm run build:lib-css` (derived
  from the entry above).
- This `REPORT.md` — implementation sections appended; every planner section kept.

No `theme.ts`, template, SCSS, component, `package.json` or spec was touched. `src/assets/core.css`
is unchanged (the regeneration reproduces it byte for byte); no other lane's path was edited by
hand.

## Tokens

- implementer: not available (the harness exposes no token counters to this run).

STATUS: DONE
