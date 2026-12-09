# Modal review fixes — fix report (2026-09-22)

Independent code-review fixes for the modal feature (review of commit `da5f35c`), applied on top of
`fa7e02a` in worktree `.claude/worktrees/modal-review-fixes` (branch `refs#1_newEngine` lineage).
No git writes performed, per task contract: changes are left uncommitted in the worktree.

## Per-finding result

| # | Finding | Result | Where |
| --- | --- | --- | --- |
| 1 | HIGH XSS — `parseInlineContent` bypassed sanitization for every string/HTMLElement | FIXED | `src/lib/components/modal/modal.component.ts:342-350` — HTMLElement is converted to a plain string; raw strings and `SafeHtml` pass through untouched, so the `[innerHTML]` binding sanitizes strings and only caller-trusted `SafeHtml` skips it. `bypassSecurityTrustHtml` removed from the component. Tests: `modal.component.spec.ts` C4 rewritten (raw string stays raw, renders sanitized) + new C4a (`<img src=x onerror=...>` renders with no `onerror`) + new C4b (`SafeHtml` kept verbatim incl. `onclick`) |
| 2 | MEDIUM leak — host components never destroyed; popstate effect registered per `create()` | FIXED | `src/lib/engine/NgxRenderingEngine.ts:813,824-847` — `createHostComponent` records its `ComponentRef` in a private static `WeakMap`; new `NgxRenderingEngine.destroyHostComponent(instance)` detaches the view from `ApplicationRef`, removes the host element and destroys the ref. `src/lib/components/modal/modal.component.ts:435-444` — new `handleDidDismiss()` (template `(didDismiss)`, `modal.component.html:6`) calls it; instances not created through the host path are ignored. Popstate effect: `modal.component.ts:356-368` — guarded by a `popStateEffect?: EffectRef` field, registered at most once per instance. Test: `NgxRenderingEngine.spec.ts` `review-leak` (host element removed from `ion-app`, `appRef.viewCount` decremented); `modal.component.spec.ts` C11 extended (two `create()` calls, one popstate, `cancel` called exactly once) |
| 3 | MEDIUM `isOpen` never resets after dismissal, `[(isOpen)]` cannot reopen | FIXED | `modal.component.ts:422` — `handleWillDismiss` sets `isOpen.set(false)`. Test: C7 extended (present → true, dismiss → false, present again → true) |
| 4 | MEDIUM AC28 — `getNgxInlineModal` presented | FIXED | `modal.component.ts:599-620` — `getNgxInlineModal` now creates through the engine, runs `prepare()` + `syncView()` (new public view-sync method, `modal.component.ts:393-401`) and resolves the not-presented `IonModal`; keeps the `globals.operation = CREATE` default via direct inputs. `presentNgxInlineModal` (`modal.component.ts:578-586`) awaits `modal.present()`. AC28 wording verified in `plan.md` line 159 — spec is correct; code was wrong. Test: C28 rewritten with no component-`present` mock (present helper triggers IonModal present; get helper leaves `isOpen` false and never calls present) |
| 5 | MEDIUM AC3 — header always rendered | FIXED | `modal.component.html:22-63` — `ion-header` wrapped in `@if (showHeader())`; `dcf-modal-no-header` class binding kept. Test: C3 rewritten (title + close button set first, asserts `ion-header` present; `showHeader=false` removes `ion-header` entirely; toggling back restores it) |
| 6 | LOW AC22 — default role `confirm` produced raw i18n key; unset role rendered `primary` for DELETE | FIXED | `modal-confirm.component.ts:39-46` module const `CRUD_OPERATION_ROLES`; `:142-148` new `resolvedRole = signal<CrudOperations>(DELETE)`; `:167-171` ngOnInit resolves the message role to `DELETE` whenever `role` is unset or not a CRUD operation; `modal-confirm.component.html:69` button color reads `resolvedRole()`. i18n catalogs untouched. Tests: C18 extended (role `'confirm'` resolves the delete message, never the raw key), C22 rewritten (unset and non-CRUD roles → `danger`; CREATE → `primary`) |
| 7 | LOW `presentNgxInlineModal` fire-and-forget present | FIXED | Subsumed by finding 4: `modal.component.ts:583-584` — `const modal = await getNgxInlineModal(...); await modal.present();` |
| 8 | LOW `inlineContent ?? '<div></div>'` missed `''` | FIXED | `modal.component.ts:605` — `inlineContent || '<div></div>'`. Test: C28 second half passes `undefined` and asserts `<div></div>` (empty-string fallback uses the same `||` path) |
| 9 | INFO `getNgxSelectOptionsModal` passed modal props as `ModalOptions`, presented twice | FIXED (trivial + safe) | `modal.component.ts:667` — `await component.create()` (defaults `{}`, options no longer polluted with `tag`/`title`/`globals`/`className`); extra `await modal.present()` removed (create already presents via `isOpen`). Searchbar-focus best-effort block kept |

All nine findings verified against the base code before editing; none was skipped as wrong.

## DECISION FLAGGED FOR REVIEW

- `DECISION FLAGGED FOR REVIEW: sanitize-by-default in `parseInlineContent` vs plan.md AC4's
  literal "sanitize ... through DomSanitizer.bypassSecurityTrustHtml" — the spec text mandates the
  insecure behavior the review finding removes. Applied the finding (strings sanitized by Angular,
  only explicit `SafeHtml` trusted) and left plan.md untouched (task allows plan.md edits only for
  AC28). AC4's wording should be updated by the spec owner.`
