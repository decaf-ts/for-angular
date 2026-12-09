---
author: claude/sonnet-5.5
session: 01RD8YPrAyeQYnDQRHMj9mTu
date: 2026-12-07
resolved_by: "codex/gpt-6"
resolved_at: "2026-12-07"
resolution: "fixed"
resolution_note: "Submit keys now translate under component.crud_form; missing keys fall back to raw labels and action remains literal. Verification passed: app/spec tsc; ng test app (362 files, 5334 passed, 1 skipped, 1 todo); build:lib. Preserve login-handler translation and legacy full-key clear labels for consumer compatibility; review against upstream parity."
---

# BUG-07-12-2026-01 - crud-form submit label is not translated and is force-uppercased

## Context

Found on 2026-12-07 while comparing the local `crud-form` with the upstream `for-angular` library
(read-only reference: `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`), after a consumer
app could not localize its form submit buttons. Not linked to a spec.

## Symptom and evidence

The submit button label is never translated and is always uppercased.

- Local `submitText()` at `src/lib/components/crud-form/crud-form.component.ts:161-180` returns, in order:
  `action().toUpperCase()` when an action exists; `'LOGIN'` when a `login` handler exists;
  `buttons.submit.text.toUpperCase()`; the operation uppercased (non-CREATE); else `'SUBMIT'`.
- The template prints it raw: `src/lib/components/crud-form/crud-form.component.html:60`
  (`{{ submitText() }}`). No `translate` pipe anywhere on the submit label.
- Upstream `src/lib/components/crud-form/crud-form.component.html:68-70` renders
  `{{ action ? action : (locale + '.' + buttons.submit.text | translate) }}`. Its `ngOnInit`
  (`crud-form.component.ts:53-57`) merges `DefaultFormButtonsOptions`
  (`src/lib/engine/constants.ts:312`, submit text `'Submit'`, clear `'Clear'`) with
  `{ submit: { text: this.operation.toLowerCase() } }` and the caller's `buttons`. Upstream therefore
  treats `buttons.submit.text` as an i18n key under the component `locale` and never uppercases.

Impact seen in a consumer app: submit labels cannot be translated. The consumer had to hardcode
`buttons.submit.text: 'Entrar'` plus an `action`, and add CSS to undo the uppercase, which turned
"Gerar PDF" into "Gerar pdf".

Reproduce: render `ngx-decaf-crud-form` with a locale that has a translation for the submit key
(for example `<locale>.create`) and observe the button shows `CREATE`/`SUBMIT`, not the translation.

## Owner decision (2026-12-07)

Follow the upstream pattern: translate the button text when a locale key exists for it.

## Suggested fix

1. Render the submit label through `translate` using the `locale + '.' + text` key, falling back to the
   raw text when the key has no translation. Remove `toUpperCase()` from `submitText()`.
2. Keep `action` precedence as upstream (an explicit `action` wins, shown as given).
3. Review whether the local `'LOGIN'` special case (`crud-form.component.ts:169-172`) should stay;
   upstream has no such branch.
4. Add a contract spec (theme/i18n) that proves the submit label: translated key, fallback to raw text,
   `action` precedence, no forced uppercase.
5. Check the same pattern for the clear/cancel label. Local `clearButtonLabel()`
   (`crud-form.component.ts` near line 196) already goes through `translate`
   (`crud-form.component.html:49` and `:106`) with default key `common.back`, but takes `buttons.clear.text`
   as a full key, not under `locale`, and the default differs from upstream (`'Clear'` via
   `DefaultFormButtonsOptions`). Decide and align it, and list any other crud-form label that diverges
   from upstream the same way (helper text at html lines 36 and 95 is already translated).
6. Update `src/lib/components/crud-form/README.md` in the same change (public behavior changes).

Start looking at: `src/lib/components/crud-form/crud-form.component.ts`,
`src/lib/components/crud-form/crud-form.component.html`,
`src/lib/components/crud-form/crud-form.component.spec.ts`.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
