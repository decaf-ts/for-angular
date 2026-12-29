/**
 * @module lib/components/menu/menu.component.spec
 * @description Comprehensive unit tests for DcfMenuComponent.
 * @summary Validates rendering of leaves/dropdowns/separators, active route tracking,
 * replaceable handlers, rail collapse states, navigation-driven auto-collapse, keyboard
 * navigation, the header-toggle expand/collapse semantics and public API surface (C10-C46).
 */

import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import type {
  IDcfMenuHandlers,
  IDcfRouteOptions,
  IDcfRouteOptionsMenu,
  IDecafMenuConfig,
  MenuFilterHandler,
  MenuBuildHandler,
  MenuRefreshHandler,
} from '../../public-apis';
import {
  DECAF_MENU_CONFIG,
  DcfMenuComponent,
  builMenu,
  filterRoutes,
  provideDecafMenu as exportedProvideDecafMenu,
} from '../../public-apis';
import { NgxMenuService } from '../../services/menu/menu.service';
import type { IDcfMenuItem } from '../../shared/interfaces';
import { provideDecafMenu } from '../../shared/providers';
import { DcfIconComponent } from '../icon/icon.component';
import { menuTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

@Component({
  standalone: true,
  template: '<div id="dummy">Dummy</div>',
})
class DummyComponent {}

@Component({
  standalone: true,
  imports: [DcfMenuComponent],
  template: `
    <ngx-decaf-menu [items]="items" [collapsed]="collapsed()">
      <div menuHeader class="header-slot">Brand Logo</div>
    </ngx-decaf-menu>
  `,
})
class TestMenuHostComponent {
  readonly collapsed = signal(false);
  items: IDcfMenuItem[] = [{ label: 'Item', url: '/item' }];
}

describe('DcfMenuComponent', () => {
  let router: Router;
  let translateService: TranslateService;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([
          {
            path: 'dashboard',
            component: DummyComponent,
            menu: { label: 'Dashboard', icon: 'home' },
          },
          {
            path: 'admin',
            component: DummyComponent,
            menu: { label: 'Admin', icon: 'settings' },
            children: [
              { path: 'users', component: DummyComponent, menu: { label: 'Users' } },
              { path: 'roles', component: DummyComponent, menu: { label: 'Roles' } },
            ],
          },
          { path: 'batches/create', component: DummyComponent, menu: { label: 'Create Batch' } },
          { path: '**', component: DummyComponent },
        ] as IDcfRouteOptions[]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('en', {
      Home: 'Início',
      Dashboard: 'Painel',
      'menu.fixed': 'Fixar',
    });
    translateService.use('en');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ---------------------------------------------------------------------------
  // S2: Rendering the three node kinds (C10 - C16)
  // ---------------------------------------------------------------------------

  it('C10: With no items, no handler input and no provider, the rendered leaf labels equal the labels from builMenu(router.config) for the test router routes, in order', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.detectChanges();
    await fixture.componentInstance.refresh();
    fixture.detectChanges();
    await fixture.whenStable();

    const expectedTree = await builMenu(router.config as IDcfRouteOptions[]);
    expect(expectedTree.length).toBeGreaterThan(0);

    const collectLeafLabels = (items: IDcfMenuItem[]): string[] => {
      const labels: string[] = [];
      for (const item of items) {
        if (!item.children || item.children.length === 0) {
          labels.push(item.label);
        } else {
          labels.push(...collectLeafLabels(item.children));
        }
      }
      return labels;
    };

    const expectedLeafLabels = collectLeafLabels(expectedTree);
    expect(expectedLeafLabels.length).toBeGreaterThan(0);

    const renderedLeafLinks = fixture.nativeElement.querySelectorAll('.dcf-menu-leaf-link');
    const renderedLeafLabels = Array.from(renderedLeafLinks).map((el: any) =>
      (el.querySelector('.dcf-menu-leaf-label')?.textContent || el.textContent).trim()
    );

    const translatedExpected = expectedLeafLabels.map((lbl) => translateService.instant(lbl));
    expect(renderedLeafLabels).toEqual(translatedExpected);
  });

  it('C11: A leaf renders an <a> whose href ends with the item url and which contains one ngx-decaf-icon with name equal to the item icon. Its text is the translated label: with the translate key "Home" mapped to "Início", the text is Início', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [{ label: 'Home', url: '/dashboard', icon: 'home' }]);
    fixture.detectChanges();
    await fixture.whenStable();

    const leafEl: HTMLAnchorElement = fixture.nativeElement.querySelector('.dcf-menu-leaf-link');
    expect(leafEl).toBeTruthy();
    expect(leafEl.tagName.toLowerCase()).toBe('a');
    expect(leafEl.getAttribute('href')?.endsWith('/dashboard')).toBe(true);
    expect(leafEl.textContent).toContain('Início');

    const iconDebugEl = fixture.debugElement.query(By.directive(DcfIconComponent));
    expect(iconDebugEl).toBeTruthy();
    expect((iconDebugEl.componentInstance as DcfIconComponent).name()).toBe('home');
  });

  it('C12: A separator renders a <button> whose button reads at text-xs, not uppercase. It starts with aria-expanded="true" and its children visible. One click sets aria-expanded="false" and hides its children group', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      {
        label: 'Section',
        separator: true,
        children: [{ label: 'Button', url: '/btn' }],
      },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();

    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.dcf-menu-separator-button');
    expect(button).toBeTruthy();
    const labelEl = button.querySelector('.dcf-menu-separator-label');
    expect(labelEl?.className).not.toContain('uppercase');
    expect(button.className).toContain('text-xs');

    expect(button.getAttribute('aria-expanded')).toBe('true');
    const childGroup = fixture.nativeElement.querySelector('.dcf-menu-child-group');
    expect(childGroup.className).toContain('grid-rows-[1fr]');
    expect(childGroup.getAttribute('inert')).toBeNull();

    button.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(childGroup.className).toContain('grid-rows-[0fr]');
    expect(childGroup.getAttribute('inert')).not.toBeNull();
  });

  it('C13: A dropdown renders a <button> (not an <a>) that starts with aria-expanded="false" and its children hidden. One click sets aria-expanded="true", shows its children, gives the chevron rotate-180, and leaves router.url unchanged', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      {
        label: 'Admin',
        icon: 'settings',
        children: [{ label: 'Users', url: '/admin/users' }],
      },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();

    const button: HTMLElement = fixture.nativeElement.querySelector('.dcf-menu-dropdown-button');
    expect(button).toBeTruthy();
    expect(button.tagName.toLowerCase()).toBe('button');
    expect(button.getAttribute('aria-expanded')).toBe('false');

    const childGroup: HTMLElement = fixture.nativeElement.querySelector('.dcf-menu-child-group');
    expect(childGroup).toBeTruthy();
    expect(childGroup.className).toContain('grid-rows-[0fr]');
    expect(childGroup.getAttribute('inert')).not.toBeNull();

    const urlBefore = router.url;
    button.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(childGroup.className).toContain('grid-rows-[1fr]');
    expect(childGroup.getAttribute('inert')).toBeNull();

    const chevron = button.querySelector('.dcf-menu-chevron');
    expect(chevron?.className).toContain('rotate-180');
    expect(router.url).toBe(urlBefore);
  });

  it('C14: Opening dropdown A and then dropdown B leaves both with aria-expanded="true"', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      { label: 'Dropdown A', children: [{ label: 'A1', url: '/a1' }] },
      { label: 'Dropdown B', children: [{ label: 'B1', url: '/b1' }] },
    ]);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll(
      '.dcf-menu-dropdown-button'
    ) as NodeListOf<HTMLButtonElement>;
    expect(buttons.length).toBe(2);

    buttons[0].click();
    fixture.detectChanges();
    buttons[1].click();
    fixture.detectChanges();

    expect(buttons[0].getAttribute('aria-expanded')).toBe('true');
    expect(buttons[1].getAttribute('aria-expanded')).toBe('true');
  });

  it('C15: With a builder that returns [], the component renders one <nav> with zero item elements and throws nothing', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('buildHandler', async () => []);
    expect(() => {
      fixture.detectChanges();
    }).not.toThrow();
    await fixture.whenStable();

    const nav = fixture.nativeElement.querySelectorAll('nav');
    expect(nav.length).toBe(1);
    const items = fixture.nativeElement.querySelectorAll(
      '.dcf-menu-leaf-link, .dcf-menu-dropdown-button, .dcf-menu-separator-button, .dcf-menu-separator-heading'
    );
    expect(items.length).toBe(0);
  });

  it('C16: The root is a <nav> with a non-empty aria-label. Every toggle buttons aria-controls equals the id of an element in the DOM, and that element is the group it toggles', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      {
        label: 'Section',
        separator: true,
        children: [
          {
            label: 'Group',
            children: [{ label: 'Item', url: '/item' }],
          },
        ],
      },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();

    const nav: HTMLElement = fixture.nativeElement.querySelector('nav');
    expect(nav).toBeTruthy();
    expect(nav.getAttribute('aria-label')).toBeTruthy();

    const toggleButtons = fixture.nativeElement.querySelectorAll('button[aria-controls]');
    expect(toggleButtons.length).toBeGreaterThan(0);

    for (const btn of Array.from(toggleButtons) as HTMLElement[]) {
      const controlsId = btn.getAttribute('aria-controls');
      expect(controlsId).toBeTruthy();
      const targetEl = fixture.nativeElement.querySelector(`#${controlsId}`);
      expect(targetEl).toBeTruthy();
      expect(targetEl.classList.contains('dcf-menu-child-group')).toBe(true);

      const isExpandedBefore = btn.getAttribute('aria-expanded') === 'true';
      expect(targetEl.classList.contains('grid-rows-[1fr]')).toBe(isExpandedBefore);

      btn.click();
      fixture.detectChanges();
      await fixture.whenStable();

      const isExpandedAfter = btn.getAttribute('aria-expanded') === 'true';
      expect(isExpandedAfter).toBe(!isExpandedBefore);
      expect(targetEl.classList.contains('grid-rows-[1fr]')).toBe(isExpandedAfter);

      btn.click();
      fixture.detectChanges();
      await fixture.whenStable();
    }
  });

  // ---------------------------------------------------------------------------
  // S3: Active route (C17 - C19)
  // ---------------------------------------------------------------------------

  it('C17: After navigating to /admin/users?x=1#f, the Users leaf has aria-current="page" and the active classes, and its ancestor dropdown Admin has aria-expanded="true" plus the contains active classes', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      {
        label: 'Admin',
        children: [{ label: 'Users', url: '/admin/users' }],
      },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();

    await router.navigateByUrl('/admin/users?x=1#f');
    fixture.detectChanges();
    await fixture.whenStable();

    const leafLink = fixture.nativeElement.querySelector('.dcf-menu-leaf-link');
    expect(leafLink.getAttribute('aria-current')).toBe('page');
    // Child items (depth > 0) mark the active state with the text color only — no bg pill.
    expect(leafLink.className).toContain('menu-item-child-active');
    expect(leafLink.className).not.toContain('menu-item-active');

    const dropdownBtn = fixture.nativeElement.querySelector('.dcf-menu-dropdown-button');
    expect(dropdownBtn.getAttribute('aria-expanded')).toBe('true');
    expect(dropdownBtn.className).toContain('menu-item-active');
  });

  it('C18: A leaf with url: "/products" and activeWhen: ["batches"] is active after navigating to /batches/create', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      {
        label: 'Products',
        url: '/products',
        activeWhen: ['batches'],
      },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();

    await router.navigateByUrl('/batches/create');
    fixture.detectChanges();
    await fixture.whenStable();

    const leafLink = fixture.nativeElement.querySelector('.dcf-menu-leaf-link');
    expect(leafLink.getAttribute('aria-current')).toBe('page');
    expect(leafLink.className).toContain('menu-item-active');
  });

  it('C19: After navigating to a URL that no leaf matches, no element has aria-current, and every group keeps the aria-expanded it had before the navigation', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      {
        label: 'Admin',
        children: [{ label: 'Leaf', url: '/admin/users' }],
      },
    ]);
    fixture.detectChanges();
    await fixture.whenStable();

    // Make /admin/users active first
    await router.navigateByUrl('/admin/users');
    fixture.detectChanges();
    await fixture.whenStable();

    const activeLeafBefore = fixture.nativeElement.querySelector('[aria-current="page"]');
    expect(activeLeafBefore).toBeTruthy();
    const dropdownBtn = fixture.nativeElement.querySelector('.dcf-menu-dropdown-button');
    expect(dropdownBtn.classList.contains('menu-item-active')).toBe(true);
    expect(dropdownBtn.getAttribute('aria-expanded')).toBe('true');

    // Navigate to non-matching URL
    await router.navigateByUrl('/non-matching-route');
    fixture.detectChanges();
    await fixture.whenStable();

    const activeEls = fixture.nativeElement.querySelectorAll('[aria-current="page"]');
    expect(activeEls.length).toBe(0);
    expect(dropdownBtn.classList.contains('menu-item-active')).toBe(false);
    expect(dropdownBtn.getAttribute('aria-expanded')).toBe('true');
  });

  // ---------------------------------------------------------------------------
  // S4: Replaceable build, filter and refresh inputs (C20 - C28)

  it('C20: Explicit items render directly and bypass route handlers', async () => {
    const build = vi.fn();
    const filter = vi.fn();
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('buildHandler', build);
    fixture.componentRef.setInput('filterHandler', filter);
    fixture.componentRef.setInput('items', [{ label: 'DirectItem', url: '/direct' }]);

    fixture.detectChanges();
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('.dcf-menu-leaf-label')?.textContent.trim()).toBe('DirectItem');
    expect(build).not.toHaveBeenCalled();
    expect(filter).not.toHaveBeenCalled();
  });

  it('C21: buildHandler receives filtered routes and renders its async result', async () => {
    const build = vi.fn().mockResolvedValue([{ label: 'Built', url: '/built' }]);
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('buildHandler', build);
    fixture.detectChanges();
    await fixture.componentInstance.refresh();
    fixture.detectChanges();

    expect(build).toHaveBeenCalledTimes(1);
    expect(build).toHaveBeenCalledWith(router.config);
    expect(fixture.nativeElement.querySelector('.dcf-menu-leaf-label')?.textContent.trim()).toBe('Built');
  });

  it('C22: buildHandler overrides the default builder; omitting it uses builMenu', async () => {
    const build = vi.fn().mockResolvedValue([{ label: 'Custom', url: '/custom' }]);
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('buildHandler', build);
    fixture.detectChanges();
    await fixture.componentInstance.refresh();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dcf-menu-leaf-label')?.textContent.trim()).toBe('Custom');

    const defaultFixture = TestBed.createComponent(DcfMenuComponent);
    defaultFixture.detectChanges();
    await defaultFixture.componentInstance.refresh();
    defaultFixture.detectChanges();
    expect(defaultFixture.nativeElement.textContent).toContain('Painel');
  });

  it('C23: filterHandler filters routes before buildHandler receives them', async () => {
    const filter: MenuFilterHandler = (route) => route.path !== 'admin';
    const build = vi.fn((routes: IDcfRouteOptions[]) => routes.map((route) => ({ label: route.path ?? '' })));
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('filterHandler', filter);
    fixture.componentRef.setInput('buildHandler', build);
    fixture.detectChanges();
    await fixture.componentInstance.refresh();
    fixture.detectChanges();

    expect(build.mock.calls[0][0].map((route) => route.path)).not.toContain('admin');
    expect(fixture.nativeElement.textContent).not.toContain('Users');
  });

  it('C24: async filterHandler denies a route subtree and permits remaining routes', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('filterHandler', async (route: IDcfRouteOptions) => route.path !== 'admin');
    // Use the menu's configured router routes for the integration check; helper filtering covers custom arrays.
    fixture.detectChanges();
    await fixture.componentInstance.refresh();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('Users');
  });

  it('C25: changing filterHandler and refreshing rebuilds the menu with the new filtered routes', async () => {
    let allowedPaths = ['dashboard'];
    const filter: MenuFilterHandler = (route) => allowedPaths.includes(route.path ?? '');
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('filterHandler', filter);
    fixture.detectChanges();
    await fixture.componentInstance.refresh();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Painel');
    expect(fixture.nativeElement.textContent).not.toContain('Admin');

    allowedPaths = ['admin'];
    await fixture.componentInstance.refresh();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Admin');
    expect(fixture.nativeElement.textContent).not.toContain('Painel');
  });

  it('C26: build or filter errors keep previous items and log once', async () => {
    let rejectBuild = false;
    const loggerSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('buildHandler', async () => {
      if (rejectBuild) throw new Error('Build failed');
      return [{ label: 'SuccessItem', url: '/success' }];
    });
    fixture.detectChanges();
    await fixture.componentInstance.refresh();
    fixture.detectChanges();
    rejectBuild = true;
    await fixture.componentInstance.refresh();
    expect(fixture.nativeElement.textContent).toContain('SuccessItem');
    expect(loggerSpy).toHaveBeenCalledTimes(1);

    let rejectFilter = false;
    const filterFixture = TestBed.createComponent(DcfMenuComponent);
    filterFixture.componentRef.setInput('filterHandler', async () => {
      if (rejectFilter) throw new Error('Filter failed');
      return true;
    });
    filterFixture.detectChanges();
    await filterFixture.componentInstance.refresh();
    filterFixture.detectChanges();
    rejectFilter = true;
    await filterFixture.componentInstance.refresh();
    expect(filterFixture.nativeElement.querySelectorAll('.dcf-menu-leaf-link').length).toBeGreaterThan(0);
    expect(loggerSpy).toHaveBeenCalledTimes(2);
  });

  it('C27: a stale pending build cannot overwrite a newer refresh result', async () => {
    let resolveBuild1!: (items: IDcfMenuItem[]) => void;
    let resolveBuild2!: (items: IDcfMenuItem[]) => void;
    let callCount = 0;
    const build = vi.fn(
      () =>
        new Promise<IDcfMenuItem[]>((resolve) => {
          callCount += 1;
          if (callCount === 1) resolveBuild1 = resolve;
          else resolveBuild2 = resolve;
        })
    );
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('buildHandler', build);
    fixture.detectChanges();
    const first = fixture.componentInstance.refresh();
    for (let attempt = 0; !resolveBuild1 && attempt < 30; attempt++) await Promise.resolve();
    const second = fixture.componentInstance.refresh();
    for (let attempt = 0; !resolveBuild2 && attempt < 30; attempt++) await Promise.resolve();
    resolveBuild2([{ label: 'Newer', url: '/newer' }]);
    await second;
    resolveBuild1([{ label: 'Older', url: '/older' }]);
    await first;
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Newer');
    expect(fixture.nativeElement.textContent).not.toContain('Older');
  });

  it('C28: refreshHandler receives a refresh callback and tears down once on destroy', async () => {
    const teardown = vi.fn();
    const refresh = vi.fn().mockReturnValue(teardown);
    const build = vi.fn().mockResolvedValue([]);
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('refreshHandler', refresh);
    fixture.componentRef.setInput('buildHandler', build);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(refresh).toHaveBeenCalledTimes(1);
    await refresh.mock.calls[0][0]();
    expect(build).toHaveBeenCalledTimes(1);
    fixture.destroy();
    expect(teardown).toHaveBeenCalledTimes(1);
  });

  // ---------------------------------------------------------------------------
  // S5: Collapsed rail (C29 - C30)
  // ---------------------------------------------------------------------------

  it('C29: Collapsed depth-0 groups render labeled dots, nested leaves stay visible, and nested dropdowns keep icons', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    } as any);

    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      { label: 'Home', url: '/home', icon: 'home' },
      {
        label: 'Components',
        separator: true,
        children: [
          {
            label: 'Admin',
            icon: 'lock',
            children: [
              { label: 'Users', url: '/admin/users', icon: 'users' },
              { label: 'Roles', url: '/admin/roles', icon: 'key' },
            ],
          },
        ],
      },
      {
        label: 'Root dropdown',
        icon: 'settings',
        children: [{ label: 'Settings', url: '/settings', icon: 'settings' }],
      },
    ]);
    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();

    const panel = fixture.nativeElement.querySelector('.dcf-menu-panel');
    expect(panel).toBeTruthy();

    const rootDropdownMarker = [...fixture.nativeElement.querySelectorAll('.dcf-menu-separator-collapsed')].find(
      (element: Element) => element.getAttribute('title') === 'Root dropdown'
    ) as HTMLElement;
    expect(rootDropdownMarker).toBeTruthy();
    expect(rootDropdownMarker.getAttribute('title')).toBe('Root dropdown');
    // The marker is a role-less decorative div: a name via aria-label is prohibited by ARIA.
    expect(rootDropdownMarker.getAttribute('aria-label')).toBeNull();
    const markerIcon = fixture.debugElement.query(
      By.css('.dcf-menu-separator-collapsed[title="Root dropdown"] ngx-decaf-icon')
    );
    expect((markerIcon.componentInstance as DcfIconComponent).name()).toBe('ti-dots');
    const rootDropdownButton = rootDropdownMarker
      .closest('.dcf-menu-dropdown-section')!
      .querySelector('.dcf-menu-dropdown-button')!;
    expect(rootDropdownButton.classList.contains('hidden')).toBe(true);
    expect(rootDropdownButton.getAttribute('aria-label')).toBe('Root dropdown');

    const rootSeparatorMarker = fixture.nativeElement.querySelector('.dcf-menu-separator-collapsed');
    expect(rootSeparatorMarker).toBeTruthy();
    expect(rootSeparatorMarker.getAttribute('title')).toBe('Components');

    const leaf = fixture.nativeElement.querySelector('.dcf-menu-leaf-link');
    expect(leaf.getAttribute('title')).toBe('Início');
    expect(leaf.getAttribute('aria-label')).toBe('Início');

    const nestedDropdown = fixture.nativeElement.querySelector('ul ul .dcf-menu-dropdown-button');
    expect(nestedDropdown.getAttribute('title')).toBe('Admin');
    expect(nestedDropdown.getAttribute('aria-label')).toBe('Admin');
    expect(nestedDropdown.classList.contains('hidden')).toBe(false);
    expect(nestedDropdown.querySelector('ngx-decaf-icon')).toBeTruthy();

    const nestedLeaf = fixture.nativeElement.querySelector('ul ul .dcf-menu-leaf-link');
    expect(nestedLeaf.classList.contains('hidden')).toBe(false);
    expect(nestedLeaf.getAttribute('title')).toBe('Users');
    expect(nestedLeaf.querySelector('ngx-decaf-icon')).toBeTruthy();

    const labels = fixture.nativeElement.querySelectorAll('.dcf-menu-leaf-label, .dcf-menu-dropdown-label');
    labels.forEach((l: HTMLElement) => {
      expect(l.classList.contains('hidden')).toBe(true);
      expect(l.className).toContain('group-hover:inline');
      expect(l.className).toContain('group-focus-within:inline');
    });

    const chevrons = fixture.nativeElement.querySelectorAll('.dcf-menu-chevron');
    chevrons.forEach((c: HTMLElement) => {
      expect(c.classList.contains('hidden')).toBe(true);
      expect(c.className).toContain('group-hover:inline-block');
      expect(c.className).toContain('group-focus-within:inline-block');
    });

    const childGroups = fixture.nativeElement.querySelectorAll('.dcf-menu-child-group');
    childGroups.forEach((g: HTMLElement) => {
      expect(g.classList.contains('hidden')).toBe(true);
      expect(g.className).toContain('group-hover:grid');
      expect(g.className).toContain('group-focus-within:grid');
    });
  });

  it('C30: Dropdown A is opened. Toggling collapsed and fixed through every combination leaves As open state and aria-expanded="true" untouched', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      {
        label: 'A',
        children: [{ label: 'A1', url: '/a1' }],
      },
    ]);
    fixture.detectChanges();

    const dropdownBtn: HTMLButtonElement = fixture.nativeElement.querySelector('.dcf-menu-dropdown-button');
    dropdownBtn.click();
    fixture.detectChanges();
    expect(dropdownBtn.getAttribute('aria-expanded')).toBe('true');

    const combinations = [
      { collapsed: true, fixed: false },
      { collapsed: true, fixed: true },
      { collapsed: false, fixed: true },
      { collapsed: false, fixed: false },
    ];

    for (const combo of combinations) {
      fixture.componentInstance.collapsed.set(combo.collapsed);
      fixture.componentInstance.fixed.set(combo.fixed);
      fixture.detectChanges();
      expect(dropdownBtn.getAttribute('aria-expanded')).toBe('true');
    }
  });

  // ---------------------------------------------------------------------------
  // S5b: Header slot, collapse, keyboard, accessibility (C31 - C41)
  // ---------------------------------------------------------------------------

  it('C31: Content with the menuHeader attribute renders before the item list with collapsed both true and false', async () => {
    const hostFixture = TestBed.createComponent(TestMenuHostComponent);
    hostFixture.detectChanges();
    await hostFixture.whenStable();

    const checkOrder = () => {
      const header = hostFixture.nativeElement.querySelector('.dcf-menu-header');
      const nav = hostFixture.nativeElement.querySelector('nav');
      expect(header).toBeTruthy();
      expect(nav).toBeTruthy();
      expect(header.textContent).toContain('Brand Logo');
      const position = header.compareDocumentPosition(nav);
      expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    };

    hostFixture.componentInstance.collapsed.set(false);
    hostFixture.detectChanges();
    checkOrder();

    hostFixture.componentInstance.collapsed.set(true);
    hostFixture.detectChanges();
    checkOrder();
  });

  it('C32: matchMedia is called with (min-width: 1200px) by default and with (min-width: 900px) when breakpoint = 900. Its change listener is removed on destroy, and no resize listener is added to window', async () => {
    const removeEventListenerSpy = vi.fn();
    const addEventListenerSpy = vi.fn();
    const matchMediaSpy = vi.spyOn(window, 'matchMedia').mockImplementation((q: string) => {
      return {
        matches: true,
        media: q,
        addEventListener: addEventListenerSpy,
        removeEventListener: removeEventListenerSpy,
        addListener: vi.fn(),
        removeListener: vi.fn(),
      } as any;
    });

    const windowAddEventSpy = vi.spyOn(window, 'addEventListener');

    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.detectChanges();
    expect(matchMediaSpy).toHaveBeenCalledWith('(min-width: 1200px)');
    expect(windowAddEventSpy).not.toHaveBeenCalledWith('resize', expect.anything());

    const fixture900 = TestBed.createComponent(DcfMenuComponent);
    fixture900.componentRef.setInput('breakpoint', 900);
    fixture900.detectChanges();
    expect(matchMediaSpy).toHaveBeenCalledWith('(min-width: 900px)');

    fixture.destroy();
    expect(removeEventListenerSpy).toHaveBeenCalled();
  });

  it('C33: With the media query mocked as not matching: collapsed === false, fixed === false, and no collapse button in the DOM', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    } as any);

    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.collapsed()).toBe(false);
    expect(fixture.componentInstance.fixed()).toBe(false);

    const collapseBtn = fixture.nativeElement.querySelector('.dcf-menu-collapse-button');
    expect(collapseBtn).toBeNull();
  });

  it('C34: With the media query changing to matching while fixed === false, collapsed becomes true. On a first render with the query already matching, collapsed starts true', async () => {
    let listener: any;
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: (_type: string, cb: any) => {
        listener = cb;
      },
      removeEventListener: vi.fn(),
    } as any);

    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(true);

    listener({ matches: false });
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(false);

    listener({ matches: true });
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(true);
  });

  it('C35: While matching, the control is a <button type="button"> with an icon ti-layout-sidebar-left-collapse (default 24px, TailAdmin fidelity), the same label menu.fixed in both states, and aria-pressed equal to fixed', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as any);

    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.detectChanges();

    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.dcf-menu-collapse-button');
    expect(btn).toBeTruthy();
    expect(btn.tagName).toBe('BUTTON');
    expect(btn.type).toBe('button');

    const iconEl = fixture.debugElement.query(By.css('.dcf-menu-collapse-button ngx-decaf-icon'));
    expect((iconEl.componentInstance as DcfIconComponent).name()).toBe('ti-layout-sidebar-left-collapse');
    // The glyph follows the font size of its host, a fraction of --dcf-control-height (16px).
    expect((iconEl.componentInstance as DcfIconComponent).size()).toBe('1em');
    expect(iconEl.nativeElement.className).toContain('text-[length:calc(var(--dcf-control-height)*4/9)]');

    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toContain('Fixar');

    btn.click();
    fixture.detectChanges();
    // first activation expands UNPINNED (aria-pressed still false, action still "pin")
    expect(fixture.componentInstance.collapsed()).toBe(false);
    expect(fixture.componentInstance.fixed()).toBe(false);
    expect(btn.getAttribute('aria-pressed')).toBe('false');
    expect(btn.textContent).toContain('Fixar');

    btn.click();
    fixture.detectChanges();
    expect(btn.getAttribute('aria-pressed')).toBe('true');
    expect(btn.textContent).toContain('Fixar');
  });

  it('C36: The control runs the 3-state cycle: collapsed -> expanded unpinned (collapsed false, fixed false) -> pinned (fixed true) -> collapsed', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as any);

    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(fixture.componentInstance.fixed()).toBe(false);

    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.dcf-menu-collapse-button');

    btn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(false);
    expect(fixture.componentInstance.fixed()).toBe(false);

    btn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(false);
    expect(fixture.componentInstance.fixed()).toBe(true);

    btn.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.fixed()).toBe(false);
    expect(fixture.componentInstance.collapsed()).toBe(true);
  });

  it('C37: While collapsed and unfixed, the panel element carries the hover/focus-within expansion classes (group-hover: and group-focus-within: width/label variants) with the 200ms hover delay only — no base delay-1000, so click-driven collapse animates immediately. Dispatching mouseenter leaves collapsed === true, and the component source registers no mouseenter/mouseleave listener', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    } as any);

    const addEventListenerSpy = vi.spyOn(HTMLElement.prototype, 'addEventListener');

    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentInstance.collapsed.set(true);
    fixture.componentInstance.fixed.set(false);
    fixture.detectChanges();

    const outerWrapper: HTMLElement = fixture.nativeElement.firstElementChild;
    expect(outerWrapper.classList.contains('group')).toBe(true);

    const panel: HTMLElement = fixture.nativeElement.querySelector('.dcf-menu-panel');
    expect(panel.className).toContain('w-[90px]');
    expect(panel.className).toContain('group-hover:w-[var(--dcf-sidebar-width-expanded)]');
    expect(panel.className).toContain('group-focus-within:w-[var(--dcf-sidebar-width-expanded)]');
    // the 1s base delay made click-driven collapse sluggish; only the hover reveal is delayed
    expect(panel.className).not.toContain('delay-1000');
    expect(panel.className).toContain('group-hover:delay-200');

    panel.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(true);

    const mouseenterCalls = addEventListenerSpy.mock.calls.filter(
      ([event]) => event === 'mouseenter' || event === 'mouseleave'
    );
    expect(mouseenterCalls.length).toBe(0);
  });

  it('C38: Each change of collapsed dispatches exactly one SidebarToggle window event whose detail.collapsed equals the new value', async () => {
    const events: any[] = [];
    const handler = (e: any) => events.push(e.detail);
    window.addEventListener('SidebarToggle', handler);

    try {
      const fixture = TestBed.createComponent(DcfMenuComponent);
      fixture.detectChanges();

      fixture.componentInstance.collapsed.set(true);
      fixture.detectChanges();

      fixture.componentInstance.collapsed.set(false);
      fixture.detectChanges();

      expect(events).toEqual([{ collapsed: true }, { collapsed: false }]);
    } finally {
      window.removeEventListener('SidebarToggle', handler);
    }
  });

  it('C39: handleKeyDown over a 3-level fixture: ArrowDown/ArrowUp move document.activeElement to the next/previous visible item and stop at the ends. Home/End go to the first/last. ArrowRight opens a closed group and then focuses its first child. ArrowLeft closes an open group, and on a child focuses its parent. Escape closes the containing group and focuses its toggle', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      { label: 'Leaf 1', url: '/l1' },
      {
        label: 'Dropdown 1',
        children: [
          {
            label: 'SubDropdown',
            children: [{ label: 'SubLeaf', url: '/subleaf' }],
          },
        ],
      },
      { label: 'Leaf 2', url: '/l2' },
    ]);
    fixture.detectChanges();

    const nav: HTMLElement = fixture.nativeElement.querySelector('nav');
    const leaf1 = fixture.nativeElement.querySelector('a[href="/l1"]');
    const dropdown1 = fixture.nativeElement.querySelector('.dcf-menu-dropdown-button');

    leaf1.focus();
    expect(document.activeElement).toBe(leaf1);

    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(dropdown1);

    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    const leaf2 = fixture.nativeElement.querySelector('a[href="/l2"]');
    expect(document.activeElement).toBe(leaf2);

    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(leaf2);

    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(leaf1);

    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(leaf2);

    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(dropdown1);

    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(dropdown1.getAttribute('aria-expanded')).toBe('true');

    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    const subDropdown = fixture.nativeElement.querySelectorAll('.dcf-menu-dropdown-button')[1];
    expect(document.activeElement).toBe(subDropdown);

    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(document.activeElement).toBe(dropdown1);

    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(dropdown1.getAttribute('aria-expanded')).toBe('false');

    dropdown1.click();
    fixture.detectChanges();
    subDropdown.focus();
    nav.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(dropdown1.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(dropdown1);
  });

  it('C40: The rendered menu contains no element whose tag starts with ION-, and the components imports metadata contains nothing from @ionic/angular', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      { label: 'Leaf', url: '/leaf', icon: 'home' },
      { label: 'Drop', children: [{ label: 'Child', url: '/child' }] },
    ]);
    fixture.detectChanges();

    const allElements = fixture.nativeElement.querySelectorAll('*');
    expect(allElements.length).toBeGreaterThan(0);
    for (const el of Array.from(allElements) as HTMLElement[]) {
      expect(el.tagName.toUpperCase().startsWith('ION-')).toBe(false);
    }

    const cmpImports = (DcfMenuComponent as any).ɵcmp?.imports || [];
    const ionicImport = cmpImports.find((imp: any) => {
      const name = imp?.name || '';
      return name.startsWith('Ion') || name.includes('Ionic');
    });
    expect(ionicImport).toBeUndefined();
  });

  it('C41: Every button and a in the menu carries a focus-visible: ring class, and every element with a transition class also carries motion-reduce:transition-none', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('items', [
      { label: 'Leaf', url: '/leaf', icon: 'home' },
      {
        label: 'Section',
        separator: true,
        children: [{ label: 'Drop', children: [{ label: 'Child', url: '/child' }] }],
      },
    ]);
    fixture.detectChanges();

    const interactives = fixture.nativeElement.querySelectorAll('button, a');
    interactives.forEach((el: HTMLElement) => {
      expect(el.className).toContain('focus-visible:ring-');
    });

    const transitioning = fixture.nativeElement.querySelectorAll('[class*="transition"]');
    transitioning.forEach((el: HTMLElement) => {
      expect(el.className).toContain('motion-reduce:transition-none');
    });
  });

  // ---------------------------------------------------------------------------
  // S6: Navigation event and public surface (C42 - C43)
  // ---------------------------------------------------------------------------

  it('C42: Clicking a leaf emits navigateEvent exactly once with that IDcfMenuItem, and clicking a dropdown or a separator emits nothing', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    const leafItem: IDcfMenuItem = { label: 'Leaf', url: '/leaf' };
    fixture.componentRef.setInput('items', [
      leafItem,
      { label: 'Sep', separator: true, children: [{ label: 'Sub', url: '/sub' }] },
      { label: 'Drop', children: [{ label: 'Child', url: '/child' }] },
    ]);
    fixture.detectChanges();

    const emitted: IDcfMenuItem[] = [];
    fixture.componentInstance.navigateEvent.subscribe((item) => emitted.push(item));

    const leafAnchor: HTMLAnchorElement = fixture.nativeElement.querySelector('.dcf-menu-leaf-link');
    const sepButton: HTMLButtonElement = fixture.nativeElement.querySelector('.dcf-menu-separator-button');
    const dropButton: HTMLButtonElement = fixture.nativeElement.querySelector('.dcf-menu-dropdown-button');

    sepButton.click();
    dropButton.click();
    expect(emitted.length).toBe(0);

    leafAnchor.click();
    expect(emitted).toEqual([leafItem]);
  });

  it('C43: The public API exports DcfMenuComponent, builMenu, filterRoutes, provideDecafMenu, DECAF_MENU_CONFIG and the updated menu handler types from src/lib/public-apis.ts. The components selector is ngx-decaf-menu, and NgxRenderingEngine.components("ngx-decaf-menu") resolves (@Dynamic())', () => {
    expect(DcfMenuComponent).toBeDefined();
    expect(builMenu).toBeDefined();
    expect(filterRoutes).toBeDefined();
    expect(exportedProvideDecafMenu).toBeDefined();
    expect(DECAF_MENU_CONFIG).toBeDefined();

    const _t1: IDcfRouteOptionsMenu = { label: 'Route', icon: 'home', separator: false };
    const _t2: IDcfRouteOptions = { path: 'route', menu: _t1 };
    const _t3: MenuFilterHandler = () => true;
    const _t4: MenuBuildHandler = () => [];
    const _t5: MenuRefreshHandler = () => {};
    const _t6: IDcfMenuHandlers = { build: _t4, filter: _t3, refresh: _t5 };
    const _t7: IDecafMenuConfig = { handlers: _t6 };
    expect(_t2).toBeDefined();
    expect(_t7).toBeDefined();

    const selector = (DcfMenuComponent as any).ɵcmp?.selectors?.[0]?.[0];
    expect(selector).toBe('ngx-decaf-menu');

    const resolved = NgxRenderingEngine.components('ngx-decaf-menu');
    expect((resolved as any).constructor).toBe(DcfMenuComponent);
  });

  // ---------------------------------------------------------------------------
  // Auto-collapse on navigation (TICKET-26-09-2026-01, C44 - C45)
  // ---------------------------------------------------------------------------

  it('C44: While the breakpoint matches and the rail is expanded and unpinned, a completed navigation collapses it - the Router emits NavigationEnd for in-app clicks and for browser history back/forward (popstate) alike. A pinned rail stays untouched', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as any);

    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.detectChanges();
    // Matching media starts the rail collapsed (C34); expand it without pinning.
    fixture.componentInstance.collapsed.set(false);
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(false);

    await router.navigateByUrl('/dashboard');
    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(fixture.componentInstance.fixed()).toBe(false);

    fixture.componentInstance.fixed.set(true);
    fixture.componentInstance.collapsed.set(false);
    fixture.detectChanges();
    await router.navigateByUrl('/admin/users');
    expect(fixture.componentInstance.collapsed()).toBe(false);
  });

  it('C45: With collapsible = false the navigation auto-collapse is gated off, and below the breakpoint a completed navigation never touches the collapsed state', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as any);

    // Dedicated fixture: the media effect re-collapses an expanded unpinned rail whenever
    // fixed flips, so the collapsible gate is proven from an expanded fixture that never
    // flips fixed.
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.componentRef.setInput('collapsible', false);
    fixture.detectChanges();
    fixture.componentInstance.collapsed.set(false);
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(false);

    await router.navigateByUrl('/batches/create');
    expect(fixture.componentInstance.collapsed()).toBe(false);

    // Below the breakpoint (fresh unmocked matchMedia) nothing is written either.
    vi.restoreAllMocks();
    const fixtureBelow = TestBed.createComponent(DcfMenuComponent);
    fixtureBelow.detectChanges();
    expect(fixtureBelow.componentInstance.collapsed()).toBe(false);

    await router.navigateByUrl('/dashboard');
    expect(fixtureBelow.componentInstance.collapsed()).toBe(false);
    expect(fixtureBelow.componentInstance.fixed()).toBe(false);
  });

  it('C46: toggleExpanded expands the collapsed rail without pinning it, and from the expanded unpinned state it collapses again releasing the pin - fixed never becomes true across both calls', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as any);

    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.detectChanges();
    // Matching media starts the rail collapsed (C34).
    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(fixture.componentInstance.fixed()).toBe(false);

    // Collapsed rail -> expanded unpinned: the header toggle never decides fixedness.
    fixture.componentInstance.toggleExpanded();
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(false);
    expect(fixture.componentInstance.fixed()).toBe(false);

    // Expanded unpinned -> collapsed: collapsing releases the pin (a no-op here) and the
    // pinned state is never entered by the toggle itself.
    fixture.componentInstance.toggleExpanded();
    fixture.detectChanges();
    expect(fixture.componentInstance.fixed()).toBe(false);
    expect(fixture.componentInstance.collapsed()).toBe(true);
  });

  // ---------------------------------------------------------------------------
  // Header integration: NgxMenuService registration lifecycle (C7 - C8)
  // ---------------------------------------------------------------------------

  it('C7: Creating a DcfMenuComponent fixture registers it in NgxMenuService under its instanceId; toggle(instanceId) invokes toggleExpanded exactly once and never pins the menu', async () => {
    const menuService = TestBed.inject(NgxMenuService);
    const host = TestBed.createComponent(TestMenuHostComponent);
    host.detectChanges();
    await host.whenStable();

    const menu = host.debugElement.query(By.directive(DcfMenuComponent));
    const menuComp = menu.componentInstance as DcfMenuComponent;
    const expandSpy = vi.spyOn(menuComp, 'toggleExpanded');

    menuService.toggle(menuComp.instanceId());
    expect(expandSpy).toHaveBeenCalledTimes(1);
    expect(menuComp.fixed()).toBe(false);
  });

  it('C8: Destroying the DcfMenuComponent fixture then calling toggle(instanceId) no longer invokes toggleExpanded (unregistered)', async () => {
    const menuService = TestBed.inject(NgxMenuService);
    const host = TestBed.createComponent(TestMenuHostComponent);
    host.detectChanges();
    await host.whenStable();

    const menuComp = host.debugElement.query(By.directive(DcfMenuComponent)).componentInstance as DcfMenuComponent;
    const expandSpy = vi.spyOn(menuComp, 'toggleExpanded');
    const id = menuComp.instanceId();

    host.destroy();
    expect(() => menuService.toggle(id)).not.toThrow();
    expect(expandSpy).not.toHaveBeenCalled();
  });

  describe('menuTheme contract', () => {
    /**
     * @description Creates the menu host fixture with the given items.
     * @param {IDcfMenuItem[]} items - The menu tree to render.
     * @return {ComponentFixture<TestMenuHostComponent>} The host fixture.
     */
    function renderItems(items: IDcfMenuItem[]): ComponentFixture<TestMenuHostComponent> {
      const menuFixture = TestBed.createComponent(TestMenuHostComponent);
      menuFixture.componentInstance.items = items;
      menuFixture.detectChanges();
      return menuFixture;
    }

    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @param {ParentNode} [root] - Optional query root (defaults to the fixture).
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string, root?: ParentNode): void {
      const scope = root ?? document;
      const tokens = classes.split(' ');
      const all = Array.from(scope.querySelectorAll('*')) as HTMLElement[];
      const el = all.find((candidate) => tokens.every((token) => candidate.classList.contains(token)));
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
    }

    it('renders the panel with the caller classes merged, plus the nav, footer, list and header slots', () => {
      const menuFixture = renderItems([
        { label: 'Leaf', url: '/theme-leaf' },
        { label: 'Footer Leaf', url: '/theme-footer-leaf', footer: true },
      ]);
      const aside = menuFixture.nativeElement.querySelector('aside');
      for (const token of menuTheme.panel.split(' ')) {
        expect(aside.classList.contains(token)).toBe(true);
      }
      // elementClass merges into the panel binding instead of being overwritten
      expect(aside.classList.contains('ngx-decaf-menu')).toBe(true);
      expectSlotRendered(menuTheme.nav, menuFixture.nativeElement);
      expectSlotRendered(menuTheme.footer, menuFixture.nativeElement);
      expectSlotRendered(menuTheme.list, menuFixture.nativeElement);
      expectSlotRendered(menuTheme.header, menuFixture.nativeElement);
      expectSlotRendered(menuTheme.headerBrand, menuFixture.nativeElement);
    });

    it('renders the leaf slots with the token-sized item icon and the inactive palette', () => {
      const menuFixture = renderItems([{ label: 'Leaf', icon: 'home', url: '/theme-leaf-icon' }]);
      expectSlotRendered(menuTheme.leafLink, menuFixture.nativeElement);
      expectSlotRendered(menuTheme.leafLabel, menuFixture.nativeElement);
      const icon = menuFixture.nativeElement.querySelector('nav ngx-decaf-icon');
      const svg = icon?.querySelector('svg');
      expect(svg?.getAttribute('width')).toBe('1em');
      expectSlotRendered(`${menuTheme.itemIcon} ${menuTheme.iconState.inactive}`, menuFixture.nativeElement);
    });

    it('renders the dropdown slots with the token-sized chevron flipping to the active palette when expanded', () => {
      const menuFixture = renderItems([
        { label: 'Group', icon: 'settings', children: [{ label: 'Sub', url: '/theme-sub' }] },
      ]);
      expectSlotRendered(menuTheme.dropdownSection, menuFixture.nativeElement);
      expectSlotRendered(menuTheme.dropdownButton, menuFixture.nativeElement);
      expectSlotRendered(menuTheme.dropdownLabel, menuFixture.nativeElement);
      expectSlotRendered(menuTheme.childGroup, menuFixture.nativeElement);

      const chevron = menuFixture.nativeElement.querySelector('.dcf-menu-chevron');
      expect(chevron.querySelector('svg')?.getAttribute('width')).toBe('1em');
      for (const token of menuTheme.chevronState.inactive.split(' ')) {
        expect(chevron.classList.contains(token)).toBe(true);
      }

      const button = menuFixture.nativeElement.querySelector('.dcf-menu-dropdown-button');
      (button as HTMLButtonElement).click();
      menuFixture.detectChanges();

      expect(chevron.classList.contains('rotate-180')).toBe(true);
      for (const token of menuTheme.chevronState.active.split(' ')) {
        expect(chevron.classList.contains(token)).toBe(true);
      }
      // the child leaf (depth > 0) hovers with the text color only — no background
      const childLeaf = menuFixture.nativeElement.querySelector('ul ul .dcf-menu-leaf-link');
      expect(childLeaf.classList.contains('menu-item-child-inactive')).toBe(true);
      expect(childLeaf.classList.contains('menu-item-inactive')).toBe(false);
    });

    it('renders the separator with the token-sized chevron before the label', () => {
      const menuFixture = renderItems([
        { label: 'Section', separator: true, children: [{ label: 'Sub', url: '/theme-sep-sub' }] },
      ]);
      expectSlotRendered(menuTheme.separatorSection, menuFixture.nativeElement);
      expectSlotRendered(menuTheme.separatorButton, menuFixture.nativeElement);
      expectSlotRendered(menuTheme.separatorLabel, menuFixture.nativeElement);
      const button = menuFixture.nativeElement.querySelector('.dcf-menu-separator-button');
      const children = [...button.children].map((child) => child.tagName.toLowerCase());
      expect(children[0]).toBe('ngx-decaf-icon');
      expect(button.querySelector('svg')?.getAttribute('width')).toBe('1em');
    });

    it('applies the text-only child hover only inside child menus, not on top-level leaves', () => {
      const menuFixture = renderItems([
        { label: 'Top', url: '/theme-top' },
        { label: 'Group', children: [{ label: 'Sub', url: '/theme-sub-2' }] },
      ]);
      const topLeaf = menuFixture.nativeElement.querySelector('nav ul > li > a');
      expect(topLeaf.textContent).toContain('Top');
      expect(topLeaf.classList.contains('menu-item-inactive')).toBe(true);
      expect(topLeaf.classList.contains('menu-item-child-inactive')).toBe(false);
      const childLeaf = menuFixture.nativeElement.querySelector('ul ul .dcf-menu-leaf-link');
      expect(childLeaf.classList.contains('menu-item-child-inactive')).toBe(true);
      expect(childLeaf.classList.contains('menu-item-inactive')).toBe(false);
    });

    it('gives every separator group title except the first entry of its list a top margin, for both group kinds', () => {
      const marginToken = '[li:not(:first-child)>div>&]:mt-3';
      expect(menuTheme.separatorButton.split(' ')).toContain(marginToken);
      expect(menuTheme.separatorHeading.split(' ')).toContain(marginToken);
      expect(menuTheme.separatorSection.split(' ')).not.toContain('mt-2');
      expect(menuTheme.separatorSection.split(' ')).not.toContain('first:mt-0');

      const marginSelector = 'li:not(:first-child) > div > *';
      const withChildren = renderItems([
        { label: 'First group', separator: true, children: [{ label: 'A', url: '/space-a' }] },
        { label: 'Second group', separator: true, children: [{ label: 'B', url: '/space-b' }] },
      ]);
      const buttons = Array.from(
        (withChildren.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
          '.dcf-menu-separator-button'
        )
      );
      expect(buttons).toHaveLength(2);
      const headings = renderItems([
        { label: 'First heading', separator: true },
        { label: 'Second heading', separator: true },
      ]);
      const headingEls = Array.from(
        (headings.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
          '.dcf-menu-separator-heading'
        )
      );
      expect(headingEls).toHaveLength(2);

      const pairs: Array<[HTMLElement, HTMLElement]> = [
        [buttons[0], buttons[1]],
        [headingEls[0], headingEls[1]],
      ];
      for (const [first, second] of pairs) {
        expect(first.classList.contains(marginToken)).toBe(true);
        expect(second.classList.contains(marginToken)).toBe(true);
        // The wrapper is always the first child of its li, so the old first:mt-0 always won.
        expect(first.closest('li')?.matches(':first-child')).toBe(true);
        expect(second.closest('li')?.matches(':first-child')).toBe(false);
        expect(first.matches(marginSelector)).toBe(false);
        expect(second.matches(marginSelector)).toBe(true);
      }
    });

    it('steps both separator group titles one type size down from the item labels and keeps their geometry', () => {
      const menuFixture = renderItems([
        { label: 'Group', separator: true, children: [{ label: 'Sub', url: '/size-sub' }] },
        { label: 'Heading', separator: true },
      ]);
      const button = menuFixture.nativeElement.querySelector(
        '.dcf-menu-separator-button'
      ) as HTMLElement;
      const heading = menuFixture.nativeElement.querySelector(
        '.dcf-menu-separator-heading'
      ) as HTMLElement;
      for (const el of [button, heading]) {
        expect(el.classList.contains('text-xs')).toBe(true);
        expect(el.classList.contains('text-sm')).toBe(false);
        expect(el.classList.contains('font-medium')).toBe(true);
        expect(el.classList.contains('text-menu-muted')).toBe(true);
        expect(el.classList.contains('px-2.5')).toBe(true);
      }
      expect(button.classList.contains('h-[calc(var(--dcf-control-height)*8/9)]')).toBe(true);
      expect(button.classList.contains('gap-2')).toBe(true);
      expect(heading.classList.contains('leading-[calc(var(--dcf-control-height)*8/9)]')).toBe(
        true
      );
      expect(menuTheme.separatorChevron).toBe(
        'shrink-0 text-[length:calc(var(--dcf-control-height)*7/18)] transition-transform duration-200 motion-reduce:transition-none'
      );
    });

    it('keeps the collapsed rail separator marker and its wrapper unchanged', () => {
      const menuFixture = renderItems([
        { label: 'Leaf', url: '/rail-leaf' },
        { label: 'Section', separator: true, children: [{ label: 'Sub', url: '/rail-sub' }] },
      ]);
      menuFixture.componentInstance.collapsed.set(true);
      menuFixture.detectChanges();
      const marker = menuFixture.nativeElement.querySelector(
        '.dcf-menu-separator-collapsed'
      ) as HTMLElement;
      expect(marker).toBeTruthy();
      for (const token of menuTheme.separatorCollapsedMarker.split(' ')) {
        expect(marker.classList.contains(token)).toBe(true);
      }
      expect(marker.classList.contains('mt-3')).toBe(false);
      const wrapper = marker.closest('.dcf-menu-separator-section') as HTMLElement;
      expect(wrapper).toBeTruthy();
      for (const token of menuTheme.separatorSection.split(' ')) {
        expect(wrapper.classList.contains(token)).toBe(true);
      }
      expect(wrapper.classList.contains('mt-3')).toBe(false);
      expect(wrapper.classList.contains('mt-2')).toBe(false);
      const button = wrapper.querySelector('.dcf-menu-separator-button') as HTMLElement;
      expect(button.classList.contains('hidden')).toBe(true);
    });

    it('renders the active icon palette on the active leaf icon, plus the non-interactive heading and the collapsed divider separators', async () => {
      const activeFixture = renderItems([{ label: 'Leaf', icon: 'home', url: '/theme-active' }]);
      await TestBed.inject(Router).navigateByUrl('/theme-active');
      activeFixture.detectChanges();
      expectSlotRendered(`${menuTheme.itemIcon} ${menuTheme.iconState.active}`, activeFixture.nativeElement);

      const headingFixture = renderItems([{ label: 'Heading', separator: true }]);
      expectSlotRendered(menuTheme.separatorHeading, headingFixture.nativeElement);

      const dividerFixture = renderItems([
        { label: 'Section', separator: true, children: [{ label: 'Sub', url: '/theme-sep-div' }] },
      ]);
      dividerFixture.componentInstance.collapsed.set(true);
      dividerFixture.detectChanges();
      expectSlotRendered(menuTheme.separatorCollapsedMarker, dividerFixture.nativeElement);
      const marker = dividerFixture.nativeElement.querySelector('.dcf-menu-separator-collapsed');
      expect(marker?.querySelector('ngx-decaf-icon')).toBeTruthy();

      const dropdownFixture = renderItems([
        { label: 'Root dropdown', icon: 'settings', children: [{ label: 'Child', url: '/theme-child' }] },
      ]);
      dropdownFixture.componentInstance.collapsed.set(true);
      dropdownFixture.detectChanges();
      expectSlotRendered(menuTheme.separatorCollapsedMarker, dropdownFixture.nativeElement);
      const dropdownMarker = dropdownFixture.nativeElement.querySelector('.dcf-menu-separator-collapsed');
      expect(dropdownMarker?.getAttribute('title')).toBe('Root dropdown');
      // The marker is a role-less decorative div: a name via aria-label is prohibited by ARIA.
      expect(dropdownMarker?.getAttribute('aria-label')).toBeNull();
    });

    it('renders the collapse control slots while matching, and every interactive slot carries the a11y focus ring', () => {
      vi.spyOn(window, 'matchMedia').mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      } as any);
      const collapseFixture = TestBed.createComponent(DcfMenuComponent);
      collapseFixture.detectChanges();
      expectSlotRendered(menuTheme.collapseButton, collapseFixture.nativeElement);
      expectSlotRendered(menuTheme.collapseLabel, collapseFixture.nativeElement);

      for (const slot of [
        menuTheme.collapseButton,
        menuTheme.separatorButton,
        menuTheme.dropdownButton,
        menuTheme.leafLink,
      ]) {
        expect(slot).toContain('focus-visible:ring-2');
        expect(slot).toContain('focus-visible:ring-menu-text');
      }
    });
  });

  it('DcfMenuComponent theme input overrides every theme slot', async () => {
    const fixture = TestBed.createComponent(DcfMenuComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    expectThemeOverrideRendered(fixture);
  });
});

