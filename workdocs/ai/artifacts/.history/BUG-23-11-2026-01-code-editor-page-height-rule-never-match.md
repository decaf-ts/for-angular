---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-23
resolved_by: "zcode/GLM-5.4"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-23"
resolution: "fixed"
resolution_note: "Editor height through the component className on both routes; model route no longer rendered with match"
---

# BUG-23-11-2026-01 — Code editor page: the 20rem height rule never matches, the editor renders as a thin strip

## What was being done

On 2026-11-23 the model route `/models/code-editor-model` (file `src/app/models/CodeEditorPageModel.ts`, handler `src/app/handlers/CodeEditorHandler.ts`) was reorganized to mirror the hand-written page `/features/code-editor` (`src/app/pages/code-editor/`). Both routes were compared in the in-app browser of the dev server, and their DOM and matched CSS rules were inspected. This defect was found on the hand-written page during that comparison.

## Symptom and evidence

On `/features/code-editor` the editor renders as a thin strip sized by its content (about 46px for the two-line default snippet) instead of the 20rem box the page stylesheet declares. The page's own comment says the mount needs a caller-owned height "otherwise the editor renders as a thin strip", which is exactly what renders.

- `src/app/pages/code-editor/code-editor.page.scss` lines 66-69: `.dcf-code-editor-page__panel ngx-decaf-code-editor .dcf-code-editor-host { height: 20rem; border: 1px solid var(--dcf-color-gray-2, #d7dbe0); }`.
- The page component uses emulated view encapsulation, so that selector compiles with the page's content attribute on every compound selector. The mount element `.dcf-code-editor-host` is created inside `DcfCodeEditorComponent` (`src/code-editor/components/code-editor/code-editor.component.html` lines 1-4), which uses `ViewEncapsulation.None` and carries no page content attribute, so the descendant part of the selector never matches.
- Browser check on that route: no CSS rule setting `height` matches the mount element; its computed height equals the content height.
- The component theme no longer ships a height (`host` slot in `src/code-editor/components/code-editor/theme.ts`), so nothing else sizes the editor.
- The same stylesheet has a second rule with the same selector pattern, `.dcf-code-editor-page__panel .dcf-code-editor-host { min-height: 16rem; }` inside `@media (max-width: 1100px)` (`src/app/pages/code-editor/code-editor.page.scss` lines 71-75). It is scoped the same way, so it most likely never matches either. This second rule was NOT verified in the browser; only the 20rem rule was.
- Not fixed in the finding session: the reference page is read-only for a model-route task ("do not edit the reference page", `workdocs/ai/skills/decaf-angular-pages/references/model-version-of-a-page.md`).

Reproduce: open `/features/code-editor` on the dev server and inspect `.dcf-code-editor-host` (computed height and matched rules).

## Suggested fix / starting point

Decide the intended editor height for the page and apply it where it reaches the mount element, for example a height utility through the component `className` input on the page (`className` is appended to the mount element classes by the `elementClass` getter). The model route currently keeps the editor content-sized on purpose so both routes look the same; adjust both routes together and re-check them side by side. The fix must cover both rules (the 20rem rule and the media-query rule).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Verification (orchestrator, 2026-11-23)

Fix: the page passes `[&:not(.dcf-code-editor-host--formula)]:h-80` through the component `className` input (src/app/pages/code-editor/code-editor.page.html), both dead rules were removed from code-editor.page.scss, and the model route (src/app/models/CodeEditorPageModel.ts) uses the same height through `EDITOR_CLASS` with the root section no longer rendered with `match` (that layout rule forces `height: 100% !important` on rendered children and would cancel a caller height).

- `npx ng build app --configuration development`: exit 0.
- `npx tsc -p tsconfig.spec.json --noEmit`: exit 0.
- `npx ng test app --no-watch` with the handler, code editor, card and layout spec globs: `Test Files 11 passed (11)`, `Tests 131 passed (131)`.
- In-app browser at 1280px: `/features/code-editor` mount 320px in code mode with the CodeMirror surface at 318px, 30px in formula mode; `/models/code-editor-model` the same (320px and 30px), panels with natural heights top-aligned, same in dark mode.
