# `@decaf-ts/for-angular/cron`

Cron-expression authoring surfaces: the `ngx-decaf-cron-builder` component and
the `ngx-decaf-cron-selector-field` form-field adapter built on the root
`DcfCrudFieldComponent`. Component docs: `components/cron-builder/README.md` and
`components/cron-selector-field/README.md`.

The entry point owns the only feature-specific runtime dependency,
`cronstrue` (imported as `cronstrue/i18n` for locale-aware descriptions). Cron
builder consumers load it only when a description is needed, so it stays out of
the app's initial bundle. It is an optional peer, so a core-only installation
never installs it.

## Install

```bash
npm install @decaf-ts/for-angular cronstrue@^3.27.0
```

`cronstrue` is an **optional peer dependency** of `@decaf-ts/for-angular`.
Install it only in applications that import `/cron`. The entry point also uses
the required root peers: `@angular/*`, `@ionic/angular`,
`@ngx-translate/core`, `rxjs`, `@decaf-ts/db-decorators`,
`@decaf-ts/decorator-validation`, `@decaf-ts/logging` and
`@decaf-ts/ui-decorators`.

### Compatibility

| Package | Tested range |
| --- | --- |
| `@angular/*` | `21.2.17` – `21.2.25` |
| `cronstrue` | `^3.27.0` (optional peer) |
| `@decaf-ts/for-angular` | `1.7.x` |

`cronstrue` is MIT-licensed. See the package `NOTICE`.

## Usage

```ts
import { Component } from '@angular/core';
import { DcfCronBuilderComponent } from '@decaf-ts/for-angular/cron';

@Component({
  standalone: true,
  imports: [DcfCronBuilderComponent],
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

### API

The standalone builder lives at `components/cron-builder/`.

| Member | Type | Purpose |
| --- | --- | --- |
| `value` | `model<string>` | Two-way bound cron expression. |
| `formControl` | `FormControl` (input) | Optional reactive-form binding. |
| `multiple` | `boolean` (input) | Accumulate several expressions (`;` separated). |
| `describeCron` | `boolean` (input) | Render a human-readable `cronstrue` description. |
| `hideDaily` / `hideInterval` / `hideWeekly` | `boolean` (input) | Hide schedule modes. |
| `disabled` | `boolean` (input) | Disable the builder. |

`DcfCronSelectorFieldComponent` extends the root `DcfCrudFieldComponent` for use in
Decaf model-driven forms (selector: `ngx-decaf-cron-selector-field`). It accepts
`allowEmpty`, `collapsable`, `hideDaily`, `hideInterval`, `hideWeekly`, `hideFields`,
`compact`, `describeCron` (default `false`), `multiple` (default `true`), and the inherited
form-field inputs.

## License

`cronstrue` is an external optional peer and is not vendored.
