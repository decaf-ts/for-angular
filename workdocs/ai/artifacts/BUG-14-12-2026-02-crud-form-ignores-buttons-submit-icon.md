---
author: claude/opus-5.5
date: 2026-12-14
---

# BUG-14-12-2026-02 - crud-form ignores buttons.submit.icon

## Context

Found on 2026-12-09 while a consumer application tried to render a screen with an icon-bearing submit button through `ngx-decaf-crud-form`. The screen could not reach visual parity and stayed a hand-written component.

## Symptom and evidence

`ICrudFormButtons.submit` declares `icon` and `iconSlot` (`src/lib/shared/interfaces.ts`, JSDoc "Optional icon displayed in the submit button"). The `ngx-decaf-crud-form` template never reads them.

The submit `ngx-decaf-button` renders only the label text, with `color="primary"` hard-coded (`src/lib/components/crud-form/crud-form.component.html`, submit button in the buttons grid). A grep for `icon` in the `DcfCrudFormComponent` class body (`src/lib/components/crud-form/crud-form.component.ts`) finds nothing.

Impact: a screen whose submit button needs an icon cannot use the crud-form without losing visual parity. It stays a hand-written component.

## How to reproduce

1. Declare `@uimodel('ngx-decaf-crud-form', { buttons: { submit: { text: 'Gerar PDF', icon: 'ti-file-text' } } })` on a model.
2. Render it.
3. Inspect the submit button: no `ngx-decaf-icon` is rendered.

## Suggested fix

- Render `buttons.submit.icon` in the submit button at `iconSlot` (`start` by default).
- Do the same for `buttons.clear.icon`.
- Add a spec that renders the icon.

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**
