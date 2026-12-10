/** Theme contract of DswSidebar. */
export interface IDswSidebarTheme {
  readonly root: string;
}

/** Root slot of DswSidebar; the inner layout lives in the component stylesheet. */
export const dswSidebarTheme = {
  root: 'dcf-dsw-sidebar',
} as const satisfies IDswSidebarTheme;
