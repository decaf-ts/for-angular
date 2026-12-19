import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, ElementRef, isSignal, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { NgxMediaService } from '@decaf-ts/for-angular';

import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { DcfChatSkillRowComponent } from './chat-skill-row.component';
import { chatSkillRowTheme } from './theme';
import {
  firstLine,
  resolveSkillInstructions,
  resolveSkillName,
  resolveSkillRowView,
  resolveSkillState,
} from './skill-row.model';

let dark = signal(false);

function providers() {
  return [
    {
      provide: NgxMediaService,
      useValue: {
        isDarkModeSignal: dark,
        toggleClass: (host: ElementRef<HTMLElement>, name: string, value: boolean) =>
          host.nativeElement.classList.toggle(name, value),
      },
    },
  ];
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatSkillRowComponent> {
  const fixture = TestBed.createComponent(DcfChatSkillRowComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatSkillRowComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function triggerOf(fixture: ComponentFixture<DcfChatSkillRowComponent>): HTMLButtonElement {
  return element(fixture).querySelector('.dcf-chat-skill-row__trigger') as HTMLButtonElement;
}

function statusIconOf(fixture: ComponentFixture<DcfChatSkillRowComponent>): DcfChatIconComponent {
  const status = fixture.debugElement.query(By.css('.dcf-chat-skill-row__status'));
  return status.query(By.directive(DcfChatIconComponent)).componentInstance as DcfChatIconComponent;
}

/**
 * Asserts one theme slot renders: scans the DOM for ONE element carrying every token of the
 * slot's class string, then asserts each token individually (theme contract rule).
 */
function expectSlotRendered(root: HTMLElement, classes: string, message: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const host = Array.from(root.querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(host, `${message}: no element carries the full slot class list`).toBeTruthy();
  for (const token of tokens) {
    expect((host as HTMLElement).classList.contains(token), `${message}: missing "${token}"`).toBe(true);
  }
}

/** Direct theme render used to prove the `stopped` accent, unreachable through `resolveSkillState`. */
@Component({
  standalone: true,
  template: `<div [class]="stateClass">stopped state</div>`,
})
class SkillRowStateHostComponent {
  readonly stateClass = chatSkillRowTheme.state.stopped;
}

describe('chat skill row view model', () => {
  it('resolves the skill name from an object, a JSON string, a truncated string and the raw name', () => {
    expect(resolveSkillName({ name: 'summarize-release' }, 'skill')).toBe('summarize-release');
    expect(resolveSkillName('{"name":"review-changes"}', 'skill')).toBe('review-changes');
    expect(resolveSkillName('{"name":"review-cha', 'skill')).toBe('{"name":"review-cha');
    expect(resolveSkillName(undefined, 'skill')).toBe('skill');
    expect(resolveSkillName({ other: 1 }, 'fallback-name')).toBe('fallback-name');
  });

  it('keeps only the first physical line', () => {
    expect(firstLine('first\nsecond')).toBe('first');
    expect(firstLine('only')).toBe('only');
  });

  it('serializes the instructions of a string, an empty string, null and an object', () => {
    expect(resolveSkillInstructions('Use the checklist.')).toBe('Use the checklist.');
    expect(resolveSkillInstructions('')).toBeNull();
    expect(resolveSkillInstructions(null)).toBeNull();
    expect(resolveSkillInstructions(undefined)).toBeNull();
    expect(resolveSkillInstructions({ steps: 2 })).toBe('{\n  "steps": 2\n}');
  });

  it('maps every tool status onto the four display states', () => {
    expect(resolveSkillState('queued')).toBe('running');
    expect(resolveSkillState('running')).toBe('running');
    expect(resolveSkillState('succeeded')).toBe('ok');
    expect(resolveSkillState('failed')).toBe('error');
  });

  it('summarizes the error only in the error state and expands only with instructions', () => {
    const failed = resolveSkillRowView({
      name: 'skill',
      status: 'failed',
      input: { name: 'review-changes' },
      output: 'Skill timed out\nsecond line',
      error: 'Skill timed out\nsecond line',
    });
    expect(failed.state).toBe('error');
    expect(failed.title).toBe('review-changes');
    expect(failed.errorSummary).toBe('Skill timed out');

    const succeeded = resolveSkillRowView({
      name: 'skill',
      status: 'succeeded',
      output: 'Body',
      error: 'ignored',
    });
    expect(succeeded.errorSummary).toBeNull();
    expect(succeeded.expandable).toBe(true);

    const empty = resolveSkillRowView({ name: 'skill', status: 'succeeded', output: null });
    expect(empty.expandable).toBe(false);
    expect(empty.instructions).toBeNull();
  });
});

describe('DcfChatSkillRowComponent', () => {
  beforeEach(() => {
    dark = signal(false);
    TestBed.configureTestingModule({ imports: [DcfChatSkillRowComponent], providers: providers() });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the label, the resolved skill name and the collapsed state text', () => {
    const fixture = mount({ toolInput: { name: 'summarize-release' } });
    const host = element(fixture);

    expect(host.querySelector('.dcf-chat-skill-row__label')?.textContent?.trim()).toBe('Skill');
    expect(host.querySelector('.dcf-chat-skill-row__name')?.textContent?.trim()).toBe('summarize-release');
    expect(host.querySelector('.dcf-chat-skill-row__state')?.textContent?.trim()).toBe('running');
    expect(host.querySelector('section')?.getAttribute('data-state')).toBe('running');
  });

  it('renders the status icon and the state text of every reachable state', () => {
    const cases = [
      { status: 'queued', state: 'running', icon: 'loader' },
      { status: 'running', state: 'running', icon: 'loader' },
      { status: 'succeeded', state: 'ok', icon: 'check' },
      { status: 'failed', state: 'error', icon: 'x' },
    ] as const;

    for (const entry of cases) {
      const fixture = mount({ status: entry.status });
      expect(statusIconOf(fixture).name()).toBe(entry.icon);
      expect(element(fixture).querySelector('.dcf-chat-skill-row__state')?.textContent?.trim()).toBe(entry.state);
      expect(element(fixture).querySelector('section')?.getAttribute('data-state')).toBe(entry.state);
      fixture.destroy();
    }
  });

  it('disables the trigger and renders no chevron or disclosure region without output', () => {
    const fixture = mount({ toolOutput: null, open: true });
    const host = element(fixture);
    const trigger = triggerOf(fixture);

    expect(trigger.hasAttribute('disabled')).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBeNull();
    expect(trigger.getAttribute('aria-controls')).toBeNull();
    expect(host.querySelector('.dcf-chat-skill-row__chevron')).toBeNull();
    expect(host.querySelector('.dcf-chat-skill-row__instructions')).toBeNull();
  });

  it('expands the instructions region with the generated content id', () => {
    const fixture = mount({ toolOutput: 'Use the release checklist.', open: true });
    const host = element(fixture);
    const trigger = triggerOf(fixture);
    const region = host.querySelector('.dcf-chat-skill-row__instructions') as HTMLElement;

    expect(region).not.toBeNull();
    expect(region.id).toBe(fixture.componentInstance.contentId);
    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('data-state')).toBe('running');
    expect(region.querySelector('.dcf-chat-skill-row__body')?.textContent).toContain('Use the release checklist.');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(fixture.componentInstance.contentId);
    expect(host.querySelector('.dcf-chat-skill-row__chevron')).not.toBeNull();
  });

  it('renders the first error line with role alert in the error state', () => {
    const fixture = mount({
      status: 'failed',
      error: 'Skill timed out after 30s\nsecond line',
    });
    const error = element(fixture).querySelector('.dcf-chat-skill-row__error') as HTMLElement;

    expect(error).not.toBeNull();
    expect(error.getAttribute('role')).toBe('alert');
    expect(error.textContent?.trim()).toBe('Skill timed out after 30s');
  });

  it('emits the toggle output on trigger activation and expands on the caller side', () => {
    const fixture = mount({ toolOutput: 'Instructions' });
    const events: boolean[] = [];
    fixture.componentInstance.toggleEvent.subscribe((value) => events.push(value));
    const trigger = triggerOf(fixture);

    trigger.click();
    fixture.detectChanges();
    expect(events).toEqual([true]);
    expect(fixture.componentInstance.expanded()).toBe(true);
    expect(element(fixture).querySelector('.dcf-chat-skill-row__instructions')).not.toBeNull();

    trigger.click();
    fixture.detectChanges();
    expect(events).toEqual([true, false]);
    expect(element(fixture).querySelector('.dcf-chat-skill-row__instructions')).toBeNull();
  });

  it('marks the running name while a call is in flight', () => {
    const fixture = mount({ status: 'running' });
    const name = element(fixture).querySelector('.dcf-chat-skill-row__name') as HTMLElement;
    expect(name.classList.contains('dcf-chat-skill-row__name--running')).toBe(true);

    fixture.componentRef.setInput('status', 'succeeded');
    fixture.detectChanges();
    expect(name.classList.contains('dcf-chat-skill-row__name--running')).toBe(false);
  });

  it('joins the theme root with the caller className in elementClass', () => {
    const fixture = mount({ className: 'custom-root' });
    const component = fixture.componentInstance;

    expect(component.elementClass()).toContain(chatSkillRowTheme.root);
    expect(component.elementClass()).toContain('custom-root');
    expect(element(fixture).querySelector('section')?.className).toContain('custom-root');
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    dark.set(true);
    expect((mount().nativeElement as HTMLElement).classList).toContain('dcf-palette-dark');
    expect((mount({ enableDarkMode: false }).nativeElement as HTMLElement).classList).not.toContain('dcf-palette-dark');
  });

  it('exposes the IDecafComponent members as signals', () => {
    const component = mount().componentInstance as unknown as Record<string, unknown>;
    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'])
      expect(isSignal(component[name])).toBe(true);
  });

  it('renders every theme slot through the DOM', () => {
    const open = element(mount({ toolInput: { name: 'review-changes' }, toolOutput: 'Check the files.', open: true }));
    for (const [slot, classes] of Object.entries({
      root: chatSkillRowTheme.root,
      trigger: chatSkillRowTheme.trigger,
      label: chatSkillRowTheme.label,
      separator: chatSkillRowTheme.separator,
      name: chatSkillRowTheme.name,
      nameRunning: chatSkillRowTheme.nameRunning,
      status: chatSkillRowTheme.status,
      chevron: chatSkillRowTheme.chevron,
      instructions: chatSkillRowTheme.instructions,
      body: chatSkillRowTheme.body,
    }))
      expectSlotRendered(open, classes, slot);

    const failed = element(mount({ status: 'failed', error: 'boom', toolOutput: 'x', open: true }));
    expectSlotRendered(failed, chatSkillRowTheme.error, 'error');
    expectSlotRendered(failed, chatSkillRowTheme.instructionsError, 'instructionsError');
  });

  it('renders every state accent through the DOM', () => {
    const running = element(mount());
    expectSlotRendered(running, chatSkillRowTheme.state.running, 'state.running');

    const ok = element(mount({ status: 'succeeded' }));
    expectSlotRendered(ok, chatSkillRowTheme.state.ok, 'state.ok');

    const error = element(mount({ status: 'failed' }));
    expectSlotRendered(error, chatSkillRowTheme.state.error, 'state.error');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [SkillRowStateHostComponent], providers: providers() });
    const stopped = TestBed.createComponent(SkillRowStateHostComponent);
    stopped.detectChanges();
    expectSlotRendered(stopped.nativeElement as HTMLElement, chatSkillRowTheme.state.stopped, 'state.stopped');
    stopped.destroy();
  });
});