@Component({
  standalone: true,
  imports: [DcfMenuComponent],
  template: `
    <ngx-decaf-menu [items]="items">
      <div menuHeader class="header-slot">Brand</div>
      <div menuMain class="app-menu"><button type="button">Panel</button></div>
    </ngx-decaf-menu>
  `,
})
class MenuMainHostComponent {
  items: IDcfMenuItem[] = [
    { label: 'Dashboard', url: '/dashboard' },
    { label: 'Help', url: '/help', footer: true },
  ];
}

describe('DcfMenuComponent menuMain', () => {
  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
  });

  it('replaces the item list, keeps header and footer items, and leaves the given controls their keys', async () => {
    const fixture = TestBed.createComponent(MenuMainHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    expect(el.querySelector('nav .app-menu')).toBeTruthy();
    expect(el.querySelector('.dcf-menu-main-items')).toBeNull();
    expect(el.querySelector('.header-slot')).toBeTruthy();
    expect(el.querySelector('.dcf-menu-footer-items')).toBeTruthy();

    const button = el.querySelector('.app-menu button') as HTMLButtonElement;
    button.focus();
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true });
    button.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(button);
    fixture.destroy();
    el.remove();
  });
});

@Component({
  standalone: true,
  imports: [DcfMenuComponent],
  template: `
    <ngx-decaf-menu [items]="items">
      <div menuTop class="app-menu-top"><input type="text" /></div>
      @if (showMain()) {
        <div menuMain class="app-menu"><button type="button">Panel</button></div>
      }
    </ngx-decaf-menu>
  `,
})
class MenuTopHostComponent {
  readonly showMain = signal(false);
  items: IDcfMenuItem[] = [
    { label: 'Dashboard', url: '/dashboard' },
    { label: 'Help', url: '/help' },
  ];
}

