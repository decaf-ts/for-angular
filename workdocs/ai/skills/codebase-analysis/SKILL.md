---
name: codebase-analysis
description: |
  Inspects and maintains a repository's knowledge files under workdocs/ai/project/ —
  instructions.md (calibration: scope, vocabulary, decisions, gotchas, conventions), CONTEXT.md
  (shared-language reference) and the seven generated codebase docs (STACK, STRUCTURE, ARCHITECTURE,
  CONVENTIONS, INTEGRATIONS, TESTING, CONCERNS). Scaffolds the human files when absent, never
  overwrites calibration, generates the codebase docs on request via acquire-codebase-knowledge, and
  reports which sections are still empty. Use when the user says "analisa o projeto", "calibra o agente",
  "atualiza as instrucoes do projeto", "o que falta no instructions", "documenta as decisoes do
  projeto", "revisa o CONTEXT", "codebase analysis", or asks what the agent knows about this
  repository, "gera a documentacao do codebase", or "atualiza os docs do codebase". Do NOT use to
  answer architecture or "where is X" questions (query codegraph or graphify instead), or to record
  a mistake already made (that is the learn skill).
metadata:
  author: Demerson Carvalho
---

# Codebase Analysis — maintain the project knowledge files

`workdocs/ai/project/` holds two kinds of files. Live questions — symbols, call paths, dependencies,
blast radius — are answered by the live indexes (codegraph, graphify), never by these files.

| File | Owner | Holds |
| ---- | ----- | ----- |
| `instructions.md` | human | Scope boundaries, domain vocabulary, decisions, gotchas, conventions |
| `CONTEXT.md` | `grill-with-docs` skill | Shared-language reference, from a guided session |
| `STACK.md`, `STRUCTURE.md`, `ARCHITECTURE.md`, `CONVENTIONS.md`, `INTEGRATIONS.md`, `TESTING.md`, `CONCERNS.md` | `acquire-codebase-knowledge` skill | Evidence-backed codebase docs; every claim cites a file path, unknowns are `[TODO]`, team intent is `[ASK USER]`. Regenerable, so never hand-edit them |

The human files carry what no scan can infer and never copy structure. The generated docs are
snapshots: they can go stale, so they cite evidence and are regenerated rather than patched.

Both are usually imported by the repository's agent config, so what lands here loads in every
session. Keep entries short and durable; this is not a session log.

## Ownership — what must never be overwritten

`instructions.md` is human-authored calibration. **Never regenerate it, never rewrite a section
wholesale, never delete a confirmed entry.** Append and merge only, deduping by text. The single
exception is an entry the user says is wrong — then correct that entry, and say which one changed.

`CONTEXT.md` is append/merge as well: dedupe decisions, and drop open questions once answered.

## Step 1 — Inspect the current state

Check `workdocs/ai/project/`:

- `instructions.md` missing → scaffold from
  `<global-ai>/boosters/saaskit/skills/repository-init/references/instructions-template.md`.
- `CONTEXT.md` missing → scaffold from
  `<global-ai>/boosters/saaskit/skills/repository-init/references/context-template.md`.

Both paths are absolute from `<global-ai>`; never resolve them relative to the current directory.
If either file exists, leave it alone at this step — scaffolding only ever creates.

A repository initialized by the `repository-init` skill already has both, since its full-init
workflow scaffolds them. Finding them present is the normal case, not a signal to do nothing.

## Step 2 — Route by mode

| Mode | Action |
| ---- | ------ |
| (none) | Report the current state: which files exist, when they were last updated, which sections are still empty template placeholders |
| `instructions` | Work with the user to fill the calibration sections of `instructions.md`, one section at a time |
| `context` | Invoke the `grill-with-docs` skill, which runs the guided session and writes `CONTEXT.md` itself. Apply manual edits directly only when the user declines the session |
| `generate` | Generate or refresh the seven codebase docs: invoke the `acquire-codebase-knowledge` skill (booster `codebase`; if `Skill` does not know it, read `<global-ai>/boosters/codebase/skills/acquire-codebase-knowledge/SKILL.md` and follow it) with the repository root as cwd. Then run Step 4 |

`grill-with-docs` owns `CONTEXT.md` end to end. Do not write that file directly when the user wants
a guided session — invoke the skill by name and let it do it.

## Step 3 — Fill calibration well

When filling `instructions.md`, the value is in specificity. Ask for what the session actually
revealed, and prefer a concrete entry to an abstract one:

- **Decisions** — what was settled and must not be re-litigated, with the rationale. "Versions here
  are intentionally newer than upstream's" beats "keep dependencies updated".
- **Gotchas** — non-obvious traps, with the root cause, not the symptom.
- **Vocabulary** — only terms this project uses with a project-specific meaning.
- **Scope boundaries** — paths to include, skip, or treat as read-only reference.
- **Conventions** — naming, structure, or style rules specific to this repository.

Leave a section empty rather than filling it with generic advice. An empty section is honest; a
platitude costs context in every session forever.

If a candidate entry is really a mistake already made and its prevention rule, it belongs in the
lessons file via the `learn` skill, not here.

## Step 4 — After generating the codebase docs

The generated docs feed the human files, never the reverse:

- Read the `[ASK USER]` questions the generation left. Resolve them with the user and record the
  confirmed answers in `CONTEXT.md` (Decisions / Open Questions, via `grill-with-docs`) or in
  `instructions.md` (Decisions, Gotchas, Scope boundaries). Do not leave answers inside the generated docs.
- Use the generated docs to propose candidate vocabulary, boundaries and gotchas for
  `instructions.md`, and write only what the user confirms.
- Never edit `instructions.md` or `CONTEXT.md` automatically from the generated docs.
- A repository whose graph predates the docs gets them on the next incremental `graphify extract .`;
  do not run a second extraction here.

## Step 5 — Report

Task Completion Feedback:

- files created, updated, or left untouched
- which sections remain empty and would benefit from calibration
- whether the codebase docs were generated or refreshed, and which `[ASK USER]` items are still open
- for live structure or architecture questions, point at codegraph / `graphify query` first; the generated docs are for onboarding
