# TICKET-16-12-2026-05 — archived gen-ui fence-node gate points NEIGHBOUR_GATE at a moved spec folder

**Base commit:** f1fe6c2afdacef4edc2cf0eda6edfd8ee2c5044b

## Playbook: small-fix

Cause evident from the artifact and confirmed by one run; three files plus one filed artifact, no
one-way door, the gate command is itself the proof.

## Decision

**Chosen: option 2 of the ticket — resolve the sibling path against both roots, and record the rule
in `POLICY.md` "Archived gates".**

- *vs option 1 (point `NEIGHBOUR_GATE` straight at `.history/`)*: one line shorter, but it encodes
  today's location, so the next archival move breaks it again and every future gate copies the
  mistake.
- *vs option 3 (accept and document that archived gates need not run green)*: POLICY-clean but leaves
  a diagnostic that lies — it reports a file as missing while the file is on disk.

The resolver is the narrowest layer that owns the wrong behaviour (the path), keeps the historical
assertion untouched, and is the only edit `POLICY.md` now permits on an archived gate.

Scope extended beyond the artifact by one file: the same defect has a second, resolvable instance in
`check-harness-workspaces-page-contract.mjs` (`SCOPED_GATE`). Fixing only the path the ticket names
would leave a known-identical sibling broken. The third instance
(`check-harness-block-palette-contract.mjs`, `CANVAS_PROMPT`) is **not** resolvable — its target is a
git-ignored `IMPLEMENTER-PROMPT.md` that no checkout carries — and is filed as
`TICKET-16-12-2026-06`.

DECISION FLAGGED FOR REVIEW: edited two archived gates vs. POLICY.md's "Do not edit the archives" —
POLICY.md now carries the explicit exception and its limits, because the alternative leaves a gate
that asserts a location instead of the content it recorded.

DECISION FLAGGED FOR REVIEW: fixed the sibling `check-harness-workspaces-page-contract.mjs` beyond
the artifact's own file list vs. filing it as a ticket — same defect, two lines, provable with the
same command.

## Files to change

- `workdocs/ai/specs/.history/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs`
- `workdocs/ai/specs/.history/entry-component-contract-port-harness-workspaces-page/check-harness-workspaces-page-contract.mjs`
- `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md`
- `workdocs/ai/artifacts/TICKET-16-12-2026-06-archived-gates-dereference-a-sibling-prompt-that-is-gone.md`

## Resolution

Changed at the path-resolution layer, inside each gate. A shared helper module was rejected: two
archived one-off scripts do not justify a new file both must import.

`check-genui-fence-node-contract.mjs`
- `NEIGHBOUR_GATE` is now the result of `specArtifact(spec, file)`, which probes
  `workdocs/ai/specs/features/<spec>/<file>` then `workdocs/ai/specs/.history/<spec>/<file>` and
  returns `null` when neither holds it.
- The existence guard tests `!NEIGHBOUR_GATE` (a plain `exists(undefined)` would throw) and its
  message now names both roots.
- `@module` summary documents the resolution order.

`check-harness-workspaces-page-contract.mjs`
- Same `specArtifact` helper and the same guard change for `SCOPED_GATE`; `@module` summary updated.

`POLICY.md` — new section "Archived gates (2026-12-16)" states the rule, the two roots, the order and
the boundary: path resolution is the only edit an archived gate accepts; an artifact absent from both
roots is a ticket, not a resolution.

### Proof, before and after (verbatim)

Before (`f1fe6c2a`):

```text
$ node workdocs/ai/specs/.history/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs
ERROR roadmap row 119 status is 'done 7584bbed', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR inventory row 119 status is 'done 7584bbed', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR roadmap row 120 status is 'done 88713f28', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR inventory row 120 status is 'done 88713f28', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR relaxed neighbour gate workdocs/ai/specs/features/entry-component-contract-port-genui-action-provenance-block/check-genui-action-provenance-block-contract.mjs is missing

check-genui-fence-node-contract: 5 error(s)
exit=1
```

After:

```text
$ node workdocs/ai/specs/.history/entry-component-contract-port-genui-fence-node/check-genui-fence-node-contract.mjs
ERROR roadmap row 119 status is 'done 7584bbed', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR inventory row 119 status is 'done 7584bbed', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR roadmap row 120 status is 'done 88713f28', expected 'in spec entry-component-contract-port-genui-fence-node'
ERROR inventory row 120 status is 'done 88713f28', expected 'in spec entry-component-contract-port-genui-fence-node'

check-genui-fence-node-contract: 4 error(s)
exit=1
```

The false "missing" signal is gone and the relaxed-neighbour assertion is now actually evaluated
(the archived neighbour gate's `const outside = [102, …, 116]` no longer lists 119, so it passes).
The remaining four errors are the expected content drift of an archived gate whose roadmap rows have
closed to `done <sha>`; `exit=1` is therefore still the correct outcome and the ticket never claimed
otherwise.

Sibling gate, `--contract` mode:

```text
before: ERROR contract: workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs is missing
after:  (no scoped-gate error; only the two roadmap-drift errors remain)
```

### Gates

- Archived gate, default mode — run above.
- Archived gate, `--contract` mode — the same five-error shape, unchanged by this fix.
- No `src/**` file, package, or export changed: `npm run test:fast`, `typecheck` and `lint` do not
  reach `workdocs/`. Not run, and the reason is the scope.

### Documented symbols

- `specArtifact` (JSDoc block: description, params, return) in both archived gates.
- `@module` summaries of both archived gates updated to match the new behaviour.
- `POLICY.md` gained its "Archived gates" section.

## Tokens

- planner: not available
