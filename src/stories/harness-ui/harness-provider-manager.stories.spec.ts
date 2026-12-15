import { HarnessProviderManagerComponent } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  AddForm,
  BusyTest,
  CredentialOptional,
  DarkMode,
  Default,
  EditForm,
  EmptyRecords,
  HrScenario,
  RemovalConfirm,
  RemovalWithoutPinned,
  SubmitError,
  SuccessMessage,
  ValidationErrors,
} from './harness-provider-manager.stories';

function argsOf(story: unknown): any {
  return ((story as { args?: any })?.args ?? {}) as any;
}

describe('harness-provider-manager.stories — Storybook contract', () => {
  it('exposes the Harness/Provider Manager meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Provider Manager');
    expect(stories.component).toBe(HarnessProviderManagerComponent);
    expect(Default).toBeDefined();
    expect(HrScenario).toBeDefined();
    expect(AddForm).toBeDefined();
    expect(CredentialOptional).toBeDefined();
    expect(ValidationErrors).toBeDefined();
    expect(EditForm).toBeDefined();
    expect(BusyTest).toBeDefined();
    expect(RemovalConfirm).toBeDefined();
    expect(RemovalWithoutPinned).toBeDefined();
    expect(SubmitError).toBeDefined();
    expect(SuccessMessage).toBeDefined();
    expect(EmptyRecords).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('wires the default args', () => {
    const metaArgs: any = stories.args ?? {};
    expect(metaArgs.records).toHaveLength(2);
    expect(metaArgs.defaultSelection.provider).toBe('openai');
    expect(metaArgs.testResults['ops-gateway'].ok).toBe(true);
    expect(metaArgs.testResults['ops-legacy'].ok).toBe(false);
    expect(metaArgs.busyId).toBeNull();
    expect(metaArgs.removal).toBeNull();
    expect(metaArgs.submitError).toBeNull();
    expect(metaArgs.requireCredential).toBe(true);
    expect(metaArgs.successMessage).toBeNull();
    expect(metaArgs.autoOpen).toBe(false);
    expect(metaArgs.initialDraft.id).toBe('ops-self-hosted');
    expect(typeof metaArgs.create).toBe('function');
    expect(typeof metaArgs.update).toBe('function');
    expect(typeof metaArgs.removeRequest).toBe('function');
    expect(typeof metaArgs.removeConfirm).toBe('function');
    expect(typeof metaArgs.removeCancel).toBe('function');
    expect(typeof metaArgs.test).toBe('function');
    expect(typeof metaArgs.defaultSet).toBe('function');
  });

  it('wires the per-story args', () => {
    expect(argsOf(AddForm).autoOpen).toBe(true);
    expect(argsOf(CredentialOptional).requireCredential).toBe(false);
    expect(argsOf(CredentialOptional).autoOpen).toBe(true);
    expect(argsOf(CredentialOptional).initialDraft.label).toBe('Local Ollama');
    expect(argsOf(ValidationErrors).autoOpen).toBe(true);
    expect(argsOf(ValidationErrors).initialDraft).toEqual({});
    expect(argsOf(EditForm)).toEqual({});
    expect(argsOf(BusyTest).busyId).toBe('ops-gateway');
    expect(argsOf(RemovalConfirm).removal.sessionsPinned).toHaveLength(1);
    expect(argsOf(RemovalWithoutPinned).removal.sessionsPinned).toEqual([]);
    expect(typeof argsOf(SubmitError).submitError).toBe('string');
    expect(argsOf(SuccessMessage).successMessage).toBe('Provider saved.');
    expect(argsOf(EmptyRecords).records).toEqual([]);
    expect(argsOf(EmptyRecords).defaultSelection).toBeNull();
  });
});
