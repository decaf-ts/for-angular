import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { banner } from '../../banner';
import type { BannerOptions } from '../../banner';
import { DcfAsciiBannerComponent } from './ascii-banner.component';
import { asciiBannerTheme } from './theme';

interface FakeContext {
  fillStyle: string;
  font: string;
  textAlign: string;
  textBaseline: string;
  fillRect: (...args: unknown[]) => void;
  clearRect: (...args: unknown[]) => void;
  drawImage: (...args: unknown[]) => void;
  fillText: (...args: unknown[]) => void;
  save: () => void;
  restore: () => void;
  beginPath: () => void;
  rect: (...args: unknown[]) => void;
  clip: () => void;
}

interface FakeObserver {
  callback?: (entries: { isIntersecting: boolean }[]) => void;
  active: boolean;
  observe(): void;
  disconnect(): void;
}

class MountTracker {
  readonly observers: FakeObserver[] = [];
  readonly resizers: { active: boolean; disconnect(): void }[] = [];
  readonly rafs = new Map<number, FrameRequestCallback>();
  readonly visibilityListeners = new Set<unknown>();
  readonly matchMediaListeners = new Set<unknown>();
  readonly drawCalls: unknown[][] = [];
  nextRaf = 1;

  get activeObservers(): number {
    return this.observers.filter((o) => o.active).length;
  }

  get activeResizers(): number {
    return this.resizers.filter((o) => o.active).length;
  }

  get activeVisibility(): number {
    return this.visibilityListeners.size;
  }

  get activeMatchMedia(): number {
    return this.matchMediaListeners.size;
  }

  get pendingRafs(): number {
    return this.rafs.size;
  }

  triggerVisible(isIntersecting = true): void {
    for (const observer of [...this.observers]) {
      if (observer.active) observer.callback?.([{ isIntersecting }]);
    }
  }
}

function makeContext(tracker: MountTracker): FakeContext {
  return {
    fillStyle: '',
    font: '',
    textAlign: '',
    textBaseline: '',
    fillRect: () => {},
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      tracker.drawCalls.push(args);
    },
    fillText: () => {},
    save: () => {},
    restore: () => {},
    beginPath: () => {},
    rect: () => {},
    clip: () => {},
  };
}

interface StubCleanup {
  restore(): void;
}

function installMountStubs(tracker: MountTracker): StubCleanup {
  const g = globalThis as Record<string, unknown>;
  const names = [
    'ResizeObserver',
    'IntersectionObserver',
    'devicePixelRatio',
    'getComputedStyle',
    'matchMedia',
    'requestAnimationFrame',
    'cancelAnimationFrame',
  ];
  const saved = names.map((name) => [name, Object.getOwnPropertyDescriptor(g, name)] as const);
  const define = (name: string, value: unknown) =>
    Object.defineProperty(g, name, { value, configurable: true, writable: true, enumerable: true });

  define(
    'ResizeObserver',
    class {
      active = true;
      constructor() {
        tracker.resizers.push(this);
      }
      observe() {}
      disconnect() {
        this.active = false;
      }
    }
  );
  define(
    'IntersectionObserver',
    class implements FakeObserver {
      active = true;
      callback?: (entries: { isIntersecting: boolean }[]) => void;
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        this.callback = callback;
        tracker.observers.push(this);
      }
      observe() {}
      disconnect() {
        this.active = false;
      }
    }
  );
  define('devicePixelRatio', 1);
  define('getComputedStyle', () => ({ color: 'rgb(31, 35, 40)' }));
  define('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener: (event: string, listener: unknown) => {
      if (event === 'change') tracker.matchMediaListeners.add(listener);
    },
    removeEventListener: (event: string, listener: unknown) => {
      if (event === 'change') tracker.matchMediaListeners.delete(listener);
    },
    dispatchEvent: () => false,
  }));
  define('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = tracker.nextRaf++;
    tracker.rafs.set(id, callback);
    return id;
  });
  define('cancelAnimationFrame', (id: number) => {
    tracker.rafs.delete(id);
  });

  const addListener = vi.spyOn(document, 'addEventListener').mockImplementation((event, listener) => {
    if (event === 'visibilitychange') tracker.visibilityListeners.add(listener);
  });
  const removeListener = vi.spyOn(document, 'removeEventListener').mockImplementation((event, listener) => {
    if (event === 'visibilitychange') tracker.visibilityListeners.delete(listener);
  });
  const getContext = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockImplementation(function () {
      return makeContext(tracker) as unknown as CanvasRenderingContext2D;
    });

  return {
    restore() {
      addListener.mockRestore();
      removeListener.mockRestore();
      getContext.mockRestore();
      for (const [name, descriptor] of saved) {
        if (descriptor) Object.defineProperty(g, name, descriptor);
        else delete g[name];
      }
    },
  };
}

const expectedBannerText = (text: string, options: BannerOptions = {}, paper = true): string => {
  const piece = banner(text, options);
  return piece.default({ ...(piece.meta.options ?? {}) })(0, { paper });
};

