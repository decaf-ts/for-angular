/**
 * Pure text measurement for the social post previews (`x-post`,
 * `linkedin-post`). Kept free of React so the counting rules are unit-tested
 * on their own and shared by the renderer, the standalone HTML export (same
 * renderer) and the native projection. X counting and URL detection come from
 * the official `twitter-text` parser; LinkedIn's fold is an estimate.
 * @module gen-ui/social-text
 */

// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="./twitter-text.d.ts" />
import extractUrlsWithIndices from 'twitter-text/dist/extractUrlsWithIndices.js';
import twitterTextConfigs from 'twitter-text/dist/configs.js';
import parseTweet from 'twitter-text/dist/parseTweet.js';

/**
 * X's limit for a standard (non-Premium) post, in weighted characters.
 * @description Weighted-character limit of a standard (non-Premium) X post.
 * @summary Read from twitter-text's default config (v3) so the counter never
 * drifts from the official parser; Premium long posts pass a custom limit
 * instead of changing this value.
 * @const X_POST_LIMIT
 * @type {number}
 * @default twitterTextConfigs.defaults.maxWeightedTweetLength
 * @memberOf module:gen-ui/social-text
 */
export const X_POST_LIMIT = twitterTextConfigs.defaults.maxWeightedTweetLength;
/**
 * The fixed weight of every URL in X's counter.
 * @description Weight X assigns to any URL, whatever its real length.
 * @summary Mirrors t.co wrapping: every link counts as this many characters
 * and the display text is derived separately (see {@link xDisplayUrl}).
 * @const X_URL_WEIGHT
 * @type {number}
 * @default twitterTextConfigs.defaults.transformedURLLength
 * @memberOf module:gen-ui/social-text
 */
export const X_URL_WEIGHT = twitterTextConfigs.defaults.transformedURLLength;
/**
 * LinkedIn's hard limit for a post body.
 * @description Maximum code points LinkedIn accepts in a post body.
 * @summary Quoted in code points (see {@link countLinkedInChars}), not
 * UTF-16 units; posts beyond this value are rejected by LinkedIn itself.
 * @const LINKEDIN_POST_LIMIT
 * @type {number}
 * @default 3000
 * @memberOf module:gen-ui/social-text
 */
export const LINKEDIN_POST_LIMIT = 3000;

/* ---------------- X: official twitter-text counting ---------------- */

/**
 * Text as X stores and counts it: NFC-normalised.
 * @description Normalise post text to NFC, the form X weighs and stores.
 * @summary `parseTweet` normalises internally; the preview renders and links
 * the same normalised string so the highlighted URLs line up with the ones
 * that were weighed.
 * @param {string} text The raw post text.
 * @return {string} The NFC-normalised text.
 * @function normalizeXText
 * @memberOf module:gen-ui/social-text
 */
export function normalizeXText(text: string): string {
  return text.normalize('NFC');
}

/**
 * @description One auto-linked URL inside a post
 * @typedef {Object} XUrlMatch
 * @property {number} start UTF-16 start offset into the NFC text.
 * @property {number} end UTF-16 end offset (exclusive) into the NFC text.
 * @property {string} url The matched URL as X would link it.
 * @memberOf module:gen-ui
 */
export interface XUrlMatch {
  start: number;
  end: number;
  url: string;
}

/**
 * The URLs X auto-links (and wraps in t.co).
 * @description Find every URL X would auto-link, with UTF-16 offsets.
 * @summary Uses twitter-text's own extractor on the NFC text: scheme-less
 * domains count too, trailing sentence punctuation is excluded and balanced
 * parentheses (`Foo_(bar)`) stay inside.
 * @param {string} text The raw post text.
 * @return {Array<XUrlMatch>} The matched URLs with start/end offsets.
 * @function findXUrls
 * @memberOf module:gen-ui/social-text
 */
export function findXUrls(text: string): XUrlMatch[] {
  return extractUrlsWithIndices(normalizeXText(text)).map(({ url, indices: [start, end] }) => ({ start, end, url }));
}

/**
 * Display text for a link, approximating how X shows t.co-wrapped links.
 * @description Shorten a URL the way X displays it.
 * @summary The scheme and `www.` are dropped and anything past 30 characters
 * is cut with an ellipsis. This is a plain length cut, not X's own
 * display_url algorithm; the full URL stays available as a tooltip.
 * @param {string} url The full URL.
 * @return {string} The shortened display text.
 * @function xDisplayUrl
 * @memberOf module:gen-ui/social-text
 */
