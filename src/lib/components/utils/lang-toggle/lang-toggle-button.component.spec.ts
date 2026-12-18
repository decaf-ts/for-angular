import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { By } from '@angular/platform-browser';
import { DcfLangToggleButtonComponent } from './lang-toggle-button.component';
import { NgxStorage } from '../../../storage/NgxStorage';

describe('DcfLangToggleButtonComponent', () => {
  let component: DcfLangToggleButtonComponent;
  let fixture: ComponentFixture<DcfLangToggleButtonComponent>;
  let translateService: TranslateService;

  beforeEach(async () => {
    localStorage.clear();
    await NgxStorage.initialize({
      driver: {
        get: async (key: string) => localStorage.getItem(key),
        set: async (key: string, value: string) => localStorage.setItem(key, value),
        remove: async (key: string) => localStorage.removeItem(key),
        clear: async () => localStorage.clear(),
      },
    });
    await TestBed.configureTestingModule({
      // ngx-decaf-dropdown extends DcfBaseDirective, which injects NgxRouterService ->
      // ActivatedRoute; provideRouter satisfies that DI chain (same pattern as
      // header.component.spec.ts).
      providers: [provideRouter([])],
      imports: [TranslateModule.forRoot(), DcfLangToggleButtonComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfLangToggleButtonComponent);
    component = fixture.componentInstance;
    translateService = TestBed.inject(TranslateService);
    translateService.setTranslation('en', { header: 'Header' }, true);
    translateService.setTranslation('pt', { header: 'Cabeçalho' }, true);
    translateService.use('en');
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('creates the lang toggle button component', () => {
    expect(component).toBeTruthy();
  });

  it('renders the icon-only mode by default and the label in full mode', () => {
    const button = fixture.debugElement.query(By.css('ngx-decaf-button'));
    expect(component.mode()).toBe('icon');
    expect(button.nativeElement.textContent).not.toContain('English');

    fixture.componentRef.setInput('mode', 'full');
    fixture.detectChanges();
    expect(button.nativeElement.textContent).toContain('English');
  });

  it('opens and closes the dropdown on button clicks', () => {
    const button = fixture.debugElement.query(By.css('ngx-decaf-button'));
    button.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('ngx-decaf-dropdown-item'))).toBeTruthy();

    button.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('ngx-decaf-dropdown-item'))).toBeFalsy();
  });

  it('switches the active language and persists the choice', async () => {
    const button = fixture.debugElement.query(By.css('ngx-decaf-button'));
    button.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    const items = fixture.debugElement.queryAll(By.css('ngx-decaf-dropdown-item'));
    const ptItem = items[1];
    ptItem.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    expect(translateService.currentLang).toBe('pt');
    await vi.waitFor(() => expect(localStorage.getItem('dcf-lang')).toBe('pt'));
    expect(fixture.debugElement.query(By.css('ngx-decaf-dropdown-item'))).toBeFalsy();
  });

  it('marks the active language and ignores re-selecting it', () => {
    const button = fixture.debugElement.query(By.css('ngx-decaf-button'));
    button.nativeElement.querySelector('button').click();
    fixture.detectChanges();

    const items = fixture.debugElement.queryAll(By.css('ngx-decaf-dropdown-item'));
    expect(items[0].componentInstance.className()).toContain('font-medium');

    translateService.use('en');
    component.selectLanguage('en');
    expect(translateService.currentLang).toBe('en');
  });

  it('defaults the language list to English and Portuguese', () => {
    expect(component.languages().map((l) => l.code)).toEqual(['en', 'pt']);
  });

  it('toggle carries aria-expanded reflecting the dropdown state (C33/A16)', () => {
    const inner = fixture.debugElement.query(By.css('ngx-decaf-button button')).nativeElement as HTMLElement;
    expect(inner.getAttribute('aria-expanded')).toBe('false');

    inner.click();
    fixture.detectChanges();
    expect(inner.getAttribute('aria-expanded')).toBe('true');

    inner.click();
    fixture.detectChanges();
    expect(inner.getAttribute('aria-expanded')).toBe('false');
  });
  it('persists rapid language changes in order without delaying the translation switch', async () => {
    let releaseFirstWrite: () => void = () => undefined;
    const firstWrite = new Promise<void>((resolve) => {
      releaseFirstWrite = resolve;
    });
    let stored: string | null = null;
    const writes: string[] = [];
    await NgxStorage.initialize({
      driver: {
        get: async () => stored,
        set: async (_key: string, value: string) => {
          writes.push(value);
          if (writes.length === 1) await firstWrite;
          stored = value;
        },
        remove: async () => undefined,
        clear: async () => undefined,
      },
    });
    const portuguese = component.selectLanguage('pt');
    const english = component.selectLanguage('en');
    expect(translateService.currentLang).toBe('en');
    await vi.waitFor(() => expect(writes).toEqual(['pt']));
    releaseFirstWrite();
    await Promise.all([portuguese, english]);
    expect(stored).toBe('en');
    expect(writes).toEqual(['pt', 'en']);
  });

  it('DcfLangToggleButtonComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
    const leaves: string[][] = [];
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        leaves.push(path);
        return;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
      }
    };
    walk(defaults, []);
    expect(leaves.length).toBeGreaterThan(0);
    const valueAt = (source: unknown, path: string[]): unknown =>
      path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
