# Reference capture — TailAdmin progress bar

- URL: `https://angular-demo.tailadmin.com/progress-bar`
- Print: `workdocs/ai/reports/tailadmin-progressbar/progress-bar.png` (git-ignored, owner-supplied)
- Captured: 2026-12-17, live page DOM read with the Playwright MCP browser (read-only).

## Reference markup (verbatim from the live page)

Track (default and label cards):

```
bg-gray-200 dark:bg-gray-800 flex flex-1 h-1.5 items-center overflow-hidden relative rounded-xs
```

Track (label-inside card): `bg-gray-200 dark:bg-gray-800 flex flex-1 h-4 items-center overflow-hidden relative rounded-full`

Track (multiple sizes card): `h-2`, `h-3`, `h-4`, `h-5`, all `rounded-full`.

Fill indicator (every card):

```
bg-linear-to-r duration-300 ease-in-out from-brand-300 h-full rounded-xs rtl:bg-linear-to-l to-brand-600 transition-all
```

Indicator with inner label adds: `flex items-center justify-center rounded-full` and contains

```
<span class="ms-0 text-[10px] font-medium text-white dark:text-white"> 40% </span>
```

Label outside (in the bar row, after the track):

```
<span class="ms-auto text-end text-sm font-medium text-gray-800 dark:text-white/90">40%</span>
```

Bar row and stack: `flex flex-wrap gap-2.5 items-center`; cards stack with `space-y-5` / `space-y-4`,
max width `sm:max-w-[320px]`. Percent values drawn: 50/75/40 (default), 40/70/30 (label outside and
inside), 50 for all four sizes, `aria-valuetext="<value>%"`.

## Item-by-item comparison with the base component (`014ef1d1`)

| Reference variant | Reference draws | Base `DcfProgressComponent` | Action |
| --- | --- | --- | --- |
| Default progress bar (3 stacked bars, no label) | track `h-1.5 rounded-xs`, gradient fill | bar renders, track `h-2 rounded-full`, solid `bg-primary-500` | keep as the default; add gradient opt-in |
| Progress bar with label | percent (`40% / 70% / 30%`) at the right of the bar, `ms-auto text-end text-sm font-medium text-gray-800 dark:text-white/90` | no outside percent; `label` renders above the bar as free text | add `labelPosition = 'outside'` rendering the rounded percent |
| Progress bar with label inside | white `text-[10px]` percent centred inside the fill, gradient fill, track `h-4 rounded-full` | missing | add `labelPosition = 'inside'`; `size` covers the `h-4` track |
| Progress bar in multiple sizes | four track heights `h-2 h-3 h-4 h-5` | one height `h-2` | add `size` with the five heights the print draws (`h-1.5` from the default card plus `h-2..h-5`) |
| Gradient fill | every variant paints `from-brand-300 to-brand-600` | solid fill only | add `gradient` (default `false`, owner rule); stops chosen for white inner-label contrast |
| Value-based colour | not in the reference | missing | add `palette` (owner request); reference has no equivalent, so the grammar and precedence come from the owner's words |

All other current behaviour (clamping, indeterminate animation, `role="progressbar"`, dark palette
sync, barrel export) already exists and is preserved.
