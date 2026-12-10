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
