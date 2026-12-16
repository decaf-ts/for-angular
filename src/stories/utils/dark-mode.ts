import type { Decorator } from '@storybook/angular-vite';

/**
 * Wraps story content in the shared theme frame: full canvas width, padding and spacing owned by
 * this helper, plus the in-canvas theme toggle button.
 *
 * @param template - Story markup rendered inside the frame.
 * @param title - Heading shown above the toggle button.
 * @returns The Storybook render object (`{ template }`).
 */
export function darkModeTemplate(template: string, title = 'Theme Colors'): { template: string } {
  return {
    template: `
      <div class="w-full p-6 space-y-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 transition-colors duration-200">
        <div class="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h3 class="text-base font-bold text-gray-900 dark:text-white">${title}</h3>
            <p class="text-xs text-gray-500 dark:text-gray-400">Toggle dark mode to observe palette adjustments across all variants</p>
          </div>
          <ngx-decaf-theme-toggle-button [borders]="true"></ngx-decaf-theme-toggle-button>
        </div>
        ${template}
      </div>
    `,
  };
}

/**
 * Story decorator that forces the dark palette on mount, the same contract the toolbar Theme global
 * uses: `dcf-palette-dark` on the document root, `colorScheme = 'dark'` and the persisted
 * `dcf-color-scheme` preference.
 *
 * @returns The story function unchanged, rendered in dark mode.
 */
export function enterDarkMode(): Decorator {
  return (Story) => {
    const root = document.documentElement;
    root.classList.add('dcf-palette-dark');
    root.style.colorScheme = 'dark';
    localStorage.setItem('dcf-color-scheme', 'dark');
    return Story();
  };
}
