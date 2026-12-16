/**
 * @module harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component.spec
 * @summary Unit and contract coverage for {@link HarnessRewindConfirmComponent}
 * (SAA-4361 / SAA-4385): the fork/child/source facts, the running-turn note, the server
 * error, the prefilled message preview, the accept/dismiss intents, the dialog semantics,
 * initial focus and focus trap, Escape and backdrop dismissal, the busy lockout, every
 * `theme.ts` slot, the library action buttons and the dark palette reaction.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessRewindConfirmComponent } from '@decaf-ts/for-angular/harness-ui';
import { createTranslateStub, expectNoAxeViolations, harnessRoot } from '../../testing/harness-ui-testing';
import { harnessRewindConfirmTheme } from './theme';

type Fixture = ComponentFixture<HarnessRewindConfirmComponent>;

let mediaDark: WritableSignal<boolean>;

function providers(): Array<{ provide: unknown; useValue: unknown }> {
  mediaDark = signal(false);
  return [
    { provide: TranslateService, useValue: createTranslateStub() },
    {
      provide: NgxMediaService,
      useValue: {
        isDarkModeSignal: mediaDark,
        toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
          host.nativeElement.classList.toggle(name, enabled),
      },
    },
  ];
}

function mount(inputs: Record<string, unknown> = {}): Fixture {
  const fixture = TestBed.createComponent(HarnessRewindConfirmComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: Fixture): HTMLElement {
  return harnessRoot(fixture);
}

function byTestId<T extends HTMLElement = HTMLElement>(fixture: Fixture, testId: string): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function inner(fixture: Fixture, testId: string): HTMLButtonElement | null {
  return byTestId(fixture, testId)?.querySelector('button') ?? null;
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function expectSlotRendered(fixture: Fixture, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

describe('HarnessRewindConfirmComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessRewindConfirmComponent],
      providers: providers(),
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders nothing while closed', () => {
    const fixture = mount({ open: false });

    expect(byTestId(fixture, 'rewind-confirm')).toBeNull();
    expect(byTestId(fixture, 'rewind-confirm-backdrop')).toBeNull();
  });

  it('renders the dialog with fork, child, and source facts when open', () => {
    const fixture = mount({ open: true });

    const dialog = byTestId(fixture, 'rewind-confirm');
    expect(dialog).not.toBeNull();
    expect(dialog!.getAttribute('role')).toBe('dialog');
    expect(dialog!.getAttribute('aria-modal')).toBe('true');
    expect(dialog!.getAttribute('aria-labelledby')).toBeTruthy();
    expect(dialog!.getAttribute('aria-describedby')).toBeTruthy();

    const facts = normalize(root(fixture).querySelector('.rw-facts')?.textContent);
    expect(facts).toContain('Fork at');
    expect(facts).toContain('The completed turn boundary before this message');
    expect(facts).toContain('Child');
    expect(facts).toContain('A new session opens in place');
    expect(facts).toContain('Source');
    expect(facts).toContain('Archived but still readable');
  });

  it('renders the running note only while a turn is running', () => {
    const idle = mount({ open: true, running: false });
    expect(byTestId(idle, 'rewind-confirm-running')).toBeNull();

    const running = mount({ open: true, running: true });
    const note = byTestId(running, 'rewind-confirm-running');
    expect(note).not.toBeNull();
    expect(normalize(note!.textContent)).toContain('Running turn');
    expect(normalize(note!.textContent)).toContain('Cancelled before the fork');
  });

  it('renders the prefilled message preview', () => {
    const fixture = mount({ open: true, messagePreview: 'Retract my last ask' });

    const preview = byTestId(fixture, 'rewind-confirm-preview');
    expect(preview).not.toBeNull();
    expect(normalize(preview!.textContent)).toBe('Retract my last ask');
  });

  it('omits the preview when no message text is supplied', () => {
    const fixture = mount({ open: true, messagePreview: '' });
    expect(byTestId(fixture, 'rewind-confirm-preview')).toBeNull();
  });

  it('renders a server error as an alert', () => {
    const fixture = mount({ open: true, error: 'rewind failed: 409 conflict' });

    const error = byTestId(fixture, 'rewind-confirm-error');
    expect(error).not.toBeNull();
    expect(error!.getAttribute('role')).toBe('alert');
    expect(normalize(error!.textContent)).toBe('rewind failed: 409 conflict');
  });

  it('renders both actions through ngx-decaf-button with the danger confirm and busy binding', () => {
    const fixture = mount({ open: true });
    const actions = root(fixture).querySelectorAll('ngx-decaf-button');

    expect(actions).toHaveLength(2);
    expect(byTestId(fixture, 'rewind-confirm-accept')!.getAttribute('color')).toBe('danger');
    expect(inner(fixture, 'rewind-confirm-accept')?.disabled).toBe(false);
    expect(inner(fixture, 'rewind-confirm-cancel')?.disabled).toBe(false);

    const busy = mount({ open: true, busy: true });
    expect(inner(busy, 'rewind-confirm-accept')?.disabled).toBe(true);
    expect(inner(busy, 'rewind-confirm-cancel')?.disabled).toBe(true);
  });

  it('emits accept when the confirm button is clicked', () => {
    const fixture = mount({ open: true });
    const accepts: number[] = [];
    const dismisses: number[] = [];
    fixture.componentInstance.accept.subscribe(() => accepts.push(1));
    fixture.componentInstance.dismiss.subscribe(() => dismisses.push(1));

    inner(fixture, 'rewind-confirm-accept')!.click();

    expect(accepts).toHaveLength(1);
    expect(dismisses).toHaveLength(0);
  });

  it('emits dismiss when the cancel button is clicked', () => {
    const fixture = mount({ open: true });
    const accepts: number[] = [];
    const dismisses: number[] = [];
    fixture.componentInstance.accept.subscribe(() => accepts.push(1));
    fixture.componentInstance.dismiss.subscribe(() => dismisses.push(1));

    inner(fixture, 'rewind-confirm-cancel')!.click();

    expect(dismisses).toHaveLength(1);
    expect(accepts).toHaveLength(0);
  });

  it('emits exactly one intent for one activation, including a host-level click', () => {
    const fixture = mount({ open: true });
    const accepts: number[] = [];
    fixture.componentInstance.accept.subscribe(() => accepts.push(1));

    byTestId(fixture, 'rewind-confirm-accept')!.click();

    expect(accepts).toHaveLength(1);
  });

  it('cancels on Escape', () => {
    const fixture = mount({ open: true });
    const dismisses: number[] = [];
    fixture.componentInstance.dismiss.subscribe(() => dismisses.push(1));

    byTestId(fixture, 'rewind-confirm')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(dismisses).toHaveLength(1);
  });

  it('cancels when the backdrop is clicked while idle', () => {
    const fixture = mount({ open: true });
    const dismisses: number[] = [];
    fixture.componentInstance.dismiss.subscribe(() => dismisses.push(1));

    byTestId<HTMLButtonElement>(fixture, 'rewind-confirm-backdrop')!.click();

    expect(dismisses).toHaveLength(1);
  });

  it('disables both actions and ignores cancel intents while busy', () => {
    const fixture = mount({ open: true, busy: true });
    const dismisses: number[] = [];
    fixture.componentInstance.dismiss.subscribe(() => dismisses.push(1));

    expect(inner(fixture, 'rewind-confirm-cancel')?.disabled).toBe(true);
    expect(inner(fixture, 'rewind-confirm-accept')?.disabled).toBe(true);

    inner(fixture, 'rewind-confirm-cancel')!.click();
    byTestId<HTMLButtonElement>(fixture, 'rewind-confirm-backdrop')!.click();
    byTestId(fixture, 'rewind-confirm')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

    expect(dismisses).toHaveLength(0);
  });

  it('uses custom title, body, and button labels when supplied', () => {
    const fixture = mount({
      open: true,
      titleKey: '',
      titleFallback: 'Fork this conversation?',
      bodyKey: '',
      bodyFallback: 'Everything after this point moves to a child session.',
      confirmKey: '',
      confirmFallback: 'Fork now',
      cancelKey: '',
      cancelFallback: 'Keep going',
    });

    expect(normalize(root(fixture).querySelector('.rw-title')?.textContent)).toBe('Fork this conversation?');
    expect(normalize(root(fixture).querySelector('.rw-body p')?.textContent)).toBe(
      'Everything after this point moves to a child session.'
    );
    expect(normalize(inner(fixture, 'rewind-confirm-accept')?.textContent)).toBe('Fork now');
    expect(normalize(inner(fixture, 'rewind-confirm-cancel')?.textContent)).toBe('Keep going');
  });

  it('focuses Cancel on open and traps Tab in both directions', () => {
    const fixture = mount({ open: true });
    const cancel = inner(fixture, 'rewind-confirm-cancel')!;
    const accept = inner(fixture, 'rewind-confirm-accept')!;
    const dialog = byTestId(fixture, 'rewind-confirm')!;

    expect(document.activeElement).toBe(cancel);

    accept.focus();
    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(cancel);

    dialog.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    expect(document.activeElement).toBe(accept);
  });

  it('renders every theme slot through the DOM', () => {
    const fixture = mount({
      open: true,
      running: true,
      messagePreview: 'Retract my last ask',
      error: 'rewind failed',
    });

    expectSlotRendered(fixture, harnessRewindConfirmTheme.backdrop);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.dialog);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.title);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.body);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.facts);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.running);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.preview);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.error);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.actions);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.cancel);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.confirm);
    expectSlotRendered(fixture, harnessRewindConfirmTheme.focus);
  });

  it('implements IDecafComponent, keeps the selector and exposes both outputs', () => {
    const fixture = mount({ open: true, className: 'caller-class' });
    const component = fixture.componentInstance;
    for (const name of [
      'open',
      'busy',
      'running',
      'error',
      'messagePreview',
      'titleKey',
      'titleFallback',
      'bodyKey',
      'bodyFallback',
      'confirmKey',
      'confirmFallback',
      'cancelKey',
      'cancelFallback',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ] as const) {
      expect(isSignal(component[name])).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-rewind-confirm-/);
    expect(component.elementClass()).toContain('harness-rewind-confirm');
    expect(component.elementClass()).toContain('caller-class');
    expect(byTestId(fixture, 'rewind-confirm')!.classList.contains('caller-class')).toBe(true);

    const metadata = (
      HarnessRewindConfirmComponent as unknown as {
        ɵcmp: { selectors: string[][]; outputs: Record<string, string> };
      }
    ).ɵcmp;
    expect(metadata.selectors).toEqual([['ngx-decaf-harness-rewind-confirm']]);
    expect(Object.keys(metadata.outputs)).toEqual(
      expect.arrayContaining(['accept', 'dismiss', 'localeChange', 'refreshingChange'])
    );
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount({ open: true });
    mediaDark.set(true);
    fixture.detectChanges();
    expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(root(fixture).classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('keeps every aria association resolvable', () => {
    const fixture = mount({ open: true });
    const dialog = byTestId(fixture, 'rewind-confirm')!;
    const ids = new Set(Array.from(root(fixture).querySelectorAll<HTMLElement>('[id]')).map((element) => element.id));

    for (const attribute of ['aria-labelledby', 'aria-describedby']) {
      const target = dialog.getAttribute(attribute);
      expect(target, attribute).toBeTruthy();
      expect(ids.has(target as string), attribute).toBe(true);
    }
  });

  it('has no WCAG A/AA axe violations while open', async () => {
    const fixture = mount({
      open: true,
      running: true,
      messagePreview: 'Retract my last ask',
    });

    await expectNoAxeViolations(root(fixture));
  });
});
