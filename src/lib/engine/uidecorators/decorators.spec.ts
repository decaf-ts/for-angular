/**
 * @module lib/engine/uidecorators/decorators.spec
 * @description Unit specs for `@uiroutes`, `@uipage`, `@uiguard`, route transformation and `provideDecafRoutes`.
 * @summary Covers recording under the ui-decorators key layout, declaration order, accumulation
 * of several property decorations on one field, the recorded `design:type`, how the engine turns
 * the field type into the route page, plus route transformation, uiguard inheritance, block operations,
 * default page resolution, validation and provideDecafRoutes.
 */
import type { Type } from '@angular/core';
import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import type { CanActivateChildFn, CanActivateFn, CanDeactivateFn, CanMatchFn } from '@angular/router';
import { Router, RouteReuseStrategy, RouterOutlet } from '@angular/router';
import { BlockOperations, InternalError, OperationKeys } from '@decaf-ts/db-decorators';
import { Decoration, DecorationKeys, Metadata } from '@decaf-ts/decoration';
import { Model, model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uilistmodel, uimodel } from '@decaf-ts/ui-decorators';
import { IonicRouteStrategy } from '@ionic/angular';
import * as uidecorators from '.';
import {
  DEFAULT_INHERIT_KEYS,
  RouteActivationHandlerKeys,
  RouteKeys,
  uicanactivate,
  uicanactivatechild,
  uicandeactivate,
  uicanmatch,
  uiguard,
  uipage,
  uiroutes,
} from '.';
import { DECAF_MENU_CONFIG } from '../../shared/constants';
import { provideDecafRoutes } from '../../shared/providers';
import type { IDcfUiRouteConfig } from '../interfaces';
import { toAngularRoutes } from '../routes';
import { uiGuardOf, uiPageOf, uiPagesOf, uiRouteDecorationOf, uiRoutePropertiesOf, uiRoutesOf } from './readers';

@Component({ selector: 'ngx-decaf-uidecorators-test-page', standalone: true, template: '' })
class PageStub {}

const defaultPage = (): Promise<Type<unknown>> => Promise.resolve(class DefaultPage {});

const loginLoader = (): Promise<Type<unknown>> => Promise.resolve(PageStub);

const appGuard = (): boolean => true;
const bGuard = { requires: 'admin', roles: ['r1'] };

const activateGuard: CanActivateFn = () => true;
const activateChildGuard: CanActivateChildFn = () => true;
const matchGuard: CanMatchFn = () => true;
const deactivateGuard: CanDeactivateFn<unknown> = () => true;
const pageActivateGuard: CanActivateFn = () => false;

@uiroutes()
class SlotGuardRoutes {
  @uipage({ path: 'stacked' })
  @uicanactivate(activateGuard)
  @uicanactivatechild(activateChildGuard)
  @uicanmatch(matchGuard)
  @uicandeactivate(deactivateGuard)
  stacked!: unknown;

  @uipage({ path: 'activate' })
  @uicanactivate(activateGuard)
  activate!: unknown;

  @uipage({ path: 'activate-child' })
  @uicanactivatechild(activateChildGuard)
  activateChild!: unknown;

  @uipage({ path: 'match' })
  @uicanmatch(matchGuard)
  match!: unknown;

  @uipage({ path: 'deactivate' })
  @uicandeactivate(deactivateGuard)
  deactivate!: unknown;

  @uipage({ path: 'override', canActivate: [pageActivateGuard] })
  @uicanactivate(activateGuard)
  override!: unknown;
}

@uiroutes()
class DemoRoutes {
  @uipage({ path: '', redirectTo: 'b', pathMatch: 'full' })
  root!: unknown;

  @uipage({ path: 'b', model: 'CategoryModel', page: { title: 'T' } })
  @uiguard(bGuard)
  b!: PageStub;

  @uipage({ path: 'c', loadComponent: loginLoader })
  c!: unknown;

  @uipage({ path: 'd' })
  @uiguard({ roles: ['other'] })
  d!: unknown;
}

@uiroutes()
class LaterRoutes {
  @uipage({ path: 'e' })
  @uiguard({ requires: 'later' })
  e!: unknown;
}

const pageLoader = (): Promise<Type<unknown>> => Promise.resolve(DcfPageStub);

@Component({
  selector: 'ngx-decaf-routes-test-page',
  standalone: true,
  template: '',
})
class DcfPageStub {
  readonly modelId = input<string>();
}

