import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfPaginationComponent } from '../lib/components/pagination/pagination.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/pagination
 * @description Storybook stories for DcfPaginationComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (page counts, current page and truncation
 * controllable live), the `Truncation positions` gallery (first, middle and last page side by
 * side — leading ellipsis only, both ellipses, trailing ellipsis only), the `States` gallery
 * (few pages without truncation, every page rendered, nav-only `disablePages` mode with the
 * translated labels), the `Bookmark mode` gallery (token cursor gating forward navigation and
 * the `nil` cursor hiding both controls) and the closing `Dark mode` story, which enters in
 * dark (a story decorator forces `dcf-palette-dark` on mount) and carries the in-canvas theme
 * toggle button. `clickEvent` is wired with `fn()` for the Actions panel, replacing the old
 * console-logging handler. Page data stays as deterministic local numbers (content, not engine
 * mocking). Deliberate omission: the `table` focus target input is an `ElementRef` consumer
 * wiring, not a visual variant — it is exercised by the consuming table component. The former
 * per-value stories (`Init`, `MiddlePage`, `LastPage`, `FewPages`, `NoTruncate`,
 * `DisabledPages`, `BookmarkedNilCursor`) were absorbed into the galleries above.
 */
const meta: Meta<DcfPaginationComponent> = {
  title: 'For Angular/Pagination',
  component: DcfPaginationComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      totalPages: 10,
      current: 1,
      truncatePages: true,
      disablePages: false,
      bookMarkPagination: false,
      nextBookmark: '',
      clickEvent: fn(),
    },
    argTypes: {
      totalPages: {
        control: 'number',
        description: 'Total number of pages available for navigation',
      },
      current: {
        control: 'number',
        description: 'Currently active page (two-way bindable)',
      },
      truncatePages: {
        control: 'boolean',
        description: 'Show a truncated subset of pages with ellipses',
      },
      disablePages: {
        control: 'boolean',
        description: 'Nav-only mode: hide page numbers, show translated labels',
      },
      bookMarkPagination: {
        control: 'boolean',
        description: 'Bookmark (cursor) mode: page numbers hidden, forward navigation gated',
      },
      nextBookmark: {
        control: 'text',
        description: "Cursor token gating bookmark navigation ('nil' hides previous, '' disables next)",
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfPaginationComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 * Clicking pages/next/previous emits `clickEvent` through the Actions panel and advances the
 * `current` model.
 */
export const Default: Story = {};

/**
 * Gallery rendering the truncation positions side by side: first page (leading ellipsis only),
 * a middle page (both ellipses) and the last page (trailing ellipsis only).
 */
export const Positions: Story = {
  name: 'Truncation positions',
  render: () => ({
    template: `
      <div class="max-w-xl space-y-8">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">First page (leading ellipsis only)</h4>
          <ngx-decaf-pagination [totalPages]="10" [current]="1"></ngx-decaf-pagination>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Middle page (both ellipses)</h4>
          <ngx-decaf-pagination [totalPages]="10" [current]="5"></ngx-decaf-pagination>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Last page (trailing ellipsis only)</h4>
          <ngx-decaf-pagination [totalPages]="10" [current]="10"></ngx-decaf-pagination>
        </div>
      </div>
    `,
  }),
};

/**
 * Gallery covering the shape/state surface: a page count below the truncation threshold, every
 * page rendered without ellipses and the nav-only `disablePages` mode (translated labels, no
 * page numbers).
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="max-w-xl space-y-8 rounded-xl border border-dashed border-gray-300 p-4 dark:border-gray-700">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Few pages (3, no truncation)</h4>
          <ngx-decaf-pagination [totalPages]="3"></ngx-decaf-pagination>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">No truncation (every page rendered)</h4>
          <ngx-decaf-pagination [totalPages]="8" [truncatePages]="false"></ngx-decaf-pagination>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Nav-only (disablePages, translated labels)</h4>
          <ngx-decaf-pagination [totalPages]="10" [disablePages]="true"></ngx-decaf-pagination>
        </div>
      </div>
    `,
  }),
};

/**
 * Gallery covering the bookmark (cursor) mode: a non-`nil` cursor token gates forward
 * navigation on, while the `nil` cursor (nothing fetched yet) hides both nav controls.
 */
export const Bookmarked: Story = {
  name: 'Bookmark mode',
  render: () => ({
    template: `
      <div class="max-w-xl space-y-8">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Cursor token (next enabled, forward navigation gated)</h4>
          <ngx-decaf-pagination [totalPages]="10" [bookMarkPagination]="true" nextBookmark="bookmark-token"></ngx-decaf-pagination>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Nil cursor (no cursor fetched yet, nav hidden)</h4>
          <ngx-decaf-pagination [totalPages]="10" [bookMarkPagination]="true" nextBookmark="nil"></ngx-decaf-pagination>
        </div>
      </div>
    `,
  }),
};

/**
 * Dark mode: the pagination tokens under the dark palette — truncated, every-page, nav-only
 * and bookmark modes. Enters in dark mode — the story decorator applies `dcf-palette-dark` on
 * mount (the same contract the toolbar global uses) — and the in-canvas theme toggle button
 * flips to light and back inside the story.
 */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [
    (Story) => {
      const root = document.documentElement;
      root.classList.add('dcf-palette-dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('dcf-color-scheme', 'dark');
      return Story();
    },
  ],
  render: () =>
    darkModeTemplate(
      `
      <div class="space-y-8">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Truncated</h4>
          <ngx-decaf-pagination [totalPages]="10" [current]="5"></ngx-decaf-pagination>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">No truncation</h4>
          <ngx-decaf-pagination [totalPages]="8" [truncatePages]="false"></ngx-decaf-pagination>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Nav-only</h4>
          <ngx-decaf-pagination [totalPages]="10" [disablePages]="true"></ngx-decaf-pagination>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Bookmark mode</h4>
          <ngx-decaf-pagination [totalPages]="10" [bookMarkPagination]="true" nextBookmark="bookmark-token"></ngx-decaf-pagination>
        </div>
      </div>
    `,
      'Pagination Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-pagination [theme]="theme"></ngx-decaf-pagination>`,
  }),
};
