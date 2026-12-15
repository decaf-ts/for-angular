import type { Meta, StoryObj } from '@storybook/angular-vite';
import { DcfChatToolWeatherComponent } from '@decaf-ts/for-angular/agent';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

const meta: Meta<DcfChatToolWeatherComponent> = {
  title: 'Components/Agent/Chat Tool Weather',
  component: DcfChatToolWeatherComponent,
  ...getStoryMeta([], [], {
    args: {
      location: 'Lisbon',
      condition: null,
      high: 24,
      low: 16,
      unit: '°C',
      night: false,
      state: 'success',
      error: null,
      className: '',
      uid: 'weather-story',
      locale: '',
      refreshing: false,
      enableDarkMode: true,
    },
  }),
};
export default meta;
type Story = StoryObj<DcfChatToolWeatherComponent>;

export const Default: Story = {};
export const day: Story = { args: { location: 'Lisbon', high: 24, low: 16 } };
export const night: Story = { args: { location: 'Porto', condition: 'Clear night', high: 15, low: 9, night: true } };
export const fahrenheit: Story = {
  args: { location: 'New York', condition: 'Partly cloudy', high: 68, low: 51, unit: '°F' },
};
export const loading: Story = { args: { state: 'loading', location: 'Madrid' } };
export const error: Story = {
  args: { state: 'error', location: 'Madrid', error: 'The weather provider did not respond.' },
};
export const DarkMode: Story = {
  name: 'Dark mode',
  render: (args) => ({
    props: args,
    template: darkModeTemplate('<ngx-decaf-chat-weather location="Lisbon" [high]="24" [low]="16" />', 'Weather')
      .template,
  }),
  args: { location: 'Lisbon', high: 24, low: 16 },
};
