/**
 * @module app/pages/harness/providers/providers.page
 * @description Providers demo page for the harness provider catalog and manager.
 * @summary Hosts `HarnessProvidersPage` and `HarnessProviderManagerComponent` with deterministic
 * catalog, budget, health, usage and provider-record fixtures, so the catalog/health/usage/budget
 * cards and the manager create/edit/delete, validation and credential-reference states run without
 * a backend.
 */
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import type {
  HarnessContributionCatalogLike,
  HarnessProviderConnectionTestResult,
  HarnessProviderDefault,
  HarnessProviderRemovalResult,
  HarnessProviderUpdateRequest,
  HarnessProviderView,
  HarnessProviderWriteRequest,
  HarnessProvidersBudget,
} from '../../../../harness-ui/ai/types';
import { HarnessProviderManagerComponent } from '../../../../harness-ui/providers/harness-provider-manager/harness-provider-manager.component';
import { HarnessProvidersPage } from '../../../../harness-ui/providers/harness-providers.page';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';

const DEMO_NOW = 1_700_000_000_000;

/** Contribution catalog with connected, unavailable and catalog-only providers. */
const DEMO_PROVIDER_CATALOG: HarnessContributionCatalogLike = {
  llmProviders: [
    {
      id: 'openai',
      label: 'OpenAI',
      models: ['gpt-5', 'gpt-5-mini'],
      defaultModel: 'gpt-5',
      order: 1,
      pluginId: 'plugin.llm',
      settings: {
        fields: [
          { key: 'apiBase', label: 'API base', type: 'string', envVar: 'OPENAI_BASE_URL' },
          { key: 'timeoutMs', label: 'Timeout (ms)', type: 'number', default: 30000 },
        ],
      },
    },
    {
      id: 'anthropic',
      label: 'Anthropic',
      models: ['claude-sonnet-4.5', 'claude-haiku-4.5'],
      defaultModel: 'claude-sonnet-4.5',
      order: 2,
      pluginId: 'plugin.llm',
    },
    {
      id: 'groq',
      label: 'Groq',
      models: ['llama-3.3-70b'],
      defaultModel: 'llama-3.3-70b',
      order: 3,
      pluginId: 'plugin.llm',
    },
  ],
  byKind: {
    modelProvider: [
      {
        id: 'ops-gateway',
        label: 'Ops Gateway',
        models: [{ model: 'ops-llm-1' }, { model: 'ops-llm-2' }],
        defaultModel: 'ops-llm-1',
        order: 4,
        pluginId: 'plugin.custom',
      },
    ],
  },
};

/** Project budget snapshot with per-provider spend meters in warning/ok states. */
const DEMO_PROVIDER_BUDGET: HarnessProvidersBudget = {
  scope: 'project',
  projectId: 'project-ops',
  limit: 5,
  currency: 'USD',
  spent: 4.2,
  usageRatio: 0.84,
  state: 'warning',
  providerUsage: [
    { provider: 'openai', spent: 2.94, cap: 3.5, currency: 'USD', usageRatio: 0.84, state: 'warning' },
    { provider: 'anthropic', spent: 0.42, cap: 1.5, currency: 'USD', usageRatio: 0.28, state: 'ok' },
    { provider: 'ops-gateway', spent: 0.84, cap: null, currency: 'USD', usageRatio: null, state: 'ok' },
  ],
};

/** Persisted provider records rendered by the catalog health and the manager list. */
const INITIAL_PROVIDER_RECORDS: readonly HarnessProviderView[] = [
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    models: ['gpt-5', 'gpt-5-mini'],
    defaultModel: 'gpt-5',
    enabled: true,
    order: 1,
    credentialRef: 'secretRef:OPENAI_API_KEY',
    hasCredential: true,
    createdAt: DEMO_NOW - 30 * 86_400_000,
    updatedAt: DEMO_NOW - 3_600_000,
  },
  {
    id: 'anthropic',
    label: 'Anthropic',
    baseUrl: 'https://api.anthropic.com/v1',
    models: ['claude-sonnet-4.5', 'claude-haiku-4.5'],
    defaultModel: 'claude-sonnet-4.5',
    enabled: false,
    order: 2,
    hasCredential: false,
    createdAt: DEMO_NOW - 20 * 86_400_000,
    updatedAt: DEMO_NOW - 7_200_000,
  },
  {
    id: 'ops-gateway',
    label: 'Ops Gateway',
    baseUrl: 'https://gateway.example/v1',
    models: ['ops-llm-1', 'ops-llm-2'],
    defaultModel: 'ops-llm-1',
    enabled: true,
    order: 4,
    credentialRef: 'secretRef:OPS_GATEWAY_KEY',
    hasCredential: true,
    createdAt: DEMO_NOW - 10 * 86_400_000,
    updatedAt: DEMO_NOW - 3_600_000,
  },
];

/** Current default provider/model selection. */
const INITIAL_PROVIDER_DEFAULT: HarnessProviderDefault = {
  provider: 'openai',
  model: 'gpt-5',
  updatedAt: DEMO_NOW - 3_600_000,
};

/** Secret-safe connection-test results keyed by provider id. */
const INITIAL_PROVIDER_TEST_RESULTS: Readonly<Record<string, HarnessProviderConnectionTestResult>> = {
  openai: {
    ok: true,
    providerId: 'openai',
    url: 'https://api.openai.com/v1/models',
    status: 200,
    latencyMs: 124,
    models: 2,
  },
  'ops-gateway': {
    ok: false,
    providerId: 'ops-gateway',
    url: 'https://gateway.example/v1/models',
    status: 401,
    latencyMs: 310,
    reason: 'invalid credentials',
    timedOut: false,
  },
};

