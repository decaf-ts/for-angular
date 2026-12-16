/**
 * @module harness-ui/studio/harness-agent-test-bench/harness-agent-test-bench.component.spec
 * @summary Unit and contract coverage for {@link HarnessAgentTestBench}: the no-agent disabled
 * rule, the run/result/error transitions through the fake API, the data-testid contract, every
 * `theme.ts` slot, the `IDecafComponent` surface and the dark palette reaction.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { HarnessAgentTestBench } from '@decaf-ts/for-angular/harness-ui';
import {
  agentProfileView,
  agentTestBenchResult,
  buttonByText,
  createFakeHarnessApi,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from '../../testing/harness-ui-testing';
import { harnessAgentTestBenchTheme } from './theme';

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

describe('HarnessAgentTestBench', () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessAgentTestBench],
      providers: [...harnessTestProviders(api), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(agent?: ReturnType<typeof agentProfileView>): ComponentFixture<HarnessAgentTestBench> {
    const fixture = mountHarness(HarnessAgentTestBench, { agent });
    fixture.detectChanges();
    return fixture;
  }

  it('disables the run button until an agent is selected', async () => {
    const fixture = mount();
    const run = buttonByText(fixture, 'harness.studio.test.run')!;

    expect(run.disabled).toBe(true);
    expect(harnessRoot(fixture).querySelector('[data-testid="agent-test-result"]')).toBeNull();
    expect(harnessRoot(fixture).querySelector('[data-testid="agent-test-run"]')).toBe(run);

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it('runs the selected agent and renders provider, cost, tokens and output', () => {
    api.testAgent.mockReturnValue(
      of(
        agentTestBenchResult({
          provider: 'deepseek',
          model: 'deepseek-chat',
          output: 'hello from the bench',
          inputTokens: 12,
          outputTokens: 8,
          totalCost: 0.0042,
          currency: 'USD',
        })
      )
    );
    const fixture = mount(agentProfileView({ id: 'a1', name: 'Reviewer' }));
    fixture.componentInstance.input.set('say hi');
    fixture.detectChanges();

    buttonByText(fixture, 'harness.studio.test.run')!.click();
    fixture.detectChanges();

    expect(api.testAgent).toHaveBeenCalledWith('a1', { input: 'say hi' });
    expect(fixture.componentInstance.busy()).toBe(false);
    const root = harnessRoot(fixture);
    const meta = normalizeText(root.querySelector('[data-testid="agent-test-meta"]')?.textContent);
    expect(meta).toContain('deepseek / deepseek-chat');
    expect(meta).toContain('0.0042');
    expect(meta).toContain('20 tokens');
    expect(normalizeText(root.querySelector('[data-testid="agent-test-output"]')?.textContent)).toBe(
      'hello from the bench'
    );
  });

  it('renders the error state when the bench call fails', () => {
    api.testAgent.mockReturnValue(throwError(() => ({ status: 429, error: 'rate limited' })));
    const fixture = mount(agentProfileView({ id: 'a1', name: 'Reviewer' }));
    buttonByText(fixture, 'harness.studio.test.run')!.click();
    fixture.detectChanges();

    const alert = harnessRoot(fixture).querySelector('[data-testid="agent-test-error"]') as HTMLElement;
    expect(alert.getAttribute('role')).toBe('alert');
    expect(normalizeText(alert.textContent)).toContain('rate limited');
    expect(fixture.componentInstance.busy()).toBe(false);
  });

  it('renders every theme slot through the DOM', () => {
    api.testAgent.mockReturnValue(
      of(
        agentTestBenchResult({
          provider: 'deepseek',
          model: 'deepseek-chat',
          output: 'slots',
          inputTokens: 1,
          outputTokens: 2,
          totalCost: 0.001,
          currency: 'USD',
        })
      )
    );
    const fixture = mount(agentProfileView({ id: 'a1', name: 'Reviewer' }));
    fixture.componentInstance.input.set('hello');
    fixture.detectChanges();
    buttonByText(fixture, 'harness.studio.test.run')!.click();
    fixture.detectChanges();

    const slots = [
      harnessAgentTestBenchTheme.root,
      harnessAgentTestBenchTheme.head,
      harnessAgentTestBenchTheme.title,
      harnessAgentTestBenchTheme.pill,
      harnessAgentTestBenchTheme.body,
      harnessAgentTestBenchTheme.bubble,
      harnessAgentTestBenchTheme.bubbleSys,
      harnessAgentTestBenchTheme.bubbleUser,
      harnessAgentTestBenchTheme.bubbleAgent,
      harnessAgentTestBenchTheme.meta,
      harnessAgentTestBenchTheme.foot,
      harnessAgentTestBenchTheme.input,
      harnessAgentTestBenchTheme.button,
    ];
    for (const classes of slots) expectSlotRendered(fixture, classes);

    api.testAgent.mockReturnValue(throwError(() => ({ status: 500, error: 'boom' })));
    const failing = mount(agentProfileView({ id: 'a2', name: 'Reviewer' }));
    buttonByText(failing, 'harness.studio.test.run')!.click();
    failing.detectChanges();
    expectSlotRendered(failing, harnessAgentTestBenchTheme.error);
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    const fixture = mount();
    const component = fixture.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-agent-test-bench-/);

    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    const root = harnessRoot(fixture).querySelector('section') as HTMLElement;
    expect(root.classList.contains('caller-class')).toBe(true);
    expect(root.classList.contains('dcf-harness-agent-test-bench')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount();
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
