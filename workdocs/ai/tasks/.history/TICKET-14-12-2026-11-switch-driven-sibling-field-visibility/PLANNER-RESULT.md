route=ticket playbook=feature outcome=planned (ticket still applies; cause confirmed; P1 chosen from delegated proposals; prompts + evidence written) files=9 score=5

## Questions for the owner (one topic each)

1. Typed value when a field hides (the ticket's open point): keep it — `disable()` preserves and
   re-enabling restores (implemented, the Angular default, reversible on toggle cycles) — or
   clear it on hide? The recipe documents "kept" until you rule.

## DECISION FLAGGED FOR REVIEW

1. `DECISION FLAGGED FOR REVIEW: dual-key resolution (raw 'changeEvent' + ComponentEventNames.Change) vs a single published key — dual keeps both natural spellings working at one line of lookup cost; single key would be a cleaner published convention but breaks one of the two natural spellings`
2. `DECISION FLAGGED FOR REVIEW: typed value KEPT when the field hides (disable preserves it; re-enable restores) vs cleared on hide — keeping is the Angular default, reversible on toggle cycles, and leaves reset as the explicit clearing action; clearing loses user input on an accidental toggle. Owner question filed; recipe documents "kept" until the owner rules.`
3. `DECISION FLAGGED FOR REVIEW: P1 (node-scoped change dispatch, handleClick precedent; zero crud-field production lines) chosen over P2 (root-keyed wildcard dispatch — wrong granularity, silently consumes previously-bubbled events, still needs a root session accessor) and P3 (uniform node-output dispatch + session-owned lookup — right long-term shape, largest diff in owner-decision-covered engine code while crud-field is concurrently edited; revisit when a fourth node-scoped need lands) — evidence/PROPOSALS.md has all three in full.`

## Tokens

- Planner: not available (no harness token exposure in this run).
- Fix-proposals subagent: 98312 tokens, 45 tool uses (harness-reported).

STATUS: DONE
