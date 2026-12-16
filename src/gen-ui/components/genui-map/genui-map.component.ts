import { CommonModule, DOCUMENT } from '@angular/common';
import {
  Component,
  ElementRef,
  type OnDestroy,
  computed,
  effect,
  inject,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { GenuiAssetLoaderService } from '../../genui-asset-loader.service';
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
 * @description Marker API of the lazily loaded MapLibre engine.
 * @summary Minimal surface used by {@link GenuiMapComponent}; the engine is a
 * script global, never an npm import, so the component declares just what it
 * calls.
 * @interface MapLibreMarkerLike
 * @memberOf module:gen-ui/components/genui-map
 */
interface MapLibreMarkerLike {
  setLngLat(coordinates: [number, number]): MapLibreMarkerLike;
  addTo(map: MapLibreMapLike): MapLibreMarkerLike;
  remove(): void;
}

/**
 * @description Map API of the lazily loaded MapLibre engine.
 * @summary Minimal surface used by {@link GenuiMapComponent}: mount, bounds,
 * camera moves and teardown.
 * @interface MapLibreMapLike
 * @memberOf module:gen-ui/components/genui-map
 */
interface MapLibreMapLike {
  remove(): void;
  fitBounds(bounds: [number, number][], options?: { padding?: number; maxZoom?: number }): unknown;
  flyTo(options: { center: [number, number]; zoom?: number }): unknown;
}

/**
 * @description Global object registered by the MapLibre script asset.
 * @interface MapLibreGlobalLike
 * @memberOf module:gen-ui/components/genui-map
 */
interface MapLibreGlobalLike {
  Map: new (options: { container: HTMLElement; style: string; center: [number, number]; zoom: number }) => MapLibreMapLike;
  Marker: new (options: { element: HTMLElement }) => MapLibreMarkerLike;
}

/**
 * @description Renders a coordinate map with selectable locations
 * @summary Draws a `GenuiMap` node either through a real MapLibre map or, when
 * the engine is not available, through the offline schematic SVG.
 *
 * The live path is opt-in: with a `styleUrl` the component asks
 * {@link GenuiAssetLoaderService} for the `maplibre` engine (an optional
 * `engineUrl` overrides the configured asset route, for example a CDN build),
 * mounts the map in an explicit-height container and draws one marker per
 * location. Markers click through `select(id)` and the selected location is
 * centered; the location list stays the accessible, keyboard path. The
 * schematic path projects longitude/latitude into a fixed SVG view box, draws
 * locations and routes, and is byte-for-byte the previous renderer, including
 * its offline note.
 *
 * Fallback is never an error: no `styleUrl`, a missing engine, an engine that
 * fails to load and an engine without the expected global all keep the
 * schematic, with no throw and no blocked render. The style input is a URL
 * string passed to MapLibre, never markup.
 *
 * Selection is stored in the block field identified by the node `id`. The
 * component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiMapTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. The stylesheet resolves every
 * color through the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` chain, ending in
 * the `--dcf-color-*` tokens, and compiles the `_genui-palette.scss` dark mixin.
 * @class GenuiMapComponent
 * @example
 * ```html
 * <ngx-decaf-genui-map [node]="node" [state]="state" styleUrl="https://example.test/style.json" />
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
export class GenuiMapComponent implements IDecafComponent, OnDestroy {
  /** Theme slots (published class hooks) of the map renderer. */
  protected readonly theme: IGenuiMapTheme = genuiMapTheme;
  private readonly i18n = inject(GenuiI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);
  private readonly assets = inject(GenuiAssetLoaderService);
  private readonly doc = inject(DOCUMENT);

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

  /**
   * @description Optional absolute URL of the MapLibre engine script
   * @summary Overrides the {@link GenuiConfig.assetBaseUrl} route for this
   * component, so a consumer can point at a CDN build. Empty leaves the
   * configured route in charge. Only read when `styleUrl` is set.
   */
  readonly engineUrl = input('');
  /**
   * @description Style URL handed to MapLibre to load the live map
   * @summary A URL string (never markup). Empty keeps the offline schematic,
   * which stays the fallback when the engine or the style fails.
   */
  readonly styleUrl = input('');

  /** @description Localized empty-state text. */
  readonly emptyText = this.i18n.t('map.empty');
  /** @description Localized offline note. */
  readonly offlineText = this.i18n.t('map.offline');
  /** @description Localized map canvas label. */
  readonly canvasLabel = this.i18n.t('map.canvas');
  /** @description Localized location-list label. */
  readonly selectLabel = this.i18n.t('map.select');
  /** @description Localized note shown while the live map loads. */
  readonly loadingText = this.i18n.t('map.loading');

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  readonly title = computed(() => (this.node() as unknown as { title?: string }).title);
  readonly id = computed(() => (this.node() as unknown as { id?: string }).id);

  readonly selected = computed(() => {
    const id = this.id();
    return id === undefined ? '' : (this.state().fields()[id] ?? '');
  });

  /** Locations clamped to `GENUI_LIMITS.maxMapLocations`, in node order. */
  readonly locations = computed<GenuiMapLocation[]>(() => {
    const raw = this.node() as unknown as { locations?: GenuiMapLocation[] };
    return (raw.locations ?? []).slice(0, GENUI_LIMITS.maxMapLocations);
  });

  /** @description Live-map container, present only while the live path is active. */
  readonly mapHost = viewChild<ElementRef<HTMLDivElement>>('mapHost');
  /** @description Whether the MapLibre map mounted and accepted its markers. */
  readonly mapReady = signal(false);
  /** @description Whether the last engine attempt failed, switching to the schematic. */
  readonly failed = signal(false);
  /** True when a style URL requests the live map and the engine has not failed. */
  readonly showMap = computed(() => this.styleUrl().trim().length > 0 && !this.failed());

  private library: MapLibreGlobalLike | null = null;
  private map: MapLibreMapLike | null = null;
  private mapStyle = '';
  private markers: MapLibreMarkerLike[] = [];
  private readonly pins = new Map<string, HTMLElement>();
  private destroyed = false;

  constructor() {
    effect(() => {
      const host = this.mapHost()?.nativeElement;
      const style = this.styleUrl().trim();
      const points = this.points();
      if (host === undefined || style.length === 0 || points.length === 0) return;
      untracked(() => void this.renderMap(host, style));
    });

    effect(() => {
      const selected = this.selected();
      untracked(() => this.applySelection(selected));
    });

    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.destroyMap();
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

  /**
   * @description Center of the node bounds, used as the initial camera position
   * @returns {[number, number]} Longitude/latitude pair; `[0, 0]` when the
   * bounds are not finite.
   */
  private center(): [number, number] {
    const { minLon, maxLon, minLat, maxLat } = this.bounds();
    const lon = (minLon + maxLon) / 2;
    const lat = (minLat + maxLat) / 2;
    return [Number.isFinite(lon) ? lon : 0, Number.isFinite(lat) ? lat : 0];
  }

  readonly points = computed<MapPoint[]>(() => {
    const locations = this.locations();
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

  /**
   * @description Load MapLibre and mount the live map, or fall back
   * @summary Short-circuits when the same style is already mounted, otherwise
   * loads the engine (`engineUrl` overrides the configured asset route) and
   * creates the map. Any failure disposes the partial map and flips
   * `failed`, which keeps the schematic fallback on screen; nothing throws.
   * @param {HTMLElement} container The `#mapHost` element.
   * @param {string} style The style URL handed to MapLibre.
   * @returns {Promise<void>} Resolves after mount, fallback, or teardown.
   */
  private async renderMap(container: HTMLElement, style: string): Promise<void> {
    if (this.map !== null && this.mapStyle === style) {
      this.renderMarkers();
      return;
    }
    this.destroyMap();
    const override = this.engineUrl().trim();
    try {
      const library = (await this.assets.load(
        'maplibre',
        override.length === 0 ? undefined : override
      )) as MapLibreGlobalLike;
      if (
        this.destroyed ||
        !container.isConnected ||
        typeof library?.Map !== 'function' ||
        typeof library?.Marker !== 'function'
      ) {
        throw new Error('MapLibre engine unavailable');
      }
      const map = new library.Map({ container, style, center: this.center(), zoom: 6 });
      this.library = library;
      this.map = map;
      this.mapStyle = style;
      this.renderMarkers();
      this.fit();
      this.mapReady.set(true);
      this.failed.set(false);
    } catch {
      this.destroyMap();
      this.failed.set(true);
    }
  }

  /**
   * @description Fit the camera to every location coordinate
   * @summary A best-effort camera move: a rejected or unsupported fit never
   * affects the rendered markers.
   * @returns {void}
   */
  private fit(): void {
    if (this.map === null) return;
    const { minLon, maxLon, minLat, maxLat } = this.bounds();
    if (![minLon, maxLon, minLat, maxLat].every(Number.isFinite)) return;
    try {
      this.map.fitBounds(
        [
          [minLon, minLat],
          [maxLon, maxLat],
        ],
        { padding: 32, maxZoom: 10 }
      );
    } catch {
      /* the markers already render; a failed camera fit is not an error */
    }
  }

  /**
   * @description Draw one MapLibre marker per location
   * @summary Rebuilds the marker set (locations change on node update) with a
   * native button per pin: the label is its accessible name and clicking it
   * writes the selection. The rebuilt set then receives the current selection.
   * @returns {void}
   */
  private renderMarkers(): void {
    if (this.map === null || this.library === null) return;
    for (const marker of this.markers) marker.remove();
    this.markers = [];
    this.pins.clear();
    for (const location of this.locations()) {
      const element = this.doc.createElement('button');
      element.type = 'button';
      element.className = this.theme.pin;
      element.title = location.label;
      element.setAttribute('aria-label', location.label);
      element.addEventListener('click', () => this.select(location.id));
      const marker = new this.library.Marker({ element }).setLngLat(location.coordinates).addTo(this.map);
      // MapLibre rewrites the element's aria-label while creating the marker, so
      // the location label is restored after it is attached.
      element.setAttribute('aria-label', location.label);
      this.markers.push(marker);
      this.pins.set(location.id, element);
    }
    this.applySelection(this.selected());
  }

  /**
   * @description Apply the selection to the live map
   * @summary Toggles the selected pin state and centers the camera on the
   * selected location. Runs when the block state changes and after a marker
   * rebuild.
   * @param {string} id Selected location id.
   * @returns {void}
   */
  private applySelection(id: string): void {
    for (const [pinId, element] of this.pins) {
      const isSelected = pinId === id;
      element.classList.toggle(this.theme.pinSelected, isSelected);
      element.setAttribute('aria-pressed', `${isSelected}`);
    }
    this.centerOn(id);
  }

  private centerOn(id: string): void {
    if (this.map === null || id.length === 0) return;
    const location = this.locations().find((item) => item.id === id);
    if (location === undefined) return;
    this.map.flyTo({ center: location.coordinates, zoom: 8 });
  }

  private destroyMap(): void {
    for (const marker of this.markers) marker.remove();
    this.markers = [];
    this.pins.clear();
    this.map?.remove();
    this.map = null;
    this.library = null;
    this.mapStyle = '';
    this.mapReady.set(false);
  }
}
