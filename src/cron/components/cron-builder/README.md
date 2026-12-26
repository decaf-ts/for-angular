# DcfCronBuilderComponent (`ngx-decaf-cron-builder`)

Guide for LLM agents using this component. Read this before writing consumer code or touching the
component internals.

## What it is

Standalone visual cron expression builder. It renders quick presets (every N minutes, stepped
hour, daily-at hour, weekday selection and monthly), the five raw cron fields and a result block
carrying the current expression, a copy-to-clipboard action and an optional natural-language
description. With `multiple` enabled it accumulates every confirmed expression into a
semicolon-joined value. Every visual class comes from [`theme.ts`](./theme.ts)
(`cronBuilderTheme`, 28 slots); the component declares `implements IDecafComponent` and syncs the
dark palette class through `NgxMediaService`. `@Dynamic()` registers it for model-driven
rendering.

## Consumer API

```html
<ngx-decaf-cron-builder
  [cron]="'0 9 * * *'"         <!-- initial expression; default DEFAULT_CRON -->
  [value]="cron()"             <!-- two-way model holding the generated expression -->
  [(displayedSchedule)]="..."  <!-- two-way model holding the rendered schedule text -->
  [label]="'Schedule'"         <!-- label used by the read-only view; default '' -->
  [isReadOnlyOperation]="false"<!-- renders the read-only view; default false -->
  [fields]="fields()"          <!-- raw fields shown; default CRON_FIELD_KEYS -->
  [formControl]="control"      <!-- optional explicit reactive control mirror -->
  [describeCron]="true"        <!-- natural-language description; default true -->
  [disabled]="false"           <!-- disables every control; default false -->
  [hideDaily]="false"          <!-- hides the daily preset -->
  [hideInterval]="false"       <!-- hides the every-minutes and stepped-hour presets -->
  [hideWeekly]="false"         <!-- hides the weekdays preset -->
  [multiple]="false"           <!-- accumulate-another-expression workflow -->
  [hideFields]="false"         <!-- hides the five raw cron fields -->
  [compact]="false"            <!-- intake-schedule layout -->
  (changeEvent)="changed($event)" <!-- emits the generated expression after every change -->
/>
```

Contract members (`IDecafComponent`): `className` (caller classes joined to the root slot in
`elementClass`), `uid` (`dcf-cron-builder-<digits>`, seeds the raw-field ids), `locale`,
`refreshing`, `enableDarkMode` (default `true`) and the `elementClass` getter.

The `handlers` and `events` writable models are callback registries for Decaf model rendering. The
rendering engine writes resolved callbacks there before invoking `@uionrender`; ordinary consumers
do not need to set them. This keeps direct use unchanged while allowing a model route to subscribe
to `changeEvent` from its render hook.

## Behavior contracts

- The raw preset and field inputs read `h-(--dcf-control-height)` with no vertical padding (36px desktop / 42px touch). The stepper chevrons are `T*4/9` by `T*2/3` (16 x 24px at 36px); the inline `everyToggle` text button stays a compact exception.

- **Presets** overwrite the relevant raw fields: every-minutes (`*/N * * * *`), stepped hour
  (`0 */N * * *`, half hours allowed), daily-at (`0 H * * *`), weekday selection
  (`0 9 * * 1,3`) and monthly (`0 0 1 * *`). The `all` marker normalizes a selection back to `*`.
- **Raw fields** normalize a blank value back to `*`; `every N` is stored as `*/N`. The preset step
  inputs cap typed length (`maxlength` 4 for the hour step, 2 for the others).
- **Accumulate workflow** (`multiple`): adding another expression appends it to the semicolon
  list, resets the grid to the default cron and collapses a duplicate expression.
- **Blank value**: an explicit `''` value starts the builder empty and disables copy; the first
  edit completes the untouched fields with the default cron.
- **Read-only view** (`isReadOnlyOperation`): renders the label, the raw value and, with
  `describeCron`, a natural-language description of every semicolon-separated expression.
- **Locale change**: the description re-renders in the active translation language
  (`pt` maps to `pt_BR` for `cronstrue`).

## Gotchas

- The locale-aware `cronstrue/i18n` module loads only on demand, through a cached dynamic import;
  never add a static import. A failed import clears the shared promise so a later description can
  retry, and accumulated chips show their raw expression until the module arrives.
- A cron without a time stays empty: clearing the intake hour keeps the value blank instead of
  filling `*` (which would run every hour).
- A half-hour step is stored as two expressions (`0 0,5,10,15,20 * * *;30 2,7,12,17,22 * * *`)
  and loaded back as one `2.5` field (`half-hour-step.ts`).
- The dark palette effect targets the component host and runs inside `untracked`; keep it that
  way so the class toggle never re-enters change detection.

## Testing

Specs: `cron-builder.component.spec.ts` covers the `IDecafComponent` surface, the dark palette
reaction, the theme slot walk, editor behavior and locale changes.
`cron-builder.lazy.spec.ts` covers deferred loading, stale-result rejection, import retry and
accumulated-chip updates. Run:

```bash
npm run test:fast -- --include='**/cron-builder.component.spec.ts' --include='**/cron-builder.lazy.spec.ts'
```

Stories: `src/cron/components/cron-builder/cron-builder.stories.ts`.
