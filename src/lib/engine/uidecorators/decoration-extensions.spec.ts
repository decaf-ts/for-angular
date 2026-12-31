/**
 * @module lib/engine/uidecorators/decoration-extensions.spec
 * @description Decoration-API extension consumers under the Angular UI and route paths.
 * @summary Proves that an extension registered on a ui-decorators key can append feature-style
 * visibility gates read by `getVisibilityGates`, `NgxRenderingEngine` and
 * `resolveDefinitionVisibility`, and that an extension on `@uipage` / `@uiguard` can append route
 * metadata and guard props read by `toAngularRoutes`. Uses only `@decaf-ts/decoration`,
 * `@decaf-ts/ui-decorators` and local engine APIs: no `@decaf-ts/integrations` feature-flag import
 * and no `*visibleWhen` coupling.
 */
import type { Type } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Decoration, Metadata, propMetadata, type Constructor } from '@decaf-ts/decoration';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import {
  appendVisibilityGate,
  getUIAttributeKey,
  getVisibilityGates,
  uimodel,
  UIKeys,
  type UIVisibilityContext,
  type UIVisibilityGateKind,
  type UIVisibilityPredicate,
} from '@decaf-ts/ui-decorators';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resolveDefinitionVisibility } from '../../shared/helpers';
import { NgxRenderingEngine } from '../NgxRenderingEngine';
import { toAngularRoutes } from '../routes';
import { RouteKeys, uiGuardOf, uiguard, uipage, uiPageOf, uiroutes } from '.';

type DecorationRegistryEntry = { decorators?: Set<unknown>; extras?: Set<unknown> };
type DecorationRegistry = Record<string, Record<string, DecorationRegistryEntry>>;

const decorationRegistry = (Decoration as unknown as { decorators: DecorationRegistry }).decorators;

/** Keys mirror `UIDecoratorKeys` from `@decaf-ts/ui-decorators` for the installed package copy. */
const UI_DECORATOR_KEYS = {
  VISIBLE_IF: 'visibleIf',
  HIDE_ON: 'hideOn',
  UI_ELEMENT: UIKeys.ELEMENT,
} as const;

let anonymousVisibilityGateId = 0;

function visibleIfBase(
  predicate: UIVisibilityPredicate | UIVisibilityPredicate[],
  options: { id?: string; kind?: UIVisibilityGateKind } = {}
) {
  const predicates = Array.isArray(predicate) ? predicate : [predicate];
  const kind = options.kind ?? 'show';
  const ids = predicates.map((predicateFn, index) => {
    const base = options.id ?? (predicateFn.name || `visible-if:${++anonymousVisibilityGateId}`);
    return predicates.length === 1 ? base : `${base}:${index}`;
  });
  return (target: object, propertyKey?: string | symbol) => {
    predicates.forEach((predicateFn, index) => {
      appendVisibilityGate(target, ids[index], kind, predicateFn, propertyKey);
    });
  };
}

function visibleIf(
  predicate: UIVisibilityPredicate | UIVisibilityPredicate[],
  options: { id?: string; kind?: UIVisibilityGateKind } = {}
) {
  return Decoration.for(UI_DECORATOR_KEYS.VISIBLE_IF)
    .define({ decorator: visibleIfBase, args: [predicate, options] })
    .apply();
}

function hideOnBase(...operations: string[]) {
  return (target: object, propertyKey?: string | symbol) => {
    visibleIfBase(({ operation }) => !operation || !operations.includes(operation), {
      id: `hideOn:${operations.join(',')}`,
      kind: 'hide',
    })(target, propertyKey);
    if (typeof propertyKey !== 'undefined') {
      propMetadata(getUIAttributeKey(propertyKey.toString(), UIKeys.HIDDEN), operations)(target, propertyKey);
    }
  };
}

function hideOn(...operations: string[]) {
  return Decoration.for(UI_DECORATOR_KEYS.HIDE_ON)
    .define({ decorator: hideOnBase, args: operations })
    .apply();
}

function uielementBase(tag: string | Record<string, unknown>, props?: Record<string, unknown>, serialize = false) {
  return (original: object, propertyKey?: string | symbol) => {
    if (typeof propertyKey === 'undefined') return;
    if (typeof tag === 'object') {
      props = tag;
      tag = '';
    }
    const metadata = {
      tag,
      serialize,
      props: Object.assign({}, props || {}, { name: propertyKey }),
    };
    return propMetadata(getUIAttributeKey(propertyKey.toString(), UIKeys.ELEMENT), metadata)(
      original,
      propertyKey
    );
  };
}