async function flush(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('DcfAsciiBannerComponent', () => {
  let tracker: MountTracker;
  let cleanup: StubCleanup;
  let fixture: ComponentFixture<DcfAsciiBannerComponent> | undefined;
  const fixtures: ComponentFixture<DcfAsciiBannerComponent>[] = [];

  beforeEach(async () => {
    tracker = new MountTracker();
    cleanup = installMountStubs(tracker);
    await TestBed.configureTestingModule({ imports: [DcfAsciiBannerComponent] }).compileComponents();
  });

  afterEach(() => {
    for (const f of fixtures.splice(0)) {
      try {
        f.destroy();
      } catch {
        // already destroyed by the test
      }
    }
    fixture = undefined;
    cleanup.restore();
    vi.restoreAllMocks();
    document.documentElement.classList.remove(AngularEngineKeys.DARK_PALETTE_CLASS);
  });

  async function create(inputs: Record<string, unknown> = {}): Promise<ComponentFixture<DcfAsciiBannerComponent>> {
    fixture = TestBed.createComponent(DcfAsciiBannerComponent);
    fixtures.push(fixture);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await flush(fixture);
    return fixture;
  }

  function surface(f: ComponentFixture<DcfAsciiBannerComponent>): HTMLElement | null {
    return f.nativeElement.querySelector('pre, canvas');
  }

  it('renders valid text and options in a <pre>, and coloured banners on a <canvas>', async () => {
    const f = await create({ text: 'hi' });
    const pre = surface(f);
    expect(pre?.tagName).toBe('PRE');
    expect(pre?.textContent).toBe(expectedBannerText('hi'));

    const styled = await create({
      text: 'hi',
      effect: 'still',
      shadow: 'none',
      color: '#f97316',
    });
    const canvas = surface(styled);
    expect(canvas?.tagName).toBe('CANVAS');
    expect(canvas?.getAttribute('role')).toBe('img');
    expect(tracker.drawCalls.length).toBeGreaterThan(0);
  });

  it('forces a coloured banner into a <pre> when mono is set', async () => {
    const f = await create({ text: 'hi', color: '#f97316', mono: true });
    expect(f.nativeElement.querySelector('canvas')).toBeNull();
    const pre = surface(f);
    expect(pre?.tagName).toBe('PRE');
    expect(pre?.textContent).toBe(expectedBannerText('hi', { color: '#f97316' }));
  });

  it('warns through console.warn and renders nothing for invalid options', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const f = await create({ text: 'hi', options: { font: 'missing-font' as never } });
    expect(f.nativeElement.querySelector('pre, canvas, div')).toBeNull();
    expect(warn).toHaveBeenCalled();
    expect(warn.mock.calls[0][0]).toBe('<ngx-decaf-ascii-banner> could not draw:');
    expect(warn.mock.calls[0][1]).toBeInstanceOf(Error);
  });

  it('sets role=img and an accessible name from label, name option or the banner text', async () => {
    const defaults = await create({ text: 'hi' });
    expect(surface(defaults)?.getAttribute('role')).toBe('img');
    expect(surface(defaults)?.getAttribute('aria-label')).toBe('hi');

    const labelled = await create({ text: 'hi', label: 'Greeting banner' });
    expect(surface(labelled)?.getAttribute('aria-label')).toBe('Greeting banner');

    const named = await create({ text: 'hi', name: 'hero-title' });
    expect(surface(named)?.getAttribute('aria-label')).toBe('hero-title');
  });

  it('rebuilds when inputs change, cleaning up the previous mount, and renders nothing for invalid options', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const f = await create({ text: 'hi' });
    expect(surface(f)?.textContent).toBe(expectedBannerText('hi'));
    expect(tracker.observers).toHaveLength(1);
    expect(tracker.activeObservers).toBe(1);
    expect(tracker.activeVisibility).toBe(1);

    f.componentRef.setInput('text', 'yo');
    await flush(f);
    expect(surface(f)?.textContent).toBe(expectedBannerText('yo'));
    expect(tracker.observers).toHaveLength(2);
    expect(tracker.observers[0].active).toBe(false);
    expect(tracker.activeObservers).toBe(1);
    expect(tracker.activeVisibility).toBe(1);

    f.componentRef.setInput('options', { shadow: 'none', effect: 'still' });
    await flush(f);
    expect(surface(f)?.textContent).toBe(expectedBannerText('yo', { shadow: 'none', effect: 'still' }));
    expect(tracker.observers).toHaveLength(2);
    expect(tracker.observers[1].active).toBe(false);
    expect(tracker.activeObservers).toBe(0);
    expect(tracker.activeVisibility).toBe(0);

    f.componentRef.setInput('options', { font: 'nope' as never });
    await flush(f);
    expect(f.nativeElement.querySelector('pre, canvas, div')).toBeNull();
    expect(tracker.activeObservers).toBe(0);
    expect(tracker.activeVisibility).toBe(0);
    expect(warn).toHaveBeenCalled();
  });

  it('applies the default and overridden banner theme classes and class names', async () => {
    const plain = await create({ text: 'hi' });
    const root = plain.nativeElement.querySelector('div') as HTMLElement;
    expect(root.classList.contains(asciiBannerTheme.root)).toBe(true);

    const themed = await create({
      text: 'hi',
      theme: { root: 'banner-custom' },
      className: 'extra-banner',
    });
    const custom = themed.nativeElement.querySelector('div') as HTMLElement;
    expect(custom.classList.contains('banner-custom')).toBe(true);
    expect(custom.classList.contains('extra-banner')).toBe(true);
  });

  it('toggles the dark palette class on the host with NgxMediaService unless disabled', async () => {
    const f = await create({ text: 'hi' });
    const media = TestBed.inject(NgxMediaService);
    await media.setColorScheme('dark');
    f.detectChanges();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    await media.setColorScheme('light');
    f.detectChanges();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
    f.destroy();
    fixture = undefined;

    const disabled = await create({ text: 'hi', enableDarkMode: false });
    await media.setColorScheme('dark');
    disabled.detectChanges();
    expect(disabled.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
