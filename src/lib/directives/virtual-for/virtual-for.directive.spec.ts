/**
 * @module lib/directives/virtual-for/virtual-for.directive.spec
 * @description Specs for {@link DcfVirtualForDirective}.
 * @summary Proves the microsyntax and template context, windowing with estimate and overscan,
 * spacers and list offsets, measured heights by key, short lists, focus preservation, `scrollTo`,
 * list changes without scroll jumps, scroller override, `ion-content` resolution
 * (`getScrollElement` and shadow `.inner-scroll`), `ion-list` spacers, works without
 * `ResizeObserver`, and cleanup on destroy.
 */
import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, Type, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DcfVirtualForDirective } from './virtual-for.directive';
import type { VirtualEstimate } from './virtual-list';

/** Row fixture. */
interface ITestRow {
  readonly id: string;
  readonly label: string;
  readonly height: number;
}

/** Row fixture fields required from a rendered row element. */
interface IVirtualForRowElement extends HTMLElement {
  readonly dataset: DOMStringMap;
}

function makeRows(count: number, height = 40): ITestRow[] {
  return Array.from({ length: count }, (_value, index) => ({
    id: `item-${index}`,
    label: `Row ${index}`,
    height,
  }));
}

function keyOf(item: ITestRow): string {
  return item.id;
}

/** Controllable ResizeObserver double. */
class FakeResizeObserver {
  static last: FakeResizeObserver | null = null;
  readonly observed = new Set<Element>();

  constructor(private readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.last = this;
  }

  observe(target: Element): void {
    this.observed.add(target);
  }

  unobserve(target: Element): void {
    this.observed.delete(target);
  }

  disconnect(): void {
    this.observed.clear();
  }

  emit(target: Element, height: number): void {
    this.callback(
      [{ target, borderBoxSize: [{ blockSize: height }] } as unknown as ResizeObserverEntry],
      this as unknown as ResizeObserver
    );
  }
}

/** Plain scrollable div host using the `*dcfVirtualFor` microsyntax. */
@Component({
  selector: 'ngx-decaf-virtual-for-plain-host',
  standalone: true,
  imports: [DcfVirtualForDirective],
  template: `
    <div data-testid="scroller" style="overflow-y: auto" [attr.data-client-height]="viewport()">
      <div
        *dcfVirtualFor="let item of items(); let i = index; key: keyOf; estimate: estimate(); overscan: overscan()"
        [attr.data-testid]="item.id"
        [style.height.px]="item.height"
      >
        {{ item.label }}#{{ i }}
        <button type="button">Pick {{ item.label }}</button>
      </div>
    </div>
  `,
})
class PlainHostComponent {
  readonly items = signal<ITestRow[]>(makeRows(100));
  readonly estimate = signal<VirtualEstimate>(40);
  readonly overscan = signal(0);
  readonly viewport = signal(100);
  readonly keyOf = (item: ITestRow): string => item.id;
  @ViewChild(DcfVirtualForDirective) virtual?: DcfVirtualForDirective<ITestRow>;
}

/** Host overriding the scroller with an outer scrollable ancestor. */
@Component({
  selector: 'ngx-decaf-virtual-for-override-host',
  standalone: true,
  imports: [DcfVirtualForDirective],
  template: `
    <div #outer data-testid="outer" style="overflow-y: auto" data-client-height="100">
      <div data-testid="inner" style="overflow-y: auto" data-client-height="400">
        <div
          *dcfVirtualFor="let item of items(); key: keyOf; estimate: 40; overscan: 0; scroller: outer"
          [attr.data-testid]="item.id"
        >
          {{ item.label }}
        </div>
      </div>
    </div>
  `,
})
class OverrideHostComponent {
  readonly items = signal<ITestRow[]>(makeRows(100));
  readonly keyOf = (item: ITestRow): string => item.id;
}

