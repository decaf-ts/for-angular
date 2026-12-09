# TICKET-23-09-2026-03 — Replace ion-searchbar in DcfListComponent

**Date Found:** 2026-09-23  
**Found During:** Audit of MIGRATION NOTES blocks (workdocs/ai/project/decisions.md, entry D-013)

## What was being done

Reviewing and documenting deliberate divergences from upstream in the migration protocol. Task: systematically audit all MIGRATION NOTES blocks to surface unresolved gaps.

## What is missing

`src/lib/components/list/list.component.html` (line ~23) still renders stock Ionic `<ion-searchbar>` for the list's search field. The component:

- Imports `IonSearchbar` (import ~line 38, imports array ~line 112)
- Documents this gap in MIGRATION NOTES #1 (~line 57)
- Exposes search-related inputs: `showSearchbar`, `searchbarPlaceholder`, `searchbarHeight` (lines 167-197)
- Flows search values to DcfListDirective's search handler (`src/lib/directives/list.directive.ts`, `getFromRequest`/`handleSearch`)

**What currently stands in its place:** Stock Ionic `<ion-searchbar>`, which is not on the library's Tailwind visual contract.

**Blocked by its absence:**
- List search styling diverges from the design system
- MIGRATION NOTES #1 remains unresolved
- Library API surface includes an Ionic element instead of the ported `ngx-decaf-searchbar`

The library's own searchbar component exists, is already ported, and owns the Tailwind visual contract: `ngx-decaf-searchbar` (DcfSearchbarComponent in `src/lib/components/searchbar/searchbar.component.ts`). It is verified present on disk but not used by the list.

## Suggested fix

1. Replace `<ion-searchbar>` with `<ngx-decaf-searchbar>` in the list template
2. Wire its search output to the same list search handler the ion-searchbar used
3. Preserve `showSearchbar`, `searchbarPlaceholder`, and `searchbarHeight` behavior
4. Remove `IonSearchbar` from the component imports
5. Update or delete MIGRATION NOTES #1 for the search field
6. Update `decisions.md` entry D-013 to mark the gap closed
7. Update `list.component.spec.ts` and `src/stories/list.stories.ts` in the same change
8. **Read upstream first:** Consult `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/list/list.component.html` (read-only reference) before editing; preserve every upstream behavior — never drop a rule

**Note:** `list.component.*` has uncommitted user work. Coordinate before editing. This ticket resolves the final item in the migration queue.

---

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
