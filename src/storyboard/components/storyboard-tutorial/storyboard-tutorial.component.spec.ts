/**
 * @module module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component.spec
 * @description Component spec for the storyboard tutorial host.
 * @summary Covers interaction blocking/whitelisting, pluggable strategy swap and
 * the start/step/finish lifecycle including navigation survival and the
 * sessionStorage restore path.
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { BadRequestError } from '@decaf-ts/db-decorators';
import { NgxTranslateService } from '@decaf-ts/for-angular';
import { DcfStoryboardTutorialComponent } from './storyboard-tutorial.component';
import { StoryboardTutorialService } from './storyboard-tutorial.service';
import { BubbleMessageStrategy } from './storyboard-tutorial.message';
import { TUTORIAL_BUBBLE_CLASS, TUTORIAL_SPOTLIGHT_CLASS, TUTORIAL_SPOTLIGHT_HINT_CLASS } from './theme';
import { FadeFocusStrategy, HighlightFocusStrategy, SpotlightFocusStrategy } from './storyboard-tutorial.focus';
import {
  TUTORIAL_ACTIVE_CLASS,
  TUTORIAL_FADE_CLASS,
  TUTORIAL_FADE_TARGET_CLASS,
  TUTORIAL_HIGHLIGHT_CLASS,
  TUTORIAL_HIGHLIGHT_TARGET_CLASS,
} from './theme';
import {
  StoryboardTutorialScenario,
  StoryboardTutorialState,
  TUTORIAL_BLUR_LAYER_ATTRIBUTE,
  TUTORIAL_BLUR_PANEL_ATTRIBUTE,
  TUTORIAL_STORAGE_KEY,
  TUTORIAL_WHITELIST_ATTRIBUTE,
  TutorialFocusContext,
  TutorialFocusStrategy,
  TutorialMessageContext,
  TutorialMessageStrategy,
} from './storyboard-tutorial.types';

type Ctx = Record<string, unknown>;

class SpyFocusStrategy implements TutorialFocusStrategy<Ctx> {
  readonly name: string;
  readonly apply = vi.fn();
  readonly clear = vi.fn();

  constructor(name: string) {
    this.name = name;
  }
}

class SpyMessageStrategy implements TutorialMessageStrategy<Ctx> {
  readonly name: string;
  readonly render = vi.fn();
  readonly clear = vi.fn();

  constructor(name: string) {
    this.name = name;
  }
}

function makeTarget(id: string): HTMLElement {
  const target = document.createElement('button');
  target.id = id;
  target.className = 'spec-target';
  vi.spyOn(target, 'getBoundingClientRect').mockReturnValue({
    left: 10,
    top: 20,
    right: 110,
    bottom: 70,
    width: 100,
    height: 50,
    x: 10,
    y: 20,
    toJSON: () => ({}),
  } as DOMRect);
  document.body.appendChild(target);
  return target;
}

function dispatchKeydown(target: EventTarget): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

describe('DcfStoryboardTutorialComponent', () => {
  let fixture: ComponentFixture<DcfStoryboardTutorialComponent>;
  let component: DcfStoryboardTutorialComponent;

  async function boot(
    scenario: StoryboardTutorialScenario<Ctx>,
    options: {
      autoStart?: boolean;
      focusStrategy?: TutorialFocusStrategy<Ctx>;
      messageStrategy?: TutorialMessageStrategy<Ctx>;
    } = {}
  ): Promise<void> {
    fixture = TestBed.createComponent(DcfStoryboardTutorialComponent);
    component = fixture.componentInstance;
    if (options.focusStrategy) fixture.componentRef.setInput('focusStrategy', options.focusStrategy);
    if (options.messageStrategy) fixture.componentRef.setInput('messageStrategy', options.messageStrategy);
    fixture.componentRef.setInput('scenario', scenario);
    fixture.componentRef.setInput('autoStart', options.autoStart ?? true);
    fixture.componentRef.setInput('persist', false);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfStoryboardTutorialComponent],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();
  });

  beforeEach(async () => {
    sessionStorage.clear();
  });

  afterEach(() => {
    document.querySelectorAll('.spec-target').forEach((element) => element.remove());
    sessionStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(DcfStoryboardTutorialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('resolves the hint text from the catalog', async () => {
    TestBed.overrideProvider(NgxTranslateService, {
      useValue: {
        instant: (key: string): string => (key === 'component.storyboard_tutorial.hint_click' ? 'Clique aqui' : key),
      },
    });
    makeTarget('hint-catalog');
    await boot(
      { id: 'hint-catalog', steps: [{ id: 's1', whitelist: ['#hint-catalog'], action: { type: 'click' } }] },
      { focusStrategy: new SpotlightFocusStrategy<Ctx>() }
    );

    const hint = document.querySelector(`.${TUTORIAL_SPOTLIGHT_HINT_CLASS}`) as HTMLElement;
    expect(hint?.textContent).toBe('Clique aqui');
  });

  it('falls back to the English hint when the catalog has no value', async () => {
    makeTarget('hint-fallback');
    await boot(
      { id: 'hint-fallback', steps: [{ id: 's1', whitelist: ['#hint-fallback'], action: { type: 'click' } }] },
      { focusStrategy: new SpotlightFocusStrategy<Ctx>() }
    );

    const hint = document.querySelector(`.${TUTORIAL_SPOTLIGHT_HINT_CLASS}`) as HTMLElement;
    expect(hint?.textContent).toBe('Click here');
  });

  describe('viewport overlay lifecycle', () => {
    for (const stop of ['end', 'abort', 'complete', 'destroy'] as const) {
      it(`escapes contained ancestors and restores its location on ${stop}`, async () => {
        await boot({ id: `portal-${stop}`, steps: [{ id: 'name' }] }, { autoStart: false });
        const host = fixture.nativeElement as HTMLElement;
        const parent = document.createElement('div');
        parent.style.contain = 'strict';
        document.body.appendChild(parent);
        parent.appendChild(host);
        const sibling = document.createElement('span');
        parent.appendChild(sibling);
        try {
          component.start();
          fixture.detectChanges();
          await fixture.whenStable();
          expect(host.parentNode).toBe(document.body);
          expect(parent.contains(host)).toBe(false);
          expect(host.querySelector(`.${TUTORIAL_BUBBLE_CLASS}`)).not.toBeNull();

          if (stop === 'destroy') fixture.destroy();
          else {
            if (stop === 'complete') await component.next();
            else component[stop]();
            fixture.detectChanges();
            await fixture.whenStable();
          }
          expect(host.parentNode).toBe(parent);
          expect(host.nextSibling).toBe(sibling);
          expect(host.querySelector(`.${TUTORIAL_BUBBLE_CLASS}`)).toBeNull();
          expect(parent.childNodes.length).toBe(2);
          expect(document.body.contains(host)).toBe(true);

          if (stop !== 'destroy') {
            component.start();
            fixture.detectChanges();
            await fixture.whenStable();
            expect(host.parentNode).toBe(document.body);
            fixture.destroy();
            expect(host.parentNode).toBe(parent);
            expect(parent.childNodes.length).toBe(2);
          }
        } finally {
          fixture.destroy();
          parent.remove();
        }
        expect(document.body.contains(host)).toBe(false);
      });
    }

    it('keeps bottom and top bubbles aligned with viewport target coordinates', async () => {
      makeTarget('portal-anchor');
      await boot({
        id: 'portal-placement',
        steps: [
          { id: 'name', target: '#portal-anchor', placement: 'bottom' },
          { id: 'confirm', target: '#portal-anchor', placement: 'top' },
        ],
      });
      const bubble = () => fixture.nativeElement.querySelector(`.${TUTORIAL_BUBBLE_CLASS}`) as HTMLElement;
      expect(fixture.nativeElement.parentNode).toBe(document.body);
      expect(bubble().style.left).toBe('10px');
      expect(bubble().style.top).toBe('82px');
      await component.next();
      fixture.detectChanges();
      await fixture.whenStable();
      expect(bubble().style.left).toBe('10px');
      expect(bubble().style.top).toBe('8px');
      expect(bubble().style.transform).toBe('translateY(-100%)');
    });

    it('styles the rendered primary button and highlight with the defined primary token', async () => {
      await boot({ id: 'primary-token', steps: [{ id: 's1' }] });
      const button = fixture.nativeElement.querySelector('.dcf-storyboard-tutorial__bubble-primary');
      expect(button).not.toBeNull();
      const rules = Array.from(document.styleSheets).flatMap((sheet) => Array.from(sheet.cssRules));
      const primary = rules.find(
        (rule) => rule instanceof CSSStyleRule && rule.selectorText === '.dcf-storyboard-tutorial__bubble-primary'
      ) as CSSStyleRule;
      expect(primary.style.getPropertyValue('background')).toBe('var(--dcf-color-primary)');
      expect(primary.style.getPropertyValue('border-color')).toBe('var(--dcf-color-primary)');
      expect(primary.style.getPropertyValue('color')).toBe('var(--color-white)');
      const highlight = rules.find(
        (rule) => rule instanceof CSSStyleRule && rule.selectorText === '.dcf-storyboard-tutorial__target--highlighted'
      ) as CSSStyleRule;
      expect(highlight.style.getPropertyValue('outline')).toBe('2px solid var(--dcf-color-primary)');
    });
  });

  describe('interaction blocking', () => {
    it('marks whitelisted targets and cuts overlay holes while a step is active', async () => {
      const target = makeTarget('whitelist-on');
      await boot({ id: 'block-on', steps: [{ id: 's1', whitelist: ['#whitelist-on'] }] });

      expect(target.getAttribute(TUTORIAL_WHITELIST_ATTRIBUTE)).toBe('true');
      expect(target.style.pointerEvents).toBe('auto');
      expect(component['overlayRef']()?.nativeElement.style.clipPath).toContain('polygon(evenodd');
      expect(component['overlayRef']()?.nativeElement.style.clipPath).toContain('10px 20px');
      expect(component['overlayRef']()?.nativeElement.style.clipPath).toContain('110px 70px');
    });

    it('leaves every element unmarked when a step has no whitelist', async () => {
      const target = makeTarget('whitelist-off');
      await boot({ id: 'block-off', steps: [{ id: 's1' }] });

      expect(target.getAttribute(TUTORIAL_WHITELIST_ATTRIBUTE)).toBeNull();
      expect(target.style.pointerEvents).toBe('');
      expect(component['overlayRef']()?.nativeElement.style.clipPath).toBe('');
    });

    it('keeps a fade target outside every backdrop blur panel', async () => {
      const target = makeTarget('fade-blur-visible');
      await boot({ id: 'fade-blur', steps: [{ id: 's1', whitelist: ['#fade-blur-visible'] }] });

      const layer = document.querySelector(`[${TUTORIAL_BLUR_LAYER_ATTRIBUTE}]`);
      expect(layer).not.toBeNull();
      const panels = Array.from(document.querySelectorAll<HTMLElement>(`[${TUTORIAL_BLUR_PANEL_ATTRIBUTE}]`));
      expect(panels.length).toBeGreaterThan(0);
      const targetRect = target.getBoundingClientRect();
      panels.forEach((panel) => {
        const left = parseFloat(panel.style.left);
        const top = parseFloat(panel.style.top);
        const box = {
          left,
          top,
          right: left + parseFloat(panel.style.width),
          bottom: top + parseFloat(panel.style.height),
        };
        const overlaps =
          box.left < targetRect.right &&
          box.right > targetRect.left &&
          box.top < targetRect.bottom &&
          box.bottom > targetRect.top;
        expect(overlaps).toBe(false);
        expect(panel.style.getPropertyValue('backdrop-filter')).toBe('blur(2px)');
      });
    });

    it('realigns overlay clip-path holes after a document scroll', async () => {
      const target = makeTarget('scroll-hole');
      let current = {
        left: 10,
        top: 20,
        right: 110,
        bottom: 70,
        width: 100,
        height: 50,
        x: 10,
        y: 20,
        toJSON: () => ({}),
      } as DOMRect;
      vi.spyOn(target, 'getBoundingClientRect').mockImplementation(() => current);
      await boot({ id: 'scroll-hole', steps: [{ id: 's1', whitelist: ['#scroll-hole'] }] });
      const overlay = component['overlayRef']()?.nativeElement as HTMLElement;
      expect(overlay.style.clipPath).toContain('10px 20px');

      current = {
        left: 30,
        top: 140,
        right: 130,
        bottom: 190,
        width: 100,
        height: 50,
        x: 30,
        y: 140,
        toJSON: () => ({}),
      } as DOMRect;
      document.dispatchEvent(new Event('scroll'));

      expect(overlay.style.clipPath).toContain('30px 140px');
      expect(overlay.style.clipPath).not.toContain('10px 20px');
    });

    it('clears the whitelist attribute and overlay clip-path on end', async () => {
      const target = makeTarget('clear-on-end');
      await boot({ id: 'clear-end', steps: [{ id: 's1', whitelist: ['#clear-on-end'] }] });
      expect(target.getAttribute(TUTORIAL_WHITELIST_ATTRIBUTE)).toBe('true');

      component.end();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(target.getAttribute(TUTORIAL_WHITELIST_ATTRIBUTE)).toBeNull();
      expect(component['overlayRef']()?.nativeElement.style.clipPath).toBe('');
      expect(
        fixture.nativeElement.querySelector('.dcf-storyboard-tutorial')?.classList.contains(TUTORIAL_ACTIVE_CLASS)
      ).toBe(false);
    });

    it('clears the whitelist attribute and overlay clip-path on abort', async () => {
      const target = makeTarget('clear-on-abort');
      await boot({ id: 'clear-abort', steps: [{ id: 's1', whitelist: ['#clear-on-abort'] }] });

      component.abort();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(target.getAttribute(TUTORIAL_WHITELIST_ATTRIBUTE)).toBeNull();
      expect(component['overlayRef']()?.nativeElement.style.clipPath).toBe('');
    });
  });

  describe('malformed runtime selectors and render failures', () => {
    async function flush(): Promise<void> {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    }

    it('renders a runtime step with malformed selectors safely without stranding the UI', async () => {
      const target = makeTarget('runtime-safe-step1');
      await boot({
        id: 'runtime-safe-selectors',
        steps: [
          { id: 's1', whitelist: ['#runtime-safe-step1'], target: '#runtime-safe-step1' },
          {
            id: 's2',
            whitelist: ['['],
            target: '##',
            completion: { action: { type: 'click', selector: '[' } },
          },
        ],
      });

      await expect(component.next()).resolves.toBeUndefined();
      await flush();

      expect(component.active()?.id).toBe('s2');
      const host = fixture.nativeElement as HTMLElement;
      const bubble = component['messageHostRef']()?.nativeElement.querySelector<HTMLElement>(
        `.${TUTORIAL_BUBBLE_CLASS}`
      );
      expect(bubble).not.toBeNull();
      expect(host.classList.contains(TUTORIAL_ACTIVE_CLASS)).toBe(true);
      expect(component['overlayRef']()?.nativeElement.style.clipPath).toBe('');

      const outside = document.createElement('button');
      document.body.appendChild(outside);
      try {
        expect(() => outside.dispatchEvent(new MouseEvent('click', { bubbles: true }))).not.toThrow();
        expect(() => dispatchKeydown(outside)).not.toThrow();
      } finally {
        outside.remove();
      }

      const abort = bubble!.querySelector<HTMLButtonElement>('.dcf-storyboard-tutorial__bubble-abort')!;
      abort.click();
      await flush();
      expect(component.isRunning()).toBe(false);
      expect(host.classList.contains(TUTORIAL_ACTIVE_CLASS)).toBe(false);
      expect(target.getAttribute(TUTORIAL_WHITELIST_ATTRIBUTE)).toBeNull();
    });

    it('tears down markup, active class and overlay when rendering throws', async () => {
      const failingFocus: TutorialFocusStrategy<Ctx> = {
        name: 'failing-focus',
        apply: vi.fn(() => {
          throw new BadRequestError('focus failed');
        }),
        clear: vi.fn(),
      };
      const target = makeTarget('render-throw-target');
      fixture = TestBed.createComponent(DcfStoryboardTutorialComponent);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('focusStrategy', failingFocus);
      fixture.componentRef.setInput('scenario', {
        id: 'render-throw',
        steps: [{ id: 's1', whitelist: ['#render-throw-target'] }],
      });
      fixture.componentRef.setInput('autoStart', false);
      fixture.componentRef.setInput('persist', false);
      fixture.detectChanges();
      await fixture.whenStable();

      const state: StoryboardTutorialState<Ctx> = {
        scenarioId: 'render-throw',
        context: {},
        steps: [{ id: 's1', whitelist: ['#render-throw-target'] }],
        cursor: 0,
        completed: [],
        status: 'running',
      };
      const host = fixture.nativeElement as HTMLElement;
      const overlay = component['overlayRef']()?.nativeElement as HTMLElement;

      expect(() => component['render'](state)).toThrow(BadRequestError);
      expect(host.classList.contains(TUTORIAL_ACTIVE_CLASS)).toBe(false);
      expect(overlay.style.clipPath).toBe('');
      expect(
        component['messageHostRef']()?.nativeElement.querySelector(`.${TUTORIAL_BUBBLE_CLASS}`)
      ).toBeNull();
      expect(target.getAttribute(TUTORIAL_WHITELIST_ATTRIBUTE)).toBeNull();
      expect(failingFocus.clear).toHaveBeenCalled();
    });
  });

  describe('keyboard blocking', () => {
    it('prevents keydown on non-whitelisted page elements while a step is active', async () => {
      const whitelisted = makeTarget('keyboard-whitelisted');
      await boot({
        id: 'keyboard-blocked',
        steps: [{ id: 's1', whitelist: ['#keyboard-whitelisted'] }],
      });
      const outside = document.createElement('input');
      document.body.appendChild(outside);
      try {
        expect(whitelisted.getAttribute(TUTORIAL_WHITELIST_ATTRIBUTE)).toBe('true');
        const event = dispatchKeydown(outside);
        expect(event.defaultPrevented).toBe(true);
      } finally {
        outside.remove();
      }
    });

    it('allows keydown on a whitelisted target while a step is active', async () => {
      const target = makeTarget('keyboard-whitelisted-allow');
      await boot({
        id: 'keyboard-allow',
        steps: [{ id: 's1', whitelist: ['#keyboard-whitelisted-allow'] }],
      });

      expect(target.getAttribute(TUTORIAL_WHITELIST_ATTRIBUTE)).toBe('true');
      const event = dispatchKeydown(target);
      expect(event.defaultPrevented).toBe(false);
    });

    it('allows keydown inside the tutorial host while a step is active', async () => {
      await boot({ id: 'keyboard-host', steps: [{ id: 's1' }] });

      const event = dispatchKeydown(fixture.nativeElement);
      expect(event.defaultPrevented).toBe(false);
    });

    it('does not block keydown when no tutorial is running', async () => {
      await boot({ id: 'keyboard-idle', steps: [{ id: 's1' }] }, { autoStart: false });
      expect(component.isRunning()).toBe(false);

      const outside = document.createElement('input');
      document.body.appendChild(outside);
      try {
        const event = dispatchKeydown(outside);
        expect(event.defaultPrevented).toBe(false);
      } finally {
        outside.remove();
      }
    });
  });

  describe('bubble navigation controls', () => {
    function bubble(): HTMLElement {
      const element = component['messageHostRef']()?.nativeElement.querySelector<HTMLElement>(
        `.${TUTORIAL_BUBBLE_CLASS}`
      );
      if (!element) throw new Error('bubble not rendered');
      return element;
    }

    function button(selector: string): HTMLButtonElement {
      const element = bubble().querySelector<HTMLButtonElement>(selector);
      if (!element) throw new Error(`button "${selector}" not rendered`);
      return element;
    }

    function advanceButton(): HTMLButtonElement {
      return button('.dcf-storyboard-tutorial__bubble-primary');
    }

    function previousButton(): HTMLButtonElement {
      return button('.dcf-storyboard-tutorial__bubble-button');
    }

    function skipButton(): HTMLButtonElement {
      return button('.dcf-storyboard-tutorial__bubble-abort');
    }

    function progressText(): string | null {
      return bubble().querySelector('.dcf-storyboard-tutorial__bubble-progress')?.textContent ?? null;
    }

    async function flush(): Promise<void> {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    }

    it('advances the active step when the bubble Next control is clicked', async () => {
      await boot({
        id: 'bubble-next',
        steps: [
          { id: 's1', title: 'One' },
          { id: 's2', title: 'Two' },
          { id: 's3', title: 'Three' },
        ],
      });
      expect(progressText()).toBe('1 / 3');
      expect(previousButton().disabled).toBe(true);
      expect(advanceButton().textContent).toBe('Next');

      advanceButton().click();
      await flush();

      expect(component.active()?.id).toBe('s2');
      expect(progressText()).toBe('2 / 3');
      expect(previousButton().disabled).toBe(false);
    });

    it('returns to the previous step when the bubble Previous control is clicked', async () => {
      await boot({
        id: 'bubble-previous',
        steps: [{ id: 's1' }, { id: 's2' }, { id: 's3' }],
      });

      advanceButton().click();
      await flush();
      expect(component.active()?.id).toBe('s2');
      expect(progressText()).toBe('2 / 3');

      previousButton().click();
      await flush();

      expect(component.active()?.id).toBe('s1');
      expect(progressText()).toBe('1 / 3');
      expect(previousButton().disabled).toBe(true);
    });

    it('emits finished(aborted) when the bubble Skip control is clicked', async () => {
      const finished = vi.fn();
      await boot({ id: 'bubble-skip', steps: [{ id: 's1' }, { id: 's2' }] });
      component.finishedEvent.subscribe(finished);
      expect(skipButton().textContent).toBe('Skip');

      skipButton().click();
      await flush();

      expect(finished).toHaveBeenCalledWith('aborted');
      expect(component.isRunning()).toBe(false);
    });

    it('shows Finish on a final step and reports the progress text', async () => {
      await boot({
        id: 'bubble-final',
        steps: [{ id: 's1' }, { id: 's2', final: true }, { id: 's3' }],
      });
      expect(advanceButton().textContent).toBe('Next');

      advanceButton().click();
      await flush();

      expect(component.active()?.id).toBe('s2');
      expect(advanceButton().textContent).toBe('Finish');
      expect(progressText()).toBe('2 / 3');
    });

    it('shows Finish on the last step', async () => {
      await boot({ id: 'bubble-last', steps: [{ id: 's1' }, { id: 's2' }] });

      advanceButton().click();
      await flush();

      expect(component.active()?.id).toBe('s2');
      expect(advanceButton().textContent).toBe('Finish');
      expect(progressText()).toBe('2 / 2');
    });

    it('focuses the bubble, traps Tab, aborts on Escape and restores prior focus', async () => {
      const opener = document.createElement('button');
      document.body.appendChild(opener);
      opener.focus();
      const finished = vi.fn();
      await boot({ id: 'bubble-focus', steps: [{ id: 's1' }, { id: 's2' }] });
      component.finishedEvent.subscribe(finished);

      expect(bubble().tabIndex).toBe(-1);
      expect(document.activeElement).toBe(bubble());
      const buttons = bubble().querySelectorAll<HTMLButtonElement>('button:not([disabled])');
      buttons[buttons.length - 1].focus();
      const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      bubble().dispatchEvent(tab);
      expect(tab.defaultPrevented).toBe(true);
      expect(document.activeElement).toBe(buttons[0]);

      const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      bubble().dispatchEvent(escape);
      await flush();
      expect(finished).toHaveBeenCalledWith('aborted');
      expect(document.activeElement).toBe(opener);
      opener.remove();
    });
  });

  describe('bubble accessibility', () => {
    function bubble(): HTMLElement {
      const element = component['messageHostRef']()?.nativeElement.querySelector<HTMLElement>(
        `.${TUTORIAL_BUBBLE_CLASS}`
      );
      if (!element) throw new Error('bubble not rendered');
      return element;
    }

    function focusableButtons(): HTMLButtonElement[] {
      return Array.from(bubble().querySelectorAll<HTMLButtonElement>('button:not([disabled])'));
    }

    async function flush(): Promise<void> {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    }

    it('wraps Tab from the last button to the first', async () => {
      await boot({ id: 'tab-wrap', steps: [{ id: 's1' }, { id: 's2' }] });
      const buttons = focusableButtons();
      buttons.at(-1)!.focus();
      const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      bubble().dispatchEvent(event);
      expect(document.activeElement).toBe(buttons[0]);
      expect(event.defaultPrevented).toBe(true);
    });

    it('wraps Shift+Tab from the first button to the last', async () => {
      await boot({ id: 'shift-tab-wrap', steps: [{ id: 's1' }, { id: 's2' }] });
      const buttons = focusableButtons();
      buttons[0].focus();
      const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true });
      bubble().dispatchEvent(event);
      expect(document.activeElement).toBe(buttons.at(-1));
      expect(event.defaultPrevented).toBe(true);
    });

    it('keeps Shift+Tab from the bubble itself inside the dialog', async () => {
      await boot({ id: 'shift-tab-bubble', steps: [{ id: 's1' }, { id: 's2' }] });
      const buttons = focusableButtons();
      bubble().focus();
      expect(document.activeElement).toBe(bubble());
      const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true });
      bubble().dispatchEvent(event);
      expect(document.activeElement).toBe(buttons.at(-1));
      expect(event.defaultPrevented).toBe(true);
    });

    it('keeps focus on the bubble when no button is enabled', async () => {
      await boot({ id: 'no-enabled-button', steps: [{ id: 's1' }, { id: 's2' }] });
      bubble()
        .querySelectorAll<HTMLButtonElement>('button')
        .forEach((button) => (button.disabled = true));
      bubble().focus();
      const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      bubble().dispatchEvent(event);
      expect(document.activeElement).toBe(bubble());
      expect(event.defaultPrevented).toBe(true);
    });

    it('moves focus to the first button when Tab is pressed from outside the bubble', async () => {
      await boot({ id: 'tab-from-outside', steps: [{ id: 's1' }, { id: 's2' }] });
      const outside = document.createElement('button');
      document.body.appendChild(outside);
      outside.focus();
      const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
      bubble().dispatchEvent(event);
      expect(document.activeElement).toBe(focusableButtons()[0]);
      expect(event.defaultPrevented).toBe(true);
      outside.remove();
    });

    it('aborts on Escape and emits aborted', async () => {
      const finished = vi.fn();
      await boot({ id: 'escape-abort', steps: [{ id: 's1' }, { id: 's2' }] });
      component.finishedEvent.subscribe(finished);
      bubble().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      await flush();
      expect(finished).toHaveBeenCalledWith('aborted');
    });

    it('restores prior focus on finish', async () => {
      const opener = document.createElement('button');
      document.body.appendChild(opener);
      opener.focus();
      await boot({ id: 'restore-finish', steps: [{ id: 's1' }] });
      component.end();
      await flush();
      expect(document.activeElement).toBe(opener);
      opener.remove();
    });

    it('restores prior focus on abort', async () => {
      const opener = document.createElement('button');
      document.body.appendChild(opener);
      opener.focus();
      await boot({ id: 'restore-abort', steps: [{ id: 's1' }] });
      component.abort();
      await flush();
      expect(document.activeElement).toBe(opener);
      opener.remove();
    });

    it('restores prior focus on destroy', async () => {
      const opener = document.createElement('button');
      document.body.appendChild(opener);
      opener.focus();
      await boot({ id: 'restore-destroy', steps: [{ id: 's1' }] });
      fixture.destroy();
      expect(document.activeElement).toBe(opener);
      opener.remove();
    });

    it('does not focus a disconnected opener', async () => {
      const opener = document.createElement('button');
      document.body.appendChild(opener);
      opener.focus();
      await boot({ id: 'disconnected-opener', steps: [{ id: 's1' }] });
      opener.remove();
      component.abort();
      await flush();
      expect(document.activeElement).not.toBe(opener);
    });
  });

  describe('pluggable completion', () => {
    async function flush(): Promise<void> {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    }

    it('completes from the scenario-level action when the step does not define one', async () => {
      const target = makeTarget('scenario-action-default');
      await boot({
        id: 'scenario-action-default',
        completion: { action: { type: 'click', selector: '#scenario-action-default' } },
        steps: [{ id: 's1' }, { id: 's2' }],
      });

      target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await flush();

      expect(component.active()?.id).toBe('s2');
    });

    it('lets a step action override the scenario action', async () => {
      const scenarioTarget = makeTarget('scenario-action-override');
      const stepTarget = makeTarget('step-action-override');
      await boot({
        id: 'action-override',
        completion: { action: { type: 'click', selector: '#scenario-action-override' } },
        steps: [
          {
            id: 's1',
            completion: { action: { type: 'click', selector: '#step-action-override' } },
          },
          { id: 's2' },
        ],
      });

      scenarioTarget.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await flush();
      expect(component.active()?.id).toBe('s1');

      stepTarget.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await flush();
      expect(component.active()?.id).toBe('s2');
    });

    it('detects actions only within the step whitelist when no action selector is set', async () => {
      const whitelisted = makeTarget('whitelist-action');
      const blocked = makeTarget('whitelist-action-blocked');
      await boot({
        id: 'whitelist-action',
        steps: [
          {
            id: 's1',
            whitelist: ['#whitelist-action'],
            completion: { action: { type: 'click' } },
          },
          { id: 's2' },
        ],
      });

      blocked.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await flush();
      expect(component.active()?.id).toBe('s1');

      whitelisted.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await flush();
      expect(component.active()?.id).toBe('s2');
    });

    it('advances when the bubble close control is clicked', async () => {
      await boot({
        id: 'close-trigger',
        completion: { minTime: 0 },
        steps: [{ id: 's1' }, { id: 's2' }],
      });

      const close = component['messageHostRef']()?.nativeElement.querySelector<HTMLButtonElement>(
        '.dcf-storyboard-tutorial__bubble-close'
      );
      expect(close).toBeTruthy();

      close!.click();
      await flush();

      expect(component.active()?.id).toBe('s2');
    });

    it('advances when the app calls the exposed complete API', async () => {
      await boot({ id: 'imperative-component', steps: [{ id: 's1' }, { id: 's2' }] });

      expect(await component.complete('external')).toBe(true);
      await flush();

      expect(component.active()?.id).toBe('s2');
    });

    it('gates bubble controls, complete() and next() until the required action fires', async () => {
      const target = makeTarget('require-action-target');
      await boot({
        id: 'require-action-component',
        completion: {
          requireAction: true,
          timeout: 10000,
          action: { type: 'click', selector: '#require-action-target' },
        },
        steps: [{ id: 's1' }, { id: 's2', completion: false }],
      });

      const bubble = component['messageHostRef']()!.nativeElement;
      const primary = bubble.querySelector<HTMLButtonElement>('.dcf-storyboard-tutorial__bubble-primary')!;
      const close = bubble.querySelector<HTMLButtonElement>('.dcf-storyboard-tutorial__bubble-close')!;
      const abort = bubble.querySelector<HTMLButtonElement>('.dcf-storyboard-tutorial__bubble-abort')!;
      expect(primary.disabled).toBe(true);
      expect(close.disabled).toBe(true);
      expect(abort.disabled).toBe(false);

      expect(await component.complete('external')).toBe(false);
      await component.next();
      await flush();
      expect(component.active()?.id).toBe('s1');

      target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await flush();
      expect(component.active()?.id).toBe('s2');
    });

    it('tears the action detection down on destroy', async () => {
      const target = makeTarget('destroy-action');
      const service = TestBed.inject(StoryboardTutorialService);
      await boot({
        id: 'destroy-action',
        steps: [
          {
            id: 's1',
            completion: { action: { type: 'click', selector: '#destroy-action' } },
          },
          { id: 's2' },
        ],
      });

      fixture.destroy();
      target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await Promise.resolve();

      expect(service.active()?.id).toBe('s1');
    });
  });

  describe('strategy swap', () => {
    it('lets a step-level focus and message override the scenario defaults', async () => {
      const scenarioFocus = new SpyFocusStrategy('scenario-focus');
      const scenarioMessage = new SpyMessageStrategy('scenario-message');
      const stepFocus = new SpyFocusStrategy('step-focus');
      const stepMessage = new SpyMessageStrategy('step-message');
      const scenario: StoryboardTutorialScenario<Ctx> = {
        id: 'override',
        focus: scenarioFocus,
        message: scenarioMessage,
        steps: [{ id: 's1', focus: stepFocus, message: stepMessage }],
      };

      await boot(scenario);

      expect(stepFocus.apply).toHaveBeenCalled();
      expect(stepMessage.render).toHaveBeenCalled();
      expect(scenarioFocus.apply).not.toHaveBeenCalled();
      expect(scenarioMessage.render).not.toHaveBeenCalled();
      expect(stepFocus.name).toBe('step-focus');
      expect(stepMessage.name).toBe('step-message');
    });

    it('uses the scenario-level strategy when the step does not define one', async () => {
      const scenarioFocus = new SpyFocusStrategy('scenario-focus');
      const scenarioMessage = new SpyMessageStrategy('scenario-message');
      const scenario: StoryboardTutorialScenario<Ctx> = {
        id: 'scenario-default',
        focus: scenarioFocus,
        message: scenarioMessage,
        steps: [{ id: 's1' }],
      };

      await boot(scenario);

      expect(scenarioFocus.apply).toHaveBeenCalled();
      expect(scenarioMessage.render).toHaveBeenCalled();
    });

    it('uses the component-level strategy when neither step nor scenario defines one', async () => {
      const componentFocus = new SpyFocusStrategy('component-focus');
      const componentMessage = new SpyMessageStrategy('component-message');

      await boot(
        { id: 'component-default', steps: [{ id: 's1' }] },
        { focusStrategy: componentFocus, messageStrategy: componentMessage }
      );

      expect(componentFocus.apply).toHaveBeenCalled();
      expect(componentMessage.render).toHaveBeenCalled();
    });

    it('falls back to the fade focus and bubble message strategies', async () => {
      await boot({ id: 'builtin-default', steps: [{ id: 's1', title: 'Title' }] });

      expect(new FadeFocusStrategy().name).toBe('fade');
      expect(new HighlightFocusStrategy().name).toBe('highlight');
      expect(new BubbleMessageStrategy().name).toBe('bubble');
      expect(component['overlayRef']()?.nativeElement.classList.contains(TUTORIAL_FADE_CLASS)).toBe(true);
      expect(component['messageHostRef']()?.nativeElement.querySelector(`.${TUTORIAL_BUBBLE_CLASS}`)).toBeTruthy();
    });

    it('applies the highlight classes when a step overrides with a highlight strategy', async () => {
      const target = makeTarget('highlight-target');
      const scenario: StoryboardTutorialScenario<Ctx> = {
        id: 'highlight',
        focus: new FadeFocusStrategy(),
        steps: [
          {
            id: 's1',
            focus: new HighlightFocusStrategy(),
            whitelist: ['#highlight-target'],
          },
        ],
      };

      await boot(scenario);

      expect(component['overlayRef']()?.nativeElement.classList.contains(TUTORIAL_HIGHLIGHT_CLASS)).toBe(true);
      expect(component['overlayRef']()?.nativeElement.classList.contains(TUTORIAL_FADE_CLASS)).toBe(false);
      expect(target.classList.contains(TUTORIAL_HIGHLIGHT_TARGET_CLASS)).toBe(true);
      expect(target.classList.contains(TUTORIAL_FADE_TARGET_CLASS)).toBe(false);
    });
  });

  describe('lifecycle', () => {
    it('emits started, stepped and finished(completed) across a run', async () => {
      const started = vi.fn();
      const stepped = vi.fn();
      const finished = vi.fn();
      const scenario: StoryboardTutorialScenario<Ctx> = {
        id: 'lifecycle',
        steps: [{ id: 's1' }, { id: 's2' }],
      };

      await boot(scenario);
      component.startedEvent.subscribe(started);
      component.steppedEvent.subscribe(stepped);
      component.finishedEvent.subscribe(finished);
      expect(component.isRunning()).toBe(true);

      await component.next();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(stepped).toHaveBeenCalledTimes(1);

      component.end();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(finished).toHaveBeenCalledWith('completed');
      expect(component.isRunning()).toBe(false);
    });

    it('emits finished(aborted) on abort', async () => {
      const finished = vi.fn();
      await boot({ id: 'aborted', steps: [{ id: 's1' }, { id: 's2' }] });
      component.finishedEvent.subscribe(finished);

      component.abort();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(finished).toHaveBeenCalledWith('aborted');
      expect(component.isRunning()).toBe(false);
    });

    it('emits started exactly once for the initial autoStart', async () => {
      const started = vi.fn();
      const scenario: StoryboardTutorialScenario<Ctx> = {
        id: 'auto-start',
        steps: [{ id: 's1' }, { id: 's2' }],
      };

      fixture = TestBed.createComponent(DcfStoryboardTutorialComponent);
      component = fixture.componentInstance;
      component.startedEvent.subscribe(started);
      fixture.componentRef.setInput('scenario', scenario);
      fixture.componentRef.setInput('autoStart', true);
      fixture.componentRef.setInput('persist', false);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(started).toHaveBeenCalledTimes(1);
      expect(started.mock.calls[0][0].steps[0].id).toBe('s1');
      expect(component.isRunning()).toBe(true);
      expect(component.active()?.id).toBe('s1');
    });

    it('survives a component destroy and recreate against the same root service', async () => {
      const scenario: StoryboardTutorialScenario<Ctx> = {
        id: 'navigation',
        steps: [{ id: 's1' }, { id: 's2' }],
      };

      await boot(scenario);
      const service = TestBed.inject(StoryboardTutorialService);
      await component.next();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
      expect(service.active()?.id).toBe('s2');

      fixture.destroy();
      expect(service.active()?.id).toBe('s2');
      expect(service.isRunning()).toBe(true);

      const resumedStarted = vi.fn();
      fixture = TestBed.createComponent(DcfStoryboardTutorialComponent);
      component = fixture.componentInstance;
      component.startedEvent.subscribe(resumedStarted);
      fixture.componentRef.setInput('scenario', scenario);
      fixture.componentRef.setInput('autoStart', true);
      fixture.componentRef.setInput('persist', false);
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      expect(service.active()?.id).toBe('s2');
      expect(
        fixture.nativeElement.querySelector('.dcf-storyboard-tutorial')?.classList.contains(TUTORIAL_ACTIVE_CLASS)
      ).toBe(true);
      expect(resumedStarted).toHaveBeenCalledTimes(1);
    });

    it('restores a run from the sessionStorage snapshot on a fresh service', async () => {
      const scenario: StoryboardTutorialScenario<Ctx> = {
        id: 'persisted',
        persist: true,
        steps: [{ id: 's1' }, { id: 's2' }, { id: 's3' }],
      };

      await boot(scenario, { autoStart: false });
      const service = TestBed.inject(StoryboardTutorialService);
      service.start(scenario);
      await service.next();
      await service.next();

      const raw = sessionStorage.getItem(TUTORIAL_STORAGE_KEY);
      expect(raw).toBeTruthy();
      const snapshot = JSON.parse(raw as string);
      expect(snapshot.scenarioId).toBe('persisted');
      expect(snapshot.completed).toEqual(['s1', 's2']);
      expect(snapshot.cursor).toBe(2);

      const reloaded = new StoryboardTutorialService<Ctx>();
      reloaded.bind(scenario, { persist: true });

      expect(reloaded.active()?.id).toBe('s3');
      expect(reloaded.state()?.completed).toEqual(['s1', 's2']);
      expect(reloaded.isRunning()).toBe(true);
      reloaded.clearPersisted();
      expect(sessionStorage.getItem(TUTORIAL_STORAGE_KEY)).toBeNull();
    });
  });
  it('ignores malformed snapshots and keeps the normal auto-start behavior', async () => {
    sessionStorage.setItem(TUTORIAL_STORAGE_KEY, '{invalid');
    const service = new StoryboardTutorialService<Ctx>();
    const scenario: StoryboardTutorialScenario<Ctx> = { id: 'invalid-snapshot', steps: [{ id: 'first' }] };
    service.bind(scenario, { autoStart: true, persist: false });
    expect(service.active()?.id).toBe('first');
  });

  it('renders a service-triggered serialized run with scenario defaults when the scenario input is unset', async () => {
    const target = makeTarget('triggered-target');
    fixture = TestBed.createComponent(DcfStoryboardTutorialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const service = TestBed.inject(StoryboardTutorialService);

    service.trigger(
      {
        id: 'triggered-defaults',
        focus: 'spotlight',
        message: 'callout',
        labels: { next: 'Advance', abort: 'Quit', progress: '{current} of {total}' },
        completion: { requireAction: true, action: { type: 'click', selector: '#triggered-target' } },
        steps: [
          {
            id: 't1',
            title: 'Triggered title',
            content: 'Triggered body',
            target: '#triggered-target',
            whitelist: ['#triggered-target'],
          },
          { id: 't2', title: 'Second', completion: false },
        ],
      },
      { persist: false }
    );
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.scenario()).toBeUndefined();
    const overlay = component['overlayRef']()?.nativeElement as HTMLElement;
    expect(overlay.classList.contains(TUTORIAL_SPOTLIGHT_CLASS)).toBe(true);
    expect(document.querySelector(`.${TUTORIAL_SPOTLIGHT_HINT_CLASS}`)?.textContent).toBe('Click here');
    const bubble = component['messageHostRef']()?.nativeElement.querySelector<HTMLElement>(
      `.${TUTORIAL_BUBBLE_CLASS}`
    )!;
    expect(bubble.querySelector('.dcf-storyboard-tutorial__callout-head')).not.toBeNull();
    expect(bubble.querySelector('.dcf-storyboard-tutorial__bubble-primary')?.textContent).toBe('Advance');
    expect(bubble.querySelector('.dcf-storyboard-tutorial__bubble-abort')?.textContent).toBe('Quit');
    expect(bubble.querySelector('.dcf-storyboard-tutorial__bubble-progress')?.textContent).toBe('1 of 2');
    expect(bubble.querySelector<HTMLButtonElement>('.dcf-storyboard-tutorial__bubble-primary')!.disabled).toBe(true);

    target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.active()?.id).toBe('t2');
    service.abort();
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('keeps scenario binding compatible and exposes writable handler registries', () => {
    fixture = TestBed.createComponent(DcfStoryboardTutorialComponent);
    component = fixture.componentInstance;
    const scenario: StoryboardTutorialScenario<Ctx> = { id: 'model-route', steps: [] };
    component.scenario.set(scenario);
    component.handlers.set({ render: vi.fn() });
    component.events.set({});
    expect(component.scenario()).toBe(scenario);
    expect(component.handlers()).toHaveProperty('render');
    expect(component.events()).toEqual({});
  });
});
