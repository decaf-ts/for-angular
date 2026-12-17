# HarnessScopedIntegrationsComponent (`ngx-decaf-harness-scoped-integrations`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Scoped integration bindings panel of the harness project/workspace screens (`src/harness-ui`,
entry `@decaf-ts/for-angular/harness-ui`). It lists, adds, overrides and removes provider
integration bindings at a project or workspace scope through the P9-N scoping API
(`HarnessUiApi`), and shows each provider's effective runtime source (project override, inherited
workspace, inherited organization, or `unresolved`) plus the credential reference it uses. The
provider input is a `datalist` hint, so a disabling plugin never renders a placeholder row; only
real backend bindings appear. Styling comes from `harnessScopedIntegrationsTheme` (`theme.ts`);
the component implements `IDecafComponent`, carries `@Dynamic()` and `OnPush`, and follows the
media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-scoped-integrations
  scopeKind="project"        <!-- 'project' | 'workspace'; default 'project' -->
  [scopeId]="project.id"     <!-- direct scope id; null renders empty rows and options -->
  [workspaceId]="project.workspaceId" <!-- consulted for inherited bindings; default null -->
  [className]="extra"        <!-- appended to the root slot -->
  [enableDarkMode]="true"    <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `scopeKind` | `'project'` | Input; direct scope kind (`project` or `workspace`). |
| `scopeId` | `null` | Input; direct scope id; null renders empty rows and credential options and disables the add action. |
| `workspaceId` | `null` | Input; workspace consulted for inherited bindings under a project scope. |
| `providerHints` | eight ids | `PROVIDER_HINTS` offered as `<datalist>` hints. |
| `providerListId` | computed | Stable id of the `<datalist>` keyed by scope kind and id. |
| `loading` | `false` | Signal; a scope read is in flight. |
| `saving` | `false` | Signal; a create or delete is in flight (blocks a second submit). |
| `error` | `null` | Signal; load/delete failure message with a retry action. |
| `formError` | `null` | Signal; validation or submit failure rendered inside the form. |
| `adding` | `false` | Signal; whether the add/override form is open. |
| `pendingRemoveProvider` | `null` | Signal; provider whose direct binding awaits inline removal confirmation. |
| `draft` | empty | Signal; `{ provider, credentialBindingId, description, enabled }` form draft. |
| `rows` | `[]` | Signal; provider-sorted rows with `direct`, `inherited` and `effective` bindings. |
| `credentialOptions` | `[]` | Signal; selectable credential bindings, deduplicated by id. |
| `maxProviderLength` | `120` | `MAX_PROVIDER_LENGTH` bound carried by the provider input. |
| `load()` | - | Reload integrations, inherited bindings and credential options of the current scope. |
| `startAdd()` / `startOverride(row)` / `cancelAdd()` | - | Open/close the add or override form. |
| `patchDraft(field, event)` / `patchEnabled(event)` | - | Patch one draft field or the enabled flag. |
| `save(event)` | - | Validate and create the binding; closes and reloads on success. |
| `requestRemove` / `confirmRemove` / `cancelRemove` / `remove(row)` | - | Inline removal confirmation and delete. |
| `sourceOf(row)` | - | `project`, `workspace`, `organization` or `unresolved`. |
| `sourceLabelKey(row)` | - | i18n key of the row's source label. |
| `credentialLabel(row)` | - | `key (secretRef)`, then the direct option key, then the raw id. |
| `uid` | Generated | `dcf-harness-scoped-integrations-<value>` instance id. |
| `locale` / `refreshing` | `''` / `false` | Shared `IDecafComponent` models. |
| `className` / `elementClass` | `''` / computed | Caller classes appended to the root theme slot. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

No outputs. `sourceClass(row)` is a protected template helper composing the source badge from
`theme.source` and `theme.sourceTone`.

## Scope and provider resolution rules

- The direct lookup reads `{ projectId: scopeId }` or `{ workspaceId: scopeId }` depending on
  `scopeKind`; a null `scopeId` renders empty rows and credential options.
- Under a project scope with a `workspaceId`, workspace integrations and credentials are
  inherited; their lookup failure is tolerated with an empty list.
- Organization integrations and credentials are always inherited; their lookup failure is
  tolerated with an empty list.
- The direct integration lookup failure is NOT tolerated: it renders the error banner with retry.
- Rows are the union of direct and inherited providers, sorted by provider (`localeCompare`).
- Credential options are projected in direct → workspace → organization order and deduplicated by
  binding id; the direct scope's options are labelled `project` or `workspace` by the scope kind.
- The effective source of each provider comes from `HarnessUiApi.effectiveIntegration`; a failure
  or a null result renders the `unresolved` tone and the `harness.intBindings.source.unresolved`
  label.
