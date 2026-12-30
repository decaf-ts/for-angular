/**
 * @module lib/components/menu/imenu.component.spec
 * @description Unit tests for DcfIMenuComponent.
 * @summary Validates the ion-menu shell wiring (contentId, type, side, swipe, menuId), the
 * rendering of the inherited menu tree through the shared list renderer, the menuHeader slot
 * projection, the two-way collapsed model bridge, the auto-close-on-navigate behavior driven
 * by the Ionic menu controller, the drawer close on completed navigations (history
 * popstate included), the below-breakpoint header-toggle drawer toggling, and the debounced
 * state hover of the desktop rail.
 */

import { inject, Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { MenuController, provideIonicAngular } from '@ionic/angular';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'fs';
import { join } from 'path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NgxMenuService } from '../../services/menu/menu.service';
import type { IDcfMenuItem } from '../../shared/interfaces';
import { menuTheme } from '../menu/theme';
import { DcfIMenuComponent } from './imenu.component';
import { IMENU_HOVER_CLOSE_DELAY, IMENU_HOVER_OPEN_DELAY } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

@Component({
  standalone: true,
  template: '<div id="dummy">Dummy</div>',
})
class DummyComponent {}

@Component({
  standalone: true,
  imports: [DcfIMenuComponent],
  template: `<ngx-decaf-imenu
    contentId="test-content"
    [items]="[]"
    [hoverable]="false"
    [(collapsed)]="menu.collapsed"
    [(fixed)]="menu.fixed"
  />`,
})
class ShellBoundIMenuHostComponent {
  readonly menu = inject(NgxMenuService);
}

@Component({
  standalone: true,
  imports: [DcfIMenuComponent],
  template: `
    <ngx-decaf-imenu
      contentId="test-content"
      [items]="items"
      [(collapsed)]="collapsed"
      [collapseButtonPosition]="collapseButtonPosition()"
      [autoCloseOnNavigate]="autoClose()"
      [hoverable]="hoverable()"
      [borders]="borders()"
    >
      <div menuHeader class="header-slot">Brand Logo</div>
    </ngx-decaf-imenu>
  `,
})
class TestIMenuHostComponent {
  readonly collapsed = signal(false);
  readonly autoClose = signal(true);
  readonly hoverable = signal(true);
  readonly collapseButtonPosition = signal<'inline' | 'below'>('inline');
  readonly borders = signal<'none' | 'top' | 'bottom' | 'all'>('all');
  items: IDcfMenuItem[] = [
    { label: 'Dashboard', url: '/dashboard' },
    { label: 'Admin', icon: 'settings', children: [{ label: 'Users', url: '/admin/users', icon: 'users' }] },
    {
      label: 'Section',
      separator: true,
      children: [{ label: 'Leaf', icon: 'tag', url: '/section/leaf' }],
    },
  ];
}

describe('DcfIMenuComponent', () => {
  let translateService: TranslateService;
  let menuController: MenuController;
  const fixtures: Array<{ destroy: () => void }> = [];

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        provideZonelessChangeDetection(),
        provideIonicAngular(),
        provideRouter([
          { path: 'dashboard', component: DummyComponent },
          { path: '**', component: DummyComponent },
        ]),
      ],
    }).compileComponents();

    translateService = TestBed.inject(TranslateService);
    menuController = TestBed.inject(MenuController);
    translateService.setTranslation('en', { Dashboard: 'Painel' });
    translateService.use('en');
  });

  afterEach(async () => {
    vi.useRealTimers();
    for (const fixture of fixtures.splice(0)) fixture.destroy();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    vi.restoreAllMocks();
  });

  function createFixture(): ReturnType<typeof TestBed.createComponent<TestIMenuHostComponent>> {
    const fixture = TestBed.createComponent(TestIMenuHostComponent);
    fixtures.push(fixture);
    return fixture;
  }

  /** Retrieves the DcfIMenuComponent instance rendered by the host fixture. */
  function imenu(fixture: ReturnType<typeof TestBed.createComponent<TestIMenuHostComponent>>): DcfIMenuComponent {
    return fixture.debugElement.query(By.directive(DcfIMenuComponent)).componentInstance as DcfIMenuComponent;
  }

  it('DcfIMenuComponent theme input overrides every theme slot', async () => {
    const fixture = TestBed.createComponent(DcfIMenuComponent);
    fixture.componentRef.setInput('contentId', 'test-content');
    fixture.componentRef.setInput('items', [{ label: 'Dashboard', url: '/dashboard' }]);
    fixture.detectChanges();
    await fixture.whenStable();
    expectThemeOverrideRendered(fixture);
  });

  it('C1: renders an ion-menu shell bound to contentId, type, side and swipeGesture, registered under the menu instance id', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    const ionMenu = fixture.debugElement.query(By.css('ion-menu'));
    expect(ionMenu).toBeTruthy();
    const shell = ionMenu.componentInstance as {
      menuId?: string;
      contentId?: string;
      type?: string;
      side?: string;
      swipeGesture?: boolean;
    };
    expect(shell.menuId).toMatch(/^dcf-menu-\d+$/);
    expect(shell.contentId).toBe('test-content');
    expect(shell.type).toBe('overlay');
    expect(shell.side).toBe('start');
    expect(shell.swipeGesture).toBe(true);
  });

  it('C2: renders the inherited menu tree with leaves and dropdown buttons through the shared list renderer', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    const native = fixture.nativeElement as HTMLElement;
    console.log('TREE', imenu(fixture).menuTree().length, native.querySelector('nav')!.innerHTML.slice(0, 300));
    expect(native.querySelector('ngx-decaf-menu-list')).toBeTruthy();
    expect(native.textContent).toContain('Painel');
    expect(native.textContent).toContain('Admin');
    expect(native.querySelector('button')).toBeTruthy();
  });

  it('C3: projects menuHeader content into the menu header', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    const slot = fixture.nativeElement.querySelector('.header-slot');
    expect(slot).toBeTruthy();
    expect(slot!.closest('aside')).toBeTruthy();
  });

  it('C4: clicking a leaf re-emits navigateEvent and closes the ion-menu through the menu controller', async () => {
    const closeSpy = vi.spyOn(menuController, 'close').mockResolvedValue(true);
    const fixture = createFixture();
    fixture.detectChanges();

    const emitted: IDcfMenuItem[] = [];
    imenu(fixture).navigateEvent.subscribe((item) => emitted.push(item));

    const leaf = fixture.nativeElement.querySelector('a');
    (leaf as HTMLElement).click();
    await fixture.whenStable();

    const ionMenu = fixture.debugElement.query(By.css('ion-menu'));
    const shell = ionMenu.componentInstance as { menuId?: string };
    expect(emitted.map((item) => item.label)).toEqual(['Dashboard']);
    expect(closeSpy).toHaveBeenCalledWith(shell.menuId);
  });

  it('C5: with autoCloseOnNavigate = false, navigation still emits but the menu controller is not invoked', async () => {
    // Simulate the desktop pane so the pane-mode effect (open) cannot surface as a close call.
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    } as unknown as MediaQueryList);
    const closeSpy = vi.spyOn(menuController, 'close').mockResolvedValue(true);
    const fixture = createFixture();
    fixture.componentInstance.autoClose.set(false);
    fixture.detectChanges();

    const emitted: IDcfMenuItem[] = [];
    imenu(fixture).navigateEvent.subscribe((item) => emitted.push(item));

    (fixture.nativeElement.querySelector('a') as HTMLElement).click();
    await fixture.whenStable();

    expect(emitted.length).toBe(1);
    expect(closeSpy).not.toHaveBeenCalled();
  });

  it('C5.1: on the desktop pane a leaf click emits but never closes the ion-menu (closed menus park their content off-screen)', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    } as unknown as MediaQueryList);
    const closeSpy = vi.spyOn(menuController, 'close').mockResolvedValue(true);
    const fixture = createFixture();
    fixture.detectChanges();

    const emitted: IDcfMenuItem[] = [];
    imenu(fixture).navigateEvent.subscribe((item) => emitted.push(item));

    (fixture.nativeElement.querySelector('a') as HTMLElement).click();
    await fixture.whenStable();

    expect(emitted.map((item) => item.label)).toEqual(['Dashboard']);
    expect(closeSpy).not.toHaveBeenCalled();
  });

  it('C6: the collapsed model bridges both ways - the host value reaches the inner panel classes and inner rail collapsing propagates back', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    } as unknown as MediaQueryList);
    const fixture = createFixture();
    fixture.detectChanges();

    // At the breakpoint the menu starts collapsed and the state propagates back to the host.
    expect(fixture.componentInstance.collapsed()).toBe(true);

    fixture.componentInstance.collapsed.set(false);
    fixture.detectChanges();
    let aside = fixture.nativeElement.querySelector('aside');
    expect(aside!.className).toContain('w-[var(--dcf-sidebar-width-expanded)]');

    fixture.componentInstance.collapsed.set(true);
    fixture.detectChanges();
    aside = fixture.nativeElement.querySelector('aside');
    expect(aside!.className).toContain('w-[var(--dcf-sidebar-width)]');
  });

  it('C7: below the breakpoint a completed navigation closes the drawer through the menu controller (the same NavigationEnd stream browser history back/forward emits), while the desktop pane stays untouched on the same trigger', async () => {
    let mediaListener: (event: { matches: boolean }) => void = () => undefined;
    vi.spyOn(window, 'matchMedia').mockImplementation(((query: string) => ({
      matches: false,
      media: query,
      addEventListener: (_type: string, callback: (event: { matches: boolean }) => void) => {
        mediaListener = callback;
      },
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })) as unknown as typeof window.matchMedia);
    const closeSpy = vi.spyOn(menuController, 'close').mockResolvedValue(true);
    const fixture = createFixture();
    fixture.detectChanges();

    // Drop the pane-mode effect's setup close so only navigation-driven calls remain.
    closeSpy.mockClear();

    const router = TestBed.inject(Router);
    await router.navigateByUrl('/dashboard');
    await fixture.whenStable();

    const ionMenu = fixture.debugElement.query(By.css('ion-menu'));
    const shell = ionMenu.componentInstance as { menuId?: string };
    expect(closeSpy).toHaveBeenCalledWith(shell.menuId);

    closeSpy.mockClear();
    mediaListener({ matches: true });
    await fixture.whenStable();
    await router.navigateByUrl('/other');
    await fixture.whenStable();
    expect(closeSpy).not.toHaveBeenCalled();
  });

  it('C8: a mouseenter over the desktop rail debounce-expands it to the expanded unpinned state (collapsed false, fixed false)', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    const fixture = createFixture();
    fixture.detectChanges();
    expect(fixture.componentInstance.collapsed()).toBe(true);

    vi.useFakeTimers();
    try {
      const aside = fixture.nativeElement.querySelector('aside');
      aside.dispatchEvent(new MouseEvent('mouseenter'));
      // before the open delay nothing changes
      vi.advanceTimersByTime(IMENU_HOVER_OPEN_DELAY - 80);
      expect(fixture.componentInstance.collapsed()).toBe(true);

      vi.advanceTimersByTime(160);
      expect(fixture.componentInstance.collapsed()).toBe(false);
      expect(imenu(fixture).fixed()).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('hoverable false: starts open, the button toggles open and closed only, and hover or focus never expands the rail', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    const fixture = createFixture();
    fixture.componentInstance.hoverable.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const state = (): boolean[] => [imenu(fixture).collapsed(), imenu(fixture).fixed()];
    expect(state()).toEqual([false, true]);

    const button = (): HTMLButtonElement => fixture.nativeElement.querySelector('.dcf-menu-collapse-button');
    button().click();
    fixture.detectChanges();
    expect(state()).toEqual([true, false]);
    expect(button().getAttribute('aria-label')).toBe('menu.expand');

    vi.useFakeTimers();
    const aside = fixture.nativeElement.querySelector('aside') as HTMLElement;
    aside.dispatchEvent(new MouseEvent('mouseenter'));
    aside.dispatchEvent(new FocusEvent('focusin'));
    vi.advanceTimersByTime(IMENU_HOVER_OPEN_DELAY + 100);
    expect(state()).toEqual([true, false]);
    vi.useRealTimers();

    button().click();
    fixture.detectChanges();
    expect(state()).toEqual([false, true]);
  });

  it('an item without an icon shows the fallback icon in the rail only', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    const fixture = createFixture();
    fixture.detectChanges();
    const icon = (): string | undefined =>
      fixture.debugElement.query(By.css('a[href="/dashboard"] ngx-decaf-icon'))?.componentInstance.name();
    expect(icon()).toBe('ti-file');

    fixture.componentInstance.collapsed.set(false);
    fixture.detectChanges();
    expect(icon()).toBeUndefined();
  });

  it('hoverable false: a saved closed choice wins over the open start', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    TestBed.inject(NgxMenuService).persistMenuState(true, false);
    const fixture = TestBed.createComponent(DcfIMenuComponent);
    fixtures.push(fixture);
    fixture.componentRef.setInput('contentId', 'test-content');
    fixture.componentRef.setInput('items', []);
    fixture.componentRef.setInput('hoverable', false);
    const service = TestBed.inject(NgxMenuService);
    // The shell binds both signals two-way; mirror it here.
    fixture.componentInstance.collapsed.subscribe((value) => service.collapsed.set(value));
    fixture.componentInstance.fixed.subscribe((value) => service.fixed.set(value));
    fixture.detectChanges();
    expect(service.collapsed()).toBe(true);
    expect(service.fixed()).toBe(false);
  });

  it('lets a theme override replace the open header padding and list gap', async () => {
    const fixture = TestBed.createComponent(DcfIMenuComponent);
    fixture.componentRef.setInput('contentId', 'theme-spaces');
    fixture.componentRef.setInput('items', [{ label: 'Dashboard', url: '/dashboard' }]);
    fixture.componentRef.setInput('theme', { header: 'dcf-menu-header px-0', list: 'flex gap-0' });
    fixture.detectChanges();
    await fixture.whenStable();
    const classes = (selector: string): string[] => [
      ...(fixture.nativeElement.querySelector(selector) as HTMLElement).classList,
    ];
    expect(classes('.dcf-menu-header')).toContain('px-0');
    expect(classes('.dcf-menu-header')).not.toContain('px-3');
    expect(classes('ngx-decaf-menu-list ul')).toContain('gap-0');
    expect(classes('ngx-decaf-menu-list ul')).not.toContain('gap-0.5');
    fixture.destroy();
  });

  it('hoverable false: a saved closed menu stays closed after a reload and on the way back from the drawer', async () => {
    let media: (event: { matches: boolean }) => void = () => undefined;
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn((_: string, listener: typeof media) => (media = listener)),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    TestBed.inject(NgxMenuService).persistMenuState(true, false);
    // Two-way bound to the service signals, as the shell binds them.
    const fixture = TestBed.createComponent(ShellBoundIMenuHostComponent);
    fixtures.push(fixture);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    const menu = fixture.debugElement.query(By.directive(DcfIMenuComponent)).componentInstance as DcfIMenuComponent;
    const service = TestBed.inject(NgxMenuService);
    const state = (): boolean[] => [menu.collapsed(), menu.fixed(), service.collapsed(), service.fixed()];
    expect(state()).toEqual([true, false, true, false]);

    media({ matches: false });
    await fixture.whenStable();
    media({ matches: true });
    await fixture.whenStable();
    expect(state()).toEqual([true, false, true, false]);
  });

  it('C9: a mouseleave to another element debounce-collapses the expanded unpinned rail, while leaving the window entirely keeps it open', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    const fixture = createFixture();
    fixture.detectChanges();

    vi.useFakeTimers();
    try {
      const aside = fixture.nativeElement.querySelector('aside');
      aside.dispatchEvent(new MouseEvent('mouseenter'));
      vi.advanceTimersByTime(IMENU_HOVER_OPEN_DELAY + 60);
      expect(fixture.componentInstance.collapsed()).toBe(false);

      // leaving the window (no relatedTarget) keeps the rail expanded
      aside.dispatchEvent(new MouseEvent('mouseleave'));
      vi.advanceTimersByTime(IMENU_HOVER_CLOSE_DELAY + 100);
      expect(fixture.componentInstance.collapsed()).toBe(false);

      // leaving to another element collapses after the close delay
      aside.dispatchEvent(new MouseEvent('mouseenter'));
      vi.advanceTimersByTime(IMENU_HOVER_OPEN_DELAY + 60);
      aside.dispatchEvent(new MouseEvent('mouseleave', { relatedTarget: document.body }));
      vi.advanceTimersByTime(IMENU_HOVER_CLOSE_DELAY - 300);
      expect(fixture.componentInstance.collapsed()).toBe(false);
      vi.advanceTimersByTime(400);
      expect(fixture.componentInstance.collapsed()).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });

  describe('hover close with focus inside the panel', () => {
    function stubFocusVisible(el: Element, visible: boolean): void {
      Object.defineProperty(el, 'matches', {
        configurable: true,
        value: (selector: string): boolean =>
          selector === ':focus-visible' ? visible : Element.prototype.matches.call(el, selector),
      });
    }

    async function flushMicrotasks(): Promise<void> {
      await Promise.resolve();
      vi.advanceTimersByTime(0);
    }

    function setupExpanded(): { fixture: ReturnType<typeof createFixture>; aside: HTMLElement } {
      vi.spyOn(window, 'matchMedia').mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      } as unknown as MediaQueryList);
      const fixture = createFixture();
      fixture.detectChanges();
      if (!document.body.contains(fixture.nativeElement)) document.body.appendChild(fixture.nativeElement);
      vi.useFakeTimers();
      const aside = fixture.nativeElement.querySelector('aside') as HTMLElement;
      aside.dispatchEvent(new MouseEvent('mouseenter'));
      vi.advanceTimersByTime(IMENU_HOVER_OPEN_DELAY + 60);
      expect(fixture.componentInstance.collapsed()).toBe(false);
      return { fixture, aside };
    }

    it('keeps the panel open while a focus-visible input inside holds focus, then closes when focus leaves outside', () => {
      const { fixture, aside } = setupExpanded();
      try {
        const input = document.createElement('input');
        aside.appendChild(input);
        stubFocusVisible(input, true);
        input.focus();
        expect(document.activeElement).toBe(input);
        aside.dispatchEvent(new MouseEvent('mouseleave', { relatedTarget: document.body }));
        vi.advanceTimersByTime(IMENU_HOVER_CLOSE_DELAY + 100);
        expect(fixture.componentInstance.collapsed()).toBe(false);

        const outside = document.createElement('button');
        document.body.appendChild(outside);
        input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }));
        outside.remove();
        expect(fixture.componentInstance.collapsed()).toBe(true);
      } finally {
        vi.useRealTimers();
      }
    });

    it('closes after the delay when the focused element inside is a clicked (not focus-visible) button', () => {
      const { fixture, aside } = setupExpanded();
      try {
        const button = document.createElement('button');
        aside.appendChild(button);
        stubFocusVisible(button, false);
        button.focus();
        aside.dispatchEvent(new MouseEvent('mouseleave', { relatedTarget: document.body }));
        vi.advanceTimersByTime(IMENU_HOVER_CLOSE_DELAY - 100);
        expect(fixture.componentInstance.collapsed()).toBe(false);
        vi.advanceTimersByTime(200);
        expect(fixture.componentInstance.collapsed()).toBe(true);
      } finally {
        vi.useRealTimers();
      }
    });

    it('closes after the delay, not before, when the focused element is removed and nothing takes focus', async () => {
      const { fixture, aside } = setupExpanded();
      try {
        const input = document.createElement('input');
        aside.appendChild(input);
        stubFocusVisible(input, true);
        input.focus();
        input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
        input.remove();
        await flushMicrotasks();
        expect(fixture.componentInstance.collapsed()).toBe(false);
        vi.advanceTimersByTime(IMENU_HOVER_CLOSE_DELAY - 100);
        expect(fixture.componentInstance.collapsed()).toBe(false);
        vi.advanceTimersByTime(200);
        expect(fixture.componentInstance.collapsed()).toBe(true);
      } finally {
        vi.useRealTimers();
      }
    });

    it('stays open when the focused element is removed and another panel element takes focus', async () => {
      const { fixture, aside } = setupExpanded();
      try {
        const first = document.createElement('input');
        const second = document.createElement('input');
        aside.appendChild(first);
        aside.appendChild(second);
        stubFocusVisible(first, true);
        stubFocusVisible(second, true);
        first.focus();
        first.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
        first.remove();
        second.focus();
        aside.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        await flushMicrotasks();
        vi.advanceTimersByTime(IMENU_HOVER_CLOSE_DELAY + 100);
        expect(fixture.componentInstance.collapsed()).toBe(false);
      } finally {
        vi.useRealTimers();
      }
    });

    it('stays open when another panel control takes focus before the deferred focusout decision', async () => {
      const { fixture, aside } = setupExpanded();
      try {
        const first = document.createElement('input');
        const second = document.createElement('input');
        aside.appendChild(first);
        aside.appendChild(second);
        stubFocusVisible(second, true);
        first.focus();
        first.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
        second.focus();
        expect(document.activeElement).toBe(second);
        await flushMicrotasks();
        expect(fixture.componentInstance.collapsed()).toBe(false);
        vi.advanceTimersByTime(IMENU_HOVER_CLOSE_DELAY + 100);
        expect(fixture.componentInstance.collapsed()).toBe(false);
      } finally {
        vi.useRealTimers();
      }
    });

    it('cancels a pending hover close when the pointer re-enters the panel', () => {
      const { fixture, aside } = setupExpanded();
      try {
        aside.dispatchEvent(new MouseEvent('mouseleave', { relatedTarget: document.body }));
        vi.advanceTimersByTime(IMENU_HOVER_CLOSE_DELAY - 100);
        aside.dispatchEvent(new MouseEvent('mouseenter'));
        vi.advanceTimersByTime(IMENU_HOVER_CLOSE_DELAY + 100);
        expect(fixture.componentInstance.collapsed()).toBe(false);
      } finally {
        vi.useRealTimers();
      }
    });
  });

  it('C10: a completed navigation collapses the hover-expanded unpinned rail - the pointer staying over the panel does not hold it open', async () => {
    const router = TestBed.inject(Router);
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    const fixture = createFixture();
    fixture.detectChanges();

    vi.useFakeTimers();
    try {
      const aside = fixture.nativeElement.querySelector('aside');
      aside.dispatchEvent(new MouseEvent('mouseenter'));
      vi.advanceTimersByTime(IMENU_HOVER_OPEN_DELAY + 60);
      expect(fixture.componentInstance.collapsed()).toBe(false);
    } finally {
      vi.useRealTimers();
    }

    await router.navigateByUrl('/dashboard');
    expect(fixture.componentInstance.collapsed()).toBe(true);
    expect(imenu(fixture).fixed()).toBe(false);
  });

  it('C11: in the collapsed rail groups stay rendered, depth-0 groups show labeled dots, and nested leaves remain icon rows', async () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    } as unknown as MediaQueryList);
    const fixture = createFixture();
    fixture.detectChanges(); // matching media starts the menu collapsed
    expect(fixture.componentInstance.collapsed()).toBe(true);

    const groups = fixture.nativeElement.querySelectorAll('.dcf-menu-child-group');
    expect(groups.length).toBeGreaterThan(0);
    groups.forEach((group: Element) => {
      expect(group.getAttribute('inert')).toBeNull();
    });

    const marker = [...fixture.nativeElement.querySelectorAll('.dcf-menu-separator-collapsed')].find(
      (element: Element) => element.getAttribute('title') === 'Section'
    ) as HTMLElement;
    expect(marker).toBeTruthy();
    expect(marker.getAttribute('title')).toBe('Section');
    // The marker is a role-less decorative div: a name via aria-label is prohibited by ARIA.
    expect(marker.getAttribute('aria-label')).toBeNull();
    expect(marker.querySelector('ngx-decaf-icon')).toBeTruthy();

    const rootDropdownMarker = [
      ...fixture.nativeElement.querySelectorAll('.dcf-menu-dropdown-section .dcf-menu-separator-collapsed'),
    ].find((element: Element) => element.getAttribute('title') === 'Admin') as HTMLElement;
    expect(rootDropdownMarker).toBeTruthy();
    const rootDropdownButton = fixture.nativeElement.querySelector(
      '.dcf-menu-dropdown-section .dcf-menu-dropdown-button'
    );
    expect(rootDropdownButton.classList.contains('hidden')).toBe(true);

    const nestedLeaf = fixture.nativeElement.querySelector('.dcf-menu-child-group .dcf-menu-leaf-link');
    expect(nestedLeaf).toBeTruthy();
    expect(nestedLeaf.classList.contains('hidden')).toBe(false);
    expect(nestedLeaf.querySelector('ngx-decaf-icon')).toBeTruthy();
  });

  it('C12: below the breakpoint toggleExpanded toggles the drawer through the menu controller, while at desktop widths the same request delegates to the inherited expand/collapse instead', async () => {
    let mediaListener: (event: { matches: boolean }) => void = () => undefined;
    vi.spyOn(window, 'matchMedia').mockImplementation(((query: string) => ({
      matches: false,
      media: query,
      addEventListener: (_type: string, callback: (event: { matches: boolean }) => void) => {
        mediaListener = callback;
      },
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    })) as unknown as typeof window.matchMedia);
    const toggleSpy = vi.spyOn(menuController, 'toggle').mockResolvedValue(true);
    const fixture = createFixture();
    fixture.detectChanges();

    const ionMenu = fixture.debugElement.query(By.css('ion-menu'));
    const shell = ionMenu.componentInstance as { menuId?: string };

    // Below the breakpoint the shared header toggle opens/closes the ion-menu drawer.
    imenu(fixture).toggleExpanded();
    await fixture.whenStable();
    expect(toggleSpy).toHaveBeenCalledTimes(1);
    expect(toggleSpy).toHaveBeenCalledWith(shell.menuId);

    // Desktop: the controller is no longer touched - the inherited expand/collapse applies.
    toggleSpy.mockClear();
    mediaListener({ matches: true });
    await fixture.whenStable();
    imenu(fixture).toggleExpanded();
    await fixture.whenStable();
    expect(toggleSpy).not.toHaveBeenCalled();
  });
  it('C40: defaults collapseButtonPosition to inline and marks the header inline', () => {
    const fixture = createFixture();
    fixture.detectChanges();
    const component = imenu(fixture);
    expect(component.collapseButtonPosition()).toBe('inline');
    const header = fixture.nativeElement.querySelector('.dcf-menu-header') as HTMLElement;
    expect(header.classList.contains('dcf-menu-header-inline')).toBe(true);
  });

  it('C41: collapseButtonPosition below removes the inline header class and keeps the collapse button', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({
      matches: true,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
    } as unknown as MediaQueryList);
    const fixture = createFixture();
    fixture.componentInstance.collapseButtonPosition.set('below');
    fixture.detectChanges();
    const header = fixture.nativeElement.querySelector('.dcf-menu-header') as HTMLElement;
    expect(header.classList.contains('dcf-menu-header-inline')).toBe(false);
    expect(header.querySelector('.dcf-menu-collapse-button')).toBeTruthy();
  });

  it.each(['inline', 'below'] as const)(
    'C42: collapseButtonPosition %s keeps the translated accessible name and title on the collapse button',
    (position) => {
      translateService.setTranslation('en', {
        Dashboard: 'Painel',
        'menu.fixed': 'Fixar',
        'menu.collapse': 'Recolher',
      });
      translateService.use('en');
      vi.spyOn(window, 'matchMedia').mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
      } as unknown as MediaQueryList);
      const fixture = createFixture();
      fixture.componentInstance.collapseButtonPosition.set(position);
      fixture.detectChanges();
      const button = fixture.nativeElement.querySelector('.dcf-menu-collapse-button') as HTMLButtonElement;
      expect(button).toBeTruthy();
      expect(button.getAttribute('aria-label')).toBe('Fixar');
      expect(button.getAttribute('title')).toBe('Fixar');
    }
  );
  it('C44: borders defaults to all and, with the inline collapse button, resolves all to bottom only', () => {
    const fixture = createFixture();
    fixture.detectChanges();
    const component = imenu(fixture);
    expect(component.borders()).toBe('all');
    const header = fixture.nativeElement.querySelector('.dcf-menu-header') as HTMLElement;
    expect(header.classList.contains('dcf-imenu-no-top-border')).toBe(true);
    expect(fixture.nativeElement.querySelector('.dcf-imenu-no-bottom-border')).toBeNull();
  });

  it.each([
    ['inline', 'all', true, false],
    ['inline', 'top', false, true],
    ['inline', 'bottom', true, false],
    ['inline', 'none', true, true],
    ['below', 'all', false, false],
    ['below', 'top', false, true],
    ['below', 'bottom', true, false],
    ['below', 'none', true, true],
  ] as const)(
    'C45: collapseButtonPosition %s with borders %s hides the top line: %s and the bottom line: %s',
    (position, borders, hideTop, hideBottom) => {
      const fixture = createFixture();
      fixture.componentInstance.collapseButtonPosition.set(position);
      fixture.componentInstance.borders.set(borders);
      fixture.detectChanges();
      const header = fixture.nativeElement.querySelector('.dcf-menu-header') as HTMLElement;
      expect(header.classList.contains('dcf-imenu-no-top-border')).toBe(hideTop);
      expect(!!fixture.nativeElement.querySelector('.dcf-imenu-no-bottom-border')).toBe(hideBottom);
    }
  );
});

