/**
 * @module lib/components/menu/menu-footer.spec
 * @description Unit tests for the menu-footer feature (checks C1-C3, C6-C12).
 * @summary Proves footer item splitting, `builMenu` footer metadata propagation, empty footer
 * omission, active-route matching, cross-section keyboard navigation, route filtering,
 * leaf navigation events, `menuFooter` content projection, and `DcfShellComponent`
 * `provideDecafMenu({ footer })` resolution with real rendering.
 */

import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { MenuController, provideIonicAngular } from '@ionic/angular';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { IDcfMenuItem, IDcfRouteOptions, IDecafMenuConfig } from '../../shared/interfaces';
import { provideDecafMenu } from '../../shared/providers';
import { DcfIMenuComponent } from '../imenu/imenu.component';
import { DcfShellComponent } from '../structure/shell/shell.component';
import { builMenu } from './menu.builder';
import { DcfMenuComponent } from './menu.component';
import { menuTheme } from './theme';

@Component({
  standalone: true,
  template: '<div id="dummy">Dummy</div>',
})
class DummyRouteComponent {}

@Component({
  standalone: true,
  template: '<div data-testid="custom-shell-footer">Shell Custom Footer</div>',
})
class CustomShellFooterComponent {}

@Component({
  standalone: true,
  imports: [DcfMenuComponent],
  template: `
    <ngx-decaf-menu [items]="items()">
      <div menuHeader class="header-slot">Brand</div>
      <div menuFooter data-testid="projected-menu-footer">Custom Menu Footer</div>
    </ngx-decaf-menu>
  `,
})
class ProjectedMenuHostComponent {
  readonly items = signal<IDcfMenuItem[]>([
    { label: 'Main Item', url: '/main' },
    { label: 'Fallback Footer', url: '/fallback', footer: true },
  ]);
}

@Component({
  standalone: true,
  imports: [DcfIMenuComponent],
  template: `
    <ngx-decaf-imenu contentId="projected-imenu-content" [items]="items()">
      <div menuHeader class="header-slot">Brand</div>
      <div menuFooter data-testid="projected-imenu-footer">Custom IMenu Footer</div>
    </ngx-decaf-imenu>
  `,
})
class ProjectedIMenuHostComponent {
  readonly items = signal<IDcfMenuItem[]>([
    { label: 'Main Item', url: '/main' },
    { label: 'Fallback Footer', url: '/fallback', footer: true },
  ]);
}

@Component({
  standalone: true,
  imports: [DcfMenuComponent],
  template: `
    <ngx-decaf-menu [items]="items()">
      <div menuHeader class="header-slot">Brand</div>
      @if (show()) {
        <div menuFooter data-testid="conditional-menu-footer">Conditional Menu Footer</div>
      }
    </ngx-decaf-menu>
  `,
})
class ConditionalMenuHostComponent {
  readonly show = signal(false);
  readonly items = signal<IDcfMenuItem[]>([
    { label: 'Main Item', url: '/main' },
    { label: 'Fallback Footer', url: '/fallback', footer: true },
  ]);
}

@Component({
  standalone: true,
  imports: [DcfIMenuComponent],
  template: `
    <ngx-decaf-imenu contentId="conditional-imenu-content" [items]="items()">
      <div menuHeader class="header-slot">Brand</div>
      @if (show()) {
        <div menuFooter data-testid="conditional-imenu-footer">Conditional IMenu Footer</div>
      }
    </ngx-decaf-imenu>
  `,
})
class ConditionalIMenuHostComponent {
  readonly show = signal(false);
  readonly items = signal<IDcfMenuItem[]>([
    { label: 'Main Item', url: '/main' },
    { label: 'Fallback Footer', url: '/fallback', footer: true },
  ]);
}

@Component({
  standalone: true,
  imports: [DcfMenuComponent],
  template: `
    <ngx-decaf-menu [items]="items()">
      <div menuHeader class="header-slot">Brand</div>
      <div menuFooter data-testid="interactive-menu-footer">
        <input type="text" data-testid="footer-input" />
        <select data-testid="footer-select">
          <option value="a">A</option>
          <option value="b">B</option>
        </select>
        <textarea data-testid="footer-textarea"></textarea>
        <button type="button" data-testid="footer-button">Action</button>
      </div>
    </ngx-decaf-menu>
  `,
})
class InteractiveFooterMenuHostComponent {
  readonly items = signal<IDcfMenuItem[]>([
    { label: 'Main 1', url: '/m1' },
    { label: 'Main 2', url: '/m2' },
  ]);
}

