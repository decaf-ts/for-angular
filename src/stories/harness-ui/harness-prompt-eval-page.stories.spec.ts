import { HarnessPromptEvalPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  EmptyResults,
  Error,
  HrScenario,
  Running,
  WithoutCaseDetail,
} from './harness-prompt-eval-page.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-prompt-eval-page.stories — Storybook contract', () => {
  it('exposes the Harness/Prompt Eval meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Prompt Eval');
    expect(stories.component).toBe(HarnessPromptEvalPage);
    expect(Default).toBeDefined();
    expect(HrScenario).toBeDefined();
    expect(Running).toBeDefined();
    expect(Error).toBeDefined();
    expect(WithoutCaseDetail).toBeDefined();
    expect(EmptyResults).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.title).toBe('ticket-classify');
    expect(typeof metaArgs.basePrompt).toBe('string');
    expect(metaArgs.variants).toHaveLength(2);
    expect(metaArgs.modelIds).toEqual(['gpt-5-mini', 'claude-haiku-4.5']);
    expect(metaArgs.selectedModels).toEqual(['gpt-5-mini']);
    expect(metaArgs.datasetLabel).toBe('ops-golden · rev-3');
    expect(metaArgs.gradersLabel).toBe('exact · schema');
    expect(metaArgs.entryLabel).toBe('Opened from the workflow');
    expect(metaArgs.results).toHaveLength(3);
    expect(metaArgs.caseDetail.caseId).toBe('ops-case-2');
    expect(metaArgs.running).toBe(false);
    expect(metaArgs.error).toBeNull();
    expect(typeof metaArgs.runComparison).toBe('function');
    expect(typeof metaArgs.addVariant).toBe('function');
    expect(typeof metaArgs.promote).toBe('function');
    expect(typeof metaArgs.saveAsSuite).toBe('function');
    expect(typeof metaArgs.variantChange).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(HrScenario).title).toBe('policy-answer');
    expect(argsOf(HrScenario).gradersLabel).toBe('exact · schema · llm-judge');
    expect(argsOf(Running).running).toBe(true);
    expect(typeof argsOf(Error).error).toBe('string');
    expect(argsOf(WithoutCaseDetail).caseDetail).toBeNull();
    expect(argsOf(EmptyResults).results).toEqual([]);
    expect(argsOf(EmptyResults).caseDetail).toBeNull();
  });
});
