import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfScannerComponent } from '@decaf-ts/for-angular/scanner';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

/**
 * @module stories/scanner
 * @description Storybook stories for `DcfScannerComponent`.
 * @summary The meta component is the real component and Controls drive the default canvas. Coverage: the default
 * format set, a retail format set (`ean_13`, `upc_a`), the close button, the scanner without crop mask or manual
 * entry, a short manual-entry limit, the fullscreen scanner and the closing `Dark mode` story. Every output is wired
 * with `fn()`. The canvas needs a real camera, the browser permission and `@zxing/browser` installed (a peer of
 * `@zxing/ngx-scanner`); without a camera the error modal opens, which is also a covered state.
 */
const meta: Meta<DcfScannerComponent> = {
  title: 'Libraries/Scanner',
  component: DcfScannerComponent,
  ...getStoryMeta([DcfScannerComponent], [], {
    parameters: { dcfFrame: 'small' },
    argTypes: {
      formats: {
        control: 'check',
        options: ['qr_code', 'data_matrix', 'code_128', 'code_39', 'ean_13', 'ean_8', 'upc_a', 'upc_e'],
        description: 'Accepted formats; unset accepts data_matrix, code_128 and qr_code',
      },
    },
    args: {
      pauseAfterScan: 2000,
      showCropMask: true,
      allowManualInput: true,
      manualMaxLength: 256,
      showClose: false,
      fullscreen: false,
      className: 'max-w-md',
      enableDarkMode: true,
      scannedEvent: fn(),
      failedEvent: fn(),
      closedEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfScannerComponent>;

export const Default: Story = {};

export const RetailFormats: Story = {
  name: 'Retail formats',
  args: { formats: ['ean_13', 'upc_a'] },
};

export const WithClose: Story = {
  name: 'With close button',
  args: { showClose: true },
};

export const Minimal: Story = {
  name: 'No crop mask, no manual entry',
  args: { showCropMask: false, allowManualInput: false },
};

export const ShortManualEntry: Story = {
  name: 'Manual entry limited to 13 characters',
  args: { manualMaxLength: 13 },
};

export const Fullscreen: Story = {
  args: { fullscreen: true, showClose: true },
};

export const DarkMode: Story = {
  ...darkStory('<ngx-decaf-scanner [showClose]="true" />', (args) => args),
  name: 'Dark mode',
};
