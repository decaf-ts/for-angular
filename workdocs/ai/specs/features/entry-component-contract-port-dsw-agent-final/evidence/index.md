# Evidence index — entry-component-contract-port-dsw-agent-final

Policy: `workdocs/ai/specs/features/entry-component-contract-port-program/POLICY.md` (2026-12-16).
No screenshot is produced, stored or indexed; the evidence is the mechanical contract gate, the
deterministic specs and the gate commands recorded here.

Base commit: `89c017af` (branch `spec/wave6`; the orchestrator's assignment of rows 106/107/108/133
is uncommitted in the main checkout, and this delivery never edits the two shared files).

## Planning baselines (2026-12-17)

| Command | Result | Log |
| --- | --- | --- |
| `npm run test:fast -- --include='**/dsw-composer-shell.component.spec.ts' --include='**/dsw-session-header.component.spec.ts' --include='**/dsw-settings-drawer.component.spec.ts' --include='**/agent-chat.component.spec.ts' --include='**/dsw-composer-shell.stories.spec.ts' --include='**/dsw-session-header.stories.spec.ts' --include='**/dsw-settings-drawer.stories.spec.ts' --include='**/agent-chat.stories.spec.ts' --include='**/agent-chat-fake.stories.spec.ts'` | `Test Files 9 passed (9)` / `Tests 96 passed (96)` | `baseline-unit.log` |
| `npx tsc -p tsconfig.spec.json --noEmit` | exit 0 | `baseline-tsc-spec.log` |
| `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | exit 0 | `baseline-tsc-lib.log` |
| `rtk proxy npm run lint` | `All files pass linting.` | `baseline-lint.log` |
| `node workdocs/ai/specs/features/entry-component-contract-port-program/check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 0 pending, 78 done, 10 in spec, 37 excluded` | `baseline-roadmap.log` |
| `node workdocs/ai/specs/features/entry-component-contract-port-dsw-agent-final/check-dsw-agent-final-contract.mjs` | `check-dsw-agent-final-contract: rows 106,107,108,133 assigned to this spec` | `baseline-contract-state.log` |
| `node .../check-dsw-agent-final-contract.mjs --contract` | exit 1, 14 expected findings before implementation (3 missing READMEs, `agent-chat` literal, 4 theme JSDoc tags, 6 README section/command findings) | `baseline-contract.log` |
| `python3 <spec-lean>/scripts/validate_plan.py entry-component-contract-port-dsw-agent-final` | `0 error(s), 0 warning(s)` | `validate-plan.log` |
| `python3 <spec-lean>/scripts/validate_checks.py entry-component-contract-port-dsw-agent-final` (`--execute`) | `0 error(s), 0 warning(s)`; the `Build:` line ran green | `validate-checks.log` |

## Expected contract-gate findings before implementation

The `--contract` mode is red by design at the planning tree; the reviewed HEAD must show zero
findings. The baseline list is the implementation's obligation set:

1. `DcfDswComposerShellComponent` lacks `src/agent/components/dsw-composer-shell/README.md`.
2. `DcfDswSessionHeaderComponent` lacks `src/agent/components/dsw-session-header/README.md`.
3. `DcfDswSettingsDrawerComponent` lacks `src/agent/components/dsw-settings-drawer/README.md`.
4. `DcfAgentChatComponent` lacks the literal `implements IDecafComponent`.
5. `DcfAgentChatComponent` theme lacks `@module`, `@interface`, `@const`, `@memberOf module:`.
6. `DcfAgentChatComponent` README lacks What it is, Consumer API, Behavior contracts, Gotchas,
   Testing and the `npm run test:fast` command.

The three DSW specs also fail the theme-proof requirements once their READMEs exist (no
`./theme` import, no `dsw*Theme` reference, no `elementClass`/dark-palette proof); the baseline run
short-circuits each component after its missing README, which is why those findings do not appear
in the logged output.

## Notes

- The `--gx-*` aliases inside `dsw-composer-shell.component.scss` are the card's local remap for
  its descendants and stay untouched; the gate does not forbid them for the DSW shells.
- `--dsw-*`/`--ds-*` tokens are host-supplied (documented in `src/agent/README.md`); this
  repository defines none, so the READMEs must state the requirement.
