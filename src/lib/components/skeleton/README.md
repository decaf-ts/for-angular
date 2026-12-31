# DcfSkeletonComponent (`ngx-decaf-skeleton`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

First-party loading-placeholder primitive: pulsing Tailwind shapes (`text`, `rect`, `circle`)
with the shared accessibility contract (`role="status"` wrapper with `aria-busy` and an
`sr-only` loading announcement). No Ionic dependency. Implements `IDecafComponent` (no
`DcfBaseDirective` chain). Registered via `@Dynamic()`.

## Consumer API

```html
<ngx-decaf-skeleton
  [shape]="'text'"            <!-- 'text' (default) | 'rect' | 'circle'; unknown falls back to text -->
  [lines]="3"                 <!-- number of text lines (text shape only); default 1, minimum 1 -->
  [width]="120"               <!-- CSS length ('60%') or pixel number; unset = shape default -->
  [height]="'3rem'"           <!-- CSS length or pixel number; unset = shape default -->
  [animated]="true"           <!-- toggles the pulse animation; default true -->
  [label]="'Fetching...'"     <!-- sr-only text; default: component.skeleton.loading catalog -->
  [className]="'w-64'"        <!-- extra classes on the status wrapper -->
  [theme]="theme"             <!-- Partial<ISkeletonTheme> override -->
  [enableDarkMode]="true"
/>
```

### Behavior contracts

- **Shapes**: `text` renders one bar per `lines` entry (fractional/zero/negative counts clamp to
  at least one integer line); `rect` and `circle` always render a single shape and ignore `lines`.
  Default boxes come from `theme.ts`: text height `calc(var(--dcf-control-height)*7/18)`, rect
  height `var(--dcf-control-height)` and circle `2 × var(--dcf-control-height)` square.
- **Dimensions**: a numeric `width`/`height` becomes a pixel length, a non-empty string passes
  through as a CSS length; blank or `NaN` values leave the shape's default class untouched.
- **Animation**: the pulse is `animate-pulse` (`motion-reduce:animate-none`), pure Tailwind;
  `animated = false` drops both animation classes.
- **A11y**: wrapper is `role="status"`, `aria-live="polite"`, `aria-busy="true"` with a visually
  hidden announcement — the `label` input verbatim, else the translated
  `component.skeleton.loading` catalog value. Every visual bar is `aria-hidden="true"`.
- **Dark mode**: the pulse surface uses `bg-gray-200 dark:bg-gray-700`; the constructor effect
  syncs the dark palette class on the host via `NgxMediaService`, gated by `enableDarkMode`.
- `className` is appended after the wrapper theme slot (`elementClass`).

## Gotchas (do not regress)

- **Unknown `shape` values must fall back to `text`** (`resolvedShape` checks the theme shape map)
  — do not pass unknown names through to the template.
- **`lines` applies only to `text`**: `rect` and `circle` must stay single-shape even when `lines`
  is set.
- **No Ionic elements inside**: the skeleton must stay free of `ion-skeleton-text`/Ionic classes so
  it works outside an Ionic app.

## Spec

`src/lib/components/skeleton/skeleton.component.spec.ts` — run with
`npm run test:fast -- --include='lib/components/skeleton/skeleton.component.spec.ts'`.
