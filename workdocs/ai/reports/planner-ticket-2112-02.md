# Planner report — TICKET-21-12-2026-02 (searchbar does not translate a bound placeholder)

Route: ticket (open artifact is source, not rewritten). Playbook: bug-fix. Reproduced 2/2 on Storybook (`For Angular/Searchbar` → `Default`, bound `component.searchbar.search` renders raw in `placeholder` and `aria-label`; unbound fallback `Search`; bound literal verbatim). Cause: `resolvedPlaceholder` returns the consumer-bound `placeholder()` verbatim (`searchbar.component.ts:383`) and only `translatedPlaceholder` goes through `translate()`; the template binds it straight to both attributes (`searchbar.component.html:13-16`). Decision: P1 — gate the bound branch on inherited `translatable()` and translate it with the already-imported ngx `TranslatePipe` (analog `alert.component.html:44-47`), leaving the unbound fallback untouched; update JSDoc/README/spec/story comment. Files: 5 (`searchbar.component.html`, `searchbar.component.ts`, `searchbar.component.spec.ts`, `README.md`, `searchbar.stories.ts`). Score: 4/10. Regression test: required. Commit shas: none (planner bug-fix route; no commits made).

Flow folder: `workdocs/ai/tasks/TICKET-21-12-2026-02-searchbar-placeholder-translation/` (REPORT.md, IMPLEMENTER-PROMPT.md, REVIEWER-PROMPT.md, evidence/ with REPRO.md, PROPOSALS.md, runs, before screenshot).

Flagged for owner:
- DECISION FLAGGED FOR REVIEW: Option 1 (translate bound catalog keys, keep literals, opt out with inherited `translatable=false`) vs Option 2 (keep verbatim, document consumer duty) — Option 1 changes a deliberate documented contract; chosen because the repository i18n rule covers placeholders and alert/empty-state/select already translate bound values with the same pipe + `translatable` gate.
- DECISION FLAGGED FOR REVIEW: P1 template `TranslatePipe` vs P2 async `resolvePlaceholder` — P2 awaits catalog load (no momentary raw-key flash), P1 matches the analog and adds no state; P1 chosen.

Open owner questions: confirm the two flagged decisions above. No blocking questions.

Tokens: not available (planner harness exposes no run token count).
Documented symbols: none (no code changed by planner).

STATUS: DONE
