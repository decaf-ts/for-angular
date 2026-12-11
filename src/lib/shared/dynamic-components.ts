/**
 * @module lib/shared/dynamic-components
 * @description Provider factory that boots the rendering engine and packages its dynamic components.
 * @summary Lives apart from `providers.ts` because it imports the library's base components, which
 * themselves depend on `providers.ts`; keeping it separate avoids an import cycle.
 */
import { Constructor } from '@decaf-ts/decoration';
import { DcfEmptyStateComponent } from '../components';
import { DcfLoadingComponent } from '../components/loading/loading.component';
import { DcfPageComponent } from '../components/page/page.component';
import { DcfRendererComponent } from '../components/renderer/renderer.component';
import { DcfToastComponent } from '../components/toast/toast.component';
import { NgxRenderingEngine } from '../engine/NgxRenderingEngine';
import { AngularEngineKeys } from './constants';
import { getWindow, setOnWindow } from './helpers';

/**
 * @description Components the rendering engine always needs, registered ahead of the application's own.
 * @const DECAF_DYNAMIC_COMPONENTS
 * @memberOf module:lib/shared/dynamic-components
 */
const DECAF_DYNAMIC_COMPONENTS: Constructor<unknown>[] = [
  DcfRendererComponent,
  DcfPageComponent,
  DcfToastComponent,
  DcfEmptyStateComponent,
  DcfLoadingComponent,
];

/**
 * @description Provides an array of component types for dynamic rendering.
 * @summary Helper function to package component constructors for registration with the
 * rendering engine. The library's own base components (renderer, page, toast and loading) are
 * merged with the components passed in into one array without duplicates, defaults first, suitable
 * for use with the CPTKN injection token.
 * @param {...Constructor[]} components - Application component constructor classes to register
 * @return {Constructor} Array of component constructors
 * @memberOf module:lib/shared/dynamic-components
 * @example
 * // Register multiple custom components
 * providers: [
 *   { provide: CPTKN, useValue: provideDynamicComponents(MyComponent, AnotherComponent) }
 * ]
 */
export function provideDecafDynamicComponents(...components: unknown[]): Constructor<unknown>[] {
  try {
    const win = getWindow();
    if (!win?.[AngularEngineKeys.LOADED]) {
      try {
        new NgxRenderingEngine();
      } catch {
        // Another module instance already registered the engine flavour — boot is idempotent.
      }
    }
    setOnWindow(AngularEngineKeys.LOADED, true);
  } catch (e: unknown) {
    throw new Error(`Failed to load rendering engine: ${e}`, { cause: e });
  }
  return [...new Set([...DECAF_DYNAMIC_COMPONENTS, ...(components as Constructor<unknown>[])])];
}
