# REPORT - TICKET-22-12-2026-05-file-input-read-view-prints-the-base64-v

**Base commit:** aba5be8f

**Route:** ticket. Changed behaviour in one library component, 3 production files at most.

**Order:** after TICKET-22-12-2026-04 (it builds the row this task reuses) and BUG-22-12-2026-11 (same component). **It also waits for the owner's answer to the flagged decision below.**

## Playbook: feature

No source file was changed. `evidence/` and both prompts are local (git-ignored); what matters is repeated here.

## Current state

`file-input.component.html:31` prints `value() || '-'` for READ, DELETE and `readonly`. Measured on `/features/form-elements`, with the same result in light and dark:

| Value | Shown today |
| --- | --- |
| Image data URL (a very small PNG) | The whole base64 text. One line of 2017px in a field of 531px (1280) or 310px (390), so it is cut or leaves the field |
| PDF data URL | The base64 text |
| Path | The path |
| Empty | `-` |

The label also has a `for` that points to no element, because the read view has no input.

`file-upload`, the multiple version, already shows a list of files in its read view, not the stored text.

## Proposals

The planner runs as a subagent and wrote them itself.

- **P1, minimal and local:** replace a data URL by the text "Selected file". No base64, but the user cannot see the image.
- **P2, at the boundary:** the read view shows the row TICKET-04 built, without Remove. **Chosen.**
- **P3, structural:** the same row plus a link to open or download the file. New behaviour: text, accessibility and safety of opening stored content. It can come later on top of P2.

## Decision

**P2.** Data shape: the value alone decides, with the state source of TICKET-04 (the control, or `value()` without one).

| Value | Read view |
| --- | --- |
| Data URL of an image | Row with thumbnail and name |
| Other data URL | Row with icon and name |
| `FileList` (`valueType: 'files'`) | Row with icon and the file name |
| Any other text | Plain text, as today |
| Empty | `-`, as today |

- A stored data URL has no file name, so the name is the translated "Selected file" of TICKET-04.
- `selectionPreview` and `multiple` belong to editing and do not change the read view.
- The row exists once in the template. The label follows the pattern TICKET-04 uses for its row, which also removes the `for` that points to nothing.

**DECISION FLAGGED FOR REVIEW (owner, before the implementation): what the read view shows for a stored file.**

1. **Row with thumbnail or icon, no Remove (P2). Recommended:** same look as the editable field, no new input or text.
2. Only the text "Selected file" (P1): smaller, but the image stays hidden.
3. Row plus open or download (P3): the most useful for documents, and a larger task.

With 1 or 2, a stored document that is not an image can be recognised but not opened, as today.

## Throughput

- Blocking first steps: TICKET-04 and BUG-11 land; the owner answers.
- Independent workstreams: n/a, one component.
- Shared mutable state: the live server on 8110, used by other sessions.
- Smallest safe decomposition: one implementer, two slices.

## Live scenario

On `/features/form-elements`, second "File input", set by the probe to READ, DELETE and `readonly` with an image data URL: the user sees one row with the thumbnail and "Selected file", no Remove, no `data:` text, and nothing wider than the field, at 1280 and 390, light and dark. With a path the path shows; with no value `-` shows.

## Baseline

At `ac62bfe0` plus uncommitted work of other sessions: crud-field, file-upload and form-field specs passed, inside a run of 7 files and 327 tests. Lint: exit 0. tsc lib and spec: exit 0 at `4368f75a` plus uncommitted work of other sessions. The implementer takes the net once after TICKET-04 and BUG-11 land.

## Complexity
- Score: 4
- Justification: one component and a row that already exists; the shared template and the accessible name are the only risk.

## Regression test

`required`: changed behaviour in a shared component. New cases in `file-input.component.spec.ts` for each value of the table in READ, DELETE and `readonly`, and one in `crud-field.component.spec.ts`.

## Implementer

Owner accepted option 1 (P2) of the flagged decision. Start gate met at head `e566564d`.

### What changed and why
- `file-input.component.html`: the file row (thumbnail or icon, name) is one `ng-template #fileRow` used by the chosen state and the read view; Remove renders only outside the read view. The read branch shows the row when the value is a data URL or a file object, else the text, else `-`. The read-view label has no `for`; the row has no `aria-describedby` there.
- `file-input.component.ts`: `readView` and `readFile` computeds; `current` is now protected so the read text follows the control when one is bound.
- Specs, README, doc comments and a "Read view" story.

### Data shape
Value alone decides: data URL (image gives thumbnail, other gives icon) or file object gives the row with the translated "Selected file" (or the file name); other text stays text; empty shows `-`.

### Commits
- `6d5659b3` test: failing specs (7 in file-input, 1 in crud-field)
- `7bf2285e` fix: shared row in the read view
- `d6866ca3` docs: README, doc comments, story
- the REPORT.md commit follows (`Status: in review`)

### Gates
- Net (8 files): before 348 passed; after 357 passed (+9: 8 new, 1 replaced).
- `npm run test:app`: 68 files, 398 passed. Both tsc projects clean. `rtk proxy npm run lint`: pass. `npm run check:lib-css`: pass (no CSS regenerated).
- Live `after-read.cjs` at 1280 and 390, light and dark: `img: 1` for read, delete and readonly; no `data:` text; `scrollW == clientW`; `read-path` and `read-empty` as before; no `for` anywhere. `after-read-*.png` saved under `workdocs/ai/reports/TICKET-22-12-2026-05-shots/` (git-ignored); the desktop-dark image was viewed: row with thumbnail and "Selected file", no Remove.

### Deviations and flagged items
None. `crud-field/README.md` does not describe the file read view, so it is unchanged. The new thumbnail in the read view reuses `previewThumb`; no new slot, input or text.

### Not verified
The other three AFTER images were not viewed; the numeric probe covers them.

## Tokens
not available
