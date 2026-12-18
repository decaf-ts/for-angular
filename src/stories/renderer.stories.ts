import type { Meta, StoryObj } from '@storybook/angular-vite';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { fn } from 'storybook/test';
import { DemoModel } from '../app/models/DemoModel';
import { DcfCardComponent } from '../lib/components/card/card.component';
import { DcfRendererComponent } from '../lib/components/renderer/renderer.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/renderer
 * @description Storybook stories for {@link DcfRendererComponent}, the public renderer of the
 * Decaf rendering engine, in the standard meta pattern (real component as the meta target, no
 * host classes, helper-owned shell).
 * @summary Covers both render sources — a direct component (registered selector and component
 * `Type`) and a decorated model (instance and registered name) — plus caller content projection
 * into the rendered component, explicit tag overrides for model operations, `listenEvent` event bubbling wired to an Actions
 * spy, and the closing `Dark mode` story — it enters in dark (a story decorator forces
 * `dcf-palette-dark` on mount) and carries the in-canvas theme toggle button. Engine globals
 * (environment, i18n, dynamic registry) come from `preview.ts`; the model-source stories render
 * from decorator metadata and never resolve a repository, so no db adapter is seeded here. The
 * `children` input is deliberately not exercised here: it carries engine `RenderDefinition[]`
 * materialized by parent renderers (layout, fixture hosts), not by a story template, and there
 * is no production child-consuming component to host it — renderer specs cover it. The model
 * READ/UPDATE/DELETE variants are a complement ported from the upstream
 * `model-renderer.stories.ts` (its separate `ModelRendererComponent` is this repository's single
 * `DcfRendererComponent` model branch); the upstream `projectable` input does not exist here —
 * projection is implicit through caller content and is covered by `ProjectedContent`.
 */

const meta: Meta<DcfRendererComponent> = {
  title: 'For Angular/Renderer',
  component: DcfRendererComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {}),
};
export default meta;
type Story = StoryObj<DcfRendererComponent>;

/**
 * @description Direct component source resolved by registered selector.
 * @summary `[tag]="'ngx-decaf-card'"` has the highest selection precedence: the engine
 * materializes the registered card and hydrates the caller `props` bag onto its declared inputs.
 */
export const Default: Story = {
  args: { theme: undefined },
  render: (args) => ({
    props: { ...args, listenEvent: fn() },
    template: `
      <div class="mx-auto max-w-md">
        <ngx-decaf-renderer [theme]="theme"
          [tag]="'ngx-decaf-card'"
          [props]="{ title: 'Rendered by tag', description: 'Dynamically materialized by the engine from a registered selector.', image: 'https://picsum.photos/seed/dcf-renderer-card/640/360', imageAlt: 'Rendered card cover' }"
          (listenEvent)="listenEvent($event)"
        />
      </div>
    `,
  }),
};

/**
 * @description Direct component source given as a component `Type`.
 * @summary The `tag` input also accepts a class reference; no registry lookup happens and
 * the engine renders the provided type directly with the caller `props`.
 */
export const ComponentTypeSource: Story = {
  name: 'Component type source',
  render: (args) => ({
    props: { ...args, listenEvent: fn(), cardType: DcfCardComponent },
    template: `
      <div class="mx-auto max-w-md">
        <ngx-decaf-renderer
          [tag]="cardType"
          [props]="{ title: 'Rendered by type', description: 'The engine received the DcfCardComponent class itself, not a selector.' }"
          (listenEvent)="listenEvent($event)"
        />
      </div>
    `,
  }),
};

/**
 * @description Caller content projected into the rendered component.
 * @summary Content inside the renderer element becomes real `projectableNodes`: the engine moves
 * it into the created card's `<ng-content>` slots, separate from the `children` definitions path.
 */
export const ProjectedContent: Story = {
  name: 'Projected content',
  render: (args) => ({
    props: { ...args, listenEvent: fn() },
    template: `
      <div class="mx-auto max-w-md">
        <ngx-decaf-renderer
          [component]="'ngx-decaf-card'"
          [props]="{ title: 'Projected content', description: 'The body below is caller content moved into the card slots.' }"
          (listenEvent)="listenEvent($event)"
        >
          <p class="text-sm text-gray-600 dark:text-gray-300">
            This paragraph was written on the story template and projected through the renderer
            into the dynamically created card.
          </p>
        </ngx-decaf-renderer>
      </div>
    `,
  }),
};

/**
 * @description Model source: a decorated model instance renders through its metadata.
 * @summary `DemoModel` is registered as `ngx-decaf-crud-form`, so the renderer materializes the
 * CRUD form with one field per model property; the delivered `operation` (CREATE here) drives the
 * form's editable state exactly like the app's create flow.
 */
export const ModelSource: Story = {
  name: 'Model source',
  render: (args) => ({
    props: {
      ...args,
      listenEvent: fn(),
      demoModel: new DemoModel({ name: 'Demo Item' }),
      operation: OperationKeys.CREATE,
    },
    template: `
      <div class="mx-auto max-w-2xl">
        <ngx-decaf-renderer [model]="demoModel" [operation]="operation" (listenEvent)="listenEvent($event)" />
      </div>
    `,
  }),
};

/**
 * @description Model source under READ.
 * @summary Complement from the upstream `model-renderer.stories.ts`: the same decorated model
 * rendered with `operation` READ — the form materializes read-only, hydrated from the instance.
 */
