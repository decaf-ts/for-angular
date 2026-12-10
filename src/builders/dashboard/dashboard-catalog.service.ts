/**
 * @module builders/dashboard/dashboard-catalog.service
 * @description Palette catalog service for dashboard-selectable components.
 * @summary Consumes the flavor-neutral `@dashcomponent()` registry in
 * `@decaf-ts/ui-decorators` and exposes a resolved palette plus a tag
 * whitelist used to validate untrusted persisted compositions (AC-12).
 */

import { Injectable } from '@angular/core';
import { dashComponentDefinitionOf, dashComponents } from '@decaf-ts/ui-decorators';
import type { DashPaletteEntry } from './builder-dashboard.types';

/**
 * @description Resolves the dashboard palette from the `@dashcomponent()` registry.
 * @summary Any constructor registered by `@dashcomponent()` is statically
 * importable (AC-10) and becomes a palette entry. The palette is bounded by
 * that registry, so undecorated components never appear (AC-2).
 * @class DcfDashboardCatalogService
 * @memberOf module:builders/dashboard/dashboard-catalog.service
 */
@Injectable({ providedIn: 'root' })
export class DcfDashboardCatalogService {
  /**
   * @description Returns the resolved palette entries.
   * @summary Reads the ui-decorators `@dashcomponent()` registry, which is shared
   * across the app (no manual registration). Entries are deduplicated by tag, so
   * a component decorated from several modules yields a single palette entry.
   * @return {DashPaletteEntry[]} The resolved palette entries.
   * @memberOf DcfDashboardCatalogService
   */
  palette(): DashPaletteEntry[] {
    const byTag = new Map<string, DashPaletteEntry>();
    for (const ctor of dashComponents()) {
      const entry = { ...dashComponentDefinitionOf(ctor), ctor };
      byTag.set(entry.tag, entry);
    }
    return [...byTag.values()];
  }

  /**
   * @description Validates a component tag against the palette registry.
   * @summary The tag whitelist for untrusted persisted compositions (AC-12):
   * unknown tags are rejected and never resolved to a component.
   * @param {string} tag - The tag to validate.
   * @return {boolean} True when the tag belongs to a registered palette component.
   * @memberOf DcfDashboardCatalogService
   */
  isRegistered(tag: string): boolean {
    return this.palette().some((entry) => entry.tag === tag);
  }

  /**
   * @description Resolves a single palette entry by tag.
   * @summary Returns the normalized definition (with constructor) or undefined
   * when the tag is not registered.
   * @param {string} tag - The component tag to resolve.
   * @return {DashPaletteEntry | undefined} The palette entry, or undefined.
   * @memberOf DcfDashboardCatalogService
   */
  resolve(tag: string): DashPaletteEntry | undefined {
    return this.palette().find((entry) => entry.tag === tag);
  }
}
