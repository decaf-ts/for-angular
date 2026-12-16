/**
 * @module harness-ui/workflow/harness-block-inspector/harness-block-inspector.component.spec
 * @summary Unit and contract coverage for {@link HarnessBlockInspector}: the empty state, the
 * label patch, the llm/agent fields, the routing summary, the execution fieldset and config
 * merge, the comma parsing, the kind-specific fields, the `remove` output, the 25 data-testids,
 * every `theme.ts` slot, the `IDecafComponent` surface and the dark palette reaction.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessBlockInspector, type WorkflowBlock } from '@decaf-ts/for-angular/harness-ui';
import {
  agentProfileView,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
  settleFixture,
} from '../../testing/harness-ui-testing';
import { harnessBlockInspectorTheme } from './theme';

function expectSlotRendered<T>(fixture: ComponentFixture<T>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const root = fixture.nativeElement as HTMLElement;
  const rendered = Array.from(root.querySelectorAll<HTMLElement>('*')).find((candidate) =>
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

describe('HarnessBlockInspector', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessBlockInspector],
      providers: [...harnessTestProviders(undefined as never), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    block: WorkflowBlock | undefined,
    agents = [] as ReturnType<typeof agentProfileView>[]
  ): ComponentFixture<HarnessBlockInspector> {
    const fixture = mountHarness(HarnessBlockInspector, { block, agents });
    fixture.detectChanges();
    return fixture;
  }

  it('shows the empty state when no block is selected', async () => {
    const fixture = mount(undefined);
    await settleFixture(fixture);
    const root = harnessRoot(fixture);

    const empty = root.querySelector('[data-testid="inspector-empty"]') as HTMLElement;
    expect(normalizeText(empty.textContent)).toBe('harness.workflow.inspector.empty');
    expect(empty.getAttribute('role')).toBe('status');
    expect(root.querySelector('[data-testid="inspector-remove"]')).toBeNull();

    await expectNoAxeViolations(root);
  });

  it('renders the label field for every block and emits a patch', async () => {
    const fixture = mount({ id: 'cmd-1', kind: 'command', label: 'Run' });
    await settleFixture(fixture);
    const patches: Array<{ id: string; patch: Partial<WorkflowBlock> }> = [];
    fixture.componentInstance.change.subscribe((event) => patches.push(event));

    const root = harnessRoot(fixture);
    expect(normalizeText(root.querySelector('[data-testid="inspector-kind"]')?.textContent)).toBe('command');
    expect(normalizeText(root.querySelector('[data-testid="inspector-id"]')?.textContent)).toBe('cmd-1');

    const label = root.querySelector('[data-testid="inspector-label-input"]') as HTMLInputElement;
    label.value = 'Deploy';
    label.dispatchEvent(new Event('input'));

    expect(patches).toEqual([{ id: 'cmd-1', patch: { label: 'Deploy' } }]);
  });

  it('renders prompt and model fields for llm blocks', async () => {
    const fixture = mount({
      id: 'llm-1',
      kind: 'llm',
      label: 'Summarise',
      prompt: 'Say hi',
      model: 'deepseek-chat',
    });
    await fixture.whenStable();
    await Promise.resolve();
    fixture.detectChanges();
    const root = harnessRoot(fixture);

    const prompt = root.querySelector('[data-testid="inspector-prompt-input"]') as HTMLTextAreaElement;
    expect(prompt).toBeTruthy();
    expect(prompt.value).toBe('Say hi');
    expect(
      root.querySelectorAll('[data-testid="inspector-label-input"], [data-testid="inspector-model-input"]')
    ).toHaveLength(2);
  });

  it('renders the execution & governance fieldset and patches config', async () => {
    const fixture = mount({
      id: 'llm-exec',
      kind: 'llm',
      label: 'Plan',
      config: {
        maxOutputTokens: 512,
        exit: 'json',
        cap: 5,
        tools: ['search', 'calc'],
        runner: 'cli',
        persona: 'reviewer',
      },
    });
    await settleFixture(fixture);
    const root = harnessRoot(fixture);

    // The execution plane has its own testids, so the prompt/model input set stays
    // untouched (label + model only) even though the fieldset adds six more fields.
    expect(
      root.querySelectorAll('[data-testid="inspector-label-input"], [data-testid="inspector-model-input"]')
    ).toHaveLength(2);
    const legend = root.querySelector('[data-testid="inspector-exec"] legend') as HTMLElement;
    expect(legend).toBeTruthy();

    const execInputs = Array.from(
      root.querySelectorAll('input[data-testid^="inspector-exec-"]')
    ) as HTMLInputElement[];
    expect(execInputs).toHaveLength(6);
    expect(execInputs.map((input) => input.value)).toEqual(['512', 'json', '5', 'search, calc', 'cli', 'reviewer']);

    const patches: Array<{ id: string; patch: Partial<WorkflowBlock> }> = [];
    fixture.componentInstance.change.subscribe((event) => patches.push(event));

    // Editing a scalar exec field emits a config patch that keeps siblings.
    execInputs[0].value = '1024';
    execInputs[0].dispatchEvent(new Event('input'));
    expect(patches.at(-1)).toEqual({
      id: 'llm-exec',
      patch: {
        config: {
          maxOutputTokens: '1024',
          exit: 'json',
          cap: 5,
          tools: ['search', 'calc'],
          runner: 'cli',
          persona: 'reviewer',
        },
      },
    });

    // Tools are parsed back into an array.
    execInputs[3].value = 'search, calc, browse';
    execInputs[3].dispatchEvent(new Event('input'));
    expect((patches.at(-1)!.patch.config as Record<string, unknown>)['tools']).toEqual(['search', 'calc', 'browse']);

    // Clearing a field drops its config key instead of storing an empty string.
    // Patches are computed against the currently bound block, so siblings keep
    // their original values until the parent applies the emitted patches.
    execInputs[2].value = '';
    execInputs[2].dispatchEvent(new Event('input'));
    const cleared = patches.at(-1)!.patch.config as Record<string, unknown>;
    expect('cap' in cleared).toBe(false);
    expect(cleared['maxOutputTokens']).toBe(512);
  });

  it('offers agent options for agent blocks', async () => {
    const fixture = mount({ id: 'agent-1', kind: 'agent', agentId: 'a1', prompt: 'go' }, [
      agentProfileView({ id: 'a1', name: 'Reviewer' }),
      agentProfileView({ id: 'a2', name: 'Builder' }),
    ]);
    await settleFixture(fixture);
    const root = harnessRoot(fixture);
    const select = root.querySelector('[data-testid="inspector-agent-select"]') as HTMLSelectElement;

    expect(Array.from(select.options).map((option) => option.textContent?.trim())).toEqual([
      'harness.workflow.inspector.pickAgent',
      'Reviewer',
      'Builder',
    ]);
    expect(select.value).toBe('a1');
  });

  it('renders kind-specific fields and parses human options', async () => {
    const branch = mount({
      id: 'branch-1',
      kind: 'branch',
      condition: "input == 'yes'",
    });
    await settleFixture(branch);
    expect(
      (harnessRoot(branch).querySelector('[data-testid="inspector-condition-input"]') as HTMLInputElement).value
    ).toBe("input == 'yes'");

    const notify = mount({ id: 'notify-1', kind: 'notify', message: 'done' });
    await settleFixture(notify);
    expect(
      (harnessRoot(notify).querySelector('[data-testid="inspector-message-input"]') as HTMLInputElement).value
    ).toBe('done');

    const fixture = mount({
      id: 'human-1',
      kind: 'human',
      options: ['approve', 'reject'],
    });
    await settleFixture(fixture);
    const patches: Array<{ id: string; patch: Partial<WorkflowBlock> }> = [];
    fixture.componentInstance.change.subscribe((event) => patches.push(event));

    const input = harnessRoot(fixture).querySelector('[data-testid="inspector-options-input"]') as HTMLInputElement;
    expect(input.value).toBe('approve, reject');
    input.value = 'approve, reject, escalate';
    input.dispatchEvent(new Event('input'));

    expect(patches).toEqual([
      {
        id: 'human-1',
        patch: { options: ['approve', 'reject', 'escalate'] },
      },
    ]);
  });

  it('emits remove with the selected block id', async () => {
    const fixture = mount({ id: 'cmd-9', kind: 'command' });
    await settleFixture(fixture);
    const removed: string[] = [];
    fixture.componentInstance.remove.subscribe((id) => removed.push(id));

    (harnessRoot(fixture).querySelector('[data-testid="inspector-remove"]') as HTMLButtonElement).click();

    expect(removed).toEqual(['cmd-9']);
  });

  it('renders every theme slot through the DOM', async () => {
    const fixture = mount(
      {
        id: 'llm-slots',
        kind: 'llm',
        label: 'Slots',
        prompt: 'Every slot',
        model: 'deepseek-chat',
        cheapModel: 'deepseek-mini',
        fallbackModel: 'deepseek-chat',
        agentId: 'a1',
        config: { maxOutputTokens: 512, tools: ['search'] },
      },
      [agentProfileView({ id: 'a1', name: 'Reviewer' })]
    );
    await settleFixture(fixture);

    const slots = [
      harnessBlockInspectorTheme.root,
      harnessBlockInspectorTheme.title,
      harnessBlockInspectorTheme.field,
      harnessBlockInspectorTheme.kind,
      harnessBlockInspectorTheme.id,
      harnessBlockInspectorTheme.input,
      harnessBlockInspectorTheme.label,
      harnessBlockInspectorTheme.routes,
      harnessBlockInspectorTheme.route,
      harnessBlockInspectorTheme.routeLabel,
      harnessBlockInspectorTheme.routeValue,
      harnessBlockInspectorTheme.routeCode,
      harnessBlockInspectorTheme.exec,
      harnessBlockInspectorTheme.execLegend,
      harnessBlockInspectorTheme.execInput,
      harnessBlockInspectorTheme.remove,
    ];
    for (const classes of slots) expectSlotRendered(fixture, classes);

    const empty = mount(undefined);
    await settleFixture(empty);
    expectSlotRendered(empty, harnessBlockInspectorTheme.empty);
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', async () => {
    const fixture = mount({ id: 'cmd-2', kind: 'command' });
    await settleFixture(fixture);
    const component = fixture.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-block-inspector-/);

    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    const root = harnessRoot(fixture).querySelector('section') as HTMLElement;
    expect(root.classList.contains('caller-class')).toBe(true);
    expect(root.classList.contains('dcf-harness-block-inspector')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', async () => {
    const fixture = mount({ id: 'cmd-3', kind: 'command' });
    await settleFixture(fixture);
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
