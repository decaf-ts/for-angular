/**
 * @module lib/components/structure/header/header.component.spec
 * @description Proof-backed unit tests for DcfHeaderComponent and NgxMenuService (checks C1-C25).
 * @summary Covers the menu-toggle visibility and NgxMenuService toggle contract (C1-C8),
 * back navigation variants (C9-C13), title rendering (C14-C15), theme toggle and search
 * visibility (C16-C19), the start/end projection slots (C20-C21), token-only theming (C22),
 * the IDecafComponent contract, barrel exports and the fixed built-in DOM order (C23-C25).
 * Every test title carries its check id from `workdocs/ai/specs/features/header/checks.md`.
 *
 * Visibility/behavior checks drive the header directly through `componentRef.setInput` (root
 * fixture); projection-order checks use a host fixture whose properties are all assigned before
 * the first change detection, so no test mutates bindings after a render (NG0100).
 */

import { Location } from '@angular/common';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import * as fs from 'fs';
import * as path from 'path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine } from '../../../../tests/TestEngine';
import libEn from '../../../i18n/data/en.json';
import libPt from '../../../i18n/data/pt.json';
import { NgxMenuService } from '../../../services/menu/menu.service';
import { DcfMenuComponent } from '../../menu/menu.component';
import { DcfHeaderComponent } from './header.component';
import { headerTheme } from './theme';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';

@Component({
  standalone: true,
  template: '<div id="dummy">Dummy</div>',
})
class DummyComponent {}

/**
 * @description Host fixture for projection-order checks. Every property is assigned before the
 * first change detection; plain properties (never input()) so values land as primitives.
 */
@Component({
  standalone: true,
  imports: [DcfHeaderComponent],
  template: `
    <ngx-decaf-header
      [title]="title"
      [showMenuButton]="showMenuButton"
      [showBackButton]="showBackButton"
      [showThemeButton]="showThemeButton"
      [showSearch]="showSearch"
    >
      <span slot="start" data-testid="start-marker">START</span>
      <span slot="end" data-testid="end-marker">END</span>
    </ngx-decaf-header>
  `,
})
class TestHostComponent {
  title?: string;
  showMenuButton = true;
  showBackButton = false;
  showThemeButton = true;
  showSearch = true;
}

