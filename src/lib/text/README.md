# DcfTextComponent (`ngx-decaf-text`)

Standalone inline text primitive. Renders a single `<span>` with semantic color, optional size
and case transform classes; projected content (or the `content` input) is its body.

## Inputs

| Input | Type | Default | Notes |
| --- | --- | --- | --- |
| `color` | `primary \| success \| error \| warning \| info \| light \| dark` | `primary` | Text color from the badge palette keys. |
| `size` | `none \| small \| medium \| large` | `none` | `none` emits no size class (inherits surrounding size). |
| `transform` | `none \| lowercase \| uppercase` | `none` | Case transformation. |
| `content` | `string \| undefined` | `undefined` | When non-empty, shown instead of projected content. |
| `className` | `string` | `''` | Extra classes appended to the root. |
| `uid` | `string` | `''` | Applied as `id` when set. |
| `theme` | `Partial<ITextTheme>` | `undefined` | Per-slot class override, merged one level deep. |
| `locale`, `refreshing`, `enableDarkMode` | `model`/input | locale `''`, refreshing `false`, dark `true` | Shared `IDecafComponent` contract inputs. |

`color`, `size` and `transform` classes come from `textTheme` (`src/lib/text/theme.ts`).

## Theme override

```html
<ngx-decaf-text
  size="large"
  [theme]="{ base: 'block font-semibold', color: { primary: 'text-indigo-600 dark:text-indigo-300' } }"
>
  Custom heading
</ngx-decaf-text>
```

## Contracts

- Defaults: `textTheme.base`, `textTheme.color.primary`, no size class, no transform class.
- Every `TextColor`, `TextSize` and `TextTransform` key renders its `textTheme` entry.
- A `theme` override replaces only the keys given; nested `color` maps merge one level deep.
- Dark palette reaction: `NgxMediaService` toggles `dcf-palette-dark` on the host when `enableDarkMode`.

Contract spec: `src/lib/text/text.component.spec.ts` — run with
`npm run test:fast -- --include='lib/text/**/*.spec.ts'`.
