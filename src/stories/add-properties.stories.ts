import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { DcfAddPropertiesComponent } from '../lib/components/add-properties/add-properties.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/add-properties
 * @description Storybook stories for `DcfAddPropertiesComponent` in the standard meta pattern.
 * @summary The meta component is the real component and every story is plain `args` (Controls
 * drive the default canvas). Coverage: the default editable properties object, the
 * `readonlyProperties` state, the empty edge case, the new-property flow (typing, add and
 * discard icon buttons with translated aria labels), every theme slot, `objectBuildEvent` wired
 * through `fn()`, and the closing `Dark mode` story, which enters in dark and carries the
 * in-canvas theme toggle.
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
    const addRow = host.querySelector('.dcf-add-properties-add') as HTMLElement;
    const inputs = Array.from(addRow.querySelectorAll<HTMLInputElement>('input'));
    await userEvent.type(inputs[0], 'age');
    await userEvent.type(inputs[1], '30');
    await waitFor(() => expect(addRow.querySelectorAll('button')).toHaveLength(2));
    await userEvent.click(addRow.querySelectorAll<HTMLButtonElement>('button')[0]);
    await waitFor(() => expect(host.querySelectorAll('.dcf-add-properties-row')).toHaveLength(2));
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
    const addRow = host.querySelector('.dcf-add-properties-add') as HTMLElement;
    const inputs = Array.from(addRow.querySelectorAll<HTMLInputElement>('input'));
    await userEvent.type(inputs[0], 'temp');
    await userEvent.type(inputs[1], 'value');
    await waitFor(() => expect(addRow.querySelectorAll('button')).toHaveLength(2));
    await userEvent.click(addRow.querySelectorAll<HTMLButtonElement>('button')[1]);
    await waitFor(() => expect(addRow.querySelectorAll('button')).toHaveLength(0));
    expect(inputs[0].value).toBe('');
    expect(inputs[1].value).toBe('');
  },
};

/** Enters in dark mode (the decorator applies `dcf-palette-dark`) with the in-canvas toggle. */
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
