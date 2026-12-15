# sync-components — Mode A: carry our changes from saaskit/angular into this repo

Load trigger: every Mode A run, before step 1 of the flow. Everything here is mechanical; run the
commands verbatim.

Copies our `src/**` component changes from saaskit/angular into this repository (this repo is what
the old skill called UP) so the published library keeps up with saaskit/angular. Ours wins by
default; upstream code is never brought back silently.

## Roles and guard (stop if any fails)

- **OURS** = `/home/demerson/development/saaskit/angular`
- **UP** = `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_newForAngular`,
  a git submodule (its `.git` is a file)
- The caller may be this session or a delegate. A delegate writing in UP needs explicit owner
  authorization (the permission classifier blocks UP for delegates otherwise).
- Guard, before any other step: the cwd (or the repo the caller names) is OURS, UP exists at the
  path above, and UP is on `DECAF-26_newForAngular` (`git -C "$UP" branch --show-current`). Any
  failure: stop and say so, do nothing.

## Never-touch list (hard rules)

- Never `git commit`, `git push` or `git add` in UP when running as a delegate from saaskit — the
  owner or the orchestrator commits, and the state file only moves after that commit. When the
  session itself runs in this repo on the owner's task, commits follow this repo's commit format
  (`DECAF-26 <type>(<scope>): <summary in English>` + body + `Status:` line, no co-author or tool
  attribution) and the orchestrator/implementer rules.
- Never touch UP's `package.json` / `package-lock.json` (add-only: report to the owner and ask),
  `workdocs/ai/**`, `AGENTS.md`, LESSONS. Never run `npm install` in either repo.
- Never bring upstream code into OURS. On any UP-HAS-NEW-CODE candidate or new upstream commit:
  STOP and ask the owner.
- Ignore from candidates: `src/assets/core.css` (generated; copied last only in the final overlay),
  `src/package.json`, generated outputs, `*.log`.

## Flow (summary — exact commands below)

1. Read the state file `/home/demerson/upstream-merge-notes/sync-components-state.json`
   (`oursBase`, `upBase`). Missing -> defaults `8a2e80e9` / `c116919a` (the overlay).
2. Collect candidates from OURS (`git status --porcelain -- src` +
   `git diff --name-status <oursBase>..HEAD -- src`).
3. Classify each against its UP counterpart: NEW-FILE / ALREADY-THERE / SAFE / SAFE-DELETE /
   UP-HAS-NEW-CODE.
4. List UP commits after `upBase` touching candidate paths that are not ours.
5. UP-HAS-NEW-CODE items and new upstream commits -> STOP, ask the owner, offering
   `diff <oursBase>:F U` (what upstream added), a `diff U F` summary, and the options keep-ours /
   merge-upstream-first / skip. Never decide alone.
6. Apply only SAFE / NEW-FILE / SAFE-DELETE.
7. In UP, one at a time: scoped specs of the touched components
   (`npm run test:all -- --include='**/<dir>/**/*.spec.ts'`; `**` prefixes only match under `src/`)
   and `npx tsc -p tsconfig.spec.json --noEmit`. Heavy gates (`build:lib`, `storybook:build`, full
   suite) are the caller's choice, one at a time (OOM rule: never full suite + Playwright + dev
   server together).
8. Final output: a `file | class | action` table, the questions, the test results. Update the state
   file ONLY after the owner confirms the UP commit (then `oursBase` = OURS HEAD, `upBase` = UP HEAD
   at that moment).

## Exact commands

Set, once per run:

```bash
OURS=/home/demerson/development/saaskit/angular
UP=/home/demerson/development/pdm/decaf/decaf-ts/for-angular
BRANCH=DECAF-26_newForAngular
STATE=/home/demerson/upstream-merge-notes/sync-components-state.json
T=$(mktemp -d)   # never write temp copies inside either repo
```

### 1. Guard

```bash
test -d "$OURS" && test -f "$UP/.git" && [ "$(git -C "$UP" branch --show-current)" = "$BRANCH" ] || { echo "GUARD FAILED"; exit 1; }
```

Note: `$UP/.git` is a FILE (submodule) — the guard tests `-f`, not `-d`. Do not "fix" this.

### 2. State

```bash
cat "$STATE" 2>/dev/null || echo '{"oursBase":"8a2e80e9","upBase":"c116919a"}'
```

Missing file -> use the defaults `oursBase=8a2e80e9`, `upBase=c116919a` (the overlay commit).
Read `oursBase` / `upBase` from the JSON with `python3 -c` or `grep`; never hand-parse JSON with sed.

