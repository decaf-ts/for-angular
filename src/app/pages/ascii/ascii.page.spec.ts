/**
 * @module app/pages/ascii/ascii.page.spec
 * @description Contract spec for the ascii demo page.
 * @summary Proves the page renders the translated sections, exercises named/direct pieces,
 * canvas and mono surfaces, width handling through `cellWidth`, playback toggling, theme and
 * banner inputs, the raw `mount()` host and the public library summary.
 */
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AsciiPage } from './ascii.page';

interface FakeObserver {
  observe(): void;
  disconnect(): void;
  unobserve(): void;
}

class FakeIntersectionObserver implements FakeObserver {
  observe(): void {}
  disconnect(): void {}
  unobserve(): void {}
}

class FakeResizeObserver implements FakeObserver {
  observe(): void {}
  disconnect(): void {}
  unobserve(): void {}
}

function fakeContext(): Record<string, unknown> {
  return {
    fillStyle: '',
    font: '',
    textAlign: '',
    textBaseline: '',
    fillRect: () => undefined,
    clearRect: () => undefined,
    drawImage: () => undefined,
    fillText: () => undefined,
    save: () => undefined,
    restore: () => undefined,
    beginPath: () => undefined,
    rect: () => undefined,
    clip: () => undefined,
  };
}

const LABELS = {
  menu: { features: { ascii: 'ASCII art' } },
  asciiPage: {
    title: 'ASCII art',
    intro: 'Animated ASCII art and block-letter banners from the ascii secondary entry.',
    sections: {
      pieces_title: 'Pieces',
      pieces_note: 'Static, animated, option-driven and directly supplied pieces.',
      canvas_title: 'Canvas and mono',
      canvas_note: 'Coloured pieces draw on a canvas; mono forces the same piece into a text pre.',
      width_title: 'Width handling',
      width_note: 'Full-width characters take two cells; cellWidth reports the width of each character.',
      playback_title: 'Animation playback',
      playback_note: 'Frame rate, options and the motion override control playback.',
      themes_title: 'Themes',
      themes_note: 'Partial theme inputs merge over the default component theme.',
      banner_title: 'ASCII banner',
      banner_note: 'Block-letter banners with fonts, shadows, effects and colours.',
      mounting_title: 'Direct mounting',
      mounting_note: 'The raw mount() function drives any element with a loaded piece.',
      library_title: 'Library summary',
      library_note: 'Counts and metadata read from the public ascii exports.',
    },
    labels: {
      static_piece: 'Static piece by name',
      animated_piece: 'Animated piece by name with fps override',
      options_piece: 'Piece with options',
      direct_piece: 'Direct piece object',
      canvas_piece: 'Coloured piece on canvas',
      mono_piece: 'Coloured piece forced to text',
      width_piece: 'Mixed narrow and full-width characters',
      custom_ascii_theme: 'Custom ascii theme',
      custom_banner_theme: 'Custom banner theme',
      banner_default: 'Default banner',
      banner_typed: 'Typed banner with individual options',
      banner_options: 'Banner with options object',
      banner_colored: 'Coloured banner on canvas',
    },
    width: { char: 'Character', cells: 'Cells' },
    playback: {
      pause: 'Pause animation',
      play: 'Play animation',
      motion_note: 'Playback forced on regardless of reduced-motion preference.',
    },
    mount: { mounted: 'Mounted piece: {{name}}', aria: 'Box frames mounted directly with mount()' },
    library: {
      version: 'Upstream version',
      pieces: 'Pieces',
      canvas_pieces: 'Canvas pieces',
      fonts: 'Banner fonts',
      shadows: 'Banner shadows',
      known_piece: "isPiece('donut')",
      banner_name: "banner('ASCII') name",
      translatable_note: 'All page text is translated through the app catalogs.',
      editable_note: 'ASCII art is generated from the parity-pinned upstream port.',
    },
  },
};