@Component({
  standalone: true,
  imports: [DcfIMenuComponent],
  template: `
    <ngx-decaf-imenu contentId="interactive-imenu-content" [items]="items()">
      <div menuHeader class="header-slot">Brand</div>
      <div menuFooter data-testid="interactive-imenu-footer">
        <input type="text" data-testid="footer-input" />
        <select data-testid="footer-select">
          <option value="a">A</option>
          <option value="b">B</option>
        </select>
        <textarea data-testid="footer-textarea"></textarea>
        <button type="button" data-testid="footer-button">Action</button>
      </div>
    </ngx-decaf-imenu>
  `,
})
class InteractiveFooterIMenuHostComponent {
  readonly items = signal<IDcfMenuItem[]>([
    { label: 'Main 1', url: '/m1' },
    { label: 'Main 2', url: '/m2' },
  ]);
}

describe('menu footer', () => {
  let router: Router;
  let translateService: TranslateService;
  const fixtures: Array<ComponentFixture<unknown>> = [];

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        provideZonelessChangeDetection(),
        provideIonicAngular(),
        provideRouter([
          { path: 'main', component: DummyRouteComponent, menu: { label: 'Main', icon: 'home' } },
          {
            path: 'settings',
            component: DummyRouteComponent,
            menu: { label: 'Settings', icon: 'settings', footer: true },
          },
          {
            path: 'account',
            component: DummyRouteComponent,
            menu: { label: 'Account', icon: 'user', separator: false, footer: true },
            children: [{ path: 'profile', component: DummyRouteComponent, menu: { label: 'Profile' } }],
          },
          { path: 'admin-footer', component: DummyRouteComponent, menu: { label: 'AdminFooter', footer: true } },
          { path: 'help', component: DummyRouteComponent, menu: { label: 'Help', icon: 'help', footer: true } },
          { path: '**', component: DummyRouteComponent },
        ] as IDcfRouteOptions[]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('en', {
      'component.menu.main_navigation': 'Main navigation',
      'menu.fixed': 'Pin sidebar',
      'menu.collapse': 'Collapse sidebar',
    });
    translateService.use('en');
  });

  afterEach(async () => {
    for (const fixture of fixtures.splice(0)) {
      fixture.destroy();
      fixture.nativeElement.remove();
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    vi.restoreAllMocks();
  });

  function trackFixture<T>(fixture: ComponentFixture<T>): ComponentFixture<T> {
    fixtures.push(fixture);
    return fixture;
  }

  function labelsIn(container: Element | null): string[] {
    if (!container) {
      return [];
    }
    return Array.from(
      container.querySelectorAll('.dcf-menu-leaf-label, .dcf-menu-dropdown-label, .dcf-menu-separator-label')
    ).map((el) => (el.textContent ?? '').trim());
  }

  it('renders flagged items only in the footer', async () => {
    const mixedItems: IDcfMenuItem[] = [
      { label: 'Main 1', url: '/m1', icon: 'home' },
      { label: 'Footer 1', url: '/f1', icon: 'settings', footer: true },
      { label: 'Main 2', url: '/m2', icon: 'list' },
      { label: 'Footer 2', url: '/f2', icon: 'help', footer: true },
    ];

    const menuFixture = trackFixture(TestBed.createComponent(DcfMenuComponent));
    menuFixture.componentRef.setInput('items', mixedItems);
    menuFixture.detectChanges();
    await menuFixture.whenStable();

    const menuNav = menuFixture.nativeElement.querySelector('nav') as HTMLElement | null;
    const menuFooter = menuFixture.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement | null;
    expect(menuFooter).toBeTruthy();
    expect(labelsIn(menuNav)).toEqual(['Main 1', 'Main 2']);
    expect(labelsIn(menuFooter)).toEqual(['Footer 1', 'Footer 2']);
    expect(menuFixture.nativeElement.querySelectorAll('.dcf-menu-leaf-link')).toHaveLength(4);

    // Theme slot token-completeness check for menuTheme.footer
    const footerTokens = menuTheme.footer.split(' ').filter(Boolean);
    for (const token of footerTokens) {
      expect(menuFooter!.classList.contains(token), `expected footer token "${token}"`).toBe(true);
    }

    const imenuFixture = trackFixture(TestBed.createComponent(DcfIMenuComponent));
    imenuFixture.componentRef.setInput('contentId', 'c1-imenu-content');
    imenuFixture.componentRef.setInput('items', mixedItems);
    imenuFixture.detectChanges();
    await imenuFixture.whenStable();

    const imenuNav = imenuFixture.nativeElement.querySelector('nav') as HTMLElement | null;
    const imenuFooter = imenuFixture.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement | null;
    expect(imenuFooter).toBeTruthy();
    expect(labelsIn(imenuNav)).toEqual(['Main 1', 'Main 2']);
    expect(labelsIn(imenuFooter)).toEqual(['Footer 1', 'Footer 2']);
    expect(imenuFixture.nativeElement.querySelectorAll('.dcf-menu-leaf-link')).toHaveLength(4);
  });

  it('copies the route footer flag', async () => {
    const routes: IDcfRouteOptions[] = [
      { path: 'main', menu: { label: 'MainRoute', icon: 'home' } },
      { path: 'settings', menu: { label: 'FooterRoute', icon: 'settings', footer: true } },
      { path: 'other', menu: { label: 'ExplicitFalse', footer: false } },
      {
        path: 'account',
        menu: { label: 'FooterGroup', footer: true },
        children: [{ path: 'profile', menu: { label: 'Profile' } }],
      },
    ];

    const built = await builMenu(routes);
    expect(built).toHaveLength(4);
    expect(built[0].footer).toBeUndefined();
    expect(built[1].footer).toBe(true);
    expect(built[2].footer).toBe(false);
    expect(built[3].footer).toBe(true);
  });

  it('renders no footer area when empty', async () => {
    const menuEmpty = trackFixture(TestBed.createComponent(DcfMenuComponent));
    menuEmpty.componentRef.setInput('items', []);
    menuEmpty.detectChanges();
    await menuEmpty.whenStable();
    expect(menuEmpty.nativeElement.querySelector('.dcf-menu-footer')).toBeNull();

    const menuMainOnly = trackFixture(TestBed.createComponent(DcfMenuComponent));
    menuMainOnly.componentRef.setInput('items', [{ label: 'OnlyMain', url: '/only-main' }]);
    menuMainOnly.detectChanges();
    await menuMainOnly.whenStable();
    expect(menuMainOnly.nativeElement.querySelector('.dcf-menu-footer')).toBeNull();

    const imenuMainOnly = trackFixture(TestBed.createComponent(DcfIMenuComponent));
    imenuMainOnly.componentRef.setInput('contentId', 'c3-imenu-content');
    imenuMainOnly.componentRef.setInput('items', [{ label: 'OnlyMain', url: '/only-main' }]);
    imenuMainOnly.detectChanges();
    await imenuMainOnly.whenStable();
    expect(imenuMainOnly.nativeElement.querySelector('.dcf-menu-footer')).toBeNull();
  });

  it('marks an active footer item', async () => {
    const items: IDcfMenuItem[] = [
      { label: 'Main', url: '/main', icon: 'home' },
      { label: 'Settings', url: '/settings', icon: 'settings', footer: true },
      {
        label: 'Account',
        icon: 'user',
        footer: true,
        children: [{ label: 'Profile', url: '/account/profile' }],
      },
    ];

    const menuFixture = trackFixture(TestBed.createComponent(DcfMenuComponent));
    menuFixture.componentRef.setInput('items', items);
    menuFixture.detectChanges();

    await router.navigateByUrl('/settings');
    menuFixture.detectChanges();
    await menuFixture.whenStable();

    const footer = menuFixture.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement;
    const settingsLink = footer.querySelector('a[href="/settings"]') as HTMLElement;
    const mainLink = menuFixture.nativeElement.querySelector('nav a[href="/main"]') as HTMLElement;
    expect(settingsLink.getAttribute('aria-current')).toBe('page');
    expect(settingsLink.classList.contains('menu-item-active')).toBe(true);
    expect(mainLink.getAttribute('aria-current')).toBeNull();

    await router.navigateByUrl('/account/profile');
    menuFixture.detectChanges();
    await menuFixture.whenStable();

    const profileLink = footer.querySelector('a[href="/account/profile"]') as HTMLElement;
    const accountBtn = footer.querySelector('.dcf-menu-dropdown-button') as HTMLElement;
    expect(profileLink.getAttribute('aria-current')).toBe('page');
    expect(profileLink.classList.contains('menu-item-child-active')).toBe(true);
    expect(accountBtn.classList.contains('menu-item-active')).toBe(true);
    expect(accountBtn.getAttribute('aria-expanded')).toBe('true');
  });

  it('moves focus across main and footer items', async () => {
    const items: IDcfMenuItem[] = [
      { label: 'Main 1', url: '/m1' },
      { label: 'Main 2', url: '/m2' },
      { label: 'Footer 1', url: '/f1', footer: true },
      { label: 'Footer 2', url: '/f2', footer: true },
    ];

    const menuFixture = trackFixture(TestBed.createComponent(DcfMenuComponent));
    menuFixture.componentRef.setInput('items', items);
    menuFixture.detectChanges();
    await menuFixture.whenStable();

    const main1 = menuFixture.nativeElement.querySelector('nav a[href="/m1"]') as HTMLElement;
    const main2 = menuFixture.nativeElement.querySelector('nav a[href="/m2"]') as HTMLElement;
    const footer1 = menuFixture.nativeElement.querySelector('.dcf-menu-footer a[href="/f1"]') as HTMLElement;
    const footer2 = menuFixture.nativeElement.querySelector('.dcf-menu-footer a[href="/f2"]') as HTMLElement;

    main2.focus();
    expect(document.activeElement).toBe(main2);

    main2.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(footer1);

    footer1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(footer2);

    footer2.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(footer1);

    footer1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(main2);

    footer2.focus();
    footer2.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(main1);

    main1.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(footer2);

    // Also cover DcfIMenuComponent keyboard navigation across main and footer items
    const imenuFixture = trackFixture(TestBed.createComponent(DcfIMenuComponent));
    imenuFixture.componentRef.setInput('contentId', 'c7-imenu-content');
    imenuFixture.componentRef.setInput('items', items);
    imenuFixture.detectChanges();
    await imenuFixture.whenStable();

    const imenuMain1 = imenuFixture.nativeElement.querySelector('nav a[href="/m1"]') as HTMLElement;
    const imenuMain2 = imenuFixture.nativeElement.querySelector('nav a[href="/m2"]') as HTMLElement;
    const imenuFooter1 = imenuFixture.nativeElement.querySelector('.dcf-menu-footer a[href="/f1"]') as HTMLElement;
    const imenuFooter2 = imenuFixture.nativeElement.querySelector('.dcf-menu-footer a[href="/f2"]') as HTMLElement;

    imenuMain2.focus();
    expect(document.activeElement).toBe(imenuMain2);

    imenuMain2.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).toBe(imenuFooter1);

    imenuFooter1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(imenuMain2);

    imenuFooter2.focus();
    imenuFooter2.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).toBe(imenuMain1);

    imenuMain1.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).toBe(imenuFooter2);
  });

  it('filters footer items', async () => {
    const menuFixture = trackFixture(TestBed.createComponent(DcfMenuComponent));
    menuFixture.componentRef.setInput('filterHandler', (route: IDcfRouteOptions) => route.path !== 'admin-footer');
    menuFixture.detectChanges();
    await menuFixture.componentInstance.refresh();
    menuFixture.detectChanges();
    await menuFixture.whenStable();

    const footer = menuFixture.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement | null;
    expect(footer).toBeTruthy();
    const footerLabels = labelsIn(footer);
    expect(footerLabels).toContain('Settings');
    expect(footerLabels).toContain('Help');
    expect(footerLabels).not.toContain('AdminFooter');
  });

  it('emits navigation for a footer item', async () => {
    const footerItem: IDcfMenuItem = { label: 'Settings', url: '/settings', icon: 'settings', footer: true };

    const menuFixture = trackFixture(TestBed.createComponent(DcfMenuComponent));
    menuFixture.componentRef.setInput('items', [{ label: 'Main', url: '/main' }, footerItem]);
    menuFixture.detectChanges();
    await menuFixture.whenStable();

    const emitted: IDcfMenuItem[] = [];
    menuFixture.componentInstance.navigateEvent.subscribe((item) => emitted.push(item));

    const link = menuFixture.nativeElement.querySelector('.dcf-menu-footer a[href="/settings"]') as HTMLAnchorElement;
    link.click();
    menuFixture.detectChanges();
    await menuFixture.whenStable();

    expect(emitted).toHaveLength(1);
    expect(emitted[0]).toBe(footerItem);
    expect(router.url).toBe('/settings');

    // Also verify DcfIMenuComponent emits navigateEvent and closes the mobile drawer
    const menuController = TestBed.inject(MenuController);
    const closeSpy = vi.spyOn(menuController, 'close').mockResolvedValue(true);
    const imenuFixture = trackFixture(TestBed.createComponent(DcfIMenuComponent));
    imenuFixture.componentRef.setInput('contentId', 'c9-imenu-content');
    imenuFixture.componentRef.setInput('items', [{ label: 'Main', url: '/main' }, footerItem]);
    imenuFixture.detectChanges();
    await imenuFixture.whenStable();

    const imenuEmitted: IDcfMenuItem[] = [];
    imenuFixture.componentInstance.navigateEvent.subscribe((item) => imenuEmitted.push(item));

    const imenuLink = imenuFixture.nativeElement.querySelector(
      '.dcf-menu-footer a[href="/settings"]'
    ) as HTMLAnchorElement;
    closeSpy.mockClear();
    imenuLink.click();
    imenuFixture.detectChanges();
    await imenuFixture.whenStable();

    expect(imenuEmitted).toHaveLength(1);
    expect(imenuEmitted[0]).toBe(footerItem);
    expect(closeSpy).toHaveBeenCalledTimes(1);
    expect(closeSpy).toHaveBeenCalledWith(expect.stringMatching(/^dcf-menu-\d+$/));
  });

  it('shows projected content instead of items', async () => {
    const menuHost = trackFixture(TestBed.createComponent(ProjectedMenuHostComponent));
    menuHost.detectChanges();
    await menuHost.whenStable();

    const menuFooter = menuHost.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement | null;
    expect(menuFooter).toBeTruthy();
    expect(menuFooter!.querySelector('[data-testid="projected-menu-footer"]')?.textContent).toContain(
      'Custom Menu Footer'
    );
    expect(menuFooter!.textContent).not.toContain('Fallback Footer');

    // Also when items has NO footer: true items, projected content still renders in .dcf-menu-footer
    menuHost.componentInstance.items.set([{ label: 'Main Item', url: '/main' }]);
    menuHost.detectChanges();
    await menuHost.whenStable();
    expect(menuHost.nativeElement.querySelector('.dcf-menu-footer [data-testid="projected-menu-footer"]')).toBeTruthy();

    const imenuHost = trackFixture(TestBed.createComponent(ProjectedIMenuHostComponent));
    imenuHost.detectChanges();
    await imenuHost.whenStable();

    const imenuFooter = imenuHost.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement | null;
    expect(imenuFooter).toBeTruthy();
    expect(imenuFooter!.querySelector('[data-testid="projected-imenu-footer"]')?.textContent).toContain(
      'Custom IMenu Footer'
    );
    expect(imenuFooter!.textContent).not.toContain('Fallback Footer');
  });

  it('renders the configured component in the shell', async () => {
    const cfg: IDecafMenuConfig = { footer: CustomShellFooterComponent };
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot(), DcfShellComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideIonicAngular(),
        provideRouter([
          { path: 'main', component: DummyRouteComponent, menu: { label: 'Main', icon: 'home' } },
          {
            path: 'settings',
            component: DummyRouteComponent,
            menu: { label: 'Settings', icon: 'settings', footer: true },
          },
          { path: '**', component: DummyRouteComponent },
        ] as IDcfRouteOptions[]),
        provideDecafMenu(cfg),
      ],
    }).compileComponents();

    const shellFixture = trackFixture(TestBed.createComponent(DcfShellComponent));
    shellFixture.detectChanges();
    await shellFixture.whenStable();
    shellFixture.detectChanges();

    const imenu = shellFixture.debugElement.query(By.directive(DcfIMenuComponent))
      .componentInstance as DcfIMenuComponent;
    await imenu.refresh();
    shellFixture.detectChanges();
    await shellFixture.whenStable();

    const footer = shellFixture.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement | null;
    expect(footer).toBeTruthy();
    expect(footer!.querySelector('[data-testid="custom-shell-footer"]')?.textContent).toContain('Shell Custom Footer');
    expect(footer!.textContent).not.toContain('Settings');
  });

  it('shows footer items in the shell without a component', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot(), DcfShellComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideIonicAngular(),
        provideRouter([
          { path: 'main', component: DummyRouteComponent, menu: { label: 'ShellMain', icon: 'home' } },
          {
            path: 'settings',
            component: DummyRouteComponent,
            menu: { label: 'ShellFooterItem', icon: 'settings', footer: true },
          },
          { path: '**', component: DummyRouteComponent },
        ] as IDcfRouteOptions[]),
        provideDecafMenu({ handlers: { filter: () => true } }),
      ],
    }).compileComponents();

    const shellFixture = trackFixture(TestBed.createComponent(DcfShellComponent));
    shellFixture.detectChanges();
    await shellFixture.whenStable();
    shellFixture.detectChanges();

    const imenu = shellFixture.debugElement.query(By.directive(DcfIMenuComponent))
      .componentInstance as DcfIMenuComponent;
    await imenu.refresh();
    shellFixture.detectChanges();
    await shellFixture.whenStable();

    const nav = shellFixture.nativeElement.querySelector('nav') as HTMLElement | null;
    const footer = shellFixture.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement | null;
    expect(labelsIn(nav)).toEqual(['ShellMain']);
    expect(footer).toBeTruthy();
    expect(labelsIn(footer)).toEqual(['ShellFooterItem']);
  });

  it('keeps native keyboard handling inside projected footer controls', async () => {
    for (const [hostType, dirToken] of [
      [InteractiveFooterMenuHostComponent, DcfMenuComponent],
      [InteractiveFooterIMenuHostComponent, DcfIMenuComponent],
    ] as const) {
      const host = trackFixture(TestBed.createComponent(hostType));
      host.detectChanges();
      await host.whenStable();

      const menuInstance = host.debugElement.query(By.directive(dirToken)).componentInstance as DcfMenuComponent;
      const customButton = host.nativeElement.querySelector('[data-testid="footer-button"]') as HTMLButtonElement;
      expect(menuInstance.getVisibleItems()).not.toContain(customButton);

      const controls = [
        host.nativeElement.querySelector('[data-testid="footer-input"]') as HTMLInputElement,
        host.nativeElement.querySelector('[data-testid="footer-select"]') as HTMLSelectElement,
        host.nativeElement.querySelector('[data-testid="footer-textarea"]') as HTMLTextAreaElement,
        customButton,
      ];

      for (const control of controls) {
        control.focus();
        expect(document.activeElement).toBe(control);
        for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End']) {
          const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
          control.dispatchEvent(event);
          expect(event.defaultPrevented, `${hostType.name} ${control.tagName} ${key}`).toBe(false);
          expect(document.activeElement).toBe(control);
        }
      }
    }
  });

  it('falls back to footer items when conditional projected content is off', async () => {
    for (const [hostType, testId] of [
      [ConditionalMenuHostComponent, 'conditional-menu-footer'],
      [ConditionalIMenuHostComponent, 'conditional-imenu-footer'],
    ] as const) {
      const host = trackFixture(TestBed.createComponent(hostType));
      host.detectChanges();
      await host.whenStable();
      host.detectChanges();

      // Initially false: fallback footer items render (never an empty bordered footer)
      let footer = host.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement | null;
      expect(footer).toBeTruthy();
      expect(footer!.hasAttribute('hidden')).toBe(false);
      expect(footer!.querySelector(`[data-testid="${testId}"]`)).toBeNull();
      expect(labelsIn(footer)).toEqual(['Fallback Footer']);

      // Toggle true: conditional projected content replaces fallback items
      host.componentInstance.show.set(true);
      host.detectChanges();
      await host.whenStable();
      host.detectChanges();

      footer = host.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement | null;
      expect(footer).toBeTruthy();
      expect(footer!.querySelector(`[data-testid="${testId}"]`)).toBeTruthy();
      expect(labelsIn(footer)).toEqual([]);

      // Toggle back to false: falls back to footer items again
      host.componentInstance.show.set(false);
      host.detectChanges();
      await host.whenStable();
      host.detectChanges();

      footer = host.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement | null;
      expect(footer).toBeTruthy();
      expect(footer!.querySelector(`[data-testid="${testId}"]`)).toBeNull();
      expect(labelsIn(footer)).toEqual(['Fallback Footer']);

      // With no fallback footer items and show() false, no footer area renders
      host.componentInstance.items.set([{ label: 'Main Item', url: '/main' }]);
      host.detectChanges();
      await host.whenStable();
      host.detectChanges();
      expect(host.nativeElement.querySelector('.dcf-menu-footer')).toBeNull();
    }
  });

  it('moves nested footer items out of groups and drops empty groups', async () => {
    const movedLeaf: IDcfMenuItem = { label: 'MovedLeaf', url: '/moved', icon: 'settings', footer: true };
    const nestedItems: IDcfMenuItem[] = [
      { label: 'ExplicitHeading', separator: true },
      {
        label: 'MixedGroup',
        separator: true,
        children: [{ label: 'KeepMain', url: '/keep', icon: 'home' }, movedLeaf],
      },
      {
        label: 'EmptySepAfterMove',
        separator: true,
        children: [{ label: 'OnlyFooterChild', url: '/only-footer', footer: true }],
      },
      {
        label: 'EmptyDropdownAfterMove',
        icon: 'folder',
        children: [
          {
            label: 'SubDropdown',
            children: [{ label: 'DeepFooter', url: '/deep-footer', footer: true }],
          },
        ],
      },
    ];

    for (const componentType of [DcfMenuComponent, DcfIMenuComponent] as const) {
      const fixture = trackFixture(TestBed.createComponent(componentType));
      if (componentType === DcfIMenuComponent) {
        fixture.componentRef.setInput('contentId', 'nested-imenu-content');
      }
      fixture.componentRef.setInput('items', nestedItems);
      fixture.detectChanges();
      await fixture.whenStable();

      const nav = fixture.nativeElement.querySelector('nav') as HTMLElement;
      const footer = fixture.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement;
      expect(footer).toBeTruthy();

      expect(nav.querySelector('.dcf-menu-separator-heading')?.textContent?.trim()).toBe('ExplicitHeading');
      expect(nav.textContent).toContain('MixedGroup');
      expect(labelsIn(nav)).toEqual(['MixedGroup', 'KeepMain']);
      expect(nav.textContent).not.toContain('EmptySepAfterMove');
      expect(nav.textContent).not.toContain('EmptyDropdownAfterMove');
      expect(nav.textContent).not.toContain('SubDropdown');
      expect(labelsIn(footer)).toEqual(['MovedLeaf', 'OnlyFooterChild', 'DeepFooter']);

      // MixedGroup stays expanded (default for separator) despite partial extraction
      const mixedSepBtn = nav.querySelector('.dcf-menu-separator-button') as HTMLElement;
      expect(mixedSepBtn.getAttribute('aria-expanded')).toBe('true');

      // Active route on moved nested footer leaf does not mark former main group active
      await router.navigateByUrl('/moved');
      fixture.detectChanges();
      await fixture.whenStable();

      const movedLink = footer.querySelector('a[href="/moved"]') as HTMLElement;
      expect(movedLink.getAttribute('aria-current')).toBe('page');
      expect(movedLink.classList.contains('menu-item-active')).toBe(true);
      expect(mixedSepBtn.classList.contains('menu-item-active')).toBe(false);
    }

    // Also verify built routes where a child route carries menu.footer: true
    const builtNested = await builMenu([
      {
        path: 'group',
        menu: { label: 'RouteGroup' },
        children: [{ path: 'foot', menu: { label: 'RouteNestedFooter', footer: true } }],
      },
    ]);
    const builtFixture = trackFixture(TestBed.createComponent(DcfMenuComponent));
    builtFixture.componentRef.setInput('items', builtNested);
    builtFixture.detectChanges();
    await builtFixture.whenStable();

    const builtNav = builtFixture.nativeElement.querySelector('nav') as HTMLElement;
    const builtFooter = builtFixture.nativeElement.querySelector('.dcf-menu-footer') as HTMLElement;
    expect(labelsIn(builtNav)).toEqual([]);
    expect(labelsIn(builtFooter)).toEqual(['RouteNestedFooter']);
    expect(builtFooter.querySelector('a[href="/group/foot"]')).toBeTruthy();
  });

  it('reveals footer labels on keyboard focus in the collapsed rail', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    } as unknown as MediaQueryList);

    const railItems: IDcfMenuItem[] = [
      { label: 'MainLeaf', url: '/main', icon: 'home' },
      { label: 'FooterLeaf', url: '/settings', icon: 'settings', footer: true },
    ];

    // ngx-decaf-menu: group-focus-within classes on panel, link and footer label
    const menuFixture = trackFixture(TestBed.createComponent(DcfMenuComponent));
    menuFixture.componentRef.setInput('items', railItems);
    menuFixture.detectChanges();
    await menuFixture.whenStable();

    const menuAside = menuFixture.nativeElement.querySelector('aside') as HTMLElement;
    const menuFooterLink = menuFixture.nativeElement.querySelector(
      '.dcf-menu-footer a[href="/settings"]'
    ) as HTMLElement;
    const menuFooterLabel = menuFooterLink.querySelector('.dcf-menu-leaf-label') as HTMLElement;
    expect(menuFixture.componentInstance.collapsed()).toBe(true);
    expect(menuAside.className).toContain('group-focus-within:w-[var(--dcf-sidebar-width-expanded)]');
    expect(menuFooterLink.className).toContain('group-focus-within:justify-start');
    expect(menuFooterLabel.className).toContain('hidden');
    expect(menuFooterLabel.className).toContain('group-focus-within:inline');

    // ngx-decaf-imenu: keyboard focusin expands the rail so labels return; focusout collapses it back
    const imenuFixture = trackFixture(TestBed.createComponent(DcfIMenuComponent));
    imenuFixture.componentRef.setInput('contentId', 'c5-kbd-imenu-content');
    imenuFixture.componentRef.setInput('items', railItems);
    imenuFixture.detectChanges();
    await imenuFixture.whenStable();

    const ionMenu = imenuFixture.nativeElement.querySelector('ion-menu') as HTMLElement;
    const imenuAside = imenuFixture.nativeElement.querySelector('aside') as HTMLElement;
    const imenuMainLink = imenuFixture.nativeElement.querySelector('nav a[href="/main"]') as HTMLElement;
    const imenuFooterLink = imenuFixture.nativeElement.querySelector(
      '.dcf-menu-footer a[href="/settings"]'
    ) as HTMLElement;
    const imenuFooterLabel = imenuFooterLink.querySelector('.dcf-menu-leaf-label') as HTMLElement;

    expect(imenuFixture.componentInstance.collapsed()).toBe(true);
    expect(ionMenu.classList.contains('dcf-collapsed')).toBe(true);
    expect(imenuFooterLabel.classList.contains('hidden')).toBe(true);

    imenuFooterLink.focus();
    imenuFooterLink.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    imenuFixture.detectChanges();
    await imenuFixture.whenStable();

    expect(imenuFixture.componentInstance.collapsed()).toBe(false);
    expect(ionMenu.classList.contains('dcf-collapsed')).toBe(false);
    expect(imenuAside.className).toContain('w-[var(--dcf-sidebar-width-expanded)]');
    expect(imenuFooterLabel.classList.contains('hidden')).toBe(false);

    // Moving focus to another menu item inside aside keeps it expanded
    imenuFooterLink.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: imenuMainLink }));
    imenuFixture.detectChanges();
    expect(imenuFixture.componentInstance.collapsed()).toBe(false);

    // Moving focus outside aside collapses the rail back
    imenuMainLink.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: document.body }));
    imenuFixture.detectChanges();
    await imenuFixture.whenStable();
    expect(imenuFixture.componentInstance.collapsed()).toBe(true);
    expect(ionMenu.classList.contains('dcf-collapsed')).toBe(true);
    expect(imenuFooterLabel.classList.contains('hidden')).toBe(true);

    // Pointer click on collapse button preserves the 3-state cycle (collapsed -> expanded-unpinned)
    const collapseBtn = imenuFixture.nativeElement.querySelector('.dcf-menu-collapse-button') as HTMLElement;
    collapseBtn.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    collapseBtn.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    collapseBtn.click();
    imenuFixture.detectChanges();
    expect(imenuFixture.componentInstance.collapsed()).toBe(false);
    expect(imenuFixture.componentInstance.fixed()).toBe(false);
  });
});
