/**
 * @module lib/components/structure/shell/shell.component.spec
 * @description Unit tests for DcfShellComponent.
 * @summary Validates the shell contract: the split-pane → imenu + content column structure
 * (header on top, router outlet below, no `ion-app`), the {@link ShellModel} defaults equal
 * to the application shell, model-driven re-render, the {@link NgxMenuService} bridge
 * (visible() gating the imenu, collapsed/fixed two-way state) and the theme class contract.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { provideIonicAngular } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DECAF_MENU_CONFIG } from '../../../shared/constants';
import type { MenuBuildHandler, MenuFilterHandler, MenuRefreshHandler } from '../../../shared/types';
import { DcfIMenuComponent } from '../../imenu/imenu.component';
import { DcfLogoComponent } from '../../utils/logo/logo.component';
import { NgxMenuService } from '../../../services/menu/menu.service';
import { DcfHeaderComponent } from '../header/header.component';
import { DcfShellComponent } from './shell.component';
import { shellTheme } from './theme';
import { DECAF_ENVIRONMENT } from '../../../shared/constants';
import { provideDecafEnvironment } from '../../../shared/providers';
import type { DecafEnvConfig } from '../../../engine/types';
import { LoggedEnvironment } from '@decaf-ts/logging';
import { ShellHeader, ShellLogo, ShellMenu, ShellModel } from './ShellModel';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';
import { IonRouterOutlet } from '@ionic/angular';
import type { IDcfRouteOptions } from '../../../shared/types';
import { signal } from '@angular/core';

@Component({
  standalone: true,
  template: '<div id="dummy">Dummy</div>',
})
class DummyComponent {}

describe('DcfShellComponent', () => {
  const fixtures: Array<{ destroy: () => void; nativeElement: HTMLElement }> = [];

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot(), DcfShellComponent],
      providers: [
        provideZonelessChangeDetection(),
        provideIonicAngular(),
        provideRouter([{ path: '**', component: DummyComponent }]),
      ],
    }).compileComponents();
  });

  afterEach(async () => {
    for (const fixture of fixtures.splice(0)) {
      fixture.destroy();
      fixture.nativeElement.remove();
    }
    expect(document.querySelectorAll('ion-menu')).toHaveLength(0);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    vi.restoreAllMocks();
  });

  /** Renders a fresh shell fixture and flushes the first zoneless cycle. */
  async function renderShell(): Promise<ReturnType<typeof TestBed.createComponent<DcfShellComponent>>> {
    const fixture = TestBed.createComponent(DcfShellComponent);
    fixtures.push(fixture);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('C1: renders split pane → imenu + content column (header on top, router outlet below) with no ion-app', async () => {
    const fixture = await renderShell();
    const el = fixture.nativeElement as HTMLElement;
    const splitPane = el.querySelector('ion-split-pane');
    expect(splitPane).toBeTruthy();
    expect(splitPane?.querySelector('ngx-decaf-imenu')).toBeTruthy();
    expect(splitPane?.querySelector('ngx-decaf-header')).toBeTruthy();
    expect(splitPane?.querySelector('.dcf-shell-content ion-router-outlet')).toBeTruthy();
    expect(el.querySelector('ion-app')).toBeNull();
  });

  it('C2: applies the ShellModel defaults (split-pane when, glass menu, header controls)', async () => {
    const fixture = await renderShell();
    const el = fixture.nativeElement as HTMLElement;
    const splitPane = el.querySelector('ion-split-pane') as (HTMLElement & { when?: string }) | null;
    expect(splitPane?.when).toBe('(min-width: 1200px)');
    const imenu = fixture.debugElement.query(By.directive(DcfIMenuComponent)).componentInstance as DcfIMenuComponent;
    expect(imenu.glassEffect()).toBe(true);
    const header = fixture.debugElement.query(By.directive(DcfHeaderComponent)).componentInstance as DcfHeaderComponent;
    expect(header.showSearch()).toBe(true);
    expect(header.showThemeButton()).toBe(true);
    expect(header.showLangButton()).toBe('icon');
    expect(header.searchBreakpoint()).toBe('xl');

    const logo = fixture.debugElement.query(By.directive(DcfLogoComponent)).componentInstance as DcfLogoComponent;
    expect(logo.logoWidth()).toBeUndefined();
    expect(logo.logoHeight()).toBeUndefined();
    expect(logo.iconSize()).toBeUndefined();
    expect(logo.alt()).toBeUndefined();
    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('.dcf-logo-icon')
        ?.classList.contains('size-[calc(var(--dcf-control-height)*2/3)]')
    ).toBe(true);
    expect(
      (fixture.nativeElement as HTMLElement)
        .querySelector('.dcf-logo-full img')
        ?.classList.contains('w-[calc(var(--dcf-control-height)*7/3)]')
    ).toBe(true);
    expect((fixture.nativeElement as HTMLElement).querySelector('.dcf-logo-full img')?.getAttribute('alt')).toBe(
      'Logo'
    );
  });

  it('uses the environment logo when the ShellModel passes no paths', async () => {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: DECAF_ENVIRONMENT,
          useValue: { logo: { icon: 'env-icon.svg', src: 'env-light.svg', srcDark: 'env-dark.svg' } },
        },
      ],
    });
    const fixture = await renderShell();
    const el = fixture.nativeElement as HTMLElement;

    expect(el.querySelector('.dcf-logo-icon')?.getAttribute('src')).toBe('env-icon.svg');
    expect(Array.from(el.querySelectorAll('.dcf-logo-full img')).map((image) => image.getAttribute('src'))).toEqual([
      'env-light.svg',
      'env-dark.svg',
    ]);
  });

  // `accumulate` writes into a process-wide singleton: remove `logo` so no case sees another one.
  describe('with the real accumulated environment', () => {
    const forgetLogo = () => delete (LoggedEnvironment as unknown as { logo?: unknown }).logo;
    const builtIn = ['decaf-logo-icon', 'decaf-logo', 'decaf-logo-white'].map((name) => `assets/images/${name}.svg`);

    afterEach(() => {
      forgetLogo();
      delete (window as unknown as { ENV?: unknown }).ENV;
    });

    it.each([
      ['without a logo', undefined, builtIn],
      ['with only the light logo', { src: 'env-light.svg' }, [builtIn[0], 'env-light.svg', 'env-light.svg']],
      [
        'with the full logo',
        { icon: 'env-icon.svg', src: 'env-light.svg', srcDark: 'env-dark.svg' },
        ['env-icon.svg', 'env-light.svg', 'env-dark.svg'],
      ],
    ])('renders the right images %s', async (_case, logo, expected) => {
      forgetLogo();
      const environment = LoggedEnvironment.accumulate((logo ? { logo } : {}) as DecafEnvConfig);
      TestBed.configureTestingModule({
        providers: [provideDecafEnvironment(environment as unknown as DecafEnvConfig)],
      });
      const el = (await renderShell()).nativeElement as HTMLElement;

      const images = el.querySelectorAll('.dcf-logo-icon, .dcf-logo-full img');
      expect(Array.from(images).map((image) => image.getAttribute('src'))).toEqual(expected);
    });
  });

  it('passes optional logo sizing and alternative text from ShellLogo to the rendered images', async () => {
    const fixture = TestBed.createComponent(DcfShellComponent);
    fixtures.push(fixture);
    fixture.componentInstance.model.set(
      new ShellModel({
        logo: new ShellLogo({ logoWidth: 150, logoHeight: 69, iconSize: '2.5rem', alt: 'Acme brand' }),
      })
    );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const icon = el.querySelector('.dcf-logo-icon') as HTMLImageElement;
    const fullLogos = Array.from(el.querySelectorAll('.dcf-logo-full img')) as HTMLImageElement[];
    expect(icon.style.width).toBe('2.5rem');
    expect(icon.style.height).toBe('2.5rem');
    expect(icon.alt).toBe('Acme brand');
    expect(fullLogos).toHaveLength(2);
    for (const image of fullLogos) {
      expect(image.style.width).toBe('150px');
      expect(image.style.height).toBe('69px');
      expect(image.alt).toBe('Acme brand');
    }
  });

  it('C3: changing the model re-renders the hosted inputs', async () => {
    const fixture = await renderShell();
    fixture.componentInstance.model.set(
      new ShellModel({
        menu: new ShellMenu({ when: '(min-width: 900px)', glassEffect: false }),
        header: new ShellHeader({ showSearch: false, showLangButton: 'full' }),
      })
    );
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const splitPane = el.querySelector('ion-split-pane') as (HTMLElement & { when?: string }) | null;
    expect(splitPane?.when).toBe('(min-width: 900px)');
    const imenu = fixture.debugElement.query(By.directive(DcfIMenuComponent)).componentInstance as DcfIMenuComponent;
    expect(imenu.glassEffect()).toBe(false);
    const header = fixture.debugElement.query(By.directive(DcfHeaderComponent)).componentInstance as DcfHeaderComponent;
    expect(header.showSearch()).toBe(false);
    expect(header.showLangButton()).toBe('full');
  });

  it('forwards ShellMenu.collapseButtonPosition to the imenu and defaults to inline', async () => {
    const fixture = await renderShell();
    const imenu = (): DcfIMenuComponent =>
      fixture.debugElement.query(By.directive(DcfIMenuComponent)).componentInstance as DcfIMenuComponent;
    expect(imenu().collapseButtonPosition()).toBe('inline');

    fixture.componentInstance.model.set(new ShellModel({ menu: new ShellMenu({ collapseButtonPosition: 'below' }) }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(imenu().collapseButtonPosition()).toBe('below');
  });

  it('forwards ShellMenu.hoverable to the imenu and defaults to true', async () => {
    const fixture = await renderShell();
    const imenu = (): DcfIMenuComponent =>
      fixture.debugElement.query(By.directive(DcfIMenuComponent)).componentInstance as DcfIMenuComponent;
    expect(imenu().hoverable()).toBe(true);

    fixture.componentInstance.model.set(new ShellModel({ menu: new ShellMenu({ hoverable: false }) }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(imenu().hoverable()).toBe(false);
  });

  it('forwards ShellMenu.borders to the imenu and defaults to all', async () => {
    const fixture = await renderShell();
    const imenu = (): DcfIMenuComponent =>
      fixture.debugElement.query(By.directive(DcfIMenuComponent)).componentInstance as DcfIMenuComponent;
    expect(imenu().borders()).toBe('all');

    fixture.componentInstance.model.set(new ShellModel({ menu: new ShellMenu({ borders: 'none' }) }));
    fixture.detectChanges();
    await fixture.whenStable();
    expect(imenu().borders()).toBe('none');
  });

  it('marks the header as mobile only when ShellHeader.mobileOnly is set', async () => {
    const fixture = await renderShell();
    const header = (): HTMLElement => fixture.nativeElement.querySelector('ngx-decaf-header');
    expect(header().classList).not.toContain('dcf-shell-header-mobile-only');

    fixture.componentInstance.model.set(new ShellModel({ header: new ShellHeader({ mobileOnly: true }) }));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(header().classList).toContain('dcf-shell-header-mobile-only');
  });

  it('passes DECAF_MENU_CONFIG handlers to the imenu inputs', async () => {
    const filter: MenuFilterHandler = () => true;
    const build: MenuBuildHandler = () => [];
    const refresh: MenuRefreshHandler = () => undefined;
    TestBed.overrideProvider(DECAF_MENU_CONFIG, { useValue: { handlers: { filter, build, refresh } } });

    const fixture = await renderShell();
    const imenu = fixture.debugElement.query(By.directive(DcfIMenuComponent)).componentInstance as DcfIMenuComponent;

    expect(imenu.filterHandler()).toBe(filter);
    expect(imenu.buildHandler()).toBe(build);
    expect(imenu.refreshHandler()).toBe(refresh);
  });

  it('ShellModel.menu.filterHandler overrides the config filter', async () => {
    const configFilter: MenuFilterHandler = () => false;
    const modelFilter: MenuFilterHandler = () => true;
    const build: MenuBuildHandler = () => [];
    const refresh: MenuRefreshHandler = () => undefined;
    TestBed.overrideProvider(DECAF_MENU_CONFIG, {
      useValue: { handlers: { filter: configFilter, build, refresh } },
    });

    const fixture = TestBed.createComponent(DcfShellComponent);
    fixtures.push(fixture);
    fixture.componentInstance.model.set(new ShellModel({ menu: new ShellMenu({ filterHandler: modelFilter }) }));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const imenu = fixture.debugElement.query(By.directive(DcfIMenuComponent)).componentInstance as DcfIMenuComponent;

    expect(imenu.filterHandler()).toBe(modelFilter);
    expect(imenu.buildHandler()).toBe(build);
    expect(imenu.refreshHandler()).toBe(refresh);
  });

  it('C4: NgxMenuService.visible() false removes the imenu but keeps the header, and the content takes the full width', async () => {
    const menuService = TestBed.inject(NgxMenuService);
    const fixture = await renderShell();
    expect(fixture.nativeElement.querySelector('ngx-decaf-imenu')).toBeTruthy();

    menuService.visible.set(false);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('ngx-decaf-imenu')).toBeNull();
    expect(el.querySelector('ngx-decaf-header')).toBeTruthy();
    const content = el.querySelector('.dcf-shell') as HTMLElement | null;
    expect(content?.classList.contains(shellTheme.shellFull)).toBe(true);

    menuService.visible.set(true);
    fixture.detectChanges();
    expect(el.querySelector('ngx-decaf-imenu')).toBeTruthy();
    expect(el.querySelector('ngx-decaf-header')).toBeTruthy();
    expect((el.querySelector('.dcf-shell') as HTMLElement).classList.contains(shellTheme.shellFull)).toBe(false);
  });

  it('hides the header when headerVisible() is false while keeping the visible menu', async () => {
    const menuService = TestBed.inject(NgxMenuService);
    const fixture = await renderShell();
    menuService.headerVisible.set(false);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('ngx-decaf-imenu')).toBeTruthy();
    expect(el.querySelector('ngx-decaf-header')).toBeNull();
  });

  it('binds the header back and menu buttons to the active route operation and id', async () => {
    const menuService = TestBed.inject(NgxMenuService);
    const fixture = await renderShell();
    const header = (): DcfHeaderComponent =>
      fixture.debugElement.query(By.directive(DcfHeaderComponent)).componentInstance as DcfHeaderComponent;

    expect(header().showBackButton()).toBe(false);
    expect(header().showMenuButton()).toBe(true);

    menuService.operation.set(OperationKeys.READ);
    menuService.modelId.set('7');
    fixture.detectChanges();
    expect(header().showBackButton()).toBe(true);
    expect(header().showMenuButton()).toBe(false);

    menuService.operation.set(OperationKeys.CREATE);
    fixture.detectChanges();
    expect(header().showBackButton()).toBe(true);
    expect(header().showMenuButton()).toBe(false);

    menuService.operation.set(OperationKeys.UPDATE);
    fixture.detectChanges();
    expect(header().showBackButton()).toBe(true);
    expect(header().showMenuButton()).toBe(false);

    menuService.operation.set(OperationKeys.DELETE);
    fixture.detectChanges();
    expect(header().showBackButton()).toBe(true);
    expect(header().showMenuButton()).toBe(false);

    menuService.operation.set(OperationKeys.READ);
    menuService.modelId.set('');
    fixture.detectChanges();
    expect(header().showBackButton()).toBe(true);
    expect(header().showMenuButton()).toBe(true);

    menuService.operation.set('');
    fixture.detectChanges();
    expect(header().showBackButton()).toBe(false);
    expect(header().showMenuButton()).toBe(true);
  });

  it('C5: bridges NgxMenuService collapsed/fixed state onto the split pane', async () => {
    const menuService = TestBed.inject(NgxMenuService);
    const fixture = await renderShell();
    menuService.collapsed.set(true);
    menuService.fixed.set(true);
    fixture.detectChanges();
    const splitPane = fixture.nativeElement.querySelector('ion-split-pane') as HTMLElement;
    expect(splitPane.classList.contains('dcf-collapsed')).toBe(true);
    expect(splitPane.classList.contains('dcf-fixed')).toBe(true);
  });

  it('C6: carries the theme class contract on the shell slots', async () => {
    const fixture = await renderShell();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector(`ion-split-pane .${shellTheme.shell}`)).toBeTruthy();
    expect(el.querySelector(`.${shellTheme.header}`)).toBeTruthy();
    expect(el.querySelector(`.${shellTheme.content}`)).toBeTruthy();
  });

  it('C7: falls back to the ShellModel defaults when a modelId cannot be read from a repository', async () => {
    const fixture = TestBed.createComponent(DcfShellComponent);
    fixtures.push(fixture);
    fixture.componentInstance.modelId.set('main');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('ngx-decaf-imenu')).toBeTruthy();
    const splitPane = el.querySelector('ion-split-pane') as (HTMLElement & { when?: string }) | null;
    expect(splitPane?.when).toBe('(min-width: 1200px)');
  });

  it('inset mode is off by default and leaves the rendered classes exactly as before', async () => {
    expect(new ShellModel().inset).toBe(false);
    const fixture = await renderShell();
    const el = fixture.nativeElement as HTMLElement;
    const splitPane = el.querySelector('ion-split-pane') as HTMLElement;
    const shell = el.querySelector('.dcf-shell') as HTMLElement;
    expect(splitPane.classList.contains('dcf-shell-inset')).toBe(false);
    expect(shell.className).toBe(shellTheme.shell);
    expect(Array.from(shell.children).map((child) => child.tagName.toLowerCase())).toEqual(['ngx-decaf-header', 'div']);
  });

  it('inset mode marks the split pane and keeps the content column DOM', async () => {
    const fixture = await renderShell();
    fixture.componentInstance.model.set(new ShellModel({ inset: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const splitPane = el.querySelector('ion-split-pane') as HTMLElement;
    const shell = el.querySelector('.dcf-shell') as HTMLElement;
    expect(splitPane.classList.contains('dcf-shell-inset')).toBe(true);
    expect(shell.className).toBe(shellTheme.shell);
    expect(shell.querySelector('ngx-decaf-header')).toBeTruthy();
    expect(shell.querySelector('.dcf-shell-content ion-router-outlet')).toBeTruthy();
  });

  it('inset mode survives every menu state and keeps the hidden-menu class', async () => {
    const menuService = TestBed.inject(NgxMenuService);
    const fixture = await renderShell();
    fixture.componentInstance.model.set(new ShellModel({ inset: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const splitPane = el.querySelector('ion-split-pane') as HTMLElement;
    const shell = (): HTMLElement => el.querySelector('.dcf-shell') as HTMLElement;

    menuService.collapsed.set(true);
    fixture.detectChanges();
    expect(splitPane.classList.contains('dcf-shell-inset')).toBe(true);
    expect(splitPane.classList.contains('dcf-collapsed')).toBe(true);

    menuService.collapsed.set(false);
    menuService.fixed.set(true);
    fixture.detectChanges();
    expect(splitPane.classList.contains('dcf-shell-inset')).toBe(true);
    expect(splitPane.classList.contains('dcf-fixed')).toBe(true);

    menuService.visible.set(false);
    fixture.detectChanges();
    expect(splitPane.classList.contains('dcf-shell-inset')).toBe(true);
    expect(shell().className.split(/\s+/).filter(Boolean).sort()).toEqual(
      [shellTheme.shell, shellTheme.shellFull].sort()
    );
  });

  it('inset mode serializes and rebuilds the ShellModel record keeping the option', () => {
    const on = new ShellModel({ inset: true });
    const rebuiltOn = new ShellModel(JSON.parse(JSON.stringify(on)));
    expect(rebuiltOn.inset).toBe(true);
    const off = new ShellModel();
    const rebuiltOff = new ShellModel(JSON.parse(JSON.stringify(off)));
    expect(rebuiltOff.inset).toBe(false);
  });

  it('inset mode stays off for a record saved before the option existed', () => {
    const { inset, ...oldRecord } = JSON.parse(JSON.stringify(new ShellModel())) as Record<string, unknown>;
    expect(inset).toBe(false);
    expect(new ShellModel(oldRecord).inset).toBe(false);
  });

  it('inset frame keeps menu text at 4.5:1 in both palettes', () => {
    const luminance = (hex: string): number => {
      const value = hex.replace('#', '');
      const channels = [0, 2, 4].map((offset) => {
        const raw = parseInt(value.slice(offset, offset + 2), 16) / 255;
        return raw <= 0.03928 ? raw / 12.92 : Math.pow((raw + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
    };
    const contrast = (foreground: string, background: string): number => {
      const a = luminance(foreground);
      const b = luminance(background);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    };
    const mix = (foreground: string, background: string, weight: number): string => {
      const channel = (offset: number): number =>
        Math.round(
          parseInt(foreground.slice(offset, offset + 2), 16) * weight +
            parseInt(background.slice(offset, offset + 2), 16) * (1 - weight)
        );
      return [0, 2, 4].map((offset) => channel(offset).toString(16).padStart(2, '0')).join('');
    };
    // Frame colours: light one step below white (gray-50), dark one step below the panel (gray-950).
    const lightFrame = 'f9fafb';
    const darkFrame = '030712';
    const lightText = '101828';
    const darkText = 'ffffff';
    expect(contrast(lightText, lightFrame)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(mix(lightText, lightFrame, 0.72), lightFrame)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(darkText, darkFrame)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(mix(darkText, darkFrame, 0.72), darkFrame)).toBeGreaterThanOrEqual(4.5);
  });

  it('DcfShellComponent theme input overrides every theme slot', async () => {
    const fixture = await renderShell();
    expectThemeOverrideRendered(fixture);
  });
});

@Component({
  standalone: true,
  template: '',
})
class MenuFooterStubComponent {}

@Component({
  standalone: true,
  imports: [DcfShellComponent, IonRouterOutlet],
  template: `
    <ngx-decaf-shell>
      @if (showMenuMain()) {
        <div menuMain class="app-menu"><button type="button">Panel</button></div>
      }
    </ngx-decaf-shell>
  `,
})
class MenuMainHostComponent {
  readonly showMenuMain = signal(true);
}

@Component({
  standalone: true,
  imports: [DcfShellComponent, IonRouterOutlet],
  template: `
    <ngx-decaf-shell>
      <div main class="app-main"><ion-router-outlet /></div>
    </ngx-decaf-shell>
  `,
})
class MainHostComponent {}

@Component({
  standalone: true,
  imports: [DcfShellComponent, IonRouterOutlet],
  template: `
    <ngx-decaf-shell>
      <div menuTop class="app-menu-top">Top bar</div>
    </ngx-decaf-shell>
  `,
})
class MenuTopHostComponent {}

describe('DcfShellComponent content places', () => {
  const fixtures: Array<{ destroy: () => void; nativeElement: HTMLElement }> = [];

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        provideZonelessChangeDetection(),
        provideIonicAngular(),
        provideRouter([{ path: 'home', component: DummyComponent, menu: { label: 'Home' } } as IDcfRouteOptions]),
      ],
    }).compileComponents();
  });

  // Tearing down `ion-menu` schedules `unblock()` → `enableScroll()` as a microtask; flush it before the
  // environment ends so it never runs after jsdom's `document` is gone.
  afterEach(async () => {
    for (const fixture of fixtures.splice(0)) {
      fixture.destroy();
      fixture.nativeElement.remove();
    }
    expect(document.querySelectorAll('ion-menu')).toHaveLength(0);
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    vi.restoreAllMocks();
  });

  async function render<T>(host: new () => T) {
    const fixture = TestBed.createComponent(host);
    fixtures.push(fixture);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('draws the item list and a single outlet when nothing is given', async () => {
    const fixture = await render(DcfShellComponent);
    const el = fixture.nativeElement as HTMLElement;
    await vi.waitFor(() => expect(el.querySelector('ngx-decaf-imenu nav .dcf-menu-main-items')).toBeTruthy());
    expect(el.querySelectorAll('ion-router-outlet')).toHaveLength(1);
  });

  it.each([
    ['without', false],
    ['with', true],
  ])('forwards menuMain to the imenu %s a configured footer', async (_case, footer) => {
    if (footer) TestBed.overrideProvider(DECAF_MENU_CONFIG, { useValue: { footer: MenuFooterStubComponent } });
    const fixture = await render(MenuMainHostComponent);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('ngx-decaf-imenu nav .app-menu')).toBeTruthy();
    expect(el.querySelector('.dcf-menu-main-items')).toBeNull();
    expect(el.querySelector('ngx-decaf-imenu [menuHeader]')).toBeTruthy();
    expect(!!el.querySelector('ngx-decaf-imenu .dcf-menu-footer')).toBe(footer);
  });

  it('forwards menuTop to the hosted menu, keeps the item list, and never lands in the main content', async () => {
    const fixture = await render(MenuTopHostComponent);
    const el = fixture.nativeElement as HTMLElement;
    await vi.waitFor(() => expect(el.querySelector('ngx-decaf-imenu nav [data-menu-top] .app-menu-top')).toBeTruthy());
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(el.querySelector('ngx-decaf-imenu nav .dcf-menu-main-items')).toBeTruthy();
    });
    expect(el.querySelector('.dcf-shell-content .app-menu-top')).toBeNull();
    expect(el.querySelector('.app-menu-top')).toBe(
      el.querySelector('ngx-decaf-imenu nav [data-menu-top] .app-menu-top')
    );
  });

  it('follows a conditional menuMain and keeps it across a hidden menu', async () => {
    const fixture = await render(MenuMainHostComponent);
    const el = fixture.nativeElement as HTMLElement;
    const menuService = TestBed.inject(NgxMenuService);

    menuService.visible.set(false);
    await fixture.whenStable();
    menuService.visible.set(true);
    await fixture.whenStable();
    await vi.waitFor(() => expect(el.querySelector('ngx-decaf-imenu nav .app-menu')).toBeTruthy());
    expect(el.querySelector('.dcf-menu-main-items')).toBeNull();

    fixture.componentInstance.showMenuMain.set(false);
    await fixture.whenStable();
    await vi.waitFor(() => expect(el.querySelector('.dcf-menu-main-items')).toBeTruthy());

    fixture.componentInstance.showMenuMain.set(true);
    await fixture.whenStable();
    await vi.waitFor(() => expect(el.querySelector('.dcf-menu-main-items')).toBeNull());
  });

  it('replaces the outlet with main, keeping the header and only the given outlet', async () => {
    const fixture = await render(MainHostComponent);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.dcf-shell-content > .app-main ion-router-outlet')).toBeTruthy();
    expect(el.querySelectorAll('ion-router-outlet')).toHaveLength(1);
    expect(el.querySelector('ngx-decaf-header')).toBeTruthy();
  });
});

describe('DcfShellComponent inset mode stylesheet contract', () => {
  const read = (path: string): string => readFileSync(join(process.cwd(), path), 'utf-8');

  it('defines the inset tokens in rem with the palette frame colour in both palettes', () => {
    const variables = read('src/assets/theme/variables.scss');
    expect(variables).toContain('--dcf-shell-inset-gap: 0.5rem');
    expect(variables).toContain('--dcf-shell-inset-radius: 0.5rem');
    expect(variables).toMatch(/:root\s*\{[\s\S]*?--dcf-shell-inset-frame-color: var\(--dcf-color-gray-0\)/);
    expect(variables).toMatch(/\.dcf-palette-dark,[\s\S]*?--dcf-shell-inset-frame-color: var\(--dcf-color-gray-10\)/);
  });

  it('paints the frame and panel and keeps the rail, pinned and hidden margins inset by the gap', () => {
    const scss = read('src/lib/components/structure/shell/shell.component.scss');
    expect(scss).toContain('ion-split-pane.dcf-shell-inset.split-pane-visible');
    expect(scss).toMatch(/ion-split-pane\.dcf-shell-inset\.split-pane-visible\s*\{[^}]*--dcf-menu-default-background/);
    expect(scss).toMatch(
      /ion-split-pane\.dcf-shell-inset\.split-pane-visible \.dcf-shell\s*\{[^}]*margin-left: calc\(var\(--dcf-sidebar-width\) \+ var\(--dcf-shell-inset-gap\)\)/
    );
    expect(scss).toMatch(
      /ion-split-pane\.dcf-shell-inset\.split-pane-visible\.dcf-fixed \.dcf-shell,[\s\S]*?\{[^}]*margin-left: var\(--dcf-shell-inset-gap\)/
    );
    expect(scss).toMatch(
      /ion-split-pane\.dcf-shell-inset\.split-pane-visible:has\(ngx-decaf-imenu > ion-menu\.dcf-imenu-no-hover\) \.dcf-shell,[\s\S]*?\{[^}]*margin-left: var\(--dcf-shell-inset-gap\)/
    );
    expect(scss).toMatch(
      /ion-split-pane\.dcf-shell-inset\.split-pane-visible \.dcf-shell-full\s*\{[^}]*margin-left: var\(--dcf-shell-inset-gap\)/
    );
    expect(scss).toMatch(
      /@media \(forced-colors: active\)\s*\{[^}]*ion-split-pane\.dcf-shell-inset\.split-pane-visible \.dcf-shell\s*\{[^}]*outline: 1px solid CanvasText/
    );
  });

  it('keeps the frame colour out of the panel, so a menu placed in the page has the page colour', () => {
    const scss = read('src/lib/components/structure/shell/shell.component.scss');
    expect(scss).toMatch(
      /ion-split-pane\.dcf-shell-inset\.split-pane-visible \.dcf-shell\s*\{[^}]*--dcf-menu-default-background: var\(--dcf-background-color\);/
    );
  });

  it('lets the menu follow the frame colour while a consumer menu background still wins, without the vertical line', () => {
    const theme = read('src/tailwind.theme.css');
    expect(theme).toMatch(
      /--color-menu:\s*var\(\s*--dcf-menu-background,\s*var\(--dcf-menu-default-background,\s*var\(--dcf-background-color, white\)\)\s*\)/
    );
    const imenu = read('src/lib/components/imenu/imenu.component.scss');
    expect(imenu).toMatch(
      /--background:\s*var\(\s*--dcf-menu-background,\s*var\(--dcf-menu-default-background,\s*var\(--dcf-background-color\)\)\s*\)/
    );
    expect(imenu).toMatch(
      /:host-context\(ion-split-pane\.dcf-shell-inset\.split-pane-visible\) \.dcf-menu-panel\s*\{[^}]*border-right-color: transparent/
    );
    expect(imenu).toMatch(
      /@media \(forced-colors: active\)[\s\S]*?:host-context\(ion-split-pane\.dcf-shell-inset\.split-pane-visible\) \.dcf-menu-panel\s*\{[^}]*border-right-color: Canvas/
    );
  });
});
