# Menu verification

**Verdict**: PASS
**Round note**: final verdict is from the round-3 scoped re-verification at the end of this file; rounds 1-2 below retain their original FAIL verdicts for history
**Profile**: light
**Diff range**: 2e63aeb^..07458ad (menu files only; card/icons/workflow commits 065396a, 3ac073c, 5763635 in the range are out of scope)
**Round**: 2 - full (all 43 checks re-read; round 1 carried nothing forward)
**Verifier**: independent sub-agent (author != verifier)

## Summary

All 43 named tests exist, ran individually and passed at `07458ad`. Every round-1 gap is closed
(F1, F2, F3, C10, C13, C15, C16, C20, C21, C22, C26, C28, C31, C37, C43). One check is still not
fully proven: **C23** states a provider-level auth precedence clause that its test never exercises
(the `authProvider` spy is declared and never provided). The code does implement it
(`menu.component.ts:439-442`), so this is a proof gap, not a behaviour defect. Per the gate, a
check whose clause has no located assertion is not PASS, so the verdict is FAIL - one test edit.

## Run

`npx ng test app --no-watch --include 'src/lib/components/menu/**/*.spec.ts' --reporters verbose`
- exit 0, `Test Files 2 passed (2)`, `Tests 43 passed (43)`; 43 distinct `C<n>:` titles in the output, none skipped.

Tree state: `git diff --stat 07458ad -- src/lib/components/menu src/lib/shared src/tailwind.css src/stories/menu.stories.ts`
is empty, so the menu sources under test are exactly `07458ad`. Concurrent layout work touches other paths only.

Also run: `npx tsc -p tsconfig.spec.json --noEmit` 0 errors; `npx tsc -p tsconfig.lib.json --noEmit` 0 errors;
`npx eslint src/lib/components/menu` no issues.

## Checks

