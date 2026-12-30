/**
 * @module stories/utils/story-frame
 * @description The one frame around a story.
 * @summary Every story shows its content in the same card: title, subtitle, line and content, in light
 * and dark. The width has three steps. Stories write no outer container of their own.
 */
import type { Decorator } from '@storybook/angular-vite';

/** Widths of the frame: `small` (448px) for form fields, `default` (1200px), `full` for tables, charts and boards. */
export type StoryFrameWidth = 'small' | 'default' | 'full';

/** What the frame shows around the content. */
export interface IStoryFrameOptions {
  title: string;
  subtitle?: string;
  width?: StoryFrameWidth;
  /** Markup at the end of the header, for example the theme button. */
  action?: string;
}

/** Theme button of the frame header; `getStoryMeta` declares its component for every story. */
export const THEME_BUTTON = '<ngx-decaf-theme-toggle-button [borders]="true"></ngx-decaf-theme-toggle-button>';

/** Attribute that marks a template that already has its frame. */
const FRAME_ATTRIBUTE = 'data-story-frame';

/**
 * Draws the frame around a template.
 *
 * @param template - Story markup.
 * @param options - Title, subtitle, width and header action.
 * @returns The framed markup.
 */
export function storyFrame(template: string, options: IStoryFrameOptions): string {
  const { title, subtitle = '', width = 'full', action = '' } = options;
  return `
      <div ${FRAME_ATTRIBUTE}="${width}" class="mx-auto w-full min-w-0 p-6 space-y-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 transition-colors duration-200 data-[story-frame=default]:max-w-[75rem] data-[story-frame=small]:max-w-md max-sm:p-4">
        <div class="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h3 class="text-base font-bold text-gray-900 dark:text-white">${title}</h3>
            ${subtitle ? `<p class="text-xs text-gray-500 dark:text-gray-400">${subtitle}</p>` : ''}
          </div>
          ${action}
        </div>
        ${template}
      </div>
    `;
}

/**
 * Draws a surface full-bleed: a slim header (title and theme button) and no card, so no border, background or
 * padding around it.
 *
 * @param template - Story markup.
 * @param title - Text of the header.
 * @returns The markup.
 */
export function bareFrame(template: string, title: string): string {
  return `
        <div class="w-full h-full flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <h3 class="text-base font-bold text-gray-900 dark:text-white">${title}</h3>
            ${THEME_BUTTON}
          </div>
          ${template}
        </div>
      `;
}

/**
 * Frames a story, with the component name as title and the story name as subtitle. A template that already has
 * the frame (`darkModeTemplate`) only takes the width.
 *
 * @param fileWidth - Width for the whole story file, from `getStoryMeta`. Storybook replaces the meta
 * `parameters` of a file whose `meta` has a JSDoc comment right above it, so the width comes by argument.
 * @returns The decorator. The `dcfFrame` parameter of one story wins; with no width the story is unchanged.
 * A story with the `dcfBare` parameter takes {@link bareFrame} instead of the card.
 */
export function withStoryFrame(fileWidth?: StoryFrameWidth): Decorator<any> {
  return (Story, context) => {
    const story = Story() as { template?: string };
    if (typeof story.template !== 'string') return story;
    const title = context.title.split('/').pop() ?? context.title;
    if (context.parameters?.['dcfBare'] === true) {
      return { ...story, template: bareFrame(story.template, `${title} / ${context.name}`) };
    }
    const dark = context.parameters?.['dcfDark'] === true;
    const width =
      (context.parameters?.['dcfFrame'] as StoryFrameWidth | undefined) ?? fileWidth ?? (dark ? 'full' : undefined);
    if (!width) return story;
    if (story.template.includes(`${FRAME_ATTRIBUTE}="`)) {
      return { ...story, template: story.template.replace(/data-story-frame="\w+"/, `${FRAME_ATTRIBUTE}="${width}"`) };
    }
    const action = dark ? THEME_BUTTON : '';
    return { ...story, template: storyFrame(story.template, { title, subtitle: context.name, width, action }) };
  };
}

/**
 * Lays the variations of a component out in labelled sections, always with the same label and spacing.
 *
 * @param sections - Section label to markup; the items of a section stay in a row that wraps.
 * @returns The markup, to use as a story template or inside `darkStory`.
 */
export function storySections(sections: Record<string, string>): string {
  const blocks = Object.entries(sections).map(
    ([label, items]) => `
        <section>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">${label}</h4>
          <div class="flex flex-wrap items-center gap-3">${items}</div>
        </section>`
  );
  return `<div class="space-y-4">${blocks.join('')}</div>`;
}
