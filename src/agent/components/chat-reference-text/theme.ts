/**
 * @module agent/components/chat-reference-text/theme
 * @description Visual slots of the chat reference text component.
 * @summary Holds the interface and the class map that belong only to the reference text: the root
 * text wrapper, the plain text run, the chip surface, the truncating label and the per-kind chip
 * accents. Every slot is a documented Tailwind palette utility with its `dark:` counterpart in
 * the same string; the `chips` map is keyed by {@link ReferenceTokenKind} so a new reference kind
 * fails the compile until it is styled.
 */
import type { ReferenceTokenKind } from './reference-tokens';

/**
 * @description Class map describing the visual contract of the chat reference text.
 * @summary Every slot is a plain Tailwind class string with a stable `dcf-` hook. Palette-dependent
 * surfaces carry their `dark:` counterparts in the same string, so light and dark never drift
 * apart. Chips keep the raw spelling in `title`/`aria-label` while the label slot truncates the
 * visible path.
 * @property {string} root - Root text wrapper classes (preserved whitespace and word wrapping).
 * @property {string} run - Plain text run classes.
 * @property {string} chip - Chip surface classes (inline layout, palette surface, border and
 * monospace type).
 * @property {string} label - Chip label classes (single-line ellipsis).
 * @property {Readonly<Record<ReferenceTokenKind, string>>} chips - Accent class of each reference
 * kind; a new member of {@link ReferenceTokenKind} must be added here.
 * @interface IChatReferenceTextTheme
 * @memberOf module:agent/components/chat-reference-text/theme
 */
export interface IChatReferenceTextTheme {
  readonly root: string;
  readonly run: string;
  readonly chip: string;
  readonly label: string;
  readonly chips: Readonly<Record<ReferenceTokenKind, string>>;
}

/**
 * @description Concrete theme of the chat reference text component.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every {@link ReferenceTokenKind} is covered by `chips`.
 * @const chatReferenceTextTheme
 * @type {IChatReferenceTextTheme}
 * @memberOf module:agent/components/chat-reference-text/theme
 */
export const chatReferenceTextTheme = {
  root: 'dcf-chat-reference-text whitespace-pre-wrap break-words',
  run: 'dcf-chat-reference-text__run whitespace-pre-wrap',
  chip: 'dcf-chat-reference-text__chip inline-flex items-center gap-1 mx-0.5 max-w-80 overflow-hidden rounded-md border border-gray-200 bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100',
  label: 'dcf-chat-reference-text__label overflow-hidden text-ellipsis whitespace-nowrap',
  chips: {
    file: 'dcf-chat-reference-text__chip--file border-success-600 dark:border-success-400',
    folder: 'dcf-chat-reference-text__chip--folder border-dashed border-gray-300 dark:border-gray-600',
    skill:
      'dcf-chat-reference-text__chip--skill border-primary-600 text-primary-700 dark:border-primary-400 dark:text-primary-300',
  },
} as const satisfies IChatReferenceTextTheme;