/** Host inside an `ion-list`, to prove the spacers work there. */
@Component({
  selector: 'ngx-decaf-virtual-for-ion-list-host',
  standalone: true,
  imports: [DcfVirtualForDirective],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <div data-testid="scroller" style="overflow-y: auto" [attr.data-client-height]="viewport()">
      <ion-list data-testid="ion-list">
        <div *dcfVirtualFor="let item of items(); key: keyOf; estimate: 40; overscan: 0" [attr.data-testid]="item.id">
          {{ item.label }}
        </div>
      </ion-list>
    </div>
  `,
})
class IonListHostComponent {
  readonly items = signal<ITestRow[]>(makeRows(50));
  readonly viewport = signal(100);
  readonly keyOf = (item: ITestRow): string => item.id;
}

/** Host whose ancestor exposes a content scroller through `getScrollElement()` or a shadow `.inner-scroll`. */
@Component({
  selector: 'ngx-decaf-virtual-for-content-host',
  standalone: true,
  imports: [DcfVirtualForDirective],
  template: `
    <div data-testid="content">
      <div data-testid="rows">
        <div *dcfVirtualFor="let item of items(); key: keyOf; estimate: 40; overscan: 0" [attr.data-testid]="item.id">
          {{ item.label }}
        </div>
      </div>
    </div>
  `,
})
class ContentHostComponent {
  readonly items = signal<ITestRow[]>(makeRows(100));
  readonly keyOf = (item: ITestRow): string => item.id;
}

/** Host with a header sibling above the list inside the same scroll container. */
@Component({
  selector: 'ngx-decaf-virtual-for-header-host',
  standalone: true,
  imports: [DcfVirtualForDirective],
  template: `
    <div data-testid="scroller" style="overflow-y: auto" data-client-height="100">
      <div data-testid="header" style="height: 200px">Header</div>
      <div *dcfVirtualFor="let item of items(); key: keyOf; estimate: 40; overscan: 0" [attr.data-testid]="item.id">
        {{ item.label }}
      </div>
    </div>
  `,
})
class HeaderHostComponent {
  readonly items = signal<ITestRow[]>(makeRows(100));
  readonly keyOf = (item: ITestRow): string => item.id;
  @ViewChild(DcfVirtualForDirective) virtual?: DcfVirtualForDirective<ITestRow>;
}

/** Host whose wrapper has border and padding inset plus content above the list. */
@Component({
  selector: 'ngx-decaf-virtual-for-inset-host',
  standalone: true,
  imports: [DcfVirtualForDirective],
  template: `
    <div data-testid="scroller" style="overflow-y: auto" data-client-height="100">
      <div data-testid="wrapper" style="border-top: 4px solid transparent; padding-top: 12px">
        <p data-testid="heading" style="height: 30px">Section</p>
        <div *dcfVirtualFor="let item of items(); key: keyOf; estimate: 40; overscan: 0" [attr.data-testid]="item.id">
          {{ item.label }}
        </div>
      </div>
    </div>
  `,
})
class InsetHostComponent {
  readonly items = signal<ITestRow[]>(makeRows(100));
  readonly keyOf = (item: ITestRow): string => item.id;
}

/** Host with no scrollable ancestor, so the page scroller is resolved. */
@Component({
  selector: 'ngx-decaf-virtual-for-document-host',
  standalone: true,
  imports: [DcfVirtualForDirective],
  template: `
    <div data-testid="list">
      <div *dcfVirtualFor="let item of items(); key: keyOf; estimate: 40; overscan: 0" [attr.data-testid]="item.id">
        {{ item.label }}
      </div>
    </div>
  `,
})
class DocumentHostComponent {
  readonly items = signal<ITestRow[]>(makeRows(100));
  readonly keyOf = (item: ITestRow): string => item.id;
  @ViewChild(DcfVirtualForDirective) virtual?: DcfVirtualForDirective<ITestRow>;
}

/** Host omitting estimate and overscan, with a viewport that starts unknown. */
@Component({
  selector: 'ngx-decaf-virtual-for-defaults-host',
  standalone: true,
  imports: [DcfVirtualForDirective],
  template: `
    <div data-testid="scroller" style="overflow-y: auto" [attr.data-client-height]="height()">
      <div *dcfVirtualFor="let item of items(); key: keyOf" [attr.data-testid]="item.id">
        {{ item.label }}
      </div>
    </div>
  `,
})
class DefaultsHostComponent {
  readonly items = signal<ITestRow[]>(makeRows(100));
  readonly height = signal<string | undefined>(undefined);
  readonly keyOf = (item: ITestRow): string => item.id;
}

const prototypeClientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight');

function renderedIds(fixture: ComponentFixture<unknown>, root: HTMLElement = fixture.nativeElement): string[] {
  return Array.from(root.querySelectorAll<IVirtualForRowElement>('[data-testid^="item-"]')).map(
    (element) => element.dataset['testid'] ?? ''
  );
}

function spacerHeights(root: HTMLElement): string[] {
  return Array.from(root.querySelectorAll<HTMLElement>('[data-dcf-virtual-spacer]')).map(
    (element) => element.style.height
  );
}

function hasTestId(fixture: ComponentFixture<unknown>, id: string): boolean {
  return !!fixture.nativeElement.querySelector(`[data-testid="${id}"]`);
}

/** Waits for the after-paint slot offset measurement scheduled by the directive. */
async function flushSlotsOffset(): Promise<void> {
  await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

/** Zero-height layout rect of a rendered slot at a viewport y. */
function layoutRect(top: number): DOMRect {
  return { top, bottom: top, left: 0, right: 400, width: 400, height: 0, x: 0, y: top } as DOMRect;
}

async function render<T>(
  host: Type<T>,
  initial: (fixture: ComponentFixture<T>) => void = () => undefined
): Promise<ComponentFixture<T>> {
  const fixture = TestBed.createComponent(host);
  initial(fixture);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}

describe('DcfVirtualForDirective', () => {
  beforeEach(async () => {
    FakeResizeObserver.last = null;
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get(this: HTMLElement): number {
        const value = this.dataset?.['clientHeight'];
        return value ? Number(value) : 0;
      },
    });
    await TestBed.configureTestingModule({ imports: [PlainHostComponent] }).compileComponents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    if (prototypeClientHeight) Object.defineProperty(HTMLElement.prototype, 'clientHeight', prototypeClientHeight);
    else delete (HTMLElement.prototype as unknown as Record<string, unknown>)['clientHeight'];
  });

  it('renders the window through the microsyntax with the item, its index and the spacers', async () => {
    const fixture = await render(PlainHostComponent);
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
    expect((fixture.nativeElement.querySelector('[data-testid="item-0"]') as HTMLElement).textContent).toContain(
      'Row 0#0'
    );
    expect((fixture.nativeElement.querySelector('[data-testid="item-2"]') as HTMLElement).textContent).toContain(
      'Row 2#2'
    );
    expect(spacerHeights(fixture.nativeElement)).toEqual(['0px', '3880px']);
  });

  it('moves the window on scroll', async () => {
    const fixture = await render(PlainHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    scroller.scrollTop = 800;
    scroller.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-20', 'item-21', 'item-22']);
    expect(spacerHeights(fixture.nativeElement)).toEqual(['800px', '3080px']);
  });

  it('replaces the estimate with the measured height of a key', async () => {
    const fixture = await render(PlainHostComponent);
    const row = fixture.nativeElement.querySelector('[data-testid="item-0"]') as HTMLElement;
    FakeResizeObserver.last!.emit(row, 100);
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-0']);
    expect(spacerHeights(fixture.nativeElement)).toEqual(['0px', '3960px']);
  });

  it('accepts an estimate function and applies the overscan input', async () => {
    const fixture = await render(PlainHostComponent);
    fixture.componentInstance.estimate.set((_key: string, index: number) => (index % 2 === 0 ? 20 : 60));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
    expect(spacerHeights(fixture.nativeElement)).toEqual(['0px', '3900px']);
    fixture.componentInstance.overscan.set(40);
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2', 'item-3']);
  });

  it('renders every row of a short list', async () => {
    const fixture = await render(PlainHostComponent);
    fixture.componentInstance.viewport.set(600);
    fixture.componentInstance.items.set(makeRows(3));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
    expect(spacerHeights(fixture.nativeElement)).toEqual(['0px', '0px']);
  });

  it('falls back to the default estimate and overscan and to the fallback viewport when inputs are absent', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [DefaultsHostComponent] }).compileComponents();
    const fixture = await render(DefaultsHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    expect(renderedIds(fixture).length).toBe(24);
    expect(renderedIds(fixture)[0]).toBe('item-0');
    expect(renderedIds(fixture)[23]).toBe('item-23');
    expect(spacerHeights(fixture.nativeElement)).toEqual(['0px', '3040px']);
    fixture.componentInstance.height.set('100');
    fixture.detectChanges();
    window.dispatchEvent(new Event('resize'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2', 'item-3', 'item-4', 'item-5', 'item-6']);
    expect(spacerHeights(fixture.nativeElement)).toEqual(['0px', '3720px']);
  });

  it('keeps the focused row rendered while the window scrolls away', async () => {
    const fixture = await render(PlainHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    const button = scroller.querySelector('[data-testid="item-0"] button') as HTMLElement;
    button.focus();
    expect(document.activeElement).toBe(button);
    scroller.scrollTop = 2000;
    scroller.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-50', 'item-51', 'item-52']);
    expect(scroller.querySelector('[data-testid="item-0"] button')).toBe(button);
    expect(document.activeElement).toBe(button);
    expect(spacerHeights(fixture.nativeElement)).toEqual(['0px', '1960px', '1880px']);
    button.blur();
    await Promise.resolve();
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-50', 'item-51', 'item-52']);
  });

  it('scrolls to a row key and ignores an unknown key', async () => {
    const fixture = await render(PlainHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    expect(fixture.componentInstance.virtual?.scrollTo('item-50')).toBe(true);
    fixture.detectChanges();
    expect(scroller.scrollTop).toBe(2000);
    expect(renderedIds(fixture)).toEqual(['item-50', 'item-51', 'item-52']);
    expect(fixture.componentInstance.virtual?.scrollTo('missing')).toBe(false);
    expect(scroller.scrollTop).toBe(2000);
  });

  it('handles a list change without a scroll jump, reusing rendered rows by key', async () => {
    const fixture = await render(PlainHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    scroller.scrollTop = 800;
    scroller.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    const row20 = scroller.querySelector('[data-testid="item-20"]') as HTMLElement;
    const spacer = scroller.querySelector('[data-dcf-virtual-spacer]') as HTMLElement;
    spacer.getBoundingClientRect = () => layoutRect(-scroller.scrollTop);
    fixture.componentInstance.items.set(makeRows(100).filter((item) => item.id !== 'item-21'));
    fixture.detectChanges();
    expect(scroller.scrollTop).toBe(800);
    expect(renderedIds(fixture)).toEqual(['item-20', 'item-22', 'item-23']);
    expect(scroller.querySelector('[data-testid="item-20"]')).toBe(row20);
    fixture.componentInstance.items.set(
      makeRows(100).map((item) => (item.id === 'item-20' ? { ...item, label: 'Changed' } : item))
    );
    fixture.detectChanges();
    expect(row20.textContent).toContain('Changed');
  });

  it('honors an explicit scroller input over the nearest scrollable ancestor', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [OverrideHostComponent] }).compileComponents();
    const fixture = await render(OverrideHostComponent);
    const outer = fixture.nativeElement.querySelector('[data-testid="outer"]') as HTMLElement;
    const inner = fixture.nativeElement.querySelector('[data-testid="inner"]') as HTMLElement;
    inner.getBoundingClientRect = () =>
      ({ top: -outer.scrollTop, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0 }) as DOMRect;
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
    inner.scrollTop = 800;
    inner.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
    outer.scrollTop = 800;
    outer.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-20', 'item-21', 'item-22']);
  });

  it('resolves the real scroller of a content host through getScrollElement()', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [ContentHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ContentHostComponent);
    const content = fixture.nativeElement.querySelector('[data-testid="content"]') as HTMLElement;
    const container = fixture.nativeElement.querySelector('[data-testid="rows"]') as HTMLElement;
    const shadow = content.attachShadow({ mode: 'open' });
    const inner = document.createElement('div');
    inner.className = 'inner-scroll';
    inner.dataset['clientHeight'] = '100';
    shadow.appendChild(inner);
    (content as HTMLElement & { getScrollElement: () => Promise<HTMLElement> }).getScrollElement = () =>
      Promise.resolve(inner);
    container.getBoundingClientRect = () =>
      ({ top: -inner.scrollTop, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0 }) as DOMRect;
    fixture.detectChanges();
    await fixture.whenStable();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
    });
    expect(FakeResizeObserver.last?.observed.has(inner)).toBe(true);
    inner.scrollTop = 800;
    inner.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-20', 'item-21', 'item-22']);
  });

  it('resolves a shadow .inner-scroll scroller without getScrollElement()', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [ContentHostComponent] }).compileComponents();
    const fixture = TestBed.createComponent(ContentHostComponent);
    const content = fixture.nativeElement.querySelector('[data-testid="content"]') as HTMLElement;
    const container = fixture.nativeElement.querySelector('[data-testid="rows"]') as HTMLElement;
    const shadow = content.attachShadow({ mode: 'open' });
    const inner = document.createElement('div');
    inner.className = 'inner-scroll';
    inner.dataset['clientHeight'] = '100';
    shadow.appendChild(inner);
    container.getBoundingClientRect = () =>
      ({ top: -inner.scrollTop, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0 }) as DOMRect;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(FakeResizeObserver.last?.observed.has(inner)).toBe(true);
    inner.scrollTop = 800;
    inner.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-20', 'item-21', 'item-22']);
  });

  it('renders spacers and windowed rows inside an ion-list', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [IonListHostComponent] }).compileComponents();
    const fixture = await render(IonListHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    const list = fixture.nativeElement.querySelector('[data-testid="ion-list"]') as HTMLElement;
    list.getBoundingClientRect = () =>
      ({ top: -scroller.scrollTop, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0 }) as DOMRect;
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
    expect(spacerHeights(list)).toEqual(['0px', '1880px']);
    scroller.scrollTop = 400;
    scroller.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-10', 'item-11', 'item-12']);
    expect(spacerHeights(list)).toEqual(['400px', '1480px']);
  });

  it('works without ResizeObserver', async () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const fixture = await render(PlainHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
    scroller.scrollTop = 800;
    scroller.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-20', 'item-21', 'item-22']);
  });

  it('accounts for content above the list inside the same scroll container', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [HeaderHostComponent] }).compileComponents();
    const fixture = await render(HeaderHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    const spacer = scroller.querySelector('[data-dcf-virtual-spacer]') as HTMLElement;
    spacer.getBoundingClientRect = () => layoutRect(200 - scroller.scrollTop);
    window.dispatchEvent(new Event('resize'));
    await flushSlotsOffset();
    scroller.scrollTop = 400;
    scroller.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-5', 'item-6', 'item-7']);
    expect(fixture.componentInstance.virtual?.scrollTo('item-10')).toBe(true);
    fixture.detectChanges();
    expect(scroller.scrollTop).toBe(600);
    expect(renderedIds(fixture)).toEqual(['item-10', 'item-11', 'item-12']);
  });

  it('subtracts the wrapper border, padding and content above inside the wrapper', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [InsetHostComponent] }).compileComponents();
    const fixture = await render(InsetHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    const spacer = scroller.querySelector('[data-dcf-virtual-spacer]') as HTMLElement;
    // 4px border + 12px padding + 30px heading above the template.
    spacer.getBoundingClientRect = () => layoutRect(46 - scroller.scrollTop);
    window.dispatchEvent(new Event('resize'));
    await flushSlotsOffset();
    scroller.scrollTop = 246;
    scroller.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-5', 'item-6', 'item-7']);
  });

  it('tracks content above the list when its height changes without a resize', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [HeaderHostComponent] }).compileComponents();
    const fixture = await render(HeaderHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    const spacer = scroller.querySelector('[data-dcf-virtual-spacer]') as HTMLElement;
    let headerHeight = 200;
    spacer.getBoundingClientRect = () => layoutRect(headerHeight - scroller.scrollTop);
    await flushSlotsOffset();
    scroller.scrollTop = 400;
    scroller.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-5', 'item-6', 'item-7']);
    headerHeight = 400;
    scroller.dispatchEvent(new Event('scroll'));
    await flushSlotsOffset();
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
    expect(fixture.componentInstance.virtual?.scrollTo('item-10')).toBe(true);
    fixture.detectChanges();
    expect(scroller.scrollTop).toBe(800);
    expect(renderedIds(fixture)).toEqual(['item-10', 'item-11', 'item-12']);
  });

  it('windows against the page scroller without double-counting scrollTop', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [DocumentHostComponent] }).compileComponents();
    const root = document.documentElement;
    const rootScrollTop = Object.getOwnPropertyDescriptor(root, 'scrollTop');
    const rootRect = root.getBoundingClientRect;
    const innerHeight = Object.getOwnPropertyDescriptor(window, 'innerHeight');
    let scrollY = 0;
    Object.defineProperty(root, 'scrollTop', {
      configurable: true,
      get: () => scrollY,
      set: (value: number) => {
        scrollY = value;
      },
    });
    root.getBoundingClientRect = () =>
      ({ top: -scrollY, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0 }) as DOMRect;
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 100 });
    try {
      const fixture = await render(DocumentHostComponent);
      const list = fixture.nativeElement.querySelector('[data-testid="list"]') as HTMLElement;
      const spacer = list.querySelector('[data-dcf-virtual-spacer]') as HTMLElement;
      spacer.getBoundingClientRect = () => layoutRect(500 - scrollY);
      window.dispatchEvent(new Event('resize'));
      await flushSlotsOffset();
      root.scrollTop = 800;
      window.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
      expect(renderedIds(fixture)).toEqual(['item-7', 'item-8', 'item-9']);
      root.scrollTop = 1300;
      window.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
      expect(renderedIds(fixture)).toEqual(['item-20', 'item-21', 'item-22']);
      expect(fixture.componentInstance.virtual?.scrollTo('item-10')).toBe(true);
      fixture.detectChanges();
      expect(root.scrollTop).toBe(900);
      expect(renderedIds(fixture)).toEqual(['item-10', 'item-11', 'item-12']);
    } finally {
      if (rootScrollTop) Object.defineProperty(root, 'scrollTop', rootScrollTop);
      else delete (root as unknown as Record<string, unknown>)['scrollTop'];
      root.getBoundingClientRect = rootRect;
      if (innerHeight) Object.defineProperty(window, 'innerHeight', innerHeight);
    }
  });

  it('ignores a hidden zero rect and recovers once the layout is visible', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [HeaderHostComponent] }).compileComponents();
    const fixture = await render(HeaderHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    const spacer = scroller.querySelector('[data-dcf-virtual-spacer]') as HTMLElement;
    // Hidden page: the slot rect reads all zeros; the scroll must not store a bogus offset.
    spacer.getBoundingClientRect = () =>
      ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0 }) as DOMRect;
    scroller.scrollTop = 400;
    scroller.dispatchEvent(new Event('scroll'));
    await flushSlotsOffset();
    fixture.detectChanges();
    spacer.getBoundingClientRect = () => layoutRect(200 - scroller.scrollTop);
    scroller.dispatchEvent(new Event('scroll'));
    await flushSlotsOffset();
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-5', 'item-6', 'item-7']);
  });

  it('drops measured heights of keys that leave the list', async () => {
    const fixture = await render(PlainHostComponent);
    const row = fixture.nativeElement.querySelector('[data-testid="item-0"]') as HTMLElement;
    FakeResizeObserver.last!.emit(row, 100);
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-0']);
    expect(spacerHeights(fixture.nativeElement)).toEqual(['0px', '3960px']);
    fixture.componentInstance.items.set(makeRows(100).slice(1));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-1', 'item-2', 'item-3']);
    fixture.componentInstance.items.set(makeRows(100));
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
    expect(spacerHeights(fixture.nativeElement)).toEqual(['0px', '3880px']);
  });

  it('does not read geometry inside the scroll handler and refreshes the offset after the next paint', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [HeaderHostComponent] }).compileComponents();
    const fixture = await render(HeaderHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    const spacer = scroller.querySelector('[data-dcf-virtual-spacer]') as HTMLElement;
    let headerHeight = 200;
    let rectReads = 0;
    let heightReads = 0;
    spacer.getBoundingClientRect = () => {
      rectReads += 1;
      return layoutRect(headerHeight - scroller.scrollTop);
    };
    const scrollerRect = scroller.getBoundingClientRect.bind(scroller);
    scroller.getBoundingClientRect = () => {
      rectReads += 1;
      return scrollerRect();
    };
    Object.defineProperty(scroller, 'clientHeight', {
      configurable: true,
      get: () => {
        heightReads += 1;
        return 100;
      },
    });
    await flushSlotsOffset();
    rectReads = 0;
    heightReads = 0;
    headerHeight = 400;
    scroller.scrollTop = 400;
    scroller.dispatchEvent(new Event('scroll'));
    expect(rectReads).toBe(0);
    expect(heightReads).toBe(0);
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-5', 'item-6', 'item-7']);
    await flushSlotsOffset();
    fixture.detectChanges();
    expect(rectReads).toBeGreaterThan(0);
    expect(heightReads).toBe(0);
    expect(renderedIds(fixture)).toEqual(['item-0', 'item-1', 'item-2']);
  });

  it('measures the slot offset synchronously in scrollTo without waiting for a paint', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [HeaderHostComponent] }).compileComponents();
    const fixture = await render(HeaderHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    const spacer = scroller.querySelector('[data-dcf-virtual-spacer]') as HTMLElement;
    spacer.getBoundingClientRect = () => layoutRect(300 - scroller.scrollTop);
    expect(fixture.componentInstance.virtual?.scrollTo('item-10')).toBe(true);
    expect(scroller.scrollTop).toBe(700);
    fixture.detectChanges();
    expect(renderedIds(fixture)).toEqual(['item-10', 'item-11', 'item-12']);
  });

  it('releases rendered rows, spacers and listeners on destroy', async () => {
    const fixture = await render(PlainHostComponent);
    const scroller = fixture.nativeElement.querySelector('[data-testid="scroller"]') as HTMLElement;
    fixture.destroy();
    expect(scroller.querySelectorAll('[data-dcf-virtual-spacer]').length).toBe(0);
    expect(scroller.querySelectorAll('[data-testid^="item-"]').length).toBe(0);
    expect(() => scroller.dispatchEvent(new Event('scroll'))).not.toThrow();
  });
});
