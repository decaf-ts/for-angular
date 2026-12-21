/**
 * @module app/handlers/StoryboardHandler
 * @description State handler for the storyboard model route.
 * @summary Captures the tutorial, the name input, the tutorial controls and the status panel; subscribes once to outputs and mirrors page state.
 */
import { EnvironmentInjector } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { TutorialBlurExclusion } from '../../storyboard/public-api';
import type {
  StoryboardTutorialScenario,
  StoryboardTutorialState,
  TutorialFocusContext,
  TutorialStatus,
} from '../../storyboard/public-api';
import { NgxEventHandler } from 'src/lib/handlers';
import { NgxRenderingEngine } from 'src/lib/engine';

interface Writable<T> {
  (): T;
  set(value: T): void;
}
interface Output<T> {
  subscribe(listener: (event: T) => void): unknown;
}
interface Tutorial {
  start(): void;
  next(): Promise<void>;
  previous(): void;
  abort(): void;
  end(): void;
  scenario: Writable<StoryboardTutorialScenario | undefined>;
  status: () => TutorialStatus;
  active: () => { title: string } | undefined;
  startedEvent: Output<StoryboardTutorialState>;
  steppedEvent: Output<StoryboardTutorialState>;
  finishedEvent: Output<TutorialStatus>;
  service: {
    clearPersisted(): void;
    bind(scenario: StoryboardTutorialScenario, options: { persist: boolean; autoStart: boolean }): unknown;
  };
}
interface Button {
  disabled: Writable<boolean>;
  className: () => string;
}
interface DemoView {
  confirmedValue: Writable<string>;
  statusKey: Writable<string>;
  activeStep: Writable<{ title: string } | undefined>;
  lastEvent: Writable<string>;
}
interface NameInput {
  label: () => string;
  value: Writable<unknown>;
  setValue?(value: unknown): void;
  inputEvent: Output<{ value?: unknown }>;
}

const wired = new WeakSet<object>();
const wiredOutputs = new WeakSet<object>();
const NO_STATUS: TutorialStatus = 'idle';

class SoftSpotlightFocusStrategy {
  readonly name = 'soft-spotlight';
  private readonly blur = new TutorialBlurExclusion('blur(4px)');
  apply(context: TutorialFocusContext): void {
    context.overlay.classList.add('dcf-storyboard__overlay--soft');
    this.blur.apply(context);
    context.targets.forEach((target) => target.classList.add('dcf-storyboard__focus-target'));
  }
  clear(context: TutorialFocusContext): void {
    this.blur.clear(context);
    context.overlay.classList.remove('dcf-storyboard__overlay--soft');
    context.targets.forEach((target) => target.classList.remove('dcf-storyboard__focus-target'));
  }
}

function translator(): TranslateService | undefined {
  const injector = NgxRenderingEngine.environment as EnvironmentInjector | undefined;
  if (!injector || injector.destroyed) return undefined;
  return injector.get(TranslateService, { optional: true }) ?? undefined;
}

function t(key: string, params?: Record<string, unknown>): string {
  return String(translator()?.instant(key, params) ?? key);
}

/** Drives storyboard controls, the name field and the status panel for the model route. */
export class StoryboardHandler extends NgxEventHandler {
  static tutorial?: Tutorial;
  static demo?: DemoView;
  /** @description Name input captured by the render hook. */
  static nameInput?: NameInput;
  /** @description Current text of the name input; restored into a newly captured input and confirmed into the status panel. */
  static personName = '';
  static buttons = new Map<string, Button>();
  static readonly tutorialScenario: StoryboardTutorialScenario = {
    id: 'for-angular-feature-page-tour',
    name: 'storyboardPage.scenario_name',
    persist: false,
    focus: new SoftSpotlightFocusStrategy(),
    labels: {
      previous: 'storyboardPage.previous',
      next: 'storyboardPage.next',
      finish: 'storyboardPage.end',
      abort: 'storyboardPage.abort',
      close: 'storyboardPage.close',
      progress: '{current} / {total}',
    },
    steps: [
      {
        id: 'welcome',
        title: 'storyboardPage.welcome_title',
        content: 'storyboardPage.welcome_content',
        target: '[data-tutorial="playground"]',
        placement: 'bottom',
        whitelist: ['.dcf-storyboard-model-controls'],
      },
      {
        id: 'name',
        title: 'storyboardPage.name_title',
        content: 'storyboardPage.name_content',
        target: '#tutorial-name',
        placement: 'bottom',
        whitelist: ['#tutorial-name', '.dcf-storyboard-model-controls'],
      },
      {
        id: 'confirm',
        title: 'storyboardPage.confirm_title',
        content: 'storyboardPage.confirm_content',
        target: '.dcf-storyboard-model-confirm',
        placement: 'top',
        whitelist: ['.dcf-storyboard-model-confirm', '.dcf-storyboard-model-controls'],
      },
      {
        id: 'finish',
        title: 'storyboardPage.finish_title',
        content: 'storyboardPage.finish_content',
        placement: 'center',
        final: true,
        whitelist: ['.dcf-storyboard-model-controls'],
      },
    ],
  };

