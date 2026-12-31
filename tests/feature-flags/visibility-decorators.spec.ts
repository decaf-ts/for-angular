/**
 * @module tests/feature-flags/visibility-decorators
 * @description Library-level UI visibility/rendering control with the real feature-flag
 * decorators and an isolated `FeatureFlagRuntime` per test. Covers property show/render-remove
 * gates (`@featureFlag`, `@featureRender`, `@featureHide`), class-level gating with live refresh,
 * stacked decorators, composed `any`/`all` rules, Decoration-API extension of existing UI
 * decorators in both declaration orders, route decorator stacking, and preservation of base
 * `@hideFor`/`@renderIf`/`@hideOn` semantics.
 */
import type { Type } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Decoration, Metadata } from '@decaf-ts/decoration';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import {
  FEATURE_FLAG_EXTENSION_KEYS,
  FeatureFlagRuntime,
  InMemoryFeatureFlagProvider,
  featureFlag,
  featureHide,
  featureRender,
  registerFeatureFlagDecoratorExtensions,
} from '@decaf-ts/integrations/feature-flags';
import {
  UIDecoratorKeys,
  UIKeys,
  getUIAttributeKey,
  getVisibilityGates,
  hideFor,
  hideOn,
  renderIf,
  resolveTargetVisibility,
  uielement,
  uimodel,
  visibleIf,
  type UIVisibilityContext,
} from '@decaf-ts/ui-decorators';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NgxRenderingEngine } from '../../src/lib/engine/NgxRenderingEngine';
import { toAngularRoutes } from '../../src/lib/engine/routes';
import { RouteKeys, uiGuardOf, uiguard, uipage, uiPageOf, uiroutes } from '../../src/lib/engine/uidecorators';
import { resolveDefinitionVisibility } from '../../src/lib/shared/helpers';

type DecorationRegistryEntry = { decorators?: Set<unknown>; extras?: Set<unknown> };
type DecorationRegistry = Record<string, Record<string, DecorationRegistryEntry>>;

const decorationRegistry = (Decoration as unknown as { decorators: DecorationRegistry }).decorators;

const elementProps = { label: 'Field', type: 'text' } as const;

const routeOptions = {
  pageComponent: (): Promise<Type<unknown>> => Promise.resolve(class DefaultPage {}),
};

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

function extensionCount(key: string): number {
  return decorationRegistry?.[key]?.[Decoration.defaultFlavour]?.extras?.size ?? 0;
}

async function configureFlags(flags: Record<string, boolean>): Promise<InMemoryFeatureFlagProvider> {
  const provider = new InMemoryFeatureFlagProvider({ ...flags });
  await FeatureFlagRuntime.configure({ provider, keys: Object.keys(flags) });
  return provider;
}

function childNames(def: { children?: Array<{ props?: Record<string, unknown> }> }): string[] | undefined {
  return def.children?.map((child) => child.props?.['name'] as string);
}

function childNamed(
  def: { children?: Array<{ props?: Record<string, unknown> }> },
  name: string
): { props?: Record<string, unknown>; renderSatisfied?: boolean } | undefined {
  return def.children?.find((child) => child.props?.['name'] === name) as
    { props?: Record<string, unknown>; renderSatisfied?: boolean } | undefined;
}

function gateIds(owner: object, prop: string): string[] {
  return getVisibilityGates(owner, prop).map((gate) => gate.id);
}

function featureGateIds(owner: object, prop: string): string[] {
  return gateIds(owner, prop)
    .filter((id) => id.startsWith('featureFlag:'))
    .sort();
}

function elementMetadata(owner: object, prop: string): unknown {
  return Metadata.get(owner as never, getUIAttributeKey(prop, UIKeys.ELEMENT));
}

function expectedElementMetadata(prop: string): unknown {
  return {
    tag: 'ngx-decaf-crud-field',
    serialize: false,
    props: { ...elementProps, name: prop },
  };
}

