/**
 * @module lib/components/modal/theme
 * @description Theme of the modal component family.
 * @summary Holds the template class slots consumed by {@link DcfModalComponent} and
 * {@link DcfModalConfirmComponent}: the `ion-modal` overlay host, the Flowbite-style panel
 * rendered inside it (panel shell, header row, title, header actions and scrollable body), the
 * header action buttons, the content body of the dynamic modal, the loading-state container and
 * the confirm/alert dialog layout (title row, message, typed confirmation code and the action
 * button grid).
 */

/**
 * @description Class map describing the visual contract of the modal component.
 * @summary Every slot is a plain class string rendered by `modal.component.html`; the confirm
 * dialog carries its own {@link IModalConfirmTheme} map in the same module.
 * @property {string} host - Class of the `ion-modal` overlay host element.
 * @property {string} center - Full-size centering stage inside the fullscreen transparent
 * shell: centers the panel with the Flowbite outer padding.
 * @property {string} panel - Flowbite modal panel (rounded surface, column layout, capped
 * height) wrapping the header and body inside the `ion-modal` content.
 * @property {string} panelHeader - Header row of the panel: title on the start side, action
 * buttons on the end side, separated from the body by a bottom border.
 * @property {string} panelTitle - Dialog heading (Flowbite h3) rendered inside the header row.
 * @property {string} panelActions - Wrapper of the header action buttons (expand/close), pinned
 * to the end side of the header row.
 * @property {string} panelBody - Scrollable body container of the panel; long content scrolls
 * while the header stays pinned.
 * @property {string} expandButton - Fullscreen-toggle button in the modal header.
 * @property {string} closeButton - Dismiss button in the modal header.
 * @property {string} centerBlank - Centering stage without outer padding, used when `blank` is true.
 * @property {string} panelBlank - Panel shell without surface, border, shadow, rounding or height cap, used when `blank` is true.
 * @property {string} panelBodyBlank - Scrollable body container without padding, used when `blank` is true.
 * @property {string} body - Section wrapping the projected modal body content.
 * @property {string} loadingContainer - Wrapper of the loading state shown when no content source
 * is set; carries the centering utilities so the future first-party spinner drops into a centered
 * container (the swap from `ion-spinner` is pending integration).
 * @property {string} content - Wrapper of an inline content block (top or bottom position).
 * @interface IModalTheme
 * @memberOf module:lib/components/modal/theme
 */
export interface IModalTheme {
  readonly host: string;
  readonly center: string;
  readonly panel: string;
  readonly panelHeader: string;
  readonly panelTitle: string;
  readonly panelActions: string;
  readonly panelBody: string;
  readonly expandButton: string;
  readonly closeButton: string;
  readonly centerBlank: string;
  readonly panelBlank: string;
  readonly panelBodyBlank: string;
  readonly body: string;
  readonly loadingContainer: string;
  readonly content: string;
}

/**
 * @description Class map describing the visual contract of the confirm modal component.
 * @summary Every slot is a plain class string rendered by `modal-confirm.component.html`.
 * @property {string} body - Root wrapper of the confirm/alert dialog; the `dcf-modal-alert`
 * variant is appended through the template's `[class.dcf-modal-alert]` binding.
 * @property {string} iconBadge - Circular icon badge in the toast-stacked look: accent circle
 * holding the contextual alert/role icon, placed above the title; its color classes come from
 * {@link modalConfirmTheme.iconBadgeColor} keyed by the resolved badge color.
 * @property {Record<string, string>} iconBadgeColor - Per-color tint classes of the icon badge,
 * keyed by `ElementColor`; `default`/`transparent` and unknown keys fall back to the neutral chip.
 * @property {string} titleContainer - Danger-icon and title row of the alert layout.
 * @property {string} title - Dialog heading rendered in both the alert and plain layouts.
 * @property {string} content - Wrapper of the translated confirmation message.
 * @property {string} confirmCodeContainer - Wrapper of the typed confirmation code gate.
 * @property {string} codeInput - Layout classes for the typed confirmation code input; focus is
 * drawn by the inherited input field single-indicator contract (border + ring).
 * @property {string} message - Instruction text above the confirmation code input.
 * @property {string} buttonsGrid - Right-aligned grid hosting the cancel/confirm buttons.
 * @interface IModalConfirmTheme
 * @memberOf module:lib/components/modal/theme
 */
export interface IModalConfirmTheme {
  readonly body: string;
  readonly iconBadge: string;
  readonly iconBadgeColor: Record<string, string>;
  readonly titleContainer: string;
  readonly title: string;
  readonly content: string;
  readonly confirmCodeContainer: string;
  readonly codeInput: string;
  readonly message: string;
  readonly buttonsGrid: string;
}

