---
author: claude/sonnet-5.5
session: a25a7031-551e-466d-b967-d9b329ffc6ca
date: 2026-10-13
resolved_by: "claude/sonnet-5.5"
resolved_session: "a25a7031-551e-466d-b967-d9b329ffc6ca"
resolved_at: "2026-10-13"
resolution: "fixed"
resolution_note: "Fieldset activatePage now builds the final child list synchronously and the caller assigns it once; the 10 ms timer and the second render are gone. /handlers/children shows 4 toasts (grandchild once). Gates: full suite 132 files / 1752 passed, lint 0 errors, build:lib and storybook:build passed (delegate run), 62-route before/after probe identical except toast-lifetime button/icon pairs."
---

# BUG-13-10-2026-01 - A node created inside a fieldset runs its `render` hook twice

## Context (what was being done)

Verifying the `@uichild` handler behavior on the demo route `/handlers/children`. The demo spec is
`workdocs/ai/specs/.history/done-handlers-children-demo-2026-10-13/` and its test is `src/app/handlers/child-handlers-demo.spec.ts`,
currently pinning the observed count with the name "grandchild render hook fires twice when parent
fieldset activates (known lifecycle behavior)". The demo is not yet committed. Found on branch
`refs1_renderOnce`, 2026-10-13. No fix was attempted; no workaround is applied.

## Symptom

On `/handlers/children`, the nested child fieldset's own `@uichild` grandchild shows the toast
`Child render [grandchild]` TWICE. A headless browser probe of the route recorded exactly 5
`[role=status]` toasts: nested x1, declared x1, inherited x1, grandchild x2. No console errors.

Only nodes created INSIDE a fieldset fire twice:

- First-level children (created by the root form) fire once.
- The nested child's own hook fires once.
- The grandchild, created when the parent fieldset activates, fires twice.

## Repro

1. Open the demo route `/handlers/children` in the running app and count the `Child render` toasts
   (`[role=status]`). Expected 5 toasts in total with `grandchild` appearing once; actual shows
   `grandchild` twice.
2. Or run the focused spec: `npx ng test app --include='**/child-handlers-demo.spec.ts'` (the test
   "grandchild render hook fires twice when parent fieldset activates (known lifecycle behavior)"
   pins the count at 2).

## Expected vs actual

- Expected: a node's `render` hook runs once per node creation, including nodes created inside a
  fieldset.
- Actual: nodes created inside a fieldset run the hook twice on first entry.

## Root cause hypothesis (not confirmed by the maintainer)

Traced by a delegate with a temporary per-instance probe (deleted) and a browser run:

1. `src/lib/components/fieldset/fieldset.component.ts`: `ngOnInit` activates children. `activatePage`
   first uses the original children, then a timer maps them to fresh objects. The fieldset template
   passes them to the layout (template lines around 60-75).
2. A new definition reference reruns the renderer effect in
   `src/lib/components/renderer/renderer.component.ts` (around lines 136-157). That effect clears its
   view and calls `renderNode`.
3. `NgxRenderingEngine.materializeDefinition` creates and tracks each component, and `bindRegistries`
   runs the render hook (`src/lib/engine/NgxRenderingEngine.ts` around lines 836-875 and 1350-1354).

`RenderSession.track` only pushes refs and is not the cause.

Verified by the orchestrator on 2026-10-13 (code read, not a new probe): local `activatePage` (`fieldset.component.ts` ~1040-1070) returns the original `childrenList` immediately and, 10 ms later, assigns `activePage` to NEW objects (`{ ...child, props: { ...child.props, ... } }`). Upstream for-angular `getActivePage` (`src/lib/components/fieldset/fieldset.component.ts` ~782-798) instead MUTATES the same child objects in place (`Object.assign(child.props, ...)`) and returns the same references, so no new definition reference reaches the layout and nothing re-materializes. So this is a local divergence from upstream, not a decoration problem: the demo models are plain `@uimodel('', {})` + `@uichild(..., 'ngx-decaf-fieldset', { required: true })`.

## Impact

Any `@uionrender` or `render` handler on a node inside a fieldset fires twice on first entry.
ew-frontend uses render hooks on layout children, so this affects consumers. It is the same class of
defect as the "render hook fires once" work on branch `refs1_renderOnce`, in a path that work did not
cover.

## Suggested starting point

- Make `activatePage` keep stable child definition references (or compare before replacing) so the
  renderer effect does not re-materialize.
- Then flip the demo test to expect 1.
- Do NOT change popstate hook rerun behavior. The owner has said this is not negotiable.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it.
