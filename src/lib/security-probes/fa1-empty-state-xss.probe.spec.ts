/**
 * SECURITY-REVIEW PROBE — SAA-1630 (Red Team Web Pentester).
 *
 * FA-1 runtime re-verification: empty-state search subtitle XSS protection.
 * The local implementation HTML-escapes `searchValue` via `escapeHtml` in
 * `src/lib/shared/helpers.ts` (including quotes) and binds through Angular's
 * sanitized `[innerHTML]`.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { NavController } from '@ionic/angular';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { ForAngularCommonModule } from '../for-angular-common.module';
import { I18nFakeLoader, I18nParser } from '../i18n';
import { DcfListComponent } from '../components/list/list.component';
import { DcfEmptyStateComponent } from '../components/empty-state/empty-state.component';
import { escapeHtml } from '../shared/helpers';

const navControllerMock = {
  navigateRoot: vi.fn(),
  navigateForward: vi.fn(),
  navigateBack: vi.fn(),
};

describe('[SAA-1630 PROBE] FA-1 empty-state search XSS re-verification', () => {
  let fixture: ComponentFixture<DcfEmptyStateComponent>;
  let translateService: TranslateService;

  beforeEach(async () => {
    (window as unknown as Record<string, unknown>)['__fa1Executed'] = false;
    await TestBed.configureTestingModule({
      imports: [
        ForAngularCommonModule,
        DcfEmptyStateComponent,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: I18nFakeLoader },
          parser: { provide: TranslateParser, useClass: I18nParser },
        }),
      ],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    }).compileComponents();
    translateService = TestBed.inject(TranslateService);
    translateService.setDefaultLang('en');
    await firstValueFrom(translateService.use('en'));
    fixture = TestBed.createComponent(DcfEmptyStateComponent);
  });

  it('unit: local shared escapeHtml neutralizes every HTML-significant character', () => {
    const payload = `<img src=x onerror=window.__fa1Executed=true>"'&<script>alert(1)</script>`;
    const escaped = escapeHtml(payload);
    expect(escaped).not.toContain('<');
    expect(escaped).not.toContain('>');
    expect(escaped).not.toContain('"');
    expect(escaped).not.toContain("'");
    expect(escaped).toContain('&lt;img');
    expect(escaped).toContain('&amp;');
    const probe = document.createElement('div');
    probe.innerHTML = `<p>${escaped}</p>`;
    expect(probe.querySelector('img')).toBeNull();
    expect(probe.querySelector('script')).toBeNull();
    expect(probe.querySelector('p')?.textContent).toContain(payload);
  });

  it.each([
    ['img-onerror', '<img src=x onerror=window.__fa1Executed=true>'],
    ['svg-onload', '<svg onload=window.__fa1Executed=true></svg>'],
    ['attr-breakout', '"><img src=x onerror=window.__fa1Executed=true>'],
    ['quote-breakout', "'><img src=x onerror=window.__fa1Executed=true>"],
    ['script-tag', '<script>window.__fa1Executed=true</script>'],
    [
      'svg-use-script',
      '<svg><use href="data:image/svg+xml;base64,PHN2Zz48c2NyaXB0PmFsZXJ0KDEpPC9zY3JpcHQ+PC9zdmc+#x"/></svg>',
    ],
  ])('payload %s does not execute through the subtitle sink', async (_name, payload) => {
    translateService.setTranslation('en', { 'No results for {0}': 'No results for {0}' }, true);
    fixture.componentRef.setInput('searchValue', payload);
    fixture.componentRef.setInput('subtitle', 'No results for {0}');
    fixture.detectChanges();
    await fixture.whenStable();

    const subtitleEl = fixture.debugElement.query(By.css('ngx-decaf-card-subtitle'));
    expect(subtitleEl).toBeTruthy();
    expect(subtitleEl.nativeElement.querySelector('img')).toBeNull();
    expect(subtitleEl.nativeElement.querySelector('script')).toBeNull();
    expect(subtitleEl.nativeElement.querySelector('svg')).toBeNull();
    expect(subtitleEl.nativeElement.querySelector('[onerror]')).toBeNull();
    expect((window as unknown as Record<string, unknown>)['__fa1Executed']).toBe(false);
    expect(subtitleEl.nativeElement.textContent).toContain(payload);
  });

  it('placeholder-literal and $-sequence payloads stay inert and literal', async () => {
    translateService.setTranslation('en', { 'No results for {0}': 'No results for {0}' }, true);
    fixture.componentRef.setInput('searchValue', '{0}');
    fixture.componentRef.setInput('subtitle', 'No results for {0}');
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('ngx-decaf-card-subtitle')).nativeElement.textContent).toContain(
      'No results for {0}'
    );

    fixture.componentRef.setInput('searchValue', "$&$'`${constructor}");
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('ngx-decaf-card-subtitle')).nativeElement.textContent).toContain(
      "$&$'`${constructor}"
    );
  });

  it('non-translatable title/subtitle interpolations strip markup and execute nothing', async () => {
    fixture.componentRef.setInput('translatable', false);
    fixture.componentRef.setInput('title', 'Title <img src=x onerror=window.__fa1Executed=true>');
    fixture.componentRef.setInput('subtitle', '<b>bold</b><script>window.__fa1Executed=true</script>');
    fixture.componentRef.setInput('searchValue', '');
    fixture.detectChanges();

    const titleEl = fixture.debugElement.query(By.css('ngx-decaf-card-title'));
    expect(titleEl.nativeElement.querySelector('img')).toBeNull();
    expect(titleEl.nativeElement.textContent).toContain('Title');

    const subtitleEl = fixture.debugElement.query(By.css('ngx-decaf-card-subtitle'));
    expect(subtitleEl.nativeElement.querySelector('script')).toBeNull();
    expect((window as unknown as Record<string, unknown>)['__fa1Executed']).toBe(false);
  });
});

describe('[SAA-1630 PROBE] FA-1 list searchbarEvent seeding chain', () => {
  let component: DcfListComponent<never>;
  let fixture: ComponentFixture<DcfListComponent<never>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ForAngularCommonModule,
        DcfListComponent,
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: I18nFakeLoader },
        }),
      ],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    })
      .overrideComponent(DcfListComponent, {
        set: {
          template: `
          <ion-list [lines]="lines()" #component>
            <ng-content></ng-content>
          </ion-list>
         `,
        },
      })
      .compileComponents();
    fixture = TestBed.createComponent(DcfListComponent<never>);
    component = fixture.componentInstance;
  });

  it('handleSearch CustomEvent seeds searchValue verbatim (escaped on subtitle read)', async () => {
    const payload = '<img src=x onerror=window.__fa1Executed=true>';
    fixture.componentRef.setInput('customSource', true);
    fixture.componentRef.setInput('data', []);
    fixture.detectChanges();
    await component.handleSearch(new CustomEvent('searchbarEvent', { detail: { value: payload } }));
    expect(component.searchValue).toBe(payload);
  });
});
