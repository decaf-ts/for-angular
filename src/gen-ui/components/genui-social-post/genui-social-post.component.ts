import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, computed, effect, inject, input, model, signal, untracked } from '@angular/core';
import {
  AngularEngineKeys,
  DcfIconComponent,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { IGenuiSocialPostTheme } from './theme';
import { genuiSocialPostTheme } from './theme';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GENUI_LIMITS } from '../../limits';
import type { GenuiBlockState } from '../../render-context';
import { safeMediaSrc } from '../../sanitize';
import {
  LINKEDIN_FOLD,
  LINKEDIN_POST_LIMIT,
  X_POST_LIMIT,
  X_URL_WEIGHT,
  countLinkedInChars,
  findXUrls,
  linkedInFold,
  normalizeXText,
  xCharStatus,
  xDisplayUrl,
  type LinkedInDevice,
  type LinkedInFold,
  type XCharStatus,
} from '../../social-text';
import type { GenuiLinkedInPost, GenuiNode, GenuiSocialAuthor, GenuiXPost, GenuiXPostItem } from '../../types';

interface TextPart {
  kind: 'text' | 'entity' | 'url';
  text: string;
  url?: string;
  key: string;
}

/** Upper bound applied to a model-supplied X character limit to keep previews sane. */
const MAX_X_POST_LIMIT = 25_000;

/**
 * Fill palette for initial-only avatars. Every fill resolves through the
 * `--dsw-static-*` host token and falls back to a `--dcf-color-*` palette token
 * with no literal hex, so the palette-only rule holds. Every fallback keeps the
 * white initials at 4.5:1 or better (measured on canvas-composited pixels), in
 * both palettes: the fills are solid, so the surface behind them does not matter.
 */
const AVATAR_COLORS = [
  'var(--dsw-static-deepseek-400, var(--dcf-color-primary))',
  'var(--dsw-static-deepseek-450, var(--dcf-color-primary-shade))',
  'var(--dsw-static-blue-450, var(--dcf-color-secondary))',
  'var(--dsw-static-green-400, var(--dcf-color-tertiary-shade))',
  'var(--dsw-static-amber-400, var(--dcf-color-secondary-shade))',
  'var(--dsw-static-red-400, var(--dcf-color-danger))',
  'var(--dsw-static-deepseek-300, var(--dcf-color-danger-shade))',
  'var(--dsw-static-neutral-bluish-400, var(--dcf-color-medium))',
];

function avatarColor(name: string): string {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) hash = (hash * 31 + name.charCodeAt(index)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length] ?? AVATAR_COLORS[0] ?? 'var(--dcf-color-dark)';
}

function initials(name: string): string {
  const words = name.trim().split(/\s+/u).filter(Boolean);
  const letters =
    words.length > 1
      ? [words[0], words[words.length - 1]].map((word) => Array.from(word ?? '')[0] ?? '')
      : Array.from(words[0] ?? '?').slice(0, 1);
  return letters.join('').toUpperCase();
}

function handleOf(author: { handle?: string }): string | undefined {
  const handle = author.handle?.trim().replace(/^@+/u, '');
  return handle === undefined || handle === '' ? undefined : `@${handle}`;
}

