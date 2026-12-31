/**
 * @module stories/animation
 * @description Storybook stories for {@link DcfAnimationDirective} in the standard meta pattern.
 * @summary Covers every preset of `ANIMATION_PRESETS` (a gallery with a Play button per preset),
 * every `slide-*` size, every speed, the independent `animationLeaveSpeed`, both directions of `push`/`pull`, the `animationDefault`
 * fallback for an empty preset, a swap of two elements where one leaves while the other enters
 * (`push` / `pull` with `animationDirection`), the fading scrim with an animated child surface
 * (`animationChild`), and the closing `Dark mode` story. The Default story toggles the element
 * with Controls driving the preset, size, speed, leave speed, direction, fallback and child inputs.
 */
import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfAnimationDirective } from './animation.directive';
import {
  ANIMATION_DIRECTIONS,
  ANIMATION_PRESETS,
  ANIMATION_SIZES,
  ANIMATION_SLIDE_PRESETS,
  ANIMATION_SPEEDS,
} from './config';
import type { AnimationDirection, AnimationPreset, AnimationSize, AnimationSpeed } from './config';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/**
 * Storybook args of the animation stories.
 */
interface AnimationStoryArgs {
  /** Requested preset; empty falls back to `fallback`. */
  preset: AnimationPreset | '';
  /** Size of the `slide-*` presets. */
  size: AnimationSize;
  /** Speed of the animation. */
  speed: AnimationSpeed;
  /** Leave duration only; empty follows `speed`. */
  leaveSpeed: AnimationSpeed | '';
  /** Direction of `push` and `pull`. */
  direction: AnimationDirection;
  /** Preset used when `preset` is empty or unknown. */
  fallback: AnimationPreset;
  /** Preset played by the host's direct children; empty adds none. */
  child: AnimationPreset | '';
}

const presets: AnimationPreset[] = [...ANIMATION_PRESETS];
const sizes: AnimationSize[] = [...ANIMATION_SIZES];
const speeds: AnimationSpeed[] = [...ANIMATION_SPEEDS];
const directions: AnimationDirection[] = [...ANIMATION_DIRECTIONS];
const slidePresets: AnimationPreset[] = [...ANIMATION_SLIDE_PRESETS];
const directionalPresets: AnimationPreset[] = ['push', 'pull'];

const BOX =
  'flex h-24 w-48 items-center justify-center rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 shadow-theme-sm dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200';

/** Toggle trigger used by the stories. */
const TOGGLE_BUTTON = `
  <button
    type="button"
    data-testid="anim-toggle"
    class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
    (click)="shown.set(!shown())"
  >
    Toggle element
  </button>
`;

const meta: Meta<AnimationStoryArgs> = {
  title: 'For Angular/Directives/Animation',
  component: DcfAnimationDirective,
  ...getStoryMeta<AnimationStoryArgs>([DcfAnimationDirective], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      preset: 'fade' as AnimationPreset,
      size: 'small' as AnimationSize,
      speed: 'medium' as AnimationSpeed,
      leaveSpeed: '' as AnimationSpeed | '',
      direction: 'forward' as AnimationDirection,
      fallback: 'fade' as AnimationPreset,
      child: '' as AnimationPreset | '',
    },
    argTypes: {
      preset: { control: 'select', options: ['', ...presets] },
      size: { control: 'select', options: sizes },
      speed: { control: 'select', options: speeds },
      leaveSpeed: { control: 'select', options: ['', ...speeds] },
      direction: { control: 'select', options: directions },
      fallback: { control: 'select', options: presets },
      child: { control: 'select', options: ['', ...presets] },
    },
    render: (args) => ({
      props: { ...args, shown: signal(true) },
      template: `
        <div class="flex flex-col items-start gap-4">
          ${TOGGLE_BUTTON}
          @if (shown()) {
            <div
              data-testid="anim-target"
              [dcfAnimation]="preset"
              [animationSize]="size"
              [animationSpeed]="speed"
              [animationLeaveSpeed]="leaveSpeed"
              [animationDirection]="direction"
              [animationDefault]="fallback"
              [animationChild]="child"
              class="${BOX}"
            >
              {{ preset || fallback }}
            </div>
          }
        </div>
      `,
    }),
  }),
};
export default meta;
type Story = StoryObj<AnimationStoryArgs>;

/**
 * @description Default toggle driven by Controls.
 * @summary The box enters and leaves with the chosen preset, size, speed, direction and child
 * preset; an empty preset uses the `fallback` input.
 */
export const Default: Story = {};

/**
 * @description Gallery of every preset.
 * @summary Each tile has its own Play button; playing a tile swaps the active element, so the
 * previous tile leaves while the new one enters.
 */
