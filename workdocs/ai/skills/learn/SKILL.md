---
name: learn
description: |
  Records a lesson in the repository's lessons file so the same mistake is not repeated, via a
  script owning IDs, recurrence, promotion and pruning. Also loads confirmed lessons before risky
  work. Use when the user says "anote isso", "anota esse achado", "guarda essa instrucao como
  lesson", "registra essa licao", "grava isso", "salva essa", "deixa anotado", "toma nota", "marca
  isso", "aprenda isso", "aprende isso", "learn this", "write this down", "remember this", "nao
  esqueca disso", "nao esquece", "pra vc nao errar de novo", "pra nao repetir", "isso vai acontecer
  de novo", "vai se repetir", "vai acontecer muito aqui", "nao cai nessa de novo", "nao aconteca
  novamente" - or after a mistake, a wrong assumption, a tooling trap, a user correction. Do NOT
  use for lessons fed by spec-lean's own distillation (spec-lean owns those), for durable preferences
  or project rules (agent config or ai-memory), or for "lembra disso" / "tem na memoria", which
  mean ai-memory retrieval.
metadata:
  author: Demerson Carvalho
---

# Learn — record and load lessons

Lessons exist to change future behavior. Two halves keep that true: the agent supplies judgment
(what happened, the root cause, how to phrase the rule), and `scripts/lessons.py` owns everything
mechanical (IDs, recurrence, promotion, pruning, rendering). Hand-kept bookkeeping is exactly what
rots a lessons file, so it is never done by hand.

## Never record sensitive data — hard rule, no exceptions

A lesson is committed to the repository and read by every future session and every agent. It is one
of the worst places for a secret to land, because nothing about it looks like a secret store.

NEVER put any of these in `--text`, `--source`, `--context`, `--root-cause`, `--how-to-avoid`,
`--tags` or `--scope`:

- credentials, tokens, passwords, API keys, private keys, connection strings, `.env` values
- hostnames, IPs, ports, internal URLs, cloud resource or account names
- PII, client data, real user or request payloads
- anything that would make an attack easier: a working exploit, a step-by-step extraction path, the
  precise location of an unpatched weakness, or a bypass for an access control

Redact before quoting. An error message goes in as `Connection refused to <redacted-host>`, never
with the real value. Describe the shape of the data instead of pasting it. When a lesson is about
a security fix, record the class of problem and the rule that prevents it, never the exploit: good
is `"Validate the redirect target against an allowlist before redirecting"`; bad is anything naming
the vulnerable endpoint and the payload that defeats it.

If in doubt, omit it. A lesson that is slightly vaguer still teaches; a leaked secret cannot be
un-committed. Check the rendered entry before finishing, and if something sensitive already landed,
say so immediately — the value must be rotated, not just deleted from the file.

## Always run this skill in a subagent, on the cheapest model available

Recording a lesson is bounded, mechanical work: map prose to flags, run one script command, report
the result. It does not need the caller's context, and it should never consume the caller's budget.

Delegate it to a subagent, selecting the **cheapest/smallest model the current harness offers**.
Resolve that from the harness itself — the smallest tier in its model list — never from a hardcoded
name, since the right answer differs per harness and changes as models are released. If the harness
exposes no model choice, delegate anyway: the context isolation is worth it on its own. If it
cannot spawn subagents at all, run the steps inline and say so.

Pass the subagent:

- the lesson content (what happened, root cause, how to avoid, grounding)
- the repository root to use as `--root`
- the absolute path of this skill's `scripts/lessons.py`
- the sensitive-data rule above, stated explicitly in the prompt

Do not paste raw logs, file dumps or transcripts into the subagent prompt — send the distilled
lesson only. That keeps the delegation cheap and is a second barrier against a secret travelling
into the lessons file.

The READ path is different: when `workdocs/ai/LESSONS.md` is imported by the repository's agent
config, the confirmed lessons are already in context and nothing needs to be invoked at all.

| File | Owner | Purpose |
| ---- | ----- | ------- |
| `workdocs/ai/lessons.json` | script | Canonical state. Never hand-edit. |
| `workdocs/ai/LESSONS.md` | script (rendered) | Readable playbook. Read it; never write it by hand. |
| `scripts/lessons.py` | this skill | The only way to mutate lessons. |

Invoke the script by its absolute path in this skill's directory, with `--root` pointing at the
repository root. Never copy it into a consuming project.

## WRITE — record a lesson

### 1. Collect the fields

