# Toast options relaxation

**Approved**: 2026-12-16 - user: "tem que relaxar o objeto das options em toast, ele ta obrigando a passar o objeto completo, quando o comportamento ideal era aceitar options e assinar em cima das options padroes dele, dispara 1 lane nisso" (team mode: plan review waived; verification is the team reviewer's)

## Problem

Every public toast entry point demands the complete external options object. `DecafToastOptions`
(`@decaf-ts/ui-decorators@1.8.2`, `lib/types/ui/types.d.mts:302`) declares `message: string`,
`position: "top" | "bottom" | "middle"` and `duration: 3000` as required members, and the
library re-exports it as its toast vocabulary (`src/lib/shared/types.ts:38-40`). `NgxToast.show`,
`NgxToast.create`, `NgxToast.inform`, the `NgxToast` constructor and `getNgxToast` all take that
type or `Partial<>` of it, and `Partial<>` inherits the literal `3000`, so even a caller that
writes `{ duration: 5000 }` is rejected (probe `evidence/repro.ts`, six red lines saved in
`evidence/repro-output.txt`). A caller pays by writing a bootstrap-shaped object
(`{ message, duration: 3000, position: 'top' }`) for what is conceptually one override, or by
casting — the toast spec itself only passes `{ message: 'Created' }` after
`as DecafToastOptions` (`src/lib/utils/NgxToast.spec.ts`).

The runtime half of the wanted behaviour already exists and is not in question: every entry point
spreads `{ ...DEFAULT_TOAST_OPTIONS, ...options }` (`src/lib/utils/NgxToast.ts:55,96,154`) over
`duration: 3000, position: 'top', animated: true` (`src/lib/shared/constants.ts:602`). The defect
is the accepted type, not the merge.

When this ships, `toast.show('Saved', { duration: 5000 })`, `toast.create({ message: 'Saved' })`
and `getNgxToast({ duration: 5000 })` compile without a cast, every omitted key resolves to the
toast default, an explicit key wins, and a caller passing a complete `DecafToastOptions` object
keeps working unchanged.

## Shape

Single module - `NgxToast` (`src/lib/utils/NgxToast.ts`) plus its type home
`src/lib/shared/types.ts` and the one forwarding override `NgxRenderingEngine.getToast`
(`src/lib/engine/NgxRenderingEngine.ts`). The rules that change an outcome stay in the merged
runtime path that already exists (`present()` spreads `this.options` then the per-call options,
`create()` spreads `DEFAULT_TOAST_OPTIONS`); no logic moves and no new module is introduced.

**The path.** A caller resolves `NgxToast` (directly or through `getNgxToast`, exists), passes a
partial `ToastOptions`, the helper merges it over `this.options` / `DEFAULT_TOAST_OPTIONS`
(exists), forwards the resolved keys to `DcfToastComponent` through
`NgxRenderingEngine.createHostComponent` (exists), and the overlay is presented. The only hop this
change touches is the declared parameter type at the entry points; the runtime path is unchanged.

Data: none - the type is erased at build time; no stored or fetched shape is read or written.

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | The toast `options` parameter means "partial override merged over the toast defaults"; it meant "complete options object". No other name or semantics change. |
| stored data | Nothing to migrate - no persisted shape carries this type. |
| readers | Every importer of the library's toast entry points: `src/app/handlers/LoginHandler.ts:74`, `src/app/handlers/RenderProbeHandler.ts:34`, `src/lib/handlers/NgxTransactionHandler.ts:359` (no options), `src/lib/engine/NgxRenderingEngine.ts:416`, `src/app/user-requests/user-request-rendering-context.ts:65`. All pass only documented keys today, so none needs an edit. |

## Surface

None - no route and no HTTP contract is added or changed. The signatures that change are library
entry points covered by `Shape`: `NgxToast` (`constructor`, `show`, `create`, `inform`),
`getNgxToast` and `NgxRenderingEngine.getToast` accept the new exported `ToastOptions` instead of
`DecafToastOptions`/`Partial<DecafToastOptions>`. `NgxToast` keeps `implements IDecafToast` and
the engine keeps its `RenderingEngine.getToast` override; method-parameter bivariance keeps both
assignable (proved by both typechecks). The only rejection a bad call gets is a compile error.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Public `ToastOptions` export, consumed by every caller of the published package | `export type ToastOptions = Partial<{ message: string; header: string; color: ToastColor; duration: number; position: ToastPosition; animated: boolean; className: string; cssClass: string \| string[]; buttons: IToastButton[]; icon: string; layout: ToastLayout; translucent: boolean }>;` in `src/lib/shared/types.ts`, reaching consumers through the existing `src/lib/shared/index.ts` -> `public-apis.ts` barrels | Reusing `Partial<DecafToastOptions>` (or `Omit<...>` over it) inline on each parameter - rejected because the external type pins `duration` to the literal `3000`, so it cannot express an override (probe line E3), and an inline type would not be importable by consumers who build an options value of their own |

## Slices

One slice, one implementer. The change is one type, three parameter lists and their proofs; there
is no runtime path to split.

1. **S1 - relaxed toast options.** Add `ToastOptions` to `src/lib/shared/types.ts`, accept it on
   `NgxToast` (`constructor`, `show`, `create`, `inform`), `getNgxToast` and
   `NgxRenderingEngine.getToast`, prove the merge behaviour in `NgxToast.spec.ts`, and update the
   component README's Consumer API.

## Criteria

### S1: partial toast options, merged over the toast defaults (AC 1-10)

The caller can hand any subset of the toast options and the toast resolves the rest.

**Acceptance Criteria**

1. WHEN a caller calls `NgxToast.show('Saved', { duration: 5000 })` THEN the created toast SHALL receive `duration: 5000` with `position: 'top'` and `animated: true`.
2. WHEN a caller calls `NgxToast.create({ message: 'Saved' })` THEN the created toast SHALL receive `duration: 3000`, `position: 'top'` and `animated: true`.
3. WHEN `getNgxToast({ duration: 5000 })` is the first factory call THEN the singleton `options` SHALL hold `duration: 5000` merged over `DEFAULT_TOAST_OPTIONS` (`position: 'top'`, `animated: true`).
4. WHEN a caller calls `NgxToast.inform('Saved', { duration: 5000 })` THEN the created toast SHALL receive `duration: 5000` and `color: 'dark'`.
5. WHEN one toast is created with `duration: 5000` THEN `DEFAULT_TOAST_OPTIONS` SHALL still hold exactly `{ duration: 3000, position: 'top', animated: true }` and the next toast created without `duration` SHALL receive `3000`.
6. WHEN a caller passes a complete `DecafToastOptions` object THEN the call SHALL compile and the created toast SHALL keep the caller values, with any omitted optional key resolved to its default.
7. WHEN a caller passes the legacy `cssClass` key THEN the created toast SHALL receive `className` set to that value.
8. The exported `ToastOptions` SHALL accept `{ duration: 5000 }`, `{ message: 'Saved' }` and a complete `DecafToastOptions` object, proven by `npx tsc` on `workdocs/ai/specs/features/toast-options-relaxation/evidence/after-probe.ts` exiting 0.
9. WHEN the library is type-checked THEN `NgxToast` SHALL still implement `IDecafToast` (including its `options: DecafToastOptions` member and `create`/`show` signatures) and `NgxRenderingEngine` SHALL still override `RenderingEngine.getToast`, proven by `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` exiting 0.
10. WHEN a consumer reads `src/lib/components/toast/README.md` THEN the Consumer API section SHALL show a partial-options example and name `ToastOptions` as the accepted parameter type.

## Out of scope

| Excluded | Why |
| --- | --- |
| Changing `DecafToastOptions` in `@decaf-ts/ui-decorators` | Third-party package; editing `node_modules` is forbidden and a version bump is another repository's release |
| A builder, an options class, an overload zoo or a second merge layer | The runtime merge over `DEFAULT_TOAST_OPTIONS` already exists; the task is the accepted type only |
| Widening `AngularUserRequestRenderingContext.getToast` (`src/app/user-requests/user-request-rendering-context.ts`) | It implements the external `RenderingFacade`; the app-side signature forwards and gains nothing; only the library entry points are relaxed |
| `IDecafToast.options` becoming partial | It holds the post-merge complete object and is required by the external interface; it stays `DecafToastOptions` |
| Adding keys the component does not forward (`borders`, `keyboardClose`, `baseClassName`) to `ToastOptions` | `NgxToast.create` forwards only its enumerated `optionKeys` list (`NgxToast.ts:155-167`); advertising keys that are silently dropped would repeat the defect this task fixes |
| Any change to `DcfToastComponent`, its template, styles or `theme.ts` | The task changes the helper's accepted type; the component surface is untouched |
| Screenshots | Nothing visual changes; the proof surface is typecheck plus the toast specs |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Type name | `ToastOptions`, exported from `src/lib/shared/types.ts` | The library already owns `ToastPosition`, `ToastColor`, `ToastLayout` and `IToastButton` there; the name matches the owner's vocabulary ("options") without shadowing the external `DecafToastOptions` | n |
| Type members | Exactly the keys `NgxToast.create` forwards (`message`, `header`, `color`, `duration`, `position`, `animated`, `className`, `buttons`, `icon`, `layout`, `translucent`) plus the legacy `cssClass`, all optional | `NgxToast.ts:155-167` is the runtime list; a member outside it is silently dropped today (README gotcha), and `cssClass` is mapped to `className` at lines 153 and 172 and exercised by the current spec | n |
| Closed type (no index signature) | A typo or an unknown key is a compile error | Today the external index signature `[key: string]: any` lets unknown keys compile and get dropped at runtime; a closed type turns that silent drop into a compile error while staying assignable from a complete `DecafToastOptions` value | n |
| `message` optional everywhere | `ToastOptions.message` is optional, including on `create` | The request is "accept options and merge over the defaults"; the component tolerates an empty message today and `create` is also reached through `show`/`present`, which supply it | n |
| Where the type lives | `src/lib/shared/types.ts`, re-exported by the existing `src/lib/shared/index.ts` -> `public-apis.ts` chain | Every shared vocabulary alias lives there (Decision table, 2026-09-23); a second home would split the toast vocabulary | n |
| `NgxToast.options` member | Stays typed `DecafToastOptions` | `IDecafToast` requires the complete object and the property holds the post-merge defaults; relaxing it would lie about the stored value | y |
| Component README | Update the Consumer API example only (partial example + type name) | The component conventions require the README to follow the public API; no other README section changes | n |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - no capture, frame or live site binds this change; the request is a typed API relaxation.

## Sources

- Owner request, 2026-12-16 (verbatim, as relayed with this planning task): "tem que relaxar o objeto das options em toast, ele ta obrigando a passar o objeto completo, quando o comportamento ideal era aceitar options e assinar em cima das options padroes dele, dispara 1 lane nisso".
- Planner dispatch, Lane E, 2026-12-16 (ai-memory page `prompts/lane-e-toast-options-planner.md`): spec route only, never a `BUG-*.md`/`TICKET-*.md`; lane E is alone; smallest shape; record the toast story path and title in `REPORT.md`.
- Evidence: `evidence/REPRO.md` (root cause and traced entry points), `evidence/repro.ts` + `evidence/repro-output.txt` (six red type lines at the base commit), `evidence/after-probe.ts` (post-change compile probe, red at the base: five errors saved in `evidence/after-probe-before.txt`).
- Current state: `src/lib/utils/NgxToast.ts` (54, 95, 106, 149, 217 - the parameter lists; 55, 96, 154 - the merges; 155-167 - the forwarded key list); `src/lib/shared/constants.ts:602` (`DEFAULT_TOAST_OPTIONS`); `src/lib/shared/types.ts:35-41` (the re-export block); `src/lib/engine/NgxRenderingEngine.ts:416`; `src/lib/utils/NgxToast.spec.ts` (7 tests, including the `as DecafToastOptions` casts and the `cssClass` mapping test).
- External contract: `node_modules/@decaf-ts/ui-decorators/lib/types/ui/types.d.mts:302` (`DecafToastOptions`), `lib/types/ui/interfaces/IDecafToast.d.mts` (`create`, `show`, `options`), `lib/types/ui/Rendering.d.mts:47` (`getToast`).
- Toast story for the delivery report: `src/stories/toast.stories.ts`, title `For Angular/Toast`.
