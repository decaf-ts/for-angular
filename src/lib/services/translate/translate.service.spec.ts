import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { I18nLoader } from '../../i18n';
import { NgxTranslateService } from './translate.service';

describe('NgxTranslateService', () => {
  let service: NgxTranslateService;
  let mockTranslateBackend: {
    instant: ReturnType<typeof vi.fn>;
    get: ReturnType<typeof vi.fn>;
    use: ReturnType<typeof vi.fn>;
    setFallbackLang: ReturnType<typeof vi.fn>;
    getCurrentLang: ReturnType<typeof vi.fn>;
  };

  describe('with TranslateService backend provided', () => {
    beforeEach(() => {
      mockTranslateBackend = {
        instant: vi.fn((key: string) => `translated:${key}`),
        get: vi.fn((key: string) => of(`translated:${key}`)),
        use: vi.fn(),
        setFallbackLang: vi.fn((lang: string) => of({ lang })),
        getCurrentLang: vi.fn(() => 'pt-BR'),
      };

      TestBed.configureTestingModule({
        providers: [NgxTranslateService, { provide: TranslateService, useValue: mockTranslateBackend }],
      });

      service = TestBed.inject(NgxTranslateService);
    });

    it('resolves instant translation through backend', () => {
      mockTranslateBackend.instant.mockReturnValueOnce('Bonjour');
      expect(service.instant('HELLO')).toBe('Bonjour');
      expect(mockTranslateBackend.instant).toHaveBeenCalledWith('HELLO', undefined);
    });

    it('resolves async translate through the observable get() backend', async () => {
      mockTranslateBackend.get.mockReturnValueOnce(of('Async Hello'));
      const result = await service.translate('HELLO', 'paramValue');
      expect(result).toBe('Async Hello');
      expect(mockTranslateBackend.get).toHaveBeenCalledWith('HELLO', { '0': 'paramValue' });
      expect(mockTranslateBackend.instant).not.toHaveBeenCalled();
    });

    it('retrieves translations via get()', async () => {
      const result = await service.get('TITLE');
      expect(result).toBe('translated:TITLE');
      expect(mockTranslateBackend.get).toHaveBeenCalledWith('TITLE', {});
    });

    it('delegates use() to backend', () => {
      service.use('es');
      expect(mockTranslateBackend.use).toHaveBeenCalledWith('es');
    });

    it('delegates setFallbackLang() to backend', async () => {
      const res = await new Promise((resolve) => {
        service.setFallbackLang('en').subscribe(resolve);
      });
      expect(res).toEqual({ lang: 'en' });
      expect(mockTranslateBackend.setFallbackLang).toHaveBeenCalledWith('en');
    });

    it('returns current language from backend', () => {
      expect(service.getCurrentLang()).toBe('pt-BR');
    });

    it('returns cached translations for active language', () => {
      I18nLoader.cache['pt-BR'] = { HELLO: 'Olá' };
      expect(service.getOnCache()).toEqual({ HELLO: 'Olá' });
      delete I18nLoader.cache['pt-BR'];
    });
  });

  describe('without TranslateService backend (fallback mode)', () => {
    let fallbackService: NgxTranslateService;

    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [NgxTranslateService],
      });
      fallbackService = TestBed.inject(NgxTranslateService);
    });

    it('falls back to raw key when instant() has no backend', () => {
      expect(fallbackService.instant('RAW_KEY')).toBe('RAW_KEY');
    });

    it('falls back to raw key when translate() has no backend', async () => {
      const result = await fallbackService.translate('ASYNC_KEY');
      expect(result).toBe('ASYNC_KEY');
    });

    it('falls back to raw key when get() has no backend', async () => {
      const result = await fallbackService.get('GET_KEY');
      expect(result).toBe('GET_KEY');
    });

    it('defaults getCurrentLang to en when no backend is configured', () => {
      expect(fallbackService.getCurrentLang()).toBe('en');
    });

    it('returns empty observable from setFallbackLang when no backend is configured', async () => {
      const result = await new Promise((resolve) => {
        fallbackService.setFallbackLang('fr').subscribe(resolve);
      });
      expect(result).toEqual({});
    });
  });
});