export const Presets: Story = {
  render: (args) => {
    const active = signal<AnimationPreset | null>(null);
    return {
      props: { ...args, active, presets, play: (preset: AnimationPreset) => active.set(preset) },
      template: `
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-5">
          @for (preset of presets; track preset) {
            <div class="flex flex-col items-center gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
              <span class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">{{ preset }}</span>
              <div class="flex h-24 w-full items-center justify-center overflow-hidden rounded-lg bg-gray-50 dark:bg-gray-900">
                @if (active() === preset) {
                  <div
                    [attr.data-testid]="'anim-target-' + preset"
                    [dcfAnimation]="preset"
                    [animationSize]="size"
                    [animationSpeed]="speed"
                    [animationDirection]="direction"
                    class="flex h-16 w-32 items-center justify-center rounded-lg bg-primary-50 text-sm font-medium text-primary-500 dark:bg-primary-500/20 dark:text-primary-400"
                  >
                    {{ preset }}
                  </div>
                }
              </div>
              <button
                type="button"
                class="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-gray-200"
                (click)="play(preset)"
              >
                Play
              </button>
            </div>
          }
        </div>
      `,
    };
  },
};

/**
 * @description Every size of the `slide-*` presets.
 * @summary A row per slide preset and column per size (`small`, `medium`, `full`); each tile
 * has its own Play button so the entered and left sizes can be compared.
 */
export const Sizes: Story = {
  render: (args) => {
    const active = signal<string | null>(null);
    const combos = slidePresets.flatMap((preset) => sizes.map((size) => ({ key: `${preset}-${size}`, preset, size })));
    return {
      props: {
        ...args,
        active,
        combos,
        play: (key: string) => active.set(key),
      },
      template: `
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          @for (combo of combos; track combo.key) {
            <div class="flex flex-col items-center gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
              <span class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">{{ combo.preset }} · {{ combo.size }}</span>
              <div class="flex h-24 w-full items-center justify-center overflow-hidden rounded-lg bg-gray-50 dark:bg-gray-900">
                @if (active() === combo.key) {
                  <div
                    [attr.data-testid]="'anim-target-' + combo.key"
                    [dcfAnimation]="combo.preset"
                    [animationSize]="combo.size"
                    [animationSpeed]="speed"
                    class="flex h-16 w-32 items-center justify-center rounded-lg bg-primary-50 text-sm font-medium text-primary-500 dark:bg-primary-500/20 dark:text-primary-400"
                  >
                    {{ combo.size }}
                  </div>
                }
              </div>
              <button
                type="button"
                class="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-gray-200"
                (click)="play(combo.key)"
              >
                Play
              </button>
            </div>
          }
        </div>
      `,
    };
  },
};

/**
 * @description The three speeds on a fading box.
 * @summary `fast`, `medium` and `slow` side by side; the local sheet overrides the `0.8s`
 * duration of the styles `.dcf-animation-fade` with the speed's enter and leave times.
 */
export const Speeds: Story = {
  render: (args) => {
    const active = signal<string | null>(null);
    const combos = speeds.map((speed) => ({ key: speed, speed }));
    return {
      props: { ...args, active, combos, play: (key: string) => active.set(key) },
      template: `
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          @for (combo of combos; track combo.key) {
            <div class="flex flex-col items-center gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
              <span class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">{{ combo.speed }}</span>
              <div class="flex h-24 w-full items-center justify-center overflow-hidden rounded-lg bg-gray-50 dark:bg-gray-900">
                @if (active() === combo.key) {
                  <div
                    [attr.data-testid]="'anim-target-' + combo.key"
                    [dcfAnimation]="'fade'"
                    [animationSpeed]="combo.speed"
                    class="flex h-16 w-32 items-center justify-center rounded-lg bg-primary-50 text-sm font-medium text-primary-500 dark:bg-primary-500/20 dark:text-primary-400"
                  >
                    {{ combo.speed }}
                  </div>
                }
              </div>
              <button
                type="button"
                class="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-gray-200"
                (click)="play(combo.key)"
              >
                Play
              </button>
            </div>
          }
        </div>
      `,
    };
  },
};

/**
 * @description Both directions of `push` and `pull`.
 * @summary A row per directional preset and column per direction, each with its own Play
 * button; the previous element leaves while the played one enters.
 */
export const Directions: Story = {
  render: (args) => {
    const active = signal<string | null>(null);
    const combos = directionalPresets.flatMap((preset) =>
      directions.map((direction) => ({ key: `${preset}-${direction}`, preset, direction }))
    );
    return {
      props: { ...args, active, combos, play: (key: string) => active.set(key) },
      template: `
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          @for (combo of combos; track combo.key) {
            <div class="flex flex-col items-center gap-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700">
              <span class="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">{{ combo.preset }} · {{ combo.direction }}</span>
              <div class="flex h-24 w-full items-center justify-center overflow-hidden rounded-lg bg-gray-50 dark:bg-gray-900">
                @if (active() === combo.key) {
                  <div
                    [attr.data-testid]="'anim-target-' + combo.key"
                    [dcfAnimation]="combo.preset"
                    [animationDirection]="combo.direction"
                    [animationSpeed]="speed"
                    class="flex h-16 w-32 items-center justify-center rounded-lg bg-primary-50 text-sm font-medium text-primary-500 dark:bg-primary-500/20 dark:text-primary-400"
                  >
                    {{ combo.direction }}
                  </div>
                }
              </div>
              <button
                type="button"
                class="cursor-pointer rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 dark:border-gray-700 dark:text-gray-200"
                (click)="play(combo.key)"
              >
                Play
              </button>
            </div>
          }
        </div>
      `,
    };
  },
};