export function xDisplayUrl(url: string): string {
  const shown = url.replace(/^https?:\/\/(www\.)?/iu, '');
  return shown.length > 30 ? `${shown.slice(0, 29)}…` : shown;
}

/**
 * Counter state for one post, straight from twitter-text's `parseTweet`.
 * @description Weighted-count result X's composer shows for one post.
 * @summary Produced by {@link xCharStatus}; `weightedLength` drives the ring,
 * `level` drives its color, and `valid` distinguishes over-limit drafts from
 * characters X rejects outright.
 * @interface XCharStatus
 * @memberOf module:gen-ui/social-text
 */
export interface XCharStatus {
  /** Weighted length (URL = 23, emoji sequence = 2, CJK = 2, Latin = 1). */
  weightedLength: number;
  limit: number;
  remaining: number;
  /** `parseTweet().valid`: non-empty, within the limit and free of characters X rejects. */
  valid: boolean;
  /** Nothing typed yet (`valid` is false, but a draft in progress is not an error). */
  empty: boolean;
  /** `parseTweet().permillage`: how full the ring is, in thousandths of the limit (can exceed 1000). */
  permillage: number;
  /**
   * `ok`; `near` in the last 20 characters (X turns the ring amber); `over` past
   * the limit (red, negative); `invalid` within the limit but rejected by
   * `parseTweet` because of characters X does not allow (U+FFFE, U+FEFF,
   * bidi overrides…). An empty post stays `ok`: it is a draft, not an error.
   */
  level: 'ok' | 'near' | 'over' | 'invalid';
}

/**
 * X's counter for one post, computed by the official parser.
 * @description Compute the weighted counter state of one X post.
 * @summary Runs twitter-text's `parseTweet` with the default v3 config (emoji
 * parsing on). A custom `limit` (Premium long posts) only changes
 * `maxWeightedTweetLength`; every weight stays X's.
 * @param {string} text The post text.
 * @param {number} [limit=X_POST_LIMIT] Weighted-character limit to apply.
 * @return {XCharStatus} The counter state.
 * @function xCharStatus
 * @memberOf module:gen-ui/social-text
 */
export function xCharStatus(text: string, limit: number = X_POST_LIMIT): XCharStatus {
  const options =
    limit === X_POST_LIMIT
      ? twitterTextConfigs.defaults
      : { ...twitterTextConfigs.defaults, maxWeightedTweetLength: limit };
  const { weightedLength, valid, permillage } = parseTweet(text, options);
  const remaining = limit - weightedLength;
  const empty = text.length === 0;
  const level = remaining < 0 ? 'over' : !valid && !empty ? 'invalid' : remaining <= 20 ? 'near' : 'ok';
  return { weightedLength, limit, remaining, valid, empty, permillage, level };
}

/**
 * X's weighted character count for one post.
 * @description Count one post's characters the way X weighs them.
 * @summary Shorthand for `xCharStatus(text).weightedLength`
 * (see {@link xCharStatus}).
 * @param {string} text The post text.
 * @return {number} The weighted length.
 * @function countXChars
 * @memberOf module:gen-ui/social-text
 */
export function countXChars(text: string): number {
  return xCharStatus(text).weightedLength;
}

/* ---------------- LinkedIn "…see more" fold ---------------- */

/**
 * An ESTIMATE of the feed fold budgets per device.
 * @description Fold budgets LinkedIn's feed is estimated to apply.
 * @summary The feed clamps a post to about three rendered lines and also to a
 * character budget, whichever runs out first. LinkedIn publishes neither
 * number; these are the widely reproduced 2026 measurements (about 210
 * characters on desktop, 140 in the mobile app, 3 lines on both, blank lines
 * spend a whole line). Characters per line follow from the budget. Every
 * surface that shows the result labels it an estimate.
 * @const LINKEDIN_FOLD
 * @type {Object}
 * @property {Object} desktop Desktop budget: 210 chars, 3 lines, 70 chars/line.
 * @property {Object} mobile Mobile budget: 140 chars, 3 lines, 47 chars/line.
 * @memberOf module:gen-ui/social-text
 */
export const LINKEDIN_FOLD = {
  desktop: { chars: 210, lines: 3, charsPerLine: 70 },
  mobile: { chars: 140, lines: 3, charsPerLine: 47 },
} as const;

