/**
 * @description Shape of the harness AI contribution-kind registry.
 * @summary Literal keys used under `catalog.byKind` to group model-provider,
 * agent-runner, and usage-widget contributions.
 * @typedef {Object} HarnessAiContributionKinds
 * @property {string} modelProvider Discriminator for model-provider entries.
 * @property {string} agentRunner Discriminator for agent-runner entries.
 * @property {string} usageWidget Discriminator for usage-widget entries.
 */
/**
 * @description Discriminator keys for harness AI contribution kinds.
 * @summary Canonical string identifiers used when routing a contribution
 * catalog's `byKind` buckets to the provider, runner, and usage collectors.
 * @type {HarnessAiContributionKinds}
 * @constant
 * @memberOf module:for-angular/harness-ui/ai
 */
export const HARNESS_AI_CONTRIBUTION_KINDS = {
  modelProvider: "modelProvider",
  agentRunner: "agentRunner",
  usageWidget: "usageWidget",
} as const;

/**
 * @description Union of the harness AI contribution-kind keys.
 * @summary One of the values declared by
 * {@link HARNESS_AI_CONTRIBUTION_KINDS}.
 * @typedef {("modelProvider"|"agentRunner"|"usageWidget")} HarnessAiContributionKind
 * @memberOf module:for-angular/harness-ui/ai
 */
export type HarnessAiContributionKind =
  (typeof HARNESS_AI_CONTRIBUTION_KINDS)[keyof typeof HARNESS_AI_CONTRIBUTION_KINDS];

/**
 * @description Supported input types for a provider setting field.
 * @summary A `select` field renders its {@link HarnessProviderSettingOption}
 * list, `secret` masks and clears its value, and `number`/`boolean` are coerced
 * before a save is emitted.
 * @typedef {("string"|"number"|"boolean"|"select"|"secret")} HarnessProviderSettingFieldType
 * @memberOf module:for-angular/harness-ui/ai
 */
export type HarnessProviderSettingFieldType =
  | "string"
  | "number"
  | "boolean"
  | "select"
  | "secret";

/**
 * @description One option of a `select` provider setting field.
 * @summary Pairs the stored `value` with an optional human-readable `label`.
 * @interface HarnessProviderSettingOption
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderSettingOption {
  value: string;
  label?: string;
}

/**
 * @description Declaration of a single configurable provider setting.
 * @summary Describes how the providers page renders and coerces one field:
 * the stable `key`, its display `label`/`description`, the input `type`, an
 * optional default, select `options`, and the environment variable (`envVar`)
 * the value would otherwise be read from.
 * @interface HarnessProviderSettingField
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderSettingField {
  key: string;
  label: string;
  type?: HarnessProviderSettingFieldType;
  required?: boolean;
  default?: unknown;
  options?: readonly HarnessProviderSettingOption[];
  envVar?: string;
  placeholder?: string;
  description?: string;
}

/**
 * @description Collection of setting fields exposed by one provider.
 * @summary Groups the {@link HarnessProviderSettingField} declarations a
 * model provider contributes to the providers settings form.
 * @interface HarnessProviderSettings
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderSettings {
  fields: readonly HarnessProviderSettingField[];
}

/**
 * @description Lightweight descriptor for a single model offered by a provider.
 * @summary Names an optional provider/model pair plus presentation metadata and
 * the roles the model can serve.
 * @interface HarnessModelDescriptor
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessModelDescriptor {
  provider?: string;
  model?: string;
  label?: string;
  contextWindow?: number;
  roles?: readonly string[];
}

/**
 * @description Normalized model-provider contribution.
 * @summary Identifies an LLM provider by `id`, lists its available `models`,
 * its `defaultModel`, optional transport (`baseUrl`), ordering metadata, and the
 * user-configurable {@link HarnessProviderSettings}. Built by
 * {@link normalizeModelProvider} and merged by {@link collectModelProviders}.
 * @interface HarnessModelProvider
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessModelProvider {
  id: string;
  label?: string;
  models: readonly string[];
  defaultModel?: string;
  baseUrl?: string;
  order?: number;
  pluginId?: string;
  settings?: HarnessProviderSettings;
  kind?: string;
}

/**
 * @description Budget state for a provider or scope.
 * @summary Mirrors the server budget guardrail states so the providers surface
 * can tone the spend meter without importing client budget types.
 * @typedef {"unset"|"ok"|"warning"|"hard-stop"} HarnessProviderBudgetState
 * @memberOf module:for-angular/harness-ui/ai
 */