/**
 * @description Two swapped elements: the outgoing one leaves while the incoming one enters.
 * @summary `Next` swaps to panel B going forward and `Back` swaps to panel A going back; both
 * panels share the preset and direction inputs, one playing its leave side and the other its
 * enter side at the same time.
 */
export const Swap: Story = {
  args: { preset: 'push' as AnimationPreset, direction: 'forward' as AnimationDirection },
  argTypes: {
    preset: { control: 'select', options: ['push', 'pull'] },
  },
  render: (args) => {
    const page = signal<'a' | 'b'>('a');
    const direction = signal<AnimationDirection>('forward');
    return {
      props: {
        ...args,
        page,
        direction,
        go: (target: 'a' | 'b', dir: AnimationDirection) => {
          direction.set(dir);
          page.set(target);
        },
      },
      template: `
        <div class="flex flex-col items-start gap-4">
          <div class="flex gap-2">
            <button
              type="button"
              data-testid="swap-back"
              class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
              (click)="go('a', 'back')"
            >
              Back
            </button>
            <button
              type="button"
              data-testid="swap-next"
              class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
              (click)="go('b', 'forward')"
            >
              Next
            </button>
          </div>
          <div class="relative h-48 w-72 overflow-hidden rounded-xl border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
            @if (page() === 'a') {
              <div
                data-testid="panel-a"
                [dcfAnimation]="preset"
                [animationDirection]="direction()"
                [animationSpeed]="speed"
                class="absolute inset-0 flex items-center justify-center bg-primary-50 text-sm font-medium text-primary-500 dark:bg-primary-500/20 dark:text-primary-400"
              >
                Panel A
              </div>
            } @else {
              <div
                data-testid="panel-b"
                [dcfAnimation]="preset"
                [animationDirection]="direction()"
                [animationSpeed]="speed"
                class="absolute inset-0 flex items-center justify-center bg-secondary-light-50 text-sm font-medium text-secondary-light-500 dark:bg-secondary-light-500/20 dark:text-secondary-light-400"
              >
                Panel B
              </div>
            }
          </div>
        </div>
      `,
    };
  },
};

/**
 * @description A fading scrim and a scaling surface inside it, the dialog composition.
 * @summary The removed element is the scrim (`fade`); its direct child surface plays the
 * `animationChild` preset (`scale`). Angular waits for the scrim's own animation and removes the
 * subtree with it, so both animations end in the same window.
 */
export const ScrimAndSurface: Story = {
  render: (args) => ({
    props: { ...args, shown: signal(true) },
    template: `
      <div class="flex flex-col items-start gap-4">
        ${TOGGLE_BUTTON}
        <div class="relative h-64 w-full overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-900">
          @if (shown()) {
            <div
              data-testid="anim-scrim"
              [dcfAnimation]="'fade'"
              [animationSpeed]="speed"
              [animationChild]="'scale'"
              class="absolute inset-0 grid place-items-center bg-gray-900/50"
            >
              <section
                data-testid="anim-surface"
                class="rounded-xl bg-white p-6 text-sm font-medium text-gray-900 shadow-2xl dark:bg-gray-800 dark:text-gray-100"
              >
                Dialog surface
              </section>
            </div>
          }
        </div>
      </div>
    `,
  }),
};

/**
 * @description Empty preset falls back to the component default.
 * @summary `preset` is empty and `fallback` is `scale`; the element uses the scale animation.
 */
export const Fallback: Story = {
  args: { preset: '', fallback: 'scale' as AnimationPreset },
};

/**
 * @description Dark palette: the directive only animates; the box follows the palette.
 * @summary Enters in dark mode with the in-canvas theme toggle; the box leaves and enters with
 * the scale preset.
 */
export const DarkMode: Story = {
  ...darkStory(
    `
      <div class="flex flex-col items-start gap-4">
        <button
          type="button"
          data-testid="anim-toggle"
          class="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          (click)="shown.set(!shown())"
        >
          Toggle element
        </button>
        @if (shown()) {
          <div
            data-testid="anim-target"
            [dcfAnimation]="'scale'"
            class="${BOX}"
          >
            scale
          </div>
        }
      </div>
    `,
    () => ({ shown: signal(true) })
  ),
};
