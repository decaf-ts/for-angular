/**
 * @module lib/components/menu/menu-list.component.spec
 * @description Contract tests for {@link DcfMenuListComponent}.
 */
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';
import { DcfMenuComponent } from './menu.component';
import { DcfMenuListComponent } from './menu-list.component';

describe('DcfMenuListComponent', () => {
  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot(), DcfMenuListComponent],
      providers: [provideZonelessChangeDetection(), provideRouter([])],
    }).compileComponents();
  });

  it('DcfMenuListComponent theme input overrides every theme slot', async () => {
    const menuFixture = TestBed.createComponent(DcfMenuComponent);
    menuFixture.detectChanges();
    await menuFixture.whenStable();
    const fixture = TestBed.createComponent(DcfMenuListComponent);
    fixture.componentRef.setInput('menu', menuFixture.componentInstance);
    fixture.componentRef.setInput('items', [{ label: 'Home', url: '/' }]);
    fixture.detectChanges();
    await fixture.whenStable();
    expectThemeOverrideRendered(fixture);
    menuFixture.destroy();
    fixture.destroy();
  });
});