function uielement(tag: string | Record<string, unknown>, props?: Record<string, unknown>, serialize = false) {
  return Decoration.for(UI_DECORATOR_KEYS.UI_ELEMENT)
    .define({ decorator: uielementBase, args: [tag, props, serialize] })
    .apply();
}

function snapshotDecorationRegistry(): DecorationRegistry {
  return Object.fromEntries(
    Object.entries(decorationRegistry).map(([key, flavours]) => [
      key,
      Object.fromEntries(
        Object.entries(flavours).map(([flavour, entry]) => [
          flavour,
          { decorators: entry.decorators, extras: entry.extras },
        ])
      ),
    ])
  );
}

function restoreDecorationRegistry(snapshot: DecorationRegistry): void {
  for (const key of Object.keys(decorationRegistry)) delete decorationRegistry[key];
  for (const [key, flavours] of Object.entries(snapshot)) {
    decorationRegistry[key] = {};
    for (const [flavour, entry] of Object.entries(flavours)) {
      decorationRegistry[key][flavour] = {
        ...(entry.decorators ? { decorators: entry.decorators } : {}),
        ...(entry.extras ? { extras: entry.extras } : {}),
      };
    }
  }
}

function childNames(def: {
  children?: Array<{ props?: Record<string, unknown> }>;
}): string[] | undefined {
  return def.children?.map((child) => child.props?.['name'] as string);
}

const routeOptions = {
  pageComponent: (): Promise<Type<unknown>> => Promise.resolve(class DefaultPage {}),
};

