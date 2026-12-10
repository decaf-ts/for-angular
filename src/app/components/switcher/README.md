# AppSwitcherComponent (`app-switcher`)

App-level extension of `DcfTabComponent` for rendering child definitions as selectable content,
URL tabs, or a titled vertical column. Child renderers reuse the parent's `RenderSession`, form,
and operation. When `items` is empty or shorter than `children`, item labels and navigation data
come from each child definition's `props`; `showTitle` defaults to `true`.

`type` supports `switcher`, `tabs`, and `column`. `mode` and `position` use the library tab's
`default`/`toggle`/`button` and `top`/`left` options. Child output events bubble through
`listenEvent`. Click, Enter, and Space activation share one selection path. Every rendered tab
panel has an id matching its tab's `aria-controls`; inactive panels remain hidden in the DOM so
those associations stay valid. Tab labels, titles, and divider classes live in `theme.ts`; the
stylesheet contains only the host display rule. The switcher does not add an application-specific
action or access-control rule.
