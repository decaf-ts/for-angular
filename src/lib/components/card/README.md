# DcfCardComponent (`ngx-decaf-card`) + content companions

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Tailwind-styled card surface with ion-card compatible attributes. Renders as a static
surface, a clickable button or an anchor (`button` / `href` inputs). This file also hosts
the content companions `DcfCardTitleComponent` (`ngx-decaf-card-title`),
`DcfCardSubtitleComponent` (`ngx-decaf-card-subtitle`), `DcfCardDescriptionComponent`
(`ngx-decaf-card-description`) and `DcfCardMetaComponent` (`ngx-decaf-card-meta`). All
are `@Dynamic()` registered.

`DcfCardComponent` extends `DcfBaseDirective` and is a first-class engine node: a card field
undergoes `@uionrender` with the card as `this` and first argument, `findElement`/`findComponent`
resolve the card through `session.componentRefs`, and inherited `session`, `name`, `handlers` and
`events` (registries), `className`, `enableDarkMode` and `uid` apply. Because the base injects
`Router`, the card requires a router provider (tests and stories provide one).

## Consumer API

```html
<ngx-decaf-card
  [title]="'Invoice'"           <!-- non-empty renders the header block; translated by default -->
  [translatable]="true"         <!-- inherited; false renders title verbatim -->
  [description]="'Muted text'"  <!-- rendered only together with a title; never translated -->
  [divider]="false"             <!-- header/body hairline; default true -->
  [image]="src"                 <!-- image placed at imagePosition -->
  [imagePosition]="'left'"      <!-- 'top' (default) | 'bottom' | 'left' | 'right' -->
  [imageAlt]="'alt text'"
  [button]="true"               <!-- renders a native button + interactive treatment -->
  [href]="url"                  <!-- renders an anchor; internal routes go through Router -->
  [target]="'_blank'"           <!-- target present => href is NOT routed internally -->
  [rel]="rel" [download]="dl"
  [type]="'button'"             <!-- native type on the button branch -->
  [color]="color"               <!-- colored surface; 'transparent' = surfaceless card -->
  [borders]="true"               <!-- undefined follows the surface -->
  [boxShadow]="'default'"       <!-- 'none' | 'small' | 'default' (default) | 'medium' | 'large'; ignored on size blank -->
  [disabled]="disabled"
  [routerDirection]="'forward'" <!-- router state for internal navigation -->
  [className]="extra"
  [enableDarkMode]="true"       <!-- syncs the dark palette class on the host -->
  (clickEvent)="open($event)"
>
  <ngx-decaf-card-title [ariaLevel]="'2'">Title</ngx-decaf-card-title>
  <ngx-decaf-card-subtitle>Subtitle</ngx-decaf-card-subtitle>
  <ngx-decaf-card-description>Text</ngx-decaf-card-description>
  <ngx-decaf-card-meta>Meta</ngx-decaf-card-meta>
</ngx-decaf-card>
```

All companions accept a `className` input appended to their fixed classes;
`ngx-decaf-card-title` additionally accepts `content` (string input) and `ariaLevel`
(default `'1'`), and renders `role="heading"` with `aria-level`. Subtitle is hard-wired
to level 3.

`ngx-decaf-card-description` also accepts `content` (string) and `translatable` (boolean,
default `false` — set `translatable: true` to translate keys) for hosts with no template to
project text into (model routes):
`@uielement('ngx-decaf-card-description', { content: 'chartsPage.intro', translatable: true })`.
A non-empty `content` replaces the projected text; empty keeps `<ng-content />`.
With `translatable` the key goes through the translate pipe and follows language changes.
`content` is `string | readonly string[]`: a string is one item; each array item renders on its
own block line (`<span class="block">` inside the single `<p>`, so no nested `<p>`), sanitized
per item; `translatable` applies to every item; empty/whitespace items are skipped and an
empty or all-blank value falls back to `<ng-content />`.
`content` is HTML (`<b>`, `<a>`, `<br>` render) sanitized by Angular's `[innerHTML]`.