describe('Decoration-API extensions on ui-decorators keys', () => {
  let registrySnapshot: DecorationRegistry;

  beforeEach(() => {
    registrySnapshot = snapshotDecorationRegistry();
  });

  afterEach(() => {
    restoreDecorationRegistry(registrySnapshot);
  });

  it('uielement extension appends a feature-style gate consumed by getVisibilityGates and NgxRenderingEngine', () => {
    const observed: { args: unknown[]; element: unknown; gates: string[] }[] = [];

    Decoration.for(UI_DECORATOR_KEYS.UI_ELEMENT)
      .extend({
        decorator:
          (...args: unknown[]) =>
          (target: object, propertyKey?: string | symbol) => {
            const owner = target.constructor as Constructor<unknown>;
            const prop = String(propertyKey);
            observed.push({
              args,
              element: Metadata.get(owner, getUIAttributeKey(prop, UIKeys.ELEMENT)),
              gates: getVisibilityGates(owner, prop).map((gate) => gate.id),
            });
            appendVisibilityGate(
              target,
              'featureFlag:show:billing:any',
              'show',
              (context: UIVisibilityContext) => context.evaluateFlag?.('billing') === true,
              propertyKey
            );
          },
      })
      .apply();

    const elementProps = { label: 'Billing', type: 'text' };

    @uimodel('ngx-decaf-crud-form')
    @model()
    class BillingModel extends Model {
      @uielement('ngx-decaf-crud-field', elementProps)
      billing!: string;

      constructor(arg?: ModelArg<BillingModel>) {
        super(arg);
      }
    }

    expect(observed).toHaveLength(1);
    expect(observed[0].args[0]).toBe('ngx-decaf-crud-field');
    expect(observed[0].args[1]).toEqual(elementProps);
    expect(observed[0].args[1]).not.toBe(elementProps);
    expect(observed[0].args[2]).toBe(false);
    expect(observed[0].element).toEqual({
      tag: 'ngx-decaf-crud-field',
      serialize: false,
      props: { label: 'Billing', type: 'text', name: 'billing' },
    });
    expect(observed[0].gates).toEqual([]);

    expect(getVisibilityGates(BillingModel, 'billing').map((gate) => gate.id)).toEqual([
      'featureFlag:show:billing:any',
    ]);

    const engine = NgxRenderingEngine.instance();
    const instance = new BillingModel({ billing: 'x' });

    const enabled = engine.getDecorators(instance, {
      operation: OperationKeys.READ,
      evaluateFlag: () => true,
    });
    const enabledField = enabled.children?.find((child) => child.props?.['name'] === 'billing');
    expect(enabledField).toBeDefined();
    expect(enabledField?.props.visibility?.hidden).toBe(false);
    expect(resolveDefinitionVisibility(enabledField as unknown as Record<string, unknown>)).toEqual({
      renderDenied: false,
      isBooleanHidden: false,
      includeHidden: false,
      shouldSkip: false,
      shouldRenderHidden: false,
    });

    const disabled = engine.getDecorators(instance, {
      operation: OperationKeys.READ,
      evaluateFlag: () => false,
    });
    expect(childNames(disabled)).toBeUndefined();
  });

  it('hideOn extension keeps base hide metadata/gates and appends a feature gate read by resolveDefinitionVisibility', () => {
    const observed: { args: unknown[]; hidden: unknown; gates: string[] }[] = [];

    Decoration.for(UI_DECORATOR_KEYS.HIDE_ON)
      .extend({
        decorator:
          (...args: unknown[]) =>
          (target: object, propertyKey?: string | symbol) => {
            const owner = target.constructor as Constructor<unknown>;
            const prop = String(propertyKey);
            observed.push({
              args,
              hidden: Metadata.get(owner, getUIAttributeKey(prop, UIKeys.HIDDEN)),
              gates: getVisibilityGates(owner, prop).map((gate) => gate.id),
            });
            appendVisibilityGate(
              target,
              'featureFlag:show:audit:any',
              'show',
              (context: UIVisibilityContext) => context.evaluateFlag?.('audit') === true,
              propertyKey
            );
          },
      })
      .apply();

    @uimodel('ngx-decaf-crud-form')
    @model()
    class AuditModel extends Model {
      @uielement('ngx-decaf-crud-field', { label: 'Audit', type: 'text' })
      @hideOn(OperationKeys.CREATE)
      audit!: string;

      constructor(arg?: ModelArg<AuditModel>) {
        super(arg);
      }
    }

    expect(observed).toEqual([
      {
        args: [OperationKeys.CREATE],
        hidden: [OperationKeys.CREATE],
        gates: ['hideOn:create'],
      },
    ]);
    expect(getVisibilityGates(AuditModel, 'audit').map((gate) => gate.id)).toEqual([
      'hideOn:create',
      'featureFlag:show:audit:any',
    ]);

    const engine = NgxRenderingEngine.instance();
    const instance = new AuditModel({ audit: 'x' });

    const create = engine.getDecorators(instance, {
      operation: OperationKeys.CREATE,
      evaluateFlag: () => true,
    });
    const createField = create.children?.find((child) => child.props?.['name'] === 'audit');
    expect(createField).toBeDefined();
    expect(createField?.props.visibility?.hidden).toBe(true);
    expect(resolveDefinitionVisibility(createField as unknown as Record<string, unknown>)).toEqual({
      renderDenied: false,
      isBooleanHidden: true,
      includeHidden: false,
      shouldSkip: true,
      shouldRenderHidden: false,
    });

    const update = engine.getDecorators(instance, {
      operation: OperationKeys.UPDATE,
      evaluateFlag: () => true,
    });
    const updateField = update.children?.find((child) => child.props?.['name'] === 'audit');
    expect(updateField?.props.visibility?.hidden).toBe(false);
    expect(resolveDefinitionVisibility(updateField as unknown as Record<string, unknown>).shouldSkip).toBe(false);

    const flagOff = engine.getDecorators(instance, {
      operation: OperationKeys.UPDATE,
      evaluateFlag: () => false,
    });
    expect(childNames(flagOff)).toBeUndefined();
  });

  it('visibleIf extension appends a feature-style gate evaluated by NgxRenderingEngine', () => {
    Decoration.for(UI_DECORATOR_KEYS.VISIBLE_IF)
      .extend({
        decorator:
          (...args: unknown[]) =>
          (target: object, propertyKey?: string | symbol) => {
            void args;
            appendVisibilityGate(
              target,
              'featureFlag:show:reports:any',
              'show',
              (context: UIVisibilityContext) => context.evaluateFlag?.('reports') === true,
              propertyKey
            );
          },
      })
      .apply();

    @uimodel('ngx-decaf-crud-form')
    @model()
    class ReportsModel extends Model {
      @uielement('ngx-decaf-crud-field', { label: 'Reports', type: 'text' })
      @visibleIf(({ operation }) => operation === OperationKeys.READ, { id: 'base-visible' })
      reports!: string;

      constructor(arg?: ModelArg<ReportsModel>) {
        super(arg);
      }
    }

    expect(getVisibilityGates(ReportsModel, 'reports').map((gate) => gate.id)).toEqual([
      'base-visible',
      'featureFlag:show:reports:any',
    ]);

    const engine = NgxRenderingEngine.instance();
    const instance = new ReportsModel({ reports: 'x' });

    const enabled = engine.getDecorators(instance, {
      operation: OperationKeys.READ,
      evaluateFlag: () => true,
    });
    expect(childNames(enabled)).toEqual(['reports']);

    const flagOff = engine.getDecorators(instance, {
      operation: OperationKeys.READ,
      evaluateFlag: () => false,
    });
    expect(childNames(flagOff)).toBeUndefined();

    const baseDenied = engine.getDecorators(instance, {
      operation: OperationKeys.UPDATE,
      evaluateFlag: () => true,
    });
    expect(childNames(baseDenied)).toBeUndefined();
  });
});

