route=ticket playbook=feature outcome=planned files=4 score=4

Questions for the owner: none — the owner decisions of 2026-12-14 cover every fork; point 5b
was resolved by the upstream comparison (upstream `master` behaves identically → no change, per
the owner's own rule "Not done here is not a gap by itself").

DECISION FLAGGED FOR REVIEW: none — point 3's shape is the owner-mandated D5-R analog, point
5a's location (form-field directive, not crud-field) follows strictly from who renders the
error (`getErrors` is declared on the directive and crud-field renders through its own
inherited method; evidence/INVESTIGATION.md).

Ordering note for the orchestrator: slice 1 edits `crud-form.component.html`, which the
TICKET-14-12-2026-05+10 implementer is editing now — dispatch this task's implementer only
after that branch merges into the session branch.

Tokens: not available

STATUS: DONE
