/**
 * @module lib/directives/virtual-for/virtual-for.stories
 * @description Storybook stories for {@link DcfVirtualForDirective} in the standard meta pattern.
 * @summary Covers the microsyntax and variable row heights (Default, long list with estimate and
 * overscan Controls), a short list that renders every row (ShortList), an empty list (Empty), a
 * list change from a filter without a scroll jump (Filter), `scrollTo` by key through the
 * exported directive reference (ScrollToKey), the explicit scroller override over a nearer
 * scrollable container (CustomScroller) and the closing `Dark mode` story.
 */
import { computed, signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfVirtualForDirective } from './virtual-for.directive';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/** One story row with a deterministic variable height. */
interface IVirtualStoryRow {
  readonly id: string;
  readonly label: string;
  readonly height: number;
}

/** Storybook args of the virtual list stories. */
interface VirtualForStoryArgs {
  /** Estimated row height before a row is measured (px). */
  estimate: number;
  /** Pixels kept rendered above and below the viewport. */
  overscan: number;
  /** Number of rows in the list. */
  count: number;
}

const ROW_HEIGHTS = [32, 44, 56, 68];

function makeRows(count: number): IVirtualStoryRow[] {
  return Array.from({ length: count }, (_value, index) => ({
    id: `item-${index}`,
    label: `Row ${index + 1}`,
    height: ROW_HEIGHTS[index % ROW_HEIGHTS.length],
  }));
}

const keyOf = (row: IVirtualStoryRow): string => row.id;

const SCROLLER =
  'h-72 w-full overflow-y-auto rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900';

const ROW =
  'flex items-center gap-3 border-b border-gray-100 px-3 text-sm text-gray-700 dark:border-gray-800 dark:text-gray-200';

const BUTTON =
  'cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200';

const RENDER = `
  <div class="${SCROLLER}" data-testid="virtual-scroller">
    <div
      *dcfVirtualFor="let row of rows; key: keyOf; estimate: estimate; overscan: overscan"
      class="${ROW}"
      [style.height.px]="row.height"
      [attr.data-story-row]="row.id"
    >
      <span class="truncate">{{ row.label }}</span>
      <span class="ml-auto text-xs text-gray-400">{{ row.height }} px</span>
    </div>
  </div>
`;

const meta: Meta<VirtualForStoryArgs> = {
  title: 'For Angular/Directives/Virtual For',
  component: DcfVirtualForDirective,
  ...getStoryMeta<VirtualForStoryArgs>([DcfVirtualForDirective], [], {
    parameters: { dcfFrame: 'default' },
    args: { estimate: 48, overscan: 160, count: 500 },
    argTypes: {
      estimate: { control: { type: 'number', min: 16, max: 200, step: 4 } },
      overscan: { control: { type: 'number', min: 0, max: 1200, step: 40 } },
      count: { control: { type: 'number', min: 0, max: 5000, step: 50 } },
    },
    render: (args) => ({
      props: { ...args, rows: makeRows(args.count), keyOf },
      template: RENDER,
    }),
  }),
};
export default meta;
type Story = StoryObj<VirtualForStoryArgs>;

/**
 * @description Long list of variable-height rows driven by Controls.
 * @summary Scroll the box; an unmeasured row uses `estimate` px and is replaced by its measured
 * height once drawn. `overscan` keeps that many pixels rendered above and below the viewport.
 */
export const Default: Story = {};

/**
 * @description A short list renders every row with no windowing.
 * @summary Three rows with the estimate above the total height are all drawn.
 */
export const ShortList: Story = {
  render: () => ({
    props: { rows: makeRows(3), keyOf, estimate: 48, overscan: 160 },
    template: RENDER,
  }),
};

/**
 * @description An empty list draws no rows and keeps the scroller usable.
 */
export const Empty: Story = {
  render: () => ({
    props: { rows: [] as IVirtualStoryRow[], keyOf, estimate: 48, overscan: 160 },
    template: `
      <div class="${SCROLLER}" data-testid="virtual-scroller">
        <div *dcfVirtualFor="let row of rows; key: keyOf; estimate: estimate; overscan: overscan" class="${ROW}">
          {{ row.label }}
        </div>
        <p class="p-4 text-sm text-gray-500 dark:text-gray-400">No rows to show.</p>
      </div>
    `,
  }),
};

/**
 * @description Filtering the list keeps the scroll position and reuses rendered rows by key.
 * @summary Type in the filter to narrow the 400 rows; rendered rows whose key survives keep their
 * DOM node and the container keeps its `scrollTop`.
 */
