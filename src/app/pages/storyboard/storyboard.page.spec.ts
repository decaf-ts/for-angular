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
import type {
  StoryboardTutorialScenario,
  StoryboardTutorialState,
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
