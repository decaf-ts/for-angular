/**
 * @module for-angular/ascii/upstream
 * @description Machine-readable baseline metadata for the `bas3line/ascii` port.
 * @summary Mirrors the constants in `upstream-baseline.json`; keep both in sync when re-porting.
 */

/**
 * @description Pinned upstream baseline of the ascii port.
 * @summary Repository, commit, version and counts of the ported source.
 * @interface UpstreamBaseline
 * @property {string} repository - Upstream git repository URL.
 * @property {string} commit - Pinned upstream commit SHA.
 * @property {string} version - Upstream package version at the pinned commit.
 * @property {string} commitDate - ISO commit date of the pinned commit.
 * @property {string} pinnedAt - Date this port was pinned.
 * @property {string} license - Upstream license identifier.
 * @property {string} copyright - Upstream copyright line.
 * @property {number} pieceCount - Number of piece modules in the loader map.
 * @property {number} canvasPieceCount - Number of coloured canvas pieces.
 * @property {number} kitModuleCount - Number of kit source modules.
 * @memberOf module:for-angular/ascii/upstream
 */
export interface IUpstreamBaseline {
  readonly repository: string;
  readonly commit: string;
  readonly version: string;
  readonly commitDate: string;
  readonly pinnedAt: string;
  readonly license: string;
  readonly copyright: string;
  readonly pieceCount: number;
  readonly canvasPieceCount: number;
  readonly kitModuleCount: number;
}

/**
 * @description Type of the {@link UPSTREAM} baseline constant.
 * @typedef {IUpstreamBaseline} UpstreamBaseline
 * @memberOf module:for-angular/ascii/upstream
 */
export type UpstreamBaseline = IUpstreamBaseline;

/**
 * @description Pinned upstream commit and package version of the port.
 * @summary Read `upstream-baseline.json` for the full path list and SHA-256 hashes.
 * @const UPSTREAM
 * @type {IUpstreamBaseline}
 * @memberOf module:for-angular/ascii/upstream
 */
export const UPSTREAM = {
  repository: 'https://github.com/bas3line/ascii',
  commit: 'c0db8a4b3f4303bcb0b12aec69a695fe413f7f65',
  version: '0.4.0',
  commitDate: '2026-12-21T07:25:56+05:30',
  pinnedAt: '2026-12-23',
  license: 'MIT',
  copyright: 'Copyright (c) 2026 bas3line (https://github.com/bas3line)',
  pieceCount: 246,
  canvasPieceCount: 113,
  kitModuleCount: 21,
} as const satisfies IUpstreamBaseline;
