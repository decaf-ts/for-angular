import type { Meta, StoryObj } from '@storybook/angular-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import {
  GenuiBlockState,
  GenuiMapComponent,
  type GenuiMap,
  type GenuiNode,
} from '@decaf-ts/for-angular/gen-ui';
import { DcfThemeToggleButtonComponent } from '../../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from '../utils/dark-mode';
import { getStoryMeta } from '../utils/story-meta';

/**
 * @module stories/gen-ui/genui-map
 * @description Storybook stories for `GenuiMapComponent` (`ngx-decaf-genui-map`).
 * @summary Covers the offline map markers and routes, selecting a location through the marker list
 * (writing the selection into the `GenuiBlockState` field), a pre-selected location, the localized
 * empty state when there are no locations (the component exposes no error surface), and the closing
 * `Dark mode` story — it enters in dark and carries the in-canvas theme toggle.
 */
const map: GenuiNode = {
  type: 'map',
  id: 'route',
  title: 'Lisbon field route',
  locations: [
    { id: 'lisbon', label: 'Lisbon', coordinates: [-9.1393, 38.7223], description: 'Start' },
    { id: 'porto', label: 'Porto', coordinates: [-8.6109, 41.1579], description: 'Midpoint' },
    { id: 'braga', label: 'Braga', coordinates: [-8.4265, 41.5454] },
  ],
  routes: [
    {
      id: 'north',
      label: 'North line',
      coordinates: [
        [-9.1393, 38.7223],
        [-8.6109, 41.1579],
        [-8.4265, 41.5454],
      ],
    },
  ],
} as GenuiNode;

function selectedState(id: string): GenuiBlockState {
  const state = new GenuiBlockState();
  state.setField('route', id);
  return state;
}

const meta: Meta<GenuiMapComponent> = {
  title: 'Components/Gen UI/Map',
  component: GenuiMapComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      node: { control: false },
      state: { control: false },
    },
    args: {
      node: map,
      state: new GenuiBlockState(),
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiMapComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const item = canvasElement.querySelector('.genui-map__list button') as HTMLButtonElement | null;
    expect(item).not.toBeNull();
    await userEvent.click(item as HTMLButtonElement);
    await waitFor(() => expect(item?.classList.contains('genui-map__item--selected')).toBe(true));
  },
};

export const Selection: Story = {
  name: 'Selection',
  args: { state: selectedState('porto') },
};

export const Empty: Story = {
  name: 'Empty',
  args: {
    node: { type: 'map', title: 'No valid locations', locations: [] } as GenuiMap as GenuiNode,
  },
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
      '<ngx-decaf-genui-map [node]="node" [state]="state"></ngx-decaf-genui-map>',
      'Gen UI Map Theme Colors'
    ),
    props: { ...args },
  }),
};
