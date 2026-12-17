/**
 * @module agent/components/chat-skill-row/theme
 * @description Visual slots of the chat skill row component.
 * @summary Holds the interface and the class map that belong only to the skill row: the row
 * surface, the disclosure trigger and its label, separator, name, status and chevron, the error
 * summary and the instructions disclosure with its body. Every slot is a documented Tailwind
 * palette utility with its `dark:` counterpart in the same string; the `state` left accents are
 * keyed by {@link SkillRowView}['state'] so the declared view-state union stays compile-checked.
 */
import type { SkillRowView } from './skill-row.model';

/**
 * @description Class map describing the visual contract of the chat skill row.
 * @summary Every slot is a plain Tailwind class string with a stable `dcf-` hook.
 * Palette-dependent surfaces carry their `dark:` counterparts in the same string, and the
 * left border accent lives in `state`, merged onto the root from the derived view state.
 * @property {string} root - Root row classes (border, surface, radius and text colour).
 * @property {string} trigger - Disclosure trigger button classes (layout, focus ring and cursor).
 * @property {string} label - Leading "Skill" label classes (strong text).
 * @property {string} separator - Middle-dot separator classes.
 * @property {string} name - Skill name classes (monospace, single-line ellipsis).
 * @property {string} nameRunning - Extra name classes while the call is running.
 * @property {string} status - Trailing status classes (icon and state text).
 * @property {string} chevron - Disclosure chevron classes.
 * @property {string} error - Error summary classes.
 * @property {string} instructions - Instructions disclosure surface classes.
 * @property {string} instructionsError - Extra disclosure border classes in the error state.
 * @property {string} body - Instructions body classes (monospace, scrollable).
 * @property {Readonly<Record<SkillRowView['state'], string>>} state - Left accent of each
 * display state; every member of {@link SkillRowView}['state'] must be styled here.
 * @interface IChatSkillRowTheme
 * @memberOf module:agent/components/chat-skill-row/theme
 */
export interface IChatSkillRowTheme {
  readonly root: string;
  readonly trigger: string;
  readonly label: string;
  readonly separator: string;
  readonly name: string;
  readonly nameRunning: string;
  readonly status: string;
  readonly chevron: string;
  readonly error: string;
  readonly instructions: string;
  readonly instructionsError: string;
  readonly body: string;
  readonly state: Readonly<Record<SkillRowView['state'], string>>;
}

/**
 * @description Concrete theme of the chat skill row component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link SkillRowView} state is covered by `state`.
 * @const chatSkillRowTheme
 * @type {IChatSkillRowTheme}
 * @memberOf module:agent/components/chat-skill-row/theme
 */
export const chatSkillRowTheme = {
  root: 'dcf-chat-skill-row overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300',
  trigger:
    'dcf-chat-skill-row__trigger flex w-full cursor-pointer items-center gap-1.5 border-0 bg-transparent px-2.5 py-1.5 text-left text-[0.8rem] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-500 disabled:cursor-default dark:focus-visible:outline-primary-400',
  label: 'dcf-chat-skill-row__label font-semibold text-neutral-900 dark:text-neutral-100',
  separator: 'dcf-chat-skill-row__separator opacity-50',
  name: 'dcf-chat-skill-row__name max-w-80 overflow-hidden text-ellipsis whitespace-nowrap font-mono text-neutral-900 dark:text-neutral-100',
  nameRunning: 'dcf-chat-skill-row__name--running opacity-75',
  status: 'dcf-chat-skill-row__status ml-auto inline-flex items-center gap-1 text-[0.72rem] capitalize opacity-80',
  chevron: 'dcf-chat-skill-row__chevron shrink-0',
  error: 'dcf-chat-skill-row__error m-0 px-2.5 pb-1.5 text-[0.78rem] text-error-700 dark:text-error-300',
  instructions:
    'dcf-chat-skill-row__instructions border-t border-neutral-200 bg-white px-2.5 py-2 dark:border-neutral-700 dark:bg-neutral-900',
  instructionsError: 'dcf-chat-skill-row__instructions--error border-t-error-500 dark:border-t-error-400',
  body: 'dcf-chat-skill-row__body m-0 max-h-72 overflow-auto whitespace-pre-wrap break-words font-mono text-[0.74rem] leading-[1.45]',
  state: {
    running: 'dcf-chat-skill-row--running border-l-4 border-l-primary-500',
    ok: 'dcf-chat-skill-row--ok border-l-4 border-l-success-500',
    error: 'dcf-chat-skill-row--error border-l-4 border-l-error-500',
    stopped: 'dcf-chat-skill-row--stopped border-l-4 border-l-neutral-400',
  },
} as const satisfies IChatSkillRowTheme;
