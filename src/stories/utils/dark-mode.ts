import type { Decorator } from '@storybook/angular-vite';
import { storyFrame, THEME_BUTTON } from './story-frame';

/** Full-bleed layout options for `darkModeTemplate`. */
export interface DarkModeTemplateOptions {
  /**
   * Keep the framed theme card (`true`, the default). Pass `false` for surface/page components
   * (chat surfaces, shells, docks, canvases, pages): the template then renders full-bleed under a
   * slim header row, so the component is never wrapped in a second card.
   */
  frame?: boolean;
  /** Line under the title of the framed card. */
  subtitle?: string;
}

/**
 * Wraps story content in the shared theme frame: full canvas width, padding and spacing owned by
 * this helper, plus the in-canvas theme toggle button.
 *
 * With `options.frame === false` it renders no card at all — only a slim header row (title and
 * theme toggle) above the template, which fills the canvas (`w-full h-full flex flex-col gap-4`).
 * Use that for components that are themselves a full surface. It paints NO background: under an OS dark
 * preference the palette turns dark on a white canvas (white text on white), so never use it for a
 * component that has no background of its own (the terminal cards were hit by this).
 *
 * @param template - Story markup rendered inside the frame.
 * @param title - Heading shown above the toggle button.
 * @param options - Layout options; `frame: false` switches to the full-bleed surface layout.
 * @returns The Storybook render object (`{ template }`).
 */
export function darkModeTemplate(
  template: string,
  title = 'Theme Colors',
  options: DarkModeTemplateOptions = {}
): { template: string } {
  if (options.frame === false) {
    return {
      template: `
        <div class="w-full h-full flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-bold text-gray-900 dark:text-white">${title}</h3>
            <ngx-decaf-theme-toggle-button [borders]="true"></ngx-decaf-theme-toggle-button>
          </div>
          ${template}
        </div>
      `,
    };
  }
  return {
    template: storyFrame(template, {
      title,
      subtitle: options.subtitle ?? 'Toggle dark mode to observe palette adjustments across all variants',
      action: THEME_BUTTON,
    }),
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

/**
 * Builds the closing `Dark mode` story: the common frame, entered in dark, with the theme button.
 *
 * @param template - Story markup, usually the one of `storySections`.
 * @param props - Values the markup reads, or a function that builds them on each render from the story args.
 * @returns The story object.
 */
export function darkStory(
  template: string,
  props: Record<string, unknown> | ((args: any) => Record<string, unknown>) = {}
) {
  return {
    name: 'Dark mode',
    parameters: { dcfDark: true },
    decorators: [enterDarkMode()],
    render: (args?: any) => ({ props: typeof props === 'function' ? props(args) : props, template }),
  };
}