/** Providers demo page. */
@Component({
  selector: 'app-providers-page',
  templateUrl: './providers.page.html',
  styleUrl: './providers.page.scss',
  imports: [
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    HarnessProvidersPage,
    HarnessProviderManagerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProvidersPage {
  private readonly translate = inject(TranslateService);

  /** Catalog providers rendered by the hosted providers page. */
  protected readonly catalog = DEMO_PROVIDER_CATALOG;
  /** Effective budget snapshot rendered by the hosted providers page. */
  protected readonly budget = DEMO_PROVIDER_BUDGET;
  /** Persisted provider records shared by the catalog health and manager. */
  protected readonly providerRecords = signal<readonly HarnessProviderView[]>(INITIAL_PROVIDER_RECORDS);
  /** Current default provider/model. */
  protected readonly providerDefault = signal<HarnessProviderDefault>(INITIAL_PROVIDER_DEFAULT);
  /** Connection-test results keyed by provider id. */
  protected readonly providerTestResults = signal<Readonly<Record<string, HarnessProviderConnectionTestResult>>>(
    INITIAL_PROVIDER_TEST_RESULTS
  );
  /** Provider id whose test request is in flight. */
  protected readonly providerBusyId = signal<string | null>(null);
  /** Pending removal confirmation, or null. */
  protected readonly providerRemoval = signal<HarnessProviderRemovalResult | null>(null);
  /** Last failed provider save message. */
  protected readonly providerSubmitError = signal<string | null>(null);
  /** Last successful provider save message. */
  protected readonly providerSubmitSuccess = signal<string | null>(null);

  /**
   * Create a provider record from the manager draft.
   * @param {HarnessProviderWriteRequest} request - Validated provider create request.
   * @returns {void}
   */
  handleCreate(request: HarnessProviderWriteRequest): void {
    const record: HarnessProviderView = {
      id: request.id,
      label: request.label ?? request.id,
      baseUrl: request.baseUrl,
      models: [...request.models],
      defaultModel: request.defaultModel ?? request.models[0] ?? '',
      enabled: request.enabled ?? true,
      order: request.order ?? this.providerRecords().length + 1,
      credentialRef: request.credentialRef,
      hasCredential: Boolean(request.credentialRef || request.apiKey),
      createdAt: DEMO_NOW,
      updatedAt: DEMO_NOW,
    };
    this.providerRecords.update((records) => [...records, record]);
    this.providerSubmitError.set(null);
    this.providerSubmitSuccess.set(this.translate.instant('harnessDemo.providerSaved'));
  }

  /**
   * Update an existing provider record from the manager draft.
   * @param {{ id: string; body: HarnessProviderUpdateRequest }} event - Edited provider id and body.
   * @returns {void}
   */
  handleUpdate(event: { id: string; body: HarnessProviderUpdateRequest }): void {
    const { id, body } = event;
    this.providerRecords.update((records) =>
      records.map((record) => {
        if (record.id !== id) return record;
        const models = body.models ? [...body.models] : record.models;
        const updated: HarnessProviderView = {
          ...record,
          label: body.label ?? record.label,
          baseUrl: body.baseUrl ?? record.baseUrl,
          models,
          defaultModel: body.defaultModel ?? record.defaultModel,
          enabled: body.enabled ?? record.enabled,
          order: body.order ?? record.order,
          credentialRef: body.credentialRef ?? record.credentialRef,
          hasCredential: Boolean(body.credentialRef || body.apiKey || record.hasCredential),
          updatedAt: DEMO_NOW,
        };
        return updated;
      })
    );
    this.providerSubmitError.set(null);
    this.providerSubmitSuccess.set(this.translate.instant('harnessDemo.providerSaved'));
  }

  /**
   * Open the removal confirmation with pinned sessions when the provider has any.
   * @param {string} id - Provider id requested for removal.
   * @returns {void}
   */
  handleRemoveRequest(id: string): void {
    const sessionsPinned =
      id === 'openai'
        ? [{ sessionId: 'session-ops-1', title: 'Ticket triage run', model: 'gpt-5' }]
        : [];
    this.providerRemoval.set({ deleted: true, providerId: id, sessionsPinned });
  }

  /**
   * Confirm and remove the provider record.
   * @param {string} id - Provider id to remove.
   * @returns {void}
   */
  handleRemoveConfirm(id: string): void {
    this.providerRecords.update((records) => records.filter((record) => record.id !== id));
    this.providerRemoval.set(null);
    this.providerSubmitError.set(null);
    this.providerSubmitSuccess.set(this.translate.instant('harnessDemo.providerRemoved'));
  }

  /**
   * Dismiss the pending removal confirmation.
   * @returns {void}
   */
  handleRemoveCancel(): void {
    this.providerRemoval.set(null);
  }

  /**
   * Run a deterministic connection test for a provider record.
   * @param {string} id - Provider id to test.
   * @returns {void}
   */
  handleTest(id: string): void {
    const record = this.providerRecords().find((entry) => entry.id === id);
    if (!record) return;
    this.providerBusyId.set(id);
    this.providerTestResults.update((results) => ({
      ...results,
      [id]: {
        ok: true,
        providerId: id,
        url: `${record.baseUrl}/models`,
        status: 200,
        latencyMs: 96,
        models: record.models.length,
      },
    }));
    this.providerBusyId.set(null);
  }

  /**
   * Select the provider default pair.
   * @param {{ provider: string; model: string }} selection - Chosen provider and model.
   * @returns {void}
   */
  handleDefaultSet(selection: { provider: string; model: string }): void {
    this.providerDefault.set({ ...selection, updatedAt: DEMO_NOW });
  }
}
