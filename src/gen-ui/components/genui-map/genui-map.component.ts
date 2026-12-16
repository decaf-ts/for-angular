import { CommonModule } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, input, model, untracked } from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GENUI_LIMITS } from '../../limits';
import type { GenuiBlockState } from '../../render-context';
import type { GenuiMapLocation, GenuiMapRoute, GenuiNode } from '../../types';
import type { IGenuiMapTheme } from './theme';
import { genuiMapTheme } from './theme';

interface MapPoint {
  id: string;
  label: string;
  x: number;
  y: number;
  description?: string;
}

/**
 * @description Renders an offline coordinate map with selectable locations
 * @summary Projects longitude/latitude into a fixed SVG view box and draws
 * locations, routes, and the current selection without any network request.
 * Selection is stored in the block field identified by the node `id`. The
 * location list is a native toggle-button set that exposes its state with
 * `aria-pressed` and takes its look from this component's stylesheet, so the
 * frame, the picker and the empty state all resolve their colors from the
 * `--dsl-g-*` → `--decaf-*` → `--dcf-color-*` palette chain.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiMapTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet resolves every
 * color through the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` chain, ending in
 * the `--dcf-color-*` tokens (surface, accent, warning, muted), and compiles the
 * `_genui-palette.scss` dark mixin, so the published package carries the dark
 * `--decaf-*` vocabulary with no extra consumer `styles` entry.
 * @class GenuiMapComponent
 * @example
 * ```html
 * <ngx-decaf-genui-map [node]="node" [state]="state" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-map',
  templateUrl: './genui-map.component.html',
  styleUrl: './genui-map.component.scss',
  imports: [CommonModule],
  standalone: true,
})
export class GenuiMapComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the map renderer. */
  protected readonly theme: IGenuiMapTheme = genuiMapTheme;
  private readonly i18n = inject(GenuiI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** @description Map node with locations and routes. */
  readonly node = input.required<GenuiNode>();
  /** @description Block state used to store the selection. */
  readonly state = input.required<GenuiBlockState>();

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-map-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** @description Localized empty-state text. */
  readonly emptyText = this.i18n.t('map.empty');
  /** @description Localized offline note. */
  readonly offlineText = this.i18n.t('map.offline');
  /** @description Localized map canvas label. */
  readonly canvasLabel = this.i18n.t('map.canvas');
  /** @description Localized location-list label. */
  readonly selectLabel = this.i18n.t('map.select');

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  readonly title = computed(() => (this.node() as unknown as { title?: string }).title);
  readonly id = computed(() => (this.node() as unknown as { id?: string }).id);

  readonly selected = computed(() => {
    const id = this.id();
    return id === undefined ? '' : (this.state().fields()[id] ?? '');
  });

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  private bounds(): { minLon: number; maxLon: number; minLat: number; maxLat: number } {
    const raw = this.node() as unknown as { locations?: GenuiMapLocation[]; routes?: GenuiMapRoute[] };
    const coords: [number, number][] = [];
    for (const location of raw.locations ?? []) coords.push(location.coordinates);
    for (const route of raw.routes ?? []) coords.push(...route.coordinates);
    const lons = coords.map(([lon]) => lon);
    const lats = coords.map(([, lat]) => lat);
    return {
      minLon: Math.min(...lons),
      maxLon: Math.max(...lons),
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
    };
  }

  readonly points = computed<MapPoint[]>(() => {
    const raw = this.node() as unknown as { locations?: GenuiMapLocation[] };
    const locations = (raw.locations ?? []).slice(0, GENUI_LIMITS.maxMapLocations);
    if (locations.length === 0) return [];
    const bounds = this.bounds();
    const lonSpan = bounds.maxLon - bounds.minLon || 1;
    const latSpan = bounds.maxLat - bounds.minLat || 1;
    return locations.map((location) => ({
      id: location.id,
      label: location.label,
      x: 4 + ((location.coordinates[0] - bounds.minLon) / lonSpan) * 92,
      y: 56 - ((location.coordinates[1] - bounds.minLat) / latSpan) * 52,
      ...(location.description === undefined ? {} : { description: location.description }),
    }));
  });

  readonly routes = computed<{ id: string; points: string }[]>(() => {
    const raw = this.node() as unknown as { routes?: GenuiMapRoute[] };
    const routes = (raw.routes ?? []).slice(0, GENUI_LIMITS.maxMapRoutes);
    if (routes.length === 0) return [];
    const bounds = this.bounds();
    const lonSpan = bounds.maxLon - bounds.minLon || 1;
    const latSpan = bounds.maxLat - bounds.minLat || 1;
    return routes.map((route) => ({
      id: route.id,
      points: route.coordinates
        .slice(0, GENUI_LIMITS.maxMapRoutePoints)
        .map(
          ([lon, lat]) => `${4 + ((lon - bounds.minLon) / lonSpan) * 92},${56 - ((lat - bounds.minLat) / latSpan) * 52}`
        )
        .join(' '),
    }));
  });

  select(id: string): void {
    const field = this.id();
    if (field !== undefined) this.state().setField(field, id);
  }
}