export type HarnessProviderBudgetState = "unset" | "ok" | "warning" | "hard-stop";

/**
 * @description Per-provider spend folded into a {@link HarnessProvidersBudget}.
 * @summary `spent` and `cap` are in `currency`; `usageRatio` is `spent / cap`
 * when a cap exists (server-computed) and `null` otherwise.
 * @interface HarnessProviderSpend
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderSpend {
  provider: string;
  spent: number;
  cap: number | null;
  currency: string;
  usageRatio: number | null;
  state: HarnessProviderBudgetState;
}

/**
 * @description Budget/cap snapshot for the providers surface.
 * @summary Fed from the server's effective budget view (`GET /ai/budget`): the
 * scope spend/limit for the header chip and the per-provider spend meters, with
 * an explicit state so the meter tone is never guessed.
 * @interface HarnessProvidersBudget
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProvidersBudget {
  scope: "company" | "project";
  projectId: string | null;
  limit: number;
  currency: string;
  spent: number;
  usageRatio: number;
  state: HarnessProviderBudgetState;
  providerUsage: readonly HarnessProviderSpend[];
}

/**
 * @description Normalized agent-runner contribution.
 * @summary Identifies an execution backend by `id`, with a display
 * `description`, the `capabilities` it advertises, and ordering/plugin metadata.
 * Built by {@link normalizeAgentRunner} and collected by
 * {@link collectAgentRunners}.
 * @interface HarnessAgentRunner
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessAgentRunner {
  id: string;
  label?: string;
  description?: string;
  capabilities: readonly string[];
  order?: number;
  pluginId?: string;
  kind?: string;
}

/**
 * @description Normalized usage-widget contribution.
 * @summary Identifies an additional usage visualization by `id`, with an
 * optional `label`/`description` and ordering/plugin metadata. Built by
 * {@link normalizeUsageWidget} and collected by {@link collectUsageWidgets}.
 * @interface HarnessUsageWidget
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessUsageWidget {
  id: string;
  label?: string;
  description?: string;
  order?: number;
  pluginId?: string;
  kind?: string;
}

/**
 * @description Minimal view of a contribution catalog consumed by the
 * harness AI collectors.
 * @summary Exposes the `llmProviders` list and the arbitrary `byKind` buckets
 * the collectors read. Entries are typed as `unknown` because every collector
 * normalizes and validates them before use.
 * @interface HarnessContributionCatalogLike
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessContributionCatalogLike {
  byKind?: Record<string, readonly unknown[]>;
  llmProviders?: readonly unknown[];
}

/**
 * @description One AI cost/usage record.
 * @summary Token and cost accounting for a single provider/model call, keyed
 * to the project, task, agent, run, session, or step that produced it.
 * {@link summarizeCostRows} aggregates rows into per-currency totals.
 * @interface HarnessCostRow
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessCostRow {
  id?: string;
  projectId?: string;
  taskId?: string;
  agentId?: string;
  runId?: string;
  sessionId?: string;
  stepId?: string;
  provider: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens?: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
  reasoningTokens?: number;
  totalCost: number;
  currency: string;
  createdAt: number | string | Date;
}

/**
 * @description Aggregated cost and token totals for one currency.
 * @summary Sum of {@link HarnessCostRow} values grouped by currency, produced
 * by {@link summarizeCostRows}.
 * @interface HarnessCostTotals
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessCostTotals {
  currency: string;
  totalCost: number;
  inputTokens: number;
  outputTokens: number;
  calls: number;
}

/**
 * @description Payload emitted when a provider's settings form is submitted.
 * @summary Carries the provider `id` and the coerced field `values` to persist.
 * @interface HarnessProviderSettingsSave
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderSettingsSave {
  providerId: string;
  values: Record<string, string | number | boolean>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readString(
  record: Record<string, unknown>,
  key: string,
): string | undefined {
  const value = record[key];
  return typeof value === "string" && value.trim().length ? value : undefined;
}

function readNumber(
  record: Record<string, unknown>,
  key: string,
): number | undefined {
  const value = record[key];
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function readTimestamp(value: unknown): number | string | Date | undefined {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? undefined : value;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }
  return typeof value === "string" && value.trim().length ? value : undefined;
}

function readStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (entry): entry is string => typeof entry === "string" && entry.length > 0,
  );
}

function normalizeModelNames(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const names: string[] = [];
  const seen = new Set<string>();
  for (const entry of value) {
    let name: string | undefined;
    if (typeof entry === "string") {
      name = entry;
    } else if (isRecord(entry)) {
      name = readString(entry, "model") ?? readString(entry, "label");
    }
    if (!name || seen.has(name)) continue;
    seen.add(name);
    names.push(name);
  }
  return names;
}

function normalizeSettingField(
  value: unknown,
): HarnessProviderSettingField | undefined {
  if (!isRecord(value)) return undefined;
  const key = readString(value, "key");
  const label = readString(value, "label");
  if (!key || !label) return undefined;
  const rawType = readString(value, "type");
  const type: HarnessProviderSettingFieldType =
    rawType === "number" ||
    rawType === "boolean" ||
    rawType === "select" ||
    rawType === "secret"
      ? rawType
      : "string";
  const options: HarnessProviderSettingOption[] = [];
  const rawOptions = value["options"];
  if (Array.isArray(rawOptions)) {
    for (const option of rawOptions) {
      if (!isRecord(option)) continue;
      const optionValue = readString(option, "value");
      if (!optionValue) continue;
      const optionLabel = readString(option, "label");
      options.push(
        optionLabel
          ? { value: optionValue, label: optionLabel }
          : { value: optionValue },
      );
    }
  }
  return {
    key,
    label,
    type,
    required: value["required"] === true ? true : undefined,
    default: value["default"],
    options: options.length ? options : undefined,
    envVar: readString(value, "envVar"),
    placeholder: readString(value, "placeholder"),
    description: readString(value, "description"),
  };
}

function normalizeSettings(value: unknown): HarnessProviderSettings | undefined {
  if (!isRecord(value)) return undefined;
  const rawFields = value["fields"];
  if (!Array.isArray(rawFields)) return undefined;
  const fields = rawFields
    .map(normalizeSettingField)
    .filter((field): field is HarnessProviderSettingField => Boolean(field));
  return fields.length ? { fields } : undefined;
}

/**
 * @description Normalize a raw model-provider contribution.
 * @summary Reads known fields from an arbitrary value, coerces model names and
 * settings into their normalized shapes, and returns `undefined` when the entry
 * has no usable string `id`.
 * @param {unknown} value - the raw contribution entry.
 * @returns {HarnessModelProvider|undefined} the normalized provider, or
 * `undefined` when it cannot be identified.
 * @function normalizeModelProvider
 * @memberOf module:for-angular/harness-ui/ai
 */
