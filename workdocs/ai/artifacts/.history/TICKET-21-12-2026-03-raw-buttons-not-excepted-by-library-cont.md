---
author: claude/haiku-5.5
session: unknown (subagent; caller did not pass a session id)
date: 2026-12-21
---

# TICKET-21-12-2026-03 - raw buttons not covered by the library controls rule

## Context

Filed 2026-12-21 on branch `DECAF-26_control-size-tokens`. Found while checking library components against the rule "Library controls, never raw controls" in `workdocs/ai/skills/decaf-angular-component/SKILL.md:45`. Task: file tickets only.

## What is missing

The rule allows a raw native only in four cases: (i) the component is the primitive, (ii) a role the library control does not forward, (iii) no form element renders that native, (iv) an inline affordance inside a control (clear, chevron, reveal, remove). Three raw buttons do not clearly fit any exception, so they are non-conforming or the rule needs an update.

## What stands in its place

1. `src/lib/components/table/table.component.html:24-31`: clear-filter raw `<button>` next to the filter select. Fits (iv) "clear" if it is an inline affordance inside the filter control. Likely conforming.
2. `src/lib/components/editable-table/editable-table.component.html:24-31`: same clear-filter button. Same decision as item 1.
3. `src/lib/components/builders/model/model-builder.component.html:228-232`: property disclosure toggle (`toggleExpanded(i)`, `aria-label`) in the property header. Not clear, since "disclosure" is not in the four exceptions. Candidate for `ngx-decaf-button`.
4. `src/lib/components/card/card.component.html:67-76`: whole-card `<button>` for `button()` cards. The card itself is the action. Not covered by any exception. It may need a `button`-based composition or a new exception for a card that is a button.

## Blocked by its absence

A decision is needed before the other agents migrate these. Converting item 3 and item 4 changes markup and styling. Item 1 and 2 may only need a rule note.

## Decision needed

For each item: convert to `ngx-decaf-button` (icon-only, `shape="round"`, `[ariaLabel]`), or add a named exception to the rule. Ask the owner first, because the rule text is a skill file.

Starting point: the four files above; `workdocs/ai/skills/decaf-angular-component/SKILL.md:45` for the rule.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
