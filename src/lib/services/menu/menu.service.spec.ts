/**
 * @module lib/services/menu.service.spec
 * @description Unit tests for NgxMenuService.
 * @summary Validates the menu registry contract (register/unregister, sole-menu toggle
 * fallback, no-op on unknown ids) and per-route visibility resolution: the `true` defaults,
 * the deepest defined route value winning, parent inheritance, and recomputation on navigation.
 */

import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { BrowserEnvKey } from '@decaf-ts/logging';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NgxStorage } from '../../storage/NgxStorage';
import { NgxMenuService } from './menu.service';

@Component({
  standalone: true,
  template: '<div id="dummy">Dummy</div>',
})
class DummyComponent {}

describe('NgxMenuService', () => {
  describe('menu registry', () => {
    beforeEach(async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        providers: [provideZonelessChangeDetection()],
      }).compileComponents();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('toggles the sole registered menu when no id is given and no-ops on unknown ids', () => {
      const service = TestBed.inject(NgxMenuService);
      const first: { toggles: number } & { toggle: () => void } = {
        toggles: 0,
        toggle: () => void first.toggles++,
      };
      const second: { toggles: number } & { toggle: () => void } = {
        toggles: 0,
        toggle: () => void second.toggles++,
      };
      // No registration: a bare toggle is a no-op, never a throw.
      expect(() => service.toggle()).not.toThrow();
      service.register('a', first);
      service.toggle();
      expect(first.toggles).toBe(1);
      service.register('b', second);
      // Two registrations and no id: ambiguous, no-op.
      service.toggle();
      expect(first.toggles).toBe(1);
      expect(second.toggles).toBe(0);
      service.toggle('b');
      expect(second.toggles).toBe(1);
      service.unregister('b');
      service.unregister('a');
    });
  });

  describe('visible() — per-route menu visibility', () => {
    beforeEach(async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        providers: [
          provideZonelessChangeDetection(),
          provideRouter([
            { path: 'open', component: DummyComponent },
            { path: 'header-hidden', component: DummyComponent, data: { showHeader: false } },
            {
              path: 'hidden-parent',
              component: DummyComponent,
              data: { showMenu: false },
              children: [{ path: 'plain', component: DummyComponent }],
            },
            {
              path: 'deepest-wins',
              component: DummyComponent,
              data: { showMenu: true },
              children: [{ path: 'child', component: DummyComponent, data: { showMenu: false } }],
            },
            {
              path: 'child-wins',
              component: DummyComponent,
              data: { showMenu: false },
              children: [{ path: 'child', component: DummyComponent, data: { showMenu: true } }],
            },
            {
              path: 'header-parent',
              component: DummyComponent,
              data: { showHeader: false },
              children: [{ path: 'child', component: DummyComponent }],
            },
            {
              path: 'header-deepest-wins',
              component: DummyComponent,
              data: { showHeader: false },
              children: [{ path: 'child', component: DummyComponent, data: { showHeader: true } }],
            },
          ]),
        ],
      }).compileComponents();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('defaults to true when no route data defines showMenu', async () => {
      const service = TestBed.inject(NgxMenuService);
      const router = TestBed.inject(Router);
      await router.navigate(['/open']);
      expect(service.visible()).toBe(true);
    });

    it('hides the menu for a route whose data defines showMenu: false', async () => {
      const service = TestBed.inject(NgxMenuService);
      const router = TestBed.inject(Router);
      await router.navigate(['/hidden-parent']);
      expect(service.visible()).toBe(false);
    });

    it('inherits a parent-only showMenu value on child routes', async () => {
      const service = TestBed.inject(NgxMenuService);
      const router = TestBed.inject(Router);
      await router.navigate(['/hidden-parent/plain']);
      expect(service.visible()).toBe(false);
    });

    it('resolves the deepest defined showMenu on the active branch', async () => {
      const service = TestBed.inject(NgxMenuService);
      const router = TestBed.inject(Router);
      await router.navigate(['/deepest-wins/child']);
      expect(service.visible()).toBe(false);
      await router.navigate(['/child-wins/child']);
      expect(service.visible()).toBe(true);
    });

    it('updates on navigation between defining and non-defining routes', async () => {
      const service = TestBed.inject(NgxMenuService);
      const router = TestBed.inject(Router);
      expect(service.visible()).toBe(true);
      await router.navigate(['/hidden-parent']);
      expect(service.visible()).toBe(false);
      await router.navigate(['/open']);
      expect(service.visible()).toBe(true);
    });

    it('resolves showHeader with a true default, deepest route precedence, inheritance, and navigation updates', async () => {
      const service = TestBed.inject(NgxMenuService);
      const router = TestBed.inject(Router);
      expect(service.headerVisible()).toBe(true);
      await router.navigate(['/header-hidden']);
      expect(service.headerVisible()).toBe(false);
      await router.navigate(['/header-parent/child']);
      expect(service.headerVisible()).toBe(false);
      await router.navigate(['/header-deepest-wins/child']);
      expect(service.headerVisible()).toBe(true);
      await router.navigate(['/open']);
      expect(service.headerVisible()).toBe(true);
    });
  });
  describe('operation() and modelId() — per-route operation state', () => {
    beforeEach(async () => {
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        providers: [
          provideZonelessChangeDetection(),
          provideRouter([
            { path: 'plain', component: DummyComponent },
            {
              path: 'crud',
              children: [
                { path: '', component: DummyComponent },
                { path: ':operation', component: DummyComponent },
                { path: ':operation/:modelId', component: DummyComponent },
              ],
            },
            { path: 'fixed', component: DummyComponent, data: { operation: 'create' } },
            { path: 'fixed-read', component: DummyComponent, data: { operation: 'READ', modelId: '42' } },
            { path: 'bogus', component: DummyComponent, data: { operation: 'bogus' } },
            {
              path: 'parent-op',
              data: { operation: 'update' },
              children: [{ path: 'child', component: DummyComponent }],
            },
          ]),
        ],
      }).compileComponents();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('defaults to empty operation and modelId on a route without either', async () => {
      const service = TestBed.inject(NgxMenuService);
      const router = TestBed.inject(Router);
      expect(service.operation()).toBe('');
      expect(service.modelId()).toBe('');
      await router.navigate(['/plain']);
      expect(service.operation()).toBe('');
      expect(service.modelId()).toBe('');
    });

    it('reads the :operation and :modelId route params and clears them on navigation back', async () => {
      const service = TestBed.inject(NgxMenuService);
      const router = TestBed.inject(Router);
      await router.navigate(['/crud', 'read', '7']);
      expect(service.operation()).toBe('read');
      expect(service.modelId()).toBe('7');
      await router.navigate(['/crud', 'create']);
      expect(service.operation()).toBe('create');
      expect(service.modelId()).toBe('');
      await router.navigate(['/plain']);
      expect(service.operation()).toBe('');
      expect(service.modelId()).toBe('');
    });

    it('reads a fixed route data operation and modelId and normalizes the operation casing', async () => {
      const service = TestBed.inject(NgxMenuService);
      const router = TestBed.inject(Router);
      await router.navigate(['/fixed']);
      expect(service.operation()).toBe('create');
      expect(service.modelId()).toBe('');
      await router.navigate(['/fixed-read']);
      expect(service.operation()).toBe('read');
      expect(service.modelId()).toBe('42');
    });

    it('inherits a parent data operation and clears an unknown operation value', async () => {
      const service = TestBed.inject(NgxMenuService);
      const router = TestBed.inject(Router);
      await router.navigate(['/parent-op/child']);
      expect(service.operation()).toBe('update');
      await router.navigate(['/bogus']);
      expect(service.operation()).toBe('');
    });
  });

  describe('sidebar state persistence', () => {
    const KEY = NgxMenuService.STORAGE_MENU_STATE_KEY;

    /**
     * @description Stubs `window.matchMedia` to report a desktop or mobile viewport.
     * @param {boolean} matches - Whether the menu breakpoint matches.
     * @return {void}
     */
    function mockViewport(matches: boolean): void {
      vi.spyOn(window, 'matchMedia').mockImplementation(
        (query: string) =>
          ({
            matches,
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
          }) as unknown as MediaQueryList
      );
    }

    /**
     * @description Flushes pending microtasks so async storage reads settle.
     * @return {Promise<void>} Resolves after the microtask queue drains.
     */
    async function flush(): Promise<void> {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    }

    beforeEach(async () => {
      localStorage.clear();
      TestBed.resetTestingModule();
      await TestBed.configureTestingModule({
        providers: [provideZonelessChangeDetection(), provideRouter([])],
      }).compileComponents();
    });

    afterEach(async () => {
      localStorage.clear();
      await NgxStorage.initialize({});
      vi.restoreAllMocks();
    });

    it('restores the stored collapsed/fixed state after reload', async () => {
      mockViewport(true);
      localStorage.setItem(KEY, JSON.stringify({ collapsed: false, fixed: true }));
      const setSpy = vi.spyOn(NgxStorage, 'set');
      const service = TestBed.inject(NgxMenuService);
      service.register('menu', { toggle: vi.fn() });
      await flush();
      expect(service.fixed()).toBe(true);
      expect(service.collapsed()).toBe(false);
      expect(setSpy).not.toHaveBeenCalled();
    });

    it('keeps the default state for missing, invalid or incoherent stored values', async () => {
      mockViewport(true);
      for (const raw of [
        'not-json',
        JSON.stringify({ collapsed: 'yes', fixed: true }),
        JSON.stringify({ collapsed: true, fixed: true }),
      ]) {
        localStorage.setItem(KEY, raw);
        TestBed.resetTestingModule();
        await TestBed.configureTestingModule({
          providers: [provideZonelessChangeDetection(), provideRouter([])],
        }).compileComponents();
        const service = TestBed.inject(NgxMenuService);
        service.register('menu', { toggle: vi.fn() });
        await flush();
        expect(service.collapsed()).toBe(false);
        expect(service.fixed()).toBe(false);
      }
    });

    it('does not persist transient hover/focus writes over the saved choice', async () => {
      mockViewport(true);
      localStorage.setItem(KEY, JSON.stringify({ collapsed: true, fixed: false }));
      const setSpy = vi.spyOn(NgxStorage, 'set');
      const service = TestBed.inject(NgxMenuService);
      service.register('menu', { toggle: vi.fn() });
      await flush();
      expect(service.collapsed()).toBe(true);

      // Hover/focus expands the rail and collapses it again.
      service.collapsed.set(false);
      service.fixed.set(false);
      service.collapsed.set(true);

      expect(setSpy).not.toHaveBeenCalled();
      expect(localStorage.getItem(KEY)).toBe(JSON.stringify({ collapsed: true, fixed: false }));
    });

    it('does not persist the navigation auto-collapse over the saved choice', async () => {
      mockViewport(true);
      localStorage.setItem(KEY, JSON.stringify({ collapsed: false, fixed: false }));
      const setSpy = vi.spyOn(NgxStorage, 'set');
      const service = TestBed.inject(NgxMenuService);
      service.register('menu', { toggle: vi.fn() });
      await flush();
      expect(service.collapsed()).toBe(false);

      // NavigationEnd auto-collapses an expanded unpinned rail.
      service.collapsed.set(true);

      expect(setSpy).not.toHaveBeenCalled();
      expect(localStorage.getItem(KEY)).toBe(JSON.stringify({ collapsed: false, fixed: false }));
    });

    it('skips the restore and does not persist below the breakpoint reset', async () => {
      mockViewport(false);
      localStorage.setItem(KEY, JSON.stringify({ collapsed: true, fixed: false }));
      const setSpy = vi.spyOn(NgxStorage, 'set');
      const service = TestBed.inject(NgxMenuService);
      service.register('menu', { toggle: vi.fn() });
      await flush();
      // Below the breakpoint the menu is a drawer: today's false/false behavior.
      expect(service.collapsed()).toBe(false);
      expect(service.fixed()).toBe(false);

      service.collapsed.set(true);
      service.fixed.set(true);
      service.collapsed.set(false);
      service.fixed.set(false);

      expect(setSpy).not.toHaveBeenCalled();
      expect(localStorage.getItem(KEY)).toBe(JSON.stringify({ collapsed: true, fixed: false }));
    });

    it('re-applies the restored choice after the start-up write sets collapsed on desktop', async () => {
      mockViewport(true);
      localStorage.setItem(KEY, JSON.stringify({ collapsed: false, fixed: false }));
      const service = TestBed.inject(NgxMenuService);
      await flush();
      expect(service.collapsed()).toBe(false);

      // Desktop media handler at menu start-up collapses an unpinned rail.
      service.collapsed.set(true);
      service.register('menu', { toggle: vi.fn() });
      await flush();

      expect(service.collapsed()).toBe(false);
      expect(service.fixed()).toBe(false);
    });

    it('does not persist the fixedOnly automatic writes', async () => {
      mockViewport(true);
      localStorage.setItem(KEY, JSON.stringify({ collapsed: true, fixed: false }));
      const setSpy = vi.spyOn(NgxStorage, 'set');
      const service = TestBed.inject(NgxMenuService);
      service.register('menu', { toggle: vi.fn() });
      await flush();

      // fixedOnly effect forces fixed open and un-collapsed automatically.
      service.fixed.set(true);
      service.collapsed.set(false);

      expect(setSpy).not.toHaveBeenCalled();
      expect(localStorage.getItem(KEY)).toBe(JSON.stringify({ collapsed: true, fixed: false }));
    });

    it('lets a click before the async read ends win over the stored value', async () => {
      mockViewport(true);
      let resolveRead: (value: string | null) => void = () => undefined;
      vi.spyOn(NgxStorage, 'get').mockReturnValue(
        new Promise<string | null>((resolve) => {
          resolveRead = resolve;
        })
      );
      const setSpy = vi.spyOn(NgxStorage, 'set');
      const service = TestBed.inject(NgxMenuService);
      service.register('menu', { toggle: vi.fn() });

      // A click changes the shared signals (menu two-way binding) and persists the choice.
      service.collapsed.set(false);
      service.fixed.set(true);
      service.persistMenuState(false, true);
      resolveRead(JSON.stringify({ collapsed: true, fixed: false }));
      await flush();

      expect(service.fixed()).toBe(true);
      expect(service.collapsed()).toBe(false);
      expect(setSpy).toHaveBeenCalledWith(KEY, { collapsed: false, fixed: true });
    });

    it('persists a header-toggle click when toggle() changes the shared state', async () => {
      mockViewport(true);
      const service = TestBed.inject(NgxMenuService);
      await flush();
      service.register('menu', {
        toggle: () => {
          service.collapsed.set(false);
          service.fixed.set(true);
        },
      });
      const setSpy = vi.spyOn(NgxStorage, 'set');
      service.toggle('menu');
      await flush();
      expect(setSpy).toHaveBeenCalledWith(KEY, { collapsed: false, fixed: true });
    });

    it('keeps working with a failing storage read and write', async () => {
      mockViewport(true);
      vi.spyOn(NgxStorage, 'get').mockRejectedValue(new Error('read failed'));
      const setSpy = vi.spyOn(NgxStorage, 'set').mockRejectedValue(new Error('write failed'));
      const service = TestBed.inject(NgxMenuService);
      service.register('menu', { toggle: vi.fn() });
      await flush();
      expect(service.collapsed()).toBe(false);
      expect(service.fixed()).toBe(false);

      expect(() => service.persistMenuState(false, true)).not.toThrow();
      await flush();
      expect(setSpy).toHaveBeenCalledWith(KEY, { collapsed: false, fixed: true });
      // State still updates locally even though the write failed.
      expect(service.fixed()).toBe(false);
    });
  });

  describe('setPageTitle()', () => {
    const win = window as unknown as Record<string, unknown>;
    let previous: unknown;

    beforeEach(() => {
      previous = win[BrowserEnvKey];
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), provideRouter([])] });
    });

    afterEach(() => {
      win[BrowserEnvKey] = previous;
    });

    it('formats the tab title as "App name - Page" from the environment app key', () => {
      win[BrowserEnvKey] = { app: 'My App' };
      TestBed.inject(NgxMenuService).setPageTitle('Kanban');
      expect(TestBed.inject(Title).getTitle()).toBe('My App - Kanban');
    });

    it('uses the page title alone when the environment has no app name', () => {
      win[BrowserEnvKey] = {};
      TestBed.inject(NgxMenuService).setPageTitle('Kanban');
      expect(TestBed.inject(Title).getTitle()).toBe('Kanban');
    });

    it('falls back to the app name when the page title is empty', () => {
      win[BrowserEnvKey] = { app: 'My App' };
      TestBed.inject(NgxMenuService).setPageTitle('  ');
      expect(TestBed.inject(Title).getTitle()).toBe('My App');
    });
  });
});
