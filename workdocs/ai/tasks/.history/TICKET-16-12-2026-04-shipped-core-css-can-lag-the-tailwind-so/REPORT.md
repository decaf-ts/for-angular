# TICKET-16-12-2026-04 — shipped `core.css` can lag the Tailwind source scan

**Base commit:** f1fe6c2afdacef4edc2cf0eda6edfd8ee2c5044b

## Playbook: feature

The defect is real and reproduces at the base, but the delivery is not only a fix: it adds behaviour
that did not exist (a freshness gate for a committed generated asset) and changes what a commit is
allowed to ship.

## Decision

**Chosen: ticket option 2 — regenerate the stale asset now, and add a check that fails when a fresh
build differs from the committed one.** The check ships as `npm run check:lib-css`
(`bin/check-lib-css.mjs`) and as a pull-request CI job.

- *vs option 1 (make the scan explicit: `@import "tailwindcss" source(none)` + explicit `@source`
  per entry)*: the ticket already proved the scan is not the defect — the committed sheet carries
  utilities that exist only outside `src/lib`, so automatic detection is working. Option 1 changes
  what the asset contains, needs a size measurement and a re-review of the output, and fixes nothing
  that is broken. Rejected as YAGNI.
- *vs option 3 (document that Storybook compiles its own sheet)*: true and worth one line in the
  docs, but it leaves the shipped asset able to lag with nothing to catch it. Option 3 alone rejects
  the recurrence, which is the whole ticket.

The narrowest layer that owns the wrong behaviour is the build step that produces the asset: it has
no verification, so the fix is a verification, not a new build.

DECISION FLAGGED FOR REVIEW: CI job vs `lefthook.yml` pre-commit job — CI was chosen because a
pre-commit job pays a ~4 s Tailwind build on every commit that touches `src/**`, against the
repository's own test-and-build economy rule, while CI catches the same stale asset before merge.
The trade-off: a stale asset can still live on a pushed task branch until the PR.

DECISION FLAGGED FOR REVIEW: the check covers all three committed generated assets
(`core.css`, `tailwind.theme.css`, `tailwind.consumer.css`) vs `core.css` alone — the other two are
produced by the same `npm run build:lib-css` invocation and their comparison is eight lines with no
extra build, so leaving them out would be a second latent staleness bug.

## Throughput

- **Blocking first steps:** regenerate `src/assets/core.css` — the check's green state is defined by
  it, so it lands first, in its own slice.
- **Independent workstreams:** none inside this lane; the check depends on the regenerate. Across
  lanes, this lane is file-disjoint from Lane A (`workdocs/ai/specs/**`) and Lane C
  (`src/harness-ui/**`, `bin/audit-entry-css.mjs`).
- **Shared mutable state:** `package.json` is written by this lane only; the orchestration told
  Lane C not to touch it. `bin/` holds one new file per lane (`check-lib-css.mjs` here,
  `audit-entry-css.mjs` in Lane C) — no shared file.
- **Smallest safe decomposition:** one implementer, two slices (asset regenerate; check + wiring).
  Splitting further would put the check in a commit before the state that makes it pass.

## Complexity

**3** — one generated asset plus a ~70-line self-contained script, a two-line `package.json` entry
and one CI workflow copied from `graph-storybook-coverage.yml`; no product code, no API, no test
suite, one-way doors absent.

## Baseline gates

Not run, and the reason: the lane changes no `src/**` source file. `src/assets/core.css` is generated
output with no unit test, and `npm run test:fast` does not read it. The lane's own gates are the new
`npm run check:lib-css` and the two existing scans it must not regress (`npm run storybook:build` is
NOT among them — Storybook compiles its own sheet).

## Implementation

Two commits on `task/f9d05c5b-0884-4bf4-9c9a-1999a87ab369`, one per slice.

**Slice 1 — `cee29837` `fix(assets): regenerate shipped core.css from its sources`.** Ran
`npm run build:lib-css` once in the worktree. Only `src/assets/core.css` changed
(211.9K -> 212.6K); `src/assets/tailwind.consumer.css` and `src/assets/tailwind.theme.css` were
already byte-identical to their sources, so no diff was committed for them.

**Slice 2 — `9f70bd85` `feat(build): fail the build when the shipped lib CSS is stale`.**

- `bin/check-lib-css.mjs` — one `checkAsset(label, committedPath, produce)` function called three
  times (`core.css`, `tailwind.consumer.css`, `tailwind.theme.css`). Each call produces the fresh
  bytes into a `mkdtemp` dir, compares with `Buffer.equals`, prints `ok`/`FAIL` with both byte
  counts, and the script exits 1 with the stale list plus `Regenerate with: npm run build:lib-css`
  when any asset differs. Temp dir is removed in `finally`. The Tailwind CLI runs through
  `node_modules/.bin/tailwindcss` (platform-aware `.cmd`), not through `npm run`, so the check can
  never recurse into the build script.
