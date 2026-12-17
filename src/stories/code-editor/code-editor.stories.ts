import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { DcfCodeEditorComponent } from '@decaf-ts/for-angular/code-editor';
import { darkModeTemplate, enterDarkMode } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/code-editor
 * @description Stories for the CodeMirror code and formula editor.
 * @summary Carries the four upstream examples into the canonical Components set, with the palette
 * syntax states, caller classes, the two height inputs and a closing dark-palette story. Meta args
 * expose the signal inputs and model in Controls; `Default` types one character and asserts the
 * `codeChange` spy. Deliberate omissions: `enableDarkMode` has no visual effect on the editor (the
 * surface is statically One Dark and the flag only gates the host `dcf-palette-dark` class), and
 * `handlers`, `events`, `locale`, `refreshing` and `uid` are contract registries populated by the
 * rendering engine, not user-facing options.
 */
const codeChange = fn();

const meta: Meta<DcfCodeEditorComponent> = {
  title: 'Libraries/Code Editor',
  component: DcfCodeEditorComponent,
  ...getStoryMeta([], [], {
    args: {
      mode: 'code',
      code: 'const value = $input.value;\nif (typeof value !== "number") {\n  throw new Error("value must be a number");\n}\nreturn value * 2;',
      placeholder: 'return $input.value * 2;',
      ariaLabel: '',
      className: '',
      height: '',
      minHeight: '',
      uid: 'code-editor-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
      codeChange,
    },
    argTypes: {
      mode: { control: 'inline-radio', options: ['code', 'formula'] },
    },
  }),
};
export default meta;
type Story = StoryObj<DcfCodeEditorComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('.cm-content')).not.toBeNull());
    const content = canvasElement.querySelector('.cm-content') as HTMLElement;
    content.focus();
    await userEvent.type(content, 'x');
    await waitFor(() => expect(codeChange).toHaveBeenCalled());
  },
};

export const CodeWithSyntaxError: Story = {
  name: 'Code with syntax error',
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

export const CustomHeight: Story = {
  name: 'Custom height',
  args: { height: '240px', minHeight: '120px' },
};

export const DarkMode: Story = {
  name: 'Dark mode',
  decorators: [enterDarkMode()],
  render: (args) => ({
    ...darkModeTemplate(
      '<ngx-decaf-code-editor [mode]="mode" [(code)]="code" [placeholder]="placeholder" [ariaLabel]="ariaLabel" [className]="className" [enableDarkMode]="enableDarkMode" />',
      'Code Editor Theme'
    ),
    props: { ...args },
  }),
  args: { mode: 'code', code: 'return $input.value * 2;' },
};
