/**
 * @module harness-ui/projects/harness-scoped-integrations/harness-scoped-integrations.component.spec
 * @summary Unit and contract coverage for {@link HarnessScopedIntegrationsComponent}: the
 * empty/null-scope/loading/error states, the direct/inherited/effective merge and source tones,
 * the provider sort, the credential-option projection, the add/override/remove flows, provider
 * validation, `credentialLabel`, the never-rendered raw secret, the axe pass, every `theme.ts`
 * slot and `sourceTone` key through the DOM, the `IDecafComponent` surface and the dark palette
 * reaction.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';

import { HarnessScopedIntegrationsComponent } from '@decaf-ts/for-angular/harness-ui';
import type {
  BindingScopeSelector,
  CredentialBindingView,
  EffectiveIntegrationBinding,
  IntegrationBindingView,
} from '../../api/types';
import {
  createFakeHarnessApi,
  credentialBindingView,
  effectiveIntegrationBinding,
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  integrationBindingView,
  mountHarness,
  normalizeText,
} from '../../testing/harness-ui-testing';
import { harnessScopedIntegrationsTheme } from './theme';

const ORG_CREDENTIAL = credentialBindingView({
  id: 'cred-org',
  key: 'OPENAI_API_KEY',
  scopeType: 'organization',
  scopeId: 'organization',
  secretRef: 'secretRef:ORG_OPENAI',
});

const WORKSPACE_CREDENTIAL = credentialBindingView({
  id: 'cred-ws',
  key: 'JIRA_TOKEN',
  scopeType: 'workspace',
  scopeId: 'ws-1',
  organizationId: 'org-1',
  secretRef: 'secretRef:WS_JIRA',
});

const ORG_INTEGRATION = integrationBindingView({
  id: 'int-org',
  provider: 'jira',
  scopeType: 'organization',
  scopeId: 'organization',
  description: 'Org Jira',
});

const WORKSPACE_INTEGRATION = integrationBindingView({
  id: 'int-ws',
  provider: 'github',
  scopeType: 'workspace',
  scopeId: 'ws-1',
  organizationId: 'org-1',
  credentialBindingId: 'cred-ws',
  description: 'Workspace GitHub',
});

const PROJECT_INTEGRATION = integrationBindingView({
  id: 'int-proj',
  provider: 'linear',
  scopeType: 'project',
  scopeId: 'p1',
  organizationId: 'org-1',
  credentialBindingId: 'cred-ws',
  description: 'Project Linear',
});

function effective(binding: IntegrationBindingView, credential?: CredentialBindingView): EffectiveIntegrationBinding {
  return effectiveIntegrationBinding({ binding, credential });
}

function expectSlotRendered(
  fixture: ComponentFixture<HarnessScopedIntegrationsComponent>,
  classes: string
): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const root = fixture.nativeElement as HTMLElement;
  const rendered = Array.from(root.querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

let mediaDark: WritableSignal<boolean>;

/** Media-service stub: a controllable dark signal that toggles the class on the host. */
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

