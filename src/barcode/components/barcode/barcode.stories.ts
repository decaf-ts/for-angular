import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { BarcodeTypes, DcfBarcodeComponent } from '@decaf-ts/for-angular/barcode';
import { darkStory } from 'src/stories/utils/dark-mode';
import { getStoryMeta } from 'src/stories/utils/story-meta';

const meta: Meta<DcfBarcodeComponent> = {
  title: 'Libraries/Barcode',
  component: DcfBarcodeComponent,
  ...getStoryMeta([DcfBarcodeComponent], [], {
    parameters: { dcfFrame: 'default' },
    args: {
      value: 'DECAF-1234-5678',
      type: BarcodeTypes.datamatrix,
      options: { scale: 4 } as never,
      label: 'component.barcode.label',
      className: '',
      enableDarkMode: true,
      renderErrorEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfBarcodeComponent>;

export const Default: Story = {
  render: (args) => ({
    props: args,
    template: '<ngx-decaf-barcode [value]="value" [type]="type" [options]="options" [label]="label" />',
  }),
};

export const Symbologies: Story = {
  render: () => ({
    template: `<div class="grid gap-4">
      <ngx-decaf-barcode value="DECAF-1234-5678" type="datamatrix" />
      <ngx-decaf-barcode value="DECAF-1234-5678" type="gs1datamatrix" />
      <ngx-decaf-barcode value="DECAF-1234-5678" type="qrcode" />
    </div>`,
  }),
};

export const LargePayload: Story = {
  args: { value: 'A'.repeat(1000), type: BarcodeTypes.qrcode },
};

export const InvalidPayload: Story = {
  args: { value: 'x'.repeat(4097) },
};

export const Empty: Story = { args: { value: '   ' } };

export const DarkMode: Story = {
  ...darkStory('<ngx-decaf-barcode [value]="value" [type]="type" [options]="options" />', (args) => args),
};