/**
 * @description Renders the `x-post` and `linkedin-post` previews
 * @summary One component serves both social kinds. For `x-post` it renders a
 * single post or numbered thread with twitter-text weighted character rings and
 * auto-linked URLs; for `linkedin-post` it renders an estimated "see more" fold
 * with a desktop/mobile layout toggle. All text and media are sanitized before
 * rendering.
 *
 * The component renders through an external template and stylesheet, takes its
 * class hooks from {@link genuiSocialPostTheme}, implements {@link IDecafComponent},
 * carries `@Dynamic()` so the engine registry can render it by tag, and follows
 * the media service's dark palette through
 * {@link AngularEngineKeys.DARK_PALETTE_CLASS}. Its stylesheet compiles the
 * `_genui-palette.scss` dark mixin and resolves every color through the
 * `--dsl-g-*` → `--dsw-alias-*` → `--decaf-*` → `--dcf-color-*` token chain, so
 * the published package carries the dark `--decaf-*` vocabulary with no extra
 * consumer `styles` entry.
 * @class GenuiSocialPostComponent
 * @example
 * ```html
 * <ngx-decaf-genui-social-post [node]="node" [state]="state" />
 * ```
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-genui-social-post',
  templateUrl: './genui-social-post.component.html',
  styleUrl: './genui-social-post.component.scss',
  imports: [NgTemplateOutlet, DcfIconComponent],
  standalone: true,
})
export class GenuiSocialPostComponent implements IDecafComponent {
  /** Theme slots (published class hooks) of the social post renderer. */
  protected readonly theme: IGenuiSocialPostTheme = genuiSocialPostTheme;
  private readonly i18n = inject(GenuiI18nService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** @description The `x-post` or `linkedin-post` node to render. */
  readonly node = input.required<GenuiNode>();
  /** @description Block state used by the rendered node. */
  readonly state = input.required<GenuiBlockState>();

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-genui-social-post-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** @description Runtime device override for a LinkedIn preview, if any. */
  readonly deviceOverride = signal<LinkedInDevice | null>(null);
  /** @description Whether the LinkedIn fold is expanded to the full text. */
  readonly expanded = signal(false);

  /** @description Selectable LinkedIn feed layouts. */
  readonly devices: readonly LinkedInDevice[] = ['desktop', 'mobile'];
  /** @description LinkedIn's hard post limit, exposed to the template. */
  readonly linkedInLimit = LINKEDIN_POST_LIMIT;

  /** @description Whether the node is an X post rather than a LinkedIn post. */
  readonly isX = computed(() => this.node().type === 'x-post');
  /** @description The node narrowed to its {@link GenuiXPost} shape. */
  readonly xPost = computed<GenuiXPost>(() => this.node() as unknown as GenuiXPost);
  /** @description The node narrowed to its {@link GenuiLinkedInPost} shape. */
  readonly linkedIn = computed<GenuiLinkedInPost>(() => this.node() as unknown as GenuiLinkedInPost);

  /** Root slot, active variant modifier and caller classes joined in one string. */
  readonly elementClass = computed(() =>
    [this.theme.root, this.isX() ? this.theme.rootX : this.theme.rootLinkedIn, this.className()]
      .filter((value) => value !== '')
      .join(' ')
      .trim()
  );

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Effective X weighted-character budget
   * @summary Defaults to {@link X_POST_LIMIT} when the node supplies no finite
   * number, otherwise floors and clamps the supplied limit to
   * `[1, {@link MAX_X_POST_LIMIT}]` so model output cannot disable or inflate
   * the counter.
   */
  readonly xLimit = computed(() => {
    const limit = this.xPost().limit;
    if (typeof limit !== 'number' || !Number.isFinite(limit)) return X_POST_LIMIT;
    return Math.min(MAX_X_POST_LIMIT, Math.max(1, Math.floor(limit)));
  });
  /** @description Thread posts, capped by {@link GENUI_LIMITS.maxXThreadPosts}. */
  readonly xPosts = computed<GenuiXPostItem[]>(() => (this.xPost().posts ?? []).slice(0, GENUI_LIMITS.maxXThreadPosts));
  /** @description Display handle for the author, or `undefined`. */
  readonly xHandle = computed(() => handleOf(this.xPost().author));
  /** @description Count of thread posts X would reject. */
  readonly xRejected = computed(
    () =>
      this.xPosts().filter((post) => {
        const level = xCharStatus(post.text, this.xLimit()).level;
        return level === 'over' || level === 'invalid';
      }).length
  );

  /** @description Effective LinkedIn feed layout (override, node, or desktop). */
  readonly device = computed<LinkedInDevice>(() => this.deviceOverride() ?? this.linkedIn().device ?? 'desktop');
  /** @description Estimated LinkedIn fold for the current text and layout. */
  readonly fold = computed<LinkedInFold>(() => linkedInFold(this.linkedIn().text ?? '', this.device()));
  /** @description LinkedIn code-point length of the post body. */
  readonly linkedInTotal = computed(() => countLinkedInChars(this.linkedIn().text ?? ''));

  /**
   * @description Translate a GenUI text key for the template
   * @param {string} key Localization key.
   * @param {Record<string, string|number>} [params] Interpolation values.
   * @returns {string} Localized string.
   */
  t(key: Parameters<GenuiI18nService['t']>[0], params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }

  mediaSrc(value: string | undefined): string | null {
    return safeMediaSrc(value);
  }

  mediaSources(images: string[] | undefined): string[] {
    return (images ?? [])
      .slice(0, GENUI_LIMITS.maxSocialImages)
      .map((image) => safeMediaSrc(image))
      .filter((src): src is string => src !== null);
  }

  avatar(author: GenuiSocialAuthor): string | null {
    return safeMediaSrc(author.avatar);
  }

  avatarBackground(author: GenuiSocialAuthor): string {
    return avatarColor(author.name);
  }

  avatarInitials(author: GenuiSocialAuthor): string {
    return initials(author.name);
  }

  handle(author: { handle?: string }): string | undefined {
    return handleOf(author);
  }

  xImages(post: GenuiXPostItem): string[] {
    return this.mediaSources(post.images);
  }

  linkedInImages(): string[] {
    return this.mediaSources(this.linkedIn().images);
  }

  textParts(raw: string): TextPart[] {
    const text = normalizeXText(raw);
    const urls = findXUrls(text);
    const parts: TextPart[] = [];
    let sequence = 0;
    const pushPlain = (chunk: string): void => {
      const pattern = /(^|[^\p{L}\p{N}_])([@#][\p{L}\p{N}_]+)/gu;
      let last = 0;
      for (const match of chunk.matchAll(pattern)) {
        const start = (match.index ?? 0) + (match[1]?.length ?? 0);
        if (start > last) parts.push({ kind: 'text', text: chunk.slice(last, start), key: `p${sequence++}` });
        parts.push({ kind: 'entity', text: match[2] ?? '', key: `p${sequence++}` });
        last = start + (match[2]?.length ?? 0);
      }
      if (last < chunk.length) parts.push({ kind: 'text', text: chunk.slice(last), key: `p${sequence++}` });
    };
    let cursor = 0;
    for (const url of urls) {
      pushPlain(text.slice(cursor, url.start));
      parts.push({ kind: 'url', text: xDisplayUrl(url.url), url: url.url, key: `p${sequence++}` });
      cursor = url.end;
    }
    pushPlain(text.slice(cursor));
    return parts;
  }

  charStatus(text: string, limit: number): XCharStatus {
    return xCharStatus(text, limit);
  }

  charLabel(text: string, limit: number): string {
    const status = xCharStatus(text, limit);
    if (status.level === 'over') {
      return status.remaining === -1
        ? this.t('social.charOverOne', { limit })
        : this.t('social.charOver', { over: -status.remaining, limit });
    }
    if (status.level === 'invalid') return this.t('social.charInvalid', { count: status.weightedLength, limit });
    if (status.empty) return this.t('social.charEmpty', { limit });
    return this.t('social.charCount', { count: status.weightedLength, limit });
  }

  charText(text: string, limit: number): string {
    const status = xCharStatus(text, limit);
    return status.level === 'over' ? String(status.remaining) : `${status.weightedLength}/${limit}`;
  }

  charDash(text: string, limit: number): number {
    const status = xCharStatus(text, limit);
    const circumference = 2 * Math.PI * 9;
    return circumference * (1 - Math.min(1000, status.permillage) / 1000);
  }

  charCircumference(): number {
    return 2 * Math.PI * 9;
  }

  linkedInFoldNote(): string {
    const device = this.device();
    const fold = this.fold();
    const deviceName = this.t(device === 'mobile' ? 'social.mobile' : 'social.desktop').toLowerCase();
    const total = this.linkedInTotal();
    if (!fold.truncated) return this.t('social.foldFits', { device: deviceName, total });
    return this.t('social.foldCut', {
      visible: fold.visibleChars,
      total,
      device: deviceName,
      budget: LINKEDIN_FOLD[device].chars,
      reason: this.t(fold.cutBy === 'lines' ? 'social.foldByLines' : 'social.foldByChars'),
    });
  }

  linkedInOver(): boolean {
    return this.linkedInTotal() > LINKEDIN_POST_LIMIT;
  }

  /**
   * @description Switch the LinkedIn preview layout and collapse the fold
   * @param {LinkedInDevice} device Target feed layout.
   * @returns {void}
   */
  setDevice(device: LinkedInDevice): void {
    this.deviceOverride.set(device);
    this.expanded.set(false);
  }

  /** @description Toggle between the folded preview and the full text. */
  toggleExpanded(): void {
    this.expanded.update((value) => !value);
  }

  /** @description Characters X counts for a URL (t.co wrapping weight). */
  xUrlWeight(): number {
    return X_URL_WEIGHT;
  }
}
