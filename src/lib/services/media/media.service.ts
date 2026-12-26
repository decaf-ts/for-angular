/**
 * @module lib/services/media.service
 * @description Provides utilities for managing media-related features such as color scheme detection,
 * theme switching, storage persistence, window resize observation, page scroll monitoring, and SVG loading.
 * @summary
 * This module exposes the `NgxMediaService` class, which manages the application's color scheme
 * (light/dark mode with system preference and browser storage synchronization), window resize events,
 * and SVG content rendering. It leverages Angular Signals, RxJS, and Angular's dependency injection system.
 *
 * Key exports:
 * - {@link NgxMediaService}: The main service class providing media-related utilities.
 */

import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { DestroyRef, ElementRef, inject, Injectable, NgZone, PLATFORM_ID, Signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { BehaviorSubject, from, fromEvent, Observable, of, Subject, timer } from 'rxjs';
import { catchError, distinctUntilChanged, map, shareReplay, switchMap, tap } from 'rxjs/operators';
import { AngularEngineKeys, WindowColorSchemes } from '../../shared/constants';
import { getWindow, getWindowDocument } from '../../shared/helpers';
import { NgxStorage } from '../../storage/NgxStorage';
import { IWindowResizeEvent } from '../../shared/interfaces';
import { WindowColorScheme } from '../../shared/types';

/**
 * @description Service for managing media-related features in an Angular application.
 * @summary
 * The `NgxMediaService` provides reactive color scheme management (system preference,
 * user toggle, `localStorage` persistence, and automatic class synchronization on `documentElement`),
 * responsive viewport dimension tracking, page scroll detection, and SVG loading/sanitization.
 *
 * @class NgxMediaService
 */
@Injectable({
  providedIn: 'root',
})
export class NgxMediaService {
  /**
   * @description Key used to persist user theme preferences in browser storage.
   */
  public static readonly STORAGE_THEME_KEY = 'dcf-color-scheme';

  /**
   * @description Whether an explicit dark-mode provider has bootstrapped theme resolution.
   * @summary Set to `true` by `provideDecafDarkMode` (the dark-mode opt-in). Without it the
   * service resolves to LIGHT unconditionally — no stored preference and no
   * `prefers-color-scheme` system fallback may enable dark mode, honoring the contract that
   * dark mode only exists when the host application opts in.
   */
  private static darkModeAllowed = false;

  /**
   * @description Marks the dark-mode contract as opted in by the host application.
   * @summary Called by `provideDecafDarkMode` before the service constructs. Without this
   * opt-in the service resolves to LIGHT unconditionally.
   */
  public static allowDarkMode(): void {
    NgxMediaService.darkModeAllowed = true;
  }

  private readonly angularZone: NgZone = inject(NgZone);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly sanitizer: DomSanitizer = inject(DomSanitizer);
  private readonly http: HttpClient | null = inject(HttpClient, { optional: true });
  private readonly platformId: object = inject(PLATFORM_ID);
  private readonly documentRef: Document = inject(DOCUMENT, { optional: true }) || (getWindowDocument() as Document);

  /**
   * @description Subject used to signal service destruction and complete observables.
   */
  private readonly destroy$ = new Subject<void>();

  /**
   * @description Internal subject tracking the active color scheme.
   */
  private readonly colorSchemeSubject: BehaviorSubject<WindowColorScheme>;

  /**
   * @description Observable that emits the current color scheme of the application.
   */
  readonly colorScheme$: Observable<WindowColorScheme>;

  /**
   * @description Signal holding the current active color scheme (`light` or `dark`).
   */
  readonly colorSchemeSignal: Signal<WindowColorScheme>;

  /**
   * @description Observable that emits whether dark mode is currently active.
   */
  readonly isDarkMode$: Observable<boolean>;

  /**
   * @description Signal holding whether dark mode is currently active.
   */
  readonly isDarkModeSignal: Signal<boolean>;

  /**
   * @description Observable that emits current window dimensions on resize.
   */
  readonly resize$: Observable<IWindowResizeEvent>;

  /**
   * @description Signal holding the current window dimensions.
   */
  readonly resizeSignal: Signal<IWindowResizeEvent>;

  /**
   * @description Tracks whether listeners have already been initialized.
   */
  private listenersInitialized = false;
  private themeRevision = 0;
  private destroyed = false;
  private storageHydration?: Promise<WindowColorScheme | null>;

  /** @description Running palette crossfade, if any. */
  private paletteTransition?: ViewTransition;

  /** @description Scheme asked for and not yet applied by the running crossfade. */
  private pendingScheme?: WindowColorScheme;
  private preferenceWrite: Promise<void> = Promise.resolve();

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.destroy$.next();
      this.destroy$.complete();
    });

    // Initialize color scheme state
    const initialScheme = this.resolveFallbackColorScheme();
    this.colorSchemeSubject = new BehaviorSubject<WindowColorScheme>(initialScheme);

    this.colorScheme$ = this.colorSchemeSubject
      .asObservable()
      .pipe(distinctUntilChanged(), shareReplay({ bufferSize: 1, refCount: false }));

    this.isDarkMode$ = this.colorScheme$.pipe(
      map((scheme) => scheme === WindowColorSchemes.dark),
      distinctUntilChanged(),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    this.colorSchemeSignal = toSignal(this.colorScheme$, {
      initialValue: initialScheme,
    });

    this.isDarkModeSignal = toSignal(this.isDarkMode$, {
      initialValue: initialScheme === WindowColorSchemes.dark,
    });

    // Initialize resize stream
    this.resize$ = this.createResizeObservable();
    this.resizeSignal = toSignal(this.resize$, {
      initialValue: {
        width: this._window?.innerWidth || 0,
        height: this._window?.innerHeight || 0,
      },
    });

    // Setup browser listeners for theme updates
    if (this.isBrowser()) {
      this.setupThemeListeners();
      void this.hydrateTheme();
    }
  }

  /**
   * @description Retrieves the global `window` object.
   */
  private get _window(): Window {
    return getWindow() as Window;
  }

  /**
   * @description Retrieves the global `document` object.
   */
  private get _document(): Document {
    return this.documentRef || (getWindowDocument() as Document);
  }

  /**
   * @description Checks if running in the browser environment.
   */
  private isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  /**
   * @description Reports whether the document has dark-mode support enabled.
   * @return {boolean} True when the document root contains the `has-dark-mode` marker.
   */
  darkModeEnabled(): boolean {
    return !!this._document?.documentElement?.classList?.contains('has-dark-mode');
  }

  /**
   * @description Initializes the application theme during bootstrap or module load.
   * @summary Checks storage preferences, optional default scheme, and OS media queries,
   * then updates the document root classes and notifies all observers.
   * @param {WindowColorScheme} [defaultScheme] - Optional fallback scheme if no stored preference exists.
   */
  async initTheme(defaultScheme?: WindowColorScheme): Promise<void> {
    if (!this.isBrowser()) return;

    // Ensure dark-mode marker is set
    this._document.documentElement.classList.add('has-dark-mode');

    await this.hydrateTheme(defaultScheme);
    this.setupThemeListeners();
  }

  /**
   * @description Resolves the fallback used until stored preferences are available:
   * the provided default, then the opted-in system preference, otherwise light.
   */
  private resolveFallbackColorScheme(defaultScheme?: WindowColorScheme): WindowColorScheme {
    if (!this.isBrowser()) {
      return defaultScheme || WindowColorSchemes.light;
    }

    // Contract: without `provideDecafDarkMode` the application never starts (nor stays) in
    // dark mode — the system preference is only honored when the host opted in.
    if (!NgxMediaService.darkModeAllowed) {
      return defaultScheme || WindowColorSchemes.light;
    }

    if (defaultScheme === WindowColorSchemes.dark || defaultScheme === WindowColorSchemes.light) {
      return defaultScheme;
    }

    return this.getSystemColorScheme();
  }

  /** Reads storage before applying a theme; later user actions supersede an in-flight read. */
  private async hydrateTheme(defaultScheme?: WindowColorScheme): Promise<void> {
    const revision = ++this.themeRevision;
    const stored = await (this.storageHydration ??= this.getStoredColorScheme());
    if (this.destroyed || revision !== this.themeRevision) return;
    void this.applyColorScheme(stored ?? this.resolveFallbackColorScheme(defaultScheme), false);
  }

  /**
   * @description Retrieves the user's stored theme preference from `localStorage`.
   * @return {Promise<WindowColorScheme | null>} Stored scheme or `null` if none set.
   */
  async getStoredColorScheme(): Promise<WindowColorScheme | null> {
    await this.preferenceWrite;
    const stored = await NgxStorage.get(NgxMediaService.STORAGE_THEME_KEY);
    if (stored === WindowColorSchemes.dark || stored === WindowColorSchemes.light) {
      return stored;
    }
    return null;
  }

  /**
   * @description Queries the operating system preference via CSS media query.
   * @return {WindowColorScheme} `dark` if system prefers dark mode, otherwise `light`.
   */
  getSystemColorScheme(): WindowColorScheme {
    if (!this.isBrowser()) return WindowColorSchemes.light;
    try {
      const win = this._window;
      if (win?.matchMedia) {
        return win.matchMedia(`(prefers-color-scheme: ${WindowColorSchemes.dark})`).matches
          ? WindowColorSchemes.dark
          : WindowColorSchemes.light;
      }
    } catch {
      // Fallback on error
    }
    return WindowColorSchemes.light;
  }

  /**
   * @description Clears stored theme preference, returning theme resolution to the system preference.
   */
  async clearStoredColorScheme(): Promise<void> {
    this.themeRevision++;
    this.storageHydration = undefined;
    const removal = (this.preferenceWrite = this.preferenceWrite.then(() =>
      NgxStorage.remove(NgxMediaService.STORAGE_THEME_KEY)
    ));
    const systemScheme = this.getSystemColorScheme();
    const applied = this.applyColorScheme(systemScheme, true);
    await Promise.all([removal, applied]);
  }

  /**
   * @description Sets the application color scheme explicitly.
   * @summary Persists the preference in `localStorage` and updates document root classes.
   * Passing `'system'` clears manual preference and follows OS settings.
   * @param {WindowColorScheme | 'system'} scheme - Target color scheme or `'system'`.
   */
  async setColorScheme(scheme: WindowColorScheme | 'system'): Promise<void> {
    if (scheme === 'system') {
      await this.clearStoredColorScheme();
      return;
    }

    if (scheme !== WindowColorSchemes.dark && scheme !== WindowColorSchemes.light) {
      return;
    }

    this.themeRevision++;
    this.storageHydration = undefined;
    const persistence = (this.preferenceWrite = this.preferenceWrite.then(async () => {
      await NgxStorage.set(NgxMediaService.STORAGE_THEME_KEY, scheme);
    }));
    const applied = this.applyColorScheme(scheme, true);
    await Promise.all([persistence, applied]);
  }

  /**
   * @description Toggles between light and dark color schemes.
   * @summary Inverts the current scheme, saves the preference to storage, and returns the new scheme.
   * @return {WindowColorScheme} The newly applied color scheme.
   */
  toggleDarkMode(): WindowColorScheme {
    const current = this.pendingScheme ?? this.colorSchemeSubject.value;
    const next: WindowColorScheme =
      current === WindowColorSchemes.dark ? WindowColorSchemes.light : WindowColorSchemes.dark;
    void this.setColorScheme(next);
    return next;
  }

  /**
   * @description Internal helper to apply scheme to documentElement and notify subscribers.
   * @summary A change the user asked for crossfades the whole page with a view transition, when the
   * browser has one and motion is not reduced. The class and the signals then change together inside
   * the transition, one frame later, so whoever redraws on the signal already reads the new palette.
   * Otherwise both change at once.
   *
   * @param {WindowColorScheme} scheme - Scheme to apply.
   * @param {boolean} byUser - Whether the user asked for it (start-up and system changes do not fade).
   * @return {Promise<void>} Resolves once the class and the signals carry the scheme.
   */
  private applyColorScheme(scheme: WindowColorScheme, byUser: boolean): Promise<void> {
    // A newer change supersedes a running crossfade, whose callback then finds nothing pending.
    this.paletteTransition?.skipTransition();
    this.paletteTransition = undefined;
    this.pendingScheme = undefined;

    const doc = this.isBrowser() ? this._document : undefined;
    const root = doc?.documentElement;
    root?.removeAttribute('data-dcf-palette-transition');
    const fade =
      byUser &&
      typeof doc?.startViewTransition === 'function' &&
      !this._window?.matchMedia?.('(prefers-reduced-motion: reduce)').matches &&
      root?.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS) !== (scheme === WindowColorSchemes.dark);
    if (!fade || !doc || !root) {
      this.commitColorScheme(scheme);
      return Promise.resolve();
    }

    this.pendingScheme = scheme;
    // The attribute keeps the duration rule off every other view transition of the application.
    root.setAttribute('data-dcf-palette-transition', '');
    const transition = doc.startViewTransition(() => {
      const pending = this.pendingScheme;
      if (!pending || this.destroyed) return;
      this.pendingScheme = undefined;
      this.angularZone.run(() => this.commitColorScheme(pending));
    });
    this.paletteTransition = transition;
    const done = (): void => {
      if (this.paletteTransition !== transition) return;
      this.paletteTransition = undefined;
      root.removeAttribute('data-dcf-palette-transition');
    };
    // A skipped or aborted transition rejects these; the callback runs all the same.
    transition.ready.catch(() => undefined);
    transition.finished.then(done, done);
    return transition.updateCallbackDone.catch(() => undefined);
  }

  /**
   * @description Puts the palette class on the document and then notifies the subscribers.
   *
   * @param {WindowColorScheme} scheme - Scheme to apply.
   * @return {void}
   */
  private commitColorScheme(scheme: WindowColorScheme): void {
    if (this.isBrowser()) {
      this.applyDarkModeClass(scheme === WindowColorSchemes.dark);
    }
    if (this.colorSchemeSubject.value !== scheme) {
      this.colorSchemeSubject.next(scheme);
    }
  }

  /**
   * @description Adds or removes the dark palette class on the document root element.
   * @param {boolean} isDark - Whether dark mode is active.
   */
  applyDarkModeClass(isDark: boolean): void {
    const doc = this._document;
    if (!doc?.documentElement) return;
    if (isDark) {
      doc.documentElement.classList.add(AngularEngineKeys.DARK_PALETTE_CLASS);
    } else {
      doc.documentElement.classList.remove(AngularEngineKeys.DARK_PALETTE_CLASS);
    }
  }

  /**
   * @description Configures event listeners for system media query changes and DOM class mutations.
   */
  private setupThemeListeners(): void {
    if (this.listenersInitialized || !this.isBrowser()) return;
    this.listenersInitialized = true;

    const win = this._window;
    const doc = this._document;
    if (!win || !doc) return;

    // Listen to OS prefers-color-scheme changes — only when dark mode was opted in;
    // without `provideDecafDarkMode` the application never adapts to the system scheme.
    if (win.matchMedia && NgxMediaService.darkModeAllowed) {
      const mediaQuery = win.matchMedia(`(prefers-color-scheme: ${WindowColorSchemes.dark})`);
      this.angularZone.runOutsideAngular(() => {
        const querySub = fromEvent<MediaQueryListEvent>(mediaQuery, 'change')
          .pipe(takeUntilDestroyed(this.destroyRef))
          .subscribe((event) => {
            // Only adapt to OS if user has no stored preference
            const revision = ++this.themeRevision;
            void this.getStoredColorScheme().then((stored) => {
              if (stored || this.destroyed || revision !== this.themeRevision) return;
              const newScheme = event.matches ? WindowColorSchemes.dark : WindowColorSchemes.light;
              this.angularZone.run(() => {
                void this.applyColorScheme(newScheme, false);
              });
            });
          });

        this.destroyRef.onDestroy(() => querySub.unsubscribe());
      });
    }

    // Observe documentElement class attribute changes (in case changed directly)
    if (typeof MutationObserver !== 'undefined' && doc.documentElement) {
      this.angularZone.runOutsideAngular(() => {
        const mutationObserver = new MutationObserver(() => {
          const isDark = doc.documentElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS);
          const expectedScheme = isDark ? WindowColorSchemes.dark : WindowColorSchemes.light;
          if (this.colorSchemeSubject.value !== expectedScheme) {
            this.angularZone.run(() => {
              this.colorSchemeSubject.next(expectedScheme);
            });
          }
        });

        mutationObserver.observe(doc.documentElement, {
          attributes: true,
          attributeFilter: ['class'],
        });

        this.destroyRef.onDestroy(() => mutationObserver.disconnect());
      });
    }
  }

  /**
   * @description Backward-compatible method returning whether dark mode is active.
   * @return {Observable<boolean>} An observable emitting dark mode status.
   */
  isDarkMode(): Observable<boolean> {
    return this.isDarkMode$;
  }

  /**
   * @description Synchronous check whether dark mode is currently active.
   * @return {boolean} True if current color scheme is dark.
   */
  isDark(): boolean {
    return this.colorSchemeSubject.value === WindowColorSchemes.dark;
  }

  /**
   * @description Synchronous getter for current color scheme.
   * @return {WindowColorScheme} Current scheme (`light` or `dark`).
   */
  getColorScheme(): WindowColorScheme {
    return this.colorSchemeSubject.value;
  }

  /**
   * @description Observes the color scheme of the application or binds a component to it.
   * @summary If a component element is provided, toggles the dark palette class on that component
   * for the duration of the subscription.
   *
   * @param {ElementRef | HTMLElement} [component] - Optional element to synchronize dark mode class with.
   * @return {Observable<WindowColorScheme>} Observable emitting color scheme updates.
   */
  colorSchemeObserver(component?: ElementRef | HTMLElement): Observable<WindowColorScheme> {
    if (component) {
      return this.colorScheme$.pipe(
        tap((scheme) => {
          this.toggleClass(component, AngularEngineKeys.DARK_PALETTE_CLASS, scheme === WindowColorSchemes.dark);
        })
      );
    }
    return this.colorScheme$;
  }

  /**
   * @description Toggles dark mode class for a specific component based on active color scheme.
   * @param {ElementRef | HTMLElement} component - Target component element.
   */
  setDarkMode(component: ElementRef | HTMLElement): void {
    this.toggleClass(
      component,
      AngularEngineKeys.DARK_PALETTE_CLASS,
      this.colorSchemeSubject.value === WindowColorSchemes.dark
    );
  }

  /**
   * @description Creates a single, shared viewport resize observable.
   */
  private createResizeObservable(): Observable<IWindowResizeEvent> {
    if (!this.isBrowser()) {
      return of({ width: 0, height: 0 });
    }

    const win = this._window;
    const initialDimensions: IWindowResizeEvent = {
      width: win?.innerWidth || 0,
      height: win?.innerHeight || 0,
    };

    return new Observable<IWindowResizeEvent>((observer) => {
      observer.next(initialDimensions);

      if (!win) return;

      this.angularZone.runOutsideAngular(() => {
        const resizeSub = fromEvent(win, 'resize')
          .pipe(
            map(() => ({
              width: win.innerWidth,
              height: win.innerHeight,
            })),
            distinctUntilChanged((prev, curr) => prev.width === curr.width && prev.height === curr.height)
          )
          .subscribe((dimensions) => {
            this.angularZone.run(() => observer.next(dimensions));
          });

        observer.add(() => resizeSub.unsubscribe());
      });
    }).pipe(takeUntilDestroyed(this.destroyRef), shareReplay({ bufferSize: 1, refCount: true }));
  }

  /**
   * @description Observes window resize events and emits the updated dimensions.
   * @return {Observable<IWindowResizeEvent>} Observable emitting window dimensions on resize.
   */
  windowResizeObserver(): Observable<IWindowResizeEvent> {
    return this.resize$;
  }

  /**
   * @description Observes the scroll state of the active page's ion-content.
   * @summary Emits `true` when scroll position exceeds the specified offset, otherwise `false`.
   * Properly cleans up DOM event listeners when unsubscribed.
   *
   * @param {number} offset - Scroll offset threshold in pixels.
   * @param {number} [awaitDelay=500] - Delay before attaching scroll observer to allow transitions.
   * @return {Observable<boolean>} Observable emitting scroll state boolean.
   */
  observePageScroll(offset: number, awaitDelay: number = 500): Observable<boolean> {
    if (!this.isBrowser()) return of(false);

    return timer(awaitDelay).pipe(
      switchMap(() => {
        const activeContent = this._document.querySelector(
          'ion-router-outlet .ion-page:not(.ion-page-hidden) ion-content'
        ) as HTMLIonContentElement | null;

        if (!activeContent || typeof activeContent.getScrollElement !== 'function') {
          return of(false);
        }

        return from(activeContent.getScrollElement()).pipe(
          switchMap((element: HTMLElement) => {
            if (!element) return of(false);
            return new Observable<boolean>((observer) => {
              const emitScrollState = () => {
                const scrollTop = element.scrollTop || 0;
                this.angularZone.run(() => observer.next(scrollTop > offset));
              };

              this.angularZone.runOutsideAngular(() => {
                element.addEventListener('scroll', emitScrollState, { passive: true });
              });

              // Initial emission
              emitScrollState();

              return () => {
                element.removeEventListener('scroll', emitScrollState);
              };
            });
          })
        );
      }),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef),
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }

  /**
   * Sanitizes SVG string content with an ALLOWLIST policy.
   * Denylists age badly: anything not remembered gets through, and elements like <iframe>,
   * <embed>, <object>, <meta> or <style> survive XML serialization only to break out of the
   * SVG namespace when the string is later re-parsed by the HTML parser via innerHTML
   * (namespace breakout). An allowlist removes by default: only elements and attributes that
   * legitimate SVG sprites use are kept; everything else is dropped.
   * Always dropped: on* handlers; href/xlink:href with javascript:, data: or vbscript: schemes
   * (including obfuscated variants with whitespace, ASCII control chars or percent encoding).
   * Returns empty string if parsing fails or root is not <svg>.
   * Ported verbatim from the sibling library's proven implementation
   * (decaf-ts/for-angular `NgxMediaService.sanitizeSvg`, commit `b12c357`).
   *
   * @param {string} svgText - The SVG text content to sanitize.
   * @return {string} - The sanitized SVG string.
   */
  private sanitizeSvg(svgText: string): string {
    if (!svgText || typeof svgText !== 'string') {
      return '';
    }
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgText, 'image/svg+xml');
      const parserError = doc.querySelector('parsererror');
      if (parserError) {
        return '';
      }
      const root = doc.documentElement;
      if (!root || root.tagName.toLowerCase() !== 'svg') {
        return '';
      }

      // Only structural and presentational SVG elements; anything else is removed.
      const ALLOWED_TAGS = new Set([
        'svg',
        'g',
        'defs',
        'symbol',
        'use',
        'path',
        'circle',
        'ellipse',
        'rect',
        'line',
        'polyline',
        'polygon',
        'text',
        'tspan',
        'title',
        'desc',
        'lineargradient',
        'radialgradient',
        'stop',
        'clippath',
        'mask',
        'pattern',
        'marker',
        'a',
      ]);
      const ALLOWED_ATTRS = new Set([
        'id',
        'class',
        'width',
        'height',
        'x',
        'y',
        'x1',
        'x2',
        'y1',
        'y2',
        'cx',
        'cy',
        'r',
        'rx',
        'ry',
        'd',
        'points',
        'transform',
        'fill',
        'fill-opacity',
        'fill-rule',
        'stroke',
        'stroke-width',
        'stroke-opacity',
        'stroke-linecap',
        'stroke-linejoin',
        'stroke-dasharray',
        'stroke-dashoffset',
        'opacity',
        'offset',
        'stop-color',
        'stop-opacity',
        'viewbox',
        'preserveaspectratio',
        'version',
        'xmlns',
        'xmlns:xlink',
        'clip-path',
        'clip-rule',
        'clippathunits',
        'maskunits',
        'maskcontentunits',
        'patternunits',
        'patterncontentunits',
        'patterntransform',
        'markerwidth',
        'markerheight',
        'refx',
        'refy',
        'orient',
        'markerunits',
        'gradientunits',
        'gradienttransform',
        'spreadmethod',
        'fx',
        'fy',
        'text-anchor',
        'dominant-baseline',
        'font-family',
        'font-size',
        'font-weight',
        'font-style',
        'xml:space',
        'xml:lang',
        'aria-hidden',
        'focusable',
        'href',
        'xlink:href',
      ]);

      // Collect all elements starting from root
      const elements = [root, ...Array.from(root.querySelectorAll('*'))];
      for (const el of elements) {
        const localTag = (el.localName || el.tagName || '').toLowerCase();
        if (!ALLOWED_TAGS.has(localTag)) {
          el.remove();
          continue;
        }

        const attrNames = Array.from(el.attributes).map((attr) => attr.name);
        for (const name of attrNames) {
          const lowerName = name.toLowerCase();
          const val = el.getAttribute(name) || '';

          if (!ALLOWED_ATTRS.has(lowerName)) {
            el.removeAttribute(name);
            continue;
          }

          if (lowerName === 'href' || lowerName.endsWith(':href')) {
            // eslint-disable-next-line no-control-regex
            let cleanVal = val.replace(/[\u0000- ]/g, '');
            try {
              cleanVal = decodeURIComponent(cleanVal);
            } catch {
              // ignore malformed URI percent-encoding
            }
            // eslint-disable-next-line no-control-regex
            cleanVal = cleanVal.replace(/[\u0000- ]/g, '').toLowerCase();

            if (
              cleanVal.startsWith('javascript:') ||
              cleanVal.startsWith('data:') ||
              cleanVal.startsWith('vbscript:')
            ) {
              el.removeAttribute(name);
            } else if (!val.trim().startsWith('#')) {
              el.removeAttribute(name);
            }
          }
        }
      }

      return new XMLSerializer().serializeToString(root);
    } catch {
      return '';
    }
  }

  /**
   * @description Loads SVG content from a URL or accepts raw SVG markup, sanitizing it for safe rendering.
   * @summary If `source` contains raw SVG markup (`<svg...`), it is sanitized and returned directly without HTTP request.
   * If `source` is a URL path, it fetches the file via `HttpClient`. If `target` is supplied, updates its innerHTML with the
   * sanitized markup. Both branches run the same allowlist sanitizer ({@link NgxMediaService.sanitizeSvg}); unparseable or
   * hostile input renders nothing instead of reaching the DOM raw.
   *
   * @param {string} source - URL path or raw SVG markup string.
   * @param {HTMLElement} [target] - Optional target element to inject the sanitized SVG into.
   * @return {Observable<SafeHtml>} Observable emitting sanitized `SafeHtml`.
   */
  loadSvg(source: string, target?: HTMLElement): Observable<SafeHtml> {
    if (!source || typeof source !== 'string') {
      return of(this.sanitizer.bypassSecurityTrustHtml(''));
    }

    const trimmed = source.trim();
    // Direct SVG markup
    if (trimmed.startsWith('<svg') || trimmed.includes('<svg')) {
      const sanitized = this.sanitizeSvg(trimmed);
      const safeHtml = this.sanitizer.bypassSecurityTrustHtml(sanitized);
      if (target) {
        target.innerHTML = sanitized;
      }
      return of(safeHtml);
    }

    // URL / File path
    if (trimmed.includes('\\') || trimmed.startsWith('//') || !this.http) {
      return of(this.sanitizer.bypassSecurityTrustHtml(''));
    }

    return this.http.get(source, { responseType: 'text' }).pipe(
      map((svg) => {
        const sanitized = this.sanitizeSvg(svg);
        const safeHtml = this.sanitizer.bypassSecurityTrustHtml(sanitized);
        if (target) {
          this.angularZone.run(() => {
            target.innerHTML = sanitized;
          });
        }
        return safeHtml;
      }),
      catchError(() => of(this.sanitizer.bypassSecurityTrustHtml(''))),
      takeUntilDestroyed(this.destroyRef),
      shareReplay({ bufferSize: 1, refCount: true })
    );
  }

  /**
   * @description Legacy/convenience method to load and inject SVG into target element.
   * @param {HttpClient | string} httpOrPath - HttpClient instance (legacy) or SVG path/markup string.
   * @param {string | HTMLElement} [pathOrTarget] - SVG path/markup string (legacy) or target HTMLElement.
   * @param {HTMLElement} [maybeTarget] - Target HTMLElement (legacy 3-argument signature).
   */
  loadSvgObserver(
    httpOrPath: HttpClient | string,
    pathOrTarget?: string | HTMLElement,
    maybeTarget?: HTMLElement
  ): void {
    if (typeof httpOrPath === 'string') {
      this.loadSvg(httpOrPath, pathOrTarget as HTMLElement | undefined).subscribe();
    } else if (typeof pathOrTarget === 'string' && maybeTarget) {
      this.loadSvg(pathOrTarget, maybeTarget).subscribe();
    }
  }

  /**
   * @description Adds or removes a CSS class on one or multiple elements.
   * @summary Resolves `ElementRef.nativeElement` defensively and handles arrays or single instances.
   *
   * @param {(ElementRef | HTMLElement | unknown[])} component - Target element(s).
   * @param {string} className - CSS class name.
   * @param {boolean} [add=true] - Whether to add (`true`) or remove (`false`).
   */
  toggleClass(component: ElementRef | HTMLElement | unknown[], className: string, add: boolean = true): void {
    const components = Array.isArray(component) ? component : [component];
    components.forEach((element) => {
      let el: unknown = element;
      if ((el as ElementRef)?.nativeElement) {
        el = (el as ElementRef).nativeElement;
      }
      if (el instanceof HTMLElement) {
        if (add) {
          el.classList.add(className);
        } else {
          el.classList.remove(className);
        }
      }
    });
  }

  /**
   * @description Cleans up internal subscriptions and completes destroy observables.
   */
  destroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
