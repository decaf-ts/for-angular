/** Theme contract of DswComposerShell. */
export interface IDswComposerShellTheme {
  readonly root: string;
}

/** Root slot of DswComposerShell; the inner layout lives in the component stylesheet. */
export const dswComposerShellTheme = {
  root: 'dcf-dsw-composer-shell',
} as const satisfies IDswComposerShellTheme;
