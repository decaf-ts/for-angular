import { GenuiMapComponent } from '@decaf-ts/for-angular/gen-ui';

import stories, { DarkMode, Default, Empty, SchematicFallback, Selection } from './genui-map.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('genui-map.stories — Storybook contract', () => {
  it('exposes the Gen UI/Map meta and every story', () => {
    expect(stories.title).toBe('Libraries/Gen UI/Map');
    expect(stories.component).toBe(GenuiMapComponent);
    expect(Default).toBeDefined();
    expect(Selection).toBeDefined();
    expect(Empty).toBeDefined();
    expect(SchematicFallback).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default map node and state args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.node.type).toBe('map');
    expect(metaArgs.node.locations).toHaveLength(3);
    expect(metaArgs.node.routes).toHaveLength(1);
    expect(typeof metaArgs.state.setField).toBe('function');
    expect(typeof metaArgs.state.fields).toBe('function');
  });

  it('points the live stories at the external engine and style URLs', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.engineUrl).toBe('https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js');
    expect(metaArgs.styleUrl).toBe('https://demotiles.maplibre.org/style.json');
    expect(typeof (Default as any).play).toBe('function');
  });

  it('keeps the schematic fallback story free of external URLs', () => {
    expect(argsOf(SchematicFallback).engineUrl).toBe('');
    expect(argsOf(SchematicFallback).styleUrl).toBe('');
    expect(typeof (SchematicFallback as any).play).toBe('function');
    // Importing the module must not request MapLibre's stylesheet: only the live
    // stories load it, so the fallback issues zero external requests.
    expect(document.getElementById('genui-maplibre-css')).toBeNull();
  });

  it('wires the per-story state and empty node', () => {
    expect(typeof argsOf(Selection).state.setField).toBe('function');
    expect(argsOf(Selection).state.fields()).toEqual({ route: 'porto' });
    expect(argsOf(Empty).node.type).toBe('map');
    expect(argsOf(Empty).node.locations).toEqual([]);
  });
});
