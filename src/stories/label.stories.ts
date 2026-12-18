import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfLabelComponent } from '../lib/components/form-elements/label/label.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/label
 * @description Storybook stories for DcfLabelComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary The label is a presentational form element: it renders the `label`/`text` input
 * (translated through ngx-translate) or projected content, the `for` control link, the required
 * asterisk and the caller `className`. Coverage: the args-driven `Default` canvas (every input
 * bound so Controls drive it live), the `Required` state, the `ProjectedContent` slot gallery and
 * the closing `Dark mode` story — it enters in dark (a story decorator forces `dcf-palette-dark`
 * on mount) and carries the in-canvas theme toggle button.
 */
const meta: Meta<DcfLabelComponent> = {
  title: 'For Angular/Form Elements/Label',
  component: DcfLabelComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      uid: '',
      label: 'Username',
      text: '',
      for: 'username-input',
      required: false,
      className: '',
    },
    argTypes: {
      label: {
        control: 'text',
        description: 'Label text or translation key rendered inside the label',
      },
      text: {
        control: 'text',
        description: 'Fallback/alias label text used when `label` is not set',
      },
      for: {
        control: 'text',
        description: 'HTML `for` attribute linking the label to a form control ID or name',
      },
      required: {
        control: 'boolean',
        description: 'Renders the red required asterisk after the label',
      },
      className: {
        control: 'text',
        description: 'Additional classes appended to the label element',
      },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfLabelComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-label [theme]="theme" [uid]="uid" [label]="label" [text]="text" [for]="for" [required]="required" [className]="className" />`,
  }),
};

/**
 * State story: the required marker (red asterisk) rendered after the label text.
 */
export const Required: Story = {
  args: {
    label: 'Email Address',
    for: 'email-input',
    required: true,
  },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-label [uid]="uid" [label]="label" [text]="text" [for]="for" [required]="required" [className]="className" />`,
  }),
};

/**
 * Slots gallery: projected content replaces the input-driven text (the `<ng-content>` branch).
 */
export const ProjectedContent: Story = {
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-label [for]="for" [required]="required" [className]="className">
      <span class="italic font-semibold">Custom projected label</span>
    </ngx-decaf-label>`,
  }),
};

/**
 * Dark mode: the label tokens under the dark palette — plain, required, projected content and a
 * custom `className` treatment. Enters in dark mode — the story decorator applies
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
  render: () =>
    darkModeTemplate(
      `
      <div class="space-y-4">
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Plain</h4>
          <ngx-decaf-label label="Username" for="username-input" />
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Required</h4>
          <ngx-decaf-label label="Email Address" for="email-input" [required]="true" />
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Projected content</h4>
          <ngx-decaf-label for="terms-input">
            <span class="italic font-semibold">Custom projected label</span>
          </ngx-decaf-label>
        </div>
        <div>
          <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">Custom class</h4>
          <ngx-decaf-label label="Api Key" for="api-key-input" className="uppercase tracking-wide" [required]="true" />
        </div>
      </div>
    `,
      'Label Theme Colors'
    ),
};
