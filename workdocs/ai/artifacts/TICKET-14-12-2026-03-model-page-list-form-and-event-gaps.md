---
author: antigravity-cli/gemini
date: 2026-12-14
---

# TICKET: model-page, list, form, and event gaps

- **Context:** Found on 2026-12-08 while a consumer application migrated its page routes to `DcfPageComponent` and model-driven forms/lists. Consumer-side workarounds currently stand in place for every item below.
- **What is missing / broken:**
  1. `@hideOn` vs `NgxRenderingEngine.materializeDefinition` crash: `@decaf-ts/ui-decorators` (external package) sets boolean `props.hidden = true` and omits the `UIKeys.HIDDEN` array when `@hideOn` is denied, causing `hiddenOn.includes is not a function` in `NgxRenderingEngine.materializeDefinition` (`src/lib/engine/NgxRenderingEngine.ts`).
  2. `DcfRenderableComponentDirective.subscribeEvents` (`src/lib/directives/renderable-component/renderable-component.directive.ts`) spreads `...(event.event as KeyValue)` AFTER `name: event.name`: emitting a model containing a `.name` property (such as a `User` model) overwrites the event handler lookup name.
  3. `DcfListComponent` and `DcfPageDirective` list gaps:
     - `DcfListComponent` host selector omits `[class]` / `className` input (`host: { '[attr.id]': 'uid()' }` in `src/lib/components/list/list.component.ts`), preventing custom host styling without parent descendant selectors.
     - `deriveListMetadata` (`src/lib/directives/list/list.directive.ts`) overwrites explicit `item.tag` whenever `model` is set, and `DcfPageDirective` (`src/lib/directives/page/page.directive.ts`) defaults `list.globals.createButton = true`, `type = 'infinite'`, and `model = modelName()`.
     - `DcfPaginationComponent` (`src/lib/components/pagination/pagination.component.ts`) hides pagination on single-page results and formats the page label as a verbose "showing page X of Y" sentence rather than compact "Page X of Y" with disabled `<`/`>` arrows.
  4. `DcfButtonComponent` icon/label gap (`src/lib/components/button/button.component.ts`): metadata-driven buttons via `@uielement` do not translate `ariaLabel` or expose icon-only shortcut props.
  5. Optional empty date parsing crash in `ValidatorFactory.getFieldValue` / `dateFromString('')` (external `@decaf-ts/decorator-validation` package): clearing an optional date input (`type="date"`) invokes `parseValueByType('date', '')`, which throws uncaught `[InternalError][500]` or yields `new Date(0)` in `NgxFormService.getFormData` (`src/lib/services/NgxFormService/NgxFormService.ts`).
- **What is blocked:** Pure metadata-only consumer screens across future model pages (no hand-written icon buttons, custom pagers, event envelopes, descendant-selector CSS, or custom date guards).
- **Suggested fix / starting point:** Fix each item here (`DcfListComponent`, `DcfListDirective`, `DcfPageDirective`, `DcfPaginationComponent`, `DcfButtonComponent`, `DcfRenderableComponentDirective`, `NgxRenderingEngine`, `NgxFormService`); items 1 and 5 additionally need fixes in `@decaf-ts/ui-decorators` and `@decaf-ts/decorator-validation` respectively.

The agent that resolves this MUST move this file to workdocs/ai/artifacts/.history/ in the same change that completes it.

## Added 2026-12-08: conditional switch in model-driven forms

`DcfCrudFieldComponent` (`src/lib/components/crud-field/crud-field.component.ts`) does not forward `switcher` to checkbox fields, and `DcfCrudFormComponent` does not re-evaluate sibling field visibility when a switch changes. Consumer screens therefore cannot express a toggle that reveals/hides sibling fields through the model-driven form.
