/**
 * @module lib/engine/contract/uidecorators-package-adoption-contract.spec
 * @description Contract for the adoption of `@decaf-ts/ui-decorators` route and model decorators.
 * @summary Proves that the local route readers and route transformation read the exact metadata
 * keys the installed package decorators write, that the local decorators delegate to the package,
 * and that the local model readers delegate to the package `Model` statics.
 */
import { Model, model, type ModelArg } from '@decaf-ts/decorator-validation';
import {
  ActionRoles as PackageActionRoles,
  DEFAULT_INHERIT_KEYS as PackageDefaultInheritKeys,
  RouteActivationHandlerKeys as PackageRouteActivationHandlerKeys,
  RouteKeys as PackageRouteKeys,
  parseValueByType,
  uicanactivate as packageUicanactivate,
  uielement,
  uiguard as packageUiguard,
  uilistmodel,
  uimodel,
  uipage as packageUipage,
  uiroutes as packageUiroutes,
} from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../NgxRenderingEngine';
import { toAngularRoutes } from '../routes';
import * as local from '../uidecorators';
import {
  ActionRoles,
  DEFAULT_INHERIT_KEYS,
  RouteActivationHandlerKeys,
  RouteKeys,
  uiCanActivateOf,
  uiGuardOf,
  uiListModelOf,
  uiModelOf,
  uiPageOf,
  uiPagesOf,
  uiPropertiesOf,
  uiRoutePropertiesOf,
  uiRoutesOf,
  uiDecorationOf,
  uicanactivate,
  uiguard,
  uipage,
  uiroutes,
} from '../uidecorators';

@model()
@uimodel('app-adoption-form')
@uilistmodel('app-adoption-row')
class AdoptionModel extends Model {
  @uielement('ngx-decaf-crud-field', { label: 'name', type: 'text' })
  name!: string;

  constructor(args: ModelArg<AdoptionModel> = {}) {
    super(args);
  }
}

const appGuard = (): boolean => true;
const defaultPage = () => Promise.resolve(class DefaultAdoptionPage {});

@packageUiroutes()
class PackageRoutes {
  @packageUipage({ path: 'package-page' })
  @packageUiguard({ roles: ['admin'] }, ['roles'])
  @packageUicanactivate(appGuard)
  page!: unknown;
}

@uiroutes()
class LocalRoutes {
  @uipage({ path: 'local-page' })
  @uiguard({ roles: ['admin'] }, ['roles'])
  @uicanactivate(appGuard)
  page!: unknown;
}

describe('@decaf-ts/ui-decorators adoption contract', () => {
  it('re-exports the package route constants, callback helpers and action roles unchanged', () => {
    expect(RouteKeys).toBe(PackageRouteKeys);
    expect(RouteActivationHandlerKeys).toBe(PackageRouteActivationHandlerKeys);
    expect(DEFAULT_INHERIT_KEYS).toBe(PackageDefaultInheritKeys);
    expect(ActionRoles).toBe(PackageActionRoles);
    expect(local.ActionRoles.close).toBe('close');
    expect(local.DecafComponent).toBeDefined();
    expect(local.resolveEvent).toBeTypeOf('function');
    expect(local.resolveHandler).toBeTypeOf('function');
    expect(local.writeRegistry).toBeTypeOf('function');
    expect(local.runRenderHooks).toBeTypeOf('function');
    expect(local.parseValueByType).toBe(parseValueByType);
  });

  it('reads with the local readers the metadata written by the package decorators', () => {
    expect(uiRoutesOf(PackageRoutes)).toEqual({ name: PackageRoutes.name, props: undefined });
    expect(uiRoutePropertiesOf(PackageRoutes)).toEqual(['page']);
    expect(uiPageOf(PackageRoutes, 'page')?.path).toBe('package-page');
    expect(uiPagesOf(PackageRoutes).map(({ prop }) => prop)).toEqual(['page']);
    expect(uiGuardOf(PackageRoutes, 'page')).toEqual({ props: { roles: ['admin'] }, inheritKeys: ['roles'] });
    expect(uiCanActivateOf(PackageRoutes, 'page')).toBe(appGuard);
  });

  it('transforms into an Angular route a class decorated with the package decorators', () => {
    const route = toAngularRoutes(PackageRoutes, { pageComponent: defaultPage }).find(
      ({ path }) => path === 'package-page'
    );
    expect(route).toBeDefined();
    expect(route?.canActivate).toEqual([appGuard]);
    expect((route as Record<string, unknown> | undefined)?.['roles']).toEqual(['admin']);
  });

  it('local decorators write the metadata package readers expose', () => {
    expect(local.uiRoutesOf(LocalRoutes)).toEqual({ name: LocalRoutes.name, props: undefined });
    expect(local.uiGuardOf(LocalRoutes, 'page')).toEqual({ props: { roles: ['admin'] }, inheritKeys: ['roles'] });
    expect(local.uiCanActivateOf(LocalRoutes, 'page')).toBe(appGuard);
    expect(toAngularRoutes(LocalRoutes, { pageComponent: defaultPage })[0]?.canActivate).toEqual([appGuard]);
  });

  it('local model readers return the metadata the package decorators write', () => {
    expect(uiModelOf(AdoptionModel)).toMatchObject({ tag: 'app-adoption-form' });
    expect(uiListModelOf(AdoptionModel)?.item?.tag).toBe('app-adoption-row');
    expect(uiPropertiesOf(AdoptionModel)).toContain('name');
    expect(uiDecorationOf(AdoptionModel, 'name')['uielement']).toMatchObject({
      tag: 'ngx-decaf-crud-field',
      props: { label: 'name', type: 'text', name: 'name' },
    });
    expect(uiDecorationOf(AdoptionModel, 'missing')).toEqual({});
    const Undecorated = class {};
    expect(uiPropertiesOf(Undecorated)).toEqual([]);
    expect(NgxRenderingEngine.modelSupport(AdoptionModel)).toEqual({ form: true, list: true });
  });

  it('parses month, week and time input values through the package parser', () => {
    const props = { name: 'value', path: 'value' } as never;
    expect(parseValueByType('month', '2026-12', props)).toBeInstanceOf(Date);
    expect(parseValueByType('week', '2026-W01', props)).toBe('2026-W01');
    expect(parseValueByType('time', '10:30', props)).toBe('10:30');
    expect(() => parseValueByType('month', '', props)).toThrow(/Failed to parse value/);
  });
});
