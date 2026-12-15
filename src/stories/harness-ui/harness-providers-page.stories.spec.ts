import { HarnessProvidersPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  BusyTest,
  DarkMode,
  Default,
  EmptyCatalog,
  HardStopBudget,
  HrScenario,
  NoBudget,
  NoManagement,
  RemovalConfirm,
  SubmitError,
  SubmitSuccess,
  UnsetBudget,
} from './harness-providers-page.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-providers-page.stories — Storybook contract', () => {
  it('exposes the Harness/Providers meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Providers');
    expect(stories.component).toBe(HarnessProvidersPage);
    expect(Default).toBeDefined();
    expect(HrScenario).toBeDefined();
    expect(NoBudget).toBeDefined();
    expect(HardStopBudget).toBeDefined();
    expect(UnsetBudget).toBeDefined();
    expect(NoManagement).toBeDefined();
    expect(EmptyCatalog).toBeDefined();
    expect(BusyTest).toBeDefined();
    expect(RemovalConfirm).toBeDefined();
    expect(SubmitError).toBeDefined();
    expect(SubmitSuccess).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.catalog).toBeTruthy();
    expect(metaArgs.budget.state).toBe('warning');
    expect(metaArgs.providerManagement).toBe(true);
    expect(metaArgs.providerRecords).toHaveLength(2);
    expect(metaArgs.providerDefault.provider).toBe('openai');
    expect(metaArgs.providerSubmitError).toBeNull();
    expect(metaArgs.providerSubmitSuccess).toBeNull();
    expect(typeof metaArgs.settingsSave).toBe('function');
    expect(typeof metaArgs.addProvider).toBe('function');
    expect(typeof metaArgs.importConfig).toBe('function');
    expect(typeof metaArgs.providerCreate).toBe('function');
    expect(typeof metaArgs.providerUpdate).toBe('function');
    expect(typeof metaArgs.providerRemoveRequest).toBe('function');
    expect(typeof metaArgs.providerRemoveConfirm).toBe('function');
    expect(typeof metaArgs.providerRemoveCancel).toBe('function');
    expect(typeof metaArgs.providerTest).toBe('function');
    expect(typeof metaArgs.providerDefaultSet).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(HrScenario).budget.state).toBe('ok');
    expect(argsOf(NoBudget).budget).toBeNull();
    expect(argsOf(HardStopBudget).budget.state).toBe('hard-stop');
    expect(argsOf(HardStopBudget).budget.usageRatio).toBe(1.12);
    expect(argsOf(UnsetBudget).budget.state).toBe('unset');
    expect(argsOf(UnsetBudget).budget.spent).toBe(0);
    expect(argsOf(NoManagement).providerManagement).toBe(false);
    expect(argsOf(EmptyCatalog).catalog).toBeNull();
    expect(argsOf(EmptyCatalog).providerRecords).toEqual([]);
    expect(argsOf(BusyTest).providerBusyId).toBe('ops-gateway');
    expect(argsOf(RemovalConfirm).providerRemoval.providerId).toBe('ops-legacy');
    expect(argsOf(RemovalConfirm).providerRemoval.sessionsPinned).toHaveLength(1);
    expect(typeof argsOf(SubmitError).providerSubmitError).toBe('string');
    expect(argsOf(SubmitSuccess).providerSubmitSuccess).toBe('Provider saved.');
  });
});