### 3. Candidates (OURS)

```bash
git -C "$OURS" status --porcelain -- src          # uncommitted M/A/D under src/
git -C "$OURS" diff --name-status "${oursBase}..HEAD" -- src   # committed since last sync
```

Optional flag `--tests` adds the same two queries over `tests/` instead of `src/`.
Filter out: `src/assets/core.css`, `src/package.json`, generated outputs, `*.log`.
Union the two lists, one entry per file. If a candidate path matches `workdocs/ai/**`,
`AGENTS.md`, `LESSONS*` or a skills folder -> REFUSE the whole run (HARD RULE).

### 4. Classification (per candidate F)

Let `U="$UP/$F"`.

```bash
if [ ! -f "$U" ]; then
  # F added in OURS, no counterpart -> NEW-FILE
elif cmp -s "$U" "$OURS/$F"; then
  # identical already -> ALREADY-THERE
else
  git -C "$OURS" show "${oursBase}:$F" > "$T/ob"
  if cmp -s "$U" "$T/ob"; then echo "SAFE"; else echo "UP-HAS-NEW-CODE"; fi
fi
```

Table:

| Class | Condition | Action |
| ----- | --------- | ------ |
| NEW-FILE | U missing, F added | copy F -> U |
| ALREADY-THERE | U byte-identical to F | nothing |
| SAFE | U byte-identical to `git show <oursBase>:F` (upstream has no code of its own there) | overwrite U with F |
| SAFE-DELETE | F deleted in OURS and U byte-identical to `git show <oursBase>:F` | delete U |
| UP-HAS-NEW-CODE | anything else | do NOT copy — owner decides |

Delete rule: F deleted in OURS -> delete U only under SAFE-DELETE; otherwise UP-HAS-NEW-CODE.
Never decide alone.

### 5. Upstream-side check

```bash
git -C "$UP" log --oneline "${upBase}..HEAD" -- src/lib/components src/lib/shared src/stories
```

Every commit listed must be identified. A commit that is one of ours (ported by us) is expected;
an upstream commit we do not recognize is new upstream code — report it with the owner question
(step 6). Also note uncommitted changes already sitting in UP's tree (a previous copy that was
never committed) — that means the sync already happened; do not copy again, tell the owner the
changes await a commit.

### 6. Owner questions (STOP — never decide alone)

For each UP-HAS-NEW-CODE candidate F:

```bash
git -C "$OURS" show "${oursBase}:$F" > "$T/ob"   # OB
diff "$T/ob" "$UP/$F"                            # what upstream added since the base
diff "$UP/$F" "$OURS/$F" | head -50              # summary of ours vs upstream
```

Ask with: the two diffs, and the options (a) keep ours — overwrite U with F; (b) merge the
upstream change into OURS first, re-sync later; (c) skip F. Ours wins by default, but only the
owner orders it.

### 7. Apply

Only NEW-FILE / SAFE / SAFE-DELETE, per owner decisions on the rest:

```bash
cp "$OURS/$F" "$UP/$F"        # NEW-FILE, SAFE
rm "$UP/$F"                   # SAFE-DELETE
```

### 8. Gates in UP (one at a time, never parallel)

```bash
cd "$UP" && npm run test:all -- --include='**/<dir>/**/*.spec.ts'   # per touched component dir
npx tsc -p tsconfig.spec.json --noEmit
```

Notes: an `--include` starting with `**` only matches under `src/`. Heavy gates (`npm run
build:lib`, `npm run storybook:build`, the full suite) are the caller's choice — ask, run one at
a time. OOM rule: never the full Vitest suite, Playwright and the dev server together
(systemd-oomd kills the whole terminal scope).

### 9. Final output and state

Report: `file | class | action` table, the owner questions (if any), test results.

Update `$STATE` ONLY after the owner confirms the UP commit:

```json
{ "oursBase": "<OURS HEAD at that moment>", "upBase": "<UP HEAD at that moment>" }
```

## Gotchas

- UP is a git **submodule**: `$UP/.git` is a file, not a directory.
- `workdocs/ai/skills/angular/*` is dirty in UP — leave it alone, never stage or clean it.
- `src/assets/core.css` is generated and copied last, in the final overlay step — never by this sync.
- UP `package.json` / `package-lock.json` are add-only: report needed dependency changes to the owner, never edit.
- Delegates cannot write in UP without explicit owner authorization (the permission classifier marks the path read-only); the orchestrator applies UP writes itself after review.
- Never run `npm install` in either repo during a sync.
- A green scoped spec under a non-package command is not evidence — run gates through the repo's npm scripts only.
