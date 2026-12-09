---
author: zcode/GLM-5.4
session: sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d
date: 2026-11-24
resolved_by: "codex/gpt-6-luna"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "static title follows the chosen app name; verified on five open tabs"
---

# BUG-24-11-2026-06 — Browser tab title carries two different app names

## What was being done

On 2026-11-24, while verifying `BUG-24-11-2026-05` (model routes showed a raw translation key as the
browser tab title) in the in-app browser on the running development server.

## Symptom and evidence

The browser tab shows two different app names depending on the route.

- `NgxMenuService.setPageTitle` (`src/lib/services/menu/menu.service.ts`, line 78) reads the app name
  from the environment that `provideDecafEnvironment` publishes on the window object (its `app` key;
  the generated file `src/environments/environment.ts`, line 12, holds `for-angular`).
- Every route rendered through the page directive therefore gets a title built from that name:
  `/models/code-editor-model` shows `for-angular - Code Editor` and `/demos/listOnly` shows `for-angular`.
- Routes that do not go through the page directive (the component pages under `features`, such as
  `/features/charts`) keep the static `<title>` of `src/index.html` (line 5): `SaaSKit Angular`.
- Reproduce: open those routes in a browser and read `document.title`.

Which of the two names is the intended product name is an owner decision; the values were observed,
the intent was not established.

## Suggested fix / starting point

Decide the product name once and derive both places from it:

- either the application bootstrap writes the document title from the environment app name, so
  `index.html` no longer carries a second name;
- or the environment value is made to match the `index.html` title.

Add a spec for the chosen behavior.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Owner decision (2026-11-24): the app name is `for-angular`, the value the environment already publishes.

Fix (codex gpt-6-luna, 2026-11-24): the static title in src/index.html says `for-angular`, so routes without a page title no longer show a second name. The orchestrator also aligned the unused `app.title` entry of src/assets/i18n/en.json and pt.json, which still carried the old name. No spec covers index.html.

Verification (orchestrator): in-app browser on the dev server after the change: /dashboard, /demos/categories and /features/storyboard show `for-angular`; /models/code-editor-model shows `for-angular - Code Editor`; no open tab shows a raw translation key in its title or on the page. `npx tsc -p tsconfig.spec.json --noEmit` exit 0 (implementer). Both translation files parse.

Left for the owner: capacitor.config.ts still carries `appId: com.saaskit.angular` and `appName: saaskit-angular` for the mobile build; it was not changed.
