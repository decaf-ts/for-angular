---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# TICKET-22-12-2026-04: File input shows one box at a time

## Found while

Owner decision on 2026-12-22, from a screenshot of a logo field. Planned at base `ccd2fb9f`.

## Expected

| State | What shows |
| --- | --- |
| No file | Only the input box ("Choose File", "No file chosen") |
| File chosen | Only the preview box: thumbnail or icon, file name, Remove button aligned to the right |
| File removed | The input box comes back and the preview box goes away |

## What is missing

`ngx-decaf-file-input` has no preview box and no remove action. After a choice it shows the native input with the file name.

The two stacked boxes in the screenshot do not come from the library. They come from the harness application, in
`src/ui/harness/settings/harness-branding-asset-row/harness-branding-asset-row.component.html:6-36`: it renders the library
input and, below it, its own preview of the logo stored on the server. This ticket alone does not fix that screen. The harness
change is described in the task `REPORT.md`, section "Harness companion".

## Prerequisite defect in the same component

When the field belongs to a `FormGroup`, the template binds `formControlName` to the native file input. Angular then writes the
base64 value into it and the browser throws `InvalidStateError`. Seen live on `/features/form-elements`:

- `changeEvent` never fires after a choice.
- A value set by code (a preset or an update form) throws too.
- A rejected file leaves `C:\fakepath\big.png` in the control, although the README says that the control keeps its value.

The preview box depends on the control value, so this must be fixed first.

## Starting point

`src/lib/components/form-elements/file-input/`. Plan, decisions and test net:
`workdocs/ai/tasks/TICKET-22-12-2026-04-file-input-shows-one-box-at-a-time/REPORT.md`.

## Closing

**"The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a
team-mode session the orchestrator's closing commit does it, after the reviewer approves."**
