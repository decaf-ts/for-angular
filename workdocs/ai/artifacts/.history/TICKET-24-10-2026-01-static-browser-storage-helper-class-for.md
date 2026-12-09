---
author: claude/sonnet-5.5
session: 0dda95b2-c4d8-4b02-bf87-dbb0af51b240
date: 2026-10-23
---

# TICKET — Static browser storage helper class for src/lib

## Context

While fixing the collapsed menu rail (2026-10-23), the owner asked whether the library has a class that handles browser storage. It does not.

## Missing

No shared storage helper exists in `src/lib`. Verified by grep: there is no class named `*Storage` and no `StorageService`.

Today six places use `localStorage` or `sessionStorage` directly, each with its own try/catch and browser check:

- `src/lib/services/media/media.service.ts` — theme (`STORAGE_THEME_KEY`)
- `src/lib/components/utils/lang-toggle/lang-toggle-button.component.ts` — language (`DCF_LANG_STORAGE_KEY` in `src/lib/shared/constants.ts`)
- `src/lib/i18n/Loader.ts` — language (`DCF_LANG_STORAGE_KEY`)
- `src/lib/shared/SessionRamAdapter.ts` — `persistToStorage`
- `src/lib/utils/storyboard-tutorial/storyboard-tutorial.service.ts` and `storyboard-tutorial.component.ts` — `TUTORIAL_STORAGE_KEY` in `storyboard-tutorial.types.ts`

The upstream `for-angular` library has no such helper either (it uses storage directly), so there is no parity to respect.

`SessionRamAdapter.spec.ts` carries its own `FakeStorage` because there is no shared seam to inject a fake through.

## Owner decision

- The helper is a **static class**, not an injectable service. `SessionRamAdapter` and the i18n `Loader` run outside the DI context, and storage is global browser state with nothing to inject.
- The owner already has an implementation in another repository and will hand over the file. The next step is to port and adapt it, not to design from scratch.
- Suggested shape if adaptation is needed: `get`, `set`, `remove`, `getJson`, `setJson`; scope `'local' | 'session'`; every call is safe (no storage available or an exception returns `null` or ignores the write, never throws); placed in `src/lib/shared/`; keys stay in `src/lib/shared/constants.ts`.
- Follow the lib naming conventions (`IDcf*` interfaces, `Ngx` / `Dcf` prefixes as applicable).
- Then migrate the six consumers above and replace the `SessionRamAdapter.spec.ts` `FakeStorage` with a window-storage fake.
- Plan with the `spec-lean` skill.
- A delegate implementing this must run `npm run build:lib` itself before delivering.

## Impact

Nothing is broken. This is a consolidation of duplicated try/catch and browser-check handling across six call sites.

## Closing instruction

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
