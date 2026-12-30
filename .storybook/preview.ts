import { HttpClient, provideHttpClient } from '@angular/common/http';
import { importProvidersFrom, inject, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withDisabledInitialNavigation } from '@angular/router';
import { IonApp, provideIonicAngular } from '@ionic/angular';
import { TranslateLoader, TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import { applicationConfig, moduleMetadata, type IStory, type Preview } from '@storybook/angular-vite';
import { addIcons } from 'ionicons';
import { checkmark, close, createOutline } from 'ionicons/icons';
import { take } from 'rxjs';
import { Environment } from '../src/environments/environment';
import { provideDecafDynamicComponents } from '../src/lib/shared/dynamic-components';
import { provideDecafDarkMode, provideDecafEnvironment } from '../src/lib/shared/providers';
// The lib loader deep-merges the library's bundled translations (lib/i18n/data/*.json — the
// component.* namespaces) under the app resources, exactly like the running app does; the
// plain HTTP loader would render every component.* key raw.
import { I18nLoaderFactory, I18nParser, provideDecafI18nLoader } from '../src/lib/i18n/Loader';
// Side-effect import: loading the barrel decorates every @Dynamic component, registering
// them on the NgxRenderingEngine registry so ngx-decaf-layout/renderer resolve inside stories.
import '../src/lib/components/index';
import { COMPONENT_SHELL } from '../src/stories/utils/contants';

// The app serves ionicons SVGs from /svg (angular.json assets); Storybook does not, so the icons
// that app components name directly (graph breadcrumbs) are registered here.
addIcons({ checkmark, close, createOutline });

const preview: Preview = {
  tags: ['autodocs'],
  // Central theme control: the toolbar selector flips `dcf-palette-dark` on the preview
  // document's <html> — the same class NgxMediaService toggles — so every story (and every
  // canvas on a docs page) reacts at once. This replaces the per-canvas toggle buttons.
  globalTypes: {
    colorScheme: {
      name: 'Theme',
      description: 'Component palette: light or dark (dcf-palette-dark)',
      defaultValue: 'light',
      toolbar: {
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
      },
    },
  },
  decorators: [
    (Story, context) => {
      // Persist the choice BEFORE Angular boots: NgxMediaService resolves its initial scheme
      // from this localStorage key, so the service and the class never fight each other.
      const theme = context.globals['colorScheme'] === 'dark' ? 'dark' : 'light';
      localStorage.setItem('dcf-color-scheme', theme);
      const root = document.documentElement;
      root.classList.toggle('dcf-palette-dark', theme === 'dark');
      root.style.colorScheme = theme;
      const story = Story() as IStory;
      // The dark mode story turns the whole document dark. On the docs page that would reach every
      // other story, so the document goes back and only that story stays inside a dark element.
      if (context.viewMode === 'docs' && theme === 'light' && root.classList.contains('dcf-palette-dark')) {
        root.classList.remove('dcf-palette-dark');
        root.style.colorScheme = theme;
        localStorage.setItem('dcf-color-scheme', theme);
        return { ...story, template: `<div class="dcf-palette-dark">${story.template ?? ''}</div>` };
      }
      return story;
    },
    // Same change detection as the app (zone.js); zoneless is disabled in angular.json.
    applicationConfig({
      providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        provideHttpClient(),
        // App-level catalogs merge ON TOP of the library's bundled component.* translations
        // (see I18nLoader) — the same resources config the running app passes.
        provideDecafI18nLoader([{ prefix: './assets/i18n/', suffix: '.json' }]),
        // ngx-translate v17 only fetches translations when a language is activated.
        provideAppInitializer(() => {
          const svc = inject(TranslateService);
          svc.setFallbackLang('en');
          svc.use('en').pipe(take(1)).subscribe();
        }),
        importProvidersFrom(
          TranslateModule.forRoot({
            // Without this, ngx-translate probes the browser locale (e.g. en-US.json) and shows raw keys.
            fallbackLang: 'en',
            // {0}-style placeholders are resolved by the library's sf()-based parser.
            parser: {
              provide: TranslateParser,
              useClass: I18nParser,
            },
            loader: {
              provide: TranslateLoader,
              useFactory: I18nLoaderFactory,
              deps: [HttpClient],
            },
          })
        ),
        provideDecafEnvironment(Environment),
        // Boots the rendering engine with the @Dynamic registry (same as app.config) so
        // ngx-decaf-layout/crud-field resolve inside stories.
        provideDecafDynamicComponents(),
        provideRouter([], withDisabledInitialNavigation()),
        provideIonicAngular(),
        provideDecafDarkMode(),
      ],
    }),
    moduleMetadata({ imports: [IonApp] }),
    // Ionic components expect to live inside <ion-app>. Theme is controlled centrally by
    // the toolbar global (see globalTypes.colorScheme) — no per-canvas toggle buttons.
    // height: the ion-app is the positioned ancestor of every absolutely-positioned
    // ion-modal host; without an explicit height the canvas collapses to auto and
    // presented modals render 0px tall (the app gets full viewport from body rules).
    // The shell also scrolls: Ionic locks the body scroll, so taller content would be cut.
    // Metas built through getStoryMeta own their shell — their template already carries an
    // ion-app (component or page shell), so the global wrapper skips them instead of nesting
    // ion-app inside ion-app. Stories without one get the bare frame Ionic needs.
    (Story, context) => {
      const result = Story() as IStory;
      const template = typeof result === 'string' ? result : (result as IStory).template;
      if (typeof template === 'string' && template.includes('<ion-app')) {
        return result;
      }
      const wrapped = COMPONENT_SHELL.replace('${story}', () => template ?? '');
      return typeof result === 'string' ? { template: wrapped } : { ...result, template: wrapped };
    },
  ],
  parameters: {
    // The shell brings the padding; a padded body would push its last 16px out of the locked body.
    layout: 'fullscreen',
    // Show the story source as written. The computed snippet is asked from the dev server on every
    // story load with a fixed 300 ms limit, which it misses while it compiles TypeScript
    // (SB_CORE-COMMON_0015, core/story-docs.extractStoryDocs).
    docs: { source: { type: 'code' } },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
};

export default preview;
