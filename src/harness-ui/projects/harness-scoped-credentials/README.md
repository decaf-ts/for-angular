# HarnessScopedCredentialsComponent (`ngx-decaf-harness-scoped-credentials`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Scoped credential bindings panel of the harness project/workspace screens (`src/harness-ui`,
entry `@decaf-ts/for-angular/harness-ui`). It lists, adds, overrides and removes credential
bindings at a project or workspace scope through the P9-N scoping API (`HarnessUiApi`), and shows
each key's effective runtime source: a project override, an inherited workspace binding, an
inherited organization binding, or `unresolved` when the effective lookup returns null. Secret
values are never rendered — only the `secretRef` reference token. Styling comes from
`harnessScopedCredentialsTheme` (`theme.ts`); the component implements `IDecafComponent`, carries
`@Dynamic()` and `OnPush`, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-scoped-credentials
  scopeKind="project"        <!-- 'project' | 'workspace'; default 'project' -->
  [scopeId]="project.id"     <!-- direct scope id; null renders an empty list -->
  [workspaceId]="project.workspaceId" <!-- consulted for inherited bindings; default null -->
  [className]="extra"        <!-- appended to the root slot -->
  [enableDarkMode]="true"    <!-- follows NgxMediaService.isDarkModeSignal() when true -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `scopeKind` | `'project'` | Input; direct scope kind (`project` or `workspace`). |
| `scopeId` | `null` | Input; direct scope id; null renders no rows and disables the add action. |
| `workspaceId` | `null` | Input; workspace consulted for inherited bindings under a project scope. |
| `loading` | `false` | Signal; a scope read is in flight. |
| `saving` | `false` | Signal; a create or delete is in flight (blocks a second submit). |
| `error` | `null` | Signal; load/delete failure message with a retry action. |
| `formError` | `null` | Signal; validation or submit failure rendered inside the form. |
| `adding` | `false` | Signal; whether the add/override form is open. |
| `prefillKey` | `null` | Signal; key being overridden; the form key input becomes read-only. |
| `pendingRemoveKey` | `null` | Signal; key whose direct binding awaits inline removal confirmation. |
| `draft` | empty | Signal; `{ key, secretRef, provider, description }` form draft. |
| `rows` | `[]` | Signal; key-sorted rows with `direct`, `inherited` and `effective` bindings. |
| `maxKeyLength` | `120` | `MAX_CREDENTIAL_KEY_LENGTH` bound carried by the key input. |
| `maxProviderLength` | `120` | `MAX_PROVIDER_LENGTH` bound carried by the provider input. |
| `load()` | - | Reload the direct, inherited and effective bindings of the current scope. |
| `startAdd()` / `startOverride(row)` / `cancelAdd()` | - | Open/close the add or override form. |
| `patchDraft(field, event)` | - | Patch one draft field from an input event. |
| `save(event)` | - | Validate and create the binding; closes and reloads on success. |
| `requestRemove` / `confirmRemove` / `cancelRemove` / `remove(row)` | - | Inline removal confirmation and delete. |
| `sourceOf(row)` | - | `project`, `workspace`, `organization` or `unresolved`. |
| `sourceLabelKey(row)` | - | i18n key of the row's source label. |
| `uid` | Generated | `dcf-harness-scoped-credentials-<value>` instance id. |
| `locale` / `refreshing` | `''` / `false` | Shared `IDecafComponent` models. |
| `className` / `elementClass` | `''` / computed | Caller classes appended to the root theme slot. |
| `enableDarkMode` | `true` | Toggles `AngularEngineKeys.DARK_PALETTE_CLASS` on the host from the media signal. |

No outputs. `sourceClass(row)` is a protected template helper composing the source badge from
`theme.source` and `theme.sourceTone`.

## Scope resolution rules

- The direct lookup reads `{ projectId: scopeId }` or `{ workspaceId: scopeId }` depending on
  `scopeKind`.
- Under a project scope with a `workspaceId`, workspace bindings are inherited; their lookup
  failure is tolerated with an empty list.
- Organization bindings are always inherited; their lookup failure is tolerated with an empty list.
- The direct lookup failure is NOT tolerated: it renders the error banner with a retry action.
- Rows are the union of direct and inherited keys, sorted by key (`localeCompare`).
- The effective source of each key comes from `HarnessUiApi.effectiveCredential`; a failure or a
  null result renders the `unresolved` tone and the `harness.credentials.unresolved` runtime text.
