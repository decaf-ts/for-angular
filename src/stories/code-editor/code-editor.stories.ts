import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/code-editor
 * @description Stories for the CodeMirror code and formula editor.
 * @summary Carries the four upstream examples into the canonical Components set, with caller
 * classes and a closing dark-palette story. Meta args expose the signal inputs and model in Controls.
 */
const meta: Meta<DcfCodeEditorComponent> = {
  title: 'Components/Code Editor',
  component: DcfCodeEditorComponent,
  ...getStoryMeta([], [], {
    args: {
      mode: 'code',
      code: 'const value = $input.value;\nif (typeof value !== "number") {\n  throw new Error("value must be a number");\n}\nreturn value * 2;',
      placeholder: 'return $input.value * 2;',
      ariaLabel: '',
      className: '',
      uid: 'code-editor-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      codeChange: fn(),
    },
    argTypes: {
      mode: { control: 'inline-radio', options: ['code', 'formula'] },
    },
  }),
};
export default meta;
type Story = StoryObj<DcfCodeEditorComponent>;

export const Default: Story = {};

export const CodeWithSyntaxError: Story = {
  args: {
    mode: 'code',
    placeholder: 'return ...',
    code: 'return $input.value * ;',
  },
};

export const Formula: Story = {
  args: {
    mode: 'formula',
    placeholder: '$input.value > 0',
    code: '$input.value > 0',
  },
};

export const Empty: Story = {
  args: { mode: 'code', placeholder: 'Write your code here', code: '' },
};

export const CallerClasses: Story = {
  name: 'Caller classes',
  args: { className: 'max-w-md border border-gray-200 dark:border-gray-700' },
};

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
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-code-editor [mode]="mode" [(code)]="code" [placeholder]="placeholder" [ariaLabel]="ariaLabel" [className]="className" [enableDarkMode]="enableDarkMode" />',
      'Code Editor Theme'
    ),
    props: args,
  }),
  args: { mode: 'code', code: 'return $input.value * 2;' },
};