function propertyVisibility(owner: object, prop: string, operation: OperationKeys = OperationKeys.READ) {
  const context: UIVisibilityContext = {
    target: owner,
    property: prop,
    operation: operation as UIVisibilityContext['operation'],
    namespaces: new Set<string>(),
    globalProps: { operation },
  };
  const resolution = resolveTargetVisibility(owner, prop, context);
  return {
    resolution,
    definition: resolveDefinitionVisibility({
      renderSatisfied: resolution.renderSatisfied,
      props: { hidden: !resolution.hideSatisfied },
    }),
  };
}

function routeWithoutLoader(route: unknown): Record<string, unknown> {
  const { loadComponent: _loadComponent, ...rest } = route as Record<string, unknown>;
  return rest;
}

/* -------------------------------------------------------------------------- */
/* Models                                                                     */
/* -------------------------------------------------------------------------- */

@uimodel('ngx-decaf-crud-form')
@model()
class PropertyGateForwardModel extends Model {
  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag('billing')
  billing!: string;

  @uielement('ngx-decaf-crud-field', elementProps)
  @featureRender('renderFlag')
  rendered!: string;

  @uielement('ngx-decaf-crud-field', elementProps)
  @featureHide('hideFlag')
  hideAlias!: string;

  constructor(arg?: ModelArg<PropertyGateForwardModel>) {
    super(arg);
  }
}

@uimodel('ngx-decaf-crud-form')
@model()
class PropertyGateReverseModel extends Model {
  @featureFlag('billing')
  @uielement('ngx-decaf-crud-field', elementProps)
  billing!: string;

  @featureRender('renderFlag')
  @uielement('ngx-decaf-crud-field', elementProps)
  rendered!: string;

  @featureHide('hideFlag')
  @uielement('ngx-decaf-crud-field', elementProps)
  hideAlias!: string;

  constructor(arg?: ModelArg<PropertyGateReverseModel>) {
    super(arg);
  }
}

@uimodel('ngx-decaf-crud-form')
@model()
class StackedOrderAModel extends Model {
  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag('alpha')
  @featureFlag('beta')
  secret!: string;

  constructor(arg?: ModelArg<StackedOrderAModel>) {
    super(arg);
  }
}

@uimodel('ngx-decaf-crud-form')
@model()
class StackedOrderBModel extends Model {
  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag('beta')
  @featureFlag('alpha')
  secret!: string;

  constructor(arg?: ModelArg<StackedOrderBModel>) {
    super(arg);
  }
}

@uimodel('ngx-decaf-crud-form')
@model()
class ComposedAnyModel extends Model {
  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag({ match: 'any' }, 'composeA', 'composeB')
  composed!: string;

  constructor(arg?: ModelArg<ComposedAnyModel>) {
    super(arg);
  }
}

@uimodel('ngx-decaf-crud-form')
@model()
class ComposedAllModel extends Model {
  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag({ match: 'all' }, 'composeA', 'composeB')
  composed!: string;

  constructor(arg?: ModelArg<ComposedAllModel>) {
    super(arg);
  }
}

@uimodel('ngx-decaf-crud-form')
@model()
class ExtensionOrderModel extends Model {
  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag('extFlag')
  uiFeatureFirst!: string;

  @featureFlag('extFlag')
  @uielement('ngx-decaf-crud-field', elementProps)
  uiElementFirst!: string;

  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag('extFlag')
  @hideOn(OperationKeys.CREATE)
  hideOnFeatureFirst!: string;

  @hideOn(OperationKeys.CREATE)
  @featureFlag('extFlag')
  @uielement('ngx-decaf-crud-field', elementProps)
  hideOnDecoratorFirst!: string;

  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag('extFlag')
  @visibleIf(() => true, { id: 'base-visible' })
  visibleIfFeatureFirst!: string;

  @visibleIf(() => true, { id: 'base-visible' })
  @featureFlag('extFlag')
  @uielement('ngx-decaf-crud-field', elementProps)
  visibleIfDecoratorFirst!: string;

  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag('extFlag')
  @renderIf('tenant:a')
  renderIfFeatureFirst!: string;

  @renderIf('tenant:a')
  @featureFlag('extFlag')
  @uielement('ngx-decaf-crud-field', elementProps)
  renderIfDecoratorFirst!: string;

  constructor(arg?: ModelArg<ExtensionOrderModel>) {
    super(arg);
  }
}

