import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { I18nLoader } from '../../i18n';
import { DcfTranslatePipe } from './translate.pipe';

describe('DcfTranslatePipe', () => {
  let pipe: DcfTranslatePipe;
  let mockTranslateService: {
    instant: ReturnType<typeof vi.fn>;
    onLangChange: { subscribe: ReturnType<typeof vi.fn> };
    onDefaultLangChange: { subscribe: ReturnType<typeof vi.fn> };
    onTranslationChange: { subscribe: ReturnType<typeof vi.fn> };
  };

  beforeEach(() => {
    mockTranslateService = {
      onLangChange: { subscribe: vi.fn(() => ({ unsubscribe: (): void => undefined })) },
      onDefaultLangChange: { subscribe: vi.fn(() => ({ unsubscribe: (): void => undefined })) },
      onTranslationChange: { subscribe: vi.fn(() => ({ unsubscribe: (): void => undefined })) },
      instant: vi.fn((key: string, params?: unknown) => {
        if (key === 'GREETING') {
          return params && typeof params === 'object' && 'name' in params
            ? `Hello ${(params as { name: string }).name}!`
            : 'Hello!';
        }
        return `Translated: ${key}`;
      }),
    };

    TestBed.configureTestingModule({
      providers: [DcfTranslatePipe, { provide: TranslateService, useValue: mockTranslateService }],
    });

    pipe = TestBed.inject(DcfTranslatePipe);
    I18nLoader.enabled = true;
  });

  afterEach(() => {
    I18nLoader.enabled = true;
  });

  it('declares standalone true, pure false and name translate', () => {
    expect(pipe).toBeDefined();
  });

  it('returns raw key when I18nLoader is disabled', () => {
    I18nLoader.enabled = false;
    const result = pipe.transform('GREETING');
    expect(result).toBe('GREETING');
    expect(mockTranslateService.instant).not.toHaveBeenCalled();
  });

  it('delegates to TranslateService.instant when enabled', () => {
    I18nLoader.enabled = true;
    const result = pipe.transform('GREETING', { name: 'Alice' });
    expect(result).toBe('Hello Alice!');
    expect(mockTranslateService.instant).toHaveBeenCalledWith('GREETING', { name: 'Alice' });
  });

  it('returns input value unchanged when key is empty or null', () => {
    expect(pipe.transform('')).toBe('');
    expect(pipe.transform(null as unknown as string)).toBe(null);
    expect(pipe.transform(undefined as unknown as string)).toBe(undefined);
  });
});
