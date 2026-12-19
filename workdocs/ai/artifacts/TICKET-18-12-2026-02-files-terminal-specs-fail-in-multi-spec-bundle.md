---
author: claude-code
session: 0be77ea3-aa1b-4ab0-a655-0551b67a6f2c
date: 2026-12-18
---

# TICKET-18-12-2026-02: files/terminal specs fail only in multi-spec bundles (`ɵcmp` on undefined `AgentTranslateFallbackPipe`)

## Context

Found 2026-12-18 while running the scoped verification for TICKET-14-12-2026-01.
Six spec files fail with `TypeError: Cannot read properties of undefined (reading 'ɵcmp')`
only when their test bundle also contains other specs; each spec passes when run alone and
the six pass together when run alone. The failure is a baseline defect: it reproduces at
`abbf3e52` before the output rename.

Affected specs:

- `src/files/components/at-file-composer/at-file-composer.component.spec.ts`
- `src/files/components/at-file-dock/at-file-dock.component.spec.ts`
- `src/files/components/at-file-picker/at-file-picker.component.spec.ts`
- `src/terminal/components/terminal-approval/terminal-approval.component.spec.ts`
- `src/terminal/components/terminal-question/terminal-question.component.spec.ts`
- `src/terminal/components/terminal-surface/terminal-surface.component.spec.ts`

## Reproduction

Current tree (same result when the exact six specs are combined with every
`src/agent/**/*.spec.ts` include):

```bash
npm run test:fast -- \
  --include='files/components/at-file-composer/at-file-composer.component.spec.ts' \
  --include='files/components/at-file-dock/at-file-dock.component.spec.ts' \
  --include='files/components/at-file-picker/at-file-picker.component.spec.ts' \
  --include='terminal/components/terminal-approval/terminal-approval.component.spec.ts' \
  --include='terminal/components/terminal-question/terminal-question.component.spec.ts' \
  --include='terminal/components/terminal-surface/terminal-surface.component.spec.ts' \
  # plus every --include of src/agent/**/*.spec.ts
```

Combined scoped run (134 specs including the six and all touched component specs):

```text
 Test Files  6 failed | 128 passed (134)
      Tests  76 failed | 2012 passed (2088)
```

Focused run (six specs + `src/agent/**/*.spec.ts`, 65 specs):

```text
 Test Files  6 failed | 59 passed (65)
      Tests  76 failed | 1189 passed (1265)
```

Six alone:

```text
 Test Files  6 passed (6)
      Tests  76 passed (76)
```

Base reproduction at `abbf3e52` (detached temporary worktree with the worktree's
`node_modules` hardlinked, same 65-spec focused command):

```text
 Test Files  6 failed | 59 passed (65)
      Tests  76 failed | 1189 passed (1265)
```

Failure shape:

```text
TypeError: Cannot read properties of undefined (reading 'ɵcmp')
  at ɵcmp (…/test_bed_compiler.ts:1116)
  at isStandaloneComponent (…/test_bed_compiler.ts:799)
  at configureTestingModule (…/test_bed.ts:584)
  at src/files/components/at-file-dock/at-file-dock.component.spec.ts:37
```

## Suspected cause

All six components import `AgentTranslateFallbackPipe` from the
`@decaf-ts/for-angular/agent` barrel and put it in their standalone `imports`.
In the multi-spec shared bundle, `AgentTranslateFallbackPipe` is `undefined` when
TestBed walks the component's imports (`ɵcmp` read on `undefined`). The pipe imports
`GraphTranslateService` from `@decaf-ts/for-angular/diagrams`; the agent barrel also
re-exports modules that import the diagrams entry (`GraphRunAgentChatTransport`,
`AgentChatService`, `chat-structured-object`). The failure is consistent with a
shared-chunk/barrel initialization-order problem (export evaluated before the barrel
module is initialized), not with the component code; it only appears once a larger
multi-spec bundle changes module/chunk evaluation order.

## Proposed fix direction

- Break the agent-barrel -> diagrams dependency for the pipe (or import
  `AgentTranslateFallbackPipe` through a direct module path / move the shared
  translation helper out of the diagrams barrel), so the pipe is defined independently
  of diagrams barrel initialization in the shared test bundle.
- Re-run the focused 65-spec reproduction and the full scoped bundle; then add a
  regression spec set that keeps the six specs together with agent specs.
