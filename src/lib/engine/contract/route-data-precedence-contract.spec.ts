/**
 * @module lib/engine/contract/route-data-precedence-contract.spec
 * @description Contract for merged route views and route-data precedence.
 * @summary View configuration emits as one `views` key. Page inputs remain independent, and
 * generated model/route keys override caller data.
 */
import type { Type } from '@angular/core';
import { Component } from '@angular/core';
import type { IDcfUiRouteConfig } from '../interfaces';
import { toAngularRoutes } from '../routes';

/** @description Stand-in default page. */
@Component({ selector: 'ngx-decaf-route-precedence-page', standalone: true, template: '' })
class PrecedencePageStub {}

const pageLoader = (): Promise<Type<unknown>> => Promise.resolve(PrecedencePageStub);
const options = { pageComponent: pageLoader };

/** @description Transforms one config and returns its parent route. */
function routeOf(config: IDcfUiRouteConfig) {
  const [route] = toAngularRoutes([config], options);
  return route;
}

/** @description Reads generated route data. */
function dataOf(config: IDcfUiRouteConfig): Record<string, unknown> {
  return (routeOf(config).data ?? {}) as Record<string, unknown>;
}

describe('route data — merged views and page inputs', () => {
  it('consumes shorthand-only list and CRUD views into data.views', () => {
    const config = {
      path: 'a',
      model: 'M',
      list: { tag: 'short-list', props: { createButton: false } },
      crud: { tag: 'short-form' },
    } as unknown as IDcfUiRouteConfig;
    const route = routeOf(config);
    expect(route.data?.['views']).toEqual({
      list: { tag: 'short-list', props: { createButton: false } },
      crud: { tag: 'short-form' },
    });
    expect(route).not.toHaveProperty('list');
    expect(route).not.toHaveProperty('crud');
  });

  it('keeps views-only entries in data.views', () => {
    const data = dataOf({
      path: 'a',
      model: 'M',
      views: { list: { tag: 'view-list' }, crud: { tag: 'view-form' } },
    });
    expect(data['views']).toEqual({ list: { tag: 'view-list' }, crud: { tag: 'view-form' } });
  });

  it('merges shorthand over views by key, including nested props', () => {
    const config = {
      path: 'a',
      model: 'M',
      views: {
        list: { tag: 'view-list', props: { createButton: true, limit: 5 } },
        crud: { tag: 'view-form' },
      },
      list: { tag: 'short-list', props: { createButton: false } },
      crud: { tag: 'short-form' },
    } as unknown as IDcfUiRouteConfig;
    const route = routeOf(config);
    expect(route.data?.['views']).toEqual({
      list: { tag: 'short-list', props: { createButton: false, limit: 5 } },
      crud: { tag: 'short-form' },
    });
    expect(route).not.toHaveProperty('list');
    expect(route).not.toHaveProperty('crud');
  });

  it('removes legacy generated keys while preserving Angular Route.component passthrough', () => {
    const component = PrecedencePageStub;
    const route = routeOf({
      path: 'a',
      model: 'M',
      views: { list: { tag: 'app-list', props: { createButton: false } }, crud: { tag: 'app-form' } },
      component,
    });
    const data = route.data ?? {};
    expect(data['views']).toEqual({
      list: { tag: 'app-list', props: { createButton: false } },
      crud: { tag: 'app-form' },
    });
    for (const removed of ['renderers', 'component', 'listProps', 'formProps']) {
      expect(data).not.toHaveProperty(removed);
    }
    expect(route.component).toBe(component);
  });

  it('generated keys beat caller data, and page inputs beat both', () => {
    const data = dataOf({
      path: 'a',
      model: 'M',
      data: { modelName: 'caller', custom: 'kept', title: 'from-data' },
      page: { title: 'from-page' },
    });
    expect(data['modelName']).toBe('M');
    expect(data['custom']).toBe('kept');
    expect(data['title']).toBe('from-page');
  });

  it('keeps page.props separate from views props', () => {
    const data = dataOf({
      path: 'a',
      model: 'M',
      views: { list: { props: { createButton: false } } },
      page: { props: { searchbarPlaceholder: 'p' } },
    });
    expect(data['props']).toEqual({ searchbarPlaceholder: 'p' });
    expect(data['views']).toEqual({ list: { props: { createButton: false } } });
  });

  it('passes raw views without replacing route model or modelName', () => {
    const model = () => Promise.resolve(class ListModel {});
    const views = { list: { model } };
    const data = dataOf({ path: 'a', model: 'RouteModel', views });
    expect(data['views']).toEqual({ list: views.list, crud: undefined });
    expect(data).not.toHaveProperty('model');
    expect(data['modelName']).toBe('RouteModel');
  });

  it('normalizes page.model to modelName, not the loaded-model input', () => {
    const data = dataOf({ path: 'a', page: { model: 'FromPage' } });
    expect(data['modelName']).toBe('FromPage');
    expect(data).not.toHaveProperty('model');
  });

  it('does not bind page inputs for a route with a custom loader', () => {
    const route = routeOf({ path: 'a', model: 'M', loadComponent: pageLoader, page: { title: 'ignored' } });
    expect(route.data ?? {}).not.toHaveProperty('title');
  });

  it('keeps the declared route path default and page.route override', () => {
    expect(dataOf({ path: 'Things', model: 'M' })['route']).toBe('/Things');
    expect(dataOf({ path: 'Things', model: 'M', page: { route: '/custom' } })['route']).toBe('/custom');
  });
});
