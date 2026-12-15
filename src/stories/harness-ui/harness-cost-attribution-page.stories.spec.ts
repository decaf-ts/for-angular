import { HarnessCostAttributionPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  BreakdownScope,
  DarkMode,
  Default,
  Empty,
  Error as ErrorStory,
  GuardrailsOff,
  HardStop,
  Hr,
  NoBudget,
  ProviderLimits,
} from './harness-cost-attribution-page.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-cost-attribution-page.stories — Storybook contract', () => {
  it('exposes the Harness/Cost Attribution meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Cost Attribution');
    expect(stories.component).toBe(HarnessCostAttributionPage);
    expect(Default).toBeDefined();
    expect(Hr).toBeDefined();
    expect(HardStop).toBeDefined();
    expect(ProviderLimits).toBeDefined();
    expect(GuardrailsOff).toBeDefined();
    expect(NoBudget).toBeDefined();
    expect(ErrorStory).toBeDefined();
    expect(Empty).toBeDefined();
    expect(BreakdownScope).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.rows).toHaveLength(5);
    expect(metaArgs.error).toBeNull();
    expect(metaArgs.budget.limit).toBeGreaterThan(metaArgs.budget.spent);
    expect(metaArgs.providerLimits).toHaveLength(2);
    expect(metaArgs.guardrails.hardStop).toBe(true);
    expect(metaArgs.guardrails.askFirst).toBe(true);
  });

  it('wires the per-story args and interactions', () => {
    expect(argsOf(Hr).rows).toHaveLength(4);
    expect(argsOf(HardStop).budget.spent).toBe(argsOf(HardStop).budget.limit);
    expect(argsOf(ProviderLimits).providerLimits).toHaveLength(2);
    expect(argsOf(GuardrailsOff).guardrails.hardStop).toBe(false);
    expect(argsOf(GuardrailsOff).guardrails.fallback).toBe(false);
    expect(argsOf(NoBudget).budget).toBeNull();
    expect(argsOf(NoBudget).providerLimits).toEqual([]);
    expect(argsOf(NoBudget).guardrails).toBeNull();
    expect(argsOf(ErrorStory).rows).toEqual([]);
    expect(argsOf(ErrorStory).error).toBe('Cost ledger unavailable.');
    expect(argsOf(Empty).rows).toEqual([]);
    expect(argsOf(Empty).error).toBeNull();
    expect(typeof (BreakdownScope as any).play).toBe('function');
  });
});