/**
 * @description LinkedIn feed layout whose fold budget is used
 * @typedef {("desktop"|"mobile")} LinkedInDevice
 * @memberOf module:gen-ui
 */
export type LinkedInDevice = keyof typeof LINKEDIN_FOLD;

/**
 * Result of folding one post at LinkedIn's estimated feed fold.
 * @description What survives the fold and why it was cut.
 * @summary Produced by {@link linkedInFold}; `visible` is the text shown
 * above "…see more", `cutBy` names the budget that ran out first, and
 * `truncated` is false when the whole post fits.
 * @interface LinkedInFold
 * @memberOf module:gen-ui/social-text
 */
export interface LinkedInFold {
  /** Text shown above "…see more" (the whole text when nothing is hidden). */
  visible: string;
  truncated: boolean;
  /** Characters (code points) visible before the fold. */
  visibleChars: number;
  totalChars: number;
  /** Which budget cut the post, or null when it fits. */
  cutBy: 'chars' | 'lines' | null;
}

/**
 * Code point length, the unit LinkedIn's limits are quoted in.
 * @description Count a post's characters in code points.
 * @summary LinkedIn quotes its limits in code points, not UTF-16 units, so
 * astral-plane characters (emoji) count once here.
 * @param {string} text The post text.
 * @return {number} The code point length.
 * @function countLinkedInChars
 * @memberOf module:gen-ui/social-text
 */
export function countLinkedInChars(text: string): number {
  return Array.from(text).length;
}

/** Step back from a cut inside a word to the previous whitespace, keeping at least one word. */
function snapToWordBoundary(chars: string[], cut: number): number {
  if (cut >= chars.length || /\s/u.test(chars[cut] ?? '') || /\s/u.test(chars[cut - 1] ?? '')) return cut;
  for (let i = cut - 1; i > 0; i--) if (/\s/u.test(chars[i]!)) return i;
  return cut;
}

/**
 * Where LinkedIn puts "…see more" for this text on this device.
 * @description Fold a post at LinkedIn's estimated feed fold.
 * @summary Each logical line (split on `\n`) spends
 * `ceil(length / charsPerLine)` rendered lines, and an empty line spends one.
 * A visible tail of blank lines is dropped (LinkedIn shows a two-line preview
 * when the third line is blank). The result is an estimate; surfaces label it.
 * @param {string} text The post text.
 * @param {LinkedInDevice} [device='desktop'] Which fold budget to apply.
 * @return {LinkedInFold} The visible text, cut reason and counts.
 * @function linkedInFold
 * @memberOf module:gen-ui/social-text
 */
export function linkedInFold(text: string, device: LinkedInDevice = 'desktop'): LinkedInFold {
  const budget = LINKEDIN_FOLD[device];
  const chars = Array.from(text.replace(/\r\n?/gu, '\n'));
  const totalChars = chars.length;
  let linesLeft = budget.lines;
  let index = 0;
  let lineCut: number | undefined;
  while (index < chars.length) {
    let end = chars.indexOf('\n', index);
    if (end === -1) end = chars.length;
    const length = end - index;
    const rendered = Math.max(1, Math.ceil(length / budget.charsPerLine));
    if (rendered > linesLeft) {
      lineCut = index + linesLeft * budget.charsPerLine;
      break;
    }
    linesLeft -= rendered;
    index = end + 1;
    if (linesLeft === 0) {
      if (index < chars.length) lineCut = end;
      break;
    }
  }
  const charCut = totalChars > budget.chars ? budget.chars : undefined;
  const rawCut = Math.min(lineCut ?? Infinity, charCut ?? Infinity);
  const restIsBlank = (from: number) => chars.slice(from).every((char) => /\s/u.test(char));
  if (rawCut === Infinity || restIsBlank(rawCut)) {
    return { visible: chars.join(''), truncated: false, visibleChars: totalChars, totalChars, cutBy: null };
  }
  const cutBy = lineCut !== undefined && lineCut < (charCut ?? Infinity) ? 'lines' : 'chars';
  const snapped = snapToWordBoundary(chars, rawCut);
  const visible = chars.slice(0, snapped).join('').replace(/\s+$/u, '');
  return { visible, truncated: true, visibleChars: countLinkedInChars(visible), totalChars, cutBy };
}
