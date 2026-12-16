# HarnessProviderManagerComponent (`ngx-decaf-harness-provider-manager`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

Presentational custom-provider management surface for the harness providers screen
(`src/harness-ui`, entry `@decaf-ts/for-angular/harness-ui`). It renders the add/edit form,
the persisted-provider list with per-record Test / Edit / Remove / Set-as-default actions,
the removal confirmation and the secret-safe connection-test result line. The component is
presentation-only: it validates drafts in memory with `validateProviderDraft` and emits
intent outputs; the host performs the `/providers` writes. Styling comes from
`harnessProviderManagerTheme` (`theme.ts`); the component implements `IDecafComponent`,
carries `@Dynamic()` and OnPush, and follows the media service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-provider-manager
  [records]="providers"                  <!-- HarnessProviderView[]; rows to render -->
  [defaultSelection]="defaultProvider"   <!-- { provider, model, updatedAt } | null; badges the default row -->
  [testResults]="testResults"            <!-- Record<providerId, result>; ok/failure/timeout lines -->
  [busyId]="busyId"                      <!-- provider whose Test is in flight; disables that Test -->
  [removal]="pendingRemoval"             <!-- removal confirmation payload with pinned sessions | null -->
  [submitError]="submitError"            <!-- last failed save message, role="alert" -->
  [requireCredential]="true"             <!-- credential required on create; relaxed for a stored one -->
  [successMessage]="successMessage"      <!-- host-published success; clears the open form -->
  [autoOpen]="false"                     <!-- opens the add form on init -->
  [initialDraft]="preset"                <!-- fields pre-filled into the add form -->
  [className]="extra"
  (create)="createProvider($event)"
  (update)="updateProvider($event)"
  (removeRequest)="requestRemoval($event)"
  (removeConfirm)="confirmRemoval($event)"
  (removeCancel)="cancelRemoval()"
  (test)="testProvider($event)"
  (defaultSet)="setDefault($event)"
/>
```

`uid`, `locale`, `refreshing`, `enableDarkMode` and `elementClass` complete the
`IDecafComponent` surface. The alias `HarnessProviderManager` is exported beside the class.

Exported helpers (same module, re-exported by `public-api.ts`): `PROVIDER_ID_PATTERN`,
`RESERVED_PROVIDER_IDS`, `slugifyProviderId`, `parseProviderModels`,
`normalizeCredentialReference`, `isValidCredentialReference`, `validateProviderDraft` and
`ProviderDraftValidationOptions`.

## Draft validation (`validateProviderDraft`)

Returns one i18n error token per invalid field; an empty object means valid.

- `id`: required; must match `[a-z][a-z0-9._-]{1,62}`; `deepseek`/`mock` are reserved;
  `existingIds` (passed without the edited provider) rejects duplicates.
- `label`: required.
- `baseUrl`: required; `https://` only, with no embedded username/password.
- `models`: at least one; each non-blank, without whitespace, at most 200 characters.
- `defaultModel`: optional, but must be one of `models` when supplied.
- `credential`: a reference (`${credential:NAME}` or legacy `secretRef:NAME`) or a raw
  `apiKey`, never both (`credential.conflict`); required on create unless `apiKey` is given
  or the edited provider already stores one (`hasStoredCredential`).

## Credential redaction (do not regress)

A stored reference or key is never rendered: the row shows only the
`credentialConfigured` ("Configured · not shown") or `credentialMissing` badge, the
credential and api-key inputs start blank on edit and are `type="password"` with
`autocomplete="new-password"`, and an edit without a new credential does not resend one
(the emitted update body omits `credentialRef`/`apiKey`).

## Form lifecycle

- `autoOpen` + `initialDraft` seed the add form on init.
- Submit marks the form submitted, shows inline field errors and emits nothing while any
  error is present.
- A valid draft emits `create` (add) or `update` (edit) and keeps the form open with its
  values, so a save failure surfaces inline through `submitError`.
- Publishing a new `successMessage` while the form is open resets and closes it.

## Removal confirmation

`removal` opens a `role="alertdialog"` panel that names the provider and lists the pinned
sessions that will fall back to the default. Confirm emits `removeConfirm` with the
provider id; keep emits `removeCancel`. With no pinned sessions the panel states so.

## i18n

Every user-visible string resolves through `harness.ai.providers.*` keys in the library
catalogs (`src/lib/i18n/data/{en,pt}.json`); there are no inline fallbacks, so a key missing
from both catalogs renders raw. The used subtrees: `manageTitle`, `manageHint`,
`addCustom`, `submitError`, `newProvider`/`editProvider`, `id*`, `labelLabel`,
`baseUrl*`, `invalidBaseUrl`, `models`, `modelsHint`, `invalidModels`, `defaultModel`,
`invalidDefaultModel`, `apiKey*`, `credential*`, `enabledLabel`, `save`, `cancel`,
`emptyRecords*`, `*Badge`, `modelsCount`, `test*`, `remove*`, `setDefault`, `edit`,
`duplicateId`, `invalidId`, `required`.

## Data-testid contract

`provider-manager`, `provider-add-custom`, `provider-submit-error`,
`provider-submit-success`, `provider-form`, `provider-form-id`, `provider-form-label`,
`provider-form-base-url`, `provider-form-models`, `provider-form-default-model`,
`provider-form-api-key`, `provider-form-credential`, `provider-form-enabled`,
`provider-form-save`, `provider-form-cancel`, `provider-empty`, `provider-empty-hint`,
`provider-records`, `provider-record-<id>`, `provider-test-<id>`, `provider-edit-<id>`,
`provider-remove-<id>`, `provider-set-default-<id>`, `provider-test-result-<id>`,
`provider-remove-confirm`, `provider-remove-confirm-button`, `provider-remove-cancel`,
`provider-form-<field>-error` (id, label, baseUrl, models, defaultModel, credential) and
`provider-default-model-<id>` (row default-model select). Specs query testids and roles,
never a styling class.

## Gotchas

- The `hpm__*` classes riding in the theme slots are stable hooks; consumers and older
  specs use `.hpm__title` and `.hpm__field-error`. Do not drop them from the theme.
- Generated DOM ids derive from `uid()`; two instances on one page never collide. Use
  `[id="..."]`/testids in specs, never a `#<id>` selector (the id ends in digits).
- `successMessage` must CHANGE to close the form; re-setting the same string does not fire
  the reset effect.
- The form is invalid on create until a credential reference or api key is supplied while
  `requireCredential` is true; set `requireCredential` false for providers that need none.
- The native `input`/`select`/`textarea`/`button`/`label` controls carry the proven
  accessibility and story play contract; do not swap them for library primitives.

## Spec

`harness-provider-manager.component.spec.ts` proves the helpers, validation, redaction,
create/update payloads, form feedback and lifecycle, defaults, test states, the removal
flow, accessibility (axe WCAG A/AA), the `IDecafComponent` members, the generated ids,
every theme slot through the DOM and the dark-palette reaction.

```bash
npm run test:fast -- --include='**/harness-provider-manager*.spec.ts'
```
