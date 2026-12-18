/**
 * @module for-angular/app/pages/storyboard/storyboard.page.spec
 * @description Storyboard demo page contract.
 * @summary Proves the page scenario, playground confirmation, and visible lifecycle event projection.
 */
import type { Signal, WritableSignal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import type { InputInputEventDetail } from '../../../lib/directives/form-field/form-field.directive';
import { TUTORIAL_BLUR_LAYER_ATTRIBUTE, TUTORIAL_BLUR_PANEL_ATTRIBUTE } from '../../../storyboard/public-api';
import type {
  StoryboardTutorialScenario,
  StoryboardTutorialState,
  TutorialFocusContext,
  TutorialFocusStrategy,
  TutorialStatus,
} from '../../../storyboard/public-api';
import { StoryboardPage } from './storyboard.page';

const TOUR_TRANSLATIONS: Record<string, string> = {
  'storyboardPage.event_none': 'No storyboard event yet.',
  'storyboardPage.event_started': 'started {{id}}',
  'storyboardPage.event_stepped': 'stepped {{step}}',
  'storyboardPage.event_finished': 'finished {{status}}',
  'storyboardPage.status_completed': 'completed',
};

class TourTranslateLoader implements TranslateLoader {
  getTranslation() {
    return of(TOUR_TRANSLATIONS);
  }
}

interface StoryboardPageInternals {
  name: WritableSignal<string>;
  confirmedValue: WritableSignal<string>;
  lastEvent: WritableSignal<string>;
  status: Signal<TutorialStatus>;
  scenario: StoryboardTutorialScenario;
  start(): void;
  next(): void;
  previous(): void;
  abort(): void;
  end(): void;
  ngOnInit(): void;
  onNameInput(event: InputInputEventDetail): void;
  confirm(): void;
  onStarted(state: StoryboardTutorialState): void;
  onStepped(state: StoryboardTutorialState): void;
  onFinished(status: TutorialStatus): void;
}

function createPage(): StoryboardPageInternals {
  return TestBed.runInInjectionContext(() => new StoryboardPage()) as unknown as StoryboardPageInternals;
}

function state(stepTitle: string): StoryboardTutorialState {
  return {
    scenarioId: 'for-angular-feature-page-tour',
    cursor: 1,
    completed: [],
    context: {},
    steps: [{ id: 'name', title: stepTitle }],
  } as unknown as StoryboardTutorialState;
}

describe('StoryboardPage — scenario and event projection', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot({
          loader: { provide: TranslateLoader, useClass: TourTranslateLoader },
        }),
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', TOUR_TRANSLATIONS);
    translate.use('en');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('exposes the four demo tour steps ending with the finish step', () => {
    const page = createPage();

    expect(page.scenario.id).toBe('for-angular-feature-page-tour');
    expect(page.scenario.steps).toHaveLength(4);
    expect(page.scenario.steps.map((step) => step.id)).toEqual(['welcome', 'name', 'confirm', 'finish']);
    expect(page.scenario.steps[0].target).toBe('[data-tutorial="playground"]');
    expect(page.scenario.steps[3].final).toBe(true);
    expect(page.scenario.persist).toBe(false);
  });

  it('starts idle with the neutral event line', () => {
    const page = createPage();

    page.ngOnInit();
    expect(page.status()).toBe('idle');
    expect(page.lastEvent()).toBe('No storyboard event yet.');
  });

  it('confirms the typed name into the playground result', () => {
    const page = createPage();

    page.onNameInput({ value: 'Ada Lovelace', event: new Event('input') });
    page.confirm();

    expect(page.name()).toBe('Ada Lovelace');
    expect(page.confirmedValue()).toBe('Ada Lovelace');
  });

  it('soft spotlight blur excludes highlighted targets and preserves overlay holes', () => {
    const page = createPage();
    const focus = page.scenario.focus as TutorialFocusStrategy;
    const root = document.createElement('div');
    const overlay = document.createElement('div');
    const target = document.createElement('button');
    document.body.append(root, overlay, target);
    const targetRect = {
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
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(targetRect);
    overlay.style.clipPath = 'polygon(evenodd, 0 0)';
    const context: TutorialFocusContext = {
      step: page.scenario.steps[0],
      state: state('Welcome'),
      targets: [target],
      anchor: target,
      overlay,
      root,
      labels: {},
    };
    try {
      focus.apply(context);

      expect(overlay.classList.contains('dcf-storyboard__overlay--soft')).toBe(true);
      expect(overlay.style.clipPath).toBe('polygon(evenodd, 0 0)');
      expect(overlay.style.pointerEvents).toBe('');
      expect(target.classList.contains('dcf-storyboard__focus-target')).toBe(true);
      const panels = Array.from(root.querySelectorAll<HTMLElement>(`[${TUTORIAL_BLUR_PANEL_ATTRIBUTE}]`));
      expect(panels.length).toBeGreaterThan(0);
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
        expect(panel.style.getPropertyValue('backdrop-filter')).toBe('blur(4px)');
      });

      focus.clear(context);

      expect(root.querySelector(`[${TUTORIAL_BLUR_LAYER_ATTRIBUTE}]`)).toBeNull();
      expect(overlay.classList.contains('dcf-storyboard__overlay--soft')).toBe(false);
      expect(target.classList.contains('dcf-storyboard__focus-target')).toBe(false);
      expect(overlay.style.clipPath).toBe('polygon(evenodd, 0 0)');
    } finally {
      focus.clear(context);
      root.remove();
      overlay.remove();
      target.remove();
    }
  });

  it('projects start, step, and finish events into the last-event line', () => {
    const page = createPage();

    page.onStarted(state('Welcome'));
    expect(page.lastEvent()).toContain('for-angular-feature-page-tour');

    page.onStepped(state('Name the workspace'));
    expect(page.lastEvent()).toContain('Name the workspace');

    page.onFinished('completed');
    expect(page.lastEvent()).toContain('completed');
  });
});