describe('Decoration-API extensions on route decorators', () => {
  let registrySnapshot: DecorationRegistry;

  beforeEach(() => {
    registrySnapshot = snapshotDecorationRegistry();
  });

  afterEach(() => {
    restoreDecorationRegistry(registrySnapshot);
  });

  it('uipage extension appends route metadata read by toAngularRoutes', () => {
    const observed: { args: unknown[]; base: unknown }[] = [];

    Decoration.for(RouteKeys.PAGE)
      .extend({
        decorator:
          (...args: unknown[]) =>
          (target: object, propertyKey?: string | symbol) => {
            if (propertyKey === undefined) return;
            const owner = target.constructor as Constructor<unknown>;
            const prop = String(propertyKey);
            const base = uiPageOf(owner, prop);
            observed.push({ args, base });
            const rawData = base?.['data'];
            const existingData =
              rawData && typeof rawData === 'object'
                ? (rawData as Record<string, unknown>)
                : {};
            propMetadata(getUIAttributeKey(prop, RouteKeys.PAGE), {
              ...(base ?? {}),
              title: 'extension-title',
              data: { ...existingData, source: 'extension' },
            })(target, propertyKey);
          },
      })
      .apply();

    const pageConfig = { path: 'billing' };

    @uiroutes()
    class ExtendedPageRoutes {
      @uipage(pageConfig)
      billing!: unknown;
    }

    expect(observed).toHaveLength(1);
    expect(observed[0].args[0]).toEqual(pageConfig);
    expect(observed[0].args[0]).not.toBe(pageConfig);
    expect(observed[0].base).toEqual({ path: 'billing' });
    expect(uiPageOf(ExtendedPageRoutes, 'billing')).toEqual({
      path: 'billing',
      title: 'extension-title',
      data: { source: 'extension' },
    });

    const routes = toAngularRoutes(ExtendedPageRoutes, routeOptions);
    expect(routes).toHaveLength(1);
    expect(routes[0].path).toBe('billing');
    expect(routes[0].title).toBe('extension-title');
    expect(routes[0].data?.['source']).toBe('extension');
    expect(routes[0].data?.['title']).toBe('extension-title');
  });

  it('uiguard extension appends guard props read by toAngularRoutes', () => {
    const observed: { args: unknown[]; base: unknown }[] = [];

    Decoration.for(RouteKeys.GUARD)
      .extend({
        decorator:
          (...args: unknown[]) =>
          (target: object, propertyKey?: string | symbol) => {
            if (propertyKey === undefined) return;
            const owner = target.constructor as Constructor<unknown>;
            const prop = String(propertyKey);
            const base = uiGuardOf(owner, prop);
            observed.push({ args, base });
            propMetadata(getUIAttributeKey(prop, RouteKeys.GUARD), {
              ...(base ?? {}),
              props: {
                ...(base?.props ?? {}),
                feature: 'billing',
                roles: ['billing-admin'],
              },
              inheritKeys: base?.inheritKeys ?? true,
            })(target, propertyKey);
          },
      })
      .apply();

    const guardConfig = { requires: 'base.read' };

    @uiroutes()
    class ExtendedGuardRoutes {
      @uipage({ path: 'secure' })
      @uiguard(guardConfig, false)
      secure!: unknown;
    }

    expect(observed).toHaveLength(1);
    expect(observed[0].args[0]).toEqual(guardConfig);
    expect(observed[0].args[0]).not.toBe(guardConfig);
    expect(observed[0].args[1]).toBe(false);
    expect(observed[0].args[2]).toEqual({});
    expect(observed[0].base).toEqual({
      props: { requires: 'base.read' },
      inheritKeys: false,
    });
    expect(uiGuardOf(ExtendedGuardRoutes, 'secure')).toEqual({
      props: { requires: 'base.read', feature: 'billing', roles: ['billing-admin'] },
      inheritKeys: false,
    });

    const routes = toAngularRoutes(ExtendedGuardRoutes, routeOptions);
    expect(routes).toHaveLength(1);
    expect(routes[0].path).toBe('secure');
    const route = routes[0] as unknown as Record<string, unknown>;
    expect(route['requires']).toBe('base.read');
    expect(route['feature']).toBe('billing');
    expect(route['roles']).toEqual(['billing-admin']);
  });
});
