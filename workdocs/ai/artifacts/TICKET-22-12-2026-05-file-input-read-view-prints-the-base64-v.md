---
author: claude-code/claude-opus-5-6
session: b9012a37-dc91-48aa-8b38-800dd75f3101
date: 2026-12-22
---

# TICKET-22-12-2026-05: File input read view prints the base64 value

## Found while

Planning TICKET-22-12-2026-04 at base `ccd2fb9f`, on the live page `/features/form-elements`.

## What is missing

In READ, DELETE and `readonly`, `ngx-decaf-file-input` renders `value() || '-'`
(`src/lib/components/form-elements/file-input/file-input.component.html:31`). With the default `valueType` the value is a data URL,
so the user sees the whole base64 text. Seen live in READ and DELETE: 363 characters for a very small value. The README
documents this output, so it is current behaviour and not a regression.

## Starting point

After TICKET-22-12-2026-04 the component has a preview box. The read view can reuse it without the Remove button. Keep the plain
text for values that are not data URLs, and the `-` for an empty value. Owner decision needed.

## Closing

**"The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a
team-mode session the orchestrator's closing commit does it, after the reviewer approves."**
