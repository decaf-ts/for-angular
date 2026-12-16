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
 * @summary Covers the live MapLibre map (public CDN engine build plus the public
 * MapLibre demo style), selecting a location through the marker pins and the list
 * (both write the `GenuiBlockState` field), a pre-selected location, the localized
 * empty state when there are no locations, the schematic fallback with no engine
 * URL, and the closing `Dark mode` story — it enters in dark and carries the
 * in-canvas theme toggle.
 *
 * This module is the repository's ONLY external-URL story exception (owner
 * decision 2026-12-16): the map cannot show real tiles without an external engine
 * build and style. Every other story keeps the `src/assets` rule. The URLs are
 * pinned CDN builds, never user input: the engine is a script global and the style
 * is passed to MapLibre as a URL.
 */
const MAPLIBRE_ENGINE = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js';
const MAPLIBRE_CSS = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css';
const MAPLIBRE_STYLE = 'https://demotiles.maplibre.org/style.json';

/**
 * Load MapLibre's control stylesheet once, only where a browser document exists.
 * Called from the live stories only: the schematic fallback must issue no
 * external request, module scope included.
 */
function loadMapLibreCss(): void {
  if (typeof document === 'undefined' || document.getElementById('genui-maplibre-css') !== null) return;
  const link = document.createElement('link');
  link.id = 'genui-maplibre-css';
  link.rel = 'stylesheet';
  link.href = MAPLIBRE_CSS;
  document.head.appendChild(link);
}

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
  title: 'Libraries/Gen UI/Map',
  component: GenuiMapComponent,
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], {
    argTypes: {
      node: { control: false },
      state: { control: false },
      engineUrl: { control: 'text' },
      styleUrl: { control: 'text' },
    },
    args: {
      node: map,
      state: new GenuiBlockState(),
      engineUrl: MAPLIBRE_ENGINE,
      styleUrl: MAPLIBRE_STYLE,
    },
  }),
};
export default meta;
type Story = StoryObj<GenuiMapComponent>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    loadMapLibreCss();
    await waitFor(
      () => expect(canvasElement.querySelectorAll('.genui-map__marker-pin')).toHaveLength(3),
      { timeout: 20000 }
    );
    const item = canvasElement.querySelector('.genui-map__list button') as HTMLButtonElement | null;
    expect(item).not.toBeNull();
    await userEvent.click(item as HTMLButtonElement);
    await waitFor(() => expect(item?.classList.contains('genui-map__item--selected')).toBe(true));
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('.genui-map__marker-pin--selected')).toHaveLength(1)
    );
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

export const SchematicFallback: Story = {
  name: 'Schematic fallback',
  args: { engineUrl: '', styleUrl: '' },
  play: async ({ canvasElement }) => {
    expect(canvasElement.querySelector('.genui-map__canvas')).not.toBeNull();
    expect(canvasElement.querySelector('.genui-map__map')).toBeNull();
    const note = canvasElement.querySelector('.genui-map__note') as HTMLElement | null;
    expect(note?.textContent).toContain('Offline coordinate map');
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
  render: (args) => {
    loadMapLibreCss();
    return {
      ...darkModeTemplate(
        '<ngx-decaf-genui-map [node]="node" [state]="state" [engineUrl]="engineUrl" [styleUrl]="styleUrl"></ngx-decaf-genui-map>',
        'Gen UI Map Theme Colors'
      ),
      props: { ...args },
    };
  },
};
