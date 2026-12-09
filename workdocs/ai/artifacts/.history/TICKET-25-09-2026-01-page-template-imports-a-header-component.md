# TICKET — Page Template Imports Missing HeaderComponent

**Date:** 2026-09-25  
**Found during:** Building spec-lean feature `schematics-paths`, registering and verifying the `page` schematic in `tools/` package (source of published `dist/lib/schematics`).  
**Trigger:** `ng g page zed --project app --dry-run`

---

## What is Missing

The page schematic template `tools/src/page/files/__name@dasherize__.page.ts.template` (ported unchanged from upstream `for-angular` library) imports `HeaderComponent` from `src/app/components/header/header.component`. 

**Status:** The file `src/app/components/header/header.component.ts` does not exist in this repository (verified: path absent).

**Impact:** Generated pages do not compile until the import is removed or replaced. Currently no test covers that the generated `.page.ts` file imports only files that exist in the fixture workspace.

**Blocked by this:** `ng g page` output is not usable without hand-editing.

---

## Suggested Starting Point

1. **Decide the page header pattern for this repo:**
   - Use an existing component (e.g. `ContainerComponent` from `src/lib/components/container/container.component`, which does exist)
   - Inline an Ionic `<ion-header>` in the template file `__name@dasherize__.page.html.template`
   - Omit the header entirely

2. **Update templates:**
   - `tools/src/page/files/__name@dasherize__.page.ts.template` — fix the import
   - `tools/src/page/files/__name@dasherize__.page.html.template` — adjust the HTML to match

3. **Add test coverage:**
   - Update or create `tools/tests/page.spec.ts` to assert that the generated `.page.ts` file imports only modules/components that exist in the fixture workspace

4. **Verify:**
   - Run `npm run test:schematics` to confirm the test passes

---

## Closing Instruction

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**
