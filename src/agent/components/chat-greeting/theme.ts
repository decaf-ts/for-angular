/** Visual variants supported by the chat greeting. */
export type ChatGreetingVariant = 'greeting' | 'info';

/**
 * @description Tailwind class slots rendered by the chat greeting.
 * @property {string} root - Shared host geometry and text palette.
 * @property {Readonly<Record<ChatGreetingVariant, string>>} variant - Mutually exclusive greeting and information layouts.
 * @property {string} animated - Entrance animation and reduced-motion behavior.
 * @property {string} iconContainer - Decorative icon container.
 * @property {string} icon - Icon size and semantic color.
 * @property {string} title - Greeting heading typography.
 * @property {string} titleInfo - Informational heading typography.
 * @property {string} message - Body copy typography and readable width.
 * @property {Readonly<Record<ChatGreetingVariant, string>>} content - Projected content layout per variant.
 * @property {string} link - Accessible link hit target and focus outline.
 * @property {string} linkIcon - Decorative link direction icon.
 * @interface IChatGreetingTheme
 * @memberOf module:agent/components/chat-greeting/theme
 */
export interface IChatGreetingTheme {
  readonly root: string;
  readonly variant: Readonly<Record<ChatGreetingVariant, string>>;
  readonly animated: string;
  readonly iconContainer: string;
  readonly icon: string;
  readonly title: string;
  readonly titleInfo: string;
  readonly message: string;
  readonly content: Readonly<Record<ChatGreetingVariant, string>>;
  readonly link: string;
  readonly linkIcon: string;
}

/** @description Tailwind classes consumed by the greeting template. @const chatGreetingTheme @type {IChatGreetingTheme} */
export const chatGreetingTheme = {
  root: 'dcf-chat-greeting min-w-0 text-gray-700 dark:text-gray-300',
  variant: {
    greeting: 'dcf-chat-greeting--greeting flex flex-col items-center justify-center gap-2 p-6 text-center',
    info: 'dcf-chat-greeting--info flex flex-col items-start justify-center gap-2 rounded-xl border border-gray-200 bg-white p-4 text-left dark:border-gray-700 dark:bg-gray-900 forced-colors:border-[CanvasText] forced-colors:bg-[Canvas] forced-colors:text-[CanvasText]',
  },
  animated:
    'dcf-chat-greeting--animated animate-[dcf-chat-greeting-enter_320ms_ease-out_both] motion-reduce:animate-none',
  iconContainer:
    'dcf-chat-greeting__icon inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary-500 bg-primary-50 text-primary-600 dark:border-primary-400 dark:bg-primary-500/10 dark:text-primary-400 forced-colors:border-[Highlight] forced-colors:bg-[Canvas] forced-colors:text-[Highlight]',
  icon: 'dcf-chat-greeting__icon-glyph block',
  title: 'dcf-chat-greeting__title m-0 text-lg font-semibold text-gray-900 dark:text-white',
  titleInfo:
    'dcf-chat-greeting__title dcf-chat-greeting__title--info m-0 text-base font-semibold text-gray-900 dark:text-white',
  message: 'dcf-chat-greeting__message m-0 max-w-xl text-sm leading-6 text-gray-500 dark:text-gray-400',
  content: {
    greeting: 'dcf-chat-greeting__content flex min-w-0 flex-col items-center gap-2',
    info: 'dcf-chat-greeting__content flex min-w-0 flex-col items-start gap-2',
  },
  link: 'dcf-chat-greeting__link dcf-touch-target inline-flex min-h-11 min-w-[24px] items-center justify-center gap-1 rounded px-2 text-sm font-medium text-primary-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-primary-700 focus-visible:outline-offset-2 dark:text-primary-300 dark:focus-visible:outline-primary-300 forced-colors:focus-visible:outline-[Highlight] motion-reduce:transition-none',
  linkIcon: 'dcf-chat-greeting__link-icon h-4 w-4 -rotate-90',
} as const satisfies IChatGreetingTheme;
