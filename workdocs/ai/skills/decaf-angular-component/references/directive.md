# Creating a directive

Three kinds live in `src/lib/directives/`. Pick by the table, copy the template below.

| Kind | Use | Existing example in the library |
| --- | --- | --- |
| Attribute | Adds behavior to an existing element (`<span [ngx-decaf-tooltip]="...">`) | `tooltip.directive.ts` |
| Structural | Creates/destroys a template (`*visibleWhen="..."`) | `visible-when.directive.ts` (usage: skill `decaf-angular-route-access`) |
| Abstract base | Shared contract components extend (`DcfBaseDirective`, `DcfFormFieldDirective`, `DcfListDirective`...) | `form-field.directive.ts` |

Before creating: check `src/lib/directives/` and `src/lib/shared/` for an existing one (reuse beats creation).

## Files

```
src/lib/directives/<name>/
  <name>.directive.ts        // the directive
  <name>.directive.spec.ts   // spec beside it (skill decaf-angular-testing)
  config.ts                  // its constants, theme class map, types, tokens (role of a component's theme.ts)
```

Export it from `src/lib/directives/index.ts` (`export * from './<name>/<name>.directive';`). `public-apis.ts` already re-exports that barrel. A new export needs `npm run build:lib` once at the end.

## Attribute directive

```ts
@Directive({
  selector: '[ngx-decaf-<name>]',
  standalone: true,
})
export class Dcf<Name>Directive {
  readonly options = input<string | I<Name>Config>('', { alias: 'ngx-decaf-<name>' }); // input named like the selector
  private readonly element = inject(ElementRef<HTMLElement>);
  private readonly renderer = inject(Renderer2);

  constructor() {
    effect(() => this.apply(this.options()));   // signals + effect, never ngOnChanges
  }

  private apply(options: string | I<Name>Config): void {
    // DOM through Renderer2 only; classes from config.ts (<name>Theme), never inline strings
  }
}
```

## Structural directive

`inject(TemplateRef)` + `inject(ViewContainerRef)`; create the view once and never recreate it for an equal value (see the `visibleWhen` contract). Selector is the camelCase attribute (`[visibleWhen]`); other inputs are prefixed with it (`visibleWhenRule`).

## Abstract base directive

`@Directive()` with no selector, `export abstract class Dcf<Name>Directive extends DcfBaseDirective` (or a deeper base). Holds only shared inputs/behavior; component-specific inputs stay in the concrete component. Redeclared inputs use `override`.

## Rules

- Class `Dcf<Name>Directive`; selector prefix `ngx-decaf-` for attribute directives. Interfaces and types without `Dcf`.
- No `@Dynamic()`: directives are not rendered by tag, so they are never registered in the engine nor listed in `ngxProviders`. Consumers add them to `imports`.
- Accessibility: a directive that changes semantics sets the ARIA attributes itself (tooltip sets `aria-label` / `aria-describedby`); unique ids from a sequence or `uid()`, never static.
- No user-visible hardcoded text: i18n keys.
- Same naming, shared-first reuse and test rules as components: [`../SKILL.md`](../SKILL.md).