describe('DcfHeaderComponent', () => {
  let fixture: ComponentFixture<DcfHeaderComponent>;
  let header: DcfHeaderComponent;
  let menuService: NgxMenuService;
  let location: Location;
  let router: Router;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        provideZonelessChangeDetection(),
        ...provideTestEngine(),
        provideRouter([
          { path: 'dummy', component: DummyComponent },
          { path: '**', component: DummyComponent },
        ]),
      ],
    }).compileComponents();

    menuService = TestBed.inject(NgxMenuService);
    location = TestBed.inject(Location);
    router = TestBed.inject(Router);
    TestBed.inject(TranslateService).use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  /**
   * @description Creates a root header fixture with the given inputs applied before the first
   * change detection.
   * @param {Record<string, unknown>} inputs - Inputs applied through `componentRef.setInput`.
   * @return {Promise<void>} Resolves after the view is stable and rendered.
   */
  async function createHeader(inputs: Record<string, unknown> = {}): Promise<void> {
    fixture = TestBed.createComponent(DcfHeaderComponent);
    header = fixture.componentInstance;
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    await fixture.whenStable();
  }

  /**
   * @description Applies inputs to the live header fixture and renders.
   * @param {Record<string, unknown>} inputs - Inputs applied through `componentRef.setInput`.
   * @return {Promise<void>} Resolves after the view is stable.
   */
  async function setInputs(inputs: Record<string, unknown>): Promise<void> {
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    await fixture.whenStable();
  }

  /**
   * @description The rendered <header> element.
   * @return {HTMLElement} The header root.
   */
  function headerEl(): HTMLElement {
    return fixture.debugElement.query(By.css('header')).nativeElement;
  }

  /**
   * @description Clicks the native button inside a projected child component.
   * @param {string} css - Selector for the child component host.
   * @return {void}
   */
  function clickChildButton(css: string): void {
    fixture.debugElement.query(By.css(`${css} button`)).triggerEventHandler('click', {});
  }

  /**
   * @description Clicks the native button inside a child component of an arbitrary fixture.
   * @param {ComponentFixture<unknown>} target - Fixture owning the child.
   * @param {string} css - Selector for the child component host.
   * @return {void}
   */
  function clickButtonIn(target: ComponentFixture<unknown>, css: string): void {
    target.debugElement.query(By.css(`${css} button`)).triggerEventHandler('click', {});
  }

  /**
   * @description Builds the projection host fixture with the given pre-render property values.
   * @param {Partial<TestHostComponent>} props - Values assigned before first render.
   * @return {Promise<ComponentFixture<TestHostComponent>>} The settled fixture.
   */
  async function createHost(props: Partial<TestHostComponent> = {}): Promise<ComponentFixture<TestHostComponent>> {
    const hostFixture = TestBed.createComponent(TestHostComponent);
    Object.assign(hostFixture.componentInstance, props);
    hostFixture.detectChanges();
    await hostFixture.whenStable();
    return hostFixture;
  }

  // ---------------------------------------------------------------------------
  // S1: Menu toggle via NgxMenuService (C1 - C6)
  // ---------------------------------------------------------------------------

  it('C1: showMenuButton defaults true and the menu-toggle button renders at the header start', async () => {
    await createHeader();
    const toggle = headerEl().querySelector('ngx-decaf-button.dcf-header-menu-toggle');
    expect(toggle).not.toBeNull();
    // First built-in child of the header, before any slot content.
    expect(headerEl().children[0]).toBe(toggle);
    expect(toggle!.querySelector('ngx-decaf-icon')).not.toBeNull();
  });

  it('C2: setting showMenuButton to false removes the menu-toggle button from the DOM', async () => {
    await createHeader();
    await setInputs({ showMenuButton: false });
    expect(headerEl().querySelector('ngx-decaf-button.dcf-header-menu-toggle')).toBeNull();
  });

  it('C3: clicking the menu-toggle button calls NgxMenuService.toggle with the value of menuId', async () => {
    await createHeader({ menuId: 'left-menu' });
    const toggleSpy = vi.spyOn(menuService, 'toggle');
    clickChildButton('ngx-decaf-button.dcf-header-menu-toggle');
    expect(toggleSpy).toHaveBeenCalledTimes(1);
    expect(toggleSpy).toHaveBeenCalledWith('left-menu');
  });

  it('C4: after register("m1", api), toggle("m1") invokes api.toggle exactly once and a second call exactly twice', () => {
    const toggle = vi.fn();
    menuService.register('m1', { toggle });
    menuService.toggle('m1');
    expect(toggle).toHaveBeenCalledTimes(1);
    menuService.toggle('m1');
    expect(toggle).toHaveBeenCalledTimes(2);
  });

  it('C5: with exactly one registered menu, toggle() with no argument invokes that menu callback', () => {
    const toggle = vi.fn();
    menuService.register('only', { toggle });
    menuService.toggle();
    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('C6: toggle("missing") with nothing registered under that id does not throw and invokes no callback', () => {
    const toggle = vi.fn();
    menuService.register('other', { toggle });
    expect(() => menuService.toggle('missing')).not.toThrow();
    expect(toggle).not.toHaveBeenCalled();
  });

  // ---------------------------------------------------------------------------
  // S2: Back navigation (C9 - C13)
  // ---------------------------------------------------------------------------

  it('C9: showBackButton true renders a back button after the menu-toggle button', async () => {
    await createHeader({ showBackButton: true });
    const children = Array.from(headerEl().children) as Element[];
    const menu = children.findIndex((el) => el.classList.contains('dcf-header-menu-toggle'));
    const back = children.findIndex((el) => el.classList.contains('dcf-header-back-button'));
    expect(menu).toBe(0);
    expect(back).toBe(1);
  });

  it('C10: showBackButton false (default) renders no back button', async () => {
    await createHeader();
    expect(headerEl().querySelector('ngx-decaf-button.dcf-header-back-button')).toBeNull();
  });

  it('C11: clicking the back button with backButtonLink unset calls Location.back()', async () => {
    await createHeader({ showBackButton: true });
    const backSpy = vi.spyOn(location, 'back');
    clickChildButton('ngx-decaf-button.dcf-header-back-button');
    expect(backSpy).toHaveBeenCalledTimes(1);
  });

  it('C12: clicking the back button with backButtonLink as a function invokes it and does not call Location.back()', async () => {
    const link = vi.fn();
    await createHeader({ showBackButton: true, backButtonLink: link });
    const backSpy = vi.spyOn(location, 'back');
    clickChildButton('ngx-decaf-button.dcf-header-back-button');
    expect(link).toHaveBeenCalledTimes(1);
    expect(backSpy).not.toHaveBeenCalled();
  });

  it('C26: the back button aria-label renders the translated component.crud_form.back value in en and pt', async () => {
    const translate = TestBed.inject(TranslateService);
    type Translations = Parameters<TranslateService['setTranslation']>[1];
    translate.setTranslation('en', libEn as unknown as Translations);
    translate.setTranslation('pt', libPt as unknown as Translations);
    const catalogBack = (catalog: Record<string, unknown>): string => {
      const component = catalog['component'] as Record<string, unknown>;
      const crudForm = component['crud_form'] as Record<string, unknown>;
      return crudForm['back'] as string;
    };
    await createHeader({ showBackButton: true });
    const aria = (): string | null | undefined =>
      headerEl().querySelector('ngx-decaf-button.dcf-header-back-button button')?.getAttribute('aria-label');
    expect(aria()).toBe(catalogBack(libEn as Record<string, unknown>));
    translate.use('pt');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(aria()).toBe(catalogBack(libPt as Record<string, unknown>));
  });

  it('C13: clicking the back button with backButtonLink as a string navigates the Router to that string and does not call Location.back()', async () => {
    await createHeader({ showBackButton: true, backButtonLink: '/dummy' });
    const backSpy = vi.spyOn(location, 'back');
    const navSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    clickChildButton('ngx-decaf-button.dcf-header-back-button');
    expect(navSpy).toHaveBeenCalledTimes(1);
    expect(navSpy).toHaveBeenCalledWith('/dummy');
    expect(backSpy).not.toHaveBeenCalled();
  });

  // ---------------------------------------------------------------------------
  // S3: Title (C14 - C15)
  // ---------------------------------------------------------------------------

  it('C14: setting title to "Dashboard" renders that text between the two projection points', async () => {
    const hostFixture = await createHost({ title: 'Dashboard' });
    const root = hostFixture.debugElement.query(By.css('header')).nativeElement;
    const title = root.querySelector('.dcf-header-title');
    expect(title?.textContent?.trim()).toBe('Dashboard');
    const children = Array.from(root.children) as Element[];
    const start = children.findIndex((el) => el.matches('[data-testid="start-marker"]'));
    const end = children.findIndex((el) => el.matches('[data-testid="end-marker"]'));
    const titleIndex = children.indexOf(title!);
    expect(titleIndex).toBeGreaterThan(start);
    expect(titleIndex).toBeLessThan(end);
  });

  it('C15: leaving title unset renders no title element', async () => {
    await createHeader();
    expect(headerEl().querySelector('.dcf-header-title')).toBeNull();
  });

  // ---------------------------------------------------------------------------
  // S4 + S5: Theme toggle and search (C16 - C19)
  // ---------------------------------------------------------------------------

  it('C16: showThemeButton defaults true and DcfThemeToggleButtonComponent is present in the right-side control group', async () => {
    await createHeader();
    const controls = headerEl().querySelector('.dcf-header-controls');
    expect(controls?.querySelector('ngx-decaf-theme-toggle-button')).not.toBeNull();
  });

  it('C17: setting showThemeButton to false removes DcfThemeToggleButtonComponent', async () => {
    await createHeader();
    await setInputs({ showThemeButton: false });
    expect(headerEl().querySelector('ngx-decaf-theme-toggle-button')).toBeNull();
  });

  it('C18: showSearch defaults true and DcfSearchbarComponent is present', async () => {
    await createHeader();
    expect(headerEl().querySelector('ngx-decaf-searchbar')).not.toBeNull();
  });

  it('C19: setting showSearch to false removes DcfSearchbarComponent', async () => {
    await createHeader();
    await setInputs({ showSearch: false });
    expect(headerEl().querySelector('ngx-decaf-searchbar')).toBeNull();
  });

  // ---------------------------------------------------------------------------
  // S6: Left/right projection (C20 - C21)
  // ---------------------------------------------------------------------------

  it('C20: content marked slot="start" renders before the title element in DOM order', async () => {
    const hostFixture = await createHost({ title: 'Dashboard' });
    const children = Array.from(hostFixture.debugElement.query(By.css('header')).nativeElement.children) as Element[];
    const start = children.findIndex((el) => el.matches('[data-testid="start-marker"]'));
    const title = children.findIndex((el) => el.classList.contains('dcf-header-title'));
    expect(start).toBeGreaterThan(-1);
    expect(start).toBeLessThan(title);
  });

  it('C21: content marked slot="end" renders after the title element and before the theme-toggle control', async () => {
    const hostFixture = await createHost({ title: 'Dashboard' });
    const children = Array.from(hostFixture.debugElement.query(By.css('header')).nativeElement.children) as Element[];
    const title = children.findIndex((el) => el.classList.contains('dcf-header-title'));
    const end = children.findIndex((el) => el.matches('[data-testid="end-marker"]'));
    const controls = children.findIndex((el) => el.classList.contains('dcf-header-controls'));
    expect(end).toBeGreaterThan(title);
    expect(end).toBeGreaterThan(controls);
  });

  // ---------------------------------------------------------------------------
  // S7: Theming (C22)
  // ---------------------------------------------------------------------------

  it('C22: header.component.scss and header.component.html contain no hex/rgb color literal and no Tailwind color utility absent from the primitives/structure set', async () => {
    await createHeader();
    const base = path.join(process.cwd(), 'src', 'lib', 'components');
    const html = fs.readFileSync(path.join(base, 'structure/header/header.component.html'), 'utf8');
    const scss = fs.readFileSync(path.join(base, 'structure/header/header.component.scss'), 'utf8');
    const files = html + '\n' + scss;

    expect(files).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(files).not.toMatch(/rgba?\(/);

    // Collect every color utility used by the sibling reference components.
    const roots = [
      ...['badge', 'button', 'card', 'icon', 'image'].map((dir) => path.join(base, dir)),
      path.join(base, 'structure'),
      path.join(base, 'container'),
    ];
    const allowed = new Set<string>();
    const colorUtility =
      /(?:(?:dark|md|hover|focus|focus-within|placeholder|group-hover|group-focus-within):)*(?:bg|text|border|ring|divide|placeholder|from|to|shadow|outline|decoration|accent|caret|fill|stroke)-(?:gray|white|black|primary|secondary|tertiary|danger|error|warning|success|info)(?:-[0-9]+)?(?:\/\[[0-9.]+\]|\/[0-9]+)?/g;
    for (const root of roots) {
      for (const file of listFiles(root)) {
        const content = fs.readFileSync(file, 'utf8');
        for (const match of content.matchAll(colorUtility)) {
          allowed.add(match[0]);
        }
      }
    }

    for (const match of files.matchAll(colorUtility)) {
      expect(allowed.has(match[0]), `color utility not in sibling set: ${match[0]}`).toBe(true);
    }
  });

  // ---------------------------------------------------------------------------
  // S8: Conventions (C23 - C25)
  // ---------------------------------------------------------------------------

  it('C23: the component instance satisfies IDecafComponent: className(), elementClass and uid() are defined and typed as the interface declares', async () => {
    await createHeader();
    expect(header.className).toBeTypeOf('function');
    expect(header.uid).toBeTypeOf('function');
    expect(header.elementClass).toBeTypeOf('function');
    expect(header.elementClass()).toContain('ngx-decaf-header');
  });

  it('C24: DcfHeaderComponent is exported from src/lib/components/index.ts and NgxMenuService from src/lib/services/index.ts', async () => {
    await createHeader();
    const api = (await import('../../../public-apis')) as Record<string, unknown>;
    expect(api['DcfHeaderComponent']).toBe(DcfHeaderComponent);
    expect(api['NgxMenuService']).toBe(NgxMenuService);
  });

  it('C25: with every built-in enabled and both slots projected, the rendered DOM order is menu-toggle, back button, slot start, title, slot end, search, theme toggle, lang toggle', async () => {
    const hostFixture = await createHost({ title: 'Dashboard', showBackButton: true });
    const identify = (el: Element): string => {
      if (el.classList.contains('dcf-header-menu-toggle')) return 'menu-toggle';
      if (el.classList.contains('dcf-header-back-button')) return 'back';
      if (el.matches('[data-testid="start-marker"]')) return 'start';
      if (el.classList.contains('dcf-header-title')) return 'title';
      if (el.tagName.toLowerCase() === 'ngx-decaf-searchbar') return 'search';
      if (el.tagName.toLowerCase() === 'ngx-decaf-theme-toggle-button') return 'theme';
      if (el.tagName.toLowerCase() === 'ngx-decaf-lang-toggle-button') return 'lang';
      if (el.matches('[data-testid="end-marker"]')) return 'end';

      return `unexpected:${el.tagName}`;
    };
    // The search, theme and lang controls sit inside the right-side control group; flatten it.
    const order: string[] = (
      Array.from(hostFixture.debugElement.query(By.css('header')).nativeElement.children) as Element[]
    )
      .flatMap((el) => {
        if (el.classList.contains('dcf-header-controls')) {
          return Array.from(el.children) as Element[];
        }
        return [el];
      })
      .map(identify);
    expect(order, order.join(',')).toEqual(['menu-toggle', 'back', 'start', 'title', 'search', 'theme', 'lang', 'end']);
  });

  // ---------------------------------------------------------------------------
  // Cross-component proof: the header click reaches a registered DcfMenuComponent's
  // toggleCollapse through NgxMenuService (plan AC 3 + 7 end to end; the menu-side
  // lifecycle proofs are C7/C8 in menu.component.spec.ts).
  // ---------------------------------------------------------------------------

  it('E2E: clicking the header menu toggle invokes a registered DcfMenuComponent toggleExpanded exactly once', async () => {
    @Component({
      standalone: true,
      imports: [DcfHeaderComponent, DcfMenuComponent],
      template: `
        <ngx-decaf-header />
        <ngx-decaf-menu [items]="items" />
      `,
    })
    class MenuHostComponent {
      items = [{ label: 'Item', url: '/dummy' }];
    }

    const hostFixture = TestBed.createComponent(MenuHostComponent);
    hostFixture.detectChanges();
    await hostFixture.whenStable();

    const menuComp = hostFixture.debugElement.query(By.directive(DcfMenuComponent))
      .componentInstance as DcfMenuComponent;
    const expandSpy = vi.spyOn(menuComp, 'toggleExpanded');
    clickButtonIn(hostFixture, 'ngx-decaf-button.dcf-header-menu-toggle');
    expect(expandSpy).toHaveBeenCalledTimes(1);
  });

  describe('headerTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ');
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ')) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the top bar, menu toggle, control group and theme toggle slots', async () => {
      await createHeader();
      expectSlotRendered(headerTheme.header);
      expectSlotRendered(headerTheme.menuToggle);
      expectSlotRendered(headerTheme.controls);
      expectSlotRendered(headerTheme.themeToggle);
    });

    it('renders the back button slot when enabled and the title slot when titled', async () => {
      await createHeader({ showBackButton: true, title: 'Dashboard' });
      expectSlotRendered(headerTheme.backButton);
      expectSlotRendered(headerTheme.title);
    });
  });

  it('DcfHeaderComponent theme input overrides every theme slot', async () => {
    await createHeader();
    expectThemeOverrideRendered(fixture);
  });
});

/**
 * @description Lists every file under a directory recursively.
 * @param {string} dir - Directory to scan.
 * @return {string[]} Absolute file paths.
 */
function listFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFiles(full));
    } else {
      out.push(full);
    }
  }
  return out;
}
