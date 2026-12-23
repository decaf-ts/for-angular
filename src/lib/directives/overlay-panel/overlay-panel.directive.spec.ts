import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DcfOverlayPanelDirective, type OverlayAlign, type OverlayPlacement } from './overlay-panel.directive';

@Component({
  standalone: true,
  imports: [DcfOverlayPanelDirective],
  template: `
    <div id="scroller">
      <button #trigger type="button">Trigger</button>
      @if (rendered()) {
        <div
          id="panel"
          [dcfOverlayPanel]="open()"
          [overlayAnchor]="trigger"
          [overlayAlign]="align()"
          [overlayPlacement]="placement()"
          [overlayMatchWidth]="matchWidth()"
        >
          <span id="inner">Panel</span>
        </div>
      }
    </div>
  `,
})
class HostComponent {
  readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  readonly rendered = signal(true);
  readonly open = signal(false);
  readonly align = signal<OverlayAlign>('start');
  readonly placement = signal<OverlayPlacement>('bottom');
  readonly matchWidth = signal(true);
}

const rect = (left: number, top: number, width: number, height: number): DOMRect =>
  ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top }) as DOMRect;

describe('DcfOverlayPanelDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let anchorRect: DOMRect;
  let panelCssRect: DOMRect;
  let showPopover: ReturnType<typeof vi.fn>;
  let hidePopover: ReturnType<typeof vi.fn>;
  const prototype = HTMLElement.prototype as unknown as Record<string, unknown>;
  const size = { offsetWidth: 200, offsetHeight: 100, clientHeight: 100, scrollHeight: 100 };

  const panel = (): HTMLElement => fixture.nativeElement.querySelector('#panel');

  async function render(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function open(): Promise<void> {
    host.open.set(true);
    await render();
  }

  function installApi(): void {
    showPopover = vi.fn();
    hidePopover = vi.fn();
    prototype['showPopover'] = showPopover;
    prototype['hidePopover'] = hidePopover;
  }

  beforeEach(async () => {
    anchorRect = rect(100, 100, 120, 40);
    panelCssRect = rect(0, 0, 0, 0);
    Object.entries(size).forEach(([key, value]) =>
      Object.defineProperty(HTMLElement.prototype, key, { configurable: true, get: () => value })
    );
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.tagName === 'BUTTON' ? anchorRect : panelCssRect;
    });
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1000);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    host = fixture.componentInstance;
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
    Object.keys(size).forEach((key) => delete prototype[key]);
    delete prototype['showPopover'];
    delete prototype['hidePopover'];
  });

  it('does nothing without the Popover API', async () => {
    await open();
    expect(panel().hasAttribute('popover')).toBe(false);
    expect(panel().getAttribute('style')).toBeNull();
  });

  it('shows the panel below the anchor at its left edge, at least as wide', async () => {
    installApi();
    await open();
    expect(showPopover).toHaveBeenCalled();
    expect(panel().getAttribute('popover')).toBe('manual');
    expect(panel().style.position).toBe('fixed');
    expect(panel().style.left).toBe('100px');
    expect(panel().style.top).toBe('144px');
    expect(panel().style.minWidth).toBe('120px');
    expect(panel().style.maxHeight).toBe('');
  });

  it('leaves the width alone when overlayMatchWidth is false', async () => {
    installApi();
    host.matchWidth.set(false);
    await open();
    expect(panel().style.minWidth).toBe('');
  });

  it('flips above when there is no room below and more room above', async () => {
    installApi();
    anchorRect = rect(100, 700, 120, 40);
    await open();
    expect(panel().style.top).toBe('596px');
  });

  it('limits the height to the available space', async () => {
    installApi();
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(200);
    anchorRect = rect(100, 40, 120, 40);
    await open();
    expect(panel().style.maxHeight).toBe('');
    anchorRect = rect(100, 80, 120, 40);
    window.dispatchEvent(new Event('resize'));
    expect(panel().style.maxHeight).toBe('76px');
    expect(panel().style.overflowY).toBe('auto');
  });

  it('aligns to the anchor end', async () => {
    installApi();
    host.align.set('end');
    anchorRect = rect(500, 100, 120, 40);
    await open();
    expect(panel().style.left).toBe('420px');
  });

  it('clamps inside the viewport on both sides', async () => {
    installApi();
    anchorRect = rect(950, 100, 40, 40);
    await open();
    expect(panel().style.left).toBe('800px');
    anchorRect = rect(-30, 100, 40, 40);
    window.dispatchEvent(new Event('resize'));
    expect(panel().style.left).toBe('0px');
  });

  it('derives side, edge and gap from the panel CSS in auto mode', async () => {
    installApi();
    host.align.set('auto');
    host.placement.set('auto');
    anchorRect = rect(500, 400, 120, 40);
    panelCssRect = rect(420, 292, 200, 100);
    await open();
    expect(panel().style.left).toBe('420px');
    expect(panel().style.top).toBe('292px');
  });

  it('follows the anchor on ancestor scroll but not on its own scroll', async () => {
    installApi();
    await open();
    anchorRect = rect(100, 60, 120, 40);
    panel().querySelector('#inner')!.dispatchEvent(new Event('scroll'));
    expect(panel().style.top).toBe('144px');
    fixture.nativeElement.querySelector('#scroller').dispatchEvent(new Event('scroll'));
    expect(panel().style.top).toBe('104px');
  });

  it('cleans up on close', async () => {
    installApi();
    const remove = vi.spyOn(window, 'removeEventListener');
    await open();
    host.open.set(false);
    await render();
    expect(hidePopover).toHaveBeenCalled();
    expect(panel().hasAttribute('popover')).toBe(false);
    expect(panel().getAttribute('style')).toBeNull();
    expect(remove.mock.calls.map(([type]) => type)).toEqual(expect.arrayContaining(['scroll', 'resize']));
  });

  it('cleans up on destroy', async () => {
    installApi();
    await open();
    const remove = vi.spyOn(window, 'removeEventListener');
    host.rendered.set(false);
    await render();
    expect(hidePopover).toHaveBeenCalled();
    expect(remove.mock.calls.map(([type]) => type)).toEqual(expect.arrayContaining(['scroll', 'resize']));
  });
});