export function normalizeModelProvider(
  value: unknown,
): HarnessModelProvider | undefined {
  if (!isRecord(value)) return undefined;
  const id = readString(value, "id");
  if (!id) return undefined;
  return {
    id,
    label: readString(value, "label"),
    models: normalizeModelNames(value["models"]),
    defaultModel: readString(value, "defaultModel"),
    baseUrl: readString(value, "baseUrl"),
    order: readNumber(value, "order"),
    pluginId: readString(value, "pluginId"),
    settings: normalizeSettings(value["settings"]),
    kind: readString(value, "kind"),
  };
}

/**
 * @description Normalize a raw agent-runner contribution.
 * @summary Reads known fields from an arbitrary value, keeps only non-empty
 * capability strings, and returns `undefined` when the entry has no usable
 * string `id`.
 * @param {unknown} value - the raw contribution entry.
 * @returns {HarnessAgentRunner|undefined} the normalized runner, or `undefined`
 * when it cannot be identified.
 * @function normalizeAgentRunner
 * @memberOf module:for-angular/harness-ui/ai
 */
export function normalizeAgentRunner(
  value: unknown,
): HarnessAgentRunner | undefined {
  if (!isRecord(value)) return undefined;
  const id = readString(value, "id");
  if (!id) return undefined;
  return {
    id,
    label: readString(value, "label"),
    description: readString(value, "description"),
    capabilities: readStringList(value["capabilities"]),
    order: readNumber(value, "order"),
    pluginId: readString(value, "pluginId"),
    kind: readString(value, "kind"),
  };
}

