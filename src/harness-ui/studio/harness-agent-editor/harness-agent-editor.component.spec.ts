import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessAgentEditor, type AgentProfileRequest } from '@decaf-ts/for-angular/harness-ui';
import {
  agentProfileView,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from '../../testing/harness-ui-testing';
import { harnessAgentEditorTheme } from './theme';

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessAgentEditor>,
  testId: string
): T | null {
  return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
}

function expectSlotRendered(fixture: ComponentFixture<HarnessAgentEditor>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(harnessRoot(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

let mediaDark: WritableSignal<boolean>;

function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

describe('HarnessAgentEditor', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessAgentEditor],
      providers: [...harnessTestProviders(undefined as never), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(agent?: ReturnType<typeof agentProfileView>): ComponentFixture<HarnessAgentEditor> {
    const fixture = mountHarness(HarnessAgentEditor, { agent });
    fixture.detectChanges();
    return fixture;
  }

  it('renders the new-agent form with publish disabled', async () => {
    const fixture = mount();
    const root = harnessRoot(fixture);

    expect(normalizeText(byTestId(fixture, 'agent-title')?.textContent)).toBe('harness.studio.editor.newTitle');
    const publish = Array.from(root.querySelectorAll('button')).find(
      (button) => normalizeText(button.textContent) === 'harness.studio.action.publish'
    ) as HTMLButtonElement;
    expect(publish.disabled).toBe(true);
    expect(byTestId(fixture, 'agent-revision')).toBeNull();

    await expectNoAxeViolations(root);
  });

  it('populates every field from the selected agent', () => {
    const fixture = mount(
      agentProfileView({
        id: 'a1',
        name: 'Reviewer',
        persona: 'Be careful',
        provider: 'deepseek',
        model: 'deepseek-chat',
        cheapModel: 'cheap',
        fallbackModel: 'fallback',
        tools: ['read', 'grep'],
        memory: 'mem',
        handoff: 'hand',
        revision: 3,
        publishedRevision: 2,
      })
    );
    const component = fixture.componentInstance;

    expect(component.name()).toBe('Reviewer');
    expect(component.persona()).toBe('Be careful');
    expect(component.provider()).toBe('deepseek');
    expect(component.model()).toBe('deepseek-chat');
    expect(component.cheapModel()).toBe('cheap');
    expect(component.fallbackModel()).toBe('fallback');
    expect(component.tools()).toBe('read, grep');
    expect(component.memory()).toBe('mem');
    expect(component.handoff()).toBe('hand');

    const revision = byTestId(fixture, 'agent-revision');
    expect(normalizeText(revision?.textContent)).toContain('v3');
    expect(normalizeText(byTestId(fixture, 'agent-title')?.textContent)).toBe('harness.studio.editor.editTitle');
  });

  it('emits a normalized create request on submit', () => {
    const fixture = mount();
    const saved: AgentProfileRequest[] = [];
    fixture.componentInstance.save.subscribe((request) => saved.push(request));

    const component = fixture.componentInstance;
    component.name.set('Builder');
    component.persona.set('Build things');
    component.provider.set('');
    component.model.set('deepseek-chat');
    component.cheapModel.set('');
    component.fallbackModel.set('fallback');
    component.tools.set('read, grep, read, ');
    component.memory.set('');
    component.handoff.set('');

    const form = harnessRoot(fixture).querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));

    expect(saved).toHaveLength(1);
    expect(saved[0]).toEqual({
      name: 'Builder',
      persona: 'Build things',
      provider: undefined,
      model: 'deepseek-chat',
      cheapModel: undefined,
      fallbackModel: 'fallback',
      tools: ['read', 'grep', 'read'],
      memory: undefined,
      handoff: undefined,
    });
  });

  it('emits publish only when an agent is selected', () => {
    const newFixture = mount();
    const newPublish: number[] = [];
    newFixture.componentInstance.publish.subscribe(() => newPublish.push(1));
    (
      Array.from(harnessRoot(newFixture).querySelectorAll('button')).find(
        (button) => normalizeText(button.textContent) === 'harness.studio.action.publish'
      ) as HTMLButtonElement
    ).click();
    expect(newPublish).toEqual([]);

    const editFixture = mount(agentProfileView({ id: 'a1', name: 'A' }));
    const publish: number[] = [];
    editFixture.componentInstance.publish.subscribe(() => publish.push(1));
    (
      Array.from(harnessRoot(editFixture).querySelectorAll('button')).find(
        (button) => normalizeText(button.textContent) === 'harness.studio.action.publish'
      ) as HTMLButtonElement
    ).click();
    expect(publish).toEqual([1]);
  });

  it('declares exactly the thirty-two theme slots', () => {
    expect(Object.keys(harnessAgentEditorTheme).sort()).toEqual(
      [
        'root',
        'header',
        'avatar',
        'heading',
        'title',
        'revision',
        'spacer',
        'pill',
        'pillSuccess',
        'grid',
        'panel',
        'panelSpan',
        'plabel',
        'row',
        'field',
        'input',
        'vars',
        'var',
        'kv',
        'kvValue',
        'mono',
        'toolList',
        'toolRow',
        'toolDot',
        'toggle',
        'muted',
        'scope',
        'scopeItem',
        'scopeItemActive',
        'actions',
        'button',
        'buttonPrimary',
      ].sort()
    );
  });

  it('renders every theme slot through the DOM', () => {
    const fixture = mount(
      agentProfileView({
        id: 'a1',
        name: 'Reviewer',
        description: 'Reviews things',
        persona: 'Be careful',
        provider: 'deepseek',
        model: 'deepseek-chat',
        tools: ['read', 'grep'],
        revision: 3,
        publishedRevision: 2,
        settings: { temperature: 0.2 },
      })
    );

    const populated = [
      harnessAgentEditorTheme.root,
      harnessAgentEditorTheme.header,
      harnessAgentEditorTheme.avatar,
      harnessAgentEditorTheme.heading,
      harnessAgentEditorTheme.title,
      harnessAgentEditorTheme.revision,
      harnessAgentEditorTheme.spacer,
      harnessAgentEditorTheme.pillSuccess,
      harnessAgentEditorTheme.grid,
      harnessAgentEditorTheme.panel,
      harnessAgentEditorTheme.panelSpan,
      harnessAgentEditorTheme.plabel,
      harnessAgentEditorTheme.row,
      harnessAgentEditorTheme.field,
      harnessAgentEditorTheme.input,
      harnessAgentEditorTheme.vars,
      harnessAgentEditorTheme.var,
      harnessAgentEditorTheme.kv,
      harnessAgentEditorTheme.kvValue,
      harnessAgentEditorTheme.mono,
      harnessAgentEditorTheme.toolList,
      harnessAgentEditorTheme.toolRow,
      harnessAgentEditorTheme.toolDot,
      harnessAgentEditorTheme.toggle,
      harnessAgentEditorTheme.scope,
      harnessAgentEditorTheme.scopeItem,
      harnessAgentEditorTheme.scopeItemActive,
      harnessAgentEditorTheme.actions,
      harnessAgentEditorTheme.button,
      harnessAgentEditorTheme.buttonPrimary,
    ];
    for (const classes of populated) expectSlotRendered(fixture, classes);

    fixture.componentRef.setInput('agent', undefined);
    fixture.detectChanges();

    for (const classes of [harnessAgentEditorTheme.pill, harnessAgentEditorTheme.muted]) {
      expectSlotRendered(fixture, classes);
    }
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    const fixture = mount(agentProfileView({ id: 'a1', name: 'Reviewer' }));
    const component = fixture.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-agent-editor-/);

    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    const form = harnessRoot(fixture).querySelector('form') as HTMLFormElement;
    expect(form.classList.contains('caller-class')).toBe(true);
    expect(form.classList.contains('dcf-harness-agent-editor')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount();
    const host = harnessRoot(fixture);
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);

    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
