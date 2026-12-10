# DcfProgressComponent (`ngx-decaf-progress`)

Accessible progressbar for determinate and indeterminate work. It is standalone, registered with
`@Dynamic()`, and exported from the root components barrel.

## Consumer API

```html
<ngx-decaf-progress [value]="completed" [max]="total" label="Upload progress" />
<ngx-decaf-progress [indeterminate]="true" ariaLabel="Loading results" />
<ngx-decaf-progress ariaLabelledBy="job-label" className="max-w-sm" />
```

- `value` defaults to `0`; non-finite or non-numeric runtime values resolve to `0`.
- `max` defaults to `100`; non-finite or non-positive runtime values resolve to `100`.
- Determinate values are clamped between `0` and the resolved maximum. `aria-valuenow` and the
  visible fill use that clamped value.
- `indeterminate` defaults to `false`. When true, the fill animates and `aria-valuenow` is omitted.
- `label` optionally renders visible text above the bar.
- Give the progressbar an accessible name with `ariaLabel` or `ariaLabelledBy`. When neither is set,
  the visible `label` supplies the accessible name.
- `className` appends classes to the wrapper. `enableDarkMode` defaults to true and follows
  `NgxMediaService`; set it false to ignore palette changes.
- The `locale` and `refreshing` model members required by `IDecafComponent` expose paired
  `localeChange` and `refreshingChange` outputs.

## Theme and accessibility contracts

The `progressTheme` slots in `theme.ts` own all visual classes. Each slot renders in the template;
the dark palette uses Tailwind `dark:` utilities and the semantic primary fill remains solid in both
palettes. The inner track carries `role="progressbar"`, `aria-valuemin="0"`, the resolved
`aria-valuemax`, and a determinate `aria-valuenow` only. Use one of the two naming inputs for the
progressbar.

## Do not regress

- Keep invalid values safe and clamp determinate values to the range.
- Keep `aria-valuenow` absent in indeterminate mode.
- Keep all `theme.ts` slots represented in the DOM and synchronize the host dark palette class only
  when `enableDarkMode` is true.

## Tests and story

`progress.component.spec.ts` covers range semantics, naming, signal and `IDecafComponent` contracts,
dark-mode reaction, every theme slot, and the public barrel export. The canonical story set is in
`src/stories/progress.stories.ts`.
