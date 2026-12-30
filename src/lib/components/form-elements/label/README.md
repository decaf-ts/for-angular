# DcfLabelComponent (`ngx-decaf-label`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Standalone form-field label: accessible `<label>` with `for` linking, translated text
or projected content, and a required-field asterisk. Pure presentation; implements
`IDecafComponent`; registered for dynamic rendering via `@Dynamic()`. Every form
element in the library renders its visible label through this component.

## Consumer API

```html
<ngx-decaf-label
  [for]="'username'"       <!-- id of the linked control; omitted when empty -->
  [label]="'form.username'"  <!-- translated (translate pipe) -->
  [text]="'Fallback'"      <!-- used only when label is empty -->
  [required]="true"        <!-- renders the red asterisk mark -->
  [className]="extra"
>Projected content</ngx-decaf-label>
```

- Display text resolution: `label() || text()` (`displayLabel` computed); rendered
  through the `translate` pipe as text, so markup in label values appears literally.
- Class string: fixed `mb-1.5 flex items-center text-sm font-medium text-gray-700
dark:text-gray-400` + `className` (getter, not a computed — the `[class]` binding
  does not unwrap signals on its own).

### Behavior contracts

- `for` attribute is only set when non-empty (`[attr.for]="for() || null"`).
- Projected content renders after the text span and before the asterisk.
- The asterisk is `aria-hidden` — the semantic required state lives on the control.

## Testing

Spec: `label.component.spec.ts` — text rendering, `text` fallback, `for` set/omitted,
required asterisk on/off, className application, content projection, theme contract.
Run:

```bash
npm test -- --include="**/label.component.spec.ts"
```

Stories: `src/lib/components/form-elements/label/label.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-label [theme]="{ requiredMark: 'custom-class' }">…</ngx-decaf-label>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
