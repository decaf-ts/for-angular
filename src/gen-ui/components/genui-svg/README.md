# GenuiSvgComponent (`ngx-decaf-genui-svg`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The inline `svg` renderer of the gen-ui entry (`src/gen-ui`, `@decaf-ts/for-angular/gen-ui`).
An `svg` node carries raw SVG markup (`code`), an optional `title` and an optional `height`.
The component runs the markup through `sanitizeSvg` — an element/attribute allowlist that is
the security boundary — and only then bypasses Angular's HTML sanitizer so SVG presentation
elements survive. Rejected markup renders a localized `image.failed` fallback. The component
takes its class hooks from `genuiSvgTheme` (`theme.ts`), implements `IDecafComponent`, carries
`@Dynamic()` and follows the media service's dark palette; its stylesheet compiles the entry's
`_genui-palette.scss` dark mixin.

## Consumer API

```html
<ngx-decaf-genui-svg
  [code]="node.code"              <!-- string; default '' -->
  [title]="node.title ?? null"    <!-- string | null; default null -->
  [height]="node.height ?? null"  <!-- number | null; default null -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `code` | `''` | Input; raw SVG markup, sanitized before rendering. |
| `title` | `null` | Input; rendered as an unclassed `figcaption` when provided. |
| `height` | `null` | Input; caps the render: `max-height` in pixels on the figure and the same bound, as `--genui-svg-max-height`, on the injected `svg` so the drawing never paints past the frame. |
| `fallback` | `image.failed` | Localized fallback text resolved at construction. |
| `html` | Computed | `SafeHtml | null`; `null` when the cleaned markup is empty. |
| `uid` | Generated | `IDecafComponent` instance id (`dcf-genui-svg-<random>`). |
| `className` | `''` | Caller classes appended to the root slot. |
| `elementClass` | Computed | Root slot plus caller classes, bound on the figure. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

## Sanitizer boundary (do not weaken)

- **Allowlist first.** `sanitizeSvg` (`src/gen-ui/sanitize.ts`) parses the markup as XML,
  rejects parser errors and non-`svg` roots, removes every element outside the allowlist
  (`svg`, `g`, shapes, `text`/`tspan`, `defs`/gradients/`clipPath`/`mask`/`pattern`/`marker`/
  `symbol`, `title`, `desc`, `use`), strips event handlers and `style`, and permits
  `href`/`xlink:href` only for same-document `#fragment` references.
- **Bypass second.** `DomSanitizer.bypassSecurityTrustHtml` runs only on the non-empty cleaned
  markup; empty input returns `null` and the template renders the fallback. The spec spies the
  bypass and asserts it receives the cleaned string and is never called for rejected markup.
- **Rejected markup** (empty, malformed XML, non-SVG root) renders the localized
  `image.failed` paragraph with no figure.
- `src/gen-ui/sanitize.ts` is never edited by this component; it has no other HTML sink.

## Class and data hook contract (do not regress)

| Hook | Element |
| --- | --- |
| `genui-svg` | Figure root, joined with `className`, carrying `[style.max-height.px]`. |
| `genui-svg__frame` | Frame div holding the sanitized SVG through `[innerHTML]`. |
| `genui-empty` | Localized fallback paragraph. |

The `figcaption` has no class today and stays unclassed: there is no published title hook.
The hooks are the published selector contract: the component spec and the story `play`
functions query them verbatim.

## Gotchas

- **Never rename the published class hooks.** Consumers, the component spec and the story
  plays select on `genui-svg*`/`genui-empty`; renaming breaks them.
- **The stylesheet owns layout plus the title and fallback steps.** It resets the figure
  margin, sets the unclassed `figcaption` at 0.85rem/600 from the text token, centers the
  frame, sizes the injected SVG (`::ng-deep svg`) and gives `.genui-empty` the muted/surface
  tokens at 0.8rem on `--dcf-radius-sm`. Every color resolves through the
  `--dsl-g-*`/`--decaf-*` chains (dark palette from the `_genui-palette.scss` mixin), so a
  literal hex is a palette violation.
- **`[style.max-height.px]` is behavior, not styling.** It applies the caller height; do not
  move it into a class.
- **The cap must reach the svg, not only the figure.** A `max-height` on the figure does not
  constrain the painted svg: with `height: auto` plus `max-width: 100%` the drawing follows its
  intrinsic aspect ratio at the frame width and paints past the frame box (a 220px `height`
  once painted ~702px at 1280). The figure therefore also publishes
  `--genui-svg-max-height`, and the `::ng-deep svg` rule consumes it as
  `max-height: var(--genui-svg-max-height, none)` (`none` keeps `height: null` uncapped). Keep
  both bindings or the svg escapes the cap again; the spec asserts the figure's style binding
  path.
- **The dark palette comes from the media service.** The `IDecafComponent` effect toggles
  `dcf-palette-dark` on the host; `:host-context(.dcf-palette-dark)` in the compiled
  stylesheet reacts to it (asserted by the spec and the gen-ui palette contract spec).
- **Security review of the allowlist is a merge gate.** Do not relax the allowlist, the
  bypass order or the fallback without an explicit decision.

## Spec

```bash
npm run test:fast -- --include='**/genui-svg*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-svg.component.spec.ts` proves the valid sanitized render, hostile markup stripping with
safe shapes surviving, the sanitize-before-bypass order, the title/height behavior, the
empty/malformed/non-SVG-root fallbacks with the localized message, the Portuguese fallback,
the three theme slots, the `IDecafComponent` surface and dark reaction, and the renderable
registration. `genui-palette.spec.ts` proves this component's compiled stylesheet defines all
12 dark `--decaf-*` tokens under `.dcf-palette-dark`.
