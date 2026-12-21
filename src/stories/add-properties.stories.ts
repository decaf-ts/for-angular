import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { DcfAddPropertiesComponent } from '../lib/components/add-properties/add-properties.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate, enterDarkMode } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/add-properties
 * @description Storybook stories for `DcfAddPropertiesComponent` in the standard meta pattern.
 * @summary The meta component is the real component and every story is plain `args` (Controls
 * drive the default canvas). Coverage: the default editable properties object, the
 * `readonlyProperties` state (library read-only view with disabled round actions), the empty
 * edge case, the new-property flow (typing, add and discard round actions with row-specific
 * translated aria labels), the layout theme slots (`root`, `row`, `field`, `actions`, `addRow`),
 * `objectBuildEvent` wired through `fn()`, and the closing `Dark mode` story, which enters via
 * `enterDarkMode()` and carries the in-canvas theme toggle. Play functions query the
 * `ngx-decaf-input`/`ngx-decaf-button` composition through data attributes and component tags.
 */

const meta: Meta<DcfAddPropertiesComponent> = {
  title: 'For Angular/Add Properties',
  component: DcfAddPropertiesComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      className: '',
      enableDarkMode: true,
      uid: 'add-properties-story',
      locale: 'en',
      refreshing: false,
      localeChange: fn(),
      refreshingChange: fn(),
      inputObject: { name: 'Alice', role: 'admin' },
      readonlyProperties: ['name'],
      objectBuildEvent: fn(),
    },
    argTypes: {
      className: { control: 'text', description: 'Additional root wrapper classes' },
      enableDarkMode: { control: 'boolean', description: 'Follows the active palette when enabled' },
      inputObject: { control: 'object', description: 'Base properties rendered and merged into outputs' },
      readonlyProperties: { control: 'object', description: 'Property keys that cannot be edited or deleted' },
      uid: { control: 'text', description: 'Component identifier' },
      locale: { control: 'text', description: 'Component locale' },
      refreshing: { control: 'boolean', description: 'Component refresh state' },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfAddPropertiesComponent>;

/** Default canvas: all content comes from inputs, so Controls drive it live. */
export const Default: Story = {};

/** Keys listed in `readonlyProperties` render read-only with disabled action buttons. */
export const ReadonlyProperties: Story = {
  name: 'Readonly properties',
  args: {
    inputObject: { id: '42', name: 'Alice', role: 'admin' },
    readonlyProperties: ['id', 'name'],
  },
};

/** Empty base object: only the new-property row renders. */
export const Empty: Story = {
  name: 'Empty',
  args: {
    inputObject: {},
    readonlyProperties: [],
  },
};

/**
 * New-property flow: typing a name reveals the add and discard icon buttons; adding emits the
 * merged object and appends the new row.
 */
export const AddProperty: Story = {
  name: 'Add property',
  args: {
    inputObject: { name: 'Alice' },
    readonlyProperties: [],
  },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-add-properties [inputObject]="inputObject" [readonlyProperties]="readonlyProperties" (objectBuildEvent)="objectBuildEvent($event)"></ngx-decaf-add-properties>`,
  }),
  play: async ({ canvasElement, args }) => {
    const host = canvasElement.querySelector('ngx-decaf-add-properties') as HTMLElement;
    const addRow = host.querySelector('[data-add-properties-add-row]') as HTMLElement;
    const inputs = Array.from(addRow.querySelectorAll<HTMLInputElement>('ngx-decaf-input input'));
    await userEvent.type(inputs[0], 'age');
    await userEvent.type(inputs[1], '30');
    const actions = () => Array.from(addRow.querySelectorAll<HTMLElement>('[data-add-properties-action]'));
    await waitFor(() => expect(actions()).toHaveLength(2));
    await userEvent.click(actions()[0].querySelector('button') as HTMLButtonElement);
    await waitFor(() => expect(host.querySelectorAll('[data-add-properties-key]')).toHaveLength(2));
    expect(args.objectBuildEvent).toHaveBeenCalled();
  },
};

/** Discard the draft from the new-property row, leaving the existing rows untouched. */
export const DiscardDraft: Story = {
  name: 'Discard draft',
  args: {
    inputObject: { name: 'Alice' },
    readonlyProperties: [],
  },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('ngx-decaf-add-properties') as HTMLElement;
    const addRow = host.querySelector('[data-add-properties-add-row]') as HTMLElement;
    const inputs = Array.from(addRow.querySelectorAll<HTMLInputElement>('ngx-decaf-input input'));
    await userEvent.type(inputs[0], 'temp');
    await userEvent.type(inputs[1], 'value');
    const actions = () => Array.from(addRow.querySelectorAll<HTMLElement>('[data-add-properties-action]'));
    await waitFor(() => expect(actions()).toHaveLength(2));
    await userEvent.click(actions()[1].querySelector('button') as HTMLButtonElement);
    await waitFor(() => expect(actions()).toHaveLength(0));
    expect(inputs[0].value).toBe('');
    expect(inputs[1].value).toBe('');
  },
};

/** Enters in dark mode (`enterDarkMode()`) with the in-canvas toggle. */
export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: () =>
    darkModeTemplate(
      `
        <div class="space-y-5">
          <ngx-decaf-add-properties [inputObject]="{ name: 'Alice', role: 'admin' }" [readonlyProperties]="['name']"></ngx-decaf-add-properties>
          <ngx-decaf-add-properties [inputObject]="{}"></ngx-decaf-add-properties>
        </div>
      `,
      'Add Properties Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-add-properties [theme]="theme"></ngx-decaf-add-properties>`,
  }),
};