export const Filter: Story = {
  render: (args) => {
    const all = makeRows(400);
    const rows = signal(all);
    const count = computed(() => rows().length);
    const apply = (term: string): void => {
      const needle = term.trim().toLowerCase();
      rows.set(needle ? all.filter((row) => row.label.toLowerCase().includes(needle)) : all);
    };
    return {
      props: { ...args, rows, keyOf, apply, count },
      template: `
        <div class="flex flex-col gap-4">
          <div class="flex flex-wrap items-center gap-3">
            <label class="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
              Filter
              <input
                type="search"
                data-testid="virtual-filter"
                class="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                (input)="apply($any($event.target).value)"
              />
            </label>
            <span class="text-sm text-gray-500 dark:text-gray-400">{{ count() }} rows</span>
          </div>
          <div class="${SCROLLER}" data-testid="virtual-scroller">
            <div
              *dcfVirtualFor="let row of rows(); key: keyOf; estimate: estimate; overscan: overscan"
              class="${ROW}"
              [style.height.px]="row.height"
              [attr.data-story-row]="row.id"
            >
              <span class="truncate">{{ row.label }}</span>
              <span class="ml-auto text-xs text-gray-400">{{ row.height }} px</span>
            </div>
          </div>
        </div>
      `,
    };
  },
};

/**
 * @description Scrolls to a row by key through the directive exported as `dcfVirtualFor`.
 * @summary Buttons call `vf.scrollTo('item-350')` and `vf.scrollTo('item-20')`; the container
 * moves to the row offset and re-renders its window.
 */
export const ScrollToKey: Story = {
  render: (args) => ({
    props: { ...args, rows: makeRows(400), keyOf },
    template: `
      <div class="flex flex-col gap-4">
        <div class="flex gap-2">
          <button type="button" class="${BUTTON}" data-testid="scroll-near" (click)="vf.scrollTo('item-20')">
            Row 21
          </button>
          <button type="button" class="${BUTTON}" data-testid="scroll-far" (click)="vf.scrollTo('item-350')">
            Row 351
          </button>
        </div>
        <div class="${SCROLLER}" data-testid="virtual-scroller">
          <ng-template
            [dcfVirtualFor]="rows"
            let-row
            [dcfVirtualForKey]="keyOf"
            [dcfVirtualForEstimate]="estimate"
            [dcfVirtualForOverscan]="overscan"
            #vf="dcfVirtualFor"
          >
            <div class="${ROW}" [style.height.px]="row.height" [attr.data-story-row]="row.id">
              <span class="truncate">{{ row.label }}</span>
              <span class="ml-auto text-xs text-gray-400">{{ row.height }} px</span>
            </div>
          </ng-template>
        </div>
      </div>
    `,
  }),
};

/**
 * @description Explicit scroller override over a nearer scrollable container.
 * @summary The rows sit inside an inner scrollable box, while `[dcfVirtualForScroller]="outer"`
 * makes the outer box the scroller; only scrolling the outer box moves the window.
 */
export const CustomScroller: Story = {
  render: (args) => ({
    props: { ...args, rows: makeRows(400), keyOf },
    template: `
      <div #outer class="${SCROLLER}" data-testid="virtual-outer-scroller">
        <div class="h-96 overflow-y-auto" data-testid="virtual-inner-scroller">
          <ng-template
            [dcfVirtualFor]="rows"
            let-row
            [dcfVirtualForKey]="keyOf"
            [dcfVirtualForEstimate]="estimate"
            [dcfVirtualForOverscan]="overscan"
            [dcfVirtualForScroller]="outer"
          >
            <div class="${ROW}" [style.height.px]="row.height" [attr.data-story-row]="row.id">
              <span class="truncate">{{ row.label }}</span>
              <span class="ml-auto text-xs text-gray-400">{{ row.height }} px</span>
            </div>
          </ng-template>
        </div>
      </div>
    `,
  }),
};

/**
 * @description Dark palette: the row template follows the palette while the directive switches
 * its window and spacers from the estimate to the measured heights.
 * @summary Enters in dark mode with the in-canvas theme toggle; scroll the box to move the window.
 */
export const DarkMode: Story = {
  ...darkStory(
    `
      <div class="${SCROLLER}" data-testid="virtual-scroller">
        <div
          *dcfVirtualFor="let row of rows; key: keyOf; estimate: estimate; overscan: overscan"
          class="${ROW}"
          [style.height.px]="row.height"
          [attr.data-story-row]="row.id"
        >
          <span class="truncate">{{ row.label }}</span>
          <span class="ml-auto text-xs text-gray-400">{{ row.height }} px</span>
        </div>
      </div>
    `,
    () => ({ rows: makeRows(500), keyOf, estimate: 48, overscan: 160 })
  ),
};