@uimodel('ngx-decaf-crud-form')
@model()
class ExtensionControlModel extends Model {
  @uielement('ngx-decaf-crud-field', elementProps)
  elementOnly!: string;

  @uielement('ngx-decaf-crud-field', elementProps)
  @hideOn(OperationKeys.CREATE)
  hideOnOnly!: string;

  @uielement('ngx-decaf-crud-field', elementProps)
  @visibleIf(() => true, { id: 'base-visible' })
  visibleIfOnly!: string;

  @uielement('ngx-decaf-crud-field', elementProps)
  @renderIf('tenant:a')
  renderIfOnly!: string;

  constructor(arg?: ModelArg<ExtensionControlModel>) {
    super(arg);
  }
}

@uimodel('ngx-decaf-crud-form')
@model()
class BaseSemanticsModel extends Model {
  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag('semFlag')
  @hideFor('tenant:a')
  hiddenForTenant!: string;

  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag('semFlag')
  @renderIf('tenant:a')
  shownForTenant!: string;

  @uielement('ngx-decaf-crud-field', elementProps)
  @featureFlag('semFlag')
  @hideOn(OperationKeys.CREATE)
  hiddenOnCreate!: string;

  constructor(arg?: ModelArg<BaseSemanticsModel>) {
    super(arg);
  }
}

@uiroutes()
class ControlPageRoutes {
  @uipage({ path: 'billing', title: 'Billing' })
  billing!: unknown;
}

@uiroutes()
class FeatureBeforePageRoutes {
  @featureFlag('routePageFeature')
  @uipage({ path: 'billing', title: 'Billing' })
  billing!: unknown;
}

@uiroutes()
class PageBeforeFeatureRoutes {
  @uipage({ path: 'billing', title: 'Billing' })
  @featureFlag('routePageFeature')
  billing!: unknown;
}

@uiroutes()
class ControlGuardRoutes {
  @uipage({ path: 'secure', title: 'Secure' })
  @uiguard({ requires: 'base.read', roles: ['admin'] }, false)
  secure!: unknown;
}

@uiroutes()
class FeatureBeforeGuardRoutes {
  @featureFlag('routeGuardFeature')
  @uipage({ path: 'secure', title: 'Secure' })
  @uiguard({ requires: 'base.read', roles: ['admin'] }, false)
  secure!: unknown;
}

@uiroutes()
class GuardBeforeFeatureRoutes {
  @uipage({ path: 'secure', title: 'Secure' })
  @uiguard({ requires: 'base.read', roles: ['admin'] }, false)
  @featureFlag('routeGuardFeature')
  secure!: unknown;
}

/* -------------------------------------------------------------------------- */
/* Tests                                                                      */
/* -------------------------------------------------------------------------- */

