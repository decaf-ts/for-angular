import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GenuiBlockState } from '../../render-context';
import { X_POST_LIMIT } from '../../social-text';
import type { GenuiNode } from '../../types';
import { GenuiBlockComponent } from '../genui-block/genui-block.component';
import { GenuiSocialPostComponent } from './genui-social-post.component';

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

/** Resolves the fill of an initial-only avatar, `var(--host-token, #fallback)` included. */
function avatarFill(element: HTMLElement): number[] | null {
  const value = `${element.style.backgroundColor} ${element.getAttribute('style') ?? ''}`;
  const rgb = value.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/u);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  const hex = value.match(/#([0-9a-f]{6})\b/iu)?.[1];
  if (!hex) return null;
  const number = Number.parseInt(hex, 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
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

const LINKEDIN_TEXT =
  'Most posts lose the reader before the fold. ' +
  'Here is what I changed in how I review drafts, and why the first three lines now get more attention than the rest of the post combined. '.repeat(
    2
  );

describe('GenuiSocialPostComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GenuiSocialPostComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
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
    const fills = new Map<string, readonly number[]>();
    for (let index = 0; index < 200 && fills.size < 8; index += 1) {
      const fixture = mount({ type: 'linkedin-post', author: { name: `Avatar ${index}` }, text: 'hello' });
      const avatar = root(fixture).querySelector('span.genui-social__avatar') as HTMLElement | null;
      const fill = avatar ? avatarFill(avatar) : null;
      if (fill) fills.set(fill.join(','), fill);
      fixture.destroy();
    }

    expect(fills.size, 'did not exercise the avatar palette').toBeGreaterThanOrEqual(6);
    for (const [key, fill] of fills) {
      expect(contrast(fill, [255, 255, 255]), `avatar fill rgb(${key}) against white initials`).toBeGreaterThanOrEqual(
        4.5
      );
    }
  });

  it('dispatches all four additive kinds without the fallback text', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [GenuiBlockComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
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
