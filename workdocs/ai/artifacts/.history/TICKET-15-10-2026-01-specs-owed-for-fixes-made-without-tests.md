---
author: claude/claude-sonnet-5-5
session: unknown
date: 2026-10-15
resolved_by: "claude/sonnet-5.5"
resolved_session: "20b6a733-e219-4bdd-9e2e-2296f9eaf3e5"
resolved_at: "2026-12-05"
resolution: "fixed"
resolution_note: "Owner decisions: tab behavior is correct (select, emit tabChange, then handler), docs corrected and specced. Added live-source and allowed-route specs. Fixed button projected content in the anchor branch with a spec. Discarded: ew-frontend AppRoutes entry (consumer has no decorated route table) and output-to-handlers dispatch entries (feature not present)."
---

# Specs owed for fixes made without tests (ew-frontend AppRoutes wiring)

## Context

While wiring the decorated `AppRoutes` into the consumer app ew-frontend, runtime errors were found and fixed. The owner asked for NO specs during the fixes. Every fix made this way must get its spec later. This ticket is the running spec debt: one checklist, appended to as new fixes land.

## How to use this ticket

- Any fix made without a spec is appended to "Specs owed" as a new unchecked entry (file, behavior to prove, status).
- Check an entry only when its spec exists and passes under `ng test app --include=...`.
- This ticket is resolved only when every entry is checked. Then move it to `workdocs/ai/artifacts/.history/`.

## Specs owed

- [x] **1. `DcfBaseDirective.beforeInitialize` propsMapperFn writes** ([base.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/base.directive.ts)).
  - Behavior to prove: a `propsMapperFn` entry whose key targets a writable signal (`ModelSignal`, e.g. `value = ngModel()`) is updated via `.set()`, and the signal reference stays the same.
  - Behavior to prove: input-only signals (no `set`) are still skipped.
  - Behavior to prove: non-signal props are still assigned.
  - Status: fix landed 2026-10-15 (`WritableSignal.set` for signals with `set`, built into dist/lib); spec landed 2026-10-15 in [base.directive.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/base/base.directive.spec.ts) (passes). Symptom it fixed: ew-frontend `/products/read/<id>` threw `this.value.set is not a function` after the toolkit `createdBy`/`updatedBy` mapper started returning a string.