- A direct binding paints the tone of the current scope kind (`project` or `workspace`); an
  inherited binding paints the tone of its effective scope.

## Validation rules and limits

`save` validates in this order and never calls the API on failure:

1. empty key → `harness.credentials.validation.key`;
2. key format via `isValidCredentialKey` (120-character bound included) →
   `harness.credentials.validation.keyFormat`;
3. `secretRef` must be a reference via `isSecretReference` — a raw secret shape (e.g. an API key
   value) is rejected with `harness.credentials.validation.secretRef` and never rendered;
4. an optional provider must pass `isValidProvider` → `harness.credentials.validation.provider`.

The optional provider and description are trimmed on submit; an empty value is sent as `undefined`.

## Inline remove confirmation

`requestRemove(row)` only opens the confirmation for a direct binding; `confirmRemove(row)` calls
`HarnessUiApi.deleteCredential(id, organizationId)`; `cancelRemove()` closes it without a call. One
pending key at a time, and `saving()` blocks a second in-flight create or delete.

## i18n keys (consumer-owned)

`harness.credentials.*` (title, subtitle, add, bindHere, empty, field.*, level.*, loading,
overrideHere, removeConfirm, removeOverride, runtimeRef, source.*, unresolved, validation.*) and the
shared `harness.common.*` (retry, save, cancel, confirm). The library ships these keys in
`src/lib/i18n/data/{en,pt}.json`; no key is added or invented here, and no raw enum renders.

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `credentials-section` | Root `<section>` with `data-scope-kind` and `aria-busy`. |
| `credential-add` | Add action (disabled without a scope id). |
| `credential-form` | Add/override `<form>` (stable hook for submit gestures). |
| `credential-key-input`, `credential-secretref-input`, `credential-provider-input`, `credential-description-input` | Form controls. |
| `credential-form-error` | Inline validation error (`role="alert"`). |
| `credential-save`, `credential-cancel` | Form actions. |
| `credentials-empty` | Empty state (`role="status"`). |
| `credential-row-<key>` | One row. |
| `credential-effective-<key>` | Source badge with `data-source` (`project`, `workspace`, `organization`, `unresolved`). |
| `credential-runtime-<key>` | Effective `secretRef` (or the unresolved label). |
| `credential-remove-confirm-<key>` | Inline confirmation (`role="alert"`, `aria-live="polite"`). |
| `credential-remove-confirm-button-<key>`, `credential-remove-cancel-<key>` | Confirmation actions. |
| `credential-remove-<key>` | Direct-binding remove action. |
| `credential-override-<key>` | Override action of an inherited row. |
| `credential-bind-<key>` | Bind action of a row with no effective binding. |

## Gotchas

- **A raw secret is never rendered.** Only `secretRef` tokens reach the DOM; the spec asserts a
  binding carrying resolved values still renders only the reference.
- **Keep every data-testid, `data-source`, `data-scope-kind`, `aria-busy` and role.** Downstream
  verification and the app integrations page submit through `credential-form`.
- **Do not wire the form submit through the old class name.** The theme conversion removed the
  `.harness-credentials__form` hook; submit through `[data-testid="credential-form"]`.
- **The dark palette comes from the media service, not from CSS alone.** Without the
  `IDecafComponent` effect the `dark:` utilities never match; the effect toggles
  `dcf-palette-dark` on the host.
- **No off-palette hex and no `color-mix`.** Colors are Tailwind palette utilities in `theme.ts`,
  each with its `dark:` counterpart; `text-gray-500 dark:text-gray-400` is the muted pairing.
- **`scoping-validation.ts` is shared** with the integrations panel and stays byte-identical.

## Spec

```bash
npm run test:fast -- --include='**/harness-scoped-credentials.component.spec.ts'
```

`harness-scoped-credentials.component.spec.ts` proves the empty/loading/error states, the
direct/inherited/effective merge and tones, the add/override/remove flows, the validation order,
the never-rendered raw secret, the axe pass, every theme slot and `sourceTone` key through the DOM,
the `IDecafComponent` surface and the dark palette reaction.
