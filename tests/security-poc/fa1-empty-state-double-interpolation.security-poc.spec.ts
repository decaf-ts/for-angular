import { Component, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import {
  TranslateLoader,
  TranslateModule,
  TranslateParser,
  TranslatePipe,
  TranslateService,
  Translation,
} from '@ngx-translate/core';
import { firstValueFrom, Observable, of } from 'rxjs';
import { vi } from 'vitest';
import { DcfEmptyStateComponent } from '../../src/lib/components/empty-state/empty-state.component';
import { ForAngularCommonModule } from '../../src/lib/for-angular-common.module';
import { I18nParser } from '../../src/lib/i18n';
import realEnTranslations from '../../src/lib/i18n/data/en.json';
import { escapeHtml } from '../../src/lib/shared/helpers';

const navControllerMock = {
  navigateRoot: vi.fn(),
  navigateForward: vi.fn(),
  navigateBack: vi.fn(),
};

class RealTranslationLoader implements TranslateLoader {
  getTranslation(): Observable<Translation> {
    return of(realEnTranslations as Translation);
  }
}

@Component({
  standalone: true,
  imports: [DcfEmptyStateComponent, TranslatePipe],
  template: `
    <ngx-decaf-empty-state
      [translatable]="true"
      [title]="'component.list.search.title' | translate"
      [subtitle]="'component.list.search.subtitle' | translate: { '0': searchValueEscaped }"
      [searchValue]="searchValue"
    />
  `,
})
class ListSearchingBranchHost {
  @Input() searchValue = '';
  get searchValueEscaped(): string {
    return escapeHtml(this.searchValue);
  }
}

describe('[SECURITY-POC] CF-1 empty-state search subtitle XSS (double interpolation)', () => {
  let fixture: ComponentFixture<ListSearchingBranchHost>;
  let host: ListSearchingBranchHost;
  let translateService: TranslateService;

  const PAYLOAD_IMG = '<img src=x onerror="void 0" data-poc="cf1">';
  const PAYLOAD_SCRIPT = '<script data-poc="cf1">window.__POC_CF1_HIT__ = true;</script>';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ForAngularCommonModule,
        DcfEmptyStateComponent,
        ListSearchingBranchHost,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: RealTranslationLoader },
          parser: { provide: TranslateParser, useClass: I18nParser },
        }),
      ],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    }).compileComponents();

    translateService = TestBed.inject(TranslateService);
    translateService.setDefaultLang('en');
    await firstValueFrom(translateService.use('en'));
    fixture = TestBed.createComponent(ListSearchingBranchHost);
    host = fixture.componentInstance;
  });

  it('upstream translate interpolates the RAW payload into the production template', () => {
    const interpolated = translateService.instant('component.list.search.subtitle', {
      '0': PAYLOAD_IMG,
    });
    expect(interpolated).toBe('You searched for: <span class="font-bold">' + PAYLOAD_IMG + '</span>');
  });

  it('ngx-translate returns an already-interpolated (non-key) subtitle VERBATIM and discards the escaped param', async () => {
    const poisoned = translateService.instant('component.list.search.subtitle', { '0': PAYLOAD_IMG });
    const result = await firstValueFrom(translateService.get(poisoned, { '0': escapeHtml(PAYLOAD_IMG) }));
    expect(result).toBe(poisoned);
    expect(result).not.toContain('&lt;');
  });

  it('R2-1 FIXED: real list searching-branch wiring renders <img onerror> payload as literal text', async () => {
    host.searchValue = PAYLOAD_IMG;
    fixture.detectChanges();
    const emptyState = fixture.debugElement.query(By.css('ngx-decaf-empty-state'))
      .componentInstance as DcfEmptyStateComponent;
    await emptyState.ngOnInit();
    fixture.detectChanges();

    const p = fixture.debugElement.query(By.css('ngx-decaf-card-subtitle p'));
    expect(p).toBeTruthy();
    expect(p.nativeElement.querySelector('span.font-bold')).toBeTruthy();

    const injected = p.nativeElement.querySelector('img[data-poc="cf1"]');
    expect(injected).toBeNull();
    expect(p.nativeElement.textContent).toContain(PAYLOAD_IMG);
    expect((window as unknown as Record<string, unknown>)['__POC_CF1_HIT__']).toBeUndefined();
  });

  it('R2-1 FIXED: a <script> element does not survive the trusted sink on the real wiring', async () => {
    host.searchValue = PAYLOAD_SCRIPT;
    fixture.detectChanges();
    const emptyState = fixture.debugElement.query(By.css('ngx-decaf-empty-state'))
      .componentInstance as DcfEmptyStateComponent;
    await emptyState.ngOnInit();
    fixture.detectChanges();

    const p = fixture.debugElement.query(By.css('ngx-decaf-card-subtitle p'));
    expect(p.nativeElement.querySelector('script[data-poc="cf1"]')).toBeNull();
    expect((window as unknown as Record<string, unknown>)['__POC_CF1_HIT__']).toBeUndefined();
  });

  it('CONTROL: KEY-shape subtitle is neutralized — escape path holds', async () => {
    const componentFixture = TestBed.createComponent(DcfEmptyStateComponent);
    componentFixture.componentRef.setInput('translatable', true);
    componentFixture.componentRef.setInput('searchValue', PAYLOAD_IMG);
    componentFixture.componentRef.setInput('subtitle', 'component.list.search.subtitle');
    await componentFixture.componentInstance.ngOnInit();
    componentFixture.detectChanges();

    const span = componentFixture.nativeElement.querySelector('ngx-decaf-card-subtitle span') as HTMLElement;
    expect(span).toBeTruthy();
    expect(span.querySelector('img')).toBeNull();
    expect(span.querySelector('[onerror]')).toBeNull();
    expect(span.textContent).toContain(PAYLOAD_IMG);
    expect(span.innerHTML).toContain('&lt;img');
  });
});
