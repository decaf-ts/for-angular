/** Theme contract of DswSettingsDrawer. */
export interface IDswSettingsDrawerTheme {
  readonly root: string;
}

/** Root slot of DswSettingsDrawer; the inner layout lives in the component stylesheet. */
export const dswSettingsDrawerTheme = {
  root: 'dcf-dsw-settings-drawer',
} as const satisfies IDswSettingsDrawerTheme;
