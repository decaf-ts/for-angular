# Authoring BUG/TICKET Reports (not a handoff)

Use when a `BUG-*.md` or `TICKET-*.md` artifact is requested (see the repository's
`rules/artifacts.md` for when one is required). Do not use the 5-section handoff scaffold for it.

BUG and TICKET are always files. ai-memory has no equivalent, so there is no dual-write.

## Dispatch

Same model as handoffs, see [dispatch.md](dispatch.md): the calling session distills the finding
and passes it as the brief; the cheapest subagent writes the file; the caller reads the written file
before declaring done. Never write it inline when a subagent mechanism exists, and never emulate it.
The prompt to the subagent states: bug or ticket, the exact target path, the content below, the
`author`/`session`/`date` values, and the sensitive-data rule.

## Steps

1. Resolve the filename with the generator, never by hand-rolling the sequence number or slug:
   `python3 <handoff-skill-dir>/scripts/handoff_template_generator.py --type bug|ticket --goal "<short title>"`
   It prints the next `PREFIX-DD-MM-YYYY-NN-<slug>.md` path (the skill owns naming and per-day,
   per-type sequencing, scanning the active and `.history/` directories). Pass that exact path to the
   subagent.
2. Write the content per "Required content" below.
3. Apply the same no-sensitive-data and redaction rules as handoffs (see
   [redaction_checklist.md](redaction_checklist.md)). Check the written file for leaks.

## Required content

0. Frontmatter identifying who found it:

   ```yaml
   ---
   author: <harness>/<model>   # the session that FOUND it, never the writing subagent
   session: <harness session id>
   date: YYYY-MM-DD
   ---
   ```

1. What was being done when it was found (task, spec or commit, command run) and the date.
2. **Bug:** symptom and evidence: exact error, failing test, `file:line`, how to reproduce.
   **Ticket:** what is missing, what currently stands in its place (stub, TODO, throw), and what is
   blocked by its absence.
3. A suggested fix or starting point; otherwise, where to start looking.
4. The closing instruction, verbatim: **"The agent that resolves this MUST move this file to
   `<bugs-history-dir>` in the same change that completes it."**

Before opening a ticket claiming something is missing, verify it is actually absent. A stale TODO is
not evidence; check the filesystem.

## Resolution

Close with `close_artifact.py` (stamps `resolved_*` keys and moves to `.history/` in one step), never
by moving the file by hand. See the repository's `rules/artifacts.md` for the full resolution and
commit rules.
