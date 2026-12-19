import { Injectable, InjectionToken, inject, type Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type {
  ActivatedRouteSnapshot,
  CanActivateFn,
  GuardResult,
  MaybeAsync,
  Route,
  RouterStateSnapshot,
  UrlSegment,
} from '@angular/router';
import { pk } from '@decaf-ts/core';
import { Model, model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uilistmodel, uimodel } from '@decaf-ts/ui-decorators';
import { uicanactivate, uicanactivatechild, uicandeactivate, uicanmatch, uiguard, uipage, uiroutes } from '../engine/uidecorators';
import { toAngularRoutes } from '../engine/routes';
import { DcfGuard } from './DcfGuard';

const pageLoader = (): Promise<Type<unknown>> => Promise.resolve(class GuardPageStub {});

@Injectable({ providedIn: 'root' })
class OverrideCanActivateGuard extends DcfGuard {
  override canActivate(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): MaybeAsync<GuardResult> {
    return false;
  }
}

@Injectable({ providedIn: 'root' })
class ChildOnlyGuard {
  canActivateChild(_childRoute: ActivatedRouteSnapshot, _state: RouterStateSnapshot): MaybeAsync<GuardResult> {
    return false;
  }
}

@Injectable({ providedIn: 'root' })
class MatchGuard extends DcfGuard {
  override canMatch(_route: Route, segments: UrlSegment[]): MaybeAsync<GuardResult> {
    return segments.length === 2;
  }
}

@Injectable({ providedIn: 'root' })
class DeactivateGuard extends DcfGuard {
  override canDeactivate(
    _component: unknown,
    _currentRoute: ActivatedRouteSnapshot,
    _currentState: RouterStateSnapshot,
    _nextState?: RouterStateSnapshot
  ): MaybeAsync<GuardResult> {
    return false;
  }
}

const GUARD_DEPENDENCY = new InjectionToken<string>('DCF_GUARD_DEPENDENCY');

@Injectable({ providedIn: 'root' })
class InjectedDependencyGuard extends DcfGuard {
  private readonly dependency = inject(GUARD_DEPENDENCY);

  override canActivate(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): MaybeAsync<GuardResult> {
    return this.dependency === 'resolved-by-di';
  }
}

@model()
@uimodel('ngx-decaf-crud-form')
@uilistmodel('ngx-decaf-list-item')
class CrudGuardModel extends Model {
  @pk({ type: Number })
  id!: number;

  constructor(args: ModelArg<CrudGuardModel> = {}) {
    super(args);
  }
}

const plainFn: CanActivateFn = () => true;

@uiroutes()
class ClassGuardRoutes {
  @uipage({ path: 'activate' })
  @uicanactivate(OverrideCanActivateGuard)
  activate!: unknown;

  @uipage({ path: 'activate-child' })
  @uicanactivatechild(ChildOnlyGuard)
  activateChild!: unknown;

  @uipage({ path: 'bare' })
  @uiguard({ roles: ['admin'] }, true, OverrideCanActivateGuard)
  bare!: unknown;

  @uipage({ path: 'match' })
  @uicanmatch(MatchGuard)
  match!: unknown;

  @uipage({ path: 'deactivate' })
  @uicandeactivate(DeactivateGuard)
  deactivate!: unknown;

  @uipage({ path: 'plain' })
  @uicanactivate(plainFn)
  plain!: unknown;

  @uipage({ path: 'injected' })
  @uicanactivate(InjectedDependencyGuard)
  injected!: unknown;

  @uipage({ path: 'crud-guard', model: CrudGuardModel })
  @uicanactivate(InjectedDependencyGuard)
  crud!: unknown;
}

const snapshot = {} as ActivatedRouteSnapshot;
const state = { url: '/' } as RouterStateSnapshot;

describe('DcfGuard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: GUARD_DEPENDENCY, useValue: 'resolved-by-di' }],
    });
  });

  it('default methods allow navigation', () => {
    const guard = new DcfGuard();
    expect(guard.canActivate(snapshot, state)).toBe(true);
    expect(guard.canActivateChild(snapshot, state)).toBe(true);
    expect(guard.canMatch({ path: 'x' } as Route, [{} as UrlSegment])).toBe(true);
    expect(guard.canDeactivate({}, snapshot, state, state)).toBe(true);
  });

  it('converts a DcfGuard subclass passed to @uicanactivate into a functional guard calling the override', () => {
    const [route] = toAngularRoutes(ClassGuardRoutes, { pageComponent: pageLoader }).filter(
      (r) => r.path === 'activate'
    );
    const fn = route.canActivate?.[0] as CanActivateFn;
    expect(typeof fn).toBe('function');
    expect(TestBed.runInInjectionContext(() => fn(snapshot, state))).toBe(false);
  });

  it('supports a class not extending DcfGuard in @uicanactivatechild', () => {
    const [route] = toAngularRoutes(ClassGuardRoutes, { pageComponent: pageLoader }).filter(
      (r) => r.path === 'activate-child'
    );
    const fn = route.canActivateChild?.[0] as CanActivateFn;
    expect(typeof fn).toBe('function');
    expect(TestBed.runInInjectionContext(() => fn(snapshot, state))).toBe(false);
  });

  it('maps a bare guard class on @uiguard(config, true, Class) to canActivate', () => {
    const [route] = toAngularRoutes(ClassGuardRoutes, { pageComponent: pageLoader }).filter((r) => r.path === 'bare');
    const fn = route.canActivate?.[0] as CanActivateFn;
    expect(typeof fn).toBe('function');
    expect(TestBed.runInInjectionContext(() => fn(snapshot, state))).toBe(false);
  });

  it('passes a plain guard function through unchanged', () => {
    const [route] = toAngularRoutes(ClassGuardRoutes, { pageComponent: pageLoader }).filter((r) => r.path === 'plain');
    expect(route.canActivate?.[0]).toBe(plainFn);
  });

  it('converts a guard class passed to @uicanmatch, forwarding its arguments', () => {
    const [route] = toAngularRoutes(ClassGuardRoutes, { pageComponent: pageLoader }).filter((r) => r.path === 'match');
    const fn = route.canMatch?.[0] as (...args: [Route, UrlSegment[]]) => unknown;
    expect(typeof fn).toBe('function');
    expect(TestBed.runInInjectionContext(() => fn({} as Route, [{}, {}] as UrlSegment[]))).toBe(true);
    expect(TestBed.runInInjectionContext(() => fn({} as Route, [{}] as UrlSegment[]))).toBe(false);
  });

  it('converts a guard class passed to @uicandeactivate into a functional guard calling the override', () => {
    const [route] = toAngularRoutes(ClassGuardRoutes, { pageComponent: pageLoader }).filter(
      (r) => r.path === 'deactivate'
    );
    const fn = route.canDeactivate?.[0] as (...args: unknown[]) => unknown;
    expect(typeof fn).toBe('function');
    expect(TestBed.runInInjectionContext(() => fn({}, snapshot, state, state))).toBe(false);
  });

  it('resolves a guard class through inject() so its constructor dependencies are available', () => {
    const [route] = toAngularRoutes(ClassGuardRoutes, { pageComponent: pageLoader }).filter(
      (r) => r.path === 'injected'
    );
    const fn = route.canActivate?.[0] as CanActivateFn;
    expect(typeof fn).toBe('function');
    expect(TestBed.runInInjectionContext(() => fn(snapshot, state))).toBe(true);
  });

  it('bridges a class guard onto the generated CRUD children of a model route', () => {
    const [route] = toAngularRoutes(ClassGuardRoutes, { pageComponent: pageLoader }).filter(
      (r) => r.path === 'crud-guard'
    );
    expect(route.children?.map((child) => child.path)).toEqual(['', ':operation', ':operation/:modelId']);
    for (const child of route.children ?? []) {
      const fn = child.canActivate?.[0];
      expect(typeof fn).toBe('function');
      expect(fn).not.toBe(InjectedDependencyGuard);
      expect(TestBed.runInInjectionContext(() => (fn as CanActivateFn)(snapshot, state))).toBe(true);
    }
  });
});