/**
 * @description Normalize a raw usage-widget contribution.
 * @summary Reads known fields from an arbitrary value and returns `undefined`
 * when the entry has no usable string `id`.
 * @param {unknown} value - the raw contribution entry.
 * @returns {HarnessUsageWidget|undefined} the normalized widget, or `undefined`
 * when it cannot be identified.
 * @function normalizeUsageWidget
 * @memberOf module:for-angular/harness-ui/ai
 */
export function normalizeUsageWidget(
  value: unknown,
): HarnessUsageWidget | undefined {
  if (!isRecord(value)) return undefined;
  const id = readString(value, "id");
  if (!id) return undefined;
  return {
    id,
    label: readString(value, "label"),
    description: readString(value, "description"),
    order: readNumber(value, "order"),
    pluginId: readString(value, "pluginId"),
    kind: readString(value, "kind"),
  };
}

function byOrderThenLabel(
  left: { order?: number; label?: string; id: string },
  right: { order?: number; label?: string; id: string },
): number {
  const leftOrder = left.order ?? Number.MAX_SAFE_INTEGER;
  const rightOrder = right.order ?? Number.MAX_SAFE_INTEGER;
  if (leftOrder !== rightOrder) return leftOrder - rightOrder;
  return (left.label ?? left.id).localeCompare(right.label ?? right.id);
}

function mergeModelProviders(
  previous: HarnessModelProvider,
  next: HarnessModelProvider,
): HarnessModelProvider {
  const models = [...previous.models];
  for (const model of next.models) {
    if (!models.includes(model)) models.push(model);
  }
  return {
    ...previous,
    ...Object.fromEntries(
      Object.entries(next).filter(([, value]) => value !== undefined),
    ),
    id: previous.id,
    models,
    settings: previous.settings ?? next.settings,
  };
}

/**
 * @description Collect and merge model providers from a catalog and extras.
 * @summary Normalizes each entry from `catalog.llmProviders`, the catalog's
 * `byKind.modelProvider` bucket, and the supplied `extra` list, merges entries
 * that share an `id` (unioning their models), and returns them sorted by
 * `order` then label.
 * @param {HarnessContributionCatalogLike|null|undefined} catalog - the
 * contribution catalog to read from; may be omitted.
 * @param {Array<unknown>} [extra] - additional raw entries to merge in.
 * @returns {Array<HarnessModelProvider>} the deduplicated, sorted providers.
 * @function collectModelProviders
 * @memberOf module:for-angular/harness-ui/ai
 */
export function collectModelProviders(
  catalog: HarnessContributionCatalogLike | null | undefined,
  extra: readonly unknown[] = [],
): HarnessModelProvider[] {
  const providers = new Map<string, HarnessModelProvider>();
  const add = (provider: HarnessModelProvider | undefined): void => {
    if (!provider) return;
    const previous = providers.get(provider.id);
    providers.set(
      provider.id,
      previous ? mergeModelProviders(previous, provider) : provider,
    );
  };
  for (const entry of catalog?.llmProviders ?? []) {
    add(normalizeModelProvider(entry));
  }
  for (const entry of
    catalog?.byKind?.[HARNESS_AI_CONTRIBUTION_KINDS.modelProvider] ?? []) {
    add(normalizeModelProvider(entry));
  }
  for (const entry of extra) add(normalizeModelProvider(entry));
  return [...providers.values()].sort(byOrderThenLabel);
}

/**
 * @description Collect and merge agent runners from a catalog and extras.
 * @summary Normalizes each entry from the catalog's `byKind.agentRunner`
 * bucket and the supplied `extra` list, merges entries that share an `id`
 * (later non-undefined fields win), and returns them sorted by `order` then
 * label.
 * @param {HarnessContributionCatalogLike|null|undefined} catalog - the
 * contribution catalog to read from; may be omitted.
 * @param {Array<unknown>} [extra] - additional raw entries to merge in.
 * @returns {Array<HarnessAgentRunner>} the deduplicated, sorted runners.
 * @function collectAgentRunners
 * @memberOf module:for-angular/harness-ui/ai
 */
