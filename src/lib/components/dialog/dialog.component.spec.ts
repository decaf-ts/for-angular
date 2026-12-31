/**
 * @module lib/components/dialog/dialog.component.spec
 * @summary Contract coverage for {@link DcfDialogComponent}.
 * @description Ports the `harness-modal` contract spec to the library component: open, close and
 * layering, header/body/footer projection, size, fullscreen and resize, the `theme.ts` contract
 * (every slot through the DOM, every preset, fallbacks and the `theme` override) and the palette
 * tokens. Titles keep the check id of the source spec they prove.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Component, ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';

import { DcfAnimationDirective } from '../../directives/animation/animation.directive';
import { AngularEngineKeys } from '../../shared/constants';
import { NgxMediaService } from '../../services/media/media.service';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';
import { DcfDialogComponent } from './dialog.component';
import { dialogLayerCount, resetDialogLayers } from './dialog-layer-stack';
import type { DialogAnimation, DialogSize, IDialogTheme } from './theme';
import { dialogTheme as theme } from './theme';
import { dialogSectionTheme } from '../dialog-section/theme';

type PopoverElement = { showPopover?: () => void };

let mediaDark: WritableSignal<boolean>;
let showPopover: ReturnType<typeof vi.fn>;

/** Two sibling dialogs, the second opened from the first, plus the opener. */
@Component({
  imports: [DcfDialogComponent],
  template: `
    @if (openerPresent()) {
      <button data-testid="opener">open</button>
    }
    @if (firstPresent()) {
      <ngx-decaf-dialog data-testid="first" title="First" [(open)]="first" (closeEvent)="closed.push('first')">
        <button data-testid="inner">inner</button>
        <a href="#x" data-testid="last">last</a>
      </ngx-decaf-dialog>
    }
    <ngx-decaf-dialog data-testid="second" title="Second" [(open)]="second" (closeEvent)="closed.push('second')">
      <span data-dialog-autofocus data-testid="kit-host"><input data-testid="field" /></span>
    </ngx-decaf-dialog>
  `,
})
class StackHostComponent {
  readonly openerPresent = signal(true);
  readonly firstPresent = signal(true);
  readonly first = signal(false);
  readonly second = signal(false);
  readonly closed: string[] = [];
}

/** One dialog with every slot behind a switch. */
@Component({
  imports: [DcfDialogComponent],
  template: `
    <ngx-decaf-dialog
      [(open)]="open"
      title="Title"
      [size]="size()"
      contentClassName="caller-body"
      titleClassName="caller-title"
      [headless]="headless()"
      [bodySize]="bodySize()"
      [maxHeight]="maxHeight()"
      [theme]="theme()"
      [fullscreenToggle]="true"
      [resizable]="true"
      (closeEvent)="closed.push(1)"
    >
      <i dcfDialogTitleIcon data-testid="icon"></i>
      <button dcfDialogActions data-testid="action">act</button>
      @if (body()) {
        @if (nested()) {
          <p data-testid="content">content</p>
        }
      }
      @if (footer()) {
        <div dcfDialogFooter data-testid="foot">footer</div>
      }
    </ngx-decaf-dialog>
  `,
})
class SlotsHostComponent {
  readonly open = signal(true);
  readonly size = signal<DialogSize>('default');
  readonly bodySize = signal<'default' | 'blank'>('default');
  readonly maxHeight = signal<'inherit' | 'auto'>('inherit');
  readonly headless = signal(false);
  readonly body = signal(true);
  readonly nested = signal(true);
  readonly footer = signal(true);
  readonly theme = signal<Partial<IDialogTheme> | undefined>(undefined);
  readonly closed: number[] = [];
}

