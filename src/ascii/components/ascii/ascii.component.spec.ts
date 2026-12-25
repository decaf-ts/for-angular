import { PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import * as donutModule from '../../pieces/donut';
import { load } from '../../library';
import type { Piece } from '../../types';
import { DcfAsciiComponent } from './ascii.component';
import { asciiTheme } from './theme';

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
  trigger(isIntersecting: boolean): void;
}

class MountTracker {
  readonly observers: FakeObserver[] = [];
  readonly resizers: { active: boolean; observe(): void; disconnect(): void }[] = [];
  readonly rafs = new Map<number, FrameRequestCallback>();
  readonly visibilityListeners = new Set<unknown>();
  readonly matchMediaListeners = new Set<unknown>();
  readonly contexts: FakeContext[] = [];
  readonly drawCalls: unknown[][] = [];
  readonly fillTextCalls: unknown[][] = [];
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

  tick(ms = 100): void {
    const next = [...this.rafs.entries()][0];
    if (!next) throw new Error('no animation frame was queued');
    const [id, callback] = next;
    this.rafs.delete(id);
    callback(performance.now() + ms);
  }
}

function makeContext(tracker: MountTracker): FakeContext {
  const context: FakeContext = {
    fillStyle: '',
    font: '',
    textAlign: '',
    textBaseline: '',
    fillRect: () => {},
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      tracker.drawCalls.push(args);
    },
    fillText: (...args: unknown[]) => {
      tracker.fillTextCalls.push(args);
    },
    save: () => {},
    restore: () => {},
    beginPath: () => {},
    rect: () => {},
    clip: () => {},
  };
  tracker.contexts.push(context);
  return context;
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
      trigger(isIntersecting: boolean) {
        this.callback?.([{ isIntersecting }]);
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
    .mockImplementation(function (this: HTMLCanvasElement) {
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

const textPiece = (label = 'A'): Piece => ({
  meta: { name: 'probe', category: 'ui', note: 'probe', cols: 6, rows: 2, fps: 24, options: { label } },
  default: (options?: Record<string, unknown>) => () => {
    const shown = String(options?.['label'] ?? label);
    return `${shown.repeat(6)}\n${shown.repeat(6)}`;
  },
});

const palettePiece = (): Piece => ({
  meta: {
    name: 'colour probe',
    category: 'companies',
    note: 'probe',
    cols: 4,
    rows: 2,
    fps: 0,
    palette: ['#000000', '#ffffff'],
    ground: '#000000',
    cell: 1,
  },
  default: () => (_t, env) => {
    env?.color?.set([0, 1, 0, 1, 0, 1, 0, 1]);
    return 'ab  \ncd  ';
  },
});

const expectedFrameText = (piece: Piece, t = 0, paper = true): string => {
  const meta = piece.meta;
  return piece.default({ ...(meta.options ?? {}) })(t, { paper });
};

async function flush(fixture: ComponentFixture<unknown>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

describe('DcfAsciiComponent', () => {
  let tracker: MountTracker;
  let cleanup: StubCleanup;
  let fixture: ComponentFixture<DcfAsciiComponent> | undefined;
  const fixtures: ComponentFixture<DcfAsciiComponent>[] = [];

  beforeEach(async () => {
    tracker = new MountTracker();
    cleanup = installMountStubs(tracker);
    await TestBed.configureTestingModule({ imports: [DcfAsciiComponent] }).compileComponents();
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
    vi.unstubAllGlobals();
    document.documentElement.classList.remove(AngularEngineKeys.DARK_PALETTE_CLASS);
  });

  async function create(inputs: Record<string, unknown> = {}): Promise<ComponentFixture<DcfAsciiComponent>> {
    fixture = TestBed.createComponent(DcfAsciiComponent);
    fixtures.push(fixture);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await flush(fixture);
    return fixture;
  }

  function surface(f: ComponentFixture<DcfAsciiComponent>): HTMLElement {
    return f.nativeElement.querySelector('pre, canvas') as HTMLElement;
  }

  it('chooses <canvas> for palette pieces and <pre> for text pieces, and mono forces <pre>', async () => {
    const f = await create({ piece: palettePiece() });
    expect(f.nativeElement.querySelector('canvas')).not.toBeNull();
    expect(f.nativeElement.querySelector('pre')).toBeNull();
    expect(surface(f).getAttribute('role')).toBe('img');

    const mono = await create({ piece: palettePiece(), mono: true });
    expect(mono.nativeElement.querySelector('canvas')).toBeNull();
    expect(mono.nativeElement.querySelector('pre')?.textContent).toBe(expectedFrameText(palettePiece(), 0));
  });

  it('classifies a piece name before its chunk loads and loads the named piece', async () => {
    const canvasName = await create({ piece: 'autumn' });
    expect(canvasName.nativeElement.querySelector('canvas')).not.toBeNull();
    expect(canvasName.nativeElement.querySelector('pre')).toBeNull();
    await vi.waitFor(() => {
      canvasName.detectChanges();
      expect(tracker.drawCalls.length).toBeGreaterThan(0);
    });

    const textName = await create({ piece: 'donut' });
    expect(textName.nativeElement.querySelector('pre')).not.toBeNull();
    const expected = expectedFrameText(donutModule as unknown as Piece, 0);
    await vi.waitFor(() => {
      textName.detectChanges();
      expect(surface(textName).textContent).toBe(expected);
    });
    expect(tracker.activeObservers).toBeGreaterThan(0);
  });

  it('matches the deterministic text frame content of the upstream piece', async () => {
    const piece = donutModule as unknown as Piece;
    const f = await create({ piece });
    const pre = surface(f);
    expect(pre.tagName).toBe('PRE');
    expect(pre.textContent).toBe(expectedFrameText(piece, 0));
    expect(pre.textContent?.split('\n')).toHaveLength(piece.meta.rows);
    expect(pre.textContent?.split('\n').every((line) => line.length === piece.meta.cols)).toBe(true);
  });

  it('restarts cleanly on options and fps changes and stops animation, listeners and observers on destroy', async () => {
    const f = await create({ piece: textPiece('A') });
    expect(surface(f).textContent).toBe('AAAAAA\nAAAAAA');
    expect(tracker.activeObservers).toBe(1);
    expect(tracker.activeVisibility).toBe(1);
    expect(tracker.activeMatchMedia).toBe(1);

    const rafIds = () => new Set(tracker.rafs.keys());
    const beforeFirst = rafIds();
    tracker.triggerVisible(true);
    const firstRaf = [...tracker.rafs.keys()].find((id) => !beforeFirst.has(id));
    expect(firstRaf).toBeDefined();

    f.componentRef.setInput('options', { label: 'B' });
    await flush(f);
    expect(surface(f).textContent).toBe('BBBBBB\nBBBBBB');
    expect(tracker.observers).toHaveLength(2);
    expect(tracker.observers[0].active).toBe(false);
    expect(tracker.activeObservers).toBe(1);
    expect(tracker.activeVisibility).toBe(1);
    expect(tracker.rafs.has(firstRaf!)).toBe(false);

    const beforeSecond = rafIds();
    tracker.triggerVisible(true);
    const secondRaf = [...tracker.rafs.keys()].find((id) => !beforeSecond.has(id));
    expect(secondRaf).toBeDefined();
    const beforeTick = rafIds();
    tracker.tick(100);
    const nextRaf = [...tracker.rafs.keys()].find((id) => !beforeTick.has(id));
    expect(nextRaf).toBeDefined();

    f.componentRef.setInput('fps', 12);
    await flush(f);
    expect(tracker.observers).toHaveLength(3);
    expect(tracker.observers[1].active).toBe(false);
    expect(tracker.activeObservers).toBe(1);
    expect(tracker.activeVisibility).toBe(1);
    expect(tracker.rafs.has(nextRaf!)).toBe(false);

    const beforeThird = rafIds();
    tracker.triggerVisible(true);
    const thirdRaf = [...tracker.rafs.keys()].find((id) => !beforeThird.has(id));
    expect(thirdRaf).toBeDefined();
    f.destroy();
    fixture = undefined;
    expect(tracker.activeObservers).toBe(0);
    expect(tracker.activeVisibility).toBe(0);
    expect(tracker.activeMatchMedia).toBe(0);
    expect(tracker.rafs.has(thirdRaf!)).toBe(false);
  });

  it('releases canvas ResizeObserver and observers on destroy', async () => {
    const f = await create({ piece: palettePiece() });
    expect(tracker.activeResizers).toBe(1);
    expect(tracker.activeObservers).toBe(0);
    f.destroy();
    fixture = undefined;
    expect(tracker.activeResizers).toBe(0);
    expect(tracker.activeObservers).toBe(0);
    expect(tracker.activeVisibility).toBe(0);
  });

  it('ignores a piece-name load that resolves after destroy', async () => {
    let resolveLoad!: (value: unknown) => void;
    const pending = new Promise((resolve) => {
      resolveLoad = resolve;
    });
    const loader = vi.spyOn(load, 'donut').mockImplementation(() => pending as ReturnType<(typeof load)['donut']>);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const f = await create({ piece: 'donut' });
    expect(surface(f).textContent).toBe('');
    f.destroy();
    fixture = undefined;
    resolveLoad(donutModule);
    await Promise.resolve();
    await Promise.resolve();
    expect(tracker.observers).toHaveLength(0);
    expect(tracker.activeVisibility).toBe(0);
    expect(warn).not.toHaveBeenCalled();
    loader.mockRestore();
  });

  it('exposes role=img and an accessible name from label or the piece name', async () => {
    const explicit = await create({ piece: textPiece(), label: 'Probe art' });
    expect(surface(explicit).getAttribute('role')).toBe('img');
    expect(surface(explicit).getAttribute('aria-label')).toBe('Probe art');

    const namedPiece = await create({ piece: donutModule });
    expect(surface(namedPiece).getAttribute('aria-label')).toBe('donut');

    const namedLoad = await create({ piece: 'analog-clock' });
    expect(namedLoad.nativeElement.querySelector('pre')?.getAttribute('aria-label')).toBe('analog-clock');
    await vi.waitFor(() => {
      namedLoad.detectChanges();
      expect(surface(namedLoad).getAttribute('aria-label')).toBe('analog clock');
    });
  });

  it('applies default and overridden theme classes and class names', async () => {
    const plain = await create({ piece: textPiece() });
    const pre = surface(plain);
    for (const cls of `${asciiTheme.root} ${asciiTheme.pre}`.split(' ')) {
      expect(pre.classList.contains(cls), cls).toBe(true);
    }

    const themed = await create({
      piece: palettePiece(),
      theme: { root: 'custom-root', pre: 'custom-pre', canvas: 'custom-canvas' },
      className: 'extra-class',
    });
    const canvasEl = surface(themed);
    expect(canvasEl.tagName).toBe('CANVAS');
    expect(canvasEl.classList.contains('custom-root')).toBe(true);
    expect(canvasEl.classList.contains('custom-canvas')).toBe(true);
    expect(canvasEl.classList.contains('extra-class')).toBe(true);
  });

  it('skips mounting outside the browser platform', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfAsciiComponent],
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    }).compileComponents();
    const f = await create({ piece: textPiece() });
    expect(surface(f).tagName).toBe('PRE');
    expect(surface(f).textContent).toBe('');
    expect(tracker.observers).toHaveLength(0);
    expect(tracker.visibilityListeners.size).toBe(0);
    expect(tracker.pendingRafs).toBe(0);
  });


  it('does not touch DOM globals when its module is imported', async () => {
    const g = globalThis as Record<string, unknown>;
    const names = [
      'window',
      'document',
      'HTMLCanvasElement',
      'ResizeObserver',
      'IntersectionObserver',
      'matchMedia',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      'getComputedStyle',
      'devicePixelRatio',
    ];
    const saved = names.map((name) => [name, Object.getOwnPropertyDescriptor(g, name)] as const);
    for (const name of names) {
      Object.defineProperty(g, name, { value: undefined, configurable: true, writable: true, enumerable: true });
    }
    try {
      vi.resetModules();
      const mod = await import('./ascii.component');
      expect(mod.DcfAsciiComponent).toBeDefined();
    } finally {
      for (const [name, descriptor] of saved) {
        if (descriptor) Object.defineProperty(g, name, descriptor);
        else delete g[name];
      }
      vi.resetModules();
    }
  });

  it('toggles the dark palette class on the host with NgxMediaService unless disabled', async () => {
    const f = await create({ piece: textPiece() });
    const media = TestBed.inject(NgxMediaService);
    await media.setColorScheme('dark');
    f.detectChanges();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    await media.setColorScheme('light');
    f.detectChanges();
    expect(f.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
    f.destroy();
    fixture = undefined;

    const disabled = await create({ piece: textPiece(), enableDarkMode: false });
    await media.setColorScheme('dark');
    disabled.detectChanges();
    expect(disabled.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