- `bin/tailwind-consumer-entry.mjs` — the consumer-entry string transform (two `replace` calls
  plus the throw on a failed transform), shared by the build script and the check.
- `bin/build-consumer-tailwind.mjs` — now imports the shared transform; same output, same order
  (transform twice-checked before any asset is written).
- `package.json` — new `"check:lib-css": "node bin/check-lib-css.mjs"` beside `build:lib-css`.
- `.github/workflows/core-css-freshness.yml` — pull-request + dispatch job copied from the
  `graph-storybook-coverage.yml` shape (reusable `node-setup`, `NODE_VERSION: "24"`,
  `permissions: contents: read`, concurrency group, `Record result` step into
  `$GITHUB_STEP_SUMMARY`).

Data shape is the planner's: sources -> build into temp -> byte compare -> report, uniform for the
three assets.

**Browser:** not opened, deliberately. No screen changes; `src/assets/core.css` is the shipped
stylesheet, and neither the dev app (`npm start`) nor Storybook reads it — both compile Tailwind
live from `src/tailwind.css`. No screenshot was produced (none applies).

## Proofs

Slice 1, broken state at the base (worktree head `ab8dc49b`, before regeneration):

```text
$ ./node_modules/.bin/tailwindcss -i src/lib/tailwind.lib.css -o /tmp/core-check.css --minify
≈ tailwindcss v4.3.5
Done in 3s
build exit=0
$ cmp /tmp/core-check.css src/assets/core.css
/tmp/core-check.css src/assets/core.css differ: byte 73404, line 2
cmp exit=1
```

Slice 1, after `npm run build:lib-css`:

```text
$ cmp /tmp/core-check.css src/assets/core.css
cmp exit=0
```

Slice 2, green at the regenerated head:

```text
$ npm run check:lib-css
> node bin/check-lib-css.mjs
ok   src/assets/core.css
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css
All committed generated CSS matches its sources.
exit=0
```

Slice 2, red run against a deliberately stale copy (`\n/* stale copy */\n` appended to
`src/assets/core.css`, restored from the committed bytes immediately after):

```text
> @decaf-ts/for-angular@1.7.2 check:lib-css
> node bin/check-lib-css.mjs

FAIL src/assets/core.css (committed 217686 bytes, fresh 217668 bytes)
ok   src/assets/tailwind.consumer.css
ok   src/assets/tailwind.theme.css

Stale generated CSS: src/assets/core.css
Regenerate with: npm run build:lib-css
red run exit=1
```

Restore verified (`git status --short src/assets/core.css` empty) and the check green again
(`restored green exit=0`). The stale state was never committed.

Refactored build script still produces the same assets: `npm run build:lib-css` after slice 2 left
`git status` without asset diffs, and `npm run check:lib-css` exited 0 again.

## Files changed

- `src/assets/core.css` — regenerated (slice 1).
- `bin/check-lib-css.mjs` — new freshness check (slice 2).
- `bin/tailwind-consumer-entry.mjs` — new shared consumer-entry transform (slice 2).
- `bin/build-consumer-tailwind.mjs` — uses the shared transform (slice 2).
- `package.json` — `check:lib-css` script (slice 2).
- `.github/workflows/core-css-freshness.yml` — new CI job (slice 2).

## Deviations and flagged decisions

DECISION FLAGGED FOR REVIEW: `bin/tailwind-consumer-entry.mjs` (new) plus an edit to
`bin/build-consumer-tailwind.mjs` vs duplicating the two `replace` calls inside
`bin/check-lib-css.mjs` — the transform is four lines but it is the definition of the consumer
asset; duplicating it would let the build and the check drift, and the check would then report a
false failure. Extracting one exported function keeps both on the same source. Neither file is
owned by another lane (`bin/audit-entry-css.mjs` is Lane C's, untouched).

Note (not a decision): `graphify update .` was not run — this worktree has no `graphify-out/`
directory, which is exactly the skip condition the repository's own `lefthook.yml` pre-commit job
uses (`[ ! -d graphify-out ]`). Generating a second graph inside the worktree would commit a
duplicate index; the main checkout's graph is unaffected by this lane's files.

Note: `src/assets/core-css.spec.ts` (placeholder-value compile guard) was left untouched; it checks
a different property (invalid placeholder values), not freshness.

## Tokens

- implementer: not available (this harness exposes no token counters for the run).

## Status

STATUS: DONE