@Component({
  selector: 'ngx-decaf-routes-test-host',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
class HostStub {}

const options = { pageComponent: pageLoader };

describe('@uiroutes / @uipage / @uiguard metadata', () => {
  it('records the class decoration under ui.uiroutes', () => {
    expect(RouteKeys.REFLECT).toBe('ui');
    expect(uiRoutesOf(DemoRoutes)).toEqual({ name: 'DemoRoutes', props: undefined });
    expect(Metadata.get(DemoRoutes, Metadata.key('ui', 'uiroutes'))).toBeDefined();
  });

  it('records each field under ui.properties.<prop>.uipage in declaration order', () => {
    expect(uiRoutePropertiesOf(DemoRoutes)).toEqual(['root', 'b', 'c', 'd']);
    expect(Metadata.get(DemoRoutes, Metadata.key('ui', DecorationKeys.PROPERTIES, 'b', 'uipage'))).toEqual(
      uiPageOf(DemoRoutes, 'b')
    );
    expect(uiPageOf(DemoRoutes, 'c')?.loadComponent).toBe(loginLoader);
  });

  it('accumulates other property decorations beside uipage on the same field', () => {
    const all = uiRouteDecorationOf(DemoRoutes, 'b');
    expect(Object.keys(all).sort()).toEqual(['uiguard', 'uipage']);
    expect(uiRouteDecorationOf(DemoRoutes, 'b', 'uiguard')).toEqual({ props: bGuard, inheritKeys: true });
  });

  it('returns { prop, config, type } with the design:type of each field', () => {
    const entries = uiPagesOf(DemoRoutes);
    expect(entries.map((entry) => entry.prop)).toEqual(['root', 'b', 'c', 'd']);
    expect(entries[1].type).toBe(PageStub);
    expect(entries[2].type).toBe(Object);
  });

  it('uiroutes lowercase: exports uiroutes, not UiRoutes, and toAngularRoutes accepts the class', () => {
    expect(typeof uidecorators.uiroutes).toBe('function');
    expect('UiRoutes' in uidecorators).toBe(false);
    expect('UiRouteKeys' in uidecorators).toBe(false);
    expect(RouteKeys).toEqual({
      REFLECT: 'ui',
      ROUTES: 'uiroutes',
      PAGE: 'uipage',
      GUARD: 'uiguard',
    });
    expect(RouteActivationHandlerKeys).toEqual({
      canActivate: 'uicanactivate',
      canActivateChild: 'uicanactivatechild',
      canMatch: 'uicanmatch',
      canDeactivate: 'uicandeactivate',
    });
    const routes = toAngularRoutes(DemoRoutes, { pageComponent: defaultPage });
    expect(routes.map((route) => route.path)).toEqual(['', 'b', 'c', 'd']);
  });

  it('uiguard records config beside uipage, unchanged, at ui.properties.<prop>.uiguard', () => {
    const recorded = uiGuardOf(DemoRoutes, 'b');
    expect(recorded).toEqual({ props: bGuard, inheritKeys: true });
    expect(Metadata.get(DemoRoutes, Metadata.key('ui', DecorationKeys.PROPERTIES, 'b', 'uiguard'))).toEqual({
      props: bGuard,
      inheritKeys: true,
    });
    expect(uiPageOf(DemoRoutes, 'b')?.path).toBe('b');
    expect(uiGuardOf(DemoRoutes, 'c')).toBeUndefined();
    // Several guarded fields and classes keep their own configs (no args leaking through Decoration).
    expect(uiGuardOf(DemoRoutes, 'd')).toEqual({ props: { roles: ['other'] }, inheritKeys: true });
    expect(uiGuardOf(LaterRoutes, 'e')).toEqual({ props: { requires: 'later' }, inheritKeys: true });
    expect(uiGuardOf(DemoRoutes, 'b')).toEqual({ props: bGuard, inheritKeys: true });
  });

  it('C1: stacked slot metadata remains distinct', () => {
    const decorations = uiRouteDecorationOf(SlotGuardRoutes, 'stacked') as Record<string, unknown>;
    expect(Object.keys(decorations).sort()).toEqual([
      'uicanactivate',
      'uicanactivatechild',
      'uicandeactivate',
      'uicanmatch',
      'uipage',
    ]);
    expect(decorations['uicanactivate']).toBe(activateGuard);
    expect(decorations['uicanactivatechild']).toBe(activateChildGuard);
    expect(decorations['uicanmatch']).toBe(matchGuard);
    expect(decorations['uicandeactivate']).toBe(deactivateGuard);

    const route = toAngularRoutes(SlotGuardRoutes, options).find(({ path }) => path === 'stacked');
    expect(route?.canActivate).toEqual([activateGuard]);
    expect(route?.canActivateChild).toEqual([activateChildGuard]);
    expect(route?.canMatch).toEqual([matchGuard]);
    expect(route?.canDeactivate).toEqual([deactivateGuard]);
  });

  it('C2: canActivate selects only its slot', () => {
    const route = toAngularRoutes(SlotGuardRoutes, options).find(({ path }) => path === 'activate');
    expect(route?.canActivate).toEqual([activateGuard]);
    expect(route?.canActivateChild).toBeUndefined();
    expect(route?.canMatch).toBeUndefined();
    expect(route?.canDeactivate).toBeUndefined();
  });

  it('C3: canActivateChild selects only its slot', () => {
    const route = toAngularRoutes(SlotGuardRoutes, options).find(({ path }) => path === 'activate-child');
    expect(route?.canActivate).toBeUndefined();
    expect(route?.canActivateChild).toEqual([activateChildGuard]);
    expect(route?.canMatch).toBeUndefined();
    expect(route?.canDeactivate).toBeUndefined();
  });

  it('C4: canMatch selects only its slot', () => {
    const route = toAngularRoutes(SlotGuardRoutes, options).find(({ path }) => path === 'match');
    expect(route?.canActivate).toBeUndefined();
    expect(route?.canActivateChild).toBeUndefined();
    expect(route?.canMatch).toEqual([matchGuard]);
    expect(route?.canDeactivate).toBeUndefined();
  });

  it('C5: canDeactivate selects only its slot', () => {
    const route = toAngularRoutes(SlotGuardRoutes, options).find(({ path }) => path === 'deactivate');
    expect(route?.canActivate).toBeUndefined();
    expect(route?.canActivateChild).toBeUndefined();
    expect(route?.canMatch).toBeUndefined();
    expect(route?.canDeactivate).toEqual([deactivateGuard]);
  });

  it('C6: slot decorator wins over page passthrough', () => {
    const route = toAngularRoutes(SlotGuardRoutes, options).find(({ path }) => path === 'override');
    expect(route?.canActivate).toEqual([activateGuard]);
  });

  it('C7: typed slot decorators are exported', () => {
    const exported = uidecorators as Record<string, unknown>;
    expect(typeof exported['uicanactivate']).toBe('function');
    expect(typeof exported['uicanactivatechild']).toBe('function');
    expect(typeof exported['uicanmatch']).toBe('function');
    expect(typeof exported['uicandeactivate']).toBe('function');

    // The same structural signature applies to CanActivateFn and CanActivateChildFn.
    expect(() => uicanactivate(activateGuard)).not.toThrow();
    expect(() => uicanactivatechild(activateChildGuard)).not.toThrow();
    expect(() => uicanmatch(matchGuard)).not.toThrow();
    expect(() => uicandeactivate(deactivateGuard)).not.toThrow();

    // @ts-expect-error CanMatchFn has a different callback signature.
    uicanactivate(matchGuard);
    // @ts-expect-error CanDeactivateFn has a different callback signature.
    uicanactivate(deactivateGuard);
  });

  it('leaves undecorated classes without metadata', () => {
    class Plain {}
    expect(uiRoutesOf(Plain)).toBeUndefined();
    expect(uiPagesOf(Plain)).toEqual([]);
  });
});

type DecorationRegistryEntry = { decorators?: Set<unknown>; extras?: Set<unknown> };
type DecorationRegistry = Record<string, Record<string, DecorationRegistryEntry>>;

const decorationRegistry = (Decoration as unknown as { decorators: DecorationRegistry }).decorators;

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

describe('Decoration-API extensions', () => {
  let registrySnapshot: DecorationRegistry;

  beforeEach(() => {
    registrySnapshot = snapshotDecorationRegistry();
  });

  afterEach(() => {
    restoreDecorationRegistry(registrySnapshot);
  });

  it('runs a @uiroutes extension with the original args, after base metadata, preserving it', () => {
    const observed: { args: unknown[]; base: unknown }[] = [];
    const extension =
      (...args: unknown[]) =>
      (target: object) => {
        observed.push({ args, base: uiRoutesOf(target as Type<unknown>) });
      };
    Decoration.for(RouteKeys.ROUTES).extend({ decorator: extension }).apply();

    const props = { source: 'uiroutes-extension' };
    @uiroutes(props)
    class ExtendedRoutes {
      @uipage({ path: 'extended' })
      extended!: unknown;
    }

    expect(observed).toEqual([
      { args: [props], base: { name: 'ExtendedRoutes', props: { source: 'uiroutes-extension' } } },
    ]);
    expect(uiRoutesOf(ExtendedRoutes)).toEqual({ name: 'ExtendedRoutes', props: { source: 'uiroutes-extension' } });
    expect(toAngularRoutes(ExtendedRoutes, options).map((route) => route.path)).toEqual(['extended']);
  });

  it('runs a @uipage extension with the original args, after base metadata, preserving it', () => {
    const observed: { args: unknown[]; base: unknown }[] = [];
    const extension =
      (...args: unknown[]) =>
      (target: object, propertyKey?: string | symbol) => {
        const owner = target.constructor as Type<unknown>;
        observed.push({ args, base: uiPageOf(owner, String(propertyKey)) });
      };
    Decoration.for(RouteKeys.PAGE).extend({ decorator: extension }).apply();

    const config = { path: 'extended-page' };
    @uiroutes()
    class ExtendedPages {
      @uipage(config)
      page!: unknown;
    }

    expect(observed).toEqual([{ args: [config], base: { path: 'extended-page' } }]);
    expect(uiPageOf(ExtendedPages, 'page')).toEqual({ path: 'extended-page' });
    expect(toAngularRoutes(ExtendedPages, options)[0].path).toBe('extended-page');
  });

  it('runs a @uiguard extension with the original args, after base metadata, preserving it', () => {
    const observed: { args: unknown[]; base: unknown }[] = [];
    const extension =
      (...args: unknown[]) =>
      (target: object, propertyKey?: string | symbol) => {
        const owner = target.constructor as Type<unknown>;
        observed.push({ args, base: uiGuardOf(owner, String(propertyKey)) });
      };
    Decoration.for(RouteKeys.GUARD).extend({ decorator: extension }).apply();

    const guardConfig = { requires: 'extended.read', roles: ['admin'] };
    @uiroutes()
    class ExtendedGuards {
      @uipage({ path: 'guarded' })
      @uiguard(guardConfig, false)
      guarded!: unknown;
    }

    expect(observed).toEqual([
      {
        args: [guardConfig, false, {}],
        base: { props: { requires: 'extended.read', roles: ['admin'] }, inheritKeys: false },
      },
    ]);
    expect(uiGuardOf(ExtendedGuards, 'guarded')).toEqual({
      props: { requires: 'extended.read', roles: ['admin'] },
      inheritKeys: false,
    });
  });

  it('runs the @uiguard extension for every slot decorator with the delegated args, after base metadata', () => {
    const observed: { args: unknown[]; decoration: unknown }[] = [];
    const extension =
      (...args: unknown[]) =>
      (target: object, propertyKey?: string | symbol) => {
        const owner = target.constructor as Type<unknown>;
        observed.push({ args, decoration: uiRouteDecorationOf(owner, String(propertyKey)) });
      };
    Decoration.for(RouteKeys.GUARD).extend({ decorator: extension }).apply();

    @uiroutes()
    class SlotExtendedRoutes {
      @uicanactivate(activateGuard)
      activate!: unknown;

      @uicanactivatechild(activateChildGuard)
      activateChild!: unknown;

      @uicanmatch(matchGuard)
      match!: unknown;

      @uicandeactivate(deactivateGuard)
      deactivate!: unknown;
    }

    expect(observed).toEqual([
      {
        args: [undefined, true, { canActivate: activateGuard }],
        decoration: { uicanactivate: activateGuard },
      },
      {
        args: [undefined, true, { canActivateChild: activateChildGuard }],
        decoration: { uicanactivatechild: activateChildGuard },
      },
      {
        args: [undefined, true, { canMatch: matchGuard }],
        decoration: { uicanmatch: matchGuard },
      },
      {
        args: [undefined, true, { canDeactivate: deactivateGuard }],
        decoration: { uicandeactivate: deactivateGuard },
      },
    ]);
    expect(uiRouteDecorationOf(SlotExtendedRoutes, 'activate', RouteActivationHandlerKeys.canActivate)).toBe(
      activateGuard
    );
    expect(uiRouteDecorationOf(SlotExtendedRoutes, 'activateChild', RouteActivationHandlerKeys.canActivateChild)).toBe(
      activateChildGuard
    );
    expect(uiRouteDecorationOf(SlotExtendedRoutes, 'match', RouteActivationHandlerKeys.canMatch)).toBe(matchGuard);
    expect(uiRouteDecorationOf(SlotExtendedRoutes, 'deactivate', RouteActivationHandlerKeys.canDeactivate)).toBe(
      deactivateGuard
    );
  });

  it('keeps extensions across subsequent decorator calls and .define() registrations', () => {
    const routeRuns: { args: unknown[]; base: unknown }[] = [];
    const pageRuns: { args: unknown[]; base: unknown }[] = [];
    const guardRuns: { args: unknown[]; base: unknown }[] = [];

    Decoration.for(RouteKeys.ROUTES)
      .extend({
        decorator:
          (...args: unknown[]) =>
          (target: object) => {
            routeRuns.push({ args, base: uiRoutesOf(target as Type<unknown>) });
          },
      })
      .apply();
    Decoration.for(RouteKeys.PAGE)
      .extend({
        decorator:
          (...args: unknown[]) =>
          (target: object, propertyKey?: string | symbol) => {
            const owner = target.constructor as Type<unknown>;
            pageRuns.push({ args, base: uiPageOf(owner, String(propertyKey)) });
          },
      })
      .apply();
    Decoration.for(RouteKeys.GUARD)
      .extend({
        decorator:
          (...args: unknown[]) =>
          (target: object, propertyKey?: string | symbol) => {
            const owner = target.constructor as Type<unknown>;
            guardRuns.push({ args, base: uiGuardOf(owner, String(propertyKey)) });
          },
      })
      .apply();

    const firstRoutes = uiroutes({ source: 'first' });
    const firstPage = uipage({ path: 'first' });
    const firstGuard = uiguard({ requires: 'first' });
    @firstRoutes
    class FirstRoutes {
      @firstPage
      @firstGuard
      first!: unknown;
    }

    const secondRoutes = uiroutes({ source: 'second' });
    const secondPage = uipage({ path: 'second' });
    const secondGuard = uiguard({ requires: 'second' });
    @secondRoutes
    class SecondRoutes {
      @secondPage
      @secondGuard
      second!: unknown;
    }

    expect(routeRuns).toEqual([
      { args: [{ source: 'first' }], base: { name: 'FirstRoutes', props: { source: 'first' } } },
      { args: [{ source: 'second' }], base: { name: 'SecondRoutes', props: { source: 'second' } } },
    ]);
    expect(pageRuns).toEqual([
      { args: [{ path: 'first' }], base: { path: 'first' } },
      { args: [{ path: 'second' }], base: { path: 'second' } },
    ]);
    expect(guardRuns).toEqual([
      { args: [{ requires: 'first' }, true, {}], base: { props: { requires: 'first' }, inheritKeys: true } },
      { args: [{ requires: 'second' }, true, {}], base: { props: { requires: 'second' }, inheritKeys: true } },
    ]);
    expect(uiRoutesOf(FirstRoutes)).toEqual({ name: 'FirstRoutes', props: { source: 'first' } });
    expect(uiPageOf(FirstRoutes, 'first')).toEqual({ path: 'first' });
    expect(uiGuardOf(FirstRoutes, 'first')).toEqual({ props: { requires: 'first' }, inheritKeys: true });
    expect(uiRoutesOf(SecondRoutes)).toEqual({ name: 'SecondRoutes', props: { source: 'second' } });
    expect(uiPageOf(SecondRoutes, 'second')).toEqual({ path: 'second' });
    expect(uiGuardOf(SecondRoutes, 'second')).toEqual({ props: { requires: 'second' }, inheritKeys: true });
    expect(toAngularRoutes(SecondRoutes, options).map((route) => route.path)).toEqual(['second']);
  });
});

describe('engine: field type selects the page', () => {
  it('uses a component-typed field as the page and keeps explicit loadComponent', async () => {
    const [root, b, c] = toAngularRoutes(DemoRoutes, { pageComponent: defaultPage });
    expect(root.redirectTo).toBe('b');
    expect(root.loadComponent).toBeUndefined();
    expect(b.data?.['modelName']).toBe('CategoryModel');
    expect(b.data?.['title']).toBe('T');
    expect(b.data?.['route']).toBe('/b');
    const listChild = b.children?.[0];
    expect(await (listChild?.loadComponent as () => Promise<unknown>)()).toBe(PageStub);
    expect(c.loadComponent).toBe(loginLoader);
  });

  it('falls back to the default page for Object-typed fields', () => {
    @uiroutes()
    class TypeOnly {
      @uipage({ path: 'x' })
      x!: unknown;
    }
    const [x] = toAngularRoutes(TypeOnly, { pageComponent: defaultPage });
    expect(x.loadComponent).toBe(defaultPage);
  });

  it('rejects a class without uiroutes', () => {
    class NotRoutes {}
    expect(() => toAngularRoutes(NotRoutes)).toThrow(InternalError);
    expect(() => toAngularRoutes(NotRoutes)).toThrow(/@uiroutes\(\)/);
  });
});

describe('uiroutes decorator', () => {
  it('records configs in field declaration order', () => {
    @uiroutes()
    class OrderedRoutes {
      @uipage({ path: 'a' })
      a!: unknown;

      @uipage({ path: 'b' })
      b!: unknown;

      @uipage({ path: 'c' })
      c!: unknown;
    }

    expect(uiPagesOf(OrderedRoutes).map(({ config }) => config.path)).toEqual(['a', 'b', 'c']);
    expect(toAngularRoutes(OrderedRoutes, options).map((route) => route.path)).toEqual(['a', 'b', 'c']);
  });

  it('uses the property name when @uipage path is omitted, while preserving an explicit empty path', () => {
    @uiroutes()
    class PathsFromProperties {
      @uipage({})
      byProperty!: unknown;

      @uipage({ path: '' })
      empty!: unknown;
    }

    expect(toAngularRoutes(PathsFromProperties, options).map((route) => route.path)).toEqual(['byProperty', '']);
  });

  it('accepts every Angular Route field plus the Decaf extras', () => {
    const guard = () => true;
    @uiroutes()
    class FullRoutes {
      @uipage({
        path: 'full',
        redirectTo: 'other',
        pathMatch: 'prefix',
        canActivate: [guard],
        canDeactivate: [() => true],
        resolve: { resolved: () => 1 },
        providers: [],
        title: 'Full',
        loadComponent: pageLoader,
        data: { custom: 1 },
        menu: { label: 'menu.full', icon: 'ti-full' },
        model: 'FullModel',
        views: { list: { tag: 'ngx-decaf-list' }, crud: { tag: 'app-full-form' } },
        operation: OperationKeys.CREATE,
        handlers: { beforeCreate: () => undefined },
        showMenu: false,
      })
      full!: unknown;
    }

    const route = toAngularRoutes(FullRoutes, options)[0];
    expect(route.redirectTo).toBe('other');
    expect(route.pathMatch).toBe('prefix');
    expect(route.canActivate).toEqual([guard]);
    expect(route.canDeactivate).toEqual([expect.any(Function)]);
    expect(route.resolve).toEqual({ resolved: expect.any(Function) });
    expect(route.providers).toEqual([]);
    expect(route.title).toBe('Full');
    expect(route.loadComponent).toBe(pageLoader);
    expect(route.menu).toEqual({ label: 'menu.full', icon: 'ti-full' });
    expect(route.data).toEqual(
      expect.objectContaining({
        custom: 1,
        modelName: 'FullModel',
        operation: OperationKeys.CREATE,
        handlers: expect.any(Object),
        showMenu: false,
      })
    );
  });
});

describe('transformation — plain routes', () => {
  it('keeps a plain route and moves the Decaf extra keys into data', () => {
    const handlers = { beforeRead: () => undefined };
    const [route] = toAngularRoutes(
      [
        {
          path: 'login',
          menu: { label: 'menu.login' },
          showMenu: false,
          handlers,
          operation: OperationKeys.CREATE,
        },
      ],
      options
    );

    expect(route.path).toBe('login');
    expect(route.menu).toEqual({ label: 'menu.login' });
    expect(route.data).toEqual({
      route: '/login',
      operation: 'create',
      handlers,
      showMenu: false,
    });
  });

  it('merges caller-supplied data underneath, with generated keys winning', () => {
    const [route] = toAngularRoutes(
      [{ path: 'Categories', model: 'CategoryModel', data: { modelName: 'caller-wins', custom: 'kept' } }],
      options
    );

    expect(route.data).toEqual(expect.objectContaining({ modelName: 'CategoryModel', custom: 'kept' }));
  });
});

describe('transformation — CRUD routes', () => {
  const crudConfig: IDcfUiRouteConfig = {
    path: 'Categories',
    model: 'CategoryModel',
    menu: { label: 'menu.categories', icon: 'ti-tag' },
    views: {
      list: { tag: 'ngx-decaf-list', props: { type: 'infinite', createButton: true } },
      crud: { tag: 'app-category-form', props: { allowClear: false } },
    },
  };

  it('expands a CRUD route into a component-less parent and three children', () => {
    const [route] = toAngularRoutes([crudConfig], options);

    expect(route.path).toBe('Categories');
    expect(route.menu).toEqual({ label: 'menu.categories', icon: 'ti-tag' });
    expect(route.loadComponent).toBeUndefined();
    expect(route.component).toBeUndefined();
    expect(route.children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId']);
    expect(route.children?.every((child) => child.loadComponent === pageLoader)).toBe(true);
  });

  it('generates the full data key set from model and views', () => {
    const [route] = toAngularRoutes([crudConfig], options);

    expect(route.data).toEqual({
      modelName: 'CategoryModel',
      route: '/Categories',
      views: { list: crudConfig.views?.list, crud: crudConfig.views?.crud },
    });
  });

  it('derives modelName from the constructor name when a model class is given', () => {
    class CategoryModel extends Model {
      constructor() {
        super();
      }
    }

    const [route] = toAngularRoutes([{ path: 'Categories', model: CategoryModel }], options);
    expect(route.data?.['modelName']).toBe('CategoryModel');
  });

  it('passes views.list.tag through views without pinning a route component', () => {
    const [route] = toAngularRoutes(
      [{ path: 'Categories', model: 'CategoryModel', views: { list: { tag: 'app-custom-list' } } }],
      options
    );
    expect(route.data?.['views']).toEqual({ list: { tag: 'app-custom-list' }, crud: undefined });

    const [withoutViews] = toAngularRoutes([{ path: 'Others', model: 'OtherModel' }], options);
    expect(withoutViews.data).not.toHaveProperty('component');
    expect(withoutViews.data).not.toHaveProperty('views');
  });

  it('keeps route views as the only view data key', () => {
    const [route] = toAngularRoutes(
      [{ path: 'Categories', model: 'CategoryModel', views: { list: { tag: 'ngx-decaf-list' } } }],
      options
    );
    expect(route.data).toHaveProperty('views');
    expect(route.data).not.toHaveProperty('renderers');
    expect(route.data).not.toHaveProperty('component');
    expect(route.data).not.toHaveProperty('listProps');
    expect(route.data).not.toHaveProperty('formProps');
  });

  it('never generates a data key named globals', () => {
    const [route] = toAngularRoutes([crudConfig], options);
    expect(Object.keys(route.data ?? {})).not.toContain('globals');
  });

  it('sets showMenu and showHeader in data only when explicitly defined', () => {
    const [defined] = toAngularRoutes([{ path: 'a', showMenu: false, showHeader: false }], options);
    const [undefinedOptions] = toAngularRoutes([{ path: 'b' }], options);

    expect(defined.data?.['showMenu']).toBe(false);
    expect(defined.data?.['showHeader']).toBe(false);
    expect(undefinedOptions.data).toEqual({ route: '/b' });
  });
});

describe('transformation — fixed-operation model routes', () => {
  it('keeps a fixed-operation model route as a single route carrying data.operation', () => {
    const [route] = toAngularRoutes([{ path: 'login', model: 'LoginForm', operation: OperationKeys.CREATE }], options);

    expect(route.path).toBe('login');
    expect(route.children).toBeUndefined();
    expect(route.data).toEqual({
      route: '/login',
      modelName: 'LoginForm',
      operation: OperationKeys.CREATE,
    });
    expect(route.data).not.toHaveProperty('component');
    expect(route.data).not.toHaveProperty('renderers');
  });

  it('does not apply the CRUD list component default to fixed-operation routes', () => {
    const [route] = toAngularRoutes(
      [
        {
          path: 'login',
          model: 'LoginForm',
          operation: OperationKeys.CREATE,
          views: { list: { tag: 'app-login-form' } },
        },
      ],
      options
    );
    expect(route.data?.['views']).toEqual({ list: { tag: 'app-login-form' }, crud: undefined });
  });

  it('keeps a read route with a fixed modelId as one record route', () => {
    const [route] = toAngularRoutes(
      [{ path: 'Categories/42', model: 'CategoryModel', operation: OperationKeys.READ, modelId: '42' }],
      options
    );

    expect(route.children).toBeUndefined();
    expect(route.path).toBe('Categories/42');
    expect(route.data).toEqual({
      route: '/Categories/42',
      operation: OperationKeys.READ,
      modelId: '42',
      modelName: 'CategoryModel',
    });
  });

  it('keeps a read route with a modelId path segment as one route', () => {
    const [route] = toAngularRoutes(
      [{ path: 'Categories/:modelId', model: 'CategoryModel', operation: OperationKeys.READ }],
      options
    );

    expect(route.children).toBeUndefined();
    expect(route.path).toBe('Categories/:modelId');
    expect(route.data).toEqual({
      route: '/Categories/:modelId',
      operation: OperationKeys.READ,
      modelName: 'CategoryModel',
    });
  });
});

describe('transformation — form-only models', () => {
  /**
   * @description Form-only spec model.
   * @summary `@uimodel` without `@uilistmodel`: the route stays flat because no list mode
   * exists for the model.
   */
  @model()
  @uimodel('ngx-decaf-crud-form')
  class FormOnlyModel extends Model {
    constructor(args: ModelArg<FormOnlyModel> = {}) {
      super(args);
    }
  }

  /**
   * @description List-capable spec model.
   * @summary `@uimodel` plus `@uilistmodel`: the transformation still expands CRUD children
   * and pins the list container.
   */
  @model()
  @uimodel('ngx-decaf-crud-form')
  @uilistmodel('ngx-decaf-list-item')
  class EntityModel extends Model {
    constructor(args: ModelArg<EntityModel> = {} as ModelArg<EntityModel>) {
      super(args);
    }
  }

  it('a form-only model route stays flat: no pinned list, no CRUD children', () => {
    const [route] = toAngularRoutes([{ path: 'login', model: FormOnlyModel }], options);

    expect(route.data?.['modelName']).toBe('FormOnlyModel');
    expect(route.data).not.toHaveProperty('component');
    expect(route.children).toBeUndefined();
    expect(route.loadComponent).toBeDefined();
  });

  it('a form-only model with a declared operation keeps the fixed-operation data key', () => {
    const [route] = toAngularRoutes(
      [{ path: 'login', model: FormOnlyModel, operation: OperationKeys.CREATE }],
      options
    );

    expect(route.data?.['operation']).toBe('create');
    expect(route.data).not.toHaveProperty('component');
    expect(route.children).toBeUndefined();
  });

  it('a model with @uilistmodel still expands CRUD children without pinning the list', () => {
    const [route] = toAngularRoutes([{ path: 'Things', model: EntityModel }], options);

    expect(route.data).not.toHaveProperty('component');
    expect(route.children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId']);
  });
});

describe('transformation — nested routes', () => {
  it('reads decorated child route classes and expands the model parent and child', () => {
    @uiroutes()
    class ChildRoutes {
      @uipage({ path: 'Categories', model: 'CategoryModel' })
      categories!: unknown;
    }

    const [route] = toAngularRoutes(
      [
        {
          path: '',
          model: 'ShellModel',
          modelId: 'main',
          children: ChildRoutes,
        },
      ],
      options
    );

    expect(route.data).toEqual({
      route: '/',
      modelId: 'main',
      modelName: 'ShellModel',
    });
    expect(route.children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId', 'Categories']);
    expect(route.children?.slice(0, 3).every((child) => child.loadComponent === pageLoader)).toBe(true);
    expect(route.children?.[3].data?.['modelName']).toBe('CategoryModel');
    expect(route.children?.[3].children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId']);
  });

  it('expands CRUD at parent and child levels and preserves the child menu', () => {
    const [parent] = toAngularRoutes(
      [
        {
          path: 'Workspace',
          model: 'WorkspaceModel',
          children: [
            {
              path: 'Categories',
              model: 'CategoryModel',
              menu: { label: 'menu.categories', icon: 'ti-tag' },
            },
          ],
        },
      ],
      options
    );

    expect(parent.children?.map((child) => child.path)).toEqual([
      '',
      ':operation',
      ':operation/:modelId',
      'Categories',
    ]);
    const categories = parent.children?.[3];
    expect(categories?.menu).toEqual({ label: 'menu.categories', icon: 'ti-tag' });
    expect(categories?.children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId']);
  });
});

describe('transformation — uiguard', () => {
  it('C8: app keys stay on routeConfig', () => {
    @uiroutes()
    class GuardedRoutes {
      @uipage({ path: 'reports' })
      @uiguard({ requires: 'reports.view', roles: ['reader'] })
      reports!: unknown;
    }

    const [route] = toAngularRoutes(GuardedRoutes, options);
    expect((route as Record<string, unknown>)['requires']).toBe('reports.view');
    expect((route as Record<string, unknown>)['roles']).toEqual(['reader']);
    expect(route.data).not.toHaveProperty('requires');
    expect(route.data).not.toHaveProperty('roles');
  });

  it('route without uiguard unchanged: exact key sets for plain and CRUD routes', () => {
    @uiroutes()
    class Unguarded {
      @uipage({ path: 'plain' })
      plain!: unknown;

      @uipage({ path: 'Categories', model: 'CategoryModel', menu: { label: 'menu.categories' } })
      categories!: unknown;
    }

    const [plain, crud] = toAngularRoutes(Unguarded, options);
    expect(plain).toEqual({ path: 'plain', data: { route: '/plain' }, loadComponent: pageLoader });
    expect(Object.keys(crud).sort()).toEqual(['children', 'data', 'menu', 'path']);
    expect(crud.data).toEqual({ route: '/Categories', modelName: 'CategoryModel' });
    crud.children?.forEach((child) => expect(Object.keys(child).sort()).toEqual(['loadComponent', 'path']));
  });
});

@BlockOperations([OperationKeys.DELETE, OperationKeys.UPDATE])
@model()
class RoutesBlockedFixtureModel extends Model {
  constructor(args?: ModelArg<RoutesBlockedFixtureModel>) {
    super(args);
  }
}

@model()
class RoutesOpenFixtureModel extends Model {
  constructor(args?: ModelArg<RoutesOpenFixtureModel>) {
    super(args);
  }
}

describe('transformation — model BlockOperations', () => {
  const blockedOf = (route: object): unknown => (route as Record<string, unknown>)['blockOperations'];

  it('model BlockOperations inherited when uiguard has none', () => {
    @uiroutes()
    class BlockedRoutes {
      @uipage({ path: 'byName', model: RoutesBlockedFixtureModel.name })
      @uiguard({ requires: 'x.read' })
      byName!: unknown;

      @uipage({ path: 'byCtor', page: { model: RoutesBlockedFixtureModel } })
      byCtor!: unknown;
    }

    const [byName, byCtor] = toAngularRoutes(BlockedRoutes, options);
    for (const route of [byName, byCtor]) {
      expect(blockedOf(route)).toEqual([OperationKeys.UPDATE, OperationKeys.DELETE]);
      expect(route.data?.['blockOperations']).toEqual([OperationKeys.UPDATE, OperationKeys.DELETE]);
      expect(route).toHaveProperty('blockOperations', [OperationKeys.UPDATE, OperationKeys.DELETE]);
      route.children?.forEach((child) =>
        expect(child).toEqual({
          path: child.path,
          loadComponent: pageLoader,
          blockOperations: blockedOf(route),
          ...(route === byName ? { requires: 'x.read' } : {}),
        })
      );
      route.children?.forEach((child) => expect(child).not.toHaveProperty('data'));
    }
    expect((byName as Record<string, unknown>)['requires']).toBe('x.read');
    expect(byName.children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId']);
  });

  it('uiguard blockOperations overrides model', () => {
    @uiroutes()
    class OverrideRoutes {
      @uipage({ path: 'items', model: RoutesBlockedFixtureModel.name })
      @uiguard({ blockOperations: [OperationKeys.CREATE] })
      items!: unknown;
    }

    const [route] = toAngularRoutes(OverrideRoutes, options);
    expect(blockedOf(route)).toEqual([OperationKeys.CREATE]);
    expect(route.data?.['blockOperations']).toEqual([OperationKeys.CREATE]);
  });

  it('uiguard empty blockOperations allows all', () => {
    @uiroutes()
    class AllowAllRoutes {
      @uipage({ path: 'items', model: RoutesBlockedFixtureModel.name })
      @uiguard({ blockOperations: [] })
      items!: unknown;
    }

    const [route] = toAngularRoutes(AllowAllRoutes, options);
    expect(blockedOf(route)).toEqual([]);
    expect(route.data?.['blockOperations']).toEqual([]);
  });

  it('no blockOperations anywhere writes no key', () => {
    @uiroutes()
    class OpenRoutes {
      @uipage({ path: 'open', model: RoutesOpenFixtureModel.name })
      open!: unknown;

      @uipage({ path: 'unregistered', model: 'RoutesNeverRegisteredModel' })
      unregistered!: unknown;
    }

    const [open, unregistered] = toAngularRoutes(OpenRoutes, options);
    expect(open).not.toHaveProperty('blockOperations');
    expect(open.data).not.toHaveProperty('blockOperations');
    expect(unregistered).not.toHaveProperty('blockOperations');
    expect(unregistered.data).not.toHaveProperty('blockOperations');
    expect(unregistered.children?.length).toBe(3);
  });
});

describe('transformation — keys declared in @uipage', () => {
  const keyOf = (route: object | undefined, key: string): unknown =>
    (route as Record<string, unknown> | undefined)?.[key];
  const blocked = [OperationKeys.DELETE];

  it('copies every access key and the dropped Angular keys to the route and its CRUD children', () => {
    const canLoad = () => true;
    @uiroutes()
    class KeyRoutes {
      @uipage({
        path: 'items',
        model: RoutesOpenFixtureModel.name,
        blockOperations: blocked,
        requires: 'items.view',
        roles: ['reader'],
        namespaces: ['unit'],
        canLoad: [canLoad],
      })
      items!: unknown;
    }

    const [route] = toAngularRoutes(KeyRoutes, options);
    expect(keyOf(route, 'canLoad')).toEqual([canLoad]);
    expect(route.data).toEqual({
      route: '/items',
      modelName: RoutesOpenFixtureModel.name,
      blockOperations: blocked,
    });
    expect(route.children).toHaveLength(3);
    for (const target of [route, ...(route.children ?? [])]) {
      expect(keyOf(target, 'blockOperations')).toEqual(blocked);
      expect(keyOf(target, 'requires')).toBe('items.view');
      expect(keyOf(target, 'roles')).toEqual(['reader']);
      expect(keyOf(target, 'namespaces')).toEqual(['unit']);
    }
    route.children?.forEach((child) => expect(child).not.toHaveProperty('canLoad'));
  });

  it('copies the access keys of plain route objects and inherits them on declared children', () => {
    const [route] = toAngularRoutes(
      [{ path: 'admin', blockOperations: blocked, requires: 'admin.view', children: [{ path: 'leaf' }] }],
      options
    );
    const [leaf] = route.children ?? [];
    expect(keyOf(leaf, 'blockOperations')).toEqual(blocked);
    expect(keyOf(leaf, 'requires')).toBe('admin.view');
    expect(leaf?.data?.['blockOperations']).toEqual(blocked);
  });

  it('an empty uipage blockOperations wins over the model @BlockOperations', () => {
    @uiroutes()
    class AllowRoutes {
      @uipage({ path: 'items', model: RoutesBlockedFixtureModel.name, blockOperations: [] })
      items!: unknown;
    }

    const [route] = toAngularRoutes(AllowRoutes, options);
    expect(keyOf(route, 'blockOperations')).toEqual([]);
    expect(route.data?.['blockOperations']).toEqual([]);
  });

  it('uiguard wins over uipage, an empty list included', () => {
    @uiroutes()
    class BothRoutes {
      @uipage({ path: 'a', blockOperations: blocked, requires: 'page', roles: ['page'] })
      @uiguard({ blockOperations: [OperationKeys.CREATE], requires: 'guard', roles: [] })
      a!: unknown;

      @uipage({ path: 'b', blockOperations: blocked })
      @uiguard({ blockOperations: [] })
      b!: unknown;

      @uipage({ path: 'c', blockOperations: blocked })
      @uiguard({ blockOperations: undefined })
      c!: unknown;
    }

    const [a, b, c] = toAngularRoutes(BothRoutes, options);
    expect(keyOf(a, 'blockOperations')).toEqual([OperationKeys.CREATE]);
    expect(a.data?.['blockOperations']).toEqual([OperationKeys.CREATE]);
    expect(keyOf(a, 'requires')).toBe('guard');
    expect(keyOf(a, 'roles')).toEqual([]);
    expect(b.data?.['blockOperations']).toEqual([]);
    expect(c.data?.['blockOperations']).toEqual(blocked);
  });

  it('page.blockOperations stays data-only and yields to the route-level key', () => {
    @uiroutes()
    class PageKeyRoutes {
      @uipage({ path: 'only', page: { blockOperations: blocked } })
      only!: unknown;

      @uipage({ path: 'both', blockOperations: [], page: { blockOperations: blocked } })
      both!: unknown;
    }

    const [only, both] = toAngularRoutes(PageKeyRoutes, options);
    expect(only).not.toHaveProperty('blockOperations');
    expect(only.data?.['blockOperations']).toEqual(blocked);
    expect(both.data?.['blockOperations']).toEqual([]);
  });

  it('keeps inheriting a @uiguard canLoad on declared and CRUD children', () => {
    const canLoad = () => false;
    const loadChildren = () => Promise.resolve([]);
    @uiroutes()
    class LazyChildRoutes {
      @uipage({ path: 'lazy', loadChildren })
      lazy!: unknown;
    }
    @uiroutes()
    class GuardedLoadRoutes {
      @uipage({ path: 'items', model: RoutesOpenFixtureModel.name, children: LazyChildRoutes })
      @uiguard({ canLoad: [canLoad] })
      items!: unknown;
    }

    const [route] = toAngularRoutes(GuardedLoadRoutes, options);
    expect(keyOf(route, 'canLoad')).toEqual([canLoad]);
    expect(route.children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId', 'lazy']);
    route.children?.forEach((child) => expect(keyOf(child, 'canLoad'), child.path).toEqual([canLoad]));
  });

  it('keeps a @uipage canLoad on its own route, not on its children', () => {
    const canLoad = () => false;
    @uiroutes()
    class PageLoadRoutes {
      @uipage({ path: 'items', model: RoutesOpenFixtureModel.name, canLoad: [canLoad] })
      items!: unknown;
    }

    const [route] = toAngularRoutes(PageLoadRoutes, options);
    expect(keyOf(route, 'canLoad')).toEqual([canLoad]);
    route.children?.forEach((child) => expect(child).not.toHaveProperty('canLoad'));
  });

  it('uses a matcher only when the route declares no path', () => {
    const matcher = () => null;
    @uiroutes()
    class MatcherRoutes {
      @uipage({ matcher })
      matched!: unknown;

      @uipage({ path: 'explicit', matcher })
      explicit!: unknown;
    }
    @uiroutes()
    class ParentRoutes {
      @uipage({ matcher, children: [{ path: 'leaf' }] })
      parent!: unknown;
    }

    const [matched, explicit] = toAngularRoutes(MatcherRoutes, options);
    expect(keyOf(matched, 'matcher')).toBe(matcher);
    expect(matched.path).toBeUndefined();
    expect(explicit.path).toBe('explicit');
    expect(explicit).not.toHaveProperty('matcher');
    const [parent] = toAngularRoutes(ParentRoutes, options);
    expect(parent.children?.[0]).not.toHaveProperty('matcher');
    TestBed.configureTestingModule({ providers: [provideDecafRoutes(MatcherRoutes, options)] });
    expect(() => TestBed.inject(Router)).not.toThrow();
  });
});

@BlockOperations([OperationKeys.DELETE])
@model()
class Sec62AccountModel extends Model {
  constructor(args?: ModelArg<Sec62AccountModel>) {
    super(args);
  }
}

@model()
class Sec62EnrollmentModel extends Model {
  constructor(args?: ModelArg<Sec62EnrollmentModel>) {
    super(args);
  }
}

describe('transformation — inherit keys', () => {
  const keyOf = (route: object | undefined, key: string): unknown =>
    (route as Record<string, unknown> | undefined)?.[key];
  const crudPaths = ['', ':operation', ':operation/:modelId'];

  it('C9: default key table covers declared and CRUD children', () => {
    const canLeave: CanDeactivateFn<unknown> = () => true;
    @uiroutes()
    class C9Inner {
      @uipage({ path: 'plain' })
      plain!: unknown;

      @uipage({ path: 'items', model: 'CategoryModel' })
      items!: unknown;
    }
    @uiroutes()
    class C9Outer {
      @uipage({ path: 'admin', children: C9Inner, canDeactivate: [canLeave], runGuardsAndResolvers: 'always' })
      @uiguard({ blockOperations: [OperationKeys.DELETE], requires: 'admin.view' })
      @uicanactivate(activateGuard)
      admin!: unknown;
    }

    const [admin] = toAngularRoutes(C9Outer, options);
    const [plain, items] = admin.children ?? [];
    const allChildren = [plain, items, ...(items?.children ?? [])];
    expect(admin.data?.['blockOperations']).toEqual([OperationKeys.DELETE]);
    expect(plain?.data?.['blockOperations']).toEqual([OperationKeys.DELETE]);
    expect(items?.data?.['blockOperations']).toEqual([OperationKeys.DELETE]);
    items?.children?.forEach((child) => expect(child).not.toHaveProperty('data'));
    expect(items?.children?.map((child) => child.path)).toEqual(crudPaths);
    for (const child of allChildren) {
      for (const key of DEFAULT_INHERIT_KEYS.filter((key) => key !== 'canActivate' && key !== 'canDeactivate')) {
        expect(keyOf(child, key), `${child?.path} inherits ${key}`).toBe(keyOf(admin, key));
      }
      expect(keyOf(child, 'roles')).toEqual(keyOf(admin, 'roles'));
    }
  });

  it('C10: omitted inheritKeys defaults to true for declared and CRUD children', () => {
    @uiroutes()
    class C10Inner {
      @uipage({ path: 'plain' })
      plain!: unknown;

      @uipage({ path: 'items', model: 'CategoryModel' })
      items!: unknown;
    }
    @uiroutes()
    class C10Outer {
      @uipage({ path: 'admin', children: C10Inner })
      @uiguard({ roles: ['reader'], namespaces: ['reports'], tenant: 'west' })
      admin!: unknown;
    }

    const [admin] = toAngularRoutes(C10Outer, options);
    const [, items] = admin.children ?? [];
    for (const child of [admin.children?.[0], items, ...(items?.children ?? [])]) {
      expect(keyOf(child, 'roles')).toBe(keyOf(admin, 'roles'));
      expect(keyOf(child, 'namespaces')).toBe(keyOf(admin, 'namespaces'));
      expect(keyOf(child, 'tenant')).toBe('west');
    }
    expect(items?.children?.map((child) => child.path)).toEqual(crudPaths);
  });

  it('C11: true excludes all 16 route-control keys', () => {
    const lazyChildren = () => Promise.resolve([]);
    @uiroutes()
    class C11Inner {
      @uipage({ path: 'leaf' })
      leaf!: unknown;
    }
    @uiroutes()
    class C11Outer {
      @uipage({
        path: 'admin',
        children: C11Inner,
        loadComponent: loginLoader,
        component: PageStub,
        loadChildren: lazyChildren,
        outlet: 'primary',
        resolve: { item: () => 'x' },
        menu: { label: 'admin' },
        page: { title: 'Admin' },
        redirectTo: 'leaf',
        pathMatch: 'full',
        providers: [],
        canActivate: [activateGuard],
        canActivateChild: [activateChildGuard],
        canMatch: [matchGuard],
        canDeactivate: [deactivateGuard],
      })
      @uiguard({ appKey: 'kept' }, true)
      admin!: unknown;
    }

    const [admin] = toAngularRoutes(C11Outer, options);
    const [leaf] = admin.children ?? [];
    const excluded = [
      'path',
      'children',
      'loadComponent',
      'component',
      'loadChildren',
      'outlet',
      'resolve',
      'menu',
      'data',
      'redirectTo',
      'pathMatch',
      'providers',
      'canActivate',
      'canActivateChild',
      'canMatch',
      'canDeactivate',
    ];
    expect(leaf?.path).toBe('leaf');
    for (const key of excluded.filter((key) => !['path', 'loadComponent', 'data'].includes(key))) {
      expect(leaf, `${key} is excluded`).not.toHaveProperty(key);
    }
    expect(leaf?.data).toEqual({ route: '/admin/leaf' });
    expect(leaf?.loadComponent).toBe(pageLoader);
    expect(keyOf(leaf, 'appKey')).toBe('kept');
  });

  it('C12: array additions accumulate only in their subtree', () => {
    @uiroutes()
    class C12Deep {
      @uipage({ path: 'leaf' })
      leaf!: unknown;
    }
    @uiroutes()
    class C12Branch {
      @uipage({ path: 'nested', children: C12Deep })
      nested!: unknown;
    }
    @uiroutes()
    class C12Root {
      @uipage({ path: 'extended', children: C12Branch })
      @uiguard({ roles: ['admin'], namespaces: ['epi'] }, ['roles', 'namespaces'])
      extended!: unknown;

      @uipage({ path: 'sibling', children: [{ path: 'sibling-leaf' }] })
      @uiguard({ roles: ['viewer'], namespaces: ['other'] })
      sibling!: unknown;
    }

    const [extended, sibling] = toAngularRoutes(C12Root, options);
    const leaf = extended.children?.[0]?.children?.[0];
    for (const route of [extended.children?.[0], leaf]) {
      expect(keyOf(route, 'roles')).toBe(keyOf(extended, 'roles'));
      expect(keyOf(route, 'namespaces')).toBe(keyOf(extended, 'namespaces'));
    }
    expect(keyOf(sibling.children?.[0], 'roles')).toEqual(['viewer']);
    expect(keyOf(sibling.children?.[0], 'namespaces')).toEqual(['other']);
  });

  it('C13: false resets before incoming copy and permits later opt in', () => {
    @uiroutes()
    class C13Deep {
      @uipage({ path: 'stopped' })
      stopped!: unknown;

      @uipage({ path: 'enabled', children: [{ path: 'selected-leaf' }] })
      @uiguard({ selected: 'yes' }, ['selected'])
      enabled!: unknown;
    }
    @uiroutes()
    class C13Middle {
      @uipage({ path: 'reset', children: C13Deep })
      @uiguard({}, false)
      reset!: unknown;
    }
    @uiroutes()
    class C13Root {
      @uipage({ path: 'admin', children: C13Middle })
      @uiguard({ roles: ['reader'], namespaces: ['reports'], tenant: 'west' }, true)
      admin!: unknown;
    }

    const [admin] = toAngularRoutes(C13Root, options);
    const reset = admin.children?.[0];
    const [stopped, enabled] = reset?.children ?? [];
    const selectedLeaf = enabled?.children?.[0];
    for (const route of [reset, stopped, enabled, selectedLeaf]) {
      expect(route).not.toHaveProperty('roles');
      expect(route).not.toHaveProperty('namespaces');
      expect(route).not.toHaveProperty('tenant');
    }
    expect(keyOf(selectedLeaf, 'selected')).toBe('yes');
  });

  it('C14: own values including empty values win', () => {
    @uiroutes()
    class C14Inner {
      @uipage({ path: 'open' })
      @uiguard({ requires: '', roles: [], blockOperations: [] })
      open!: unknown;
    }
    @uiroutes()
    class C14Outer {
      @uipage({ path: 'admin', children: C14Inner })
      @uiguard({ requires: 'admin.view', roles: ['reader'], blockOperations: [OperationKeys.DELETE] }, true)
      admin!: unknown;
    }

    const [admin] = toAngularRoutes(C14Outer, options);
    const [open] = admin.children ?? [];
    expect(keyOf(open, 'requires')).toBe('');
    expect(keyOf(open, 'roles')).toEqual([]);
    expect(keyOf(open, 'blockOperations')).toEqual([]);
  });

  it('C15: blockOperations precedence table', () => {
    @uiroutes()
    class C15Inner {
      @uipage({ path: 'own', model: Sec62AccountModel.name })
      @uiguard({ blockOperations: [OperationKeys.CREATE] })
      own!: unknown;

      @uipage({ path: 'empty', model: Sec62AccountModel.name })
      @uiguard({ blockOperations: [] })
      empty!: unknown;

      @uipage({ path: 'model', model: Sec62AccountModel.name })
      model!: unknown;

      @uipage({ path: 'parent', model: Sec62EnrollmentModel.name })
      parent!: unknown;
    }
    @uiroutes()
    class C15Outer {
      @uipage({ path: 'admin', children: C15Inner })
      @uiguard({ blockOperations: [OperationKeys.UPDATE] })
      admin!: unknown;

      @uipage({ path: 'free', model: RoutesOpenFixtureModel.name })
      free!: unknown;
    }

    const [admin, free] = toAngularRoutes(C15Outer, options);
    const children = admin.children ?? [];
    const outcomes: [unknown, object | undefined, object | undefined][] = [
      [[OperationKeys.CREATE], children[0], children[0]?.children?.[0]],
      [[], children[1], children[1]?.children?.[0]],
      [[OperationKeys.DELETE], children[2], children[2]?.children?.[0]],
      [[OperationKeys.UPDATE], children[3], children[3]?.children?.[0]],
    ];
    for (const [expected, route, leaf] of outcomes) {
      expect(keyOf(route, 'blockOperations')).toEqual(expected);
      expect(keyOf(leaf, 'blockOperations')).toEqual(expected);
      expect((route as { data?: Record<string, unknown> } | undefined)?.data?.['blockOperations']).toEqual(expected);
    }
    expect(free).not.toHaveProperty('blockOperations');
  });

  it('C16: plain route arrays retain default inheritance', () => {
    const parentGuard = [activateGuard];
    const routes = toAngularRoutes(
      [{ path: 'group', canActivate: parentGuard, children: [{ path: 'leaf' }] }] as IDcfUiRouteConfig[],
      options
    );
    expect(keyOf(routes[0].children?.[0], 'canActivate')).toBe(parentGuard);
  });

  it('C17: native guard keys in props fail closed', () => {
    for (const key of ['canActivate', 'canActivateChild', 'canMatch', 'canDeactivate']) {
      @uiroutes()
      class InvalidRoutes {
        @uipage({ path: 'invalid' })
        @uiguard({ [key]: [] })
        invalid!: unknown;
      }
      expect(() => toAngularRoutes(InvalidRoutes, options)).toThrow(InternalError);
      expect(() => toAngularRoutes(InvalidRoutes, options)).toThrow(key);
    }
  });

  it('C18: inheritKeys stays reserved inside props', () => {
    @uiroutes()
    class InvalidRoutes {
      @uipage({ path: 'invalid' })
      @uiguard({ inheritKeys: ['roles'] })
      invalid!: unknown;
    }
    expect(() => toAngularRoutes(InvalidRoutes, options)).toThrow(InternalError);
    expect(() => toAngularRoutes(InvalidRoutes, options)).toThrow('inheritKeys');
  });
});

describe('default page rule', () => {
  it('applies the default page loader to a routable leaf without loadComponent/component', () => {
    const [route] = toAngularRoutes([{ path: 'plain' }], options);
    expect(route.loadComponent).toBe(pageLoader);
  });

  it('uses the route loadComponent when given, without overriding it', () => {
    const [route] = toAngularRoutes([{ path: 'plain', loadComponent: pageLoader }], options);
    expect(route.loadComponent).toBe(pageLoader);
  });

  it('never applies the default page to a redirect route', () => {
    const [route] = toAngularRoutes([{ path: '', redirectTo: 'dashboard', pathMatch: 'full' }], options);
    expect(route.loadComponent).toBeUndefined();
    expect(route.component).toBeUndefined();
  });

  it('never applies the default page to a hand-declared group parent, but transforms children recursively', () => {
    const [route] = toAngularRoutes(
      [
        {
          path: 'parent',
          children: [{ path: 'child', views: { list: { tag: 'ngx-decaf-list', props: { createButton: true } } } }],
        },
      ],
      options
    );

    expect(route.loadComponent).toBeUndefined();
    expect(route.children).toHaveLength(1);
    expect(route.children?.[0].loadComponent).toBe(pageLoader);
    expect(route.children?.[0].data?.['views']).toEqual({
      list: { tag: 'ngx-decaf-list', props: { createButton: true } },
      crud: undefined,
    });
  });

  it('falls back to the library DcfPageComponent loader when no pageComponent override is configured', async () => {
    const [plain] = toAngularRoutes([{ path: 'orphan' }], {});
    const [crud] = toAngularRoutes([{ path: 'Categories', model: 'CategoryModel' }], {});
    const { DcfPageComponent } = await import('../../components/page/page.component');
    expect(await plain.loadComponent?.()).toBe(DcfPageComponent);
    expect(crud.children?.every((child) => child.loadComponent === plain.loadComponent)).toBe(true);
  });
});

describe('validation', () => {
  it('throws when a ** wildcard is not the last route at its level', () => {
    expect(() => toAngularRoutes([{ path: '**' }, { path: 'a' }], options)).toThrow(InternalError);
    expect(() => toAngularRoutes([{ path: '**' }, { path: 'a' }], options)).toThrow(/\*\*/);

    expect(() => toAngularRoutes([{ path: 'a', children: [{ path: '**' }, { path: 'nested' }] }], options)).toThrow(
      InternalError
    );
  });

  it('throws when a path is duplicated at the same level', () => {
    expect(() => toAngularRoutes([{ path: 'a' }, { path: 'b' }, { path: 'a' }], options)).toThrow(InternalError);
    expect(() => toAngularRoutes([{ path: 'a' }, { path: 'b' }, { path: 'a' }], options)).toThrow(/duplicate/);
  });

  it('allows multiple empty paths at the same level', () => {
    expect(toAngularRoutes([{ path: '' }, { path: '' }, { path: 'a' }], options).map((route) => route.path)).toEqual([
      '',
      '',
      'a',
    ]);
  });

  it('throws when model is given as an instance', () => {
    expect(() => toAngularRoutes([{ path: 'a', model: {} as IDcfUiRouteConfig['model'] }], options)).toThrow(
      InternalError
    );
    expect(() => toAngularRoutes([{ path: 'a', model: {} as IDcfUiRouteConfig['model'] }], options)).toThrow(
      /instance/
    );
  });
});

describe('provideDecafRoutes', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
  });

  it('returns the wrapped environment providers with the expanded routes on the router config', () => {
    const provider = provideDecafRoutes(
      [
        { path: '', redirectTo: 'Categories', pathMatch: 'full' },
        { path: 'Categories', model: 'CategoryModel' },
      ],
      options
    );

    // `EnvironmentProviders` is a type-only brand in Angular 21: assert the wrapped (non-array)
    // shape and let the router config below prove the provider actually registered.
    expect(provider).toBeTruthy();
    expect(Array.isArray(provider)).toBe(false);

    TestBed.configureTestingModule({ providers: [provider] });
    const router = TestBed.inject(Router);
    expect(router.config[0].redirectTo).toBe('Categories');
    expect(router.config[1].path).toBe('Categories');
    expect(router.config[1].children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId']);
  });

  it('defaults the RouteReuseStrategy to IonicRouteStrategy', () => {
    TestBed.configureTestingModule({ providers: [provideDecafRoutes([], options)] });
    expect(TestBed.inject(RouteReuseStrategy)).toBeInstanceOf(IonicRouteStrategy);
  });

  it('omits the RouteReuseStrategy when reuseStrategy is false (Angular default applies)', () => {
    TestBed.configureTestingModule({ providers: [provideDecafRoutes([], { ...options, reuseStrategy: false })] });
    // Angular's provideRouter always registers its own default strategy, so the provider is
    // never missing — asserting it is NOT the Ionic one proves ours was omitted.
    expect(TestBed.inject(RouteReuseStrategy)).not.toBeInstanceOf(IonicRouteStrategy);
  });

  it('uses the configured reuse strategy class when given', () => {
    class CustomStrategy extends IonicRouteStrategy {}

    TestBed.configureTestingModule({
      providers: [provideDecafRoutes([], { ...options, reuseStrategy: CustomStrategy })],
    });
    expect(TestBed.inject(RouteReuseStrategy)).toBeInstanceOf(CustomStrategy);
  });

  it('provides the menu config when given and nothing when omitted', () => {
    const menu = { handlers: { filter: () => true } };
    TestBed.configureTestingModule({ providers: [provideDecafRoutes([], { ...options, menu })] });
    expect(TestBed.inject(DECAF_MENU_CONFIG)).toEqual(menu);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideDecafRoutes([], options)] });
    expect(() => TestBed.inject(DECAF_MENU_CONFIG)).toThrow();
  });

  it('always enables component input binding (no opt-out)', async () => {
    TestBed.configureTestingModule({
      providers: [provideDecafRoutes([{ path: 'item/:modelId', component: DcfPageStub }], options)],
    });
    const fixture = TestBed.createComponent(HostStub);
    await fixture.whenStable();

    await TestBed.inject(Router).navigateByUrl('/item/42');
    await fixture.whenStable();

    const page = fixture.debugElement.query(By.directive(DcfPageStub))?.componentInstance as DcfPageStub;
    expect(page).toBeDefined();
    expect(page.modelId()).toBe('42');
  });

  it('accepts a plain route array without any decorated class', () => {
    const provider = provideDecafRoutes([{ path: 'plain', loadComponent: pageLoader }], {});
    TestBed.configureTestingModule({ providers: [provider] });
    expect(TestBed.inject(Router).config.map((route) => route.path)).toEqual(['plain']);
  });
});
