// Polyfills for running unit tests under jsdom (the default Vitest environment).
// Ionic components such as ion-menu and ion-split-pane query `window.matchMedia`,
// which jsdom does not implement.
import { afterEach, beforeEach } from 'vitest';

function blurActiveElement(): void {
  const activeElement = document.activeElement;
  if (activeElement instanceof HTMLElement) activeElement.blur();
}

/**
 * Ionic overlays attached to the document root. Ionic moves a presented overlay there, out of the
 * DOM of the component that declared it.
 */
const IONIC_OVERLAY_SELECTOR =
  ':is(body, ion-app) > :is(ion-alert, ion-action-sheet, ion-loading, ion-modal, ion-picker-legacy, ion-popover, ion-select-popover, ion-toast)';

/**
 * Dismisses and removes the Ionic overlays a test left presented. The spec files of a runner thread
 * share one document, and a presented overlay keeps its focus trap active: left in place, it keeps
 * pulling the focus of every later spec into itself (BUG-23-11-2026-07). Ionic also completes a
 * presentation on a deferred animation frame, and that call re-attaches a removed overlay, so
 * `present` is replaced on the element before it is removed.
 */
function removeLeftoverOverlays(): void {
  document.querySelectorAll<HTMLElement>(IONIC_OVERLAY_SELECTOR).forEach((overlay) => {
    const ionic = overlay as HTMLElement & { dismiss?: () => Promise<unknown>; present?: () => Promise<void> };
    void ionic.dismiss?.();
    ionic.present = (): Promise<void> => Promise.resolve();
    overlay.remove();
  });
}

/**
 * Clears persisted theme preference and document-level dark-mode classes/styles so a spec
 * running later on the same worker thread never hydrates another spec's theme state.
 */
function resetThemeState(): void {
  try {
    globalThis.localStorage?.removeItem('dcf-color-scheme');
  } catch {
    // Ignore storage access errors in restricted environments.
  }
  const root = document.documentElement;
  root.classList.remove('dcf-palette-dark', 'has-dark-mode');
  root.style.removeProperty('color-scheme');
}

beforeEach(() => {
  resetThemeState();
  blurActiveElement();
});
afterEach(() => {
  removeLeftoverOverlays();
  resetThemeState();
  blurActiveElement();
});

if (!window.matchMedia) {
  window.matchMedia = (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

// jsdom implements no `requestIdleCallback`. Without it Ionic's `ion-app` falls back to a 32 ms
// Node timer whose callback reads `window`; when a spec file ends inside that window the callback
// runs after the jsdom environment is torn down and throws "window is not defined". A closed browser
// window never runs its idle callbacks, so this stub drops a callback whose window is gone.
if (!('requestIdleCallback' in window)) {
  const idleWindow = window as Window & typeof globalThis;
  idleWindow.requestIdleCallback = (callback: IdleRequestCallback): number =>
    setTimeout(() => {
      if (typeof window === 'undefined') return;
      callback({ didTimeout: false, timeRemaining: () => 0 });
    }, 1) as unknown as number;
  idleWindow.cancelIdleCallback = (handle: number): void => clearTimeout(handle);
}
