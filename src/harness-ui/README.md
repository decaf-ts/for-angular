# Harness UI

## What it is

`src/harness-ui` is the `@decaf-ts/for-angular/harness-ui` secondary entry point: the harness
workspace screens (board, projects, workspaces, integrations, providers, runners, workflow,
studio, shell, chat, evals, usage, command palette) over the REST/SSE client in `api/`. Ported
from upstream 1.5.0 with `Dcf*`/`ngx-decaf-*` names; `public-api.ts` is the entry surface.

The screens keep **inline component styles** (deliberate, upstream parity — they are not
rebuilt on Tailwind `theme.ts` like `src/lib` components, and upstream styling is not ported
beyond the shared `_tokens.scss`).

## Catalog contract (consumer-supplied strings)

The screens resolve user-visible strings through `DcfTranslatePipe` /
`TranslateService.instant` under the `harness.*` namespace. The library ships the 895
upstream catalog keys (`src/lib/i18n/data/{en,pt}.json`); the **141** keys the screens actually
render are owned by the consuming harness app, which must merge them into its translation
resources. The library also ships one key of its own, `harness.evals.loading` (the eval
screens' loading status line), added to both catalogs; it is not one of the 141. The exact list — including the dynamic `harness.board.status.*`-style prefixes — is
in `workdocs/ai/artifacts/TICKET-13-12-2026-03-harness-user-visible-strings-need-the-co.md`.

Until the consumer supplies them, missing keys render as the raw key. Never add invented copy
for them to the library catalogs, and never commit a story or page that exists only to supply
the strings: temporary uncommitted stories under `src/stories/` provide them for evidence
walks and are deleted before commit.

No copy is invented for state placeholders either: `relativeTime` falls back to the `—`
placeholder for a non-finite `updatedAt` (the same fallback `formatTime` uses); a render must
never show `NaN`.

## Testing

`testing/harness-ui-testing.ts` carries `createFakeHarnessApi` (a fake per API method),
`harnessTestProviders`, `mountHarness`/`harnessRoot` and typed fixture builders (`taskView`,
`boardView`, `projectView`, `agentProfileView`, …). Specs use them; fixtures must satisfy the
`api/types.ts` view contracts (e.g. `TaskView.updatedAt` is required and finite).