describe('HarnessScopedIntegrationsComponent', () => {
  let api: ReturnType<typeof createFakeHarnessApi>;

  beforeEach(() => {
    api = createFakeHarnessApi();
    TestBed.configureTestingModule({
      imports: [HarnessScopedIntegrationsComponent],
      providers: [...harnessTestProviders(api), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(
    inputs: Record<string, unknown> = { scopeId: 'p1', workspaceId: 'ws-1' }
  ): ComponentFixture<HarnessScopedIntegrationsComponent> {
    return mountHarness(HarnessScopedIntegrationsComponent, inputs);
  }

  function byTestId<T extends HTMLElement = HTMLElement>(
    fixture: ComponentFixture<HarnessScopedIntegrationsComponent>,
    testId: string
  ): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  function respondWithScopes(
    scopes: Partial<Record<'project' | 'workspace' | 'organization', IntegrationBindingView[]>>,
    credentials: Partial<Record<'project' | 'workspace' | 'organization', CredentialBindingView[]>> = {}
  ): void {
    api.integrations.mockImplementation((scope: BindingScopeSelector = {}) => {
      if (scope.projectId) return of(scopes.project ?? []);
      if (scope.workspaceId) return of(scopes.workspace ?? []);
      return of(scopes.organization ?? []);
    });
    api.credentials.mockImplementation((scope: BindingScopeSelector = {}) => {
      if (scope.projectId) return of(credentials.project ?? []);
      if (scope.workspaceId) return of(credentials.workspace ?? []);
      return of(credentials.organization ?? []);
    });
  }

  function respondWithEffective(byProvider: Record<string, EffectiveIntegrationBinding>) {
    api.effectiveIntegration.mockImplementation((_scope: BindingScopeSelector, provider: string) =>
      of(byProvider[provider] ?? effective(WORKSPACE_INTEGRATION, WORKSPACE_CREDENTIAL))
    );
  }

  function setInput(
    fixture: ComponentFixture<HarnessScopedIntegrationsComponent>,
    testId: string,
    value: string
  ): void {
    const input = byTestId<HTMLInputElement>(fixture, testId);
    input!.value = value;
    input!.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  }

  function openAdd(fixture: ComponentFixture<HarnessScopedIntegrationsComponent>): void {
    byTestId<HTMLButtonElement>(fixture, 'integration-binding-add')?.click();
    fixture.detectChanges();
  }

  function save(fixture: ComponentFixture<HarnessScopedIntegrationsComponent>): void {
    byTestId<HTMLButtonElement>(fixture, 'integration-binding-save')?.click();
    fixture.detectChanges();
  }

  function formError(fixture: ComponentFixture<HarnessScopedIntegrationsComponent>): string {
    return normalizeText(byTestId(fixture, 'integration-binding-error')?.textContent);
  }

  it('renders the empty state when no integration is bound at any scope', () => {
    const fixture = mount();

    expect(normalizeText(byTestId(fixture, 'integrations-bindings-empty')?.textContent)).toBe(
      'harness.intBindings.empty'
    );
    expect(fixture.componentInstance.rows()).toEqual([]);
    expectSlotRendered(fixture, harnessScopedIntegrationsTheme.state);
  });

  it('renders no rows and no credential options without a scope id', () => {
    respondWithScopes({ project: [PROJECT_INTEGRATION] }, { project: [WORKSPACE_CREDENTIAL] });
    const fixture = mount({ scopeId: null, workspaceId: null });

    expect(fixture.componentInstance.rows()).toEqual([]);
    expect(fixture.componentInstance.credentialOptions()).toEqual([]);
    expect(byTestId(fixture, 'integrations-bindings-empty')).not.toBeNull();
    expect(byTestId<HTMLButtonElement>(fixture, 'integration-binding-add')?.disabled).toBe(true);
  });

  it('renders a project override with the effective credential used', () => {
    respondWithScopes({ project: [PROJECT_INTEGRATION] });
    respondWithEffective({
      linear: effective(PROJECT_INTEGRATION, WORKSPACE_CREDENTIAL),
    });

    const fixture = mount();

    expect(normalizeText(byTestId(fixture, 'integration-binding-effective-linear')?.textContent)).toBe(
      'harness.intBindings.source.projectOverride'
    );
    expect(byTestId(fixture, 'integration-binding-effective-linear')?.getAttribute('data-source')).toBe('project');
    expect(normalizeText(byTestId(fixture, 'integration-binding-credential-linear')?.textContent)).toBe(
      'JIRA_TOKEN (secretRef:WS_JIRA)'
    );
    expect(byTestId(fixture, 'integration-binding-remove-linear')).not.toBeNull();
  });

  it('renders inherited workspace and organization bindings with their source', () => {
    respondWithScopes({
      workspace: [WORKSPACE_INTEGRATION],
      organization: [ORG_INTEGRATION],
    });
    respondWithEffective({
      github: effective(WORKSPACE_INTEGRATION, WORKSPACE_CREDENTIAL),
      jira: effective(ORG_INTEGRATION),
    });

    const fixture = mount();

    expect(normalizeText(byTestId(fixture, 'integration-binding-effective-github')?.textContent)).toBe(
      'harness.intBindings.source.inheritedWorkspace'
    );
    expect(byTestId(fixture, 'integration-binding-effective-github')?.getAttribute('data-source')).toBe('workspace');
    expect(byTestId(fixture, 'integration-binding-override-github')).not.toBeNull();

    expect(normalizeText(byTestId(fixture, 'integration-binding-effective-jira')?.textContent)).toBe(
      'harness.intBindings.source.inheritedOrganization'
    );
    expect(byTestId(fixture, 'integration-binding-effective-jira')?.getAttribute('data-source')).toBe('organization');
  });

  it('adds an integration binding with a selected credential', () => {
    respondWithScopes({}, { workspace: [WORKSPACE_CREDENTIAL] });
    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-add')?.click();
    fixture.detectChanges();

    const provider = byTestId<HTMLInputElement>(fixture, 'integration-binding-provider') as HTMLInputElement;
    provider.value = 'Slack';
    provider.dispatchEvent(new Event('input', { bubbles: true }));

    const credential = byTestId<HTMLSelectElement>(fixture, 'integration-binding-credential') as HTMLSelectElement;
    credential.value = 'cred-ws';
    credential.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-save')?.click();
    fixture.detectChanges();

    expect(api.createIntegration).toHaveBeenCalledWith(
      { projectId: 'p1' },
      expect.objectContaining({
        provider: 'slack',
        credentialBindingId: 'cred-ws',
        enabled: true,
      })
    );
    expect(fixture.componentInstance.adding()).toBe(false);
  });

  it('overrides an inherited binding and prefills the provider and credential', () => {
    respondWithScopes({ workspace: [WORKSPACE_INTEGRATION] }, { workspace: [WORKSPACE_CREDENTIAL] });
    respondWithEffective({
      github: effective(WORKSPACE_INTEGRATION, WORKSPACE_CREDENTIAL),
    });

    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-override-github')?.click();
    fixture.detectChanges();

    expect((byTestId<HTMLInputElement>(fixture, 'integration-binding-provider') as HTMLInputElement).value).toBe(
      'github'
    );
    const credentialSelect = byTestId<HTMLSelectElement>(
      fixture,
      'integration-binding-credential'
    ) as HTMLSelectElement;
    expect(fixture.componentInstance.draft().credentialBindingId).toBe('cred-ws');
    expect(Array.from(credentialSelect.options).map((option) => option.value)).toContain('cred-ws');
    fixture.detectChanges();
    expect(credentialSelect.value).toBe('cred-ws');

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-save')?.click();
    fixture.detectChanges();

    expect(api.createIntegration).toHaveBeenCalledWith(
      { projectId: 'p1' },
      expect.objectContaining({ provider: 'github', credentialBindingId: 'cred-ws' })
    );
  });

  it('removes a direct integration override after inline confirmation', () => {
    respondWithScopes({ project: [PROJECT_INTEGRATION] });
    respondWithEffective({
      linear: effective(PROJECT_INTEGRATION, WORKSPACE_CREDENTIAL),
    });

    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-remove-linear')?.click();
    fixture.detectChanges();

    const confirm = byTestId(fixture, 'integration-binding-remove-confirm-linear');
    expect(confirm).not.toBeNull();
    expect(confirm?.getAttribute('role')).toBe('alert');
    expect(api.deleteIntegration).not.toHaveBeenCalled();

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-remove-confirm-button-linear')?.click();
    fixture.detectChanges();

    expect(api.deleteIntegration).toHaveBeenCalledWith('int-proj', 'org-1');
  });

  it('cancels an inline remove confirmation without deleting', () => {
    respondWithScopes({ project: [PROJECT_INTEGRATION] });
    respondWithEffective({
      linear: effective(PROJECT_INTEGRATION, WORKSPACE_CREDENTIAL),
    });

    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-remove-linear')?.click();
    fixture.detectChanges();
    expect(byTestId(fixture, 'integration-binding-remove-confirm-linear')).not.toBeNull();

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-remove-cancel-linear')?.click();
    fixture.detectChanges();

    expect(api.deleteIntegration).not.toHaveBeenCalled();
    expect(byTestId(fixture, 'integration-binding-remove-confirm-linear')).toBeNull();
    expect(byTestId(fixture, 'integration-binding-remove-linear')).not.toBeNull();
  });

  it('requires a provider before creating a binding', () => {
    respondWithScopes({});
    const fixture = mount();

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-add')?.click();
    fixture.detectChanges();

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-save')?.click();
    fixture.detectChanges();

    expect(normalizeText(byTestId(fixture, 'integration-binding-error')?.textContent)).toBe(
      'harness.intBindings.validation.provider'
    );
    expect(api.createIntegration).not.toHaveBeenCalled();
  });

  it('rejects an invalid provider shape without calling the API', () => {
    respondWithScopes({});
    const fixture = mount();
    openAdd(fixture);

    for (const badProvider of ['bad provider', 'Jira/Evil', 'jira?evil']) {
      setInput(fixture, 'integration-binding-provider', badProvider);
      save(fixture);

      expect(formError(fixture)).toBe('harness.intBindings.validation.providerFormat');
      expect(api.createIntegration).not.toHaveBeenCalled();
    }
  });

  it('accepts a valid custom provider id and normalizes its case', () => {
    respondWithScopes({});
    const fixture = mount();
    openAdd(fixture);

    setInput(fixture, 'integration-binding-provider', 'Acme-CRM_v2');
    save(fixture);

    expect(api.createIntegration).toHaveBeenCalledWith(
      { projectId: 'p1' },
      expect.objectContaining({ provider: 'acme-crm_v2' })
    );
    expect(fixture.componentInstance.adding()).toBe(false);
  });

  it('renders workspace-scoped overrides with the workspace source label', () => {
    respondWithScopes({ workspace: [WORKSPACE_INTEGRATION] });
    respondWithEffective({
      github: effective(WORKSPACE_INTEGRATION, WORKSPACE_CREDENTIAL),
    });

    const fixture = mount({ scopeKind: 'workspace', scopeId: 'ws-1' });

    expect(normalizeText(byTestId(fixture, 'integration-binding-effective-github')?.textContent)).toBe(
      'harness.intBindings.source.workspaceOverride'
    );
    expect(byTestId(fixture, 'integration-binding-remove-github')).not.toBeNull();
    expect(api.integrations).toHaveBeenCalledWith({ workspaceId: 'ws-1' });
  });

  it('renders the loading state while the scope queries are pending', () => {
    api.integrations.mockReturnValue(new Subject<never>().asObservable());

    const fixture = mount();

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(normalizeText(harnessRoot(fixture).textContent)).toContain('harness.intBindings.loading');
  });

  it('renders the error state and retries the failed load', () => {
    api.integrations.mockReturnValue(throwError(() => ({ status: 500, error: 'integrations-boom' })));

    const fixture = mount();
    const alert = harnessRoot(fixture).querySelector("[role='alert']") as HTMLElement;

    expect(normalizeText(alert?.textContent)).toContain('integrations-boom');

    const callsBefore = api.integrations.mock.calls.length;
    (alert.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(api.integrations.mock.calls.length).toBeGreaterThan(callsBefore);
  });

  it('never renders a resolved secret value, only the credential reference', () => {
    const credentialWithResolvedValue = {
      ...WORKSPACE_CREDENTIAL,
      value: 'plaintext-credential-value',
      secretValue: 'ghp_rawtokenvalue',
    } as CredentialBindingView;
    const effectiveWithResolvedValue = {
      ...effective(PROJECT_INTEGRATION, credentialWithResolvedValue),
      resolvedSecret: 'resolved-plaintext-secret',
    } as EffectiveIntegrationBinding;

    respondWithScopes({ project: [PROJECT_INTEGRATION] }, { workspace: [credentialWithResolvedValue] });
    api.effectiveIntegration.mockReturnValue(of(effectiveWithResolvedValue));

    const fixture = mount();

    const text = normalizeText(harnessRoot(fixture).textContent);
    expect(text).toContain('JIRA_TOKEN (secretRef:WS_JIRA)');
    expect(text).not.toContain('plaintext-credential-value');
    expect(text).not.toContain('ghp_rawtokenvalue');
    expect(text).not.toContain('resolved-plaintext-secret');
  });

  it('has no WCAG A/AA axe violations for inherited bindings', async () => {
    respondWithScopes(
      { workspace: [WORKSPACE_INTEGRATION], organization: [ORG_INTEGRATION] },
      { workspace: [WORKSPACE_CREDENTIAL] }
    );
    respondWithEffective({
      github: effective(WORKSPACE_INTEGRATION, WORKSPACE_CREDENTIAL),
      jira: effective(ORG_INTEGRATION),
    });

    const fixture = mount();

    await expectNoAxeViolations(harnessRoot(fixture));
  });

  it('declares exactly the twenty-seven theme slots and the four source-tone keys', () => {
    expect(Object.keys(harnessScopedIntegrationsTheme).sort()).toEqual(
      [
        'root',
        'head',
        'title',
        'subtitle',
        'button',
        'link',
        'form',
        'field',
        'input',
        'toggle',
        'formActions',
        'state',
        'error',
        'list',
        'row',
        'rowMain',
        'provider',
        'desc',
        'source',
        'sourceTone',
        'rowMeta',
        'inherited',
        'label',
        'rowActions',
        'confirm',
        'confirmText',
        'mono',
      ].sort()
    );
    expect(Object.keys(harnessScopedIntegrationsTheme.sourceTone).sort()).toEqual(
      ['project', 'workspace', 'organization', 'unresolved'].sort()
    );
  });

  it('renders every theme slot through the DOM from the theme constant', () => {
    respondWithScopes(
      {
        project: [PROJECT_INTEGRATION],
        workspace: [WORKSPACE_INTEGRATION],
        organization: [ORG_INTEGRATION],
      },
      { workspace: [WORKSPACE_CREDENTIAL] }
    );
    api.effectiveIntegration.mockImplementation((_scope: BindingScopeSelector, provider: string) => {
      if (provider === 'github') return of(null);
      if (provider === 'linear') return of(effective(PROJECT_INTEGRATION, WORKSPACE_CREDENTIAL));
      return of(effective(ORG_INTEGRATION));
    });

    const fixture = mount();

    const renderedSlots = [
      harnessScopedIntegrationsTheme.root,
      harnessScopedIntegrationsTheme.head,
      harnessScopedIntegrationsTheme.title,
      harnessScopedIntegrationsTheme.subtitle,
      harnessScopedIntegrationsTheme.button,
      harnessScopedIntegrationsTheme.list,
      harnessScopedIntegrationsTheme.row,
      harnessScopedIntegrationsTheme.rowMain,
      harnessScopedIntegrationsTheme.provider,
      harnessScopedIntegrationsTheme.desc,
      harnessScopedIntegrationsTheme.source,
      harnessScopedIntegrationsTheme.rowMeta,
      harnessScopedIntegrationsTheme.inherited,
      harnessScopedIntegrationsTheme.label,
      harnessScopedIntegrationsTheme.rowActions,
      harnessScopedIntegrationsTheme.mono,
    ];
    for (const classes of renderedSlots) expectSlotRendered(fixture, classes);

    openAdd(fixture);
    for (const classes of [
      harnessScopedIntegrationsTheme.form,
      harnessScopedIntegrationsTheme.field,
      harnessScopedIntegrationsTheme.input,
      harnessScopedIntegrationsTheme.toggle,
      harnessScopedIntegrationsTheme.formActions,
      harnessScopedIntegrationsTheme.link,
    ])
      expectSlotRendered(fixture, classes);

    save(fixture);
    expectSlotRendered(fixture, harnessScopedIntegrationsTheme.error);

    byTestId<HTMLButtonElement>(fixture, 'integration-binding-cancel')?.click();
    fixture.detectChanges();
    byTestId<HTMLButtonElement>(fixture, 'integration-binding-remove-linear')?.click();
    fixture.detectChanges();
    expectSlotRendered(fixture, harnessScopedIntegrationsTheme.confirm);
    expectSlotRendered(fixture, harnessScopedIntegrationsTheme.confirmText);
  });

  it('paints every source tone from the theme map, including an unresolved row', () => {
    respondWithScopes(
      {
        project: [PROJECT_INTEGRATION],
        workspace: [WORKSPACE_INTEGRATION],
        organization: [ORG_INTEGRATION],
      },
      { workspace: [WORKSPACE_CREDENTIAL] }
    );
    api.effectiveIntegration.mockImplementation((_scope: BindingScopeSelector, provider: string) => {
      if (provider === 'github') return of(null);
      if (provider === 'linear') return of(effective(PROJECT_INTEGRATION, WORKSPACE_CREDENTIAL));
      return of(effective(ORG_INTEGRATION));
    });

    const projectFixture = mount();
    expectTone(projectFixture, 'project');
    expectTone(projectFixture, 'organization');
    expectTone(projectFixture, 'unresolved');

    respondWithScopes({ workspace: [WORKSPACE_INTEGRATION] });
    respondWithEffective({ github: effective(WORKSPACE_INTEGRATION, WORKSPACE_CREDENTIAL) });
    const workspaceFixture = mount({ scopeKind: 'workspace', scopeId: 'ws-1' });
    expectTone(workspaceFixture, 'workspace');
  });

  function expectTone(
    fixture: ComponentFixture<HarnessScopedIntegrationsComponent>,
    source: keyof typeof harnessScopedIntegrationsTheme.sourceTone
  ): void {
    const badge = harnessRoot(fixture).querySelector<HTMLElement>(
      `[data-testid^="integration-binding-effective-"][data-source="${source}"]`
    );
    expect(badge, `source badge for ${source}`).not.toBeNull();
    for (const token of harnessScopedIntegrationsTheme.sourceTone[source].split(/\s+/).filter(Boolean)) {
      expect(badge!.classList.contains(token), `source ${source} token ${token}`).toBe(true);
    }
  }

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    respondWithScopes({});
    const fixture = mount({ scopeId: 'p1', workspaceId: null, className: 'caller-class' });
    const component = fixture.componentInstance;

    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name]), name).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-scoped-integrations-/);

    const section = byTestId(fixture, 'integrations-bindings-section');
    expect(section?.classList.contains('caller-class')).toBe(true);
    for (const token of harnessScopedIntegrationsTheme.root.split(/\s+/).filter(Boolean)) {
      expect(section?.classList.contains(token), `root token ${token}`).toBe(true);
    }
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    respondWithScopes({});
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
