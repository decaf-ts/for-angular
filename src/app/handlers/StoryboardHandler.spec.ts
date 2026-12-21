import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { DcfRendererComponent } from '../../lib/components/renderer/renderer.component';
import { TUTORIAL_BLUR_LAYER_ATTRIBUTE, TUTORIAL_BLUR_PANEL_ATTRIBUTE } from '../../storyboard/public-api';
import type {
  StoryboardTutorialState,
  TutorialFocusContext,
  TutorialFocusStrategy,
  TutorialStatus,
} from '../../storyboard/public-api';
import { provideTestEngine } from '../../tests/TestEngine';
import { StoryboardControlsModel, StoryboardPageModel } from '../models/StoryboardPageModel';
import { StoryboardHandler } from './StoryboardHandler';

@Component({
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="controls" />`,
})
class StoryboardControlsHost {
  readonly controls = new StoryboardControlsModel();
}

@Component({
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="page" />`,
})
class StoryboardPageHost {
  readonly page = new StoryboardPageModel();
}

function output<T>() {
  const subject = new Subject<T>();
  return subject;
}

function fakeDemo() {
  return {
    confirmedValue: signal(''),
    statusKey: signal(''),
    activeStep: signal<{ title: string } | undefined>(undefined),
    lastEvent: signal(''),
  };
}

function fakeInput() {
  const value = signal<unknown>('');
  return {
    label: signal('storyboardPage.name_label'),
    value,
    setValue: vi.fn((next: unknown) => value.set(next)),
    inputEvent: output<{ value: unknown; event: Event }>(),
  };
}

function fakeButton(name: string) {
  return { className: signal(`dcf-storyboard-model-${name}`), disabled: signal(name !== 'start') };
}

function fakeTutorial() {
  let status: TutorialStatus = 'idle';
  let active: { title: string } | undefined;
  const startedEvent = output<StoryboardTutorialState>();
  const steppedEvent = output<StoryboardTutorialState>();
  const finishedEvent = output<TutorialStatus>();
  const service = { clearPersisted: vi.fn(), bind: vi.fn() };
  const scenario = signal(undefined);
  const tutorial = {
    start: vi.fn(() => {
      status = 'running';
    }),
    next: vi.fn(async () => undefined),
    previous: vi.fn(),
    abort: vi.fn(),
    end: vi.fn(),
    status: () => status,
    active: () => active,
    startedEvent,
    steppedEvent,
    finishedEvent,
    service,
    scenario,
  };
  return {
    tutorial,
    startedEvent,
    steppedEvent,
    finishedEvent,
    service,
    scenario,
    setStatus: (next: TutorialStatus) => {
      status = next;
    },
    setActive: (next?: { title: string }) => {
      active = next;
    },
  };
}

function reset() {
  StoryboardHandler.tutorial = undefined;
  StoryboardHandler.demo = undefined;
  StoryboardHandler.nameInput = undefined;
  StoryboardHandler.personName = '';
  StoryboardHandler.buttons.clear();
}

async function render(handler: StoryboardHandler, component: object): Promise<void> {
  await handler.render.call(component, component);
}

