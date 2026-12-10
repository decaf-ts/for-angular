/**
 * @module app/pages/cron-selector/cron-selector.page.spec
 * @description Cron selector demo page contract.
 * @summary Renders the page through TestBed so its template compiles, then proves the builder is
 * hosted, the current cron is shown and builder changes reach the displayed expression.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { DcfCronBuilderComponent } from '@decaf-ts/for-angular/cron';
import { I18nFakeLoader } from '../../../lib/i18n';
import { CronSelectorPage } from './cron-selector.page';

describe('CronSelectorPage', () => {
  let fixture: ComponentFixture<CronSelectorPage>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CronSelectorPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: I18nFakeLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CronSelectorPage);
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('creates and hosts the cron builder', () => {
    expect(fixture.componentInstance).toBeTruthy();
    expect(host.querySelector('ngx-decaf-cron-builder')).not.toBeNull();
    expect(host.querySelector('[data-testid="cron-selector-title"]')).not.toBeNull();
  });

  it('shows the initial medication cron', () => {
    expect(host.querySelector('[data-testid="cron-selector-current"] code')?.textContent?.trim()).toBe('0 9 * * *');
  });

  it('shows the expression emitted by the builder', () => {
    const builder = fixture.debugElement.children
      .flatMap((child) => child.queryAll((node) => node.componentInstance instanceof DcfCronBuilderComponent))
      .at(0)?.componentInstance as DcfCronBuilderComponent;
    expect(builder).toBeTruthy();

    builder.changeEvent.emit('30 8 * * 1');
    fixture.detectChanges();

    expect(host.querySelector('[data-testid="cron-selector-current"] code')?.textContent?.trim()).toBe('30 8 * * 1');
  });
});
