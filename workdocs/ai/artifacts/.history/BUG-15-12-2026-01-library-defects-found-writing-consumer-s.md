---
author: claude/sonnet-5.5
session: 014e2ab4-ad5a-4dd8-873e-157eb927c0d8
date: 2026-12-15
---

# BUG: defects in `@decaf-ts/for-angular` found while writing the consumer skill

## Context

Found while writing the generic `decaf-angular-consumer` skill in this repository (session run from a consumer app). Paths below are relative to the repository root. Not fixed.

## Bugs

### 1. Section and crud-wizard components are not exported

- **Symptom:** `ngx-decaf-section` and `ngx-decaf-crud-wizard` exist under `src/lib/components` (for example `section/section.component.ts`), but no entry point exports them. They are absent from `dist/lib/fesm2022`. Demo models use `@uilayout('ngx-decaf-section')`, so consumers cannot use them.
- **Evidence:** the components are present in source. They are missing from the built public entry points.
- **Suggested fix:** export both components from the public barrel.

### 2. Event payload `name` overrides the event name

- **Symptom:** in `subscribeEvents`, `...(event.event)` is spread after `name`. A payload property called `name` therefore overrides the event name.
- **Location:** `src/lib/directives/renderable-component/renderable-component.directive.ts`, `subscribeEvents`.
- **Suggested fix:** spread the payload first, then set `name`.

### 3. `autocomplete` is not forwarded in crud-field

- **Symptom:** the crud-field template does not pass `autocomplete` to `ngx-decaf-input`. Model-form inputs therefore always render `autocomplete="off"`.
- **Suggested fix:** forward the `autocomplete` property in the crud-field template.

### 4. Minor metadata and demo issues

- `public-apis.ts` sets `VERSION = '0.0.1'`, while `package.json` says `1.6.0`.
- `src/assets/README.md` points to a missing `usage.md`.
- The demo `app.config.ts` passes `provideDecafDynamicComponents()` directly into `providers` instead of `{ provide: CPTKN, useValue: ... }`.
- The demo `app.config.ts` calls `provideIonicAngular()` twice (once directly, once through `provideDecafPageTransition`).
- **Suggested fix:** align the version constant with `package.json`, fix the README link, and correct the demo provider wiring so `provideIonicAngular()` is called once.

### 5. Possibly intentional: handler errors still emit the event

- **To confirm:** `DcfBaseDirective.handleEvent` logs the error when a handler throws, and then still emits the event on `listenEvent`. This may be intended behaviour.
- **Suggested action:** confirm with the library owners. If unintended, stop emission after a handler error and add a test.

The agent that resolves this MUST move this file to `<bugs-history-dir>` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
