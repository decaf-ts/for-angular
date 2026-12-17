# GenuiSocialPostComponent (`ngx-decaf-genui-social-post`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The `x-post` and `linkedin-post` renderer of the gen-ui entry (`src/gen-ui`,
`@decaf-ts/for-angular/gen-ui`). One component serves both social kinds: an X/Twitter post or
numbered thread with `twitter-text` weighted character rings, verified badge and auto-linked
URLs, and a LinkedIn feed preview with an estimated fold, a desktop/mobile layout switch and an
over-limit note. All text and media are sanitized before rendering. The component takes its class
hooks from `genuiSocialPostTheme` (`theme.ts`), implements `IDecafComponent`, carries `@Dynamic()`
and follows the media service's dark palette; its stylesheet compiles the entry's
`_genui-palette.scss` dark mixin.

## Consumer API

```html
<ngx-decaf-genui-social-post [node]="node" [state]="state" />
```

| Member | Default | Contract |
| --- | --- | --- |
| `node` | required | Input `GenuiNode`; the `x-post` or `linkedin-post` payload. |
| `state` | required | Input `GenuiBlockState`; the shared block state of the fence. |
| `deviceOverride` | `null` | Public signal; runtime LinkedIn layout chosen through the device switch. |
| `expanded` | `false` | Public signal; whether the LinkedIn fold is expanded. |
| `devices` | `['desktop', 'mobile']` | Selectable LinkedIn feed layouts. |
| `linkedInLimit` | `3000` | LinkedIn code-point limit exposed to the template. |
| `isX`, `xPost`, `linkedIn` | Computed | Kind flag and the node narrowed to its `GenuiXPost`/`GenuiLinkedInPost` shape. |
| `xLimit` | Computed | Effective X weighted budget: node `limit` floored and clamped to `[1, 25000]`, `280` when absent or not finite. |
| `xPosts`, `xHandle`, `xRejected` | Computed | Thread posts capped by `GENUI_LIMITS.maxXThreadPosts`, display handle, count of rejected posts. |
| `device`, `fold`, `linkedInTotal` | Computed | Effective LinkedIn layout, estimated fold, code-point body length. |
| `t(key, params?)` | - | Localizes a gen-ui chrome key. |
| `mediaSrc`, `mediaSources`, `avatar`, `avatarBackground`, `avatarInitials` | - | Sanitized media sources and the deterministic initials-avatar fill/text. |
| `handle`, `xImages`, `linkedInImages`, `textParts` | - | Handle formatting, capped image lists and the entity/url text tokenizer. |
| `charStatus`, `charLabel`, `charText`, `charDash`, `charCircumference`, `xUrlWeight` | - | X weighted counter state and ring geometry. |
| `linkedInFoldNote`, `linkedInOver` | - | Fold budget note and over-limit predicate. |
| `setDevice(device)`, `toggleExpanded()` | - | Layout switch (collapses the fold) and fold toggle. |
| `className` | `''` | Caller classes appended to the root slot. |
| `uid` | `dcf-genui-social-post-<generated>` | `IDecafComponent` instance id. |
| `locale` | `''` | Shared `IDecafComponent` locale model. |
| `refreshing` | `false` | Shared `IDecafComponent` refresh model. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |
| `elementClass` | Computed | Root slot, active variant modifier (`genui-social--x`/`genui-social--li`) and caller classes. |

## X post behavior

- One card per thread post (`GENUI_LIMITS.maxXThreadPosts` cap), each with its own weighted
  counter ring and `data-thread="continues"` on every post but the last.
- Counting uses the official `twitter-text` v3 parser (`social-text.ts`): URL = 23, emoji/CJK = 2,
  other characters = 1. The counter exposes `data-level` (`ok`/`near`/`over`/`invalid`) and
  `data-valid`, and its `title`/`aria-label` carry the localized label.
- The model-supplied `limit` is floored and clamped to `[1, 25000]`; a missing, `NaN` or infinite
  value falls back to `280`.
- A verified author renders the check badge; the quote block renders the quoted author and text;
  `@mentions`, `#hashtags` and URLs become `genui-social__entity` spans (`data-url` on URLs).
- A thread with more than one post and at least one rejected post renders the summary line
  (`social.threadTotal`).

## LinkedIn post behavior

- The fold is an estimate (`social-text.ts`): ≈210 characters desktop / ≈140 mobile, also capped
  at 3 rendered lines. While folded, the body renders the visible slice plus the "…see more"
  button (`aria-expanded="false"`); expanded, it renders the full text and "show less"
  (`aria-expanded="true"`).
- The device switch renders Desktop/Mobile segments with `aria-pressed`; switching resets the
  fold. `data-device` on the wrapper reflects the effective layout.
- The fold bar note reports the budget (`social.foldFits`/`social.foldCut` with the cut reason);
  a body over the 3000 code-point limit renders the `data-level="over"` note
  (`social.linkedinOver`).
- The action row is decorative (`aria-hidden="true"`), matching the platform preview.

## Sanitizer and limits