describe('DcfIMenuComponent shipped structural css (package contract)', () => {
  // The package ships src/assets/theme/overrides/ionic.scss verbatim (ng-packagr assets
  // glob, wired in the angular.json styles array), so the file in the repository IS the
  // consumer-facing stylesheet. Contract tests read it like tokens.spec.ts reads its
  // templates — same process.cwd() root.
  const stylesheet = readFileSync(join(process.cwd(), 'src/assets/theme/overrides/ionic.scss'), 'utf-8');

  it('ships the desktop pane contract: fixed overlay pane with the sidebar width and easing above 1200px', () => {
    expect(stylesheet).toMatch(/@media \(min-width: 1200px\)/);
    const paneSelector = 'ion-split-pane ngx-decaf-imenu > ion-menu';
    expect(stylesheet).toContain(paneSelector);
    // The pane block carries the full fixed-overlay contract in one declaration group.
    const paneBlock = stylesheet.slice(stylesheet.indexOf(paneSelector));
    expect(paneBlock).toContain('position: fixed');
    expect(paneBlock).toContain('inset: 0 auto 0 0');
    expect(paneBlock).toContain('z-index: 1001');
    expect(paneBlock).toContain('flex: 0 0 auto');
    expect(paneBlock).toContain('min-width: 0');
    expect(paneBlock).toContain('max-width: none');
    expect(paneBlock).toContain('--width: var(--dcf-sidebar-width-expanded)');
    expect(paneBlock).toContain('width: var(--dcf-sidebar-width-expanded)');
    expect(paneBlock).toContain('overflow: hidden');
    expect(paneBlock).toMatch(
      /transition:\s*width 0\.3s cubic-bezier\(0\.4, 0, 0\.2, 1\),\s*margin [^,]+\([^)]*\),\s*transform [^;]+;/
    );
  });

  it('keys the collapsed-rail width on the component state class, not on a consumer-side split-pane class', () => {
    // The component binds dcf-collapsed on the ion-menu itself (collapsed() && !fixed()).
    expect(stylesheet).toMatch(
      /ion-split-pane ngx-decaf-imenu > ion-menu\.dcf-collapsed\s*\{[^}]*width: var\(--dcf-sidebar-width\)/
    );
    // The demo-era selector needed the SHELL to bind dcf-collapsed on ion-split-pane; the
    // shipped rule must not depend on it.
    expect(stylesheet).not.toMatch(/ion-split-pane\.dcf-collapsed/);
  });

  it('unpins the pane into the flow when the component binds dcf-fixed', () => {
    expect(stylesheet).toMatch(/ion-split-pane ngx-decaf-imenu > ion-menu\.dcf-fixed\s*\{[^}]*position: relative/);
  });

  it('clears the collapsed rail: the split-pane main page reserves the rail margin, keyed on the component state only', () => {
    // The rail is a fixed overlay: collapsed, it would cover the rail width of the main
    // page. The main page (Ionic marks the router outlet .split-pane-main) clears it
    // the content slides with the pane. :has keys on the class the COMPONENT binds on the
    // ion-menu (collapsed() && !fixed()) — the consumer shell never binds anything.
    const desktopBlock = stylesheet.slice(
      stylesheet.indexOf('@media (min-width: 1200px)'),
      stylesheet.indexOf('@media (max-width: 1199.98px)')
    );
    const clearingBlock = desktopBlock.match(
      /ion-split-pane:has\(ngx-decaf-imenu > ion-menu\.dcf-collapsed\) > \.split-pane-main\s*\{[^}]*\}/
    );
    expect(clearingBlock).not.toBeNull();
    expect(clearingBlock![0]).toContain('margin-left: var(--dcf-sidebar-width)');
    expect(clearingBlock![0]).toContain('transition: margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)');
    // Expanded-unpinned is an intentional overlay and pinned rejoins the flow (the menu
    // pushes the content): neither state may clear through a margin, so the margin
    // ships exactly once.
    expect(stylesheet.match(/margin-left: var\(--dcf-sidebar-width\)/g)).toHaveLength(1);
  });

  it('pins the mobile drawer to the sidebar width below the breakpoint', () => {
    expect(stylesheet).toMatch(/@media \(max-width: 1199\.98px\)/);
    const drawerBlock = stylesheet.slice(stylesheet.indexOf('@media (max-width: 1199.98px)'));
    expect(drawerBlock).toMatch(/ngx-decaf-imenu > ion-menu\s*\{[^}]*--width: var\(--dcf-sidebar-width-mobile\)/);
    expect(drawerBlock).toMatch(/ngx-decaf-imenu > ion-menu aside\s*\{[^}]*width: 100%[\s\S]*?max-width: 100%/);
  });

  it('C47: menuTheme uses the header dark border token (gray-800) on the panel edge, header and footer', () => {
    const theme = readFileSync(join(process.cwd(), 'src/lib/components/menu/theme.ts'), 'utf-8');
    expect(theme).not.toContain('dark:border-gray-700');
    expect(theme).toContain('border-r border-gray-200 dark:border-gray-800');
    expect(theme).toContain('border-b border-gray-200 px-3 py-2 dark:border-gray-800');
    expect(theme).toContain('border-t border-gray-200 dark:border-gray-800');
  });

  const imenuScss = (): string =>
    readFileSync(join(process.cwd(), 'src/lib/components/imenu/imenu.component.scss'), 'utf-8');
  const docked =
    /:host-context\(\.split-pane-visible\) ion-menu\.dcf-imenu-glass\.dcf-fixed,\s*:host-context\(\.split-pane-visible\) ion-menu\.dcf-imenu-glass\.dcf-collapsed\s*\{([^}]*)\}/;

  it('keeps the clear glass only on the menu opened over the desktop page', () => {
    expect(imenuScss()).toMatch(
      /\.split-pane-visible\) ion-menu\.dcf-imenu-glass:not\(\.dcf-fixed, \.dcf-collapsed\)\s*\{[^}]*--background: color-mix\(in oklab, var\(--dcf-menu-background, transparent\) 60%, transparent\);\s*background: transparent !important/
    );
    expect(imenuScss()).toMatch(/\bbackdrop-filter: blur\(14px\) saturate\(1\.2\)/);
  });

  it('is flat and opaque when docked (pinned or rail), in both palettes', () => {
    const block = imenuScss().match(docked)?.[1] ?? '';
    // --dcf-background-color is redeclared by the dark palette, so one rule serves both.
    expect(block).toMatch(
      /--background:\s*var\(\s*--dcf-menu-background,\s*var\(--dcf-menu-default-background,\s*var\(--dcf-background-color\)\)\s*\)/
    );
    expect(block).toContain('backdrop-filter: none');
    expect(imenuScss()).not.toMatch(/dcf-palette-dark[^{]*dcf-imenu-glass/);
  });

  it('keeps the rail on the logo axis: equal scrollbar space on both sides, items still fitting', () => {
    const rail = stylesheet.slice(stylesheet.indexOf('ion-split-pane ngx-decaf-imenu ion-menu.dcf-collapsed {'));
    const block = rail.match(/\.dcf-menu-nav,\s*\.dcf-menu-footer\s*\{[\s\S]*?scrollbar-width: none;/)?.[0] ?? '';
    expect(block).toContain('scrollbar-gutter: stable both-edges');
    const bar = Number(block.match(/--dcf-scrollbar-size: ([\d.]+)rem/)![1]) * 16;
    // 48px rail, 1px edge border, the same bar space on each side: centred, 39px for the items.
    const content = 48 - 1 - 2 * bar;
    expect(content).toBeGreaterThanOrEqual(36);
    expect(1 + content / 2 + bar - 1).toBe((48 - 1) / 2);
  });

  it('animates the panel by width only, so the colours change with the theme at once', () => {
    expect(menuTheme.panel).toContain('transition-[width]');
    expect(menuTheme.panel).not.toContain('transition-all');
    expect(menuTheme.panel).toContain('motion-reduce:transition-none');
  });

  it('gives nested lists an inset and no guide line', () => {
    expect(menuTheme.nestedList).toBe('pl-[11px]');
  });

  it('leaves the header without cross-axis alignment, so the stacked `below` header keeps stretching', () => {
    expect(menuTheme.header).not.toContain('items-center');
  });

  it('C46: hides a separator line by colour so the border width (and layout) stays', () => {
    const scss = readFileSync(join(process.cwd(), 'src/lib/components/imenu/imenu.component.scss'), 'utf-8');
    expect(scss).toMatch(/\.dcf-menu-header\.dcf-imenu-no-top-border\s*\{[^}]*border-bottom-color: transparent/);
    expect(scss).toMatch(/\.dcf-menu-footer\.dcf-imenu-no-bottom-border\s*\{[^}]*border-top-color: transparent/);
  });

  it('C43: ships the inline header rules, the rail swap over the logo place, and the no-hover reveal', () => {
    expect(stylesheet).toMatch(
      /ion-split-pane ngx-decaf-imenu ion-menu \.dcf-menu-header\.dcf-menu-header-inline\s*\{[^}]*flex-direction: row/
    );
    expect(stylesheet).toMatch(
      /ion-split-pane ngx-decaf-imenu ion-menu\.dcf-collapsed \.dcf-menu-header\.dcf-menu-header-inline[\s\S]*?\.dcf-menu-collapse-button\s*\{[^}]*position: absolute[\s\S]*?opacity: 0/
    );
    expect(stylesheet).toMatch(/\.dcf-menu-collapse-button:focus-visible\s*\{[^}]*opacity: 1/);
    // The pointer over the rail logo must not reveal the button in the default mode: it comes in
    // with the opening menu. Hover reveal is allowed only in the no-hover variant.
    const noHoverAt = stylesheet.indexOf('.dcf-imenu-no-hover');
    expect(noHoverAt).toBeGreaterThan(-1);
    expect(stylesheet.indexOf('.dcf-menu-collapse-button:hover')).toBeGreaterThan(noHoverAt);
    expect(stylesheet).toMatch(/@media \(hover: none\)[\s\S]*?\.dcf-menu-collapse-button\s*\{[^}]*opacity: 1/);
  });

  it('points the hoverable false button icon left when open and right in the closed rail, leaving the default icon rule alone', () => {
    const noHoverBlock = stylesheet.slice(stylesheet.indexOf('.dcf-imenu-no-hover'));
    expect(noHoverBlock).toMatch(/\.dcf-menu-collapse-button ngx-decaf-icon\s*\{[^}]*transform: none/);
    expect(noHoverBlock).toMatch(
      /&\.dcf-collapsed \.dcf-menu-collapse-button ngx-decaf-icon\s*\{[^}]*rotate\(180deg\)/
    );
    // Default mode keeps its pinned rotation.
    expect(stylesheet).toMatch(
      /ion-split-pane ngx-decaf-imenu ion-menu\.dcf-fixed \.dcf-menu-collapse-button ngx-decaf-icon\s*\{[^}]*rotate\(-90deg\)/
    );
  });

  it('ships the collapsed-rail presentation rules: header column, hidden labels and chevrons, centered icons, nested-list depth caps', () => {
    // The header column layout ships as its own rule: it holds in every desktop state
    // (rail, hover-expanded, pinned), not only while collapsed.
    expect(stylesheet).toMatch(/ngx-decaf-imenu ion-menu \.dcf-menu-header\s*\{[^}]*flex-direction: column/);
    const collapsedBlock = stylesheet.slice(
      stylesheet.indexOf('ion-split-pane ngx-decaf-imenu ion-menu.dcf-collapsed {')
    );
    expect(collapsedBlock).toMatch(/\.dcf-menu-leaf-label[\s\S]*?display: none !important/);
    expect(collapsedBlock).toMatch(/\.dcf-menu-chevron[\s\S]*?display: none !important/);
    expect(collapsedBlock).toMatch(/ul\.ml-4\s*\{[^}]*margin-left: 0 !important/);
    expect(collapsedBlock).toMatch(/ul\.ml-4 ul\.ml-4\s*\{[^}]*display: none !important/);
    expect(collapsedBlock).toMatch(/\.dcf-menu-child-group\s*\{[^}]*grid-template-rows: 1fr !important/);
    expect(collapsedBlock).toMatch(/\.dcf-menu-leaf-link[\s\S]*?justify-content: center/);
  });

  it('ships the expanded-rail restore rules and the pinned pin-icon rotation', () => {
    expect(stylesheet).toMatch(
      /ion-split-pane ngx-decaf-imenu ion-menu:not\(\.dcf-collapsed\)\s*\{[\s\S]*?\.dcf-menu-leaf-label[\s\S]*?display: inline/
    );
    expect(stylesheet).toMatch(
      /ion-split-pane ngx-decaf-imenu ion-menu\.dcf-fixed \.dcf-menu-collapse-button ngx-decaf-icon\s*\{[^}]*rotate\(-90deg\)/
    );
  });

  it('ships the shell header height token and scopes every ion-menu rule under ngx-decaf-imenu + ion-split-pane', () => {
    expect(stylesheet).toContain('--dcf-shell-header-height: 64px');
    // Comments stripped first — prose may mention the elements outside a selector context.
    const css = stylesheet.replace(/\/\*[\s\S]*?\*\//g, '');
    for (const line of css.split('\n')) {
      if (!/\bion-menu\b/.test(line)) continue;
      expect(`${line} [${stylesheet.indexOf(line)}]`).toMatch(/ngx-decaf-imenu/);
      expect(`${line} [${stylesheet.indexOf(line)}]`).toMatch(/ion-split-pane/);
    }
  });
});

@Component({
  standalone: true,
  imports: [DcfIMenuComponent],
  template: `
    <ngx-decaf-imenu contentId="test-content" [items]="items">
      <div menuHeader class="header-slot">Brand</div>
      @if (showMain()) {
        <div menuMain class="app-menu"><button type="button">Panel</button></div>
      }
      <div menuFooter class="app-footer">Footer</div>
    </ngx-decaf-imenu>
  `,
})
class MenuMainIMenuHostComponent {
  readonly showMain = signal(true);
  items: IDcfMenuItem[] = [{ label: 'Dashboard', url: '/dashboard' }];
}

describe('DcfIMenuComponent menuMain', () => {
  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [provideZonelessChangeDetection(), provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('replaces the item list, keeps header and footer, and falls back when conditionally off', async () => {
    const fixture = TestBed.createComponent(MenuMainIMenuHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('nav .app-menu')).toBeTruthy();
    expect(el.querySelector('nav ngx-decaf-menu-list')).toBeNull();
    expect(el.querySelector('.header-slot')).toBeTruthy();
    expect(el.querySelector('.app-footer')).toBeTruthy();
    const imenu = fixture.debugElement.query(By.directive(DcfIMenuComponent)).componentInstance as DcfIMenuComponent;
    expect(imenu.getVisibleItems()).toEqual([]);

    fixture.componentInstance.showMain.set(false);
    await fixture.whenStable();
    await vi.waitFor(() => expect(el.querySelector('nav ngx-decaf-menu-list')).toBeTruthy());
    expect(imenu.getVisibleItems()).toHaveLength(1);
    fixture.destroy();
  });
});

@Component({
  standalone: true,
  imports: [DcfIMenuComponent],
  template: `
    <ngx-decaf-imenu contentId="test-content" [items]="items">
      <div menuTop class="app-menu-top"><input type="text" /></div>
      @if (showMain()) {
        <div menuMain class="app-menu"><button type="button">Panel</button></div>
      }
    </ngx-decaf-imenu>
  `,
})
class MenuTopIMenuHostComponent {
  readonly showMain = signal(false);
  items: IDcfMenuItem[] = [{ label: 'Dashboard', url: '/dashboard' }];
}

@Component({
  standalone: true,
  imports: [DcfIMenuComponent],
  template: `
    <ngx-decaf-imenu contentId="test-content" [items]="items">
      <div menuTop class="app-menu-top">Top</div>
      <div menuMain class="dcf-menu-main-items"><button type="button">Panel</button></div>
    </ngx-decaf-imenu>
  `,
})
class MenuTopFallbackClassIMenuHostComponent {
  items: IDcfMenuItem[] = [{ label: 'Dashboard', url: '/dashboard' }];
}

describe('DcfIMenuComponent menuTop', () => {
  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [provideZonelessChangeDetection(), provideIonicAngular(), provideRouter([])],
    }).compileComponents();
  });

  it('renders menuTop content above the item list, which stays, and leaves typing keys unprevented', async () => {
    const fixture = TestBed.createComponent(MenuTopIMenuHostComponent);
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
    const fixture = TestBed.createComponent(MenuTopIMenuHostComponent);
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
    const fixture = TestBed.createComponent(MenuTopFallbackClassIMenuHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('nav [data-menu-top] .app-menu-top')).toBeTruthy();
    expect(el.querySelector('nav .dcf-menu-main-items ngx-decaf-menu-list')).toBeTruthy();
  });
});
