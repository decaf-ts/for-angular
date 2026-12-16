/**
 * @module gen-ui/components/genui-social-post/theme
 * @description Theme of the GenUI social post renderer.
 * @summary Holds the class slots rendered by {@link GenuiSocialPostComponent}.
 * The slot values are the entry's published class hooks, kept byte for byte
 * because the component spec, the story `play` functions and consumers query
 * them. Colors are not carried here: the component stylesheet resolves them
 * through the `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*`
 * token chain and compiles the `_genui-palette.scss` dark mixin.
 */

/**
 * @description Class slots rendered by the social post renderer.
 * @summary The published hooks of the `x-post` and `linkedin-post` nodes: the
 * article root with its two variant modifiers, the X thread card pieces (gutter,
 * avatar, thread line, body, header, name, verified badge, meta, text, media,
 * quote, footer and counter ring), the thread rejection summary, the LinkedIn
 * feed pieces (wrapper, header, author block, text, fold, media and actions), the
 * fold bar with its note and device switch, and the inline entity span. They are
 * stable selectors, not Tailwind utilities.
 * @property {string} root - Article root hook of the social surface.
 * @property {string} rootX - X variant modifier of the root.
 * @property {string} rootLinkedIn - LinkedIn variant modifier of the root.
 * @property {string} xPost - One X thread card hook.
 * @property {string} xGutter - X card gutter column hook.
 * @property {string} avatar - Avatar image or initials slot hook.
 * @property {string} threadLine - X thread connector line hook.
 * @property {string} xBody - X card body column hook.
 * @property {string} xHeader - X author header row hook.
 * @property {string} xName - Author display name hook.
 * @property {string} verified - Verified badge hook.
 * @property {string} xMeta - Secondary X header text hook.
 * @property {string} xText - X post text block hook.
 * @property {string} media - Attachment grid hook shared by both kinds.
 * @property {string} xMedia - X attachment grid modifier.
 * @property {string} xQuote - Quoted post block hook.
 * @property {string} xQuoteText - Quoted post text hook.
 * @property {string} xFooter - X card footer row hook.
 * @property {string} counter - Weighted-character counter hook (`role="status"`).
 * @property {string} counterTrack - Counter ring track hook.
 * @property {string} counterFill - Counter ring progress hook.
 * @property {string} counterText - Counter text hook.
 * @property {string} summary - Thread rejection summary hook.
 * @property {string} liWrap - LinkedIn wrapper carrying the device attribute.
 * @property {string} liHeader - LinkedIn author header hook.
 * @property {string} liAuthor - LinkedIn author block hook.
 * @property {string} liName - LinkedIn author name hook.
 * @property {string} liHeadline - LinkedIn author headline hook.
 * @property {string} liMeta - LinkedIn timestamp/visibility line hook.
 * @property {string} globe - LinkedIn visibility globe icon hook.
 * @property {string} liText - LinkedIn post text block hook.
 * @property {string} liInline - Inline text span inside the LinkedIn body.
 * @property {string} seeMore - Fold toggle button hook.
 * @property {string} liMedia - LinkedIn attachment grid modifier.
 * @property {string} liActions - LinkedIn action row hook.
 * @property {string} foldBar - Fold note and device switch bar hook.
 * @property {string} foldNote - Fold budget or over-limit note hook.
 * @property {string} deviceSwitch - Desktop/mobile segmented switch hook.
 * @property {string} entity - Auto-linked mention, hashtag or URL span hook.
 * @interface IGenuiSocialPostTheme
 * @memberOf module:gen-ui/components/genui-social-post/theme
 */
export interface IGenuiSocialPostTheme {
  readonly root: string;
  readonly rootX: string;
  readonly rootLinkedIn: string;
  readonly xPost: string;
  readonly xGutter: string;
  readonly avatar: string;
  readonly threadLine: string;
  readonly xBody: string;
  readonly xHeader: string;
  readonly xName: string;
  readonly verified: string;
  readonly xMeta: string;
  readonly xText: string;
  readonly media: string;
  readonly xMedia: string;
  readonly xQuote: string;
  readonly xQuoteText: string;
  readonly xFooter: string;
  readonly counter: string;
  readonly counterTrack: string;
  readonly counterFill: string;
  readonly counterText: string;
  readonly summary: string;
  readonly liWrap: string;
  readonly liHeader: string;
  readonly liAuthor: string;
  readonly liName: string;
  readonly liHeadline: string;
  readonly liMeta: string;
  readonly globe: string;
  readonly liText: string;
  readonly liInline: string;
  readonly seeMore: string;
  readonly liMedia: string;
  readonly liActions: string;
  readonly foldBar: string;
  readonly foldNote: string;
  readonly deviceSwitch: string;
  readonly entity: string;
}

/**
 * @description Theme of the social post renderer.
 * @summary `as const satisfies` keeps the class strings literal while the
 * compiler enforces that every slot of {@link IGenuiSocialPostTheme} is covered.
 * The values are the published `genui-social*` hooks; the stylesheet owns the
 * look so the token-based dark palette keeps working.
 * @const genuiSocialPostTheme
 * @type {IGenuiSocialPostTheme}
 * @memberOf module:gen-ui/components/genui-social-post/theme
 */
export const genuiSocialPostTheme = {
  root: 'genui-social',
  rootX: 'genui-social--x',
  rootLinkedIn: 'genui-social--li',
  xPost: 'genui-social__x-post',
  xGutter: 'genui-social__x-gutter',
  avatar: 'genui-social__avatar',
  threadLine: 'genui-social__thread-line',
  xBody: 'genui-social__x-body',
  xHeader: 'genui-social__x-header',
  xName: 'genui-social__x-name',
  verified: 'genui-social__verified',
  xMeta: 'genui-social__x-meta',
  xText: 'genui-social__x-text',
  media: 'genui-social__media',
  xMedia: 'genui-social__x-media',
  xQuote: 'genui-social__x-quote',
  xQuoteText: 'genui-social__x-quote-text',
  xFooter: 'genui-social__x-footer',
  counter: 'genui-social__counter',
  counterTrack: 'genui-social__counter-track',
  counterFill: 'genui-social__counter-fill',
  counterText: 'genui-social__counter-text',
  summary: 'genui-social__summary',
  liWrap: 'genui-social__li-wrap',
  liHeader: 'genui-social__li-header',
  liAuthor: 'genui-social__li-author',
  liName: 'genui-social__li-name',
  liHeadline: 'genui-social__li-headline',
  liMeta: 'genui-social__li-meta',
  globe: 'genui-social__globe',
  liText: 'genui-social__li-text',
  liInline: 'genui-social__li-inline',
  seeMore: 'genui-social__see-more',
  liMedia: 'genui-social__li-media',
  liActions: 'genui-social__li-actions',
  foldBar: 'genui-social__fold-bar',
  foldNote: 'genui-social__fold-note',
  deviceSwitch: 'genui-social__device-switch',
  entity: 'genui-social__entity',
} as const satisfies IGenuiSocialPostTheme;