export function collectAgentRunners(
  catalog: HarnessContributionCatalogLike | null | undefined,
  extra: readonly unknown[] = [],
): HarnessAgentRunner[] {
  const runners = new Map<string, HarnessAgentRunner>();
  const add = (runner: HarnessAgentRunner | undefined): void => {
    if (!runner) return;
    const previous = runners.get(runner.id);
    runners.set(
      runner.id,
      previous
        ? {
            ...previous,
            ...Object.fromEntries(
              Object.entries(runner).filter(([, value]) => value !== undefined),
            ),
            id: previous.id,
          }
        : runner,
    );
  };
  for (const entry of
    catalog?.byKind?.[HARNESS_AI_CONTRIBUTION_KINDS.agentRunner] ?? []) {
    add(normalizeAgentRunner(entry));
  }
  for (const entry of extra) add(normalizeAgentRunner(entry));
  return [...runners.values()].sort(byOrderThenLabel);
}

/**
 * @description Collect and merge usage widgets from a catalog and extras.
 * @summary Normalizes each entry from the catalog's `byKind.usageWidget`
 * bucket and the supplied `extra` list, merges entries that share an `id`
 * (later non-undefined fields win), and returns them sorted by `order` then
 * label.
 * @param {HarnessContributionCatalogLike|null|undefined} catalog - the
 * contribution catalog to read from; may be omitted.
 * @param {Array<unknown>} [extra] - additional raw entries to merge in.
 * @returns {Array<HarnessUsageWidget>} the deduplicated, sorted widgets.
 * @function collectUsageWidgets
 * @memberOf module:for-angular/harness-ui/ai
 */
export function collectUsageWidgets(
  catalog: HarnessContributionCatalogLike | null | undefined,
  extra: readonly unknown[] = [],
): HarnessUsageWidget[] {
  const widgets = new Map<string, HarnessUsageWidget>();
  const add = (widget: HarnessUsageWidget | undefined): void => {
    if (!widget) return;
    const previous = widgets.get(widget.id);
    widgets.set(
      widget.id,
      previous
        ? {
            ...previous,
            ...Object.fromEntries(
              Object.entries(widget).filter(([, value]) => value !== undefined),
            ),
            id: previous.id,
          }
        : widget,
    );
  };
  for (const entry of
    catalog?.byKind?.[HARNESS_AI_CONTRIBUTION_KINDS.usageWidget] ?? []) {
    add(normalizeUsageWidget(entry));
  }
  for (const entry of extra) add(normalizeUsageWidget(entry));
  return [...widgets.values()].sort(byOrderThenLabel);
}

/**
 * @description Normalize a raw cost-row entry.
 * @summary Validates and coerces an arbitrary value into a
 * {@link HarnessCostRow}: requires a non-empty string `provider` and `model`
 * plus a usable `createdAt` (a valid `Date`, a finite number, or a non-empty
 * string), defaults missing token and cost numbers to `0` while dropping
 * non-finite values, and upper-cases `currency` (defaulting to `USD`). Returns
 * `undefined` when the entry is not a plain object or lacks any required
 * identity field, so callers can safely drop malformed rows.
 * @param {unknown} value - the raw cost-row entry.
 * @returns {HarnessCostRow|undefined} the normalized row, or `undefined` when it
 * cannot be identified.
 * @function normalizeCostRow
 * @memberOf module:for-angular/harness-ui/ai
 */
export function normalizeCostRow(value: unknown): HarnessCostRow | undefined {
  if (!isRecord(value)) return undefined;
  const provider = readString(value, "provider");
  const model = readString(value, "model");
  const createdAt = readTimestamp(value["createdAt"]);
  if (!provider || !model || createdAt === undefined) return undefined;
  const currency = readString(value, "currency") ?? "USD";
  return {
    id: readString(value, "id"),
    projectId: readString(value, "projectId"),
    taskId: readString(value, "taskId"),
    agentId: readString(value, "agentId"),
    runId: readString(value, "runId"),
    sessionId: readString(value, "sessionId"),
    stepId: readString(value, "stepId"),
    provider,
    model,
    inputTokens: readNumber(value, "inputTokens") ?? 0,
    outputTokens: readNumber(value, "outputTokens") ?? 0,
    totalTokens: readNumber(value, "totalTokens"),
    cacheReadTokens: readNumber(value, "cacheReadTokens"),
    cacheWriteTokens: readNumber(value, "cacheWriteTokens"),
    reasoningTokens: readNumber(value, "reasoningTokens"),
    totalCost: readNumber(value, "totalCost") ?? 0,
    currency: currency.toUpperCase(),
    createdAt,
  };
}