- `credentialLabel` resolves the effective credential first (`key (secretRef)`), then the direct
  binding's credential id in the loaded options (its key), and finally the raw id.

## Validation rules and limits

`save` validates in this order and never calls the API on failure:

1. the provider is trimmed and lowercased; empty → `harness.intBindings.validation.provider`;
2. `isValidProvider` format check (120-character bound included) →
   `harness.intBindings.validation.providerFormat`.

The description is trimmed on submit; an empty credential selection and an empty description are
sent as `undefined`. The enabled flag defaults to `true` and travels in the payload.

## Provider `datalist` and the custom-provider rule

`PROVIDER_HINTS` (`jira`, `github`, `gitlab`, `linear`, `zendesk`, `slack`, `openai`, `anthropic`)
feed the provider `<datalist>` bound to `providerListId()`; they are suggestions, never a closed
list. A custom provider id is allowed as long as it passes `isValidProvider`; the saved value is
lowercased (e.g. `Acme-CRM_v2` is saved as `acme-crm_v2`).

## Inline remove confirmation

`requestRemove(row)` only opens the confirmation for a direct binding; `confirmRemove(row)` calls
`HarnessUiApi.deleteIntegration(id, organizationId)`; `cancelRemove()` closes it without a call.
One pending provider at a time, and `saving()` blocks a second in-flight create or delete.

## i18n keys (consumer-owned)

`harness.intBindings.*` (title, subtitle, add, credentialUsed, empty, field.*, loading,
noCredential, overrideHere, removeConfirm, removeOverride, source.*, validation.*),
`harness.credentials.level.*` (the credential option level labels) and the shared
`harness.common.*` (retry, save, cancel, confirm). The library ships these keys in
`src/lib/i18n/data/{en,pt}.json`; no key is added or invented here, and no raw enum renders.

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `integrations-bindings-section` | Root `<section>` with `data-scope-kind` and `aria-busy`. |
| `integration-binding-add` | Add action (disabled without a scope id). |
| `integration-binding-form` | Add/override `<form>` (stable hook for submit gestures). |
| `integration-binding-provider`, `integration-binding-credential`, `integration-binding-description`, `integration-binding-enabled` | Form controls; the provider input owns the `<datalist>`. |
| `integration-binding-error` | Inline validation error (`role="alert"`). |
| `integration-binding-save`, `integration-binding-cancel` | Form actions. |
| `integrations-bindings-empty` | Empty state (`role="status"`). |
| `integration-binding-row-<provider>` | One row. |
| `integration-binding-effective-<provider>` | Source badge with `data-source` (`project`, `workspace`, `organization`, `unresolved`). |
| `integration-binding-credential-<provider>` | Credential label (or the no-credential label). |
| `integration-binding-remove-confirm-<provider>` | Inline confirmation (`role="alert"`, `aria-live="polite"`). |
| `integration-binding-remove-confirm-button-<provider>`, `integration-binding-remove-cancel-<provider>` | Confirmation actions. |
| `integration-binding-remove-<provider>` | Direct-binding remove action. |
| `integration-binding-override-<provider>` | Override action of an inherited row. |

## Gotchas

- **A raw secret is never rendered.** The row shows the credential key and `secretRef` reference
  only; the spec asserts a binding carrying resolved values still renders only the reference.
- **Keep every data-testid, `data-source`, `data-scope-kind`, `aria-busy` and role.** Downstream
  verification and the app integrations page submit through `integration-binding-form`.
- **Do not wire the form submit through the old class name.** The theme conversion removed the
  `.harness-int-bindings__form` hook; submit through `[data-testid="integration-binding-form"]`.
- **The `<datalist>` must stay bound to `providerListId()`**; it is keyed by scope so two panels on
  one page never share option ids.
- **The dark palette comes from the media service, not from CSS alone.** Without the
  `IDecafComponent` effect the `dark:` utilities never match; the effect toggles
  `dcf-palette-dark` on the host.
- **No off-palette hex and no `color-mix`.** Colors are Tailwind palette utilities in `theme.ts`,
  each with its `dark:` counterpart; `text-gray-500 dark:text-gray-400` is the muted pairing.
- **`scoping-validation.ts` is shared** with the credentials panel and stays byte-identical.

## Spec

```bash
npm run test:fast -- --include='**/harness-scoped-integrations.component.spec.ts'
```

`harness-scoped-integrations.component.spec.ts` proves the empty/null-scope/loading/error states,
the direct/inherited/effective merge and tones, the provider sort, the credential-option
projection, the add/override/remove flows, provider lowercasing and validation, `credentialLabel`,
the never-rendered raw secret, the axe pass, every theme slot and `sourceTone` key through the DOM,
the `IDecafComponent` surface and the dark palette reaction.
