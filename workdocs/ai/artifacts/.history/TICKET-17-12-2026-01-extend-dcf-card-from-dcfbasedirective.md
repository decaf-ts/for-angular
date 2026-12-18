---
author: claude-code/neutron
session: 5bdae952-c9a7-4c99-822c-fb942aa211b2
date: 2026-12-17
---

# `DcfCardComponent` is a plain component, so the engine cannot hook it, find it, or translate its title

## Context

Found while rebuilding the `account` page of the `ew-frontend` consumer as a pure page model
(`workdocs/ai/specs`, `AccountPage`): the page is one `ngx-decaf-card` field whose content is
written by a render hook. Every engine facility a model-declared component normally has fails on
the card, and each failure was measured live against `angular-lib` (the vendored build of this
library, 1.7.2).

## Evidence

**1. The card is not a `DcfBaseDirective`.** `angular-lib/fesm2022/decaf-ts-for-angular.mjs:17334`
declares `let DcfCardComponent = class DcfCardComponent {` (no `extends`), while
`DcfBaseDirective` is at `:15740`. The engine's registry wiring (`bindRegistries`, `:13212-13245`)
resolves `handlers`/`events` and writes them back into the instance registry
(`writeRegistry`, `:2809-2816`), then `runRenderHooks` (`:2825-2832`) reads `component['handlers']`
and `component['events']`. The card has neither, so the resolved hook is dropped.

Measured in the consumer: a `@uionrender(() => ProbeClass)` declared on the `ngx-decaf-card`
field never ran (the probe never logged), while the same hook style declared on the enclosing
`ngx-decaf-section` (`DcfSectionComponent extends DcfCrudFormComponent extends DcfFormDirective
extends DcfBaseDirective`) fired.

**2. The card is untracked by the render session.** `DcfBaseDirective.findElement`
(`:16207-16221`) and `findComponent` (`:16236-16250`) match `session.componentRefs` entries by
`instance.name()` — "instances without a `name` signal never match"
(`angular-lib/types/decaf-ts-for-angular.d.ts`, `findComponent`). Logging
`this.session().componentRefs` from the section render hook shows exactly one ref: the
`DcfSectionComponent` (`name()` = `''`); the card is not in the list, so `findElement('account')`
returns `undefined`.

**3. `title` cannot be translated.** `DcfCardComponent` has no `translatable` input (its input
list is `title, description, divider, className, size, image, imageAlt, imagePosition, button,
color, borders, disabled, download, href, rel, routerAnimation, routerDirection, target, type,
enableDarkMode, boxShadow`, `:17627`), and its template renders `title()` verbatim
(`ɵɵtextInterpolate(ctx_r1.title())`). `translatable` exists on `DcfBaseDirective` (`:15793`) and
on `DcfCardTitleComponent` / `DcfCardDescriptionComponent` (`:17211`, `:17273`). Passing
`translatable: true` in the card props is dropped as an unmapped prop; measured live, the rendered
`<h3>` shows the raw key `account.title`.

**4. Consequence in the consumer.** The account page had to put the render hook on the root
section, wait one tick for the children to materialize, and reach the card through the section
host (`viewComponent().nativeElement.querySelector('ngx-decaf-card')`), then write the `<pre>`
and patch the heading text by hand.

## What should happen

Make `DcfCardComponent` extend `DcfBaseDirective` (like `DcfCardTitleComponent` and
`DcfCardDescriptionComponent` already do), so the card the engine materializes is a first-class
node:

- `@uionrender` on a card field runs with the card as `this` and as the first argument;
- `findElement` / `findComponent` resolve the card through `componentRefs`;
- the card has `session`, `name`, `handlers`, `events` and the `translatable` input, so `title`
  can follow the same translation contract as the page title (`title` + `translatable`, default
  `true` per `DcfBaseDirective:15793`).

Watch the rendering contract when adopting the base: `DcfBaseDirective` declares `title` as
`input('')` with a transform; the card's own `title` input and its template must stay compatible,
and the card currently relies on ng-content projection (`ngContentSelectors: ["*"]`), which the
base directive does not interfere with. Check the card's `ɵcmp` heritage (`ɵɵInheritDefinitionFeature`)
and that existing consumers of `ngx-decaf-card` keep compiling and rendering unchanged.

## Scope

Library change in `src/lib/components/card/**` plus the base-directive inputs it inherits; no
consumer-side code depends on it being implemented in any particular way. While authoring this
ticket no library code was changed; the consumer page uses the section-hook workaround described
above.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same
change that completes it; in a team-mode session the orchestrator's closing commit does it, after
the reviewer approves.

## Resolution

`DcfCardComponent` now extends `DcfBaseDirective`. The card is tracked by the render session,
receives `session`/`name`/`handlers`/`events`, runs `@uionrender` with the card as `this` and first
argument, resolves through `findElement`/`findComponent`, and inherits `title` + `translatable`
(default `true`) with the title rendered through `TranslatePipe`. Existing card inputs, branches,
projection and click/navigation behavior are preserved.

Verification (2026-12-17):

- `npm run test:fast -- --include='**/card.component.spec.ts' --include='**/card-base-directive.contract.spec.ts' --include='**/section.component.spec.ts' --include='**/empty-state.component.spec.ts' --include='**/page.component.spec.ts' --include='**/crud-form.component.spec.ts' --include='**/base.directive.spec.ts'` — 7 files passed, 183 tests passed.
- `rtk proxy npm run lint` — All files pass linting.
- `npm run storybook:build -- --output-dir=<temp>` — Storybook build completed successfully.

