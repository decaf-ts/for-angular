import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfPinComponent } from '../lib/components/form-elements/pin/pin.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

/**
 * @module stories/pin
 * @description Storybook stories for DcfPinComponent in the standard meta pattern (real component
 * as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas (every input controllable live), the `Fills`
 * gallery (`outline`/`solid`), the `Types` gallery (`tel`/`number`/`text`/`password`), the
 * `Lengths` gallery (4/6 boxes), the `States` gallery (masked, unmasked, disabled, error, success,
 * icon, reason above/below, hint, required, alphanumeric `onlyNumbers=false`), the `Confirm` story
 * (`mustConfirmCode` with intro/confirm texts, reason and both `resetOnMismatch` modes) and the
 * closing `Dark mode` story. Every output is wired with `fn()` for the Actions panel.
 */
const meta: Meta<DcfPinComponent> = {
  title: 'For Angular/Form Elements/Pin',
  component: DcfPinComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    args: {
      theme: undefined,
      label: 'PIN',
      name: 'pin',
      length: 4,
      type: 'tel',
      inputMode: 'numeric',
      onlyNumbers: true,
      isCodeHidden: true,
      mustConfirmCode: false,
      resetOnMismatch: false,
      reasonText: '',
      reasonPosition: 'above',
      showIcon: false,
      fill: 'outline',
      code: undefined,
      initialFocusField: 0,
      isPrevFocusableAfterClearing: true,
      isFocusingOnLastByClickIfFilled: false,
      disabled: false,
      readonly: false,
      required: false,
      autocapitalize: 'off',
      introText: 'component.pin.intro',
      confirmText: 'component.pin.confirm',
      hint: '',
      inputEvent: fn(),
      changeEvent: fn(),
      blurEvent: fn(),
      focusEvent: fn(),
      codeChangeEvent: fn(),
      codeCompleteEvent: fn(),
    },
    argTypes: {
      length: { control: 'number', description: 'Number of one-digit boxes (default 4)' },
      type: {
        control: 'inline-radio',
        options: ['tel', 'number', 'text', 'password'],
        description: 'HTML input type of each box (default tel)',
      },
      inputMode: { control: 'text', description: 'inputmode attribute for mobile keyboards' },
      onlyNumbers: { control: 'boolean', description: 'Restricts input to digits' },
      isCodeHidden: { control: 'boolean', description: 'Masks filled boxes with a security disc' },
      mustConfirmCode: { control: 'boolean', description: 'Enables the two-step confirm flow' },
      resetOnMismatch: {
        control: 'boolean',
        description: 'Clears the confirm entry on a mismatch; default false keeps it for editing',
      },
      reasonText: { control: 'text', description: 'Translation key for the reason text' },
      reasonPosition: {
        control: 'inline-radio',
        options: ['above', 'below'],
        description: 'Reason text placement relative to the boxes',
      },
      showIcon: { control: 'boolean', description: 'Shows the optional lock icon' },
      fill: { control: 'inline-radio', options: ['outline', 'solid'], description: 'Box border style' },
      code: { control: 'text', description: 'Initial or controlled pin code' },
      initialFocusField: { control: 'number', description: 'Box focused on mount' },
      isPrevFocusableAfterClearing: {
        control: 'boolean',
        description: 'Backspace moves focus to the previous box',
      },
      isFocusingOnLastByClickIfFilled: {
        control: 'boolean',
        description: 'Clicking a filled pin focuses the last box',
      },
      disabled: { control: 'boolean', description: 'Disables all boxes' },
      readonly: { control: 'boolean', description: 'Renders the read-only masked branch' },
      required: { control: 'boolean', description: 'Renders the required marker on the label' },
      autocapitalize: { control: 'text', description: 'autocapitalize attribute of the boxes' },
      introText: { control: 'text', description: 'Translation key for the entry title' },
      confirmText: { control: 'text', description: 'Translation key for the confirm title' },
      hint: { control: 'text', description: 'Helper text under the field' },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfPinComponent>;

export const Default: Story = {};

export const Fills: Story = {
  name: 'Fills',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-6">
        <ngx-decaf-pin name="fillOutline" label="Outline" fill="outline"></ngx-decaf-pin>
        <ngx-decaf-pin name="fillSolid" label="Solid" fill="solid"></ngx-decaf-pin>
      </div>
    `,
  }),
};

export const Types: Story = {
  name: 'Types',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-6">
        <ngx-decaf-pin name="typeTel" label="tel" type="tel"></ngx-decaf-pin>
        <ngx-decaf-pin name="typeNumber" label="number" type="number"></ngx-decaf-pin>
        <ngx-decaf-pin name="typeText" label="text" type="text" [onlyNumbers]="false"></ngx-decaf-pin>
        <ngx-decaf-pin name="typePassword" label="password" type="password"></ngx-decaf-pin>
      </div>
    `,
  }),
};

