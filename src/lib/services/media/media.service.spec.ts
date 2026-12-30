import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { SecurityContext } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { of } from 'rxjs';
import { AngularEngineKeys, WindowColorSchemes } from '../../shared/constants';
import { NgxMediaService } from './media.service';
import { NgxStorage } from '../../storage/NgxStorage';

describe('NgxMediaService', () => {
  const darkClass = AngularEngineKeys.DARK_PALETTE_CLASS;
  let matchMediaListener: ((e: MediaQueryListEvent) => void) | null = null;
  let matchesDark = true;

  beforeEach(async () => {
    matchesDark = true;
    matchMediaListener = null;
    localStorage.clear();
    await NgxStorage.initialize({
      driver: {
        get: async (key: string) => localStorage.getItem(key),
        set: async (key: string, value: string) => localStorage.setItem(key, value),
        remove: async (key: string) => localStorage.removeItem(key),
        clear: async () => localStorage.clear(),
      },
    });
    document.documentElement.classList.add('has-dark-mode');
    document.documentElement.classList.remove(darkClass);
    // loadSvg's fetched branch requires an HttpClient; a stub satisfies DI and each test
    // spies over `get` with its own response.
    TestBed.configureTestingModule({ providers: [{ provide: HttpClient, useValue: { get: vi.fn() } }] });
    // Module-level static leaks across spec files on the same worker: force the opt-out base.
    (NgxMediaService as unknown as { darkModeAllowed: boolean })['darkModeAllowed'] = false;

    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => {
      return {
        matches: matchesDark,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn((event: string, callback: (e: MediaQueryListEvent) => void) => {
          if (event === 'change') matchMediaListener = callback;
        }),
        removeEventListener: vi.fn((event: string) => {
          if (event === 'change') matchMediaListener = null;
        }),
        dispatchEvent: vi.fn(),
      } as unknown as MediaQueryList;
    });
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('has-dark-mode', darkClass);
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('without provideDecafDarkMode (opt-in contract)', () => {
    it('resolves to LIGHT and never follows prefers-color-scheme', async () => {
      matchesDark = true; // system says dark — the opt-out gate must ignore it
      const service = TestBed.inject(NgxMediaService);
      expect(service.getColorScheme()).toBe(WindowColorSchemes.light);
      expect(service.isDark()).toBe(false);
      expect(service.isDarkModeSignal()).toBe(false);
      expect(document.documentElement.classList.contains(darkClass)).toBe(false);

      // The prefers-color-scheme listener is never wired without the opt-in.
      if (matchMediaListener) matchMediaListener({ matches: false } as MediaQueryListEvent);
      await vi.waitFor(() => expect(service.getColorScheme()).toBe(WindowColorSchemes.light));
    });

    it('stored preference still applies (storage precedes the opt-in gate)', async () => {
      localStorage.setItem(NgxMediaService.STORAGE_THEME_KEY, WindowColorSchemes.dark);
      const service = TestBed.inject(NgxMediaService);
      await service.initTheme();
      expect(service.getColorScheme()).toBe(WindowColorSchemes.dark);
      expect(service.isDark()).toBe(true);
      expect(document.documentElement.classList.contains(darkClass)).toBe(true);
    });

    it('initTheme explicit default still applies without the opt-in', async () => {
      const service = TestBed.inject(NgxMediaService);
      await service.initTheme(WindowColorSchemes.dark);
      expect(service.getColorScheme()).toBe(WindowColorSchemes.dark);
      expect(document.documentElement.classList.contains(darkClass)).toBe(true);
    });

    it('toggleDarkMode works from the LIGHT base and persists', async () => {
      const service = TestBed.inject(NgxMediaService);
      expect(service.toggleDarkMode()).toBe(WindowColorSchemes.dark);
      expect(await service.getStoredColorScheme()).toBe(WindowColorSchemes.dark);
      expect(document.documentElement.classList.contains(darkClass)).toBe(true);
      expect(service.toggleDarkMode()).toBe(WindowColorSchemes.light);
      expect(await service.getStoredColorScheme()).toBe(WindowColorSchemes.light);
    });
  });

  describe('with provideDecafDarkMode (allowDarkMode opt-in)', () => {
    beforeEach(() => {
      NgxMediaService.allowDarkMode();
    });

    it('follows the system preference when nothing is stored', async () => {
      matchesDark = true;
      const service = TestBed.inject(NgxMediaService);
      expect(service.getColorScheme()).toBe(WindowColorSchemes.dark);
      // Mirrors what the provideDecafDarkMode initializer does after construction.
      await service.initTheme();
      expect(document.documentElement.classList.contains(darkClass)).toBe(true);

      // A fresh application (new injector) constructed while the system is light resolves light.
      matchesDark = false;
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [TranslateModule.forRoot()],
        providers: [{ provide: HttpClient, useValue: { get: vi.fn() } }],
      });
      const lightService = TestBed.inject(NgxMediaService);
      expect(lightService.getColorScheme()).toBe(WindowColorSchemes.light);
    });

    it('colorSchemeObserver toggles the dark palette class only while the caller is subscribed', async () => {
      const service = TestBed.inject(NgxMediaService);
      const element = document.createElement('div');

      const observer = service.colorSchemeObserver(element);
      expect(element.classList.contains(darkClass)).toBe(false);

      const subscription = observer.subscribe();
      expect(element.classList.contains(darkClass)).toBe(true);

      subscription.unsubscribe();
      expect(subscription.closed).toBe(true);
    });

    it('toggles dark mode and persists preference to localStorage', async () => {
      matchesDark = false; // start light even with the opt-in
      const service = TestBed.inject(NgxMediaService);
      expect(service.getColorScheme()).toBe(WindowColorSchemes.light);

      expect(service.toggleDarkMode()).toBe(WindowColorSchemes.dark);
      expect(await service.getStoredColorScheme()).toBe(WindowColorSchemes.dark);
      expect(document.documentElement.classList.contains(darkClass)).toBe(true);

      expect(service.toggleDarkMode()).toBe(WindowColorSchemes.light);
      expect(await service.getStoredColorScheme()).toBe(WindowColorSchemes.light);
    });

    it('reacts to system preference change only if no storage preference is set', async () => {
      const service = TestBed.inject(NgxMediaService);
      expect(service.getColorScheme()).toBe(WindowColorSchemes.dark);

      if (matchMediaListener) matchMediaListener({ matches: false } as MediaQueryListEvent);
      await vi.waitFor(() => expect(service.getColorScheme()).toBe(WindowColorSchemes.light));

      await service.setColorScheme(WindowColorSchemes.dark);
      expect(service.getColorScheme()).toBe(WindowColorSchemes.dark);

      if (matchMediaListener) matchMediaListener({ matches: false } as MediaQueryListEvent);
      expect(service.getColorScheme()).toBe(WindowColorSchemes.dark);
    });

    it('clears stored preference when setting color scheme to system', async () => {
      const service = TestBed.inject(NgxMediaService);
      await service.setColorScheme(WindowColorSchemes.dark);
      expect(await service.getStoredColorScheme()).toBe(WindowColorSchemes.dark);

      matchesDark = false;
      await service.setColorScheme('system');
      expect(await service.getStoredColorScheme()).toBeNull();
      expect(service.getColorScheme()).toBe(WindowColorSchemes.light);
    });

    it('initTheme applies the default scheme when provided', async () => {
      matchesDark = false;
      const service = TestBed.inject(NgxMediaService);
      await service.initTheme(WindowColorSchemes.dark);
      expect(service.getColorScheme()).toBe(WindowColorSchemes.dark);
      expect(document.documentElement.classList.contains('has-dark-mode')).toBe(true);
      expect(document.documentElement.classList.contains(darkClass)).toBe(true);
    });
  });

  it('does not overwrite an explicit theme while stored preference is still loading', async () => {
    let resolveStored: (value: string) => void = () => undefined;
    const pendingRead = new Promise<string>((resolve) => {
      resolveStored = resolve;
    });
    await NgxStorage.initialize({
      driver: {
        get: () => pendingRead,
        set: async () => undefined,
        remove: async () => undefined,
        clear: async () => undefined,
      },
    });
    const service = TestBed.inject(NgxMediaService);
    await service.setColorScheme(WindowColorSchemes.light);
    resolveStored(WindowColorSchemes.dark);
    await pendingRead;
    await Promise.resolve();
    expect(service.getColorScheme()).toBe(WindowColorSchemes.light);
    expect(document.documentElement.classList.contains(darkClass)).toBe(false);
  });

  it('persists rapid theme changes in order while applying each choice immediately', async () => {
    let releaseFirstWrite: () => void = () => undefined;
    const firstWrite = new Promise<void>((resolve) => {
      releaseFirstWrite = resolve;
    });
    let stored: string | null = null;
    const operations: string[] = [];
    await NgxStorage.initialize({
      driver: {
        get: async () => stored,
        set: async (_key: string, value: string) => {
          operations.push(value);
          if (operations.length === 1) await firstWrite;
          stored = value;
        },
        remove: async () => {
          operations.push('remove');
          stored = null;
        },
        clear: async () => undefined,
      },
    });
    const service = TestBed.inject(NgxMediaService);
    const dark = service.setColorScheme(WindowColorSchemes.dark);
    const clearing = service.clearStoredColorScheme();
    const light = service.setColorScheme(WindowColorSchemes.light);
    expect(service.getColorScheme()).toBe(WindowColorSchemes.light);
    const preference = service.getStoredColorScheme();
    await vi.waitFor(() => expect(operations).toEqual([WindowColorSchemes.dark]));
    releaseFirstWrite();
    await Promise.all([dark, clearing, light]);
    expect(await preference).toBe(WindowColorSchemes.light);
    expect(operations).toEqual([WindowColorSchemes.dark, 'remove', WindowColorSchemes.light]);
  });

  it('keeps the latest system event when preference reads resolve out of order', async () => {
    NgxMediaService.allowDarkMode();
    const service = TestBed.inject(NgxMediaService);
    await service.initTheme();
    let resolveFirst: (value: null) => void = () => undefined;
    let resolveSecond: (value: null) => void = () => undefined;
    const firstRead = new Promise<null>((resolve) => {
      resolveFirst = resolve;
    });
    const secondRead = new Promise<null>((resolve) => {
      resolveSecond = resolve;
    });
    const read = vi.spyOn(NgxStorage, 'get').mockReturnValueOnce(firstRead).mockReturnValueOnce(secondRead);
    if (matchMediaListener) {
      matchMediaListener({ matches: false } as MediaQueryListEvent);
      matchMediaListener({ matches: true } as MediaQueryListEvent);
    }
    await vi.waitFor(() => expect(read).toHaveBeenCalledTimes(2));
    resolveSecond(null);
    await secondRead;
    resolveFirst(null);
    await firstRead;
    await Promise.resolve();
    await Promise.resolve();
    expect(service.getColorScheme()).toBe(WindowColorSchemes.dark);
  });

  describe('loadSvg', () => {
    it('keeps only internal href and xlink references', () => {
      const service = TestBed.inject(NgxMediaService);
      const target = document.createElement('div');
      const values = ['https://evil.example/x', '//host/x', '/local.svg', '#grad1', '  #grad1'];
      for (const attribute of ['href', 'xlink:href']) {
        for (const value of values) {
          service
            .loadSvg(`<svg xmlns:xlink="http://www.w3.org/1999/xlink"><use ${attribute}="${value}"/></svg>`, target)
            .subscribe();
          expect(target.querySelector('use')?.getAttribute(attribute)).toBe(
            value.trim().startsWith('#') ? value : null
          );
        }
      }
      service
        .loadSvg(
          '<svg xmlns:xlink="http://www.w3.org/1999/xlink"><use xlink:href="#sym"/><a href="#top"/></svg>',
          target
        )
        .subscribe();
      expect(target.querySelector('use')?.getAttribute('xlink:href')).toBe('#sym');
      expect(target.querySelector('a')?.getAttribute('href')).toBe('#top');
    });

    it('rejects network-path and backslash paths without fetching, while allowing supported paths', () => {
      const service = TestBed.inject(NgxMediaService);
      const sanitizer = TestBed.inject(DomSanitizer);
      const get = vi.spyOn(TestBed.inject(HttpClient), 'get').mockReturnValue(of('<svg/>'));
      for (const path of ['\\\\host/a.svg', '//host/a.svg']) {
        service.loadSvg(path).subscribe((result) => expect(sanitizer.sanitize(SecurityContext.HTML, result)).toBe(''));
        expect(get).not.toHaveBeenCalled();
      }
      for (const path of ['/assets/a.svg', 'assets/a.svg', 'https://example.com/a.svg']) {
        service.loadSvg(path).subscribe();
        expect(get).toHaveBeenCalledWith(path, { responseType: 'text' });
      }
    });

    it('sanitizes and returns direct SVG markup without HTTP request', () => {
      const service = TestBed.inject(NgxMediaService);
      const target = document.createElement('div');
      const svgString = '<svg viewBox="0 0 24 24"><path d="M0 0h24v24H0z"/></svg>';

      let result: unknown;
      service.loadSvg(svgString, target).subscribe((val) => {
        result = val;
      });

      expect(result).toBeDefined();
      expect(target.querySelector('svg')).not.toBeNull();
      expect(target.innerHTML).toContain('<path');
    });

    it('svg hostile members removed: raw-markup and fetched branches, table-driven (C3)', () => {
      const service = TestBed.inject(NgxMediaService);
      const cases = [
        {
          name: '<script>',
          input: '<svg><circle r="1"/><script>alert(1)</script></svg>',
          verify: (target: HTMLElement) => {
            expect(target.querySelector('circle')).toBeTruthy();
            expect(target.querySelector('script')).toBeNull();
          },
        },
        {
          name: '<style> element and style attribute',
          input:
            '<svg><style>circle{background:url(//attacker)}</style><circle style="fill:url(//x)" r="1"/><rect width="1" height="1"/></svg>',
          verify: (target: HTMLElement) => {
            expect(target.querySelector('circle')).toBeTruthy();
            expect(target.querySelector('style')).toBeNull();
            expect(target.querySelector('circle')?.getAttribute('style')).toBeNull();
          },
        },
        {
          name: '<foreignObject>',
          input: '<svg><circle r="1"/><foreignObject><div>hostile</div></foreignObject></svg>',
          verify: (target: HTMLElement) => {
            expect(target.querySelector('circle')).toBeTruthy();
            expect(target.querySelector('foreignObject')).toBeNull();
            expect(target.querySelector('foreignobject')).toBeNull();
          },
        },
        {
          name: 'on* attributes',
          input: '<svg onload="alert(1)"><circle onload="x()" r="1"/></svg>',
          verify: (target: HTMLElement) => {
            expect(target.querySelector('circle')).toBeTruthy();
            expect(target.innerHTML).not.toContain('onload');
          },
        },
        {
          name: 'javascript: / data: hrefs',
          input:
            '<svg><a href="javascript:alert(1)"><circle r="1"/></a><use xlink:href="data:image/svg+xml,..." xmlns:xlink="http://www.w3.org/1999/xlink"/></svg>',
          verify: (target: HTMLElement) => {
            expect(target.querySelector('circle')).toBeTruthy();
            expect(target.innerHTML).not.toContain('javascript:');
            expect(target.innerHTML).not.toContain('data:');
          },
        },
        {
          name: 'obfuscated schemes',
          input:
            '<svg><a href="java&#10;script:alert(1)"><circle r="1"/></a><a href="  JaVaScRiPt:alert(2)"><rect width="1" height="1"/></a></svg>',
          verify: (target: HTMLElement) => {
            expect(target.querySelector('circle')).toBeTruthy();
            expect(target.innerHTML).not.toContain('alert(1)');
            expect(target.innerHTML).not.toContain('alert(2)');
          },
        },
        {
          name: 'iframe/embed/object/meta breakout elements',
          input:
            '<svg><iframe srcdoc="x"></iframe><embed src="x"/><object data="x"></object><meta charset="utf-8"/><rect width="1" height="1"/></svg>',
          verify: (target: HTMLElement) => {
            expect(target.querySelector('rect')).toBeTruthy();
            expect(target.querySelector('iframe')).toBeNull();
            expect(target.querySelector('embed')).toBeNull();
            expect(target.querySelector('object')).toBeNull();
            expect(target.querySelector('meta')).toBeNull();
          },
        },
        {
          name: 'formaction attribute',
          input: '<svg><circle r="1" formaction="javascript:alert(1)"/></svg>',
          verify: (target: HTMLElement) => {
            expect(target.querySelector('circle')).toBeTruthy();
            expect(target.querySelector('circle')?.hasAttribute('formaction')).toBe(false);
          },
        },
      ];

      for (const c of cases) {
        // Raw-markup branch: any caller string containing <svg must not bypass the sanitizer.
        const rawTarget = document.createElement('div');
        service.loadSvg(c.input, rawTarget).subscribe();
        c.verify(rawTarget);

        // Fetched branch: spy over the injected HttpClient so loadSvg takes the HTTP path.
        const http = TestBed.inject(HttpClient);
        vi.spyOn(http, 'get').mockReturnValue(of(c.input));
        const fetchedTarget = document.createElement('div');
        service.loadSvg('/hostile.svg', fetchedTarget).subscribe();
        c.verify(fetchedTarget);
      }
    });

    it('svg scheme obfuscation vectors removed from href and xlink:href', () => {
      const service = TestBed.inject(NgxMediaService);
      const obfuscationCases = [
        '<svg><a href="java&#10;script:alert(1)"><circle r="1"/></a></svg>',
        '<svg><a href="  JaVaScRiPt:alert(1)"><circle r="1"/></a></svg>',
        '<svg xmlns:xlink="http://www.w3.org/1999/xlink"><use xlink:href="java&#10;script:alert(1)"><circle r="1"/></use></svg>',
        '<svg xmlns:xlink="http://www.w3.org/1999/xlink"><use xlink:href="vbscript:alert(1)"><circle r="1"/></use></svg>',
        '<svg><a href="da&#x09;ta:image/svg+xml,..."><circle r="1"/></a></svg>',
      ];
      for (const input of obfuscationCases) {
        const target = document.createElement('div');
        service.loadSvg(input, target).subscribe();
        expect(target.querySelector('circle')).toBeTruthy();
        const elements = Array.from(target.querySelectorAll('*'));
        for (const el of elements) {
          expect(el.getAttribute('href') ?? '').not.toMatch(/javascript:|vbscript:|data:/i);
          expect(el.getAttribute('xlink:href') ?? '').not.toMatch(/javascript:|vbscript:|data:/i);
        }
      }
    });

    it('svg sprite shape preserved element-for-element (C4)', () => {
      const service = TestBed.inject(NgxMediaService);
      const spriteSvg =
        '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="grad"><stop offset="0" stop-color="#fff"/></linearGradient></defs><symbol id="a" viewBox="0 0 20 20"><path d="M0 0" fill="none" stroke="black"/></symbol><use href="#a"/></svg>';
      const target = document.createElement('div');
      service.loadSvg(spriteSvg, target).subscribe();

      const symbolEl = target.querySelector('symbol');
      const pathEl = target.querySelector('path');
      const useEl = target.querySelector('use');
      expect(symbolEl).toBeTruthy();
      expect(symbolEl?.getAttribute('id')).toBe('a');
      expect(pathEl).toBeTruthy();
      expect(pathEl?.getAttribute('d')).toBe('M0 0');
      expect(useEl).toBeTruthy();

      const inputDoc = new DOMParser().parseFromString(spriteSvg, 'image/svg+xml');
      const inputElements = [inputDoc.documentElement, ...Array.from(inputDoc.documentElement.querySelectorAll('*'))];
      const outputSvg = target.querySelector('svg')!;
      expect(outputSvg).toBeTruthy();
      const outputElements = [outputSvg, ...Array.from(outputSvg.querySelectorAll('*'))];

      expect(outputElements.length).toBe(inputElements.length);
      for (let i = 0; i < inputElements.length; i++) {
        const inEl = inputElements[i];
        const outEl = outputElements[i];
        expect(outEl.tagName.toLowerCase()).toBe(inEl.tagName.toLowerCase());

        const inAttrs = Array.from(inEl.attributes)
          .map((a) => a.name)
          .sort();
        const outAttrs = Array.from(outEl.attributes)
          .map((a) => a.name)
          .sort();
        expect(outAttrs).toEqual(inAttrs);

        for (const attrName of inAttrs) {
          expect(outEl.getAttribute(attrName)).toBe(inEl.getAttribute(attrName));
        }
      }
    });

    it('svg unparseable leaves target empty and does not throw (C5)', () => {
      const service = TestBed.inject(NgxMediaService);
      const target = document.createElement('div');
      target.innerHTML = '<span>initial</span>';
      expect(() => {
        service.loadSvg('not <svg', target).subscribe();
      }).not.toThrow();
      expect(target.innerHTML).toBe('');
    });
  });

  describe('light/dark crossfade (view transition)', () => {
    const root = document.documentElement;
    let updates: Array<() => void>;
    let skipped: number;

    const stubTransitions = (): void => {
      updates = [];
      skipped = 0;
      Object.defineProperty(document, 'startViewTransition', {
        configurable: true,
        value: (update: () => void) => {
          let done!: () => void;
          const updateCallbackDone = new Promise<void>((resolve) => (done = resolve));
          updates.push(() => {
            update();
            done();
          });
          return {
            ready: Promise.reject(new Error('skipped')),
            updateCallbackDone,
            finished: updateCallbackDone,
            skipTransition: () => skipped++,
          };
        },
      });
    };
    const reducedMotion = (reduce: boolean): void => {
      matchesDark = reduce;
    };

    afterEach(() => {
      delete (document as unknown as Record<string, unknown>)['startViewTransition'];
      root.removeAttribute('data-dcf-palette-transition');
    });

    it('changes class and signal together, inside the transition', async () => {
      stubTransitions();
      reducedMotion(false);
      const service = TestBed.inject(NgxMediaService);
      const set = service.setColorScheme(WindowColorSchemes.dark);
      expect(root.classList.contains(darkClass)).toBe(false);
      expect(service.isDarkModeSignal()).toBe(false);
      expect(root.hasAttribute('data-dcf-palette-transition')).toBe(true);
      updates[0]();
      expect(root.classList.contains(darkClass)).toBe(true);
      expect(service.isDarkModeSignal()).toBe(true);
      await set;
      await vi.waitFor(() => expect(root.hasAttribute('data-dcf-palette-transition')).toBe(false));
    });

    it('changes at once without the API and with reduced motion', () => {
      const service = TestBed.inject(NgxMediaService);
      reducedMotion(false);
      void service.setColorScheme(WindowColorSchemes.dark);
      expect(root.classList.contains(darkClass)).toBe(true);
      stubTransitions();
      reducedMotion(true);
      void service.setColorScheme(WindowColorSchemes.light);
      expect(root.classList.contains(darkClass)).toBe(false);
      expect(updates).toHaveLength(0);
    });

    it('does not fade on first load or when the system preference changes', async () => {
      stubTransitions();
      NgxMediaService.allowDarkMode();
      matchesDark = false;
      const service = TestBed.inject(NgxMediaService);
      await service.initTheme(WindowColorSchemes.dark);
      expect(root.classList.contains(darkClass)).toBe(true);
      matchMediaListener?.({ matches: false } as MediaQueryListEvent);
      await vi.waitFor(() => expect(root.classList.contains(darkClass)).toBe(false));
      expect(updates).toHaveLength(0);
    });

    it('survives quick toggles: the running transition is skipped and the last choice wins', () => {
      stubTransitions();
      reducedMotion(false);
      const service = TestBed.inject(NgxMediaService);
      expect(service.toggleDarkMode()).toBe(WindowColorSchemes.dark);
      expect(service.toggleDarkMode()).toBe(WindowColorSchemes.light);
      expect(skipped).toBe(1);
      updates.forEach((update) => update());
      expect(service.getColorScheme()).toBe(WindowColorSchemes.light);
      expect(root.classList.contains(darkClass)).toBe(false);
      expect(root.hasAttribute('data-dcf-palette-transition')).toBe(false);
    });
  });
});
