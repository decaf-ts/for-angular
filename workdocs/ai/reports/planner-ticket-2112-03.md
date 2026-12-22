Route: ticket (open TICKET-21-12-2026-03 as source). Playbook: small-fix. Decision: keep table/editable-table filter clear under widened exception (iv); compose model-builder disclosure toggle from ngx-decaf-button (round, clear, medium, ariaLabel, aria-expanded); allow card button under new exception (v). Files: 4 (model-builder.component.html, theme.ts, model-builder.component.spec.ts, decaf-angular-component/SKILL.md). Score: 2. Commit shas: f9770117 (test, red), 5fc6bf37 (fix), 412df4b3 (rule docs), a32c1a2 (spec header docs). New uncommitted finding: BUG-21-12-2026-10 (unnamed model-builder property action buttons).

Flow folder: `workdocs/ai/tasks/TICKET-21-12-2026-03-raw-buttons-not-excepted-by-library-cont/`.

Flagged for owner (ticket asked owner first because the rule lives in a skill file):
- DECISION FLAGGED FOR REVIEW: table/editable-table filter clear kept raw under widened (iv) vs converted to ngx-decaf-button.
- DECISION FLAGGED FOR REVIEW: model-builder toggle converted to round ngx-decaf-button (36px/44px; internal propertyToggle slot removed) vs a disclosure exception.
- DECISION FLAGGED FOR REVIEW: card button covered by new exception (v) vs composing ngx-decaf-button.

Gates: model-builder spec 33 passed before; 34 passed after; combined 3 specs 38 passed; lint clean; tsc lib/spec 0 errors. Dev server 8110 up (owner-run). Visual: AFTER shot only in evidence; BEFORE not captured.

Tokens: not available.
Documented symbols: propertyToggle removed from IModelBuilderTheme/modelBuilderTheme (internal theme contract, not barrel-exported); spec header updated C20-C22; SKILL.md rule row updated (no code doc comments added).

STATUS: DONE
