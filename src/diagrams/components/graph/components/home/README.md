# `ngx-decaf-graph-home`

Tabbed graph landing surface with three tabs: Workflows, Credentials and Executions.

## Consumer API

```html
<ngx-decaf-graph-home />
```

No inputs or outputs. `selectTab(tab)` switches the active tab programmatically (the
stories use it to capture each tab).

## Behaviour contracts

- The tab strip is a `role="tablist"` of `role="tab"` buttons with `aria-selected`.
- The active tab renders one placeholder `ngx-decaf-card` whose text is `aaa` (executions),
  `bbb` (credentials) or `ccc` (workflows). This is demo scaffolding; a host shipping it
  must replace or wrap the panels with real content before the tab area is usable.

## Gotchas (do not regress)

- Tab labels are static English strings with no translation pipe.
- The tab panel section has no accessible name (`aria-label`/`aria-labelledby`).

## Accessibility

Tabs expose `role="tab"` and `aria-selected`; the content area is a `role="tabpanel"`.
Arrow-key roving between tabs, a labelled panel and translated labels are not built in.

## Spec

No unit spec; the stories live in `graph-home.stories.ts`.