- `DECISION FLAGGED FOR REVIEW: new public `syncView()` method on `DcfModalComponent` vs reading
  the protected `changeDetectorRef` from the helper — helpers are module functions and cannot touch
  protected base members; a one-method public sync (detectChanges without presenting) is the
  smallest contract that lets `getNgxInlineModal` resolve the `IonModal` viewChild without
  presenting. Alternative rejected: timing-dependent reliance on a future `ApplicationRef` tick.`
- `DECISION FLAGGED FOR REVIEW: engine `WeakMap` + static `destroyHostComponent` vs
  `createHostComponent` returning a teardown — the helper signatures are one-way doors consumed by
  later specs (fieldset/file-upload call the modal helpers); changing the return type would break
  every caller. The WeakMap keeps signatures stable and instances without a host ref are ignored.`
- `DECISION FLAGGED FOR REVIEW: pre-existing JSDoc fix in `modal.component.ts` (@param
  `{CustomEvent & IBaseCustomEvent}` → `{CustomEvent}` + prose, line 401) — jsdoc/better-docs
  cannot parse `&` type expressions and `npm run docs` errored on it; the fix is docs-only, within
  an in-scope file, and preserves the description.

## Files changed

| File | Change |
| --- | --- |
| `src/lib/components/modal/modal.component.ts` | sanitize-by-default `parseInlineContent`; popstate effect guard (`popStateEffect` field, `EffectRef` import); `isOpen.set(false)` in `handleWillDismiss`; new `handleDidDismiss`, `syncView`; `presentNgxInlineModal`/`getNgxInlineModal` rewrite (prepare-only + awaited present, `||` fallback, operation default kept); `getNgxSelectOptionsModal` `create()` without extra present; handleEvent `@param` JSDoc type fixed |
| `src/lib/components/modal/modal.component.html` | `(didDismiss)="handleDidDismiss()"`; `ion-header` wrapped in `@if (showHeader())` |
| `src/lib/components/modal/modal-confirm.component.ts` | `signal` import; `CRUD_OPERATION_ROLES` const; `resolvedRole` signal; ngOnInit role resolution + message key + JSDoc |
| `src/lib/components/modal/modal-confirm.component.html` | confirm button color reads `resolvedRole()` |
| `src/lib/engine/NgxRenderingEngine.ts` | `hostRefs` WeakMap recorded in `createHostComponent`; new `destroyHostComponent` (finding 2 only, minimal) |
| `src/lib/components/modal/modal.component.spec.ts` | C3 rewritten; C4 rewritten; new C4a/C4b (XSS); C7 reopen; C11 popstate-once |
| `src/lib/components/modal/modal-confirm.component.spec.ts` | C18 non-CRUD role case; C22 rewritten with `resolvedRole` semantics (ngOnInit re-run per role change) |
| `src/lib/components/modal/modal-helpers.spec.ts` | C28 rewritten without the component-`present` mock |
| `src/lib/engine/NgxRenderingEngine.spec.ts` | `TranslateService` provider added to the `getModal` describe (my teardown test destroys the component, whose base reads TranslateService); new `review-leak` test |
| `workdocs/ai/specs/features/phase-3/modal/REPORT.md` | appended `## Review fixes (2026-09-22)` summary |

Helper signatures (`presentModalConfirm`, `presentNgxInlineModal`, `presentNgxLightBoxModal`,
`getNgxInlineModal`, ...) are unchanged — fieldset/file-upload callers stay source-compatible.

## Validation results

| Command | Result | Detail |
| --- | --- | --- |
| `npx tsc -p tsconfig.spec.json --noEmit` | PASS | No errors found |
| `npx tsc -p tsconfig.lib.json --noEmit` | PASS | No errors found |
| `npx ng lint lib` | PASS | All files pass linting |
| `npx ng test app --no-watch` | 3 PRE-EXISTING FAILURES (base `fa7e02a`), 719 passed | Failures: `src/app/app.component.spec.ts > AppComponent > renders the login layout when not logged in` (`.login-placeholder` null); `src/lib/utils/DecafFakerRepository.spec.ts > DecafFakerRepository > applies custom generator function from propFnMapper` (`Class extends value undefined`); `src/lib/components/primitives/card/card.component.spec.ts > DcfCardComponent > should switch to a row layout for left and right images` (class list mismatch). None of the three imports the modal or engine files I touched — all fail on the pristine base commit; they are not in this task's folders. All modal/engine specs pass, including the new and rewritten ones |
| `npm run docs` | FAIL — pre-existing, not from this change | 60 jsdoc/better-docs type-expression errors, all in committed files owned by the concurrent agents: `filter/filter.component.ts` (30), `file-upload/file-upload.component.spec.ts` (12), `fieldset/fieldset.component.spec.ts` (12), `searchbar/searchbar.component.spec.ts` (6). Task forbids writing those folders. After fixing the one pre-existing `{CustomEvent & IBaseCustomEvent}` tag in `modal.component.ts`, zero errors remain in any file this task touched |

Note: `npm run docs` additionally required gitignored working files absent from a fresh worktree
(`workdocs/readme-md.json`, `workdocs/Readme.md`, fragment `*.md`, `tutorials/`, `reports/`);
they were copied in from the shared checkout to run the check.

## Token usage and cost

`caveman-stats` hook output was not injected into this run, so exact measured numbers are
unavailable. Approximation from the session context counter: ~0.19-0.20M total tokens consumed of
the 15M budget at report time (input-heavy: full code reads of modal/engine/specs plus two full
test-suite runs). Cost not computable without provider pricing for this session; measured stats
unavailable.