- Avatars and images pass `safeMediaSrc`: `http(s)` and relative URLs only, control characters
  rejected. An unsafe avatar falls back to the initials avatar; an unsafe image is dropped.
- At most `GENUI_LIMITS.maxSocialImages` (4) images are rendered per post.
- Initials avatars take their fill from the `AVATAR_COLORS` token list
  (`var(--dsw-static-<name>, var(--dcf-color-<token>))`): no literal hex, and every fallback keeps
  the white initials at 4.5:1 or better (proved in the spec against
  `src/assets/theme/variables.scss`).

## i18n keys

Every visible string resolves through the `social.*` keys (`social.xPost`, `xThread`,
`postPosition`, `verified`, `images`, `quote`, `charCount`, `charOver`, `charOverOne`,
`charInvalid`, `charEmpty`, `threadTotal`, `linkedinPost`, `seeMore`, `seeLess`, `like`,
`comment`, `repost`, `send`, `desktop`, `mobile`, `device`, `foldFits`, `foldCut`, `foldByLines`,
`foldByChars`, `linkedinOver`). No new key, no raw enum on screen.

## Class and data hook contract (do not regress)

| Slot (`theme.ts`) | Hook | Element |
| --- | --- | --- |
| `root` / `rootX` / `rootLinkedIn` | `genui-social` / `genui-social--x` / `genui-social--li` | Article root with its kind modifier, joined with `className`. |
| `xPost` / `xGutter` / `avatar` / `threadLine` | `genui-social__x-post` / `__x-gutter` / `__avatar` / `__thread-line` | Thread card, gutter, avatar and connector line. |
| `xBody` / `xHeader` / `xName` / `verified` / `xMeta` / `xText` | `genui-social__x-body` / `__x-header` / `__x-name` / `__verified` / `__x-meta` / `__x-text` | X card body pieces. |
| `media` / `xMedia` / `liMedia` | `genui-social__media` / `__x-media` / `__li-media` | Attachment grid and its kind modifiers. |
| `xQuote` / `xQuoteText` / `xFooter` | `genui-social__x-quote` / `__x-quote-text` / `__x-footer` | Quote block and card footer. |
| `counter` / `counterTrack` / `counterFill` / `counterText` | `genui-social__counter` / `__counter-track` / `__counter-fill` / `__counter-text` | Weighted counter (`role="status"`). |
| `summary` | `genui-social__summary` | Thread rejection summary. |
| `liWrap` / `liHeader` / `liAuthor` / `liName` / `liHeadline` / `liMeta` / `globe` | `genui-social__li-wrap` / `__li-header` / `__li-author` / `__li-name` / `__li-headline` / `__li-meta` / `__globe` | LinkedIn wrapper and header. |
| `liText` / `liInline` / `seeMore` / `liActions` | `genui-social__li-text` / `__li-inline` / `__see-more` / `__li-actions` | LinkedIn body, fold toggle and action row. |
| `foldBar` / `foldNote` / `deviceSwitch` | `genui-social__fold-bar` / `__fold-note` / `__device-switch` | Fold bar, note and segmented switch. |
| `entity` | `genui-social__entity` | Auto-linked mention, hashtag or URL span. |

Data hooks: `data-genui-x-post`, `data-genui-linkedin-post`, `data-thread`, `data-count`,
`data-level`, `data-valid`, `data-device`, `data-truncated`, `data-url`.

## Gotchas

- **Never rename the published class hooks or the data attributes.** The component spec, the
  story `play` functions and consumers select on `genui-social*` / `data-genui-*` verbatim.
- **Colors live in the stylesheet, not in `theme.ts`.** The `.scss` resolves colors through
  `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` and compiles
  `_genui-palette.scss`; a literal hex is a palette violation. The avatar fills are the one
  token expression carried in code (`AVATAR_COLORS`), also hex-free.
- **The template keeps the literal hook class next to the theme binding.** The mechanical
  contract gate greps the literal hook in the template; the theme binding is the runtime source.
  Do not drop either one.
- **The LinkedIn visibility globe is the library `ngx-decaf-icon`** (`world`, 12px, inheriting the
  `liMeta` muted ink); do not re-inline the SVG path. The `genui-social__globe` hook sits on the
  icon host.
- **No `ChangeDetectionStrategy` is added** (program policy).
- **The renderer does not fetch or persist.** `node` and `state` are caller supplied; the caps
  clamp render-time only.

## Spec

```bash
npm run test:fast -- --include='**/genui-social-post*.spec.ts' --include='**/genui-palette.spec.ts'
```

`genui-social-post.component.spec.ts` proves the X thread counters, limit clamp, rejection
summary, LinkedIn fold and device switch, the media sanitizer, the avatar token palette and
contrast floor, every theme slot through the DOM, the `IDecafComponent` surface, the dark palette
reaction, the palette-only stylesheet and the `GenuiBlockComponent` dispatch. `genui-palette.spec.ts`
proves this component's compiled stylesheet defines all 12 dark `--decaf-*` tokens under
`.dcf-palette-dark` and none outside it.