/**
 * @description Structural type for the rendered Ionic modal element.
 * @summary The overlay teardown only dismisses, neutralizes and removes the element, so the full
 * `HTMLIonModalElement` surface is not needed.
 * @typedef ModalOverlayElement
 * @memberOf module:lib/components/modal/theme
 */
export type ModalOverlayElement = HTMLElement & { present(): Promise<void> };

/**
 * @description Theme of the modal component.
 * @summary Written with `as const satisfies IModalTheme` so the literal class strings survive
 * while the compiler checks the slot set against the interface.
 * @const modalTheme
 * @type {IModalTheme}
 * @memberOf module:lib/components/modal/theme
 */
export const modalTheme = {
  host: 'dcf-modal-component',
  center: 'flex h-full w-full items-center justify-center p-4',
  panel:
    'dcf-modal-panel relative flex w-full max-w-lg flex-col overflow-hidden rounded-lg bg-white shadow-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700 max-h-[85vh] text-gray-900 dark:text-gray-100',
  panelHeader:
    'dcf-modal-panel-header flex items-start justify-between p-4 border-b border-gray-200 dark:border-gray-700',
  panelTitle: 'dcf-modal-panel-title text-xl font-semibold text-gray-900 dark:text-white',
  panelActions: 'dcf-modal-panel-actions ms-auto flex items-center gap-1',
  panelBody: 'dcf-modal-panel-body overflow-y-auto flex-1 min-h-0 p-6',
  expandButton: 'dcf-button-expand',
  closeButton: 'dcf-button-close',
  centerBlank: 'flex h-full w-full items-center justify-center',
  panelBlank: 'dcf-modal-panel relative flex w-full max-w-lg flex-col',
  panelBodyBlank: 'dcf-modal-panel-body overflow-y-auto flex-1 min-h-0 flex flex-col',
  body: 'dcf-modal-body',
  loadingContainer: 'dcf-loading-container flex items-center justify-center py-16',
  content: 'dcf-modal-content',
} as const satisfies IModalTheme;

/**
 * @description Theme of the confirm modal component.
 * @summary Written with `as const satisfies IModalConfirmTheme` so the literal class strings
 * survive while the compiler checks the slot set against the interface.
 * @const modalConfirmTheme
 * @type {IModalConfirmTheme}
 * @memberOf module:lib/components/modal/theme
 */
export const modalConfirmTheme = {
  body: 'dcf-modal-confirm-body relative flex flex-col p-6',
  iconBadge: 'dcf-icon-badge mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full',
  // tint classes per resolved badge color (`buttonColor` or the mode default); `error` reuses the
  // danger tints because no `*-error-tint` tokens exist, and unknown keys hit the neutral chip
  iconBadgeColor: {
    primary: 'text-primary bg-primary-tint dark:bg-primary/20 dark:text-primary-tint',
    secondary: 'text-secondary bg-secondary-tint dark:bg-secondary/20 dark:text-secondary-tint',
    tertiary: 'text-tertiary bg-tertiary-tint dark:bg-tertiary/20 dark:text-tertiary-tint',
    success: 'text-success bg-success-tint dark:bg-success/20 dark:text-success-tint',
    warning: 'text-warning bg-warning-tint dark:bg-warning/20 dark:text-warning-tint',
    info: 'text-info bg-info-tint dark:bg-info/20 dark:text-info-tint',
    danger: 'text-danger bg-danger-tint dark:bg-danger/20 dark:text-danger-tint',
    error: 'text-error bg-danger-tint dark:bg-danger/20 dark:text-danger-tint',
    light: 'text-light bg-light-tint dark:bg-light/20 dark:text-light-tint',
    medium: 'text-medium bg-medium-tint dark:bg-medium/20 dark:text-medium-tint',
    dark: 'text-dark bg-dark-tint dark:bg-dark/20 dark:text-dark-tint',
    default: 'text-gray-700 bg-gray-100 dark:bg-gray-800 dark:text-gray-300',
    transparent: 'text-gray-700 bg-gray-100 dark:bg-gray-800 dark:text-gray-300',
  },
  titleContainer: 'dcf-title-container flex items-center gap-2',
  title: 'dcf-title text-lg font-semibold text-gray-900 dark:text-white',
  content: 'dcf-content mt-2 text-sm text-gray-500 dark:text-gray-400',
  confirmCodeContainer: 'dcf-confirm-code-container mt-3',
  codeInput: 'dcf-confirm-code-input mt-3 mb-2',
  message: 'dcf-message text-sm text-gray-500 dark:text-gray-400',
  buttonsGrid: 'dcf-buttons-grid mt-8 flex items-center justify-end gap-2',
} as const satisfies IModalConfirmTheme;
