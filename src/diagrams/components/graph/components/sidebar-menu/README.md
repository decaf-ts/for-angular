# `ngx-decaf-graph-sidebar-menu`

Collapsible graph page sidebar rail. Top actions: add, search and collapse/expand.
Primary entries: Overview, Chat. Secondary entries: Templates, Insights, Help, Settings.
Icons render through the kit `ngx-decaf-icon` (Tabler sprite, 16px, stroke 2); labels,
aria and behaviour are unchanged.

## Consumer API

```html
<ngx-decaf-graph-sidebar-menu
  [collapsed]="collapsed()"
  (collapsedChange)="collapsed.set($event)"
  (actionSelectedEvent)="onAction($event)"
/>
```

Inputs: `collapsed` (default `true`). Outputs: `collapsedChange` and
`actionSelectedEvent` (`'add' | 'search' | 'toggle'`). Extends `NgxGraphDirective`.

## Behaviour contracts

- Clicking add or search sets the selected top action and emits `actionSelectedEvent`.
- Clicking toggle emits `collapsedChange` with the inverted value and marks the toggle
  action selected; the parent owns the collapsed state.
- Clicking a sidebar item only sets the local `activeItem` signal and logs a message; no
  output is emitted for item selection.

## Gotchas (do not regress)

- Pushing item navigation from the host requires an event the component does not emit;
  do not assume `actionSelectedEvent` covers items.
- Labels and action titles are static English strings.
- Icons are kit `ngx-decaf-icon` Tabler sprites, never `ti ti-*` webfont classes (the app does
  not load the icon webfont). Every name must exist in `src/assets/icons-sprites.svg`:
  `location-plus`, `search`, `layout-sidebar-right-expand`, `layout-sidebar-left-expand`,
  `home-dot`, `brand-line`, `package` (Templates; the sprite has no `package-open`),
  `chart-line`, `help-octagon` and `settings`.

## Accessibility

Every button carries an `aria-label` and title; the primary and secondary groups are
`<nav>` landmarks with labels. Collapsed mode keeps `aria-label`s on icon-only buttons.

## Spec

No unit spec; the stories live in `graph-sidebar-menu.stories.ts`.