@Component({
  standalone: true,
  imports: [DcfMenuComponent],
  template: `
    <ngx-decaf-menu [items]="items">
      <div menuTop class="app-menu-top">Top</div>
      <div menuMain class="dcf-menu-main-items"><button type="button">Panel</button></div>
    </ngx-decaf-menu>
  `,
})
class MenuTopFallbackClassHostComponent {
  items: IDcfMenuItem[] = [{ label: 'Dashboard', url: '/dashboard' }];
}

describe('DcfMenuComponent menuTop', () => {
  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
  });

  it('renders menuTop content above the item list, which stays, and leaves typing keys unprevented', async () => {
    const fixture = TestBed.createComponent(MenuTopHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    document.body.appendChild(el);
    const nav = el.querySelector('nav') as HTMLElement;
    const top = nav.querySelector('[data-menu-top] .app-menu-top') as HTMLElement;
    expect(top).toBeTruthy();
    expect(nav.querySelector('.dcf-menu-main-items ngx-decaf-menu-list')).toBeTruthy();
    expect(nav.children[0]).toBe(nav.querySelector('[data-menu-top]'));

    const input = top.querySelector('input') as HTMLInputElement;
    input.focus();
    for (const key of ['Home', 'End', 'ArrowDown']) {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
      input.dispatchEvent(event);
      expect(event.defaultPrevented, key).toBe(false);
    }
    fixture.destroy();
    el.remove();
  });

  it('renders menuTop and menuMain together, menuTop first, and hides the item list', async () => {
    const fixture = TestBed.createComponent(MenuTopHostComponent);
    fixture.componentInstance.showMain.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const nav = el.querySelector('nav') as HTMLElement;
    const top = nav.querySelector('[data-menu-top] .app-menu-top');
    const main = nav.querySelector('.app-menu');
    expect(top).toBeTruthy();
    expect(main).toBeTruthy();
    expect(top!.compareDocumentPosition(main!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(nav.querySelector('.dcf-menu-main-items')).toBeNull();
    expect(nav.querySelector('ngx-decaf-menu-list')).toBeNull();
  });

  it('keeps the item list when the projected menuMain carries the dcf-menu-main-items class', async () => {
    const fixture = TestBed.createComponent(MenuTopFallbackClassHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('nav [data-menu-top] .app-menu-top')).toBeTruthy();
    expect(el.querySelector('nav .dcf-menu-main-items ngx-decaf-menu-list')).toBeTruthy();
  });
});
