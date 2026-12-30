/**
 * @module lib/components/offcanvas/offcanvas.component.spec
 * @description Contract tests for {@link DcfOffcanvasComponent}.
 * @summary Proves the theme class contract through the rendered DOM (every slot, every side and
 * every open/closed state), the open/close/toggle model and lifecycle outputs, Escape and
 * outside-click closing (click confirmation, toggle-control safety, drag exemption, `push`
 * exemption), overlay semantics (`aria-modal`, mask, scroll lock, Tab/focusin containment),
 * conditional focus restore, `push` in-flow rendering, content projection and renderer content,
 * the `maxHeight`/`offsetTop` size limits, and listener/scroll-lock teardown.
 */

import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { Component, isSignal, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Dynamic } from '../../engine/decorators';
import { DcfOffcanvasComponent } from './offcanvas.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfRendererComponent } from '../renderer/renderer.component';
import { offcanvasTheme } from './theme';
import type { OffcanvasMode, OffcanvasSide, OffcanvasState } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/**
 * @description Leaf component rendered through the renderer `tag` source.
 * @summary Registered by `@Dynamic()` when this module is evaluated, so the offcanvas tag path
 * has one evaluated import before materialization.
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-offcanvas-spec-leaf',
  standalone: true,
  template: `<span data-testid="offcanvas-leaf">leaf content</span>`,
})
class OffcanvasLeafFixture {}

/**
 * @description Host exercising projection slots, the two-way open model, the lifecycle outputs
 * and the panel inputs.
 */
@Component({
  standalone: true,
  imports: [DcfOffcanvasComponent],
  template: `
    <button id="opener" type="button" (click)="open.set(true)">Open</button>
    <ngx-decaf-offcanvas
      [isOpen]="open()"
      [side]="side()"
      [mode]="mode()"
      [overlay]="overlay()"
      [escClose]="escClose()"
      [bgClose]="bgClose()"
      [width]="width()"
      title="Filters"
      (willOpenEvent)="events.push('will-open')"
      (openEvent)="events.push('open')"
      (willCloseEvent)="events.push('will-close')"
      (closeEvent)="events.push('close'); open.set(false)"
    >
      <input id="autofocus-field" autofocus type="search" />
      <p id="projected-body">Projected body</p>
      <div id="header-slot" offcanvasHeader>Header slot</div>
      <div offcanvasFooter>
        <button id="apply" type="button">Apply</button>
      </div>
    </ngx-decaf-offcanvas>
  `,
})
class OffcanvasHostComponent {
  readonly open = signal<boolean>(false);
  readonly side = signal<OffcanvasSide>('right');
  readonly mode = signal<OffcanvasMode>('slide');
  readonly overlay = signal<boolean>(false);
  readonly escClose = signal<boolean>(true);
  readonly bgClose = signal<boolean>(true);
  readonly width = signal<string>('290px');
  readonly events: string[] = [];
}

/**
 * @description Host with a real toggle control bound two-way to `isOpen`.
 * @summary Reproduces the clicked-control case: the toggle's own click handler runs before the
 * document click that confirms the outside close.
 */
@Component({
  standalone: true,
  imports: [DcfOffcanvasComponent],
  template: `
    <button id="toggle" type="button" (click)="open.set(!open())">Toggle</button>
    <ngx-decaf-offcanvas [(isOpen)]="open" title="Toggle panel">
      <p id="toggle-body">Body</p>
    </ngx-decaf-offcanvas>
  `,
})
class OffcanvasToggleHostComponent {
  readonly open = signal<boolean>(false);
}

/**
 * @description Host with an overlay panel and two known focusable controls.
 * @summary The close button is turned off so the only focusables are `#first-field` and
 * `#last-field`, which makes the Tab wrap provable.
 */
@Component({
  standalone: true,
  imports: [DcfOffcanvasComponent],
  template: `
    <button id="d4-opener" type="button">Open</button>
    <ngx-decaf-offcanvas [isOpen]="open()" [overlay]="true" closeButton="none" title="Contained">
      <button id="first-field" type="button">First</button>
      <button id="last-field" type="button">Last</button>
    </ngx-decaf-offcanvas>
  `,
})
class OffcanvasContainedHostComponent {
  readonly open = signal<boolean>(true);
}

