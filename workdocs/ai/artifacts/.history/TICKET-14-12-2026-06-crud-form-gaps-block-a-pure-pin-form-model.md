---
author: claude/opus-5.5
date: 2026-12-14
---

# TICKET-14-12-2026-06 - crud-form and crud-field gaps block a pure PIN form model

## Context

Found 2026-12-09 while a consumer application tried to convert a numeric secret (PIN) screen to a lazy route model with a crud-form model and `NgxEventHandler`. Related: TICKET-14-12-2026-05 (no handler-controlled submit `disabled`), plus three gaps noted alongside it (crud-field does not forward `inputmode`/`autocomplete`; `type: 'password'` always applies the password pattern).

## What is missing

- crud-field does not forward `inputmode`, `autocomplete`, `pattern` or `showToggle` to `ngx-decaf-password-field` (`src/lib/components/crud-field/crud-field.component.html`, password branch). The password field defaults to `showToggle = true` and `autocomplete = 'current-password'` (`DcfPasswordFieldComponent`, `src/lib/components/form-elements/password-field/password-field.component.ts`). A PIN field therefore shows a show-password button, offers saved passwords and has no numeric keypad.
- Field visibility cannot be changed after render through decorators: `@visibleIf` is resolved once, when the definition is built (`resolveDefinitionVisibility`, `src/lib/shared/helpers.ts`). The crud-field `hidden` model is not what hides it; `isHidden` reads the `visibility` input (`src/lib/components/crud-field/crud-field.component.ts`).
- `ngx-decaf-crud-form` applies no `className` from `@uichild` props to its host or form (`src/lib/components/crud-form/crud-form.component.ts`; the host and `<form>` carry no caller class at runtime).
- The submit button has no `disabled` input reachable from a handler (template, `src/lib/components/crud-form/crud-form.component.html`; already noted in TICKET-14-12-2026-05). Its default fill adds a 1px `shadow-theme-xs`.
- The field error message is always prefixed with `* ` (`getErrors` in `DcfFormFieldDirective`, `src/lib/directives/form-field/form-field.directive.ts`), and a custom control error value without a space is looked up under `errors.` (`getErrorMessage`, same file).

## What is blocked

A crud-form model that reproduces a hand-written numeric secret field (PIN) without DOM writes and page-scoped CSS. Consumer applications currently patch the DOM directly (input attributes, submit disabled state, field visibility via `ComponentRef.setInput`) and override the styles in their own theme to stand in for these gaps.

## Suggested starting point

- Forward `inputmode`, `autocomplete`, `pattern` and a `showToggle` prop from crud-field to the password field.
- Let a handler toggle a field's visibility (for example make `visibility` a `model()`, or honour the `hidden` model in `isHidden`).
- Apply `className` on the crud-form host.
- Add a handler-controlled submit `disabled` (see TICKET-14-12-2026-05).
- Make the `* ` error prefix optional.

## Owner decisions (2026-12-14)

- **Point 1 (password attributes for a PIN):** moved to TICKET-14-12-2026-13 (a new `ngx-decaf-pin` component). Not in this ticket.
- **Point 2 (a handler toggling a field's visibility):** moved to TICKET-14-12-2026-11 (crud-field `visibility` becomes a `model()`; ui-decorators `showWhen`/`hiddenWhen`). Not in this ticket.
- **Point 4 (handler-controlled submit `disabled`):** moved to the combined task TICKET-14-12-2026-05 + TICKET-14-12-2026-10. Not in this ticket.
- **Point 3 (`className`):** `ngx-decaf-crud-form` applies its OWN inherited `className` input on its OWN root element, following the list example (TICKET-14-12-2026-03, D5-R). That example is an always-rendered root carrying a base theme class (for the list, `dcf-list-component`) plus `className()`, built by an `elementClass` getter and a theme.ts slot with its contract spec. Nothing is forwarded to child fields.
- **Point 5a (error prefix):** add an input (e.g. `errorPrefix`) whose default is the current `'* '`. A consumer sets it to an empty string to remove the prefix. The current output stays unchanged by default.
- **Point 5b (custom control error value without a space looked up under `errors.`):** still open. The planner compares it with upstream behaviour (the rule "Not done here is not a gap by itself") before changing anything.
- **Remaining scope of this ticket:** points 3, 5a and 5b only.

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**
