import { Location } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { RouteDirections } from '../../shared/constants';
import { NgxRouterService } from './router.service';

/**
 * Replaces router.url on the provided Router instance for a test.
 * url is a getter on Router, so a configurable defineProperty override is the only
 * way to pin it without performing real navigations.
 */
function setRouterUrl(router: Router, url: string): void {
  Object.defineProperty(router, 'url', { value: url, configurable: true });
}

/**
 * Replaces the query-param state on the ActivatedRoute snapshot the service reads.
 * The service captured ActivatedRoute at construction; its snapshot is the state the
 * parse/has/get methods consult.
 */
function setSnapshotParams(snapshot: object, params: Record<string, string>): void {
  Object.defineProperty(snapshot, 'queryParams', { value: params, configurable: true });
  Object.defineProperty(snapshot, 'queryParamMap', {
    value: convertToParamMap(params),
    configurable: true,
  });
}

describe('NgxRouterService', () => {
  let service: NgxRouterService;
  let router: Router;
  let route: ActivatedRoute;
  let location: Location;
  let navController: {
    navigateRoot: ReturnType<typeof vi.fn>;
    navigateForward: ReturnType<typeof vi.fn>;
    navigateBack: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    navController = {
      navigateRoot: vi.fn(async () => true),
      navigateForward: vi.fn(async () => true),
      navigateBack: vi.fn(async () => true),
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: NavController, useValue: navController }],
    });
    service = TestBed.inject(NgxRouterService);
    router = TestBed.inject(Router);
    route = TestBed.inject(ActivatedRoute);
    location = TestBed.inject(Location);
  });

  it('parses every query param when called without arguments', () => {
    setSnapshotParams(route.snapshot, { a: '1', b: '2' });
    expect(service.parseAllQueryParams()).toEqual([{ a: '1' }, { b: '2' }]);
  });

  it('wraps a single string param into a one-element list', () => {
    setSnapshotParams(route.snapshot, { page: '3' });
    expect(service.parseAllQueryParams('page')).toEqual([{ page: '3' }]);
  });

  it('parses an explicit list of params, with null for the missing ones', () => {
    setSnapshotParams(route.snapshot, { a: '1' });
    expect(service.parseAllQueryParams(['a', 'missing'])).toEqual([{ a: '1' }, { missing: null }]);
  });

  it('hasQueryParam reflects the snapshot state', () => {
    setSnapshotParams(route.snapshot, { page: '3' });
    expect(service.hasQueryParam('page')).toBe(true);
    expect(service.hasQueryParam('absent')).toBe(false);
  });

  it('getQueryParam and getQueryParamValue read a single param', () => {
    setSnapshotParams(route.snapshot, { page: '3' });
    expect(service.getQueryParam('page')).toEqual({ page: '3' });
    expect(service.getQueryParamValue('page')).toBe('3');
    // an absent param still yields a null-valued entry; only the value helper maps to undefined
    expect(service.getQueryParam('absent')).toEqual({ absent: null });
    expect(service.getQueryParamValue('absent')).toBeUndefined();
  });

  it('getLastUrlSegment splits the router URL and returns the last segment', () => {
    setRouterUrl(router, '/categories/detail/42');
    expect(service.getLastUrlSegment()).toBe('42');
  });

  it('getCurrentUrl strips the leading slash from the router URL', () => {
    setRouterUrl(router, '/categories/detail/42');
    expect(service.getCurrentUrl()).toBe('categories/detail/42');
  });

  it('getCurrentUrl falls back to the window pathname when the router is at root', () => {
    setRouterUrl(router, '/');
    history.pushState({}, '', '/context.html');
    try {
      expect(service.getCurrentUrl()).toBe('context.html');
    } finally {
      history.pushState({}, '', '/');
    }
  });

  it('getPreviousUrl returns undefined when no navigation is in flight', () => {
    Object.defineProperty(router, 'currentNavigation', {
      value: () => null,
      configurable: true,
    });
    Object.defineProperty(router, 'getCurrentNavigation', {
      value: () => null,
      configurable: true,
    });
    expect(service.getPreviousUrl()).toBeUndefined();
  });

  it('getPreviousUrl returns the previous navigation final url when present', () => {
    Object.defineProperty(router, 'currentNavigation', {
      value: () => ({
        previousNavigation: { finalUrl: { toString: (): string => '/previous' } },
      }),
      configurable: true,
    });
    expect(service.getPreviousUrl()).toBe('/previous');
  });

  it('backToLastPage dispatches the back event and calls location.back', () => {
    const backSpy = vi.spyOn(location, 'back').mockImplementation((): void => undefined);
    const dispatched = vi.fn();
    globalThis.window.addEventListener(ComponentEventNames.BackButtonClickEvent, dispatched);
    try {
      service.backToLastPage();
      expect(backSpy).toHaveBeenCalledTimes(1);
      expect(dispatched).toHaveBeenCalledTimes(1);
    } finally {
      globalThis.window.removeEventListener(ComponentEventNames.BackButtonClickEvent, dispatched);
    }
  });

  it('navigate defaults to forward and dispatches to the matching NavController method', async () => {
    await service.navigate('/a');
    expect(navController.navigateForward).toHaveBeenCalledWith('/a', undefined);
    await service.navigate('/a', RouteDirections.ROOT);
    expect(navController.navigateRoot).toHaveBeenCalledWith('/a', undefined);
    await service.navigate('/a', RouteDirections.FORWARD);
    expect(navController.navigateForward).toHaveBeenCalledWith('/a', undefined);
    await service.navigate('/a', RouteDirections.BACK);
    expect(navController.navigateBack).toHaveBeenCalledWith('/a', undefined);
  });
});
