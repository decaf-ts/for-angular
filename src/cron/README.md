# `@decaf-ts/for-angular/cron`

Cron expression authoring surfaces: the standalone `ngx-decaf-cron-builder`
component and the `ngx-decaf-cron-selector-field` form-field adapter. The field
uses the builder to edit and describe cron expressions.

The entry point owns the only feature-specific runtime dependency,
`cronstrue` (imported as `cronstrue/i18n` for locale-aware descriptions). It is
an optional peer, so a core-only installation never installs it.

## Install

```bash
npm install @decaf-ts/for-angular cronstrue@^3.24.0
```

Install `cronstrue` only in applications that import `/cron`. The entry point
also uses the required root peers: `@angular/*`, `@ionic/angular`,
`@ngx-translate/core`, `rxjs`, `@decaf-ts/db-decorators`,
`@decaf-ts/decorator-validation`, `@decaf-ts/logging` and
`@decaf-ts/ui-decorators`.

### Compatibility

| Package | Tested range |
| --- | --- |
| `@angular/*` | `21.2.17` – `21.2.25` |
| `cronstrue` | `^3.24.0` (optional peer) |
| `@decaf-ts/for-angular` | `0.11.x` |

`cronstrue` is MIT-licensed. See the package `NOTICE`.

## Usage

Use the builder directly when the application owns the surrounding form:

```ts
import { Component } from '@angular/core';
import { CronBuilderComponent } from '@decaf-ts/for-angular/cron';

@Component({
  standalone: true,
  imports: [CronBuilderComponent],
  template: `
    <ngx-decaf-cron-builder
      [(value)]="cron"
      [describeCron]="true"
    />
  `,
})
export class ScheduleEditorComponent {
  cron = '0 9 * * *';
}
```

`CronBuilderComponent` accepts `cron`, `label`, `fields`, `formControl`,
`describeCron`, `disabled`, `hideDaily`, `hideInterval`, `hideWeekly`, and
`multiple`. It exposes `value` as a two-way bound cron expression and emits
`changeEvent` when the expression changes.

`CronSelectorFieldComponent` extends the root `CrudFieldComponent` for Decaf
model-driven forms. Its selector is `ngx-decaf-cron-selector-field`; it accepts
`allowEmpty`, `hideDaily`, `hideInterval`, `hideWeekly`, `describeCron`, and the
inherited form-field inputs.

## License

`cronstrue` is an external optional peer and is not vendored.
