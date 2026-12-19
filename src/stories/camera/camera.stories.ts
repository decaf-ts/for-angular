import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfCameraComponent } from '@decaf-ts/for-angular/camera';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/camera
 * @description Storybook stories for `DcfCameraComponent`.
 * @summary The meta component is the real component and Controls drive the default canvas. Coverage: the front
 * camera default, the rear camera, the `mirrored` override, the manual start (`autostart` false), the fullscreen
 * preview and the closing `Dark mode` story. Every output is wired with `fn()`. The canvas needs a real camera and
 * the browser permission; without them the component shows its error state, which is also a covered state.
 */
const meta: Meta<DcfCameraComponent> = {
  title: 'Libraries/Camera',
  component: DcfCameraComponent,
  ...getStoryMeta([DcfCameraComponent], [], {
    argTypes: {
      facing: {
        control: 'inline-radio',
        options: ['user', 'environment'],
        description: 'Camera asked through video.facingMode',
      },
      mirrored: {
        control: 'select',
        options: [undefined, true, false],
        description: 'Preview flip; unset follows facing',
      },
    },
    args: {
      autostart: true,
      facing: 'user',
      fullscreen: false,
      label: '',
      className: 'max-w-md',
      enableDarkMode: true,
      failedEvent: fn(),
      devicesFoundEvent: fn(),
      readyEvent: fn(),
    },
  }),
};
export default meta;
type Story = StoryObj<DcfCameraComponent>;

export const Default: Story = {};

export const RearCamera: Story = {
  name: 'Rear camera',
  args: { facing: 'environment' },
};

export const MirroringOff: Story = {
  name: 'Mirroring off',
  args: { facing: 'user', mirrored: false },
};

export const ManualStart: Story = {
  name: 'Manual start and capture',
  render: (args) => ({
    props: { ...args, photo: '' },
    template: `
      <div class="flex max-w-md flex-col gap-3">
        <ngx-decaf-camera #camera [autostart]="false" [facing]="facing" (failedEvent)="failedEvent($event)" />
        <div class="flex gap-2">
          <button type="button" class="dcf-touch-target rounded-lg bg-primary-600 px-4 text-sm text-white dark:bg-primary-500 dark:text-white" (click)="camera.start()">Start</button>
          <button type="button" class="dcf-touch-target rounded-lg border border-gray-300 px-4 text-sm text-gray-700 dark:border-gray-600 dark:text-gray-200" (click)="photo = camera.capture()" [disabled]="camera.state() !== 'ready'">Capture</button>
          <button type="button" class="dcf-touch-target rounded-lg border border-gray-300 px-4 text-sm text-gray-700 dark:border-gray-600 dark:text-gray-200" (click)="camera.switchDevice()" [disabled]="camera.devices().length < 2">Switch camera</button>
          <button type="button" class="dcf-touch-target rounded-lg border border-gray-300 px-4 text-sm text-gray-700 dark:border-gray-600 dark:text-gray-200" (click)="camera.stop()">Stop</button>
        </div>
        @if (photo) {
          <img [src]="photo" alt="Captured frame" class="w-60 rounded-lg border border-gray-200 dark:border-gray-700" />
        }
      </div>
    `,
  }),
};

export const Fullscreen: Story = {
  args: { fullscreen: true },
};

export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => ({
    ...darkModeTemplate('<ngx-decaf-camera [facing]="facing" [fullscreen]="false" />', 'Camera'),
    props: args,
  }),
};