### Title translation

`title` (default `''`) and `translatable` (default `true`, transform preserves the default for
`undefined`) are inherited from `DcfBaseDirective`. The title renders through `TranslatePipe` in all
three branches (anchor/button/static) and follows language changes; `[translatable]="false"` renders
it verbatim. Literal titles without a matching key render unchanged. `description` is not translated.

```ts
@uielement('ngx-decaf-card', { title: 'account.title' })
@uielement('ngx-decaf-card', { title: 'account.title', translatable: false })
```

### Behavior contracts

- **Internal routing**: an `href` starting with `/` (but not `//`) without an explicit
  `target` is navigated via `Router.navigateByUrl`, storing `navigationDirection` in
  router state; external URLs stay native anchors. The router comes from the base directive,
  so every card needs a router provider.
- **Border default**: `borders` is a tri-state input defaulting to `undefined` (the base
  and section defaults were widened to `boolean | undefined` for this). Undefined follows the
  surface — default and `light` surfaces carry the outline, colored and `transparent` surfaces
  don't. Explicit `true`/`false` forces either way.
- **Colored surfaces** switch title/description to contrast text and use
  `CARD_BORDER_SHADES[color]` for the divider.
- Side images (`left`/`right`) switch the root to `flex-row` and wrap content in a
  column; top/bottom keep a full-width image over a column layout.
- Disabled cards preventDefault clicks, drop the anchor `href` attribute, and never emit
  `clickEvent`.
- Dark-mode sync effect mirrors `DcfBaseDirective`'s inherited `enableDarkMode`; disable it
  with `[enableDarkMode]="false"`.

## Gotchas (do not regress)

0. **Description `content` is sanitized HTML** — it renders through Angular's default
   `[innerHTML]` sanitizer (scripts, `on*` handlers, `javascript:` hrefs, iframes and inline
   `style` are stripped). Never add `bypassSecurityTrust*` or interpolate it as text. Proof:
   `card.component.spec.ts` ("DcfCardDescriptionComponent content input").

1. **Header block requires a non-empty `title`** — `description` alone renders nothing
   (spec: "should not render the header block without a title").
2. **Divider requires a non-empty `title`** — the `divider` hairline sits below the header, so
   cards with projected body content and no title have no divider.
3. **`routerAnimation` is accepted but unused** (API parity with ion-card); Ionic-style
   router outlet needed for transitions. Do not "wire it up" silently.
4. `href` starting with `//` is treated as external on purpose (protocol-relative URL).
5. **`size="blank"` ignores `color`**: `elementClass` picks the `transparent` surface whenever the size is `blank`,
   so `color="light"` next to `size="blank"` has no effect. For a background on a blank card use `className`
   (for example `className="bg-gray-50 dark:bg-gray-800"`) or a non-blank size. The outer border follows `borders`.
6. **Prefer the card over a hand-made surface**: a box with its own border, radius and background in a theme slot
   should be wrapped in `ngx-decaf-card` instead (see the `decaf-code-smells` skill, S1). `size` is
   `'blank' | 'small' | 'default' | 'medium' | 'large'` (body padding only).

## Testing

Specs: `card.component.spec.ts` (branches, image placement, surface/border/divider matrix,
navigation, disabled gating, engine registration C8–C15, theme sweeps, companions) and
`card-base-directive.contract.spec.ts` (base-directive inheritance). Run:

```bash
npm run test:fast -- --include='**/card.component.spec.ts' --include='**/card-base-directive.contract.spec.ts'
```

Stories: `src/lib/components/card/card.stories.ts` (provides a router; covers title translation and borders).

## Theme override (`theme` input)

`[theme]` accepts a partial of the component theme map; it is merged one level deep over the
default theme constant by the `resolvedTheme` computed, so only the given slots change.

```html
<ngx-decaf-card-meta [theme]="{ base: 'custom-class' }">…</ngx-decaf-card-meta>
```

Nested maps merge one level (overriding one key keeps its siblings), and setting `theme` to
`undefined` restores the defaults.
