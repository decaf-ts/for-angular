---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# BUG-22-12-2026-10: File type validation rejects every crud-field file

## Found while

Planning TICKET-22-12-2026-04 at base `ccd2fb9f`, on the live page `/features/form-elements`.

## Symptom

A `ngx-decaf-crud-field` with `type: 'file'` becomes INVALID as soon as it has a value. It shows "This value has an invalid
type." and the form cannot be submitted. Single and multiple files are both affected.

## Evidence

- Single (`FormElementsWrappedForm.file`): after choosing a valid PNG the control is `INVALID` with `{"type":true}`.
- Multiple (`files`, through `ngx-decaf-file-upload`): the control holds a JSON string of data URLs and is `INVALID` with
  `{"type":true}`.
- The same field without the crud-field wrapper (`FormElementsUnwrappedForm.file`) stays `VALID`.

## Reproduce

1. Open `http://localhost:8110/features/form-elements`.
2. Choose a small PNG in the first "File input".
3. The type error shows.

## Where to look

`src/lib/shared/ValidatorFactory.ts`. Likely cause, not confirmed: `getFieldType` maps `checkbox` to `string` because the literal
type can never match, but has no such case for `file`, so the type validator compares a string with `file`. Check the
`valueType: 'files'` case (`FileList`) too.

## Closing

**"The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a
team-mode session the orchestrator's closing commit does it, after the reviewer approves."**
