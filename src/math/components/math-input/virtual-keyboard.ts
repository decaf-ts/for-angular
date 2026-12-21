/**
 * @module math/components/math-input/virtual-keyboard
 * @description Helpers for the MathLive singleton virtual keyboard.
 * @summary The MathLive virtual keyboard is a global panel appended to `document.body` and
 * recreated on every show. These helpers find its structural runtime surface without importing
 * MathLive types, inject the localized close button next to the open panel, remember which
 * `<math-field>` had focus so closing returns focus there, and hide the keyboard.
 *
 * The close button is a sibling of `.ML__keyboard` (not a child) on purpose: MathLive refocuses
 * the math field whenever focus moves into `.ML__keyboard`, so a button inside that element
 * could never receive keyboard focus. The button is positioned over the keyboard toolbar from
 * MathLive's `boundingRect` and follows its `geometrychange` events.
 */

/** Class of the close button injected beside the MathLive virtual keyboard. */
export const MATH_KEYBOARD_CLOSE_CLASS = 'dcf-math-keyboard-close';

/** Translation key of the close button accessible label. */
export const MATH_KEYBOARD_CLOSE_LABEL_KEY = 'component.math_input.keyboard_close';

/** Width of the MathLive keyboard toolbar (`max-width: 996px`). */
const KEYBOARD_TOOLBAR_MAX_WIDTH = 996;

/** Viewport inset of the close button when the keyboard is narrower than its toolbar cap. */
const KEYBOARD_CLOSE_INSET = 8;

/**
 * @description Structural subset of MathLive's singleton virtual keyboard used by the math input.
 * @summary Keeps MathLive types out of the component while exposing only visibility, hide, the
 * keyboard panel geometry and the event listener bridge the close button and Escape handling need.
 * @interface IMathVirtualKeyboard
 * @memberOf module:math/components/math-input/virtual-keyboard
 */
export interface IMathVirtualKeyboard {
  /** Whether the virtual keyboard panel is currently visible. */
  readonly visible: boolean;
  /** Bounding rectangle of the visible keyboard panel in viewport coordinates. */
  readonly boundingRect: { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
  /** Hides the virtual keyboard panel and removes it from the DOM. */
  hide(options?: { animate?: boolean }): void;
  /** Subscribes to a MathLive virtual keyboard event. */
  addEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
  /** Unsubscribes from a MathLive virtual keyboard event. */
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject): void;
}

/** The `<math-field>` (or host) focused when the virtual keyboard was opened. */
let keyboardFocusTarget: HTMLElement | null = null;

/** Active animation-frame handle while the close button tracks the keyboard slide animation. */
let positioningFrame: number | null = null;

/** Generation token that invalidates a pending position animation frame. */
let positioningGeneration = 0;

/** Milliseconds to keep tracking the keyboard panel while its show animation settles. */
const KEYBOARD_CLOSE_TRACK_MS = 450;

/**
 * @description Returns MathLive's singleton virtual keyboard when it is loaded in the browser.
 * @summary Guards non-browser environments and a partially initialized MathLive module.
 * @return {IMathVirtualKeyboard | undefined} The virtual keyboard surface, or `undefined`.
 */
export function getMathVirtualKeyboard(): IMathVirtualKeyboard | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }
  const candidate = (window as Window & { mathVirtualKeyboard?: Partial<IMathVirtualKeyboard> })
    .mathVirtualKeyboard;
  if (
    !candidate ||
    typeof candidate.hide !== 'function' ||
    typeof candidate.addEventListener !== 'function' ||
    typeof candidate.removeEventListener !== 'function'
  ) {
    return undefined;
  }
  return candidate as IMathVirtualKeyboard;
}

/**
 * @description Remembers the math field that opened the virtual keyboard.
 * @summary Accepts the focus event target when called from a math-field focus handler, else reads
 * `document.activeElement`; only a `<math-field>` (or a descendant) is stored so closing restores
 * focus to the field and never to an unrelated control.
 * @param {EventTarget | null} [target] - Optional focus target to remember instead of the active element.
 * @return {void} Nothing.
 */
export function rememberMathFieldFocus(target?: EventTarget | null): void {
  if (typeof document === 'undefined') {
    return;
  }
  const candidate = target ?? document.activeElement;
  if (candidate instanceof HTMLElement && (candidate.tagName === 'MATH-FIELD' || candidate.closest('math-field'))) {
    keyboardFocusTarget = candidate;
  }
}

/**
 * @description Forgets the remembered math field focus target.
 * @summary Called when the virtual keyboard hides, so a later close never focuses a stale field.
 * @return {void} Nothing.
 */
export function forgetMathKeyboardFocus(): void {
  keyboardFocusTarget = null;
}

/**
 * @description Removes the close button from the document.
 * @summary Safe to call at any time; the keyboard hides independently of the button element.
 * @return {void} Nothing.
 */
export function removeMathKeyboardCloseButton(): void {
  stopMathKeyboardCloseButtonTracking();
  if (typeof document === 'undefined') {
    return;
  }
  document.querySelectorAll(`.${MATH_KEYBOARD_CLOSE_CLASS}`).forEach((element) => element.remove());
}