describe('DcfDialogComponent', () => {
  beforeEach(() => {
    resetDialogLayers();
    mediaDark = signal(false);
    // jsdom has no Popover API and no layout.
    showPopover = vi.fn();
    (HTMLElement.prototype as PopoverElement).showPopover = showPopover as unknown as () => void;
    vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: mediaDark,
            toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
              host.nativeElement.classList.toggle(name, enabled),
          },
        },
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      component: {
        dialog: { close: 'Close it', expand: 'Expand it', collapse: 'Collapse it', resize: 'Resize it' },
      },
    });
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
    delete (HTMLElement.prototype as PopoverElement).showPopover;
  });

  function render<T>(type: new () => T): ComponentFixture<T> {
    const fixture = TestBed.createComponent(type);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    return fixture;
  }

  function mount(inputs: Record<string, unknown> = {}): {
    fixture: ComponentFixture<DcfDialogComponent>;
    closed: () => number;
  } {
    const fixture = TestBed.createComponent(DcfDialogComponent);
    document.body.appendChild(fixture.nativeElement);
    let count = 0;
    fixture.componentInstance.closeEvent.subscribe(() => count++);
    for (const [key, value] of Object.entries({ open: true, title: 'Title', ...inputs })) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return { fixture, closed: () => count };
  }

  function byTestId<T extends HTMLElement = HTMLElement>(fixture: ComponentFixture<unknown>, testId: string): T | null {
    return (fixture.nativeElement as HTMLElement).querySelector<T>(`[data-testid="${testId}"]`);
  }

  function dialogOf(fixture: ComponentFixture<unknown>, scope = ''): HTMLElement | null {
    return (fixture.nativeElement as HTMLElement).querySelector(`${scope} [role="dialog"]`);
  }

  function overlayOf(fixture: ComponentFixture<unknown>): HTMLElement {
    return (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('[popover]')!;
  }

  function innerButton(fixture: ComponentFixture<unknown>, testId: string): HTMLButtonElement {
    return byTestId(fixture, testId)!.querySelector('button')!;
  }

  function press(
    key: string,
    init: KeyboardEventInit = {},
    target: EventTarget = document.activeElement!
  ): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
  }

  function expectClasses(element: Element | null, classes: string, present = true): void {
    for (const token of classes.split(/\s+/).filter(Boolean)) {
      expect(element?.classList.contains(token), `class ${token}`).toBe(present);
    }
  }

  /** Finds one rendered element carrying every token of a theme slot. */
  function expectSlotRendered(slot: string): void {
    const tokens = slot.split(/\s+/).filter(Boolean);
    const elements = Array.from((document.body as HTMLElement).querySelectorAll('*'));
    const found = elements.some((element) => tokens.every((token) => element.classList.contains(token)));
    expect(found, `theme slot not rendered: ${slot}`).toBe(true);
  }

  describe('open, close and layering', () => {
    it('[C1] renders no dialog while closed', () => {
      const { fixture } = mount({ open: false });
      expect(dialogOf(fixture)).toBeNull();
      expect(overlayOf(fixture)).toBeNull();
      expect(dialogLayerCount()).toBe(0);
    });

    it('[C2] renders one labelled modal dialog in a manual popover shown once', () => {
      const { fixture } = mount({ title: 'Settings' });
      const dialogs = (fixture.nativeElement as HTMLElement).querySelectorAll('[role="dialog"]');
      expect(dialogs.length).toBe(1);
      expect(dialogs[0].getAttribute('aria-modal')).toBe('true');
      expect(dialogs[0].getAttribute('aria-label')).toBe('Settings');
      expect(dialogs[0].closest('[popover="manual"]')).toBe(overlayOf(fixture));
      expect(showPopover).toHaveBeenCalledTimes(1);
      expect(showPopover.mock.contexts[0]).toBe(overlayOf(fixture));
      expectClasses(overlayOf(fixture), theme.overlay);
      expectClasses(dialogs[0], theme.dialog);
    });

    it('[C2] opens without the Popover API', () => {
      delete (HTMLElement.prototype as PopoverElement).showPopover;
      const { fixture } = mount();
      expect(document.activeElement).toBe(dialogOf(fixture));
    });

    it('[C2] leaves no native tooltip on the host for a static title', () => {
      const fixture = render(StackHostComponent);
      expect(byTestId(fixture, 'first')?.hasAttribute('title')).toBe(false);
    });

    it.each([
      ['the close button', (f: ComponentFixture<unknown>): void => innerButton(f, 'dialog-close').click()],
      ['Escape', (): void => void press('Escape')],
      ['Escape with focus outside the dialog', (): void => void press('Escape', {}, document.body)],
      ['a mask click', (f: ComponentFixture<unknown>): void => overlayOf(f).click()],
    ])('[C3] closes once with %s', (_name, act) => {
      const { fixture, closed } = mount();
      act(fixture);
      act(fixture);
      fixture.detectChanges();
      expect(fixture.componentInstance.open()).toBe(false);
      expect(closed()).toBe(1);
      expect(dialogOf(fixture)).toBeNull();
    });

    it('[C3] stays open on a click inside the dialog', () => {
      const { fixture, closed } = mount();
      dialogOf(fixture)!.click();
      expect(fixture.componentInstance.open()).toBe(true);
      expect(closed()).toBe(0);
    });

    it('[C3] emits nothing when the caller closes it', () => {
      const { fixture, closed } = mount();
      fixture.componentRef.setInput('open', false);
      fixture.detectChanges();
      expect(dialogOf(fixture)).toBeNull();
      expect(closed()).toBe(0);
    });

    it('[C4] ignores an Escape an inner control already handled', () => {
      const { fixture, closed } = mount();
      const dialog = dialogOf(fixture)!;
      dialog.addEventListener('keydown', (event) => event.preventDefault());
      press('Escape', {}, dialog);
      expect(fixture.componentInstance.open()).toBe(true);
      expect(closed()).toBe(0);
    });

    it('[C5] puts an ion-modal above itself and leaves Escape to it until it is dismissed', () => {
      const { closed } = mount();
      const dialog = document.body.appendChild(document.createElement('ion-modal'));
      showPopover.mockClear();
      dialog.dispatchEvent(new CustomEvent('ionModalWillPresent', { bubbles: true }));
      expect(dialog.getAttribute('popover')).toBe('manual');
      expect(showPopover.mock.contexts).toEqual([dialog]);
      press('Escape');
      expect(closed()).toBe(0);
      dialog.dispatchEvent(new CustomEvent('ionModalDidDismiss', { bubbles: true }));
      press('Escape');
      expect(closed()).toBe(1);
      dialog.remove();
    });

    it('[C3] stays open on Escape when closeOnEscape is off, and the close button still closes', () => {
      const { fixture, closed } = mount({ closeOnEscape: false });
      press('Escape');
      fixture.detectChanges();
      expect(fixture.componentInstance.open()).toBe(true);
      expect(closed()).toBe(0);
      innerButton(fixture, 'dialog-close').click();
      fixture.detectChanges();
      expect(fixture.componentInstance.open()).toBe(false);
      expect(closed()).toBe(1);
    });

    it('[C3] ignores the close button, Escape and the mask when closeDisabled is on', () => {
      const { fixture, closed } = mount({ closeDisabled: true });
      innerButton(fixture, 'dialog-close').click();
      press('Escape');
      overlayOf(fixture).click();
      fixture.detectChanges();
      expect(fixture.componentInstance.open()).toBe(true);
      expect(closed()).toBe(0);
      expect(dialogOf(fixture)).not.toBeNull();
    });

    it('[C5] closes only the dialog opened last on each Escape', () => {
      const fixture = render(StackHostComponent);
      // Opened in reverse DOM order, so the order of opening decides and not the order in the page.
      fixture.componentInstance.second.set(true);
      fixture.detectChanges();
      fixture.componentInstance.first.set(true);
      fixture.detectChanges();
      press('Escape');
      fixture.detectChanges();
      expect(fixture.componentInstance.first()).toBe(false);
      expect(fixture.componentInstance.second()).toBe(true);
      press('Escape');
      expect(fixture.componentInstance.second()).toBe(false);
      expect(fixture.componentInstance.closed).toEqual(['first', 'second']);
    });

    it('[C6] focuses the dialog, or the control of the marked element', () => {
      const fixture = render(StackHostComponent);
      fixture.componentInstance.first.set(true);
      fixture.detectChanges();
      expect(document.activeElement).toBe(dialogOf(fixture, '[data-testid="first"]'));

      fixture.componentInstance.second.set(true);
      fixture.detectChanges();
      expect(document.activeElement).toBe(byTestId(fixture, 'field'));
    });

    it('[C7] wraps Tab and Shift+Tab inside the topmost dialog', () => {
      const fixture = render(StackHostComponent);
      fixture.componentInstance.first.set(true);
      fixture.detectChanges();
      const close = innerButton(fixture, 'dialog-close');
      const last = byTestId(fixture, 'last')!;

      last.focus();
      expect(press('Tab').defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(close);
      expect(press('Tab', { shiftKey: true }).defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(last);

      byTestId(fixture, 'inner')!.focus();
      expect(press('Tab').defaultPrevented).toBe(false);

      byTestId(fixture, 'opener')!.focus();
      press('Tab');
      expect(document.activeElement).toBe(close);

      dialogOf(fixture)!.focus();
      press('Tab', { shiftKey: true });
      expect(document.activeElement).toBe(last);

      fixture.componentInstance.second.set(true);
      fixture.detectChanges();
      const field = byTestId(fixture, 'field')!;
      field.focus();
      press('Tab');
      expect(document.activeElement).toBe(innerButton(fixture, 'second'));
    });

    it('[C8] returns focus to the opener, and tolerates an opener that is gone', () => {
      const fixture = render(StackHostComponent);
      const opener = byTestId(fixture, 'opener')!;
      opener.focus();
      fixture.componentInstance.first.set(true);
      fixture.detectChanges();
      expect(document.activeElement).not.toBe(opener);
      press('Escape');
      fixture.detectChanges();
      expect(document.activeElement).toBe(opener);

      fixture.componentInstance.first.set(true);
      fixture.detectChanges();
      fixture.componentInstance.openerPresent.set(false);
      fixture.detectChanges();
      press('Escape');
      expect(() => fixture.detectChanges()).not.toThrow();
      expect(dialogOf(fixture)).toBeNull();
    });

    it('[C9] writes data-shortcut-modal only when asked', () => {
      const { fixture } = mount();
      expect(dialogOf(fixture)!.hasAttribute('data-shortcut-modal')).toBe(false);
      fixture.componentRef.setInput('shortcutModal', 'x');
      fixture.detectChanges();
      expect(dialogOf(fixture)!.getAttribute('data-shortcut-modal')).toBe('x');
    });

    it('[C10] blurs the backdrop by default and not when backdropBlur is false', () => {
      const { fixture } = mount();
      expect(theme.overlayBlur).toContain('backdrop-blur');
      expectClasses(overlayOf(fixture), theme.overlayBlur);
      fixture.componentRef.setInput('backdropBlur', false);
      fixture.detectChanges();
      expect(overlayOf(fixture).className).not.toContain('backdrop-blur');
    });

    it('animates the overlay through the dcfAnimation directive: slide-bottom scrim, fast in, slow out, surface preset', () => {
      const { fixture } = mount();
      const animationOf = (): DcfAnimationDirective =>
        fixture.debugElement.query(By.directive(DcfAnimationDirective)).injector.get(DcfAnimationDirective);
      const dir = animationOf();
      expect(isSignal(dir.animationSpeed)).toBe(true);
      expect(isSignal(dir.animationLeaveSpeed)).toBe(true);
      expect(dir.animationSpeed()).toBe('fast');
      expect(dir.animationLeaveSpeed()).toBe('slow');
      expect(dir.enterAnimation).toBe(
        'dcf-animation-slide-bottom-small dcf-animation-fast dcf-animation-child-slide-bottom-small'
      );
      expect(dir.leaveAnimation).toBe(
        'dcf-animation-slide-bottom-small dcf-animation-slow dcf-animation-reverse dcf-animation-child-slide-bottom-small'
      );

      fixture.componentRef.setInput('animation', 'fade');
      fixture.detectChanges();
      expect(animationOf().enterAnimation).toBe(
        'dcf-animation-slide-bottom-small dcf-animation-fast dcf-animation-child-fade'
      );

      fixture.componentRef.setInput('animation', 'scale');
      fixture.detectChanges();
      expect(animationOf().enterAnimation).toBe(
        'dcf-animation-slide-bottom-small dcf-animation-fast dcf-animation-child-scale'
      );

      fixture.componentRef.setInput('animation', 'bogus' as DialogAnimation);
      fixture.detectChanges();
      expect(animationOf().enterAnimation).toBe(
        'dcf-animation-slide-bottom-small dcf-animation-fast dcf-animation-child-slide-bottom-small'
      );
    });

    it('still closes at once without animations', () => {
      // jsdom has no Element.getAnimations: the browser holds the leaving overlay, this proves the removal.
      const fixture = render(StackHostComponent);
      fixture.componentInstance.first.set(true);
      fixture.detectChanges();
      fixture.componentInstance.first.set(false);
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).querySelector('[popover="manual"]')).toBeNull();
    });

    it('[C29] leaves the stack when destroyed while open', () => {
      const fixture = render(StackHostComponent);
      fixture.componentInstance.second.set(true);
      fixture.detectChanges();
      fixture.componentInstance.first.set(true);
      fixture.detectChanges();
      expect(dialogLayerCount()).toBe(2);

      fixture.componentInstance.firstPresent.set(false);
      fixture.detectChanges();
      expect(dialogLayerCount()).toBe(1);
      expect(fixture.componentInstance.closed).toEqual([]);
      press('Escape');
      fixture.detectChanges();
      expect(fixture.componentInstance.second()).toBe(false);
      expect(dialogLayerCount()).toBe(0);
    });

    it('[C31] exposes the IDecafComponent surface and follows the dark palette', () => {
      const { fixture } = mount({ className: 'caller-class' });
      const component = fixture.componentInstance;
      const surface = [
        component.className,
        component.uid,
        component.locale,
        component.refreshing,
        component.enableDarkMode,
      ];
      for (const member of surface) expect(isSignal(member)).toBe(true);
      expect(component.uid()).toMatch(/^dcf-dialog-/);
      expectClasses(dialogOf(fixture), 'caller-class');

      const host = fixture.nativeElement as HTMLElement;
      expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
      mediaDark.set(true);
      fixture.detectChanges();
      expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
      fixture.componentRef.setInput('enableDarkMode', false);
      fixture.detectChanges();
      expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
    });
  });

  describe('header, body and footer projection', () => {
    function isBefore(first: Element | null, second: Element | null): boolean {
      return !!(first!.compareDocumentPosition(second!) & Node.DOCUMENT_POSITION_FOLLOWING);
    }

    it('[C12] renders the title as the header h2, after the projected icon', () => {
      const fixture = render(SlotsHostComponent);
      const header = byTestId(fixture, 'dialog-header')!;
      const heading = header.querySelector('h2');
      expect(heading?.textContent?.trim()).toBe('Title');
      expectClasses(heading, `${theme.title} caller-title`);
      expect(header.contains(byTestId(fixture, 'icon'))).toBe(true);
      expect(isBefore(byTestId(fixture, 'icon'), heading)).toBe(true);
    });

    it('[C13] renders the projected actions before the fullscreen and close buttons', () => {
      const fixture = render(SlotsHostComponent);
      const buttons = Array.from(byTestId(fixture, 'dialog-controls')!.querySelectorAll('button'));
      expect(buttons).toEqual([
        byTestId(fixture, 'action'),
        innerButton(fixture, 'dialog-fullscreen'),
        innerButton(fixture, 'dialog-close'),
      ]);
    });

    it('[C14] renders the description only when it has text', () => {
      const { fixture } = mount({ description: 'More' });
      const description = byTestId(fixture, 'dialog-description');
      expect(description?.textContent?.trim()).toBe('More');
      expectClasses(description, theme.description);
      expect(isBefore((fixture.nativeElement as HTMLElement).querySelector('h2'), description)).toBe(true);
      expect(dialogOf(fixture)!.getAttribute('aria-describedby')).toBe(description!.id);
      for (const empty of [undefined, '']) {
        fixture.componentRef.setInput('description', empty);
        fixture.detectChanges();
        expect(byTestId(fixture, 'dialog-description')).toBeNull();
        expect(dialogOf(fixture)!.hasAttribute('aria-describedby')).toBe(false);
      }
    });

    it('[C15] renders the body region only while default content is projected', () => {
      expect(byTestId(mount().fixture, 'dialog-body')).toBeNull();

      const fixture = render(SlotsHostComponent);
      const body = byTestId(fixture, 'dialog-body');
      expect(body?.contains(byTestId(fixture, 'content'))).toBe(true);
      expectClasses(body, `${theme.body} caller-body`);

      for (const [set, present] of [
        [(): void => fixture.componentInstance.nested.set(false), false],
        [(): void => fixture.componentInstance.nested.set(true), true],
        [(): void => fixture.componentInstance.body.set(false), false],
        [(): void => fixture.componentInstance.body.set(true), true],
      ] as const) {
        set();
        fixture.detectChanges();
        expect(byTestId(fixture, 'dialog-body') !== null).toBe(present);
        expect(byTestId(fixture, 'content') !== null).toBe(present);
      }
    });

    it('[C16] renders the footer row after the body only while a footer is projected', () => {
      expect(byTestId(mount().fixture, 'dialog-footer')).toBeNull();

      const fixture = render(SlotsHostComponent);
      const footer = byTestId(fixture, 'dialog-footer');
      expect(footer?.contains(byTestId(fixture, 'foot'))).toBe(true);
      expectClasses(footer, theme.footer);
      expect(isBefore(byTestId(fixture, 'dialog-body'), footer)).toBe(true);

      fixture.componentInstance.footer.set(false);
      fixture.detectChanges();
      expect(byTestId(fixture, 'dialog-footer')).toBeNull();
      fixture.componentInstance.footer.set(true);
      fixture.detectChanges();
      expect(byTestId(fixture, 'dialog-footer')?.textContent?.trim()).toBe('footer');
    });

    it('[C16] puts the footer classes on the row and projects a class-less div inside it', () => {
      const fixture = render(SlotsHostComponent);
      const footer = byTestId(fixture, 'dialog-footer')!;
      expect(theme.footer).toContain('justify-end');
      expectClasses(footer, 'justify-end');
      const projected = byTestId(fixture, 'foot')!;
      expect(projected.parentElement).toBe(footer);
      expect(projected.getAttributeNames()).toContain('dcfdialogfooter');
      expect(projected.getAttribute('class')).toBeNull();
      expect(projected.textContent?.trim()).toBe('footer');
    });

    it('[C16] keeps the projected content across a close and reopen', () => {
      const fixture = render(SlotsHostComponent);
      const content = byTestId(fixture, 'content');
      fixture.componentInstance.open.set(false);
      fixture.detectChanges();
      expect(byTestId(fixture, 'content')).toBeNull();
      fixture.componentInstance.open.set(true);
      fixture.detectChanges();
      expect(byTestId(fixture, 'content')).toBe(content);
    });

    it('[C17] names the close button with the translation, or with closeLabel as given', () => {
      const { fixture } = mount();
      expect(innerButton(fixture, 'dialog-close').getAttribute('aria-label')).toBe('Close it');
      fixture.componentRef.setInput('closeLabel', 'Dismiss');
      fixture.detectChanges();
      expect(innerButton(fixture, 'dialog-close').getAttribute('aria-label')).toBe('Dismiss');
    });

    it('[C18] renders only the default content when headless, and still behaves as a modal', () => {
      const fixture = render(SlotsHostComponent);
      const host = fixture.componentInstance;
      host.open.set(false);
      host.headless.set(true);
      fixture.detectChanges();
      showPopover.mockClear();
      host.open.set(true);
      fixture.detectChanges();

      const dialog = dialogOf(fixture)!;
      expect(byTestId(fixture, 'content')?.parentElement).toBe(dialog);
      expect(dialog.querySelectorAll('*').length).toBe(1);
      expectClasses(dialog, theme.headless);
      for (const part of ['header', 'close', 'body', 'footer', 'resize-handle']) {
        expect(byTestId(fixture, `dialog-${part}`), part).toBeNull();
      }
      expect(dialog.getAttribute('aria-label')).toBe('Title');
      expect(showPopover).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(dialog);

      const handled = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      handled.preventDefault();
      dialog.dispatchEvent(handled);
      expect(host.open()).toBe(true);
      press('Escape');
      fixture.detectChanges();
      expect(host.open()).toBe(false);
      host.open.set(true);
      fixture.detectChanges();
      overlayOf(fixture).click();
      expect(host.open()).toBe(false);
      expect(host.closed.length).toBe(2);
      fixture.detectChanges();

      host.headless.set(false);
      host.open.set(true);
      fixture.detectChanges();
      expect(byTestId(fixture, 'dialog-body')?.contains(byTestId(fixture, 'content'))).toBe(true);
    });

    it('[C7] keeps focus on a dialog that has nothing to focus', () => {
      const { fixture } = mount({ headless: true });
      expect(press('Tab').defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(dialogOf(fixture));
    });
  });

  describe('size, fullscreen and resize', () => {
    const presets = Object.keys(theme.size) as DialogSize[];

    function rect(width: number, height: number): DOMRect {
      return { width, height } as DOMRect;
    }

    /** Give the dialog and the overlay the layout jsdom does not compute. */
    function layout(
      fixture: ComponentFixture<unknown>,
      { dialog = rect(500, 400), overlay = rect(1032, 732) }: { dialog?: DOMRect; overlay?: DOMRect } = {}
    ): void {
      const mask = overlayOf(fixture);
      vi.spyOn(dialogOf(fixture)!, 'getBoundingClientRect').mockReturnValue(dialog);
      Object.defineProperty(mask, 'clientWidth', { configurable: true, value: overlay.width });
      Object.defineProperty(mask, 'clientHeight', { configurable: true, value: overlay.height });
      mask.style.padding = '16px';
    }

    function pointer(
      fixture: ComponentFixture<unknown>,
      type: string,
      x = 0,
      y = 0,
      init: PointerEventInit = {}
    ): void {
      const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, ...init });
      Object.defineProperty(event, 'pointerId', { value: init.pointerId ?? 1 });
      byTestId(fixture, 'dialog-resize-handle')!.dispatchEvent(event);
      fixture.detectChanges();
    }

    function drag(fixture: ComponentFixture<unknown>, dx: number, dy: number): void {
      pointer(fixture, 'pointerdown', 10, 10);
      pointer(fixture, 'pointermove', 10 + dx, 10 + dy);
      pointer(fixture, 'pointerup', 10 + dx, 10 + dy);
    }

    function inlineSize(fixture: ComponentFixture<unknown>): [string, string] {
      const { width, height } = dialogOf(fixture)!.style;
      return [width, height];
    }

    it('[C21] applies the theme class of each preset, and the default one when unset', () => {
      const { fixture } = mount();
      expectClasses(dialogOf(fixture), theme.size.default);
      expect(presets).toEqual(['small', 'default', 'large', 'xlarge', 'expand', 'full']);
      expect(new Set(Object.values(theme.size)).size).toBe(6);
      for (const preset of presets) {
        fixture.componentRef.setInput('size', preset);
        fixture.detectChanges();
        expectClasses(dialogOf(fixture), theme.size[preset]);
      }
    });

    it('[C22] renders the fullscreen toggle on demand with its state and labels', () => {
      const { fixture } = mount();
      expect(byTestId(fixture, 'dialog-fullscreen')).toBeNull();
      fixture.componentRef.setInput('fullscreenToggle', true);
      fixture.detectChanges();
      const toggle = innerButton(fixture, 'dialog-fullscreen');
      expect([toggle.getAttribute('aria-pressed'), toggle.getAttribute('aria-label')]).toEqual(['false', 'Expand it']);
      toggle.click();
      fixture.detectChanges();
      expect([toggle.getAttribute('aria-pressed'), toggle.getAttribute('aria-label')]).toEqual(['true', 'Collapse it']);

      fixture.componentRef.setInput('expandLabel', 'Grow');
      fixture.componentRef.setInput('collapseLabel', 'Shrink');
      fixture.detectChanges();
      expect(toggle.getAttribute('aria-label')).toBe('Shrink');
      toggle.click();
      fixture.detectChanges();
      expect(toggle.getAttribute('aria-label')).toBe('Grow');
    });

    it('[C23] swaps the preset class for the fullscreen class and back', () => {
      const { fixture } = mount({ fullscreenToggle: true, size: 'large' });
      const toggle = innerButton(fixture, 'dialog-fullscreen');
      for (const fullscreen of [true, false]) {
        toggle.click();
        fixture.detectChanges();
        expect(toggle.getAttribute('aria-pressed')).toBe(String(fullscreen));
        expectClasses(dialogOf(fixture), theme.fullscreen, fullscreen);
        expectClasses(dialogOf(fixture), theme.size.large, !fullscreen);
        expectClasses(dialogOf(fixture), theme.windowed, !fullscreen);
        expectClasses(overlayOf(fixture), theme.overlayInset, !fullscreen);
      }
    });

    it('[C24] ignores the preset and the dragged size while fullscreen', () => {
      const { fixture } = mount({ fullscreenToggle: true, resizable: true });
      layout(fixture);
      drag(fixture, 100, 50);
      expect(inlineSize(fixture)).toEqual(['600px', '450px']);
      innerButton(fixture, 'dialog-fullscreen').click();
      fixture.detectChanges();
      expect(inlineSize(fixture)).toEqual(['', '']);
      expectClasses(dialogOf(fixture), theme.size.default, false);
      expectClasses(dialogOf(fixture), theme.fullscreen);
    });

    it('[C25] renders the resize handle only where a resize makes sense', () => {
      const { fixture } = mount({ fullscreenToggle: true });
      const hasHandle = (): boolean => byTestId(fixture, 'dialog-resize-handle') !== null;
      expect(hasHandle()).toBe(false);
      fixture.componentRef.setInput('resizable', true);
      fixture.detectChanges();
      expect(hasHandle()).toBe(true);
      expectClasses(byTestId(fixture, 'dialog-resize-handle'), theme.resizeHandle);
      innerButton(fixture, 'dialog-fullscreen').click();
      fixture.detectChanges();
      expect(hasHandle()).toBe(false);
      innerButton(fixture, 'dialog-fullscreen').click();
      fixture.componentRef.setInput('size', 'full');
      fixture.detectChanges();
      expect(hasHandle()).toBe(false);
      fixture.componentRef.setInput('size', 'default');
      fixture.componentRef.setInput('headless', true);
      fixture.detectChanges();
      expect(hasHandle()).toBe(false);
    });

    it.each([
      ['adds the distance', 100, 50, rect(1032, 732), ['600px', '450px']],
      [
        'stops at the minimum',
        -1000,
        -1000,
        rect(1032, 732),
        [`${theme.minSize.width}px`, `${theme.minSize.height}px`],
      ],
      ['stops at the overlay inner box', 5000, 5000, rect(1032, 732), ['1000px', '700px']],
      ['lets a smaller inner box win over the minimum', -1000, -1000, rect(232, 132), ['200px', '100px']],
    ])('[C26] %s on a drag', (_name, dx, dy, overlay, expected) => {
      const { fixture } = mount({ resizable: true });
      layout(fixture, { overlay });
      drag(fixture, dx, dy);
      expect(inlineSize(fixture)).toEqual(expected);
      expectClasses(dialogOf(fixture), theme.resized);
      expectClasses(dialogOf(fixture), theme.size.default, false);
    });

    it('[C26] ignores other pointers and secondary buttons', () => {
      const { fixture } = mount({ resizable: true });
      layout(fixture);
      pointer(fixture, 'pointerdown', 0, 0, { button: 2 });
      pointer(fixture, 'pointermove', 100, 50);
      expect(inlineSize(fixture)).toEqual(['', '']);
      pointer(fixture, 'pointerdown');
      pointer(fixture, 'pointermove', 100, 50, { pointerId: 2 });
      expect(inlineSize(fixture)).toEqual(['', '']);
    });

    it.each(['pointerup', 'pointercancel'])('[C27] marks the drag until %s', (end) => {
      const { fixture } = mount({ resizable: true });
      layout(fixture);
      const dialog = dialogOf(fixture)!;
      expect(dialog.hasAttribute('data-resizing')).toBe(false);
      pointer(fixture, 'pointerdown');
      expect(dialog.hasAttribute('data-resizing')).toBe(true);
      pointer(fixture, 'pointermove', 10, 10);
      expect(dialog.hasAttribute('data-resizing')).toBe(true);
      pointer(fixture, end, 10, 10);
      expect(dialog.hasAttribute('data-resizing')).toBe(false);
      pointer(fixture, 'pointermove', 90, 90);
      expect(inlineSize(fixture)).toEqual(['510px', '410px']);
    });

    it.each([
      ['fullscreen', (f: ComponentFixture<DcfDialogComponent>): void => f.componentInstance.handleToggleFullscreen()],
      ['size="full"', (f: ComponentFixture<DcfDialogComponent>): void => f.componentRef.setInput('size', 'full')],
      ['resizable off', (f: ComponentFixture<DcfDialogComponent>): void => f.componentRef.setInput('resizable', false)],
      ['headless', (f: ComponentFixture<DcfDialogComponent>): void => f.componentRef.setInput('headless', true)],
    ])('[C27] ends a drag whose handle is removed by %s, and accepts the next one', (_name, interrupt) => {
      const { fixture } = mount({ resizable: true });
      layout(fixture);
      pointer(fixture, 'pointerdown');
      pointer(fixture, 'pointermove', 20, 20);
      interrupt(fixture);
      fixture.detectChanges();
      expect(byTestId(fixture, 'dialog-resize-handle')).toBeNull();
      expect(dialogOf(fixture)!.hasAttribute('data-resizing')).toBe(false);

      // The release never reached the removed handle.
      fixture.componentInstance.fullscreen.set(false);
      fixture.componentRef.setInput('size', 'default');
      fixture.componentRef.setInput('resizable', true);
      fixture.componentRef.setInput('headless', false);
      fixture.detectChanges();
      expect(dialogOf(fixture)!.hasAttribute('data-resizing')).toBe(false);
      pointer(fixture, 'pointermove', 90, 90);
      expect(inlineSize(fixture)).toEqual(['520px', '420px']);

      pointer(fixture, 'pointerdown', 10, 10, { pointerId: 2 });
      expect(dialogOf(fixture)!.hasAttribute('data-resizing')).toBe(true);
      pointer(fixture, 'pointermove', 90, 60, { pointerId: 2 });
      pointer(fixture, 'pointerup', 90, 60, { pointerId: 2 });
      expect(inlineSize(fixture)).toEqual(['580px', '450px']);
      expect(dialogOf(fixture)!.hasAttribute('data-resizing')).toBe(false);
    });

    it('[C30] stays open when a drag is released over the mask', () => {
      const { fixture, closed } = mount({ resizable: true });
      layout(fixture);
      drag(fixture, 100, 50);
      // The browser dispatches the click on the common ancestor of press and release: the mask.
      overlayOf(fixture).click();
      expect(fixture.componentInstance.open()).toBe(true);
      expect(closed()).toBe(0);

      overlayOf(fixture).dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      overlayOf(fixture).click();
      expect(closed()).toBe(1);
    });

    it('[C11] reopens windowed and at the preset size', () => {
      const { fixture } = mount({ fullscreenToggle: true, resizable: true });
      layout(fixture);
      drag(fixture, 100, 50);
      innerButton(fixture, 'dialog-fullscreen').click();
      fixture.detectChanges();
      press('Escape');
      fixture.detectChanges();
      fixture.componentRef.setInput('open', false);
      fixture.detectChanges();
      fixture.componentRef.setInput('open', true);
      fixture.detectChanges();
      expect(innerButton(fixture, 'dialog-fullscreen').getAttribute('aria-pressed')).toBe('false');
      expectClasses(dialogOf(fixture), theme.size.default);
      expect(inlineSize(fixture)).toEqual(['', '']);
      expect(dialogOf(fixture)!.hasAttribute('data-resizing')).toBe(false);
    });

    describe('resize by keyboard', () => {
      function handleOf(fixture: ComponentFixture<unknown>): HTMLElement {
        return byTestId(fixture, 'dialog-resize-handle')!;
      }

      function resizeKey(fixture: ComponentFixture<unknown>, key: string, init: KeyboardEventInit = {}): KeyboardEvent {
        const event = press(key, init, handleOf(fixture));
        fixture.detectChanges();
        return event;
      }

      it('exposes the handle as a named, focusable separator with its value', () => {
        const { fixture } = mount({ resizable: true });
        layout(fixture);
        const handle = handleOf(fixture);
        handle.focus();
        fixture.detectChanges();
        expect(document.activeElement).toBe(handle);
        const attributes = ['role', 'aria-hidden', 'aria-label', 'aria-valuenow', 'aria-valuemin', 'aria-valuemax'];
        expect(attributes.map((name) => handle.getAttribute(name))).toEqual([
          'separator',
          null,
          'Resize it',
          '500',
          String(theme.minSize.width),
          '1000',
        ]);
        expect(handle.getAttribute('aria-valuetext')).toBe('500 × 400');
        expect(theme.resizeHandle).toContain('focus-visible:outline-');
        resizeKey(fixture, 'ArrowRight');
        expect(handle.getAttribute('aria-valuenow')).toBe('516');
        expect(handle.getAttribute('aria-valuetext')).toBe('516 × 400');
      });

      it.each([
        ['ArrowRight', 1, 0],
        ['ArrowLeft', -1, 0],
        ['ArrowDown', 0, 1],
        ['ArrowUp', 0, -1],
      ])('resizes one step with %s and a larger one with Shift', (key, x, y) => {
        const { fixture } = mount({ resizable: true });
        layout(fixture);
        expect(resizeKey(fixture, key).defaultPrevented).toBe(true);
        expect(inlineSize(fixture)).toEqual([`${500 + 16 * x}px`, `${400 + 16 * y}px`]);
        resizeKey(fixture, key, { shiftKey: true });
        expect(inlineSize(fixture)).toEqual([`${500 + 80 * x}px`, `${400 + 80 * y}px`]);
      });

      it('stops at the same limits as the drag', () => {
        const { fixture } = mount({ resizable: true });
        layout(fixture);
        for (let i = 0; i < 20; i++) resizeKey(fixture, 'ArrowRight', { shiftKey: true });
        for (let i = 0; i < 20; i++) resizeKey(fixture, 'ArrowDown', { shiftKey: true });
        expect(inlineSize(fixture)).toEqual(['1000px', '700px']);
        resizeKey(fixture, 'ArrowLeft');
        expect(inlineSize(fixture)).toEqual(['984px', '700px']);
        for (let i = 0; i < 20; i++) resizeKey(fixture, 'ArrowLeft', { shiftKey: true });
        for (let i = 0; i < 20; i++) resizeKey(fixture, 'ArrowUp', { shiftKey: true });
        expect(inlineSize(fixture)).toEqual([`${theme.minSize.width}px`, `${theme.minSize.height}px`]);
      });

      it('keeps the fraction of the other axis, and announces whole pixels', () => {
        const { fixture } = mount({ resizable: true });
        layout(fixture, { dialog: rect(500, 236.4375) });
        resizeKey(fixture, 'ArrowRight');
        expect(inlineSize(fixture)).toEqual(['516px', '236.4375px']);
        expect(handleOf(fixture).getAttribute('aria-valuetext')).toBe('516 × 236');
      });

      it('adds up key presses that arrive before a render', () => {
        const { fixture } = mount({ resizable: true });
        layout(fixture);
        press('ArrowRight', {}, handleOf(fixture));
        press('ArrowRight', {}, handleOf(fixture));
        fixture.detectChanges();
        expect(inlineSize(fixture)[0]).toBe('532px');
      });

      it('leaves other keys, browser shortcuts and a running drag alone', () => {
        const { fixture } = mount({ resizable: true });
        layout(fixture);
        for (const [key, init] of [
          ['Enter', {}],
          ['ArrowRight', { altKey: true }],
          ['ArrowRight', { ctrlKey: true }],
          ['ArrowRight', { metaKey: true }],
        ] as const) {
          expect(resizeKey(fixture, key, init).defaultPrevented).toBe(false);
        }
        pointer(fixture, 'pointerdown');
        resizeKey(fixture, 'ArrowRight');
        expect(inlineSize(fixture)).toEqual(['', '']);
      });

      it('is the last Tab stop, and none when the handle is not rendered', () => {
        const { fixture } = mount({ resizable: true, fullscreenToggle: true });
        const toggle = innerButton(fixture, 'dialog-fullscreen');
        handleOf(fixture).focus();
        press('Tab');
        expect(document.activeElement).toBe(toggle);
        press('Tab', { shiftKey: true });
        expect(document.activeElement).toBe(handleOf(fixture));

        toggle.click();
        fixture.detectChanges();
        expect(dialogOf(fixture)!.querySelector('[role="separator"]')).toBeNull();
        toggle.focus();
        press('Tab', { shiftKey: true });
        expect(document.activeElement).toBe(innerButton(fixture, 'dialog-close'));
      });
    });
  });

  describe('theme contract', () => {
    it('renders every theme class slot through the DOM', () => {
      const fixture = render(SlotsHostComponent);
      const mask = overlayOf(fixture);
      expectSlotRendered(theme.overlay);
      expectSlotRendered(theme.overlayInset);
      expectSlotRendered(theme.overlayBlur);
      expectClasses(mask, `${theme.overlay} ${theme.overlayInset} ${theme.overlayBlur}`);
      for (const slot of [
        theme.dialog,
        theme.windowed,
        theme.size.default,
        theme.heightCap.default,
        theme.framed,
        theme.header,
        theme.heading,
        theme.titleRow,
        theme.title,
        theme.controls,
        theme.body,
        theme.footer,
        theme.resizeHandle,
      ]) {
        expectSlotRendered(slot);
      }
      expectClasses(
        dialogOf(fixture),
        `${theme.dialog} ${theme.windowed} ${theme.size.default} ${theme.heightCap.default} ${theme.framed}`
      );
      expectClasses(byTestId(fixture, 'dialog-header'), theme.header);
      expectClasses(byTestId(fixture, 'dialog-header')!.firstElementChild, theme.heading);
      expectClasses(byTestId(fixture, 'dialog-header')!.querySelector('h2')!.parentElement, theme.titleRow);
      expectClasses(byTestId(fixture, 'dialog-controls'), theme.controls);
      expectClasses(innerButton(fixture, 'dialog-close'), theme.iconButton);
      expectClasses(innerButton(fixture, 'dialog-fullscreen'), theme.iconButton);
      expectClasses(byTestId(fixture, 'dialog-body'), theme.body);
      expectClasses(byTestId(fixture, 'dialog-footer'), theme.footer);
      expectClasses(byTestId(fixture, 'dialog-resize-handle'), theme.resizeHandle);
    });

    it('renders the blank body and height cap slots', () => {
      const fixture = render(SlotsHostComponent);
      fixture.componentInstance.bodySize.set('blank');
      fixture.detectChanges();
      expectSlotRendered(theme.framedBlank);
      expectSlotRendered(theme.bodyBlank);
      expectClasses(dialogOf(fixture), theme.framedBlank);
      expectClasses(dialogOf(fixture), 'gap-4 p-5', false);
      expectClasses(byTestId(fixture, 'dialog-body'), theme.bodyBlank);
      expectClasses(byTestId(fixture, 'dialog-body'), '-mx-5 px-5', false);

      fixture.componentInstance.maxHeight.set('auto');
      fixture.detectChanges();
      expectSlotRendered(theme.uncapped);
      expectClasses(dialogOf(fixture), theme.uncapped);
      expectClasses(dialogOf(fixture), theme.heightCap.default, false);

      fixture.componentInstance.maxHeight.set('inherit');
      fixture.componentInstance.bodySize.set('default');
      fixture.detectChanges();
      expectClasses(dialogOf(fixture), theme.heightCap.default);
      expectClasses(dialogOf(fixture), theme.framed);
      expectClasses(byTestId(fixture, 'dialog-body'), theme.body);
    });

    it('caps the height by the preset, and uncaps it with maxHeight auto, fullscreen and a resize', () => {
      const { fixture } = mount({ resizable: true, fullscreenToggle: true });
      for (const preset of Object.keys(theme.heightCap) as DialogSize[]) {
        fixture.componentRef.setInput('size', preset);
        fixture.detectChanges();
        expectClasses(dialogOf(fixture), theme.heightCap[preset]);
        expectClasses(dialogOf(fixture), theme.uncapped, preset === 'full');
      }
      fixture.componentRef.setInput('size', 'large');
      fixture.componentRef.setInput('maxHeight', 'auto');
      fixture.detectChanges();
      expectClasses(dialogOf(fixture), theme.uncapped);
      expectClasses(dialogOf(fixture), theme.heightCap.large, false);

      fixture.componentRef.setInput('maxHeight', 'inherit');
      fixture.detectChanges();
      expectClasses(dialogOf(fixture), theme.heightCap.large);
      innerButton(fixture, 'dialog-fullscreen').click();
      fixture.detectChanges();
      expectClasses(dialogOf(fixture), theme.uncapped);
      innerButton(fixture, 'dialog-fullscreen').click();
      fixture.detectChanges();
      expectClasses(dialogOf(fixture), theme.heightCap.large);

      const mask = overlayOf(fixture);
      vi.spyOn(dialogOf(fixture)!, 'getBoundingClientRect').mockReturnValue({ width: 500, height: 400 } as DOMRect);
      Object.defineProperty(mask, 'clientWidth', { configurable: true, value: 1032 });
      Object.defineProperty(mask, 'clientHeight', { configurable: true, value: 732 });
      mask.style.padding = '16px';
      const event = (type: string, x: number, y: number): MouseEvent => {
        const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y });
        Object.defineProperty(e, 'pointerId', { value: 1 });
        return e;
      };
      const handle = byTestId(fixture, 'dialog-resize-handle')!;
      handle.dispatchEvent(event('pointerdown', 10, 10));
      handle.dispatchEvent(event('pointermove', 60, 40));
      handle.dispatchEvent(event('pointerup', 60, 40));
      fixture.detectChanges();
      expectClasses(dialogOf(fixture), theme.uncapped);
      expectClasses(dialogOf(fixture), theme.heightCap.large, false);
    });

    it('renders the description, headless and fullscreen slots', () => {
      const { fixture } = mount({ description: 'More' });
      expectSlotRendered(theme.description);
      expectClasses(byTestId(fixture, 'dialog-description'), theme.description);
      fixture.componentRef.setInput('fullscreenToggle', true);
      fixture.detectChanges();
      innerButton(fixture, 'dialog-fullscreen').click();
      fixture.detectChanges();
      expectSlotRendered(theme.fullscreen);
      expectClasses(dialogOf(fixture), theme.fullscreen);
      fixture.componentRef.setInput('fullscreenToggle', false);
      fixture.componentRef.setInput('headless', true);
      fixture.detectChanges();
      expectSlotRendered(theme.headless);
      expectClasses(dialogOf(fixture), theme.headless);
    });

    it('renders every preset class and the resized slot after a resize', () => {
      const { fixture } = mount({ resizable: true });
      for (const preset of Object.keys(theme.size) as DialogSize[]) {
        fixture.componentRef.setInput('size', preset);
        fixture.detectChanges();
        expectClasses(dialogOf(fixture), theme.size[preset]);
      }
      fixture.componentRef.setInput('size', 'default');
      fixture.detectChanges();
      const mask = overlayOf(fixture);
      vi.spyOn(dialogOf(fixture)!, 'getBoundingClientRect').mockReturnValue({ width: 500, height: 400 } as DOMRect);
      Object.defineProperty(mask, 'clientWidth', { configurable: true, value: 1032 });
      Object.defineProperty(mask, 'clientHeight', { configurable: true, value: 732 });
      mask.style.padding = '16px';
      const event = (type: string, x: number, y: number): MouseEvent => {
        const e = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y });
        Object.defineProperty(e, 'pointerId', { value: 1 });
        return e;
      };
      const handle = byTestId(fixture, 'dialog-resize-handle')!;
      handle.dispatchEvent(event('pointerdown', 10, 10));
      handle.dispatchEvent(event('pointermove', 60, 40));
      handle.dispatchEvent(event('pointerup', 60, 40));
      fixture.detectChanges();
      expectSlotRendered(theme.resized);
      expectClasses(dialogOf(fixture), theme.resized);
      expectClasses(dialogOf(fixture), theme.size.default, false);
    });

    it('exposes the theme input as a signal and merges one level over the defaults', () => {
      const { fixture } = mount({ resizable: true, description: 'More' });
      expect(isSignal(fixture.componentInstance.theme)).toBe(true);
      expectThemeOverrideRendered(fixture);
    });

    it('applies a partial theme override to projected slots, keeping sibling defaults', () => {
      const fixture = render(SlotsHostComponent);
      fixture.componentInstance.theme.set({ body: 'probe-body', footer: 'probe-footer' });
      fixture.detectChanges();
      expect(byTestId(fixture, 'dialog-body')!.classList.contains('probe-body')).toBe(true);
      expect(byTestId(fixture, 'dialog-footer')!.classList.contains('probe-footer')).toBe(true);
      expectClasses(dialogOf(fixture), `${theme.dialog} ${theme.windowed} ${theme.size.default}`);

      // One-level merge: overriding one key of the `size` map keeps its siblings. The public
      // `theme` input is a shallow `Partial<IDialogTheme>`, so the partial nested map is cast.
      fixture.componentInstance.theme.set({ size: { small: 'probe-small' } } as unknown as Partial<IDialogTheme>);
      fixture.componentInstance.size.set('small');
      fixture.detectChanges();
      expectClasses(dialogOf(fixture), 'probe-small');
      fixture.componentInstance.size.set('large');
      fixture.detectChanges();
      expectClasses(dialogOf(fixture), theme.size.large);
      expectClasses(dialogOf(fixture), 'probe-small', false);
      fixture.componentInstance.size.set('default');
      fixture.detectChanges();
      expectClasses(dialogOf(fixture), theme.size.default);

      fixture.componentInstance.theme.set(undefined);
      fixture.detectChanges();
      expect(byTestId(fixture, 'dialog-body')!.classList.contains('probe-body')).toBe(false);
      expectClasses(byTestId(fixture, 'dialog-body'), theme.body);
      expectClasses(byTestId(fixture, 'dialog-footer'), theme.footer);
    });

    it('[C28] pairs every colour utility with its dark variant or a palette token', () => {
      const slots = [theme, dialogSectionTheme].flatMap((map) =>
        Object.values(map).flatMap((slot) =>
          typeof slot === 'string' ? [slot] : typeof slot === 'object' ? Object.values(slot) : []
        )
      );
      const colour =
        /^(bg|text|border|ring|outline|shadow|fill|stroke|from|via|to|divide|decoration|caret|accent|placeholder)-(\[.+\]|\(.+\)|white|black|(?:[a-z]+-)*[a-z]+-\d{2,3})(?:\/.+)?$/;
      const scrim = 'bg-gray-900/50';
      let checked = 0;
      for (const slot of slots.filter((value): value is string => typeof value === 'string')) {
        const tokens = slot.split(' ');
        for (const token of tokens.filter((value) => !value.includes('dark:'))) {
          if (token === scrim) continue;
          const [, utility, value] = colour.exec(token.replace(/^(?:[a-z-]+:)+/, '')) ?? [];
          if (!utility) continue;
          checked++;
          const paired = tokens.some((other) => other.startsWith('dark:') && other.includes(`${utility}-`));
          expect(value.includes('var(--dcf-') || paired, token).toBe(true);
        }
      }
      expect(checked).toBeGreaterThan(3);
    });
  });
});