- [ ] **2. ew-frontend `AppRoutes` decorated route table contract** ([AppRoutes.ts](file:///home/demerson/development/pdm/pharmaledger/_ptp/workspace/ew-frontend/src/app/AppRoutes.ts)).
  - Behavior to prove: no duplicate `''` path at one route level (the engine rejects it).
  - Behavior to prove: guard keys (`roles`, `namespaces`, `blockOperations`) are inherited by child routes.
  - Behavior to prove: the `**` wildcard redirects to login.
  - Open decision: this lives in the consumer repository. Decide whether the spec goes there or as a contract spec in this library.
  - Status: not started.

- [x] **3. Fieldset theme `formArea` slot** ([theme.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/theme.ts)).
  - Behavior to prove: the `formArea` slot no longer carries `animate-slide-top` and is now `pt-2` (owner changed it from `pt-4` on 2026-10-20). Assert the slot string without the animation through the fieldset theme-contract spec.
  - Status: spec landed 2026-10-15 in [fieldset.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/fieldset/fieldset.component.spec.ts) (passes).

- [x] **5. `DcfFileUploadComponent.handleClickToSelect` opens the file dialog** ([file-upload.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/file-upload/file-upload.component.ts)).
  - Behavior to prove: clicking the select button, the drop area and the "add more" link calls `click()` on the hidden `input[type="file"]` whatever its generated id (`<name>-<uid>-file-input`).
  - Root cause: the handler queried the stale id `#dcf-file-input` after the a11y commit changed the template id; the query returned null and the click became a no-op (product image field in ew-frontend).
  - Status: fix landed 2026-10-15 (query by `input[type="file"]`); spec landed 2026-10-15 in [file-upload.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/file-upload/file-upload.component.spec.ts) (C4b, C4c; passes).

## Notes

- Tab already has a focus-then-click test in [tab.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/tab/tab.component.spec.ts); it does not cover the new handler or keyboard activation arguments.

## Specs owed — independent shell menu and header visibility (2026-10-15)

- [x] **Shell header visibility independence** ([shell.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/structure/shell/shell.component.spec.ts)).
  - Update `C4: NgxMenuService.visible() false removes the imenu and the header, and the content takes the full width` so the header remains rendered when the menu is hidden; keep the `shellFull` width assertions.
  - Add coverage for menu visible + header hidden; the existing test `hides the header when headerVisible() is false while keeping the visible menu` already covers this case.
  - Status: shell template now gates the header only on `headerVisible()`; spec landed 2026-10-15 (C4 updated, header-hidden test kept; passes).

## Specs owed — button label input (2026-10-15)

- [ ] **Button label input** ([button.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/button/button.component.spec.ts)).
  - Behavior to prove: label renders and projected content does not render when label is set; projected content renders when label is undefined, in both button and anchor branches.
  - Behavior to prove: `aria-label` falls back to the translated label, explicit `aria-label` wins, and neither set leaves no `aria-label` attribute.
  - Behavior to prove: default `flex` is `none`; `none` adds no flex utility classes.
  - Behavior to prove: each flex value maps through `buttonTheme.flex`: `start` to `dcf-flex dcf-flex-left`, `center` to `dcf-flex dcf-flex-center`, and `end` to `dcf-flex dcf-flex-right`.
  - Status: spec landed 2026-10-15 in [button.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/button/button.component.spec.ts) for: translated label (both branches), projected content when label is undefined (button branch), `aria-label` fallback order, `flex` default and theme mapping (passes).
  - Open (entry stays unchecked): projected content in the anchor branch cannot be proven. Both branches declare an unnamed `<ng-content>`; Angular projects into only the last one, so projected content never reaches the `<a>` when `href` is set and `label` is undefined. Library bug, not fixed here; spec for that case not written until the template is fixed.

## Specs owed — tab click handler (2026-10-15)

- [ ] **Tab click handler and keyboard activation** ([tab.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/tab/tab.component.ts), [tab.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/tab/tab.component.spec.ts)).
  - Behavior to prove: with `handler` set, clicking a tab calls it with that tab's index and item and does not select or emit `tabChange`.
  - Behavior to prove: without `handler`, enabled non-active click selects and emits once; disabled and already-selected clicks do neither.
  - Behavior to prove: Enter/Space keyboard activation passes the focused tab item and preserves default selection behavior.
  - Status: spec landed 2026-10-15 in [tab.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/tab/tab.component.spec.ts) (`click handler` block, passes) for: handler called with index and item (click, Enter, Space), no-handler select and single `tabChange`, disabled and already-selected clicks do nothing.
  - Open (entry stays unchecked): `handleClick(index)` (tab.component.ts) selects, emits `tabChange` and THEN calls the handler, so "with `handler` set, no selection and no `tabChange`" is not satisfied by the code; no spec written for it. Keyboard activation does reach the handler with the right item (the item is looked up from `items()` by index inside `handleClick`).
- [x] **App switcher compatibility with tab click API** ([switcher.component.ts](file:///home/demerson/development/saaskit/angular/src/app/components/switcher/switcher.component.ts)).
  - Behavior to prove: switcher route navigation and value selection still run after the base tab click method is renamed and receives the clicked item.
  - Status: fixed and spec landed 2026-10-15. [switcher.component.ts](file:///home/demerson/development/saaskit/angular/src/app/components/switcher/switcher.component.ts) now overrides `handleClick(index)` (calls `super.handleClick`) and [switcher.component.html](file:///home/demerson/development/saaskit/angular/src/app/components/switcher/switcher.component.html) binds `(click)="handleClick(index)"`; proven in [switcher.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/app/components/switcher/switcher.component.spec.ts) (passes).

## Specs owed — table live source and row action callback (2026-10-16)

- [ ] **Table live source and row action callback** ([table.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/table/table.component.ts), [list.directive.ts](file:///home/demerson/development/saaskit/angular/src/lib/directives/list/list.directive.ts)).
  - Behavior to prove: `source.getSnapshot()` seeds `data`; subscription notifications replace `data` and refresh rendered rows; source unsubscriber runs on destroy.
  - Behavior to prove: `source` takes precedence over `customSource`.
  - Dropped by owner 2026-10-16: `rowAction` output removed; row context stays on the click event and allowed actions navigate when a route is configured.
  - Behavior to prove: a configured route still navigates for an allowed row operation.
  - Status: implementation landed 2026-10-16; specs owed per owner rule.
  - Dropped by owner 2026-10-16: no `rowAction` output or observed branch; row behavior is event context plus allowed route navigation.
  - Behavior to prove: an output dispatches to the component's same-named resolved handlers-registry entry, passing the payload as the event and the component as the instance.
  - Behavior to prove: an output without a same-named handlers-registry entry keeps forwarding through the session sink.
  - Behavior to prove: click handling remains unchanged and does not dispatch twice through output handlers.
  - Dropped by owner 2026-10-16: `handleClick(event, uid, action)` attaches row context to the event and navigates for allowed actions when a route is configured.
  - Behavior to prove: generic output dispatch skips output names that resolve to component methods.
  - Behavior to prove: the engine click wrapper forwards trailing component-method arguments after its standard five handler arguments.

