# DcfFieldErrorComponent (`ngx-decaf-field-error`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Standalone validation-error presentation element: renders the error string below a form
control, nothing when empty. Pure display — no form logic, no translation (the parent
field passes an already formatted/translated message, typically from
`DcfFormFieldDirective.getErrors()`). Implements `IDecafComponent`; registered for
dynamic rendering via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-field-error
  [error]="errorMessage"   <!-- non-empty renders the wrapper + text -->
  [className]="extra"      <!-- appended to the wrapper classes -->
/>
```

- Selector: `ngx-decaf-field-error` — the file/class names (`error.component.*`,
  `DcfFieldErrorComponent`) differ from the selector; import from
  `../form-elements/error-message/error.component`.
- The wrapper always carries the `dcf-error-message` class next to the theme slot
  classes, so consumers/tests can target it independently of the theme.

### Behavior contracts

- Render gate is exactly `@if (error())` — empty string, `undefined` and `null` all
  render nothing.
- Text is interpolated (safe); no innerHTML binding.
- The host element is `display: block` with `max-width: 100%` / `min-width: 0`
  (do not regress to the custom-element `inline` default): the message container
  never exceeds the parent's width, flex/grid parents included, and the text slot
  breaks long words (`break-words`).
- Do not reintroduce the old global rule `ngx-decaf-field-error { position:
  absolute }` (`src/assets/main.scss`, removed 2026-10-09): it pulled the host
  out of flow, so the message overlapped content and ignored the parent's
  width. The semibold weight it carried moved into the theme `text` slot
  (`font-semibold`).

## Testing

Spec: `error.component.spec.ts` — text rendering, className application, and the
`errorMessageTheme` contract (wrapper + text slots). Run:

```bash
npm test -- --include="**/error.component.spec.ts"
```

Stories: `src/lib/components/form-elements/error-message/error-message.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-field-error [theme]="{ wrapper: 'custom-class' }">…</ngx-decaf-field-error>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