describe('AsciiPage', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<AsciiPage>>;
  let restoreGlobals: (() => void) | undefined;
  let originalGetContext: typeof HTMLCanvasElement.prototype.getContext | undefined;

  beforeEach(async () => {
    const g = globalThis as Record<string, unknown>;
    const saved = ['IntersectionObserver', 'ResizeObserver'].map(
      (name) => [name, Object.getOwnPropertyDescriptor(g, name)] as const
    );
    g['IntersectionObserver'] = FakeIntersectionObserver;
    g['ResizeObserver'] = FakeResizeObserver;
    originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = (() => fakeContext()) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    restoreGlobals = () => {
      for (const [name, descriptor] of saved) {
        if (descriptor) Object.defineProperty(g, name, descriptor);
        else delete g[name];
      }
      if (originalGetContext) HTMLCanvasElement.prototype.getContext = originalGetContext;
    };

    TestBed.configureTestingModule({
      imports: [AsciiPage, TranslateModule.forRoot()],
      providers: [provideRouter([]), provideNoopAnimations()],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', LABELS);
    translate.use('en');

    fixture = TestBed.createComponent(AsciiPage);
    fixture.autoDetectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    fixture?.destroy();
    restoreGlobals?.();
    restoreGlobals = undefined;
  });

  function element<T extends HTMLElement = HTMLElement>(testId: string): T {
    const found = (fixture.nativeElement as HTMLElement).querySelector(`[data-testid="${testId}"]`);
    expect(found, testId).toBeTruthy();
    return found as T;
  }

  it('renders every translated section title and the page intro', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();
      const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(text).toContain('ASCII art');
      expect(text).toContain('Pieces');
      expect(text).toContain('Canvas and mono');
      expect(text).toContain('Width handling');
      expect(text).toContain('Animation playback');
      expect(text).toContain('Themes');
      expect(text).toContain('ASCII banner');
      expect(text).toContain('Direct mounting');
      expect(text).toContain('Library summary');
    });
  });

  it('loads named pieces lazily and renders direct piece objects', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();
      const staticPre = element('ascii-static-piece').querySelector('pre');
      expect(staticPre?.textContent ?? '').toContain('single');
    });
    expect(element('ascii-animated-piece').querySelector('pre')).toBeTruthy();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect((element('ascii-options-piece').querySelector('pre')?.textContent ?? '').trim().length).toBeGreaterThan(20);
    });
    const direct = element('ascii-direct-piece').querySelector('pre');
    expect(direct?.textContent ?? '').toContain('新新');
    expect(direct?.getAttribute('role')).toBe('img');
    expect(direct?.getAttribute('aria-label')).toBe('Width sample');
  });

  it('renders coloured pieces on canvas and mono pieces in a pre', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();
      const canvas = element('ascii-canvas-piece').querySelector('canvas');
      expect(canvas).toBeTruthy();
      expect(canvas?.getAttribute('role')).toBe('img');
      expect(canvas?.getAttribute('aria-label')).toBe('Rust logo');
    });
    const mono = element('ascii-mono-piece').querySelector('pre');
    expect(mono).toBeTruthy();
    expect(mono?.getAttribute('aria-label')).toBe('Rust logo mono');
  });

  it('renders the width table from cellWidth and the mixed-width frame', () => {
    const chars = [...element('ascii-width-table').querySelectorAll('[data-testid="ascii-width-char"]')].map(
      (el) => el.textContent?.trim()
    );
    const cells = [...element('ascii-width-table').querySelectorAll('[data-testid="ascii-width-cells"]')].map(
      (el) => el.textContent?.trim()
    );
    expect(chars).toEqual(['a', 'A', '新', 'ア', '한']);
    expect(cells).toEqual(['1', '1', '2', '2', '2']);
    expect(element('ascii-width-preview').textContent ?? '').toContain('新新 A');
  });

  it('toggles animation playback and updates the accessible button state', () => {
    const button = element<HTMLButtonElement>('ascii-playback-toggle');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent ?? '').toContain('Pause animation');
    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent ?? '').toContain('Play animation');
  });

  it('applies custom theme classes to the ascii and banner components', () => {
    const themedPiece = element('ascii-themed-piece').querySelector('pre');
    expect(themedPiece?.className ?? '').toContain('rounded-lg');
    expect(themedPiece?.className ?? '').toContain('text-primary-500');
    const themedBanner = element('ascii-themed-banner').querySelector('div');
    expect(themedBanner?.className ?? '').toContain('rounded-lg');
    expect(themedBanner?.className ?? '').toContain('text-primary-500');
  });

  it('renders every banner variant, including a coloured canvas banner and its mono fallback', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect((element('ascii-banner-default').querySelector('pre')?.textContent ?? '').trim().length).toBeGreaterThan(20);
    });
    expect(element('ascii-banner-typed').querySelector('pre, canvas')).toBeTruthy();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element('ascii-banner-options').querySelector('canvas')).toBeTruthy();
    });
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element('ascii-banner-colored').querySelector('canvas')).toBeTruthy();
    });
    expect(element('ascii-banner-mono').querySelector('pre')).toBeTruthy();
  });

  it('mounts a piece directly into the raw host element and reports it', async () => {
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element('ascii-mount-host').textContent ?? '').toContain('single');
      expect(element('ascii-mounted-name').textContent ?? '').toContain('box frames');
    });
  });

  it('renders the public library summary', () => {
    expect(element('ascii-library-version').textContent?.trim()).toBe('0.4.0');
    expect(element('ascii-library-pieces').textContent?.trim()).toBe('246');
    expect(element('ascii-library-canvas-pieces').textContent?.trim()).toBe('113');
    expect(Number(element('ascii-library-fonts').textContent?.trim())).toBeGreaterThan(0);
    expect(Number(element('ascii-library-shadows').textContent?.trim())).toBeGreaterThan(0);
    expect(element('ascii-library-known-piece').textContent?.trim()).toBe('true');
    expect(element('ascii-library-banner-name').textContent?.trim()).toBe('ASCII');
  });
});
