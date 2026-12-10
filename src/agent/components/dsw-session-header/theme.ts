/** Theme contract of DswSessionHeader. */
export interface IDswSessionHeaderTheme {
  readonly root: string;
}

/** Root slot of DswSessionHeader; the inner layout lives in the component stylesheet. */
export const dswSessionHeaderTheme = {
  root: 'dcf-dsw-session-header',
} as const satisfies IDswSessionHeaderTheme;
