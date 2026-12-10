/**
 * @module lib/components/structure/shell/theme
 * @description Theme of the shell component.
 * @summary Holds the template class slots consumed by {@link DcfShellComponent} — the layout
 * column that hosts the shared header on top and the router outlet below — plus the stable
 * content id shared by the split pane, the imenu and the outlet wrapper.
 */

/**
 * @description Class map describing the layout contract of the shell component.
 * @summary Every slot is a plain class string whose styling rules live in
 * `shell.component.scss`. The content column carries `shell` (or `shell` + `shellFull` when
 * the menu is hidden), the header and outlet wrappers carry `header` and `content`.
 * @property {string} shell - Content column root: fixed-height flex column holding the header and the outlet.
 * @property {string} shellFull - Added next to `shell` when `NgxMenuService.visible()` is false, zeroing the desktop rail margin.
 * @property {string} header - Shared header row on top of the content column.
 * @property {string} content - Positioned, flexed wrapper the `ion-router-outlet` fills.
 * @interface IShellTheme
 * @memberOf module:lib/components/structure/shell/theme
 */
export interface IShellTheme {
  readonly shell: string;
  readonly shellFull: string;
  readonly header: string;
  readonly content: string;
}

/**
 * @description Theme of the shell component.
 * @summary Written with `as const satisfies IShellTheme` so the literal class strings survive
 * while the compiler checks the slot set against the interface.
 * @const shellTheme
 * @type {IShellTheme}
 * @memberOf module:lib/components/structure/shell/theme
 */
export const shellTheme = {
  shell: 'dcf-shell',
  shellFull: 'dcf-shell-full',
  header: 'dcf-shell-header',
  content: 'dcf-shell-content',
} as const satisfies IShellTheme;

/**
 * @description Stable content id shared by the split pane, the imenu and the outlet wrapper.
 * @summary The shell is the routed layout, instantiated once per application; the fixed id
 * keeps the split-pane contract (`contentId` on the pane, the imenu and the content element)
 * consistent without caller configuration.
 * @const SHELL_CONTENT_ID
 * @type {string}
 * @memberOf module:lib/components/structure/shell/theme
 */
export const SHELL_CONTENT_ID = 'dcf-shell-main';
