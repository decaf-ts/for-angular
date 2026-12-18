# DcfLinkComponent (`ngx-decaf-link`)

Accessible link with three rendering modes.

- `text` (default): native `<a>` styled by `linkTheme` (underline, semantic color, size, focus ring).
- `none`: native `<a>` with only `linkTheme.base` (focus ring), the state cursor and `className`.
- `button`: delegates to `ngx-decaf-button` in its anchor branch, forwarding `color`, `href`,
  `target`, `rel` and `disabled`; `size` maps `small`/`large` as is and `medium`/`none` to `default`.

## Inputs

| Input | Type | Default | Notes |
| --- | --- | --- | --- |
| `color` | `primary \| success \| error \| warning \| info \| light \| dark` | `primary` | Badge palette keys. |
| `size` | `none \| small \| medium \| large` | `none` | `none` emits no size class. |
| `mode` | `none \| button \| text` | `text` | Rendering branch. |
| `href` | `string \| undefined` | `undefined` | Bound through `[href]` (Angular URL sanitization). |
| `target` | `string \| undefined` | `undefined` | `_blank` forces `noopener noreferrer` in `rel`. |
| `rel` | `string \| undefined` | `undefined` | Caller tokens merged without duplicates. |
| `disabled` | `boolean` | `false` | Drops `href`, sets `aria-disabled="true"` and `tabindex="-1"`, prevents clicks. |
| `className` | `string` | `''` | Extra classes. |
| `theme` | `Partial<ILinkTheme>` | `undefined` | Per-slot override, merged one level deep. |

## Theme override

```html
<ngx-decaf-link
  href="/docs"
  [theme]="{ base: 'font-semibold', mode: { text: 'no-underline' }, color: { primary: 'text-indigo-600' } }"
>
  Docs
</ngx-decaf-link>
```

## Contracts

- `target="_blank"` yields `noopener` and `noreferrer` plus caller tokens, no duplicates.
- Disabled: no `href`, `aria-disabled="true"`, `tabindex="-1"`, `cursor-not-allowed`, click default prevented.
- Enabled: `cursor-pointer`, no `aria-disabled`, focus ring classes from `linkTheme.base`.
- `theme` override touches only the given slot/key; nested `color`/`size` maps merge one level deep.

Contract spec: `src/lib/link/link.component.spec.ts` — run with
`npm run test:fast -- --include='lib/link/**/*.spec.ts'`.