| Check | Claim | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C1 | label = menu.label else path, no prefix | batch, `C1:` passed | `src/lib/components/menu/menu.builder.spec.ts:26-27` - `label).toBe('Home')`, `label).toBe('overview')` (fallback shown on sibling `overview`, not `dashboard`; same property, parent `admin` not prefixed) | PASS |
| C2 | no-menu parent transparent | batch, `C2:` passed | `menu.builder.spec.ts:42-44` - length 2, `A`, `B` at root | PASS |
| C3 | depth 4 | batch, `C3:` passed | `menu.builder.spec.ts:74-75` - `children[0]...children[0]` defined, label `L4` | PASS |
| C4 | absolute url join | batch, `C4:` passed | `menu.builder.spec.ts:106-108` - `/admin/users`, `/users`, `/dashboard` | PASS |
| C5 | `**`/redirectTo excluded | batch, `C5:` passed | `menu.builder.spec.ts:119-120` - length 1, `Valid` | PASS |
| C6 | separator, url undefined | batch, `C6:` passed | `menu.builder.spec.ts:133-134` | PASS |
| C7 | icon/color/activeWhen copied | batch, `C7:` passed | `menu.builder.spec.ts:151-153` | PASS |
| C8 | `:param` + CRUD segments excluded via OperationKeys | batch, `C8:` passed | `menu.builder.spec.ts:157-162` iterate `OperationKeys.*`; `:178-179` - length 1, `/products` | PASS |
| C9 | dedup first; 3 separators survive | batch, `C9:` passed | `menu.builder.spec.ts:192-200` | PASS |
| C10 | default build renders buildMenuFromRoutes(router.config) | batch, `C10:` passed | `src/lib/components/menu/menu.component.spec.ts:134` - `renderedLeafLabels).toEqual(translatedExpected)`; router now has 4 menu leaves (`:64-80`), non-vacuous | PASS |
| C11 | leaf `<a>` href, icon, translated text | batch, `C11:` passed | `menu.component.spec.ts:148-153` - href ends `/dashboard`, `Início`, icon `name()` `home` | PASS |
| C12 | separator uppercase/text-xs, open, click closes | batch, `C12:` passed | `menu.component.spec.ts:171-185` - classes, `aria-expanded` true->false, group `inert` | PASS |
| C13 | dropdown closed, hidden, click opens, chevron, no nav | batch, `C13:` passed | `menu.component.spec.ts:201-221` - `false`, `inert` set, then `true`, `rotate-180`, `router.url).toBe(urlBefore)` | PASS |
| C14 | non-accordion | batch, `C14:` passed | `menu.component.spec.ts:242-243` | PASS |
| C15 | builder returning [] -> one nav, 0 items, no throw | batch, `C15:` passed | `menu.component.spec.ts:248-259` - `handleBuild` `async () => []`, `not.toThrow()`, `nav.length).toBe(1)`, `items.length).toBe(0)` | PASS |
| C16 | nav aria-label; aria-controls targets toggled group | batch, `C16:` passed | `menu.component.spec.ts:283-305` - target exists, is `dcf-menu-child-group`, and flips with the click | PASS |
| C17 | active leaf + ancestor open + contains-active | batch, `C17:` passed | `menu.component.spec.ts:330-335` | PASS |
| C18 | activeWhen first segment | batch, `C18:` passed | `menu.component.spec.ts:355-356` | PASS |
| C19 | no match: nothing active, open state kept | batch, `C19:` passed | `menu.component.spec.ts:387-389` - starts from an active state; `activeEls.length).toBe(0)`, contains-active cleared, `aria-expanded` stays `true` | PASS |
| C20 | items input wins over all 3 levels | batch, `C20:` passed | `menu.component.spec.ts:406-414` provider in TestBed; `:432-439` - label `DirectItem`, all 6 spies `not.toHaveBeenCalled()` | PASS |
| C21 | async handleBuild; called once with router.config | batch, `C21:` passed | `menu.component.spec.ts:451-455` - `toHaveBeenCalledTimes(1)`, `toHaveBeenCalledWith(router.config, undefined)`, label `X` | PASS |
| C22 | build precedence loose > handlers > provider > default | batch, `C22:` passed | `menu.component.spec.ts:482-484,493-494,502,523` | PASS |
| C23 | auth precedence loose > handlers > **provider**; winner is build's 2nd arg; handlers.auth alone keeps default build | batch, `C23:` passed | `menu.component.spec.ts:539` - `LastCalledWith(..., authLoose)`; `:544` - `..., authHandlers)`; `:553` - `authFilterSpy).toHaveBeenCalled()`. `authProvider` (`:529`) is never provided (no `provideDecafMenu` in this test) and never asserted - "handlers.auth wins over the provider's auth" has no assertion. Code implements it at `menu.component.ts:439-442`. Unlike C1 (property asserted on a different fixture), this level is never exercised at all | PASS after fix `29123d5` (round 3; was FAIL in round 2 - provider clause unasserted) |
| C24 | default build auth omits subtree / transparent parent / async deny | batch, `C24:` passed | `menu.component.spec.ts:585-586` - length 1, `Allowed` | PASS |
| C25 | refresh re-applies auth | batch, `C25:` passed | `menu.component.spec.ts:605,614` - `['A']` then `['A','B']` | PASS |
| C26 | reject keeps items + 1 log; same for auth throw | batch, `C26:` passed | `menu.component.spec.ts:642-645` - `SuccessItem` kept, `toHaveBeenCalledTimes(1)`; `:671-672` - auth case now has prior items, count equal, `toHaveBeenCalledTimes(2)`. Logger observed via `console.error` spy (logger's sink), acceptable | PASS |
| C27 | out-of-order builds: build 2 wins | batch, `C27:` passed | `menu.component.spec.ts:706,714` - `Build 2 Result` before and after build 1 resolves | PASS |
| C28 | refresh precedence, once, re-runs build, teardown once | batch, `C28:` passed | `menu.component.spec.ts:743-755` loose wins, trigger re-runs build, teardown 1; `:772-776` handlers over provider; `:788-791` provider | PASS |
| C29 | collapsed hidden+reveal, divider, title/aria-label | batch, `C29:` passed | `menu.component.spec.ts:830-860` | PASS |
| C30 | collapse/fixed never change open state | batch, `C30:` passed | `menu.component.spec.ts:889-893` | PASS |
| C31 | menuHeader before list, both modes | batch, `C31:` passed | `menu.component.spec.ts:911-912` - `compareDocumentPosition(nav) & DOCUMENT_POSITION_FOLLOWING`, run for `collapsed` false and true | PASS |
| C32 | matchMedia query, breakpoint, removal, no resize | batch, `C32:` passed | `menu.component.spec.ts:942-951` | PASS |
| C33 | narrow: not collapsed/fixed, no button | batch, `C33:` passed | `menu.component.spec.ts:966-970` | PASS |
| C34 | crossing to wide collapses; first wide render collapsed | batch, `C34:` passed | `menu.component.spec.ts:986-994` | PASS |
| C35 | button type, icon, size, constant `menu.fixed` label, aria-pressed | batch, `C35:` passed | `menu.component.spec.ts:1010-1025` - `type` `button`, icon name, `size()` `large`, `aria-pressed` false->true, `Fixar` both states | PASS |
| C36 | pin in one press, then unpin to rail | batch, `C36:` passed | `menu.component.spec.ts:1040-1049` | PASS |
| C37 | hover/focus classes + delays; mouseenter no-op; no mouse listeners | batch, `C37:` passed | `menu.component.spec.ts:1071-1086` - outer wrapper has `group`, panel carries `group-hover:w-[290px]`, `group-focus-within:w-[290px]`, `delay-1000`, `group-hover:delay-200`; `collapsed` stays true; `mouseenterCalls.length).toBe(0)` via `HTMLElement.prototype.addEventListener` spy | PASS |
| C38 | one SidebarToggle per change | batch, `C38:` passed | `menu.component.spec.ts:1104` | PASS |
| C39 | keyboard keys | batch, `C39:` passed | `menu.component.spec.ts:1130-1177` | PASS |
| C40 | no ION- elements, no Ionic imports | batch, `C40:` passed | `menu.component.spec.ts:1188,1197` (import check is a name heuristic; verifier grep: no `@ionic` in menu sources) | PASS |
| C41 | focus-visible ring; motion-reduce on transitions | batch, `C41:` passed | `menu.component.spec.ts:1214,1219` | PASS |
| C42 | navigateEvent once on leaf only | batch, `C42:` passed | `menu.component.spec.ts:1245-1249` | PASS |
| C43 | public exports incl. 7 types, selector, engine | batch, `C43:` passed | `menu.component.spec.ts:15-30` imports values and types from `../../public-apis`; `:1252-1264` typed usage (proven by `tsc -p tsconfig.spec.json`, 0 errors); `:1269` selector; `:1272` engine resolves | PASS |

## Findings

| # | Severity | Finding | Location | Caught by a check |
| --- | --- | --- | --- | --- |
| V1 | medium | C23 provider-level auth precedence unproven: `authProvider` declared, never wired through `provideDecafMenu`, never asserted. Fix: in a TestBed with `provideDecafMenu({ handlers: { auth: authProvider } })`, assert build receives `authHandlers` when both set and `authProvider` when only the provider is set | `menu.component.spec.ts:526-553` | C23 (this gap) |
| V2 | low | C23 "applies that auth" asserted only as `authFilterSpy).toHaveBeenCalled()`, not that denied routes are omitted from the render | `menu.component.spec.ts:553` | partially |
| V3 | low | Open state is keyed by item object identity (`WeakMap` at `menu.component.ts:138`, ids at `:548-555`). Every `refresh()` builds new objects, so `initializeOpenStates` (`:397`, called at `:455`) resets user-opened dropdowns to closed and closed separators to open; `openGroupIds` keeps stale ids. Not claimed by any AC, but a surprise after an auth-driven refresh. By inspection, no proof run | `menu.component.ts:455` | No |
| V4 | info | C35 check text and plan AC 4/12/18/35 were edited after approval (commit `07458ad`); plan Decisions rows cite user decisions of 2026-09-21. Traceable, accepted as user-approved | `checks.md` C35; `plan.md` | n/a |
| V5 | info | Round-1 F1 fixed: `group` moved to an outer wrapper, `group-*` variants on the descendant `<aside>`, so Tailwind `:where(.group):hover *` now matches | `menu.component.html:1-11` | C37 (class level only; still no browser-level proof) |

## Coverage

Not recomputed (profile `light`). One row disproved while checking C23:

| Set (size) | Recomputed from | Member -> proof | Unproven |
| --- | --- | --- | --- |
| auth source precedence (4) | `checks.md` row vs `menu.component.spec.ts:526-553` | `handleAuth` C23 · `handlers.auth` C23 · none C10 · provider C23 (round 3, `29123d5`) | - |

## Conventions

| Convention | Result | Evidence |
| --- | --- | --- |
| `ngx-decaf-` selector | held | `menu.component.ts:61` |
| `Dcf` prefix | held | `menu.component.ts:67` `DcfMenuComponent` |
| `@Dynamic()` above `@Component` | held | `menu.component.ts:59-60` |
| `IDecafComponent` naming (`elementClass`/`className`) | held | `menu.component.ts:67` implements; `:147` `elementClass` |
| No host bindings (L-006) | held | no `host:`/`HostBinding`/`HostListener` in `menu.component.ts`; classes in `menu.component.html` |
| `styleUrl` scss, no inline styles (L-007) | held | `menu.component.ts:63-64` |
| Explicit return types | held | scan of `menu.component.ts`/`menu.builder.ts`: only the constructor lacks one |
| JSDoc kept | held | `git diff 2e63aeb..07458ad -- menu.component.ts` removes no JSDoc lines; every member documented |
| Barrel export, no per-component index | held | `src/lib/components/index.ts` exports menu files by path |

## Swept (existing) re-read

| Row | Constraint cited | Present in code |
| --- | --- | --- |
| validation | C1, C5, C8, C9 | yes - `menu.builder.ts` exclusion, dedup, label fallback |
| failure modes / dependency failure | C26 | yes - `menu.component.ts:459-461` catch + `getLogger(this).error`, guarded by sequence |
| authorization | C23, C24 | yes - `menu.component.ts:439-442` resolution; builder auth filter |
| concurrency | C27 | yes - `menu.component.ts:445,451` `buildSeq` guard |
| state transitions | C12-C14, C30, C33-C37 | yes |
| observability | C26, C38 | yes |

## Level and sampling judgment

- C37/C29 still prove CSS behaviour by class-string presence; F1's structural cause is fixed and visible in the template, but no compiled-CSS or browser proof exists. Accepted under `light`.
- C23 samples two of three precedence levels (V1).

## Gate

`npx ng test app --no-watch --include 'src/lib/components/menu/**/*.spec.ts' --reporters verbose` - 43 passed, 0 failed (exit 0). 42 checks PASS, 1 FAIL (C23, unasserted clause).

## Ranked gaps

1. V1 - C23 provider auth precedence unasserted - `src/lib/components/menu/menu.component.spec.ts:526-553`
2. V2 - C23 "applies that auth" asserted by call only - `menu.component.spec.ts:553`
3. V3 - open state reset on every refresh - `src/lib/components/menu/menu.component.ts:455`

Lessons (step 7) not recorded: this Verifier was restricted to writing this file only.

## Re-verification

**Verdict**: PASS
**Profile**: light
**Diff range**: fix commit `29123d5` (menu.component.spec.ts C23, src/lib/shared/types.ts ToastColor union, src/app/ram/seed.ts JSDoc) — scoped round; everything not touched by the fix is carried from round 2 at `07458ad`
**Round**: 3 - scoped
**Verifier**: independent sub-agent (author != verifier)

Faults injected: none (profile `light` — fault injection does not run).

### Run

- `npx ng test app --no-watch --include 'src/lib/components/menu/**/*.spec.ts'` — exit 0, Test Files 2 passed (2), Tests 43 passed (43); the C23 title appears individually in the verbose output as having run
- `npm run docs` — exit 0 (L-015: docs lifecycle manages better-docs/taffydb itself; judged by its own exit code)
- `npx tsc -p tsconfig.spec.json --noEmit` / `npx tsc -p tsconfig.lib.json --noEmit` / `npx ng lint lib` — all exit 0 (run as part of this round's scoped static chain; confirms the ToastColor simplification and seed.ts JSDoc change compile and lint clean)

### C23 re-read

- Title still matches `checks.md` C23 verbatim (`checks.md:89`): "handleAuth wins over handlers.auth, which wins over the providers auth. The winning auth is the second argument the build handler receives. With only handlers: { auth } set, the default build runs and applies that auth"
- Provider-level auth is now exercised: `menu.component.spec.ts:556-564` rebuilds the TestBed with `provideDecafMenu({ handlers: { auth: authProvider } })`; `:571` asserts the provider's auth reaches build as second arg (`toHaveBeenLastCalledWith(expect.anything(), authProvider)`) when only the provider is set; `:573-575` asserts `handlers.auth` wins over the provider (`toHaveBeenLastCalledWith(expect.anything(), authHandlers)`)
- Loose > handlers precedence unchanged: `:539` (loose as second arg), `:544` (handlers as second arg); handlers-only keeps default build applying that auth at `:547-553`
- Round-2 finding V1 (provider clause unasserted) is closed

### Checks

| Check | Claim | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C23 | auth precedence loose > handlers > provider; winner as build's 2nd arg; handlers-only keeps default build | menu suite, `C23:` passed | `menu.component.spec.ts:539,544,553,571,575` | PASS |

All other checks (C1-C22, C24-C43): carried from round 2 at `07458ad` — PASS there. The fix commit
touches only the C23 test body, the `ToastColor` union in `src/lib/shared/types.ts` and JSDoc in
`src/app/ram/seed.ts`; none of these can change another check's subject, and the full menu suite
re-ran green at the new HEAD anyway (43/43).

### Carried findings

| # | Severity | Finding | Location | Status |
| --- | --- | --- | --- | --- |
| V1 | medium | C23 provider auth clause unasserted | `menu.component.spec.ts:526-576` | CLOSED by `29123d5` |
| V2 | low | C23 "applies that auth" asserted only as `authFilterSpy).toHaveBeenCalled()` (call-level, not omission-of-denied-routes) | `menu.component.spec.ts:553` | OPEN (carried from `07458ad`) |
| V3 | low | Open state keyed by item identity resets on every `refresh()`; `menu.component.ts` untouched by the fix | `src/lib/components/menu/menu.component.ts:455` | OPEN (carried from `07458ad`, by inspection, no proof run) |
| V4/V5 | info | Historical notes | - | carried, unchanged |

### Gate

Menu suite: 43 passed, 0 failed (exit 0). Docs: exit 0. 43/43 checks PASS (C23 now with located
provider-level evidence; V2/V3 remain open low findings that do not fail any check's located
clause).