/**
 * @description Hides MathLive's virtual keyboard, removes the close button and optionally restores
 * focus to the math field.
 * @summary Safe to call when MathLive or the keyboard is unavailable; `hide` only runs while the
 * panel is visible. On component destroy pass `restoreFocus = false`.
 * @param {IMathVirtualKeyboard} [keyboard] - The virtual keyboard to hide; resolved from window when omitted.
 * @param {boolean} [restoreFocus=false] - Whether to focus the remembered `<math-field>` after hiding.
 * @return {void} Nothing.
 */
export function hideMathVirtualKeyboard(keyboard: IMathVirtualKeyboard | undefined, restoreFocus = false): void {
  const target = keyboardFocusTarget;
  keyboardFocusTarget = null;
  if (keyboard?.visible) {
    keyboard.hide();
  }
  removeMathKeyboardCloseButton();
  if (restoreFocus && target?.isConnected) {
    target.focus();
  }
}

/**
 * @description Cancels a pending close-button position tracking frame.
 * @return {void} Nothing.
 */
function stopMathKeyboardCloseButtonTracking(): void {
  positioningGeneration += 1;
  if (positioningFrame !== null && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(positioningFrame);
  }
  positioningFrame = null;
}

/**
 * @description Positions the close button over the open keyboard toolbar's right slot.
 * @summary Places the button beside the centered toolbar (`max-width: 996px`) vertically centered
 * in the 42px toolbar row; the button CSS consumes the custom properties set here.
 * @param {HTMLButtonElement} button - The close button to position.
 * @return {void} Nothing.
 */
function positionMathKeyboardCloseButton(button: HTMLButtonElement): void {
  const keyboard = getMathVirtualKeyboard();
  if (!keyboard?.visible) {
    return;
  }
  const rect = keyboard.boundingRect;
  if (!rect || rect.height <= 0) {
    return;
  }
  const toolbarWidth = Math.min(KEYBOARD_TOOLBAR_MAX_WIDTH, rect.width);
  const toolbarRight = rect.x + (rect.width + toolbarWidth) / 2;
  const right = Math.max(KEYBOARD_CLOSE_INSET, window.innerWidth - toolbarRight + KEYBOARD_CLOSE_INSET);
  button.style.setProperty('--_dcf-math-keyboard-close-top', `${rect.y}px`);
  button.style.setProperty('--_dcf-math-keyboard-close-right', `${right}px`);
}

/**
 * @description Tracks the keyboard panel position while its show animation settles.
 * @summary MathLive's `boundingRect` follows the sliding panel; re-applying the position each
 * animation frame keeps the button over the toolbar during the slide and lands it at the final
 * toolbar row after the animation ends.
 * @param {HTMLButtonElement} button - The close button to track.
 * @return {void} Nothing.
 */
function trackMathKeyboardCloseButton(button: HTMLButtonElement): void {
  stopMathKeyboardCloseButtonTracking();
  if (typeof requestAnimationFrame !== 'function') {
    return;
  }
  const generation = positioningGeneration;
  const started = Date.now();
  const step = (): void => {
    if (generation !== positioningGeneration || !button.isConnected) {
      return;
    }
    positionMathKeyboardCloseButton(button);
    if (Date.now() - started < KEYBOARD_CLOSE_TRACK_MS) {
      positioningFrame = requestAnimationFrame(step);
    } else {
      positioningFrame = null;
    }
  };
  positioningFrame = requestAnimationFrame(step);
}

/**
 * @description Injects (or updates) the translated close button beside the open MathLive keyboard.
 * @summary Idempotent: reuses the button already in the document, updating its translated
 * accessible label, tooltip and position over the current keyboard panel. The button is a native
 * `<button type="button">` so it is keyboard focusable and activates with Enter/Space; Escape is
 * advertised through `aria-keyshortcuts`. Clicking hides the keyboard and returns focus to the
 * field that opened it.
 * @param {string} label - The translated accessible label and tooltip.
 * @return {HTMLButtonElement | null} The close button, or `null` when the keyboard panel is absent.
 */
export function syncMathKeyboardCloseButton(label: string): HTMLButtonElement | null {
  if (typeof document === 'undefined') {
    return null;
  }
  if (!document.querySelector<HTMLElement>('.ML__keyboard')) {
    return null;
  }
  let button = document.querySelector<HTMLButtonElement>(`.${MATH_KEYBOARD_CLOSE_CLASS}`);
  if (!button) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = MATH_KEYBOARD_CLOSE_CLASS;
    button.textContent = '\u00d7';
    button.setAttribute('aria-keyshortcuts', 'Escape');
    button.addEventListener('pointerdown', () => {
      if (typeof document === 'undefined') {
        return;
      }
      const active = document.activeElement;
      if (active instanceof HTMLElement && active !== document.body && active !== button) {
        keyboardFocusTarget = active;
      }
    });
    button.addEventListener('click', () => hideMathVirtualKeyboard(getMathVirtualKeyboard(), true));
    document.body.appendChild(button);
  }
  button.setAttribute('aria-label', label);
  button.title = label;
  positionMathKeyboardCloseButton(button);
  trackMathKeyboardCloseButton(button);
  return button;
}
