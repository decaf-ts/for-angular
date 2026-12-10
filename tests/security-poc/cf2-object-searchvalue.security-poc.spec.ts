import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular';
import { firstValueFrom, Observable, of } from 'rxjs';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService, Translation } from '@ngx-translate/core';
import { vi } from 'vitest';
import { DcfEmptyStateComponent } from '../../src/lib/components/empty-state/empty-state.component';
import { ForAngularCommonModule } from '../../src/lib/for-angular-common.module';
import { I18nParser } from '../../src/lib/i18n';
import realEnTranslations from '../../src/lib/i18n/data/en.json';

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

describe('[SECURITY-POC] CF-2 object searchValue init rejection — R2-2 REMEDIATED', () => {
  let componentFixture: ComponentFixture<DcfEmptyStateComponent>;
  let component: DcfEmptyStateComponent;
  let translateService: TranslateService;

  const URL_DERIVED_OBJECT_SEARCH_VALUE = {
    query: [{ index: 'name', condition: 'Contains', value: 'foo' }],
    sort: { value: 'name', direction: 'ASC' },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ForAngularCommonModule,
        DcfEmptyStateComponent,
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
    componentFixture = TestBed.createComponent(DcfEmptyStateComponent);
    component = componentFixture.componentInstance;
  });

  it('R2-2 FIXED: object searchValue (URL-derived filter shape) initializes without rejection', async () => {
    componentFixture.componentRef.setInput('searchValue', URL_DERIVED_OBJECT_SEARCH_VALUE as unknown as string);
    componentFixture.componentRef.setInput('subtitle', 'component.list.search.subtitle');
    componentFixture.componentRef.setInput('translatable', true);
    await expect(component.ngOnInit()).resolves.toBeUndefined();
    componentFixture.detectChanges();
    const span = componentFixture.nativeElement.querySelector('ngx-decaf-card-subtitle span') as HTMLElement | null;
    expect(span?.innerHTML).toBeDefined();
  });

  it('R2-2 FIXED: empty object searchValue no longer breaks initialization (truthy object)', async () => {
    componentFixture.componentRef.setInput('searchValue', {} as unknown as string);
    await expect(component.ngOnInit()).resolves.toBeUndefined();
  });

  it('CONTROL: string searchValue initializes normally and escapes the search subtitle', async () => {
    componentFixture.componentRef.setInput('searchValue', 'f<oo');
    componentFixture.componentRef.setInput('subtitle', 'component.list.search.subtitle');
    componentFixture.componentRef.setInput('translatable', true);
    await expect(component.ngOnInit()).resolves.toBeUndefined();
    componentFixture.detectChanges();
    const span = componentFixture.nativeElement.querySelector('ngx-decaf-card-subtitle span') as HTMLElement | null;
    expect(span?.innerHTML).toContain('f&lt;oo');
  });
});
