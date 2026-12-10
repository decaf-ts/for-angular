/** Theme contract of ChatSkillRow. */
export interface IChatSkillRowTheme {
  readonly root: string;
}

/** Root slot of ChatSkillRow; the inner layout lives in the component stylesheet. */
export const chatSkillRowTheme = {
  root: 'dcf-chat-skill-row',
} as const satisfies IChatSkillRowTheme;
