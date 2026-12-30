# DcfNotFoundComponent (`ngx-decaf-not-found`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Standalone 404 page: full-screen error state with the 404 artwork inlined as SVG (painted
with the design's `text-error-500`, no external asset), translatable copy, and a back-home
button. Ported from the `@saaskit/utils` frontend sample. Plain standalone component — no
base directive, no `@Dynamic()` registration. Render it on a `**` wildcard route.

## Consumer API

```html
<ngx-decaf-not-found
  [appName]="'SaasKit'"               <!-- footer line; footer hidden when empty -->
  [homeRoute]="'/dashboard'"          <!-- back-button target, default '/' -->
/>
```

Typical wiring:

```ts
{ path: '**', loadComponent: () => import('@decaf-ts/for-angular').then((m) => m.DcfNotFoundComponent) }
```

### Behavior contracts

- **Copy is translatable**: heading `notFound.title`, message `notFound.message`, button
  `notFound.back`, piped through `translate`.
- **Back button** (`goHome`) navigates via `Router.navigateByUrl(homeRoute())` — no
  history back, no external outputs.
- **Footer** renders only when `appName` is set: `© <currentYear> - <appName>`, captured at
  construction time (`currentYear` is a plain field, not reactive).
- **Artwork** carries `role="img"` + `aria-label="404"`.

## Gotchas (do not regress)

- **The artwork is inlined on purpose** — do not extract it to an asset file; the module
  comment pins "no external asset dependency".
- **`currentYear` is computed once per instance** — a long-lived instance spanning New Year
  keeps the old year; acceptable for a 404 page, but don't treat it as reactive.

## Testing

Spec: `not-found.component.spec.ts` — creation, translated heading/artwork/message/button
rendering, home-route navigation on click, footer hidden without `appName` and rendered
with app name + current year. Run:

```bash
npm test -- --include="**/not-found.component.spec.ts"
```

Story: `src/lib/components/utils/not-found/not-found.stories.ts`.

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-not-found [theme]="{ base: 'custom-class' }">…</ngx-decaf-not-found>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
