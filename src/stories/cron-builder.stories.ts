import { IonButton, IonItem, IonLabel, IonList, IonSelect, IonSelectOption } from '@ionic/angular/standalone';
import type { Meta, StoryObj } from '@storybook/angular';
import { CronBuilderComponent } from '@decaf-ts/for-angular/cron';
import './setup';
import { getComponentMeta } from './utils';

const component = getComponentMeta<CronBuilderComponent>([
  IonButton,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
]);
const meta: Meta<CronBuilderComponent> = {
  title: 'Components/Cron Builder',
  component: CronBuilderComponent,
  ...component,
  args: {
    value: '0 9 * * *',
    describeCron: true,
    hideDaily: false,
    hideInterval: false,
    hideWeekly: false,
    multiple: false,
  },
};

export default meta;
type Story = StoryObj<CronBuilderComponent>;

export const defaultBuilder: Story = {};

export const multipleExpressions: Story = {
  args: { multiple: true },
};

export const limitedPresets: Story = {
  args: { hideDaily: true, hideInterval: true },
};
