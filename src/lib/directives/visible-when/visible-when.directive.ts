/**
 * @module lib/directives/visible-when
 * @description Structural directive `*visibleWhen` and the named access rules it evaluates.
 * @summary The library holds no access logic: the app provides named rules through
 * {@link provideDecafAccessRules} (app config, route `providers` or component `providers`, merged
 * by name with the nearest level winning), and the directive creates its view only when the
 * resolved rule yields `true`. The template passes data (`requires`), never a function.
 */
import {
  ChangeDetectorRef,
  Directive,
  effect,
  inject,
  input,
  TemplateRef,
  untracked,
  ViewContainerRef,
  type Provider,
} from '@angular/core';
import { ActivatedRoute, ActivatedRouteSnapshot, type ParamMap } from '@angular/router';
import { distinctUntilChanged, from, isObservable, map, of, switchMap, type Observable } from 'rxjs';
import { getLogger } from '../../shared/helpers';
import { ACCESS_RULES, DEFAULT_ACCESS_RULE } from './config';
import type { AccessRules } from './config';
export { ACCESS_RULES } from './config';
export type { AccessRule, AccessRules, IAccessContext } from './config';

/**
 * @description Declares named access rules at the app, route or component level.
 * @summary The factory merges the rules of the parent injector with these ones by name, so a
 * route or component only declares what it adds or overrides; the nearest level wins per key.
 * @param {AccessRules} rules - Rules declared at this level.
 * @return {Provider} Provider of {@link ACCESS_RULES}.
 * @function provideDecafAccessRules
 * @memberOf module:lib/directives/visible-when
 */
export function provideDecafAccessRules(rules: AccessRules): Provider {
  return {
    provide: ACCESS_RULES,
    useFactory: (): AccessRules => ({
      ...(inject(ACCESS_RULES, { skipSelf: true, optional: true }) ?? {}),
      ...rules,
    }),
  };
}

/**
 * @description Renders its template only when the app's access rule allows it.
 * @summary `*visibleWhen="requires; operation: op; rule: 'name'; data: extra; else denied"`.
 * The view is never created while denied (no flash, no live hidden component); the `else`
 * template renders instead when given. Observable rules are followed until the directive is
 * destroyed or its inputs change; equal consecutive values never recreate the view. An unknown
 * rule name hides the view and logs a warning; no rules provider at all shows it.
 * @class DcfVisibleWhenDirective
 * @memberOf module:lib/directives/visible-when
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector -- selector confirmed by the user (plan 2026-09-30)
  selector: '[visibleWhen]',
  standalone: true,
})
export class DcfVisibleWhenDirective {
  /** The requirement handed to the rule as `requires`; omitted -> the route's `requires` key. */
  readonly visibleWhen = input<unknown>(undefined);
  /** Operation handed to the rule; omitted -> the route `:operation` param. */
  readonly visibleWhenOperation = input<string | undefined>(undefined);
  /** Name of the rule to resolve from {@link ACCESS_RULES}. */
  readonly visibleWhenRule = input<string | undefined>(DEFAULT_ACCESS_RULE);
  /** Free data handed to the rule as `data`. */
  readonly visibleWhenData = input<unknown>(undefined);
  /** Template rendered while the rule denies. */
  readonly visibleWhenElse = input<TemplateRef<unknown> | null | undefined>(undefined);

  private readonly template = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly rules = inject(ACCESS_RULES, { optional: true });
  private readonly route = inject(ActivatedRoute, { optional: true });

  /** Currently rendered state (`undefined` before the first decision). */
  private allowed?: boolean;
  /** Else template currently rendered, to swap it when the input changes. */
  private renderedElse?: TemplateRef<unknown> | null;

  constructor() {
    effect((onCleanup) => {
      const requires = this.visibleWhen();
      const operation = this.visibleWhenOperation();
      const ruleName = this.visibleWhenRule() || DEFAULT_ACCESS_RULE;
      const data = this.visibleWhenData();
      const elseTemplate = this.visibleWhenElse() ?? null;
      const subscription = untracked(() =>
        this.evaluate(requires, operation, ruleName, data).subscribe((allowed) => this.render(allowed, elseTemplate))
      );
      onCleanup(() => subscription.unsubscribe());
    });
  }

  /**
   * @description Resolves the rule and normalizes its result to a distinct boolean stream.
   * @summary Re-runs the rule on every `paramMap` emission of the hosting route, so a reused
   * component whose `:operation` changes is re-evaluated without any input change; the previous
   * rule subscription is dropped (`switchMap`) and equal consecutive decisions are collapsed.
   * @param {unknown} requires - The `visibleWhen` value.
   * @param {string | undefined} operation - The `visibleWhenOperation` value.
   * @param {string} ruleName - Name of the rule to resolve.
   * @param {unknown} data - The `visibleWhenData` value.
   * @return {Observable<boolean>} Visibility decisions.
   */
  private evaluate(
    requires: unknown,
    operation: string | undefined,
    ruleName: string,
    data: unknown
  ): Observable<boolean> {
    if (!this.rules) return of(true);
    const rule = this.rules[ruleName];
    if (!rule) {
      getLogger(DcfVisibleWhenDirective).warn(`*visibleWhen: no access rule named '${ruleName}'; element hidden.`);
      return of(false);
    }
    const params$: Observable<ParamMap | null> = this.route?.paramMap ?? of(null);
    return params$.pipe(
      switchMap((params) => {
        const snapshot = this.route?.snapshot as ActivatedRouteSnapshot;
        const routeRequires = (snapshot?.routeConfig as Record<string, unknown> | null | undefined)?.['requires'];
        const result = rule({
          requires: requires === undefined || requires === '' ? routeRequires : requires,
          operation: operation ?? params?.get('operation') ?? undefined,
          route: snapshot,
          data,
        });
        return isObservable(result) ? result : result instanceof Promise ? from(result) : of(result);
      }),
      map((value) => value === true),
      distinctUntilChanged()
    );
  }

  /**
   * @description Creates the main view, the else view or nothing, only when the state changes.
   * @param {boolean} allowed - Whether the rule allows the view.
   * @param {TemplateRef<unknown> | null} elseTemplate - Template rendered while denied.
   * @return {void}
   */
  private render(allowed: boolean, elseTemplate: TemplateRef<unknown> | null): void {
    if (allowed === this.allowed && (allowed || elseTemplate === this.renderedElse)) return;
    this.viewContainer.clear();
    if (allowed) {
      this.viewContainer.createEmbeddedView(this.template);
    } else if (elseTemplate) {
      this.viewContainer.createEmbeddedView(elseTemplate);
    }
    this.allowed = allowed;
    this.renderedElse = allowed ? undefined : elseTemplate;
    this.changeDetector.markForCheck();
  }
}
