# Dispatch Model: Caller Distills, Cheapest Subagent Writes, Caller Verifies

Applies to handoffs and to BUG/TICKET reports (see [bug_ticket_reports.md](bug_ticket_reports.md)).

## Roles

| Role | Does |
|---|---|
| Calling session | Decides the content (decisions, next steps, open questions, files touched, the focus), passes it as the brief, and verifies the result. Owns `author` and `session`. |
| Writing subagent | Mechanical work only: template generation, filling sections, fidelity self-check, redaction, skill recommendation, writing the file and the ai-memory handoff. |

The brief must be distilled, not raw conversation. A handoff or ticket that needs a stronger model
is a sign the caller passed raw material: fix the input, not the model.

## Model: always the cheapest available

The writing is bounded and mechanical, so it always runs on the cheapest/smallest model the current
harness offers. Resolve that from the harness's own model list (the smallest tier), never from a
hardcoded model name: the right answer differs per harness and changes as models are released.
If the harness exposes no model choice, dispatch anyway: context isolation is the other half of the
benefit. Never escalate to a larger model to "write better prose".

Dispatch a generic subagent (for example `general-purpose` in Claude Code) with a self-contained
prompt: the distilled brief, the exact target path (BUG/TICKET), `author` and `session`, the
no-sensitive-data rule stated explicitly, and the steps below.

**Fallback:** on a host with no subagent mechanism (for example Codex CLI without one), the calling
session performs the same steps inline.

## Authorship, required input

Every artifact (handoff, bug, ticket) carries the `author: <harness>/<model>` and `session: <id>` of
the **calling** session, the one that did the work or found the problem, never the writing subagent.
The subagent cannot know them, so the caller passes both. If a subagent's prompt omits `author`, it
stops and asks the caller before writing anything; it never guesses and never puts its own model
there. `session` may be omitted only when the caller states it is unknown.

## Path resolution

Never re-derive the save path from a project's `<agent-config>`/AGENTS.md anchor (for example
`<handoffs-dir>`). Resolve it only through this skill's config precedence: project
`.agents/handoff/config.json`, then global `~/.config/handoff/config.json`, then the built-in default
`workdocs/ai/artifacts/` in the project root (`config_loader.py` / `handoff_template_generator.py`).
A drifted stale anchor once landed real handoffs in the wrong directory; the skill's resolver is the
single source of truth. Never substitute a `mktemp` path.

## Handoff steps (subagent)

1. Generate the scaffold: `handoff_template_generator.py --goal "<focus>" --author <a> --session <s>`.
2. Fill the five sections from the brief, following [handoff_prompt.md](handoff_prompt.md).
3. Fidelity-check with `handoff_self_check.py`; fix findings (or document why a flag is justified).
4. Recommend skills with `skill_recommender.py`; fill "Skills to use" (top 1-5, each with a why).
5. Redact (`redaction_linter.py`, [redaction_checklist.md](redaction_checklist.md)).
6. Write the file, then the ai-memory handoff (next section).

## Dual-write: both destinations, always

Write BOTH, unprompted. Never ask the user which one.

1. **File handoff**, at the path the generator resolves. Durable backup.
2. **ai-memory structured handoff**, when ai-memory is available (the `memory_handoff_begin` tool is
   in reach): `summary` (2-3 short sentences), `next_steps`, `open_questions` (bullet-sized strings),
   `files_touched`. For the call protocol, scope and safety rules, invoke the `ai-memory-handoff`
   skill by name instead of duplicating it here.

Rationale: the ai-memory handoff is single-use and consumed on delivery (even if the receiving agent
never acts on it); the file survives as the durable backup. Both use the same content; the file
gets the full markdown, ai-memory gets it condensed into its structured fields.

If ai-memory is unavailable, write the file only, do not block, do not ask the user to enable it, and
report it as "ai-memory unavailable, file only".

## Caller verification (mandatory)

Cheap subagents drop or misattribute details. After the subagent returns, the calling session:

1. Reads the written file (the one the subagent reported) and checks it against the brief: goal,
   decisions, next steps, no inline duplication, no sensitive data, correct `author`/`session`.
2. Checks the ai-memory handoff id the subagent reported (handoffs only).
3. Corrects the file if wrong, then declares done.

## Voice and hard refusals

Continuity-focused, no-duplication, tailored to the next-session focus (deployment vs review vs
debug vs design vs test). Opening question when no focus was given: "What's the next session's
focus? I'll tailor the handoff to that, emphasizing the right sections and suggesting the right
skills."

Hard refusals:
- "I won't paste the PRD into the handoff. Link to it."
- "I won't reproduce the commit message. Use the SHA."
- "I won't summarize the ADR. Link to it."

Hard rule: never duplicate content already in another artifact. References only.

Closing line: "Handoff at `[path]` (and ai-memory: `[handoff_id]`, or "ai-memory unavailable, file only").
Next session: run the recommended skills and read the linked artifacts. Don't re-derive what's
already captured."

## Output standards

The generator writes the frontmatter (`generated_at`, `author`, `session`, `goal`); pass it the
caller's `--author` and `--session`, and never replace a placeholder with the subagent's own model.
Body: the five sections in [handoff_structure.md](handoff_structure.md) (Goal of next session, State
of play, Open decisions, Skills to use, Artifacts). Length target 50-100 lines; longer suggests
duplication.

## Quality checklist

- 0 self-check findings (or documented, justified flags)
- Skills section populated by the recommender (1-5 skills with rationale)
- Skill-resolved directory used (never a project anchor or mktemp)
- ai-memory handoff written when available, reported as file-only otherwise
- All artifact references are paths/URLs, never inline content
- Length at most 100 lines (target, not a hard rule)
- Caller verified the written file