/**
 * @description Aggregate cost rows into per-currency totals.
 * @summary Skips null/non-object rows and sums cost, input tokens, output
 * tokens, and call count for each remaining row's currency (treating non-finite
 * numbers as zero, upper-casing the currency, and falling back to `USD` when it
 * is missing or not a non-empty string), returning totals sorted by currency.
 * @param {Array<HarnessCostRow>} rows - the cost rows to aggregate.
 * @returns {Array<HarnessCostTotals>} one totals entry per currency.
 * @function summarizeCostRows
 * @memberOf module:for-angular/harness-ui/ai
 */
export function summarizeCostRows(
  rows: readonly HarnessCostRow[],
): HarnessCostTotals[] {
  const totals = new Map<string, HarnessCostTotals>();
  for (const row of rows) {
    if (!isRecord(row)) continue;
    const currency =
      typeof row.currency === "string" && row.currency.trim().length
        ? row.currency.toUpperCase()
        : "USD";
    const entry = totals.get(currency) ?? {
      currency,
      totalCost: 0,
      inputTokens: 0,
      outputTokens: 0,
      calls: 0,
    };
    entry.totalCost += readNumber(row, "totalCost") ?? 0;
    entry.inputTokens += readNumber(row, "inputTokens") ?? 0;
    entry.outputTokens += readNumber(row, "outputTokens") ?? 0;
    entry.calls += 1;
    totals.set(currency, entry);
  }
  return [...totals.values()].sort((left, right) =>
    left.currency.localeCompare(right.currency),
  );
}

export type HarnessRunnerHealthState = "healthy" | "degraded" | "unavailable";

export type HarnessRunnerAuthState =
  | "authenticated"
  | "missing"
  | "not-required"
  | "unknown";

export interface HarnessRunnerCredentialRequirement {
  provider: string;
  key: string;
}

export interface HarnessRunnerHealthStatus {
  state: HarnessRunnerHealthState;
  reasons: readonly string[];
}

export interface HarnessRunnerAuthStatus {
  state: HarnessRunnerAuthState;
  required: readonly HarnessRunnerCredentialRequirement[];
  present: readonly string[];
  missing: readonly string[];
}

export interface HarnessRunnerRegistrationStatus {
  registered: boolean;
  registeredAt: string | null;
}

export interface HarnessRunnerAssignmentStatus {
  assigned: boolean;
  assignedAt: string | null;
}

export interface HarnessRunnerPluginStatus {
  installed: boolean;
  id: string | null;
  name: string | null;
  enabled: boolean;
  error: string | null;
}

export interface HarnessRunnerView {
  id: string;
  label: string;
  description: string | null;
  capabilities: readonly string[];
  order: number | null;
  pluginId: string | null;
  plugin: HarnessRunnerPluginStatus;
  health: HarnessRunnerHealthStatus;
  auth: HarnessRunnerAuthStatus;
  registration: HarnessRunnerRegistrationStatus;
  assignment: HarnessRunnerAssignmentStatus;
}

export interface HarnessRunnerCatalogView {
  catalogRevision: number;
  assignedRunnerId: string | null;
  runners: readonly HarnessRunnerView[];
}

export type HarnessRunnerPendingAction = "register" | "assign" | "unassign";

export interface HarnessRunnerPending {
  runnerId: string;
  action: HarnessRunnerPendingAction;
}

export interface HarnessRunnerAssignmentIntent {
  id: string;
  assigned: boolean;
}

