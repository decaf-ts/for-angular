import { Component, inject, provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { describe, expect, it, vi } from 'vitest';
import { NgxMenuService } from '../../services/menu/menu.service';
import { NgxStorage } from '../../storage/NgxStorage';
import { DcfIMenuComponent } from '../imenu/imenu.component';
import { DcfMenuComponent } from './menu.component';

@Component({
  standalone: true,
  imports: [DcfMenuComponent],
  template: `<ngx-decaf-menu
    [items]="items"
    [fixedOnly]="true"
    [(collapsed)]="menuService.collapsed"
    [(fixed)]="menuService.fixed"
  />`,
})
class PersistedFixedOnlyHostComponent {
  readonly menuService = inject(NgxMenuService);
  readonly items: [] = [];
}

describe('menu fixedOnly', () => {
  for (const [name, type] of [
    ['ngx-decaf-menu', DcfMenuComponent],
    ['ngx-decaf-imenu', DcfIMenuComponent],
  ] as const) {
    it(`keeps ${name} open and hides the pin button on large screens`, async () => {
      TestBed.configureTestingModule({
        imports: [type, TranslateModule.forRoot()],
        providers: [provideZonelessChangeDetection(), provideRouter([])],
      });
      const fixture: ComponentFixture<DcfMenuComponent> = TestBed.createComponent<DcfMenuComponent>(type);
      const menu = fixture.componentInstance;
      fixture.componentRef.setInput('items', []);
      if (type === DcfIMenuComponent) fixture.componentRef.setInput('contentId', 'content');
      fixture.detectChanges();
      await fixture.whenStable();
      // after init: the media query of the test DOM reports a small screen
      menu.isMatchingBreakpoint.set(true);
      await fixture.whenStable();
      fixture.detectChanges();
      const button = (): Element | null => fixture.nativeElement.querySelector('button[aria-pressed]');
      expect(button()).not.toBeNull();

      fixture.componentRef.setInput('fixedOnly', true);
      await fixture.whenStable();
      menu.collapsed.set(true);
      menu.fixed.set(false);
      await fixture.whenStable();

      expect(button()).toBeNull();
      expect(menu.fixed()).toBe(true);
      expect(menu.collapsed()).toBe(false);
    });
  }

  it('keeps a fixedOnly menu unchanged when a stored state is restored, without writing storage', async () => {
    TestBed.resetTestingModule();
    const stored = JSON.stringify({ collapsed: true, fixed: false });
    localStorage.setItem(NgxMenuService.STORAGE_MENU_STATE_KEY, stored);
    const getSpy = vi.spyOn(NgxStorage, 'get');
    const setSpy = vi.spyOn(NgxStorage, 'set');
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: true,
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        }) as unknown as MediaQueryList
    );
    await TestBed.configureTestingModule({
      imports: [PersistedFixedOnlyHostComponent, TranslateModule.forRoot()],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(PersistedFixedOnlyHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const menu = fixture.debugElement.query(By.directive(DcfMenuComponent)).componentInstance as DcfMenuComponent;

    await vi.waitFor(() => expect(getSpy).toHaveBeenCalled());
    await fixture.whenStable();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(menu.fixed()).toBe(true);
      expect(menu.collapsed()).toBe(false);
    });
    expect(setSpy).not.toHaveBeenCalled();
    expect(localStorage.getItem(NgxMenuService.STORAGE_MENU_STATE_KEY)).toBe(stored);
    fixture.destroy();
    localStorage.clear();
    await NgxStorage.initialize({});
    vi.restoreAllMocks();
  });
});