export const ModelSourceRead: Story = {
  name: 'Model source · READ',
  render: (args) => ({
    props: {
      ...args,
      listenEvent: fn(),
      demoModel: new DemoModel({ id: 1, name: 'Demo Item' }),
      operation: OperationKeys.READ,
    },
    template: `
      <div class="mx-auto max-w-2xl">
        <ngx-decaf-renderer [model]="demoModel" [operation]="operation" (listenEvent)="listenEvent($event)" />
      </div>
    `,
  }),
};

/**
 * @description Model source under UPDATE.
 * @summary Complement from the upstream `model-renderer.stories.ts`: the loaded record renders
 * editable for the update flow.
 */
export const ModelSourceUpdate: Story = {
  name: 'Model source · UPDATE',
  render: (args) => ({
    props: {
      ...args,
      listenEvent: fn(),
      demoModel: new DemoModel({ id: 1, name: 'Demo Item' }),
      operation: OperationKeys.UPDATE,
    },
    template: `
      <div class="mx-auto max-w-2xl">
        <ngx-decaf-renderer [model]="demoModel" [operation]="operation" (listenEvent)="listenEvent($event)" />
      </div>
    `,
  }),
};

/**
 * @description Model source under DELETE.
 * @summary Complement from the upstream `model-renderer.stories.ts`: the delete-confirmation
 * surface (not a form — no form group is created for DELETE).
 */
export const ModelSourceDelete: Story = {
  name: 'Model source · DELETE',
  render: (args) => ({
    props: {
      ...args,
      listenEvent: fn(),
      demoModel: new DemoModel({ id: 1, name: 'Demo Item' }),
      operation: OperationKeys.DELETE,
    },
    template: `
      <div class="mx-auto max-w-2xl">
        <ngx-decaf-renderer [model]="demoModel" [operation]="operation" (listenEvent)="listenEvent($event)" />
      </div>
    `,
  }),
};

/**
 * @description Explicit tag override for a model operation.
 * @summary With a model source and `operation` READ, the explicit tag selects the card while the
 * model still supplies the renderer's repository context.
 */
export const ExplicitTagOverride: Story = {
  name: 'Explicit tag override',
  render: (args) => ({
    props: {
      ...args,
      listenEvent: fn(),
      operation: OperationKeys.READ,
      demoModel: new DemoModel({ name: 'Read-rendered card' }),
      globals: {
        title: 'Read-rendered card',
        description: 'Selected by the explicit tag for READ while retaining model context.',
      },
    },
    template: `
      <div class="mx-auto max-w-md">
        <ngx-decaf-renderer
          [model]="demoModel"
          [tag]="'ngx-decaf-card'"
          [operation]="operation"
          [globals]="globals"
          (listenEvent)="listenEvent($event)"
        />
      </div>
      <p class="mx-auto max-w-md text-xs text-gray-500 dark:text-gray-400">The explicit tag selects the card; the model remains the data and repository source.</p>
    `,
  }),
};

/**
 * @description Event bubbling from the rendered tree.
 * @summary The card renders as a button; every engine-materialized output is republished through
 * `listenEvent` as `{ component, name, ...event }`. Click the card and the Actions panel logs the
 * bubbled `clickEvent`.
 */
export const EventBubbling: Story = {
  name: 'Event bubbling',
  args: {
    listenEvent: fn(),
  },
  render: (args) => ({
    props: { ...args },
    template: `
      <div class="mx-auto max-w-md">
        <ngx-decaf-renderer
          [tag]="'ngx-decaf-card'"
          [props]="{ title: 'Clickable rendered card', description: 'The whole card behaves as a button; its clickEvent bubbles to listenEvent.', button: true }"
          (listenEvent)="listenEvent($event)"
        />
      </div>
      <p class="mx-auto max-w-md text-xs text-gray-500 dark:text-gray-400">Click the card — the Actions panel logs the bubbled event payload.</p>
    `,
  }),
};

/**
 * Dark mode: the engine-materialized card surfaces under the dark palette — the selector-sourced
 * cover card and the clickable card. Enters in dark mode — the story decorator applies
 * `dcf-palette-dark` on mount (the same contract the toolbar global uses) — and the in-canvas
 * theme toggle button flips to light and back inside the story.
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
  render: () => ({
    props: { listenEvent: fn() },
    template: darkModeTemplate(
      `
      <div class="space-y-8">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">selector source</h4>
          <div class="mx-auto max-w-md">
            <ngx-decaf-renderer
              [component]="'ngx-decaf-card'"
              [props]="{ title: 'Rendered by tag', description: 'Dynamically materialized by the engine from a registered selector.', image: 'https://picsum.photos/seed/dcf-renderer-card-dark/640/360', imageAlt: 'Rendered card cover' }"
              (listenEvent)="listenEvent($event)"
            />
          </div>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">clickable card</h4>
          <div class="mx-auto max-w-md">
            <ngx-decaf-renderer
              [component]="'ngx-decaf-card'"
              [props]="{ title: 'Clickable rendered card', description: 'The whole card behaves as a button; its clickEvent bubbles to listenEvent.', button: true }"
              (listenEvent)="listenEvent($event)"
            />
          </div>
        </div>
      </div>
    `,
      'Renderer Theme Colors'
    ).template,
  }),
};
