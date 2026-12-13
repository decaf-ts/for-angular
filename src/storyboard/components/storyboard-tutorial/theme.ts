/**
 * @module storyboard/components/storyboard-tutorial/theme
 * @description Theme of the storyboard tutorial component.
 * @summary Holds the constants, interfaces and types that belong only to the storyboard tutorial,
 * replacing the folder's `interfaces.ts`/`types.ts`/`constants.ts` trio. The class strings are the
 * stable `dcf-` hook classes used as styling selectors; the visual styling itself is rebuilt on the
 * library's Tailwind design (upstream styling is never ported). Pure domain types stay in
 * {@link module:storyboard/components/storyboard-tutorial/storyboard-tutorial.types}.
 */

/**
 * @description Class map describing the hook contract of the storyboard tutorial.
 * @summary Every slot is a stable, namespaced `dcf-` hook class applied by the component template
 * or by the built-in focus/message strategies, and targeted by the component stylesheet. Hook
 * classes are selectors, not visual styling; the styling lives in the component SCSS.
 * @property {string} root - Hook class always applied to the overlay root element.
 * @property {string} active - Hook class applied to the overlay root while a tutorial is running.
 * @property {string} overlay - Hook class of the blocking overlay element.
 * @property {string} overlayFade - Hook class the {@link FadeFocusStrategy} adds to the overlay.
 * @property {string} overlayHighlight - Hook class the {@link HighlightFocusStrategy} adds to the overlay.
 * @property {string} targetFocused - Hook class the {@link FadeFocusStrategy} adds to whitelisted targets.
 * @property {string} targetHighlighted - Hook class the {@link HighlightFocusStrategy} adds to whitelisted targets.
 * @property {string} messageHost - Hook class of the container the message strategy renders into.
 * @property {string} bubble - Hook class of the bubble rendered by the {@link BubbleMessageStrategy}.
 * @interface IStoryboardTutorialTheme
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export interface IStoryboardTutorialTheme {
  readonly root: string;
  readonly active: string;
  readonly overlay: string;
  readonly overlayFade: string;
  readonly overlayHighlight: string;
  readonly overlaySpotlight: string;
  readonly targetFocused: string;
  readonly targetHighlighted: string;
  readonly targetSpotlight: string;
  readonly spotlightLayer: string;
  readonly spotlightOutline: string;
  readonly spotlightBadge: string;
  readonly spotlightArrow: string;
  readonly spotlightHint: string;
  readonly calloutHead: string;
  readonly calloutBadge: string;
  readonly calloutHint: string;
  readonly messageHost: string;
  readonly bubble: string;
}

/**
 * @description Theme of the storyboard tutorial component.
 * @summary `as const satisfies` keeps the hook class strings literal while the compiler forces the
 * interface to be fully covered. The upstream-named hook constants below are re-exported unchanged
 * so strategies, specs and consumers keep their stable import surface.
 * @const storyboardTutorialTheme
 * @type {IStoryboardTutorialTheme}
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const storyboardTutorialTheme = {
  root: 'dcf-storyboard-tutorial',
  active: 'dcf-storyboard-tutorial--active',
  overlay: 'dcf-storyboard-tutorial__overlay',
  overlayFade: 'dcf-storyboard-tutorial__overlay--fade',
  overlayHighlight: 'dcf-storyboard-tutorial__overlay--highlight',
  overlaySpotlight: 'dcf-storyboard-tutorial__overlay--spotlight',
  targetFocused: 'dcf-storyboard-tutorial__target--focused',
  targetHighlighted: 'dcf-storyboard-tutorial__target--highlighted',
  targetSpotlight: 'dcf-storyboard-tutorial__target--spotlight',
  spotlightLayer: 'dcf-storyboard-tutorial__spotlight-layer',
  spotlightOutline: 'dcf-storyboard-tutorial__spotlight-outline',
  spotlightBadge: 'dcf-storyboard-tutorial__spotlight-badge',
  spotlightArrow: 'dcf-storyboard-tutorial__spotlight-arrow',
  spotlightHint: 'dcf-storyboard-tutorial__spotlight-hint',
  calloutHead: 'dcf-storyboard-tutorial__callout-head',
  calloutBadge: 'dcf-storyboard-tutorial__callout-badge',
  calloutHint: 'dcf-storyboard-tutorial__callout-hint',
  messageHost: 'dcf-storyboard-tutorial__message-host',
  bubble: 'dcf-storyboard-tutorial__bubble',
} as const satisfies IStoryboardTutorialTheme;

/**
 * @description CSS class applied to the tutorial host while a tutorial is active.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_ACTIVE_CLASS = storyboardTutorialTheme.active;

/**
 * @description CSS class applied to the overlay by the fade strategy.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_FADE_CLASS = storyboardTutorialTheme.overlayFade;

/**
 * @description CSS class applied to targets by the fade strategy.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_FADE_TARGET_CLASS = storyboardTutorialTheme.targetFocused;

/**
 * @description CSS class applied to the overlay by the highlight strategy.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_HIGHLIGHT_CLASS = storyboardTutorialTheme.overlayHighlight;

/**
 * @description CSS class applied to targets by the highlight strategy.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_HIGHLIGHT_TARGET_CLASS = storyboardTutorialTheme.targetHighlighted;

/**
 * @description CSS class of the bubble root element.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_BUBBLE_CLASS = storyboardTutorialTheme.bubble;

/**
 * @description CSS class applied to the overlay by the spotlight strategy.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_SPOTLIGHT_CLASS = storyboardTutorialTheme.overlaySpotlight;

/**
 * @description CSS class applied to targets by the spotlight strategy.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_SPOTLIGHT_TARGET_CLASS = storyboardTutorialTheme.targetSpotlight;

/**
 * @description CSS class of the fixed layer that carries the spotlight outline,
 * numbered badge, pointer and hint for every highlighted target.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_SPOTLIGHT_LAYER_CLASS = storyboardTutorialTheme.spotlightLayer;

/**
 * @description CSS class of the highlighted rectangle drawn around a target.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_SPOTLIGHT_OUTLINE_CLASS = storyboardTutorialTheme.spotlightOutline;

/**
 * @description CSS class of the numbered step badge next to a highlighted target.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_SPOTLIGHT_BADGE_CLASS = storyboardTutorialTheme.spotlightBadge;

/**
 * @description CSS class of the "click here / type here" hint next to a target.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_SPOTLIGHT_HINT_CLASS = storyboardTutorialTheme.spotlightHint;

/**
 * @description CSS class of the arrow that points from the hint to the target.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_SPOTLIGHT_ARROW_CLASS = storyboardTutorialTheme.spotlightArrow;

/**
 * @description CSS class of the callout header that carries the step number and
 * the expected-interaction hint.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_CALLOUT_HEAD_CLASS = storyboardTutorialTheme.calloutHead;

/**
 * @description CSS class of the numbered step badge in the callout header.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_CALLOUT_BADGE_CLASS = storyboardTutorialTheme.calloutBadge;

/**
 * @description CSS class of the expected-interaction hint in the callout header.
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const TUTORIAL_CALLOUT_HINT_CLASS = storyboardTutorialTheme.calloutHint;

/**
 * @description i18n key prefix of the storyboard tutorial's default labels.
 * @summary The host component resolves every label omitted by the scenario/step from the
 * `storyboard-tutorial.*` catalog namespace through {@link module:lib/services/translate.NgxTranslateService}.
 * @const storyboardTutorialLabelsKey
 * @memberOf module:storyboard/components/storyboard-tutorial/theme
 */
export const storyboardTutorialLabelsKey = 'component.storyboard_tutorial';
