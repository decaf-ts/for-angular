import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ElementRef, isSignal, signal, type WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { readFileSync } from 'fs';
import { join } from 'path';
import { GenuiBlockState } from '../../render-context';
import { X_POST_LIMIT } from '../../social-text';
import type { GenuiNode } from '../../types';
import { GenuiBlockComponent } from '../genui-block/genui-block.component';
import { GenuiSocialPostComponent } from './genui-social-post.component';
import { genuiSocialPostTheme } from './theme';

const STYLESHEET_PATH = 'src/gen-ui/components/genui-social-post/genui-social-post.component.scss';
const PALETTE_PATH = 'src/assets/theme/variables.scss';

let mediaDark: WritableSignal<boolean>;

/** Media-service stub: records the dark signal and toggles the class on the host. */
function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

function state(): GenuiBlockState {
  const value = new GenuiBlockState();
  value.configure({ items: [] }, { sessionId: 's', blockId: 'b', specId: '1' }, new Set());
  return value;
}

function mount(node: GenuiNode, blockState = state()): ComponentFixture<GenuiSocialPostComponent> {
  const fixture = TestBed.createComponent(GenuiSocialPostComponent);
  fixture.componentRef.setInput('node', node);
  fixture.componentRef.setInput('state', blockState);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<GenuiSocialPostComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function counterTexts(fixture: ComponentFixture<GenuiSocialPostComponent>): string[] {
  return Array.from(root(fixture).querySelectorAll('.genui-social__counter-text')).map(
    (node) => node.textContent?.trim() ?? ''
  );
}

function counters(fixture: ComponentFixture<GenuiSocialPostComponent>): HTMLElement[] {
  return Array.from(root(fixture).querySelectorAll('.genui-social__counter')) as HTMLElement[];
}

/** Asserts one element carries every class token of a theme slot. */
function expectSlotRendered(
  fixture: ComponentFixture<GenuiSocialPostComponent>,
  slot: string,
  label: string
): void {
  const tokens = slot.split(' ').filter(Boolean);
  const match = Array.from(root(fixture).querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(match, `slot ${label} (${slot}) is not rendered`).not.toBeUndefined();
}

function stylesheet(): string {
  return readFileSync(join(process.cwd(), STYLESHEET_PATH), 'utf8');
}

const PALETTE_SOURCE = readFileSync(join(process.cwd(), PALETTE_PATH), 'utf8');

/** Resolves a `$dcf-color-*` scalar from the palette source into RGB channels. */
function paletteToken(name: string): number[] {
  const match = new RegExp(`\\$dcf-color-${name}:\\s*#([0-9a-f]{6});`, 'iu').exec(PALETTE_SOURCE)?.[1];
  expect(match, `palette token --dcf-color-${name}`).toBeDefined();
  const value = Number.parseInt(match!, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** WCAG 2.2 relative luminance (L-267: compute, never eyeball). */
function luminance([r, g, b]: readonly number[]): number {
  return [r, g, b]
    .map((value) => {
      const channel = (value ?? 0) / 255;
      return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    })
    .reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index]!, 0);
}

function contrast(a: readonly number[], b: readonly number[]): number {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter! + 0.05) / (darker! + 0.05);
}

const X_THREAD: GenuiNode = {
  type: 'x-post',
  author: { name: 'Alex Example', handle: '@alex', verified: true, avatar: 'https://cdn.example/avatar.png' },
  timestamp: 'Draft',
  posts: [
    { text: 'hello' },
    { text: 'https://example.com/a/very/long/path/that/is/shortened' },
    { text: 'A quoted post', quote: { name: 'Someone', handle: '@someone', text: 'The original.' } },
  ],
};

const X_REJECTED: GenuiNode = {
  type: 'x-post',
  author: { name: 'Alex Example' },
  posts: [{ text: 'a'.repeat(281) }, { text: 'b'.repeat(281) }],
};

const LINKEDIN_TEXT =
  'Most posts lose the reader before the fold. ' +
  'Here is what I changed in how I review drafts, and why the first three lines now get more attention than the rest of the post combined. '.repeat(
    2
  );

const LINKEDIN: GenuiNode = {
  type: 'linkedin-post',
  author: { name: 'Sam Sample', headline: 'Product designer' },
  device: 'desktop',
  text: LINKEDIN_TEXT,
  images: ['https://cdn.example/one.png'],
};

describe('GenuiSocialPostComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GenuiSocialPostComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  describe('x-post', () => {
    it('renders one card per post with weighted counters, verified badge and quote block', () => {
      const fixture = mount(X_THREAD);
      expect(root(fixture).querySelectorAll('.genui-social__x-post')).toHaveLength(3);
      expect(counterTexts(fixture)).toEqual(['5/280', '23/280', '13/280']);
      expect(root(fixture).querySelector('.genui-social__verified')).not.toBeNull();
      expect(root(fixture).querySelector('.genui-social__x-meta')?.textContent).toContain('@alex');
      expect(root(fixture).querySelector('.genui-social__x-quote')?.textContent).toContain('The original.');
      expect(root(fixture).querySelector('.genui-social__summary')).toBeNull();
    });

    it('clamps the model-supplied X post limit to [1, 25000]', () => {
      const withLimit = (limit: unknown): ComponentFixture<GenuiSocialPostComponent> =>
        mount({
          type: 'x-post',
          author: { name: 'Alex Example' },
          posts: [{ text: 'a' }],
          limit,
        } as unknown as GenuiNode);

      expect(withLimit(0).componentInstance.xLimit()).toBe(1);
      expect(withLimit(-50).componentInstance.xLimit()).toBe(1);
      expect(withLimit(Number.NaN).componentInstance.xLimit()).toBe(X_POST_LIMIT);
      expect(withLimit(Number.POSITIVE_INFINITY).componentInstance.xLimit()).toBe(X_POST_LIMIT);
      expect(withLimit(25_001).componentInstance.xLimit()).toBe(25_000);
      expect(withLimit(999_999).componentInstance.xLimit()).toBe(25_000);

      expect(counterTexts(withLimit(0))).toEqual(['1/1']);
      expect(counterTexts(withLimit(999_999))).toEqual(['1/25000']);
    });

    it('classifies near, over and invalid posts and shows the thread rejection summary', () => {
      const fixture = mount({
        type: 'x-post',
        author: { name: 'Alex Example' },
        posts: [{ text: 'a'.repeat(260) }, { text: 'a'.repeat(281) }, { text: 'a\uFFFEb' }],
      });
      const [near, over, invalid] = counters(fixture);

      expect(near?.getAttribute('data-level')).toBe('near');
      expect(near?.getAttribute('data-valid')).toBe('true');
      expect(near?.textContent).toContain('260/280');

      expect(over?.getAttribute('data-level')).toBe('over');
      expect(over?.getAttribute('data-valid')).toBe('false');
      expect(over?.getAttribute('title')).toContain('over the 280 limit');
      expect(over?.textContent).toContain('-1');

      expect(invalid?.getAttribute('data-level')).toBe('invalid');
      expect(invalid?.getAttribute('title')).toContain('X would reject this post');

      const summary = root(fixture).querySelector('.genui-social__summary');
      expect(summary).not.toBeNull();
      expect(summary?.textContent).toContain('X would reject 2');
    });

    it('drops unsafe image and avatar sources', () => {
      const fixture = mount({
        type: 'x-post',
        author: { name: 'Unsafe User', avatar: 'javascript:alert(1)' },
        posts: [
          {
            text: 'media',
            images: ['javascript:alert(1)', 'https://cdn.example/ok.png', 'https://cdn.example/bad\u0001.png'],
          },
        ],
      });
      const images = Array.from(root(fixture).querySelectorAll('.genui-social__x-media img')) as HTMLImageElement[];
      expect(images).toHaveLength(1);
      expect(images[0]?.getAttribute('src')).toBe('https://cdn.example/ok.png');
      expect(root(fixture).querySelector('img.genui-social__avatar')).toBeNull();
      expect(root(fixture).querySelector('span.genui-social__avatar')?.textContent?.trim()).toBe('UU');
    });
  });

  describe('linkedin-post', () => {
    it('folds a long post on desktop and mobile, and toggles see more / show less', () => {
      const fixture = mount({
        type: 'linkedin-post',
        author: { name: 'Sam Sample', headline: 'Product designer' },
        device: 'desktop',
        text: LINKEDIN_TEXT,
      });
      const wrap = root(fixture).querySelector('.genui-social__li-wrap');
      expect(wrap?.getAttribute('data-device')).toBe('desktop');
      expect(root(fixture).querySelector('.genui-social__see-more')?.textContent?.trim()).toBe('…see more');
      const desktopNote = root(fixture).querySelector('.genui-social__fold-note');
      expect(desktopNote?.getAttribute('data-truncated')).toBe('true');
      expect(desktopNote?.textContent).toContain('desktop');

      (root(fixture).querySelector('.genui-social__see-more') as HTMLButtonElement).click();
      fixture.detectChanges();
      expect(root(fixture).querySelector('.genui-social__see-more')?.textContent?.trim()).toBe('show less');
      expect(root(fixture).querySelector('.genui-social__li-text')?.textContent).toContain('before the fold');

      const mobileButton = Array.from(root(fixture).querySelectorAll('.genui-social__device-switch button')).find(
        (button) => button.textContent?.trim() === 'Mobile'
      ) as HTMLButtonElement;
      mobileButton.click();
      fixture.detectChanges();

      expect(root(fixture).querySelector('.genui-social__li-wrap')?.getAttribute('data-device')).toBe('mobile');
      expect(root(fixture).querySelector('.genui-social__see-more')?.textContent?.trim()).toBe('…see more');
      expect(root(fixture).querySelector('.genui-social__fold-note')?.textContent).toContain('mobile');
    });

    it("shows the over-limit note past LinkedIn's 3000 characters", () => {
      const fixture = mount({
        type: 'linkedin-post',
        author: { name: 'Sam Sample' },
        text: 'a'.repeat(3100),
      });
      const over = root(fixture).querySelector('.genui-social__fold-note[data-level="over"]');
      expect(over).not.toBeNull();
      expect(over?.textContent).toContain('3100 / 3000 characters');
    });

    it('declares the state inks on the fold-bar scope so the over-limit note resolves them', () => {
      const fixture = mount({
        type: 'linkedin-post',
        author: { name: 'Sam Sample' },
        text: 'a'.repeat(3100),
      });
      const over = root(fixture).querySelector('.genui-social__fold-note[data-level="over"]');
      expect(over).not.toBeNull();
      expect(over?.closest(`.${genuiSocialPostTheme.liWrap}`), 'over-limit note is outside the ink scope').not.toBeNull();

      const declarations = [...stylesheet().matchAll(/([^{}]+)\{([^}]*)\}/g)]
        .filter((match) => /--social-error-ink\s*:/.test(match[2] ?? ''))
        .map((match) => (match[1] ?? '').replace(/\s+/g, ' ').trim());
      const wrapScope = `.${genuiSocialPostTheme.liWrap}`;
      const darkWrapScope = `:host-context(.dcf-palette-dark) ${wrapScope}`;
      const parts = (selector: string): string[] => selector.split(',').map((part) => part.trim());

      expect(
        declarations.some((selector) => parts(selector).includes(wrapScope)),
        'no base rule declares --social-error-ink on the fold-bar scope'
      ).toBe(true);
      expect(
        declarations.some((selector) => parts(selector).includes(darkWrapScope)),
        'no dark rule declares --social-error-ink on the fold-bar scope'
      ).toBe(true);
    });

    it('drops unsafe image and avatar sources', () => {
      const fixture = mount({
        type: 'linkedin-post',
        author: { name: 'Unsafe User', avatar: 'data:image/png;base64,AAAA' },
        text: 'Short post.',
        images: ['vbscript:msgbox(1)', 'https://cdn.example/ok.png'],
      });
      const images = Array.from(root(fixture).querySelectorAll('.genui-social__li-media img')) as HTMLImageElement[];
      expect(images).toHaveLength(1);
      expect(images[0]?.getAttribute('src')).toBe('https://cdn.example/ok.png');
      expect(root(fixture).querySelector('img.genui-social__avatar')).toBeNull();
    });
  });

  it('keeps every avatar fill at 4.5:1 against the white initials, in both palettes', () => {
    const fixture = mount({ type: 'linkedin-post', author: { name: 'Avatar 0' }, text: 'hello' });
    const component = fixture.componentInstance;
    const fills = new Set<string>();
    for (let index = 0; index < 200 && fills.size < 6; index += 1) {
      const fill = component.avatarBackground({ name: `Avatar ${index}` });
      expect(fill, 'avatar fill carries a literal hex').not.toMatch(/#[0-9a-f]{3,8}\b/iu);
      const token = /var\(--dsw-static-[a-z0-9-]+, var\(--dcf-color-([a-z0-9-]+)\)\)/u.exec(fill)?.[1];
      expect(token, `avatar fill ${fill} is not a palette token expression`).toBeDefined();
      fills.add(token!);
    }

    expect(fills.size, 'did not exercise the avatar palette').toBeGreaterThanOrEqual(6);
    for (const token of fills) {
      expect(
        contrast(paletteToken(token), [255, 255, 255]),
        `avatar token --dcf-color-${token} against white initials`
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('renders every theme slot through the DOM', () => {
    const xThread = mount(X_THREAD);
    for (const slot of [
      'root',
      'rootX',
      'xPost',
      'xGutter',
      'avatar',
      'threadLine',
      'xBody',
      'xHeader',
      'xName',
      'verified',
      'xMeta',
      'xText',
      'xQuote',
      'xQuoteText',
      'counter',
      'counterTrack',
      'counterFill',
      'counterText',
      'entity',
    ] as const) {
      expectSlotRendered(xThread, genuiSocialPostTheme[slot], slot);
    }

    const xMedia = mount({ type: 'x-post', author: { name: 'Alex Example' }, posts: [{ text: 'media', images: ['https://cdn.example/ok.png'] }] });
    expectSlotRendered(xMedia, genuiSocialPostTheme.media, 'media');
    expectSlotRendered(xMedia, genuiSocialPostTheme.xMedia, 'xMedia');

    const rejecting = mount(X_REJECTED);
    expectSlotRendered(rejecting, genuiSocialPostTheme.xFooter, 'xFooter');
    expectSlotRendered(rejecting, genuiSocialPostTheme.summary, 'summary');

    const linkedIn = mount(LINKEDIN);
    for (const slot of [
      'rootLinkedIn',
      'liWrap',
      'liHeader',
      'liAuthor',
      'liName',
      'liHeadline',
      'liMeta',
      'globe',
      'liText',
      'liInline',
      'seeMore',
      'liMedia',
      'liActions',
      'foldBar',
      'foldNote',
      'deviceSwitch',
    ] as const) {
      expectSlotRendered(linkedIn, genuiSocialPostTheme[slot], slot);
    }
  });

  it('exposes the IDecafComponent surface and follows the media service dark palette', () => {
    const fixture = mount(X_THREAD);
    const component = fixture.componentInstance;
    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name]), name).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-genui-social-post-/);

    const article = root(fixture).querySelector(`article.${genuiSocialPostTheme.root}`) as HTMLElement;
    expect(article.classList.contains(genuiSocialPostTheme.rootX)).toBe(true);
    expect(article.classList.contains('caller-class')).toBe(false);
    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    expect(article.classList.contains('caller-class')).toBe(true);

    const host = root(fixture);
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('keeps the stylesheet palette-only and compiled with the dark mixin', () => {
    const css = stylesheet();
    expect(css.trimStart().startsWith('@use "../genui-palette";')).toBe(true);
    expect(css).toContain('@include genui-palette.dark-palette;');

    const offPalette = [...css.matchAll(/#[0-9a-fA-F]{3,8}\b/g)]
      .map((match) => match[0].toLowerCase())
      .filter((value) => !['#fff', '#ffffff', '#000', '#000000'].includes(value));
    expect(offPalette, 'off-palette hex values').toEqual([]);

    const functional = [...css.matchAll(/(?:rgba?|hsla?)\(([^)]*)\)/g)]
      .map((match) => match[0])
      .filter((value) => {
        const numbers = (value.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
        return !(numbers.length === 3 && numbers.every((number) => number === 0 || number === 255));
      });
    expect(functional, 'literal functional colours').toEqual([]);
  });

  it('dispatches all four additive kinds without the fallback text', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [GenuiBlockComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), mediaProvider()],
    });
    const fixture = TestBed.createComponent(GenuiBlockComponent);
    fixture.componentRef.setInput('spec', {
      items: [
        {
          type: 'schedule',
          axis: { start: '08:00', end: '12:00' },
          rows: [{ label: 'A', start: '09:00', end: '10:00' }],
        },
        {
          type: 'gantt',
          axis: { start: '2026-11-01', end: '2026-11-03' },
          rows: [{ label: 'B', start: '2026-11-01', end: '2026-11-02' }],
        },
        X_THREAD,
        { type: 'linkedin-post', author: { name: 'Sam Sample' }, text: 'Short post.' },
      ],
    });
    fixture.componentRef.setInput('context', { sessionId: 's', blockId: 'b', specId: '1' });
    fixture.componentRef.setInput('persist', false);
    fixture.detectChanges();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[data-genui-schedule]')).not.toBeNull();
    expect(element.querySelector('[data-genui-gantt]')).not.toBeNull();
    expect(element.querySelector('[data-genui-x-post]')).not.toBeNull();
    expect(element.querySelector('[data-genui-linkedin-post]')).not.toBeNull();
    expect(element.textContent).not.toContain('Unsupported component');
  });
});
