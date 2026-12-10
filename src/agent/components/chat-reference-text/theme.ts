/** Theme contract of ChatReferenceText. */
export interface IChatReferenceTextTheme {
  readonly root: string;
}

/** Root slot of ChatReferenceText; the inner layout lives in the component stylesheet. */
export const chatReferenceTextTheme = {
  root: 'dcf-chat-reference-text',
} as const satisfies IChatReferenceTextTheme;