describe('DcfOffcanvasComponent', () => {
  let fixture: ComponentFixture<DcfOffcanvasComponent>;
  let component: DcfOffcanvasComponent;

  /**
   * Recorded calls of the Popover API stub, as `show:<attr value>` and `hide`. The component
   * reads `HTMLElement.prototype.showPopover` at construction, so the stub installs BEFORE the
   * fixture is created; jsdom does not implement the API.
   */
  const popoverCalls: string[] = [];
  const originalShowPopover = HTMLElement.prototype.showPopover;
  const originalHidePopover = HTMLElement.prototype.hidePopover;

  function installPopoverStub(): void {
    Object.defineProperty(HTMLElement.prototype, 'showPopover', {
      configurable: true,
      writable: true,
      value: function (this: HTMLElement): void {
        popoverCalls.push(`show:${this.getAttribute('popover') ?? ''}`);
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'hidePopover', {
      configurable: true,
      writable: true,
      value: function (this: HTMLElement): void {
        popoverCalls.push('hide');
      },
    });
  }

  function restorePopoverStub(): void {
    if (originalShowPopover === undefined) delete (HTMLElement.prototype as { showPopover?: unknown }).showPopover;
    else HTMLElement.prototype.showPopover = originalShowPopover;
    if (originalHidePopover === undefined) delete (HTMLElement.prototype as { hidePopover?: unknown }).hidePopover;
    else HTMLElement.prototype.hidePopover = originalHidePopover;
  }

  const panel = (): HTMLElement | null => fixture.nativeElement.querySelector('.dcf-offcanvas-panel');

  function elementWithClasses(classes: string): HTMLElement | null {
    const tokens = classes.split(' ').filter(Boolean);
    const all = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('*'));
    return all.find((el) => tokens.every((t) => el.classList.contains(t))) ?? null;
  }

  function expectSlotRendered(classes: string): void {
    expect(elementWithClasses(classes), `slot not rendered: "${classes}"`).toBeTruthy();
  }

  async function set(name: string, value: unknown): Promise<void> {
    fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    installPopoverStub();
    await TestBed.configureTestingModule({
      imports: [DcfOffcanvasComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfOffcanvasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    document.body.style.overflow = '';
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    popoverCalls.length = 0;
    restorePopoverStub();
  });

  it('has the documented defaults and renders an inert closed panel', () => {
    expect(component.isOpen()).toBe(false);
    expect(component.side()).toBe('right');
    expect(component.mode()).toBe('slide');
    expect(component.overlay()).toBe(false);
    expect(component.escClose()).toBe(true);
    expect(component.bgClose()).toBe(true);
    expect(component.closeButton()).toBe('icon');
    expect(component.closeButtonProps()).toEqual({});
    expect(component.fullscreen()).toBe(false);
    expect(component.width()).toBe('290px');
    expect(isSignal(component.isOpen)).toBe(true);
    expect(panel()).toBeTruthy();
    expect(panel()?.getAttribute('inert')).toBe('');
    expect(panel()?.getAttribute('aria-hidden')).toBe('true');
    expect(panel()?.getAttribute('role')).toBe('dialog');
    expect(panel()?.getAttribute('aria-modal')).toBeNull();
  });

  it('renders every theme slot for each side and open state', async () => {
    expectSlotRendered(offcanvasTheme.root);
    expectSlotRendered(offcanvasTheme.panel);
    expectSlotRendered(offcanvasTheme.body);
    expectSlotRendered(offcanvasTheme.header);
    expectSlotRendered(offcanvasTheme.headerContent);
    expectSlotRendered(offcanvasTheme.actions);
    expectSlotRendered(offcanvasTheme.closeButton);

    const sides: OffcanvasSide[] = ['left', 'right'];
    const states: Array<[OffcanvasState, boolean]> = [
      ['closed', false],
      ['open', true],
    ];
    for (const side of sides) {
      await set('side', side);
      expectSlotRendered(offcanvasTheme.rootPosition[side]);
      expectSlotRendered(offcanvasTheme.panelPosition[side]);
      for (const [state, open] of states) {
        await set('isOpen', open);
        expectSlotRendered(offcanvasTheme.rootState[state]);
        expectSlotRendered(offcanvasTheme.panelTransform[side][state]);
        expectSlotRendered(offcanvasTheme.panelState[state]);
      }
    }
  });

  it('paints the panel shadow only while open', async () => {
    // Closed in slide/none mode the panel sits off-screen; a base shadow leaked a faint
    // vertical line on the viewport edge (owner report on the Closed story).
    expect(panel()?.classList.contains('shadow-xl')).toBe(false);
    expect(panel()?.classList.contains('shadow-none')).toBe(true);
    await set('isOpen', true);
    expect(panel()?.classList.contains('shadow-xl')).toBe(true);
    expect(panel()?.classList.contains('shadow-none')).toBe(false);
    await set('isOpen', false);
    expect(panel()?.classList.contains('shadow-xl')).toBe(false);
  });

  it('hides the closed panel from paint and leaves the open panel visible', async () => {
    // A closed panel translated off-screen could travel into view with a host page
    // transition; `invisible` is on the closed state only.
    expect(panel()?.classList.contains('invisible')).toBe(true);
    await set('isOpen', true);
    expect(panel()?.classList.contains('invisible')).toBe(false);
    await set('isOpen', false);
    expect(panel()?.classList.contains('invisible')).toBe(true);
  });

  it('renders the title, close action and the empty message without content', async () => {
    await set('title', 'Filters');
    expectSlotRendered(offcanvasTheme.title);
    expect(fixture.nativeElement.querySelector('[id$="-title"]')?.textContent).toContain('Filters');
    expect(panel()?.getAttribute('aria-labelledby')).toContain('-title');
    expectSlotRendered(offcanvasTheme.empty);
    expect(panel()?.querySelector('.dcf-offcanvas-empty')?.textContent).toContain('component.offcanvas.empty');
  });

  it('renders the mask and its states only with the overlay', async () => {
    expect(fixture.nativeElement.querySelector('.dcf-offcanvas-mask')).toBeNull();
    await set('overlay', true);
    expectSlotRendered(offcanvasTheme.mask);
    expectSlotRendered(offcanvasTheme.maskState['closed']);
    await set('isOpen', true);
    expectSlotRendered(offcanvasTheme.maskState['open']);
    expect(panel()?.getAttribute('aria-modal')).toBe('true');
  });

  it('opens, closes and toggles through the model and emits the lifecycle outputs in order', async () => {
    const hostFixture = TestBed.createComponent(OffcanvasHostComponent);
    hostFixture.detectChanges();
    const host = hostFixture.componentInstance;

    host.open.set(true);
    hostFixture.detectChanges();
    expect(host.events).toEqual(['will-open', 'open']);

    host.open.set(false);
    hostFixture.detectChanges();
    expect(host.events).toEqual(['will-open', 'open', 'will-close']);
    const hostPanel = hostFixture.nativeElement.querySelector('.dcf-offcanvas-panel') as HTMLElement;
    hostPanel.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true }));
    expect(host.events).toEqual(['will-open', 'open', 'will-close', 'close']);

    const offcanvas = hostFixture.debugElement.query(By.directive(DcfOffcanvasComponent))
      .componentInstance as DcfOffcanvasComponent;
    offcanvas.toggle();
    expect(offcanvas.isOpen()).toBe(true);
    offcanvas.toggle();
    expect(offcanvas.isOpen()).toBe(false);
    hostFixture.destroy();
  });

  describe('closeEvent timing', () => {
    it('does not emit before the panel leave transition ends', async () => {
      const hostFixture = TestBed.createComponent(OffcanvasHostComponent);
      hostFixture.detectChanges();
      const host = hostFixture.componentInstance;
      const hostPanel = hostFixture.nativeElement.querySelector('.dcf-offcanvas-panel') as HTMLElement;

      host.open.set(true);
      hostFixture.detectChanges();
      host.open.set(false);
      hostFixture.detectChanges();
      expect(host.events).toEqual(['will-open', 'open', 'will-close']);

      // a descendant transition bubbles to the root but is not the panel leave
      hostPanel.querySelector('#projected-body')!.dispatchEvent(
        new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true })
      );
      hostPanel.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'opacity', bubbles: true }));
      expect(host.events).toEqual(['will-open', 'open', 'will-close']);

      hostPanel.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true }));
      expect(host.events).toEqual(['will-open', 'open', 'will-close', 'close']);
      hostFixture.destroy();
    });

    it('accepts a translate transitionend as the end of the leave', async () => {
      // Tailwind v4 animates `translate-x-*` with the CSS `translate` property.
      const hostFixture = TestBed.createComponent(OffcanvasHostComponent);
      hostFixture.detectChanges();
      const host = hostFixture.componentInstance;
      const hostPanel = hostFixture.nativeElement.querySelector('.dcf-offcanvas-panel') as HTMLElement;

      host.open.set(true);
      hostFixture.detectChanges();
      host.open.set(false);
      hostFixture.detectChanges();
      expect(host.events).toEqual(['will-open', 'open', 'will-close']);

      // the visibility transition of the closed state is not the leave
      hostPanel.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'visibility', bubbles: true }));
      expect(host.events).toEqual(['will-open', 'open', 'will-close']);

      hostPanel.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'translate', bubbles: true }));
      expect(host.events).toEqual(['will-open', 'open', 'will-close', 'close']);
      hostFixture.destroy();
    });

    it('emits closeEvent exactly once per close', async () => {
      const hostFixture = TestBed.createComponent(OffcanvasHostComponent);
      hostFixture.detectChanges();
      const host = hostFixture.componentInstance;
      const hostPanel = hostFixture.nativeElement.querySelector('.dcf-offcanvas-panel') as HTMLElement;

      host.open.set(true);
      hostFixture.detectChanges();
      host.open.set(false);
      hostFixture.detectChanges();
      hostPanel.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true }));
      hostPanel.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true }));
      expect(host.events.filter((e) => e === 'close')).toHaveLength(1);
      hostFixture.destroy();
    });

    it('falls back to the timer when no transitionend fires', async () => {
      const hostFixture = TestBed.createComponent(OffcanvasHostComponent);
      hostFixture.detectChanges();
      const host = hostFixture.componentInstance;

      host.open.set(true);
      hostFixture.detectChanges();
      host.open.set(false);
      hostFixture.detectChanges();
      expect(host.events).toEqual(['will-open', 'open', 'will-close']);
      await vi.waitFor(() => expect(host.events).toEqual(['will-open', 'open', 'will-close', 'close']), {
        timeout: 1500,
      });
      hostFixture.destroy();
    });

    it('cancels the pending closeEvent when the panel re-opens before the transition ends', async () => {
      const hostFixture = TestBed.createComponent(OffcanvasHostComponent);
      hostFixture.detectChanges();
      const host = hostFixture.componentInstance;
      const hostPanel = hostFixture.nativeElement.querySelector('.dcf-offcanvas-panel') as HTMLElement;

      host.open.set(true);
      hostFixture.detectChanges();
      host.open.set(false);
      hostFixture.detectChanges();
      host.open.set(true);
      hostFixture.detectChanges();
      hostPanel.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 400));
      expect(host.events).toEqual(['will-open', 'open', 'will-close', 'will-open', 'open']);
      hostFixture.destroy();
    });

    it('emits closeEvent after the root width transition in push mode', async () => {
      const hostFixture = TestBed.createComponent(OffcanvasHostComponent);
      hostFixture.detectChanges();
      const host = hostFixture.componentInstance;
      host.mode.set('push');
      hostFixture.detectChanges();
      const rootEl = hostFixture.nativeElement.querySelector('.dcf-offcanvas') as HTMLElement;
      const hostPanel = hostFixture.nativeElement.querySelector('.dcf-offcanvas-panel') as HTMLElement;

      host.open.set(true);
      hostFixture.detectChanges();
      host.open.set(false);
      hostFixture.detectChanges();
      expect(host.events).toEqual(['will-open', 'open', 'will-close']);
      // panel transform is not the leave transition in push: the root width is
      hostPanel.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true }));
      expect(host.events).toEqual(['will-open', 'open', 'will-close']);
      rootEl.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'width', bubbles: true }));
      expect(host.events).toEqual(['will-open', 'open', 'will-close', 'close']);
      hostFixture.destroy();
    });

    it('cancels the pending closeEvent on destroy without emitting', async () => {
      const doomed = TestBed.createComponent(DcfOffcanvasComponent);
      doomed.detectChanges();
      const closed = vi.fn();
      doomed.componentInstance.closeEvent.subscribe(closed);
      doomed.componentRef.setInput('isOpen', true);
      doomed.detectChanges();
      await doomed.whenStable();
      doomed.componentRef.setInput('isOpen', false);
      doomed.detectChanges();
      await doomed.whenStable();
      doomed.destroy();
      await new Promise((resolve) => setTimeout(resolve, 400));
      expect(closed).not.toHaveBeenCalled();
    });
  });

  it('closes on Escape unless escClose is false', async () => {
    await set('isOpen', true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);

    await set('escClose', false);
    component.isOpen.set(true);
    fixture.detectChanges();
    expect(component.escClose()).toBe(false);
    expect(component.isOpen()).toBe(true);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);
  });

  it('leaves the panel open when an inner control already prevented the Escape key', async () => {
    await set('isOpen', true);
    // an inner control (a date-picker dropdown, a modal select) handles Escape at the target
    // level; the bubble-phase document listener must honour the claimed event, not close again
    const panel = fixture.nativeElement.querySelector('[role="dialog"]') as HTMLElement;
    panel.addEventListener(
      'keydown',
      (event): void => {
        if ((event as KeyboardEvent).key === 'Escape') event.preventDefault();
      },
      { once: true }
    );
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);
    // and the same keystroke without the inner claim still closes (negative control)
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);
  });

  it('renders the title as text, never as HTML', async () => {
    await set('title', '<b>Bold</b> & Title <img src=x>');
    // the uid is numeric, so the id lookup must use the attribute selector, never `#...`
    const title = fixture.nativeElement.querySelector(`[id="${component.uid()}-title"]`) as HTMLElement;
    expect(title).not.toBeNull();
    expect(title.textContent?.trim()).toBe('<b>Bold</b> & Title <img src=x>');
    expect(title.querySelector('*'), 'no element may be injected through the title').toBeNull();
  });

  it('closes on an outside click but not on a drag or a lone pointerup', async () => {
    await set('isOpen', true);
    const outside = document.createElement('div');
    document.body.appendChild(outside);
    const container = document.createElement('div');
    const dragStart = document.createElement('div');
    const dragEnd = document.createElement('div');
    container.append(dragStart, dragEnd);
    document.body.appendChild(container);

    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    outside.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);

    dragStart.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    dragEnd.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    container.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);

    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    outside.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);

    outside.remove();
    container.remove();
  });

  it('does not close when the confirming click is default-prevented', async () => {
    await set('isOpen', true);
    const outside = document.createElement('div');
    document.body.appendChild(outside);
    const veto = (event: Event): void => event.preventDefault();
    outside.addEventListener('click', veto);

    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);

    outside.removeEventListener('click', veto);
    outside.remove();
  });

  it('does not close on outside clicks when bgClose is false', async () => {
    await set('bgClose', false);
    await set('isOpen', true);
    const outside = document.createElement('div');
    document.body.appendChild(outside);
    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    outside.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);
    outside.remove();
  });

  it('lets the clicked toggle control close the panel instead of being flipped back open', async () => {
    const hostFixture = TestBed.createComponent(OffcanvasToggleHostComponent);
    hostFixture.detectChanges();
    const host = hostFixture.componentInstance;
    const toggle = hostFixture.nativeElement.querySelector('#toggle') as HTMLButtonElement;
    const offcanvas = hostFixture.debugElement.query(By.directive(DcfOffcanvasComponent))
      .componentInstance as DcfOffcanvasComponent;

    host.open.set(true);
    hostFixture.detectChanges();
    await hostFixture.whenStable();
    expect(offcanvas.isOpen()).toBe(true);

    toggle.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    toggle.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    toggle.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    hostFixture.detectChanges();
    await hostFixture.whenStable();

    expect(host.open()).toBe(false);
    expect(offcanvas.isOpen()).toBe(false);
    hostFixture.destroy();
  });

  it('never closes on an outside click in push mode, but Escape still closes', async () => {
    await set('mode', 'push');
    await set('isOpen', true);
    const outside = document.createElement('div');
    document.body.appendChild(outside);
    outside.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    outside.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(component.isOpen()).toBe(false);
    outside.remove();
  });

  it('locks page scroll while the overlay is open and restores it on close', async () => {
    document.body.style.overflow = 'scroll';
    await set('overlay', true);
    await set('isOpen', true);
    expect(document.body.style.overflow).toBe('hidden');
    await set('isOpen', false);
    expect(document.body.style.overflow).toBe('scroll');
  });

  it('moves focus into the panel on open and restores it on close', async () => {
    const hostFixture = TestBed.createComponent(OffcanvasHostComponent);
    hostFixture.detectChanges();
    const opener = hostFixture.nativeElement.querySelector('#opener') as HTMLButtonElement;
    opener.focus();
    expect(document.activeElement).toBe(opener);

    hostFixture.componentInstance.open.set(true);
    hostFixture.detectChanges();
    await hostFixture.whenStable();
    expect(document.activeElement?.id).toBe('autofocus-field');

    hostFixture.componentInstance.open.set(false);
    hostFixture.detectChanges();
    expect(document.activeElement).toBe(opener);
    hostFixture.destroy();
  });

  it('leaves focus outside when the user closed the panel from an outside control', async () => {
    const hostFixture = TestBed.createComponent(OffcanvasHostComponent);
    hostFixture.detectChanges();
    const host = hostFixture.componentInstance;
    const opener = hostFixture.nativeElement.querySelector('#opener') as HTMLButtonElement;
    opener.focus();

    host.open.set(true);
    hostFixture.detectChanges();
    await hostFixture.whenStable();
    expect(document.activeElement?.id).toBe('autofocus-field');

    const outsideInput = document.createElement('input');
    document.body.appendChild(outsideInput);
    outsideInput.focus();
    expect(document.activeElement).toBe(outsideInput);

    host.open.set(false);
    hostFixture.detectChanges();
    expect(document.activeElement).toBe(outsideInput);

    outsideInput.remove();
    hostFixture.destroy();
  });

  it('wraps the overlay Tab focus from the last focusable element to the first and back', async () => {
    const hostFixture = TestBed.createComponent(OffcanvasContainedHostComponent);
    hostFixture.detectChanges();
    await hostFixture.whenStable();
    const first = hostFixture.nativeElement.querySelector('#first-field') as HTMLButtonElement;
    const last = hostFixture.nativeElement.querySelector('#last-field') as HTMLButtonElement;
    expect(first).toBeTruthy();
    expect(last).toBeTruthy();

    last.focus();
    const forward = document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    );
    expect(forward).toBe(false);
    expect(document.activeElement).toBe(first);

    first.focus();
    const backward = document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true })
    );
    expect(backward).toBe(false);
    expect(document.activeElement).toBe(last);
    hostFixture.destroy();
  });

  it('keeps focus on the overlay panel when it has no focusable element', async () => {
    await set('closeButton', 'none');
    await set('overlay', true);
    await set('isOpen', true);
    const panelElement = panel() as HTMLElement;
    panelElement.focus();
    expect(document.activeElement).toBe(panelElement);

    const dispatched = document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    );
    expect(dispatched).toBe(false);
    expect(document.activeElement).toBe(panelElement);
  });

  it('pulls focus back into the overlay panel when focus lands outside', async () => {
    const hostFixture = TestBed.createComponent(OffcanvasContainedHostComponent);
    hostFixture.detectChanges();
    await hostFixture.whenStable();
    const first = hostFixture.nativeElement.querySelector('#first-field') as HTMLButtonElement;
    const outsideInput = document.createElement('input');
    document.body.appendChild(outsideInput);

    outsideInput.focus();
    outsideInput.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(document.activeElement).toBe(first);

    outsideInput.remove();
    hostFixture.destroy();
  });

  it('does not contain focus without the overlay', async () => {
    await set('isOpen', true);
    const outsideButton = document.createElement('button');
    document.body.appendChild(outsideButton);
    outsideButton.focus();

    const dispatched = document.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
    );
    expect(dispatched).toBe(true);
    expect(document.activeElement).toBe(outsideButton);

    outsideButton.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(document.activeElement).toBe(outsideButton);
    outsideButton.remove();
  });

  it('renders content by projection and by renderer tag', async () => {
    const hostFixture = TestBed.createComponent(OffcanvasHostComponent);
    hostFixture.detectChanges();
    expect(hostFixture.nativeElement.querySelector('#projected-body')).toBeTruthy();
    expect(hostFixture.nativeElement.querySelector('#header-slot')).toBeTruthy();
    expect(hostFixture.nativeElement.querySelector('#apply')).toBeTruthy();
    expectSlotRendered(offcanvasTheme.footer);

    await set('tag', 'ngx-decaf-offcanvas-spec-leaf');
    const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent));
    expect(renderer).toBeTruthy();
    expect((renderer.componentInstance as DcfRendererComponent).tag()).toBe('ngx-decaf-offcanvas-spec-leaf');
    expect(fixture.nativeElement.querySelector('[data-testid="offcanvas-leaf"]')).toBeTruthy();
    hostFixture.destroy();
  });

  it('keeps the panel in flow in push mode and renders no mask', async () => {
    await set('mode', 'push');
    await set('overlay', true);
    for (const side of ['left', 'right'] as OffcanvasSide[]) {
      await set('side', side);
      expectSlotRendered(offcanvasTheme.rootPush[side]);
      expectSlotRendered(offcanvasTheme.panelPush);
      expect(fixture.nativeElement.querySelector('.dcf-offcanvas-mask')).toBeNull();
      expect((fixture.nativeElement.querySelector('.dcf-offcanvas') as HTMLElement).style.width).toBe('0px');
      await set('isOpen', true);
      expect((fixture.nativeElement.querySelector('.dcf-offcanvas') as HTMLElement).style.width).toBe('290px');
      await set('isOpen', false);
    }
  });

  it('releases the document listeners and the scroll lock on destroy', async () => {
    const removeSpy = vi.spyOn(document, 'removeEventListener');
    const doomed = TestBed.createComponent(DcfOffcanvasComponent);
    doomed.detectChanges();
    doomed.componentRef.setInput('overlay', true);
    doomed.componentRef.setInput('isOpen', true);
    doomed.detectChanges();
    expect(document.body.style.overflow).toBe('hidden');
    doomed.destroy();
    expect(document.body.style.overflow).toBe('');
    expect(removeSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('pointerdown', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('click', expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith('focusin', expect.any(Function));
  });

  describe('fullscreen (top layer through the Popover API)', () => {
    // the popover element is the ROOT wrapper: it carries the fixed positioning the UA
    // `[popover]` styles would otherwise fight, and the panel transition bubbles to it
    const rootEl = (): HTMLElement | null => fixture.nativeElement.querySelector('.dcf-offcanvas');

    it('never touches the popover layer by default and renders as today', async () => {
      await set('isOpen', true);
      expect(rootEl()?.getAttribute('popover')).toBeNull();
      expect(popoverCalls).toEqual([]);
    });

    it('keeps the closed panel out of the popover layer even with fullscreen on', async () => {
      await set('fullscreen', true);
      expect(rootEl()?.getAttribute('popover')).toBeNull();
      expect(popoverCalls).toEqual([]);
    });

    it('escapes into the top layer while open when fullscreen is on', async () => {
      await set('fullscreen', true);
      await set('isOpen', true);
      expect(rootEl()?.getAttribute('popover')).toBe('manual');
      // the attribute must be present when showPopover() runs, or the call throws
      expect(popoverCalls).toEqual(['show:manual']);
    });

    it('applies the UA-neutralizing fullscreen root classes', async () => {
      await set('fullscreen', true);
      expectSlotRendered(offcanvasTheme.rootFullscreen.right);
      await set('side', 'left');
      expectSlotRendered(offcanvasTheme.rootFullscreen.left);
    });

    it('returns to the page only after the slide-out transition ends', async () => {
      await set('fullscreen', true);
      await set('isOpen', true);
      await set('isOpen', false);
      // the exit is deferred: the panel slides out in the top layer first
      expect(rootEl()?.getAttribute('popover')).toBe('manual');
      expect(popoverCalls).toEqual(['show:manual']);
      // the transform transition lives on the panel and bubbles to the root listener
      panel()!.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true }));
      fixture.detectChanges();
      expect(rootEl()?.getAttribute('popover')).toBeNull();
      expect(popoverCalls).toEqual(['show:manual', 'hide']);
    });

    it('falls back to the hide timer when no transitionend fires', async () => {
      await set('fullscreen', true);
      await set('isOpen', true);
      await set('isOpen', false);
      expect(rootEl()?.getAttribute('popover')).toBe('manual');
      await vi.waitFor(() => expect(rootEl()?.getAttribute('popover')).toBeNull(), { timeout: 1500 });
      expect(popoverCalls).toEqual(['show:manual', 'hide']);
    });

    it('re-shows after a close that is still sliding out', async () => {
      await set('fullscreen', true);
      await set('isOpen', true);
      await set('isOpen', false);
      await set('isOpen', true);
      expect(rootEl()?.getAttribute('popover')).toBe('manual');
      expect(popoverCalls).toEqual(['show:manual', 'show:manual']);
      // the deferred exit was cancelled: no stray hide lands later
      panel()!.dispatchEvent(new TransitionEvent('transitionend', { propertyName: 'transform', bubbles: true }));
      fixture.detectChanges();
      expect(rootEl()?.getAttribute('popover')).toBe('manual');
      expect(popoverCalls).toEqual(['show:manual', 'show:manual']);
    });

    it('toggles the top layer while the panel stays open', async () => {
      await set('isOpen', true);
      expect(rootEl()?.getAttribute('popover')).toBeNull();
      await set('fullscreen', true);
      expect(rootEl()?.getAttribute('popover')).toBe('manual');
      expect(popoverCalls).toEqual(['show:manual']);
      await set('fullscreen', false);
      // turning it off while open leaves the layer immediately, panel still open
      expect(rootEl()?.getAttribute('popover')).toBeNull();
      expect(component.isOpen()).toBe(true);
      expect(popoverCalls).toEqual(['show:manual', 'hide']);
    });

    it('has no effect in push mode: the panel never leaves the flow', async () => {
      await set('mode', 'push');
      await set('fullscreen', true);
      await set('isOpen', true);
      expect(rootEl()?.getAttribute('popover')).toBeNull();
      expect(popoverCalls).toEqual([]);
    });

    it('still closes on Escape while shown in the top layer', async () => {
      await set('fullscreen', true);
      await set('isOpen', true);
      expect(rootEl()?.getAttribute('popover')).toBe('manual');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);
      await vi.waitFor(() => expect(rootEl()?.getAttribute('popover')).toBeNull(), { timeout: 1500 });
    });

    it('cancels the deferred exit on destroy: no stray hide lands later', async () => {
      const doomed = TestBed.createComponent(DcfOffcanvasComponent);
      doomed.componentRef.setInput('fullscreen', true);
      doomed.componentRef.setInput('isOpen', true);
      doomed.detectChanges();
      await doomed.whenStable();
      doomed.componentRef.setInput('isOpen', false);
      doomed.detectChanges();
      await doomed.whenStable();
      expect(popoverCalls).toEqual(['show:manual']);
      doomed.destroy(); // the deferred exit is still armed when the component dies
      await new Promise((resolve) => setTimeout(resolve, 400)); // past the fallback timer
      // the pending exit was cancelled: real browsers close the popover by removing the node
      expect(popoverCalls).toEqual(['show:manual']);
    });
  });

  describe('size limits (maxHeight and offsetTop)', () => {
    it('defaults to undefined and writes no inline margin or max-height', () => {
      expect(component.maxHeight()).toBeUndefined();
      expect(component.offsetTop()).toBeUndefined();
      expect(panel()?.style.marginTop).toBe('');
      expect(panel()?.style.maxHeight).toBe('');
      expect(panel()?.getAttribute('style')).not.toContain('margin-top');
      expect(panel()?.getAttribute('style')).not.toContain('max-height');
    });

    it('applies maxHeight alone', async () => {
      await set('maxHeight', '70vh');
      expect(panel()?.style.maxHeight).toBe('70vh');
      expect(panel()?.style.marginTop).toBe('');
    });

    it('applies offsetTop alone and caps the height so the bottom never overflows', async () => {
      await set('offsetTop', '3rem');
      expect(panel()?.style.marginTop).toBe('3rem');
      expect(panel()?.style.maxHeight).toBe('calc(100% - 3rem)');
    });

    it('applies both: the offset shifts the panel and the tighter height wins', async () => {
      await set('maxHeight', '70vh');
      await set('offsetTop', '3rem');
      expect(panel()?.style.marginTop).toBe('3rem');
      expect(panel()?.style.maxHeight).toBe('min(70vh, calc(100% - 3rem))');
    });

    it('treats empty strings as unset', async () => {
      await set('maxHeight', '');
      await set('offsetTop', '');
      expect(panel()?.style.marginTop).toBe('');
      expect(panel()?.style.maxHeight).toBe('');
    });

    it('ignores both with fullscreen on', async () => {
      await set('maxHeight', '70vh');
      await set('offsetTop', '3rem');
      await set('fullscreen', true);
      expect(panel()?.style.maxHeight).toBe('');
      expect(panel()?.style.marginTop).toBe('');
    });

    it('toggles fullscreen while open: applies and removes the constraints', async () => {
      await set('isOpen', true);
      await set('maxHeight', '70vh');
      await set('offsetTop', '3rem');
      expect(panel()?.style.maxHeight).toBe('min(70vh, calc(100% - 3rem))');
      expect(panel()?.style.marginTop).toBe('3rem');

      await set('fullscreen', true);
      expect(component.isOpen()).toBe(true);
      expect(panel()?.style.maxHeight).toBe('');
      expect(panel()?.style.marginTop).toBe('');

      await set('fullscreen', false);
      expect(component.isOpen()).toBe(true);
      expect(panel()?.style.maxHeight).toBe('min(70vh, calc(100% - 3rem))');
      expect(panel()?.style.marginTop).toBe('3rem');
    });

    it('applies in slide, none and push modes and on both sides', async () => {
      await set('maxHeight', '70vh');
      await set('offsetTop', '3rem');
      for (const mode of ['slide', 'none', 'push'] as OffcanvasMode[]) {
        await set('mode', mode);
        for (const side of ['left', 'right'] as OffcanvasSide[]) {
          await set('side', side);
          expect(panel()?.style.marginTop).toBe('3rem');
          expect(panel()?.style.maxHeight).toBe('min(70vh, calc(100% - 3rem))');
        }
      }
    });
  });

  describe('close button API', () => {
    const closeButtonHost = (): HTMLElement | null => fixture.nativeElement.querySelector('.dcf-offcanvas-close');
    const innerButton = (): HTMLButtonElement | null => closeButtonHost()?.querySelector('button') ?? null;

    it('renders the icon variant by default: icon only, translated accessible name, no text', () => {
      expect(closeButtonHost()).toBeTruthy();
      expect(innerButton()?.getAttribute('aria-label')).toBe('component.offcanvas.close');
      expect(innerButton()?.querySelector('ngx-decaf-icon')).toBeTruthy();
      // the icon renders its own span wrapper: "no text" is proven by the empty text content
      expect(innerButton()?.textContent?.trim()).toBe('');
    });

    it('renders the button variant as a text button without an icon', async () => {
      await set('closeButton', 'button');
      expect(innerButton()?.querySelector('ngx-decaf-icon')).toBeNull();
      expect(innerButton()?.textContent?.trim()).toBe('component.offcanvas.close');
      // the visible text names the button: no aria-label override
      expect(innerButton()?.getAttribute('aria-label')).toBeNull();
    });

    it('renders no close control with none and keeps the title header working', async () => {
      await set('closeButton', 'none');
      expect(closeButtonHost()).toBeNull();
      await set('title', 'No close');
      expect(fixture.nativeElement.querySelector('[id$="-title"]')).toBeTruthy();
    });

    it('hides the whole header when none is set with no title and no projected header', async () => {
      await set('closeButton', 'none');
      expect(fixture.nativeElement.querySelector('[id$="-title"]')).toBeNull();
      const header = fixture.nativeElement.querySelector('.dcf-offcanvas-header') as HTMLElement;
      expect(header.getAttribute('hidden')).toBe('');
    });

    it('lets closeButtonProps override the variant defaults', async () => {
      fixture.componentRef.setInput('closeButtonProps', {
        fill: 'solid',
        color: 'primary',
        size: 'default',
        icon: 'ti-plus',
        text: 'Fechar',
        ariaLabel: 'Custom close',
        className: 'hook-class',
      });
      fixture.detectChanges();
      await fixture.whenStable();

      expect(innerButton()?.getAttribute('aria-label')).toBe('Custom close');
      expect(innerButton()?.textContent?.trim()).toBe('Fechar');
      expect(fixture.nativeElement.querySelector('button.hook-class')).toBeTruthy();
      const icon = fixture.debugElement.query(By.directive(DcfIconComponent));
      expect((icon.componentInstance as DcfIconComponent).name()).toBe('ti-plus');
      const settings = (component as unknown as { closeSettings(): unknown }).closeSettings();
      expect(settings).toEqual({
        fill: 'solid',
        color: 'primary',
        size: 'default',
        icon: 'ti-plus',
        text: 'Fechar',
        ariaLabel: 'Custom close',
        className: 'hook-class',
      });
    });

    it('keeps closing through the rendered close control', async () => {
      await set('isOpen', true);
      innerButton()!.click();
      fixture.detectChanges();
      expect(component.isOpen()).toBe(false);
    });
  });

  it('DcfOffcanvasComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
})