export const Lengths: Story = {
  name: 'Lengths',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-6">
        <ngx-decaf-pin name="length4" label="4 digits" [length]="4"></ngx-decaf-pin>
        <ngx-decaf-pin name="length6" label="6 digits" [length]="6"></ngx-decaf-pin>
      </div>
    `,
  }),
};

export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="grid max-w-3xl gap-6 sm:grid-cols-2">
        <ngx-decaf-pin name="stateMasked" label="Masked (default)" code="12"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateVisible" label="Visible" code="12" [isCodeHidden]="false"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateDisabled" label="Disabled" [disabled]="true"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateError" label="Error" [error]="true"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateSuccess" label="Success" code="1234" [success]="true"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateIcon" label="With icon" [showIcon]="true"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateReasonAbove" label="Reason above" reasonText="We sent a code to your email"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateReasonBelow" label="Reason below" reasonText="We sent a code to your email" reasonPosition="below"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateAlphanumeric" label="Alphanumeric" [onlyNumbers]="false" hint="Letters and digits allowed"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateRequired" label="Required" [required]="true" hint="4 digit code"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateReadonly" label="Read only" code="1234" [readonly]="true"></ngx-decaf-pin>
        <ngx-decaf-pin name="stateFocusLast" label="Click focuses last" code="1234" [isFocusingOnLastByClickIfFilled]="true"></ngx-decaf-pin>
      </div>
    `,
  }),
};

export const Confirm: Story = {
  name: 'Confirm',
  render: () => ({
    template: `
      <div class="flex flex-wrap items-end gap-6">
        <ngx-decaf-pin
          name="confirmPin"
          label="Confirm PIN"
          [mustConfirmCode]="true"
          [showIcon]="true"
          reasonText="Enter the code twice to confirm"
        ></ngx-decaf-pin>
        <ngx-decaf-pin
          name="confirmCustom"
          label="Custom texts"
          [mustConfirmCode]="true"
          introText="component.pin.intro"
          confirmText="component.pin.confirm"
        ></ngx-decaf-pin>
        <ngx-decaf-pin
          name="confirmResetOnMismatch"
          label="Reset on mismatch"
          [mustConfirmCode]="true"
          [resetOnMismatch]="true"
        ></ngx-decaf-pin>
      </div>
    `,
  }),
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
  render: () =>
    darkModeTemplate(
      `
      <div class="space-y-6">
        <ngx-decaf-pin name="darkDefault" label="Default"></ngx-decaf-pin>
        <ngx-decaf-pin name="darkFilled" label="With value" code="1234"></ngx-decaf-pin>
        <ngx-decaf-pin name="darkSolid" label="Solid" fill="solid"></ngx-decaf-pin>
        <ngx-decaf-pin name="darkError" label="Error" [error]="true"></ngx-decaf-pin>
        <ngx-decaf-pin name="darkSuccess" label="Success" code="1234" [success]="true"></ngx-decaf-pin>
        <ngx-decaf-pin name="darkDisabled" label="Disabled" [disabled]="true"></ngx-decaf-pin>
        <ngx-decaf-pin name="darkConfirm" label="Confirm" [mustConfirmCode]="true" [showIcon]="true"></ngx-decaf-pin>
      </div>
    `,
      'Pin Theme Colors'
    ),
};

export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-pin [theme]="theme"></ngx-decaf-pin>`,
  }),
};
