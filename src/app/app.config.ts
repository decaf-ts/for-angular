import { ApplicationConfig, provideAppInitializer, provideZoneChangeDetection } from '@angular/core';
import { IonicRouteStrategy } from '@ionic/angular';
import { GRAPH_ENGINE_CAPABILITY_SOURCE, GraphEngineCapabilityApi } from '../diagrams/components/graph/capabilities';
import { GRAPH_NODE_CATALOG_SOURCE, GraphNodeCatalogApi } from '../diagrams/components/graph/catalog';
import { GRAPH_BACKEND_URL } from '../diagrams/components/graph/execution/GraphExecutionService';
import {
  GRAPH_CODE_EDITOR_COMPONENT,
  GRAPH_MODEL_BUILDER_COMPONENT,
} from '../diagrams/components/graph/components/feature-host/graph-feature-components';
import { DcfCodeEditorComponent } from '../code-editor/components/code-editor/code-editor.component';
import { DcfModelBuilderComponent } from '../lib/components/builders/model/model-builder.component';
import { Environment } from '../environments/environment';
import { provideDecafAccessRules } from '../lib/directives/visible-when/visible-when.directive';
import {
  provideDecafDarkMode,
  provideDecafDbAdapter,
  provideDecafDynamicComponents,
  provideDecafEnvironment,
  provideDecafPageTransition,
  provideDecafRoutes,
  RamAdapter,
} from '../lib/engine';
import { provideDecafI18nConfig } from '../lib/i18n';
import { CPTKN } from '../lib/shared/constants';
import { provideDecafMenu } from '../lib/shared/providers';
import { AppRoutes } from './AppRoutes';
import { AppMenuFooterComponent } from './components/menu-footer/app-menu-footer.component';
import { appAccessRules, appMenuFilter } from './pages/access/access';
import { seedRamData } from './ram/seed';

/**
 * Resolves the graph backend origin at app bootstrap. Reads the
 * `dcf.graph-backend-url` localStorage key (seeded by the Playwright
 * configuration for the selected backend port) and falls back to the library's
 * development default `http://localhost:3000` when the key is absent or
 * storage is unavailable.
 *
 * @returns The graph backend origin to use for this page load.
 */
function graphBackendUrlFromStorage(): string {
  try {
    return localStorage.getItem('dcf.graph-backend-url') || 'http://localhost:3000';
  } catch {
    return 'http://localhost:3000';
  }
}

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: GRAPH_NODE_CATALOG_SOURCE, useExisting: GraphNodeCatalogApi },
    { provide: GRAPH_ENGINE_CAPABILITY_SOURCE, useExisting: GraphEngineCapabilityApi },
    { provide: GRAPH_BACKEND_URL, useFactory: graphBackendUrlFromStorage },
    { provide: GRAPH_CODE_EDITOR_COMPONENT, useValue: DcfCodeEditorComponent },
    { provide: GRAPH_MODEL_BUILDER_COMPONENT, useValue: DcfModelBuilderComponent },
    provideDecafEnvironment(Environment),
    { provide: CPTKN, useValue: provideDecafDynamicComponents() },
    provideDecafPageTransition(),
    provideDecafDbAdapter(RamAdapter, { user: 'user', dbName: 'for-angular' }),
    provideAppInitializer(async () => {
      await seedRamData();
    }),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideDecafDarkMode(),
    ...provideDecafI18nConfig({ fallbackLang: 'en', lang: 'en' }, [
      { prefix: './assets/i18n/', suffix: '.json' },
      // Graph node names, port labels and field labels ship with the backend package
      // (`@decaf-ts/as-graph/assets/i18n`), copied by the build's `assets` configuration.
      { prefix: './assets/i18n/as-graph/', suffix: '.json' },
    ]),
    provideDecafAccessRules(appAccessRules),
    provideDecafMenu({ handlers: { filter: appMenuFilter }, footer: AppMenuFooterComponent }),
    provideDecafRoutes(AppRoutes, {
      // pageComponent: () => import('../../lib/components/page/page.component').then((module) => module.DcfPageComponent),
      reuseStrategy: IonicRouteStrategy,
    }),
  ],
};
