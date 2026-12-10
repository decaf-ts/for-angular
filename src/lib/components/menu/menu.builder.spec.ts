import { OperationKeys } from '@decaf-ts/db-decorators';
import { describe, expect, it } from 'vitest';
import type { IDcfRouteOptions } from '../../shared/types';
import { builMenu, filterRoutes } from './menu.builder';

describe('builMenu (S1: Route table to nested tree)', () => {
  it('C1: A route with menu.label: "Home" and path: "dashboard" yields label === "Home". The same route without menu.label yields label === "dashboard". Neither is prefixed nor concatenated with its parent path', async () => {
    const fixtureRoutes: IDcfRouteOptions[] = [
      {
        path: 'admin',
        children: [
          {
            path: 'dashboard',
            menu: { label: 'Home' },
          },
          {
            path: 'overview',
            menu: {},
          },
        ],
      },
    ];

    const items = await builMenu(fixtureRoutes);
    expect(items.length).toBe(2);
    expect(items[0].label).toBe('Home');
    expect(items[1].label).toBe('overview');
  });

  it('C2: A route with no menu key produces no item, and its menu-tagged children appear at the parents level. { path: "", children: [a, b] } yields [a, b] at the root', async () => {
    const fixtureRoutes: IDcfRouteOptions[] = [
      {
        path: '',
        children: [
          { path: 'a', menu: { label: 'A' } },
          { path: 'b', menu: { label: 'B' } },
        ],
      },
    ];

    const items = await builMenu(fixtureRoutes);
    expect(items.length).toBe(2);
    expect(items[0].label).toBe('A');
    expect(items[1].label).toBe('B');
  });

  it('C3: A 4-level fixture, with menu at every level, yields an item tree of depth 4, where items[0].children[0].children[0].children[0] exists', async () => {
    const fixtureRoutes: IDcfRouteOptions[] = [
      {
        path: 'level1',
        menu: { label: 'L1' },
        children: [
          {
            path: 'level2',
            menu: { label: 'L2' },
            children: [
              {
                path: 'level3',
                menu: { label: 'L3' },
                children: [
                  {
                    path: 'level4',
                    menu: { label: 'L4' },
                  },
                ],
              },
            ],
          },
        ],
      },
    ];

    const items = await builMenu(fixtureRoutes);
    expect(items[0]?.children?.[0]?.children?.[0]?.children?.[0]).toBeDefined();
    expect(items[0].children![0].children![0].children![0].label).toBe('L4');
  });

  it('C4: url is the absolute join of the non-empty ancestor segments. admin > users gives /admin/users, "" > users gives /users, and top-level dashboard gives /dashboard', async () => {
    const fixtureRoutes: IDcfRouteOptions[] = [
      {
        path: 'admin',
        menu: { label: 'Admin' },
        children: [
          {
            path: 'users',
            menu: { label: 'Users' },
          },
        ],
      },
      {
        path: '',
        children: [
          {
            path: 'users',
            menu: { label: 'Users Root' },
          },
        ],
      },
      {
        path: 'dashboard',
        menu: { label: 'Dashboard' },
      },
    ];

    const items = await builMenu(fixtureRoutes);
    expect(items[0].children?.[0]?.url).toBe('/admin/users');
    expect(items[1].url).toBe('/users');
    expect(items[2].url).toBe('/dashboard');
  });

  it('C5: Routes with path: "**" or with redirectTo produce no item, even when they carry menu', async () => {
    const fixtureRoutes: IDcfRouteOptions[] = [
      { path: '**', menu: { label: 'CatchAll' } },
      { path: 'old', redirectTo: 'dashboard', menu: { label: 'Old' } },
      { path: 'valid', menu: { label: 'Valid' } },
    ];

    const items = await builMenu(fixtureRoutes);
    expect(items.length).toBe(1);
    expect(items[0].label).toBe('Valid');
  });

  it('C6: menu.separator: true yields separator === true and url === undefined', async () => {
    const fixtureRoutes: IDcfRouteOptions[] = [
      {
        path: 'section',
        menu: { label: 'Divider', separator: true },
      },
    ];

    const items = await builMenu(fixtureRoutes);
    expect(items.length).toBe(1);
    expect(items[0].separator).toBe(true);
    expect(items[0].url).toBeUndefined();
  });

  it('defaults a menu route with menu children to a separator', async () => {
    const [item] = await builMenu([
      {
        path: 'section',
        menu: { label: 'Section' },
        children: [{ path: 'child', menu: { label: 'Child' } }],
      },
    ]);

    expect(item).toMatchObject({ label: 'Section', separator: true });
    expect(item.url).toBeUndefined();
    expect(item.children?.map((child) => child.label)).toEqual(['Child']);
  });

  it('respects separator: false on a menu route with menu children', async () => {
    const [item] = await builMenu([
      {
        path: 'section',
        menu: { label: 'Section', separator: false },
        children: [{ path: 'child', menu: { label: 'Child' } }],
      },
    ]);

    expect(item).toMatchObject({ label: 'Section' });
    expect(item.separator).toBeUndefined();
    expect(item.children?.map((child) => child.label)).toEqual(['Child']);
  });

  it('C7: icon, color and activeWhen from menu are deep-equal on the item', async () => {
    const fixtureRoutes: IDcfRouteOptions[] = [
      {
        path: 'items',
        menu: {
          label: 'Items',
          icon: 'box',
          color: 'primary',
          activeWhen: ['items-active', 'stock'],
        },
      },
    ];

    const items = await builMenu(fixtureRoutes);
    expect(items[0].icon).toBe('box');
    expect(items[0].color).toBe('primary');
    expect(items[0].activeWhen).toEqual(['items-active', 'stock']);
  });

  it('C8: products, products/:operation and products/:operation/:modelId, all with menu, yield exactly one item, /products. Routes with a segment equal to any of OperationKeys.CREATE/READ/UPDATE/DELETE yield no item', async () => {
    const crudKeys = [OperationKeys.CREATE, OperationKeys.READ, OperationKeys.UPDATE, OperationKeys.DELETE];

    const fixtureRoutes: IDcfRouteOptions[] = [
      { path: 'products', menu: { label: 'Products' } },
      { path: 'products/:operation', menu: { label: 'Op' } },
      { path: 'products/:operation/:modelId', menu: { label: 'Model' } },
    ];

    for (const key of crudKeys) {
      fixtureRoutes.push({
        path: `records/${key}`,
        menu: { label: `Record-${key}` },
      });
    }

    const items = await builMenu(fixtureRoutes);
    expect(items.length).toBe(1);
    expect(items[0].url).toBe('/products');
  });

  it('C9: Two menu routes that resolve to /a yield one item, the first declared. Three separators (Components, Form Elements, Pages), all without url, all survive', async () => {
    const fixtureRoutes: IDcfRouteOptions[] = [
      { path: 'a', menu: { label: 'First A' } },
      { path: 'a', menu: { label: 'Second A' } },
      { path: 'c1', menu: { label: 'Components', separator: true } },
      { path: 'c2', menu: { label: 'Form Elements', separator: true } },
      { path: 'c3', menu: { label: 'Pages', separator: true } },
    ];

    const items = await builMenu(fixtureRoutes);
    expect(items.length).toBe(4);
    expect(items[0].label).toBe('First A');
    expect(items[0].url).toBe('/a');
    expect(items[1].label).toBe('Components');
    expect(items[1].url).toBeUndefined();
    expect(items[2].label).toBe('Form Elements');
    expect(items[2].url).toBeUndefined();
    expect(items[3].label).toBe('Pages');
    expect(items[3].url).toBeUndefined();
  });
});

describe('filterRoutes', () => {
  it('drops a denied route and its subtree', async () => {
    const routes: IDcfRouteOptions[] = [
      { path: 'denied', children: [{ path: 'child', menu: { label: 'Child' } }] },
      { path: 'allowed', menu: { label: 'Allowed' } },
    ];

    const filtered = await filterRoutes(routes, (route) => route.path !== 'denied');

    expect(filtered.map((route) => route.path)).toEqual(['allowed']);
  });

  it('does not mutate the input array or route objects', async () => {
    const routes: IDcfRouteOptions[] = [{ path: 'parent', children: [{ path: 'child' }] }];
    const originalChildren = routes[0].children;

    const filtered = await filterRoutes(routes, () => true);

    expect(filtered).not.toBe(routes);
    expect(filtered[0]).not.toBe(routes[0]);
    expect(filtered[0].children).not.toBe(originalChildren);
    expect(routes[0].children).toBe(originalChildren);
  });

  it('awaits an async filter', async () => {
    const routes: IDcfRouteOptions[] = [
      { path: 'allowed' },
      { path: 'denied' },
    ];

    const filtered = await filterRoutes(routes, async (route) => route.path === 'allowed');

    expect(filtered.map((route) => route.path)).toEqual(['allowed']);
  });
});
