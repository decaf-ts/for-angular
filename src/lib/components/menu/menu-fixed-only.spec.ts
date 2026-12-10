import { provideZonelessChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { describe, expect, it } from 'vitest';
import { DcfIMenuComponent } from '../imenu/imenu.component';
import { DcfMenuComponent } from './menu.component';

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
});
