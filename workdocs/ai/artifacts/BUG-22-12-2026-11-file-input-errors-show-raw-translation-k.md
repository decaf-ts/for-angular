---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# BUG-22-12-2026-11: File input errors show raw translation keys

## Found while

Planning TICKET-22-12-2026-04 at base `ccd2fb9f`, on the live page `/features/form-elements`.

## Symptom

A file above the size limit shows `* errors.max_size` instead of a message.

## Evidence

- Live text of the second "File input" after choosing a PNG just above 1 MB: `* errors.max_size`.
- `src/lib/i18n/data/en.json` and `pt.json` have no `errors.max_size` and no `errors.not_allowed`. The two messages exist only
  under `component.file_upload.errors`. A rejected type builds `errors.not_allowed` through the same code (from the code, not
  seen live).

## Where to look

- `DcfFormFieldDirective.getErrorMessage` (`src/lib/directives/form-field/form-field.directive.ts:678`) builds
  `errors.<key>` and passes the value of the member with the same name as argument. The component has no `max_size` member, so a
  `{0}` placeholder would stay empty: the limit in MB must be passed.
- `DcfFileInputComponent.handleChange` sets the two errors.

## Closing

**"The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a
team-mode session the orchestrator's closing commit does it, after the reviewer approves."**