/**
 * @description Normalized persisted view of a custom model provider.
 * @summary The B4 `/providers` record returned to the UI. `credentialRef` is a
 * non-secret reference (`${credential:NAME}` / `secretRef:NAME`) into the secret
 * store; key material is never carried. `hasCredential` reports whether a
 * reference is configured so the form can require one only when none exists.
 * `defaultModel` is one of {@link models}, and `createdAt`/`updatedAt` are epoch
 * milliseconds.
 * @interface HarnessProviderView
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderView {
  id: string;
  label: string;
  baseUrl: string;
  models: readonly string[];
  defaultModel: string;
  enabled: boolean;
  order?: number;
  credentialRef?: string;
  hasCredential: boolean;
  createdAt: number;
  updatedAt: number;
}

/**
 * @description Request body for creating a custom provider (`POST /providers`).
 * @summary `id` and `baseUrl` are required; `id` must match
 * `PROVIDER_ID_PATTERN` and must not be a reserved id. When `credentialRef` is
 * present it is a secret-store reference, never the key itself. `apiKey`
 * carries a raw key accepted once on create; the server encrypts it and the
 * response exposes only `credentialRef` and `hasCredential`.
 * @interface HarnessProviderWriteRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderWriteRequest {
  id: string;
  label?: string;
  baseUrl: string;
  models: string[];
  defaultModel?: string;
  enabled?: boolean;
  order?: number;
  credentialRef?: string;
  /** Raw provider API key accepted once; encrypted server-side and never echoed. */
  apiKey?: string;
}

/**
 * @description Partial request body for updating a provider
 * (`PUT /providers/:id`).
 * @summary Every field is optional; omitted fields keep their stored value. A
 * supplied `credentialRef` replaces the stored reference, while an omitted one
 * preserves it. `apiKey` supplies a new raw key once for server-side
 * encryption instead of referencing an existing secret.
 * @interface HarnessProviderUpdateRequest
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderUpdateRequest {
  label?: string;
  baseUrl?: string;
  models?: string[];
  defaultModel?: string;
  enabled?: boolean;
  order?: number;
  credentialRef?: string;
  /** Raw provider API key accepted once; encrypted server-side and never echoed. */
  apiKey?: string;
}

/**
 * @description The provider/model selected as the global default.
 * @summary Returned by `GET /providers/default` and written by
 * `PUT /providers/default`; `provider` is a provider id and `model` a model id
 * from that provider.
 * @interface HarnessProviderDefault
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderDefault {
  provider: string;
  model: string;
  updatedAt: number;
}

/**
 * @description A chat session still pinned to a provider slated for removal.
 * @summary Surfaced in the removal confirmation so the operator can see which
 * sessions will fall back to the default provider before confirming.
 * @interface HarnessProviderPinnedSession
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderPinnedSession {
  sessionId: string;
  title: string;
  model: string;
}

/**
 * @description Result of deleting a provider (`DELETE /providers/:id`).
 * @summary `deleted` is the success discriminant; `sessionsPinned` lists the
 * sessions that referenced the removed provider and will fall back to the
 * default.
 * @interface HarnessProviderRemovalResult
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderRemovalResult {
  deleted: true;
  providerId: string;
  sessionsPinned: HarnessProviderPinnedSession[];
}

/**
 * @description Secret-safe outcome of a provider connection test
 * (`POST /providers/:id/test`).
 * @summary `ok` is the success flag; `timedOut` marks a timeout distinctly from
 * an outright failure. `reason` is a redacted explanation that never contains
 * key material, and `models`/`latencyMs` summarise a successful probe.
 * @interface HarnessProviderConnectionTestResult
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderConnectionTestResult {
  ok: boolean;
  providerId: string;
  url: string;
  status?: number;
  latencyMs: number;
  models?: number;
  reason?: string;
  timedOut?: boolean;
}

/**
 * @description In-memory provider form draft used by client-side validation.
 * @summary Field values exactly as edited before submission; `models` is the
 * parsed, deduplicated list and `credentialRef` may be a raw reference string
 * that {@link normalizeCredentialReference} has not yet accepted. `apiKey` is
 * the optional raw key input and conflicts with `credentialRef`.
 * @interface HarnessProviderDraft
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderDraft {
  id: string;
  label: string;
  baseUrl: string;
  models: readonly string[];
  defaultModel?: string;
  enabled: boolean;
  credentialRef?: string;
  /** Raw provider API key typed in the form; trimmed and submitted once. */
  apiKey?: string;
}

/**
 * @description Per-field validation messages keyed by draft field.
 * @summary Each value is an i18n error token such as `id.invalid` or
 * `credential.required`; an absent key means the field is valid.
 * @interface HarnessProviderValidationErrors
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/ai
 */
export interface HarnessProviderValidationErrors {
  id?: string;
  label?: string;
  baseUrl?: string;
  models?: string;
  defaultModel?: string;
  credential?: string;
}