describe('for-angular library visibility control with real feature-flag decorators', () => {
  let registrySnapshot: DecorationRegistry;

  beforeEach(() => {
    registrySnapshot = snapshotDecorationRegistry();
    FeatureFlagRuntime.reset();
  });

  afterEach(() => {
    FeatureFlagRuntime.reset();
    restoreDecorationRegistry(registrySnapshot);
  });

  describe('property show and render-remove gates', () => {
    const cases = [
      {
        name: 'feature decorator before uielement in declaration order',
        model: PropertyGateForwardModel,
      },
      {
        name: 'uielement before feature decorator in declaration order',
        model: PropertyGateReverseModel,
      },
    ];

    for (const { name, model: ModelClass } of cases) {
      it(`${name}: @featureFlag, @featureRender and @featureHide show when enabled and remove when disabled`, async () => {
        const provider = await configureFlags({
          billing: true,
          renderFlag: true,
          hideFlag: true,
        });
        const engine = NgxRenderingEngine.instance();
        const instance = new ModelClass({ billing: 'b', rendered: 'r', hideAlias: 'h' });

        expect(featureGateIds(ModelClass, 'billing')).toEqual(['featureFlag:show:billing:any']);
        expect(featureGateIds(ModelClass, 'rendered')).toEqual(['featureFlag:show:renderFlag:any']);
        expect(featureGateIds(ModelClass, 'hideAlias')).toEqual(['featureFlag:show:hideFlag:any']);

        expect(elementMetadata(ModelClass, 'billing')).toEqual(expectedElementMetadata('billing'));
        expect(elementMetadata(ModelClass, 'rendered')).toEqual(expectedElementMetadata('rendered'));
        expect(elementMetadata(ModelClass, 'hideAlias')).toEqual(expectedElementMetadata('hideAlias'));

        for (const prop of ['billing', 'rendered', 'hideAlias']) {
          expect(getVisibilityGates(ModelClass, prop).map((gate) => gate.kind)).toEqual(['show']);
        }

        const enabled = engine.getDecorators(instance, { operation: OperationKeys.READ });
        expect(childNames(enabled)).toEqual(['billing', 'rendered', 'hideAlias']);
        for (const prop of ['billing', 'rendered', 'hideAlias']) {
          const child = childNamed(enabled, prop);
          expect(child, prop).toBeDefined();
          expect(child?.props?.['visibility']).toEqual({ hidden: false });
          expect(resolveDefinitionVisibility(child as unknown as Record<string, unknown>)).toEqual({
            renderDenied: false,
            isBooleanHidden: false,
            includeHidden: false,
            shouldSkip: false,
            shouldRenderHidden: false,
          });
        }

        provider.setFlags({ billing: false, renderFlag: false, hideFlag: false });
        await FeatureFlagRuntime.refresh();

        for (const prop of ['billing', 'rendered', 'hideAlias']) {
          const { resolution, definition } = propertyVisibility(ModelClass, prop);
          expect(resolution.renderSatisfied, prop).toBe(false);
          expect(definition, prop).toMatchObject({ renderDenied: true, shouldSkip: true });
        }

        const disabled = engine.getDecorators(instance, { operation: OperationKeys.READ });
        expect(childNames(disabled)).toBeUndefined();

        const includeHidden = engine.getDecorators(instance, {
          operation: OperationKeys.READ,
          includeHidden: true,
        });
        expect(childNames(includeHidden)).toBeUndefined();
      });

      it(`${name}: @featureHide is a render-remove show gate, never boolean-hidden`, async () => {
        const provider = await configureFlags({ hideFlag: true });
        const engine = NgxRenderingEngine.instance();
        const instance = new ModelClass({ hideAlias: 'h' });

        const gates = getVisibilityGates(ModelClass, 'hideAlias');
        expect(gates).toHaveLength(1);
        expect(gates[0]).toMatchObject({ id: 'featureFlag:show:hideFlag:any', kind: 'show' });
        expect(gates.some((gate) => gate.kind === 'hide')).toBe(false);
        expect(Metadata.get(ModelClass as never, getUIAttributeKey('hideAlias', UIKeys.HIDDEN))).toBeUndefined();

        const enabled = engine.getDecorators(instance, { operation: OperationKeys.READ });
        const field = childNamed(enabled, 'hideAlias');
        expect(field?.props?.['visibility']).toEqual({ hidden: false });
        expect(resolveDefinitionVisibility(field as unknown as Record<string, unknown>)).toEqual({
          renderDenied: false,
          isBooleanHidden: false,
          includeHidden: false,
          shouldSkip: false,
          shouldRenderHidden: false,
        });

        provider.setFlag('hideFlag', false);
        await FeatureFlagRuntime.refresh();

        const hidden = engine.getDecorators(instance, {
          operation: OperationKeys.READ,
          includeHidden: true,
        });
        expect(childNames(hidden)).toBeUndefined();
      });
    }
  });

  describe('class-level @featureFlag', () => {
    it('denies the whole model when off and re-evaluates on the next render after refresh()', async () => {
      @featureFlag('billingFeature')
      @uimodel('ngx-decaf-crud-form')
      @model()
      class ClassGatedModel extends Model {
        @uielement('ngx-decaf-crud-field', elementProps)
        name!: string;

        constructor(arg?: ModelArg<ClassGatedModel>) {
          super(arg);
        }
      }

      const provider = await configureFlags({ billingFeature: false });
      const engine = NgxRenderingEngine.instance();
      const instance = new ClassGatedModel({ name: 'x' });

      expect(getVisibilityGates(ClassGatedModel).map((gate) => gate.id)).toEqual([
        'featureFlag:show:billingFeature:any',
      ]);

      const denied = engine.getDecorators(instance, { operation: OperationKeys.READ });
      expect(denied.renderSatisfied).toBe(false);
      expect(childNames(denied)).toBeUndefined();
      expect(resolveDefinitionVisibility(denied as unknown as Record<string, unknown>)).toEqual({
        renderDenied: true,
        isBooleanHidden: false,
        includeHidden: false,
        shouldSkip: true,
        shouldRenderHidden: false,
      });

      provider.setFlag('billingFeature', true);
      await FeatureFlagRuntime.refresh();

      const allowed = engine.getDecorators(instance, { operation: OperationKeys.READ });
      expect(allowed.renderSatisfied).not.toBe(false);
      expect(childNames(allowed)).toEqual(['name']);
      expect(resolveDefinitionVisibility(allowed as unknown as Record<string, unknown>)).toMatchObject({
        renderDenied: false,
        shouldSkip: false,
      });

      provider.setFlag('billingFeature', false);
      await FeatureFlagRuntime.refresh();

      const deniedAgain = engine.getDecorators(instance, { operation: OperationKeys.READ });
      expect(deniedAgain.renderSatisfied).toBe(false);
      expect(childNames(deniedAgain)).toBeUndefined();
    });
  });

  describe('stacked @featureFlag decorators', () => {
    it('ANDs all flags across both declaration orders and all four flag combinations', async () => {
      const provider = await configureFlags({ alpha: false, beta: false });
      const engine = NgxRenderingEngine.instance();
      const orderA = new StackedOrderAModel({ secret: 'x' });
      const orderB = new StackedOrderBModel({ secret: 'x' });

      expect(featureGateIds(StackedOrderAModel, 'secret')).toEqual([
        'featureFlag:show:alpha:any',
        'featureFlag:show:beta:any',
      ]);
      expect(featureGateIds(StackedOrderBModel, 'secret')).toEqual([
        'featureFlag:show:alpha:any',
        'featureFlag:show:beta:any',
      ]);

      const combinations = [
        { alpha: false, beta: false, visible: false },
        { alpha: false, beta: true, visible: false },
        { alpha: true, beta: false, visible: false },
        { alpha: true, beta: true, visible: true },
      ];

      for (const combination of combinations) {
        provider.setFlags({ alpha: combination.alpha, beta: combination.beta });
        await FeatureFlagRuntime.refresh();

        for (const [label, model, instance] of [
          ['order A', StackedOrderAModel, orderA],
          ['order B', StackedOrderBModel, orderB],
        ] as const) {
          const def = engine.getDecorators(instance, { operation: OperationKeys.READ });
          expect(Boolean(childNamed(def, 'secret')), `${label} ${combination.alpha}/${combination.beta}`).toBe(
            combination.visible
          );
          const { resolution } = propertyVisibility(model, 'secret');
          expect(resolution.renderSatisfied).toBe(combination.visible);
        }
      }
    });
  });

  describe('composed match rules', () => {
    it('evaluates the full truth table for match: any and match: all', async () => {
      const provider = await configureFlags({ composeA: false, composeB: false });
      const engine = NgxRenderingEngine.instance();
      const anyInstance = new ComposedAnyModel({ composed: 'x' });
      const allInstance = new ComposedAllModel({ composed: 'x' });

      expect(featureGateIds(ComposedAnyModel, 'composed')).toEqual(['featureFlag:show:composeA,composeB:any']);
      expect(featureGateIds(ComposedAllModel, 'composed')).toEqual(['featureFlag:show:composeA,composeB:all']);

      const combinations = [
        { a: false, b: false, any: false, all: false },
        { a: false, b: true, any: true, all: false },
        { a: true, b: false, any: true, all: false },
        { a: true, b: true, any: true, all: true },
      ];

      for (const combination of combinations) {
        provider.setFlags({ composeA: combination.a, composeB: combination.b });
        await FeatureFlagRuntime.refresh();

        const anyDef = engine.getDecorators(anyInstance, { operation: OperationKeys.READ });
        const allDef = engine.getDecorators(allInstance, { operation: OperationKeys.READ });
        expect(Boolean(childNamed(anyDef, 'composed')), `any ${combination.a}/${combination.b}`).toBe(combination.any);
        expect(Boolean(childNamed(allDef, 'composed')), `all ${combination.a}/${combination.b}`).toBe(combination.all);
      }
    });
  });

  describe('Decoration-API extension of existing decorators', () => {
    it('yields identical feature gates and preserves base metadata/gates in both orders', async () => {
      await configureFlags({ extFlag: true });

      const featureId = 'featureFlag:show:extFlag:any';
      const featureGate = featureGateIds(ExtensionOrderModel, 'uiFeatureFirst');
      expect(featureGate).toEqual([featureId]);

      for (const pair of [
        ['uiFeatureFirst', 'uiElementFirst'],
        ['hideOnFeatureFirst', 'hideOnDecoratorFirst'],
        ['visibleIfFeatureFirst', 'visibleIfDecoratorFirst'],
        ['renderIfFeatureFirst', 'renderIfDecoratorFirst'],
      ] as const) {
        expect(featureGateIds(ExtensionOrderModel, pair[0]), pair[0]).toEqual(featureGate);
        expect(featureGateIds(ExtensionOrderModel, pair[1]), pair[1]).toEqual(featureGate);
      }

      // @uielement metadata is identical in both orders and unchanged from the unextended control.
      const elementShape = (metadata: unknown) => {
        const { props, ...rest } = metadata as {
          props: Record<string, unknown>;
          [key: string]: unknown;
        };
        const { name: _name, ...shapeProps } = props;
        return { ...rest, props: shapeProps };
      };
      for (const prop of ['uiFeatureFirst', 'uiElementFirst']) {
        expect(elementMetadata(ExtensionOrderModel, prop), prop).toEqual(expectedElementMetadata(prop));
        expect(elementShape(elementMetadata(ExtensionOrderModel, prop)), prop).toEqual(
          elementShape(elementMetadata(ExtensionControlModel, 'elementOnly'))
        );
      }

      // @hideOn keeps its hidden metadata and base gate in both orders.
      for (const prop of ['hideOnFeatureFirst', 'hideOnDecoratorFirst']) {
        expect(Metadata.get(ExtensionOrderModel as never, getUIAttributeKey(prop, UIKeys.HIDDEN)), prop).toEqual([
          OperationKeys.CREATE,
        ]);
        expect(gateIds(ExtensionOrderModel, prop).slice().sort(), prop).toEqual(
          ['featureFlag:show:extFlag:any', 'hideOn:create'].sort()
        );
      }

      // @visibleIf keeps its base gate in both orders.
      for (const prop of ['visibleIfFeatureFirst', 'visibleIfDecoratorFirst']) {
        expect(gateIds(ExtensionOrderModel, prop).slice().sort(), prop).toEqual(['base-visible', featureId].sort());
      }

      // @renderIf keeps its namespace metadata and base gate in both orders.
      for (const prop of ['renderIfFeatureFirst', 'renderIfDecoratorFirst']) {
        expect(Metadata.get(ExtensionOrderModel as never, getUIAttributeKey(prop, UIKeys.SHOW_FOR)), prop).toEqual([
          'tenant:a',
        ]);
        expect(gateIds(ExtensionOrderModel, prop).slice().sort(), prop).toEqual(['showFor:tenant:a', featureId].sort());
      }

      // Extension is a no-op when the model carries no feature-flag metadata.
      for (const prop of ['elementOnly', 'hideOnOnly', 'visibleIfOnly', 'renderIfOnly']) {
        expect(featureGateIds(ExtensionControlModel, prop), prop).toEqual([]);
      }
      expect(gateIds(ExtensionControlModel, 'elementOnly')).toEqual([]);
      expect(gateIds(ExtensionControlModel, 'hideOnOnly')).toEqual(['hideOn:create']);
      expect(gateIds(ExtensionControlModel, 'visibleIfOnly')).toEqual(['base-visible']);
      expect(gateIds(ExtensionControlModel, 'renderIfOnly')).toEqual(['showFor:tenant:a']);

      expect(elementShape(elementMetadata(ExtensionOrderModel, 'uiElementFirst'))).toEqual(
        elementShape(elementMetadata(ExtensionControlModel, 'elementOnly'))
      );
      expect(
        Metadata.get(ExtensionOrderModel as never, getUIAttributeKey('hideOnDecoratorFirst', UIKeys.HIDDEN))
      ).toEqual(Metadata.get(ExtensionControlModel as never, getUIAttributeKey('hideOnOnly', UIKeys.HIDDEN)));
      expect(
        Metadata.get(ExtensionOrderModel as never, getUIAttributeKey('renderIfFeatureFirst', UIKeys.SHOW_FOR))
      ).toEqual(Metadata.get(ExtensionControlModel as never, getUIAttributeKey('renderIfOnly', UIKeys.SHOW_FOR)));
    });

    it('registers the 8 UI decorator keys plus uiguard and is idempotent across calls and imports', async () => {
      const expectedKeys = [
        UIDecoratorKeys.VISIBLE_IF,
        UIDecoratorKeys.HIDE_ON,
        UIDecoratorKeys.HIDE_FOR,
        UIDecoratorKeys.SHOW_FOR,
        UIDecoratorKeys.RENDER_IF,
        UIDecoratorKeys.UI_ELEMENT,
        UIDecoratorKeys.UI_PROP,
        UIDecoratorKeys.UI_CHILD,
        RouteKeys.GUARD,
      ];

      for (const key of expectedKeys) {
        expect(FEATURE_FLAG_EXTENSION_KEYS, key).toContain(key);
      }
      expect(expectedKeys).toContain('uiguard');
      expect(new Set(expectedKeys).size).toBe(9);

      const before = Object.fromEntries(FEATURE_FLAG_EXTENSION_KEYS.map((key) => [key, extensionCount(key)]));
      for (const key of expectedKeys) {
        expect(before[key], key).toBeGreaterThanOrEqual(1);
      }

      const module = await import('@decaf-ts/integrations/feature-flags');
      expect(module.FEATURE_FLAG_EXTENSION_KEYS).toBe(FEATURE_FLAG_EXTENSION_KEYS);
      registerFeatureFlagDecoratorExtensions();
      registerFeatureFlagDecoratorExtensions();

      const after = Object.fromEntries(FEATURE_FLAG_EXTENSION_KEYS.map((key) => [key, extensionCount(key)]));
      expect(after).toEqual(before);
    });

    it('keeps @hideFor, @renderIf and @hideOn semantics intact alongside feature gates', async () => {
      const provider = await configureFlags({ semFlag: true });
      const engine = NgxRenderingEngine.instance();
      const instance = new BaseSemanticsModel({
        hiddenForTenant: 'x',
        shownForTenant: 'y',
        hiddenOnCreate: 'z',
      });

      expect(gateIds(BaseSemanticsModel, 'hiddenForTenant')).toEqual([
        'hideFor:tenant:a',
        'featureFlag:show:semFlag:any',
      ]);
      expect(gateIds(BaseSemanticsModel, 'shownForTenant')).toEqual([
        'showFor:tenant:a',
        'featureFlag:show:semFlag:any',
      ]);
      expect(gateIds(BaseSemanticsModel, 'hiddenOnCreate')).toEqual(['hideOn:create', 'featureFlag:show:semFlag:any']);

      const tenantA = engine.getDecorators(instance, {
        operation: OperationKeys.READ,
        namespace: 'tenant:a',
      });
      expect(childNamed(tenantA, 'hiddenForTenant')?.props?.['visibility']).toEqual({ hidden: true });
      expect(childNamed(tenantA, 'shownForTenant')?.props?.['visibility']).toEqual({ hidden: false });
      expect(childNamed(tenantA, 'hiddenOnCreate')?.props?.['visibility']).toEqual({ hidden: false });

      const tenantB = engine.getDecorators(instance, {
        operation: OperationKeys.READ,
        namespace: 'tenant:b',
      });
      expect(childNamed(tenantB, 'hiddenForTenant')?.props?.['visibility']).toEqual({ hidden: false });
      expect(childNamed(tenantB, 'shownForTenant')).toBeUndefined();
      expect(childNamed(tenantB, 'hiddenOnCreate')?.props?.['visibility']).toEqual({ hidden: false });

      const create = engine.getDecorators(instance, {
        operation: OperationKeys.CREATE,
        namespace: 'tenant:b',
      });
      expect(childNamed(create, 'hiddenForTenant')?.props?.['visibility']).toEqual({ hidden: false });
      expect(childNamed(create, 'shownForTenant')).toBeUndefined();
      expect(childNamed(create, 'hiddenOnCreate')?.props?.['visibility']).toEqual({ hidden: true });

      provider.setFlag('semFlag', false);
      await FeatureFlagRuntime.refresh();

      const featureOff = engine.getDecorators(instance, {
        operation: OperationKeys.READ,
        namespace: 'tenant:b',
        includeHidden: true,
      });
      expect(childNames(featureOff)).toBeUndefined();
    });
  });

  describe('route decorator stacking with @featureFlag', () => {
    it('stacks @uipage and @featureFlag in both orders without changing page metadata or routes', async () => {
      await configureFlags({ routePageFeature: true });

      const controlPage = uiPageOf(ControlPageRoutes, 'billing');
      expect(controlPage).toEqual({ path: 'billing', title: 'Billing' });
      const controlRoutes = toAngularRoutes(ControlPageRoutes, routeOptions).map(routeWithoutLoader);

      for (const [label, Routes] of [
        ['featureFlag before uipage', FeatureBeforePageRoutes],
        ['uipage before featureFlag', PageBeforeFeatureRoutes],
      ] as const) {
        expect(uiPageOf(Routes, 'billing'), label).toEqual(controlPage);
        expect(featureGateIds(Routes, 'billing'), label).toEqual(['featureFlag:show:routePageFeature:any']);

        const routes = toAngularRoutes(Routes, routeOptions);
        expect(routes, label).toHaveLength(1);
        expect(routes[0].path, label).toBe('billing');
        expect(routes.map(routeWithoutLoader), label).toEqual(controlRoutes);
      }
    });

    it('stacks @uiguard and @featureFlag in both orders without changing guard metadata or routes', async () => {
      await configureFlags({ routeGuardFeature: true });

      const controlGuard = uiGuardOf(ControlGuardRoutes, 'secure');
      expect(controlGuard).toEqual({
        props: { requires: 'base.read', roles: ['admin'] },
        inheritKeys: false,
      });
      const controlPage = uiPageOf(ControlGuardRoutes, 'secure');
      const controlRoutes = toAngularRoutes(ControlGuardRoutes, routeOptions).map(routeWithoutLoader);

      for (const [label, Routes] of [
        ['featureFlag before uiguard', FeatureBeforeGuardRoutes],
        ['uiguard before featureFlag', GuardBeforeFeatureRoutes],
      ] as const) {
        expect(uiGuardOf(Routes, 'secure'), label).toEqual(controlGuard);
        expect(uiPageOf(Routes, 'secure'), label).toEqual(controlPage);
        expect(featureGateIds(Routes, 'secure'), label).toEqual(['featureFlag:show:routeGuardFeature:any']);

        const routes = toAngularRoutes(Routes, routeOptions);
        expect(routes, label).toHaveLength(1);
        expect(routes[0].path, label).toBe('secure');
        expect((routes[0] as unknown as Record<string, unknown>)['requires'], label).toBe('base.read');
        expect((routes[0] as unknown as Record<string, unknown>)['roles'], label).toEqual(['admin']);
        expect((routes[0] as unknown as Record<string, unknown>)['featureFlag'], label).toBeUndefined();
        expect(
          ((routes[0] as unknown as Record<string, unknown>)['data'] as Record<string, unknown> | undefined)?.[
            'featureFlag'
          ],
          label
        ).toBeUndefined();
        expect(routes.map(routeWithoutLoader), label).toEqual(controlRoutes);
      }

      // Control route carries no feature gate; feature-flag metadata stays out of app-rule props.
      expect(getVisibilityGates(ControlGuardRoutes, 'secure')).toEqual([]);
      expect(getVisibilityGates(ControlPageRoutes, 'billing')).toEqual([]);
    });
  });
});
