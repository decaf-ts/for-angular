import { HarnessIntegrationsPage } from '@decaf-ts/for-angular/harness-ui';

import stories, {
  DarkMode,
  Default,
  EmptyBindings,
  NoScopes,
  ProviderSelection,
  WorkspaceBindings,
} from './harness-integrations-page.stories';

describe('harness-integrations-page.stories — Storybook contract', () => {
  it('exposes the Harness/Integrations meta and every story', () => {
    expect(stories.title).toBe('Components/Harness/Integrations');
    expect(stories.component).toBe(HarnessIntegrationsPage);
    expect(Default).toBeDefined();
    expect(ProviderSelection).toBeDefined();
    expect(WorkspaceBindings).toBeDefined();
    expect(NoScopes).toBeDefined();
    expect(EmptyBindings).toBeDefined();
    expect(DarkMode).toBeDefined();
  });

  it('has no inputs to wire and keeps its interactions and API variants', () => {
    expect(stories.args ?? {}).toEqual({});
    expect(typeof (ProviderSelection as any).play).toBe('function');
    expect(typeof (WorkspaceBindings as any).play).toBe('function');
    expect((NoScopes as any).decorators).toHaveLength(1);
    expect((EmptyBindings as any).decorators).toHaveLength(1);
  });
});