  private static localizedScenario(): StoryboardTutorialScenario {
    return {
      ...StoryboardHandler.tutorialScenario,
      name: t('storyboardPage.scenario_name'),
      labels: Object.fromEntries(
        Object.entries(StoryboardHandler.tutorialScenario.labels ?? {}).map(([key, value]) => [
          key,
          key === 'progress' ? value : t(value),
        ])
      ),
      steps: StoryboardHandler.tutorialScenario.steps.map((step) => ({
        ...step,
        title: t(String(step.title)),
        content: t(String(step.content)),
      })),
    };
  }

  static sync(): void {
    const running = StoryboardHandler.tutorial?.status() === 'running';
    StoryboardHandler.buttons.get('start')?.disabled.set(running);
    for (const name of ['next', 'previous', 'abort', 'end'])
      StoryboardHandler.buttons.get(name)?.disabled.set(!running);
    const status = StoryboardHandler.tutorial?.status() ?? NO_STATUS;
    StoryboardHandler.demo?.statusKey.set(`storyboardPage.status_${status}`);
    StoryboardHandler.demo?.activeStep.set(StoryboardHandler.tutorial?.active());
  }

  /**
   * @description Captures the tutorial, name input, status panel and tutorial buttons by shape, wiring outputs once.
   * @param {unknown} component - Rendered component instance.
   * @return {Promise<void>} Resolves after the capture.
   */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<Tutorial & Button & DemoView & NameInput>;
    if (target.startedEvent && target.steppedEvent && target.finishedEvent && target.service) {
      const tutorial = target as Tutorial;
      StoryboardHandler.tutorial = tutorial;
      if (!wired.has(tutorial)) {
        wired.add(tutorial);
        tutorial.service.clearPersisted();
        const scenario = StoryboardHandler.localizedScenario();
        tutorial.scenario.set(scenario);
        tutorial.service.bind(scenario, { persist: false, autoStart: false });
        tutorial.startedEvent.subscribe((state) => {
          StoryboardHandler.demo?.lastEvent.set(t('storyboardPage.event_started', { id: state.scenarioId }));
          StoryboardHandler.sync();
        });
        tutorial.steppedEvent.subscribe((state) => {
          StoryboardHandler.demo?.lastEvent.set(
            t('storyboardPage.event_stepped', { step: state.steps[0]?.title ?? String(state.cursor) })
          );
          StoryboardHandler.sync();
        });
        tutorial.finishedEvent.subscribe((status) => {
          StoryboardHandler.demo?.lastEvent.set(
            t('storyboardPage.event_finished', { status: t(`storyboardPage.status_${status}`) })
          );
          StoryboardHandler.sync();
        });
      }
    } else if (
      target.inputEvent &&
      typeof target.label === 'function' &&
      target.label() === 'storyboardPage.name_label'
    ) {
      const input = target as NameInput;
      StoryboardHandler.nameInput = input;
      if (!wiredOutputs.has(input)) {
        wiredOutputs.add(input);
        input.inputEvent.subscribe((detail) => {
          const value = typeof detail?.value === 'string' ? detail.value : '';
          StoryboardHandler.personName = value;
          StoryboardHandler.nameInput?.value.set(value);
        });
      }
      if (input.setValue) input.setValue(StoryboardHandler.personName);
      else input.value.set(StoryboardHandler.personName);
    } else if (target.confirmedValue && target.statusKey && target.activeStep && target.lastEvent) {
      StoryboardHandler.demo = target as DemoView;
    } else if (target.disabled && target.className) {
      const className = target.className();
      const buttonName = ['start', 'next', 'previous', 'abort', 'end'].find((name) =>
        className.includes(`storyboard-model-${name}`)
      );
      if (buttonName) StoryboardHandler.buttons.set(buttonName, target as Button);
    }
    StoryboardHandler.sync();
  }

  /**
   * @description Runs the tutorial actions and confirms the captured name into the status panel.
   * @param {unknown} _component - Component that emitted the click.
   * @param {unknown} _event - Original click event.
   * @param {unknown} prop - Property that owns the click.
   * @return {Promise<void>} Resolves after the action.
   */
  override async handleClick(_component: unknown, _event: unknown, prop: unknown): Promise<void> {
    const tutorial = StoryboardHandler.tutorial;
    switch (prop) {
      case 'start':
        tutorial?.start();
        break;
      case 'next':
        await tutorial?.next();
        break;
      case 'previous':
        tutorial?.previous();
        break;
      case 'abort':
        tutorial?.abort();
        break;
      case 'end':
        tutorial?.end();
        break;
      case 'confirm':
        StoryboardHandler.demo?.confirmedValue.set(StoryboardHandler.personName);
        break;
    }
    StoryboardHandler.sync();
  }
}