| Field | Flag | Required | Notes |
| ----- | ---- | -------- | ----- |
| Lesson | `--text` | yes | ONE terse, actionable sentence. The general rule, not the incident. |
| Signal | `--signal` | yes | `wrong_assumption`, `tooling_trap`, `undocumented_convention`, `bug_root_cause`, `user_correction` |
| Grounding | `--source` | yes | `file:line`, the command run, the exact error code, or a commit |
| Context | `--context` | no | What was being done |
| Technology | `--technology` | no | Language / framework / file type |
| Root cause | `--root-cause` | no | Why it happened, not the symptom |
| How to avoid | `--how-to-avoid` | no | The actionable rule for next time |
| Tags | `--tags` | no | Comma-separated, kebab-case |
| Scope | `--scope` | no | Path/layer for retrieval filtering |
| Permanent | `--pin` | no | See below |
| Author | `--author` | no | `<harness>/<model>` that judged the lesson, e.g. `claude/opus-5.5`. Always pass it — it is how a lesson's quality is traced back to who produced it |
| Via | `--via` | no | `live` (default, recorded during the session) or `sweep` (background session-end sweep) |
| Session | `--session` | no | Harness session id the lesson came from |

Author, via and session are stored per occurrence (`authors` list), not per lesson: a lesson that
merges across recurrences keeps every recorder.

`penalize`, `credit` and `retire` take the same `--author`/`--session`, appended to a `judgments`
list (`action`, `author`, `date`, `session`, `note`) — who judged or closed the lesson, the twin of
who recorded it. Auto-retirement records `author: auto`. Always pass them.

Ask the user only for what is missing and cannot be inferred from the session.

### 2. Phrase it so recurrences merge

Dedup is exact-after-normalization on `--text` alone, not semantic. Two lessons that mean the same
thing must read the same way or neither ever gets promoted.

- Write the general rule, not the incident. Good: `"Check the installed package's exports map before
  treating TS2307 as a missing dependency"`. Bad: `"The spec import broke today"`.
- Be canonical and terse. One lesson per call; never bundle two rules into one sentence.
- The detail belongs in `--root-cause` and `--how-to-avoid`, which do not affect the dedup key.

### 3. Call the script

```bash
python3 <skill-dir>/scripts/lessons.py --root <repo-root> add \
  --signal   "<signal>" \
  --source   "<file:line | command | error code | commit>" \
  --text     "<the one-sentence rule>" \
  --context  "<what was being done>" \
  --root-cause "<why it happened>" \
  --how-to-avoid "<rule for next time>" \
  --tags     "<tag1,tag2>"
```

`--source` is mandatory and the script exits non-zero without it. That is the grounding gate
working, not an error to route around: a lesson with nothing observed behind it is an opinion.

### 4. Lifecycle — what the script decides, not you

| Transition | Rule |
| ---------- | ---- |
| `candidate` → `confirmed` | Recorded on 2 distinct days (`promote_threshold`), or pinned |
| Pruned | `candidate` with no recurrence after 180 days. Pinned lessons are never pruned |
| `confirmed` → `quarantined` | 2 `penalize` calls — the guidance was applied and failed anyway |
| `quarantined` → `confirmed` | A `credit` call — guidance was rewritten and re-earned trust. `harmful` resets to 0 |
| `quarantined` → `retired` (auto) | 90 days (`quarantine_window_days`) with no `credit`. Pinned lessons are exempt |
| `confirmed`/`quarantined` → `retired` (manual) | `retire --id L-NNN --reason "..."` — permanently resolved (bug fixed, migration done, boundary settled) |
| `retired` → `confirmed` | Recurs again via `add` with the same `--text` — still relevant, brought back |

Use `--pin` for a permanent fact that will never naturally recur: a version boundary, a removed API,
a settled convention. It confirms the lesson immediately and exempts it from pruning and from
auto-retirement. Do not pin a hunch — pinning is how an unverified guess becomes permanent.

If a `confirmed` lesson was loaded and the same failure happened anyway, the guidance is not working:

```bash
python3 <skill-dir>/scripts/lessons.py --root <repo-root> penalize --id L-NNN
```

If a `confirmed` (or `quarantined`) lesson was loaded, applied, and the mistake it guards against did
not happen, credit it. This is the positive counterpart of `penalize`; without it a lesson that works
looks identical to one never exercised. Crediting a `quarantined` lesson revives it to `confirmed`:

```bash
python3 <skill-dir>/scripts/lessons.py --root <repo-root> credit --id L-NNN
```

Credit only on a real application, never because the lesson was merely in context. `credit` does not
refresh `last_seen`.

### Consolidation — keeping LESSONS.md from bloating

Nobody manually consolidates this file. `confirmed`/`quarantined` lessons that would otherwise sit
forever are handled two ways, both mechanical:

- **Retire what's resolved.** When a lesson's underlying issue is permanently gone (the bug got
  fixed, the migration finished, the version boundary is now ancient history), retire it instead of
  leaving dead guidance next to live guidance:

  ```bash
  python3 <skill-dir>/scripts/lessons.py --root <repo-root> retire --id L-NNN --reason "fixed in v3"
  ```

- **Auto-retire what's abandoned.** `quarantined` guidance (proven wrong once) that nobody rewrites
  and re-earns via `credit` within `quarantine_window_days` (90) auto-retires on the next `add`,
  `list`, or `prune`. No agent has to remember to clean it up.

`retired` lessons stay in `lessons.json` (never deleted, always auditable via
`list --status retired`) but drop out of the rendered `LESSONS.md`, which is the actual bloat this
guards against — the active file only ever shows guidance that is either live or still under
observation, never guidance that already failed and was abandoned or already stopped applying.

This is still exact-text dedup only (see step 2) — two `confirmed` lessons that mean the same thing
but were phrased differently are NOT auto-merged; there is no semantic matching in the stdlib-only
script. Catching that is a judgment call, not mechanics: periodically skim `list --status confirmed`
for near-duplicate phrasing and merge by hand — `retire` the worse-worded one with
`--reason "duplicate of L-NNN"`, keep the better one, and if the duplicate had more
recurrence/evidence worth keeping, fold that into the survivor via another `add` call using the
survivor's exact `--text`.

### 5. Effectiveness verdict — derived, never claimed

The script grades each non-candidate lesson from its `helped` / `harmful` counts. `status` groups
lessons by verdict and `LESSONS.md` shows it per entry.

| Verdict | Rule |
| ------- | ---- |
| `improved` | credited at least 2 times and never penalized |
| `regressed` | penalized at least as often as credited |
| `insufficient_data` | anything else |

`insufficient_data` means keep observing — never present it as a small win. A `regressed` lesson is
guidance that is not working: rewrite its `--how-to-avoid`, or let it reach quarantine. These counts
are self-reported by agents, not measured outcomes; say so when presenting them.

### 6. Promote to ai-memory

A lesson reaching `confirmed` is the trigger to write it to ai-memory as a durable page (the
`ai-memory-durable-pages` skill), at the stable path `lessons/<kebab-slug-of-the-text>.md` so
re-promotion updates instead of duplicating. Then link it back, which keeps `status` honest about
what is already promoted:

```bash
python3 <skill-dir>/scripts/lessons.py --root <repo-root> memory --id L-NNN --page "lessons/<slug>.md"
```

`status` lists confirmed lessons not yet linked. There is exactly one counter — the script's — and
promotion never uses a second one.

## READ — load lessons

A lessons file nobody reads is dead by definition. Load confirmed lessons before starting work in
an area the repository has been burned in before — migrations, ports, build or test configuration,
and anything the user is asking about after a previous failure:

```bash
python3 <skill-dir>/scripts/lessons.py --root <repo-root> list --status confirmed
python3 <skill-dir>/scripts/lessons.py --root <repo-root> list --status confirmed --scope <area>
python3 <skill-dir>/scripts/lessons.py --root <repo-root> list --query "<term>"
```

Never load `candidate`, `quarantined`, or `retired` lessons as guidance — they are tracked, not
trusted (or no longer relevant).

If `workdocs/ai/LESSONS.md` is imported by the repository's agent config, the confirmed lessons are
already in context and this step is redundant. Check before shelling out.

## Migrating an existing hand-written LESSONS.md

The script re-renders `LESSONS.md` from the JSON on every write, so anything not in the JSON is lost
on the first `add`. Before pointing the script at a repository that already has a hand-written file:

1. Record each existing lesson with `add`, mapping its prose to the fields above.
2. Render to a scratch `--root` first and diff against the current file.
3. Only then let the script write to the real path.

## Verification

`python3 <skill-dir>/scripts/lessons.py selftest` runs the stdlib regressions (normalization,
signal-independent dedup key, prune skipping pinned, verdict grading). Run it after changing the script.
