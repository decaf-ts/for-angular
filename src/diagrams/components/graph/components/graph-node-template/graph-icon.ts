/**
 * @module for-angular/graph/components/graph-node-template/graph-icon
 * @summary Catalogue icon resolution shared by the canvas node template, the
 * add-node palette and the inspector header (D7/G3-25).
 * @description Resolves manifest icon references and legacy icon names to
 * Tabler sprite symbols: strips the `ti-` prefix, maps the non-Tabler names
 * published by the upstream manifests to existing symbols and rejects
 * unrecognized names (against the shipped sprite) so callers render their
 * visible fallback instead of a blank glyph.
 */
import { signal } from '@angular/core';
import type { GraphIconReference } from '@decaf-ts/as-graph/shared';

/** Sprite asset holding the Tabler symbols (relative to the app base href). */
const GRAPH_ICON_SPRITE_PATH = 'assets/icons-sprites.svg';

/**
 * Existing Tabler symbols standing in for catalogue icon names published by the
 * manifests that are not Tabler symbol ids. The root cause is upstream
 * (`@decaf-ts/as-graph` manifests/category styles); remove each entry once the
 * upstream manifest is fixed and regenerated.
 */
const GRAPH_ICON_NAME_ALIASES: Readonly<Record<string, string>> = {
  'arrows-loop': 'loop',
  'arrows-bar-to-line': 'arrow-bar-to-down',
  'point-filled': 'point',
  'package-open': 'package',
};

/** Tabler symbol names present in the shipped sprite; `null` until loaded. */
const graphIconSpriteSymbols = signal<ReadonlySet<string> | null>(null);
let graphIconSpriteRequested = false;

/**
 * Loads the sprite once and caches its `tabler-*` symbol names so unknown
 * catalogue icons can fall back instead of rendering a dangling `<use>`.
 */
function requestGraphIconSpriteSymbols(): void {
  if (graphIconSpriteRequested || typeof fetch !== 'function') return;
  graphIconSpriteRequested = true;
  try {
    fetch(GRAPH_ICON_SPRITE_PATH)
      .then((response) => (response.ok ? response.text() : ''))
      .then((text) => {
        const symbols = new Set<string>();
        for (const match of text.matchAll(/<symbol[^>]*\bid="tabler-([^"]+)"/g)) {
          symbols.add(match[1]);
        }
        if (symbols.size) graphIconSpriteSymbols.set(symbols);
      })
      .catch(() => undefined);
  } catch {
    // No sprite validation available; aliased names still resolve.
  }
}

/**
 * Resolves a catalogue icon reference or legacy icon name to an existing Tabler
 * symbol name: strips the legacy `ti-` prefix, maps the known non-Tabler
 * manifest names to existing symbols, and returns `null` for an empty or an
 * unrecognized name (once the sprite symbol list is loaded) so the caller shows
 * its visible fallback instead of a blank glyph.
 *
 * @param icon - Icon reference or legacy icon name.
 * @returns The Tabler symbol name, or `null` when none resolves.
 */
export function graphIconNameOf(icon: GraphIconReference | string | undefined): string | null {
  const raw = typeof icon === 'string' ? icon : icon?.type === 'catalogue' ? icon.name : '';
  const stripped = typeof raw === 'string' ? raw.trim().replace(/^ti-/, '') : '';
  if (!stripped) return null;
  const name = GRAPH_ICON_NAME_ALIASES[stripped] ?? stripped;
  requestGraphIconSpriteSymbols();
  const symbols = graphIconSpriteSymbols();
  if (symbols && !symbols.has(name)) return null;
  return name;
}

/**
 * `catalogue` icon references resolve to a Tabler sprite symbol href
 * (D7/G3-25); aliased and unknown names follow {@link graphIconNameOf}.
 */
export function graphIconSpriteHrefOf(icon: GraphIconReference | undefined): string | null {
  const name = graphIconNameOf(icon);
  return name ? `${GRAPH_ICON_SPRITE_PATH}#tabler-${name}` : null;
}

/**
 * `url` and `data:` icon references resolve to an image source (D7/G3-25).
 * `data:` carries an inline `image/svg+xml` payload.
 */
export function graphIconImageSrcOf(icon: GraphIconReference | undefined): string | null {
  if (!icon) return null;
  if (icon.type === 'url' && icon.url) return icon.url;
  if (icon.type === 'data' && icon.value) {
    return `data:${icon.mediaType ?? 'image/svg+xml'};utf8,${encodeURIComponent(icon.value)}`;
  }
  return null;
}