describe('StoryboardHandler', () => {
  beforeEach(reset);

  it('subscribes once to all tutorial outputs and mirrors lifecycle state', async () => {
    const handler = new StoryboardHandler();
    const demo = fakeDemo();
    const { tutorial, startedEvent, steppedEvent, finishedEvent, service, scenario, setStatus, setActive } = fakeTutorial();
    await render(handler, demo);
    await render(handler, tutorial);

    expect(service.clearPersisted).toHaveBeenCalledOnce();
    expect(scenario()).toBeDefined();
    expect(demo.statusKey()).toBe('storyboardPage.status_idle');
    expect(demo.activeStep()).toBeUndefined();

    const state = { scenarioId: 'tour', cursor: 1, steps: [{ title: 'Welcome' }] } as StoryboardTutorialState;
    setStatus('running');
    setActive({ title: 'Welcome' });
    startedEvent.next(state);
    expect(demo.lastEvent()).toBe('storyboardPage.event_started');
    expect(demo.statusKey()).toBe('storyboardPage.status_running');
    expect(demo.activeStep()).toEqual({ title: 'Welcome' });

    steppedEvent.next({ ...state, steps: [{ title: 'Name' }] } as StoryboardTutorialState);
    expect(demo.lastEvent()).toBe('storyboardPage.event_stepped');
    finishedEvent.next('completed');
    expect(demo.lastEvent()).toBe('storyboardPage.event_finished');

    await render(handler, tutorial);
    expect(startedEvent.observers).toHaveLength(1);
    expect(steppedEvent.observers).toHaveLength(1);
    expect(finishedEvent.observers).toHaveLength(1);
  });

  it('soft spotlight blur excludes highlighted targets and preserves overlay holes', () => {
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
    const scenario = StoryboardHandler.tutorialScenario;
    const focus = scenario.focus as TutorialFocusStrategy;
    const context: TutorialFocusContext = {
      step: scenario.steps[0],
      state: {
        scenarioId: scenario.id,
        context: {},
        steps: scenario.steps,
        cursor: 0,
        completed: [],
        status: 'running',
      },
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

  it('captures the name input, mirrors typed text and confirms it into the status panel', async () => {
    const handler = new StoryboardHandler();
    const demo = fakeDemo();
    const input = fakeInput();
    await render(handler, input);
    await render(handler, demo);
    input.inputEvent.next({ value: 'Ada', event: new Event('input') });
    expect(input.value()).toBe('Ada');
    await handler.handleClick(undefined, undefined, 'confirm');
    expect(demo.confirmedValue()).toBe('Ada');

    await render(handler, input);
    input.inputEvent.next({ value: 'Grace', event: new Event('input') });
    await handler.handleClick(undefined, undefined, 'confirm');
    expect(input.value()).toBe('Grace');
    expect(demo.confirmedValue()).toBe('Grace');
    expect(input.inputEvent.observers).toHaveLength(1);
  });

  it('restores the stored name into a newly captured input and confirms it', async () => {
    const handler = new StoryboardHandler();
    const demo = fakeDemo();
    const first = fakeInput();
    await render(handler, first);
    await render(handler, demo);
    first.inputEvent.next({ value: 'Ada', event: new Event('input') });

    const second = fakeInput();
    await render(handler, second);
    await handler.handleClick(undefined, undefined, 'confirm');

    expect(second.value()).toBe('Ada');
    expect(demo.confirmedValue()).toBe('Ada');
  });

  it('points the confirm tutorial step at the model confirm hook', () => {
    const confirm = StoryboardHandler.tutorialScenario.steps.find((step) => step.id === 'confirm')!;
    expect(confirm.target).toBe('.dcf-storyboard-model-confirm');
    expect(confirm.whitelist).toEqual(['.dcf-storyboard-model-confirm', '.dcf-storyboard-model-controls']);
  });

  it('drives all five tutorial buttons and their disabled state', async () => {
    const handler = new StoryboardHandler();
    const { tutorial, setStatus } = fakeTutorial();
    await render(handler, tutorial);
    for (const name of ['start', 'next', 'previous', 'abort', 'end']) await render(handler, fakeButton(name));
    expect(StoryboardHandler.buttons.get('start')?.disabled()).toBe(false);
    expect(StoryboardHandler.buttons.get('next')?.disabled()).toBe(true);

    await handler.handleClick(undefined, undefined, 'start');
    expect(tutorial.start).toHaveBeenCalledOnce();
    setStatus('running');
    StoryboardHandler.sync();
    expect(StoryboardHandler.buttons.get('start')?.disabled()).toBe(true);
    expect(StoryboardHandler.buttons.get('next')?.disabled()).toBe(false);
    await handler.handleClick(undefined, undefined, 'next');
    await handler.handleClick(undefined, undefined, 'previous');
    await handler.handleClick(undefined, undefined, 'abort');
    await handler.handleClick(undefined, undefined, 'end');
    expect(tutorial.next).toHaveBeenCalledOnce();
    expect(tutorial.previous).toHaveBeenCalledOnce();
    expect(tutorial.abort).toHaveBeenCalledOnce();
    expect(tutorial.end).toHaveBeenCalledOnce();
  });

  it('registers rendered controls and enables the row actions when Start is clicked', async () => {
    await TestBed.configureTestingModule({
      imports: [StoryboardControlsHost, TranslateModule.forRoot()],
      providers: provideTestEngine(),
    }).compileComponents();
    const { tutorial } = fakeTutorial();
    await render(new StoryboardHandler(), tutorial);
    const fixture = TestBed.createComponent(StoryboardControlsHost);
    const host = fixture.nativeElement as HTMLElement;
    const button = (action: string) => host.querySelector<HTMLButtonElement>(`button.dcf-storyboard-model-${action}`)!;

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(button('start')?.disabled).toBe(false);
      expect(button('next')?.disabled).toBe(true);
    });
    button('start').click();
    fixture.detectChanges();

    expect(button('start').disabled).toBe(true);
    for (const action of ['next', 'previous', 'abort', 'end'] as const) {
      const control = button(action);
      expect(control.disabled).toBe(false);
      control.click();
      expect(tutorial[action]).toHaveBeenCalledOnce();
    }
  });

  it('renders every tutorial target selector in the model controls', async () => {
    await TestBed.configureTestingModule({
      imports: [StoryboardPageHost, TranslateModule.forRoot()],
      providers: provideTestEngine(),
    }).compileComponents();
    const fixture = TestBed.createComponent(StoryboardPageHost);
    const host = fixture.nativeElement as HTMLElement;

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(host.querySelector('#tutorial-name')).toBeTruthy();
      expect(host.querySelector('.dcf-storyboard-model-confirm')).toBeTruthy();
    });
    expect(host.querySelector('[data-tutorial="playground"]')).toBeTruthy();
    expect(host.querySelector('.dcf-storyboard-model-controls')).toBeTruthy();
    for (const step of StoryboardHandler.tutorialScenario.steps) {
      if (step.target) expect(host.querySelector(step.target), `${step.id} target ${step.target}`).toBeTruthy();
      for (const selector of step.whitelist ?? []) {
        expect(host.querySelector(selector), `${step.id} whitelist ${selector}`).toBeTruthy();
      }
    }
  });
});
