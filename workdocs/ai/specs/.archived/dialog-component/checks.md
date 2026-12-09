# Dialog Component checks

Profile: light
Plan: `.specs/features/dialog-component/plan.md`

77 checks in 10 groups · 9 one-way doors · 0 open, 0 block. C69 (the overlay spike) is a precondition: required before build, run in the scratchpad only, not run at authoring time.

## Checks

Agrupado pelas slices do plano; a numeracao corre por toda a feature. Cada `Proof` de comportamento e um teste vitest em `src/lib/components/dialog/dialog.component.spec.ts` cujo nome comeca com `c<N>_`; o filtro `c<N>_` e unico porque o `_` impede que `c1_` case com `c12_`. Os testes sao escritos a partir destas claims, nunca a partir da implementacao.

### S1 - Abrir e fechar (ciclo de vida) · 9 files · 236 KB · ~59k

**C1** - `willPresentEvent` is emitted before `showModal()` (spy call order) and `isOpen` becomes `true` (dialog-component, AC 1)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c1_will_present_before_show_modal"`

**C2** - `didPresentEvent` is emitted exactly 1 time after `animationend` (dialog-component, AC 2)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c2_did_present_once"`

**C3** - With `animated=false` or reduced motion, `didPresentEvent` and `didDismissEvent` fire with 0 `animationend` events dispatched (dialog-component, AC 3)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c3_no_animation_fires_immediately"`

**C4** - `dismiss('x','ok')` emits `willDismissEvent` then `didDismissEvent`, both `{data:'x', role:'ok'}`, calls `close()` between them and resolves `true` (dialog-component, AC 4)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c4_dismiss_emits_will_did_payload"`

**C5** - After each of the 5 closing paths `isOpen()` is `false` (dialog-component, AC 5)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c5_is_open_synced_on_close"`

**C6** - A second `present()` emits 0 extra events and calls `showModal()` 1 time in total (dialog-component, AC 6)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c6_present_idempotent"`

**C7** - `dismiss()` on a closed dialog resolves `false` with 0 events (dialog-component, AC 7)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c7_dismiss_when_closed"`

**C8** - `isOpen.set(true)` opens, `isOpen.set(false)` closes, and a blocked close restores `isOpen()` to `true` (dialog-component, AC 8)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c8_is_open_model_drives_lifecycle"`

**C9** - `onDidDismiss()` is unresolved before dismissal and resolves with `{data:'x', role:'ok'}` after `dismiss('x','ok')` (dialog-component, AC 9)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c9_on_did_dismiss_promise"`

**C10** - `onWillDismiss()` is unresolved before dismissal and resolves with `{data:'x', role:'ok'}` before `close()` runs (dialog-component, AC 10)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c10_on_will_dismiss_promise"`

### S2 - Guard, Escape e backdrop · 2 files · 10 KB · ~3k

**C11** - For `canDismiss` in {false, ()=>false, ()=>Promise.resolve(false)} the dialog stays open, 0 dismiss events, `dismiss()` resolves `false` (dialog-component, AC 11)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c11_can_dismiss_false_blocks"`

**C12** - A throwing and a rejecting `canDismiss` both keep the dialog open, log 1 error each and leave 0 unhandled rejections (dialog-component, AC 12)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c12_can_dismiss_error_is_false"`

**C13** - `canDismiss` spy returning `true` or `Promise.resolve(true)` is called 1 time with `('x','ok')` and the dialog closes (dialog-component, AC 13)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c13_can_dismiss_called_once_with_args"`

**C14** - Dispatching `cancel` yields `defaultPrevented === true` and `canDismiss` called with role `'escape'` (dialog-component, AC 14)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c14_cancel_routes_escape"`

**C15** - With `closeOnEscape=false`, `cancel` leaves the dialog open with 0 `canDismiss` calls (dialog-component, AC 15)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c15_close_on_escape_false"`

**C16** - A click whose target is the `<dialog>` calls `canDismiss` with role `'backdrop'`; a click inside the panel calls it 0 times (dialog-component, AC 16)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c16_backdrop_click_routes_backdrop"`

**C17** - With `closeOnBackdrop=false` a backdrop click leaves the dialog open with 0 `canDismiss` calls (dialog-component, AC 17)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c17_close_on_backdrop_false"`

**C18** - With `showBackdrop=false` the dialog carries the `backdrop:bg-transparent` class, a backdrop click still routes to `canDismiss`, and `document.body.style.overflow` is not set to `hidden` (dialog-component, AC 18)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c18_show_backdrop_false_transparent"`

**C19** - Clicking the close button produces `didDismissEvent` with `{data: undefined, role: 'cancel'}` (dialog-component, AC 19)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c19_close_button_role_cancel"`

**C20** - With dialog A then B open, `cancel` on B closes B only; A stays open (dialog-component, AC 20)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c20_stacked_only_top_handles_escape"`

**C21** - A second `dismiss()` during a pending guard resolves `false` and `canDismiss` is called 1 time (dialog-component, AC 21)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c21_pending_guard_rejects_second_attempt"`

### S3 - Foco, scroll lock e acessibilidade · 3 files · 12 KB · ~3k

**C22** - Focus lands on the first focusable child on open and returns to the opener button on close (dialog-component, AC 22)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c22_focus_in_and_restore"`

**C23** - `blur()` is called on a focused `input` when `keyboardClose=true` and 0 times when `false` (dialog-component, AC 23)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c23_keyboard_close"`

**C24** - `focusTrap=true` calls `showModal()`; `focusTrap=false` calls `show()` and renders `.dcf-dialog-backdrop` only if `showBackdrop` (dialog-component, AC 24)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c24_focus_trap_modal_vs_non_modal"`

**C25** - With A and B open, closing B leaves `body.style.overflow === 'hidden'`; closing A restores the original value (dialog-component, AC 25)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c25_scroll_lock_counter"`

**C26** - Panel has `role="dialog"`; with `title='T'` `aria-labelledby` equals the id of the element whose text is `T` (dialog-component, AC 26)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c26_aria_dialog_labelledby"`

**C27** - The rendered `<dialog>` has no `aria-modal` attribute in the modal path (dialog-component, AC 27)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c27_no_manual_aria_modal"`

**C28** - With `matchMedia('(prefers-reduced-motion: reduce)')` matching, the panel carries `motion-reduce` classes and animation duration resolves to 0 (dialog-component, AC 28)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c28_reduced_motion_disables_transition"`

**C29** - The panel classes contain all 4 `env(safe-area-inset-*)` sides (dialog-component, AC 29)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c29_safe_area_padding"`

### S4 - Layout, slots e API de conteudo · 3 files · 16 KB · ~4k

**C30** - Each of the 4 sizes yields its `max-w-*` class; default is `max-w-lg`; panel has `w-full` and `max-h-[90dvh]`; content area has `overflow-y-auto` (dialog-component, AC 30)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c30_size_scale"`

**C31** - With `showHeader=false` the projected header node still exists and its wrapper has the `hidden` class (dialog-component, AC 31)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c31_show_header_false_keeps_slot"`

**C32** - 1 `button` with `aria-label` exists when `showCloseButton=true`, 0 when `false` (dialog-component, AC 32)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c32_show_close_button"`

**C33** - `className='a b'` puts both `a` and `b` on the panel and keeps `max-w-lg` (dialog-component, AC 33)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c33_class_name_applied"`

**C34** - `{'data-x':'1', role:'alert'}` sets `data-x` and leaves `role` unchanged; dropping `data-x` removes it (dialog-component, AC 34)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c34_html_attributes"`

**C35** - A `component` with `input()` `label` shows `'A'`, then `'B'` after `componentProps` changes (dialog-component, AC 35)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c35_component_and_props"`

**C36** - Instance `ngOnDestroy` runs 1 time after close when `false` and 0 times when `true`; the `true` instance is the same object after reopen (dialog-component, AC 36)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c36_keep_contents_mounted"`

**C37** - Clicking `#btn` opens; changing `trigger` to `other` makes `#btn` inert and `#other` open it; unknown id throws 0 errors (dialog-component, AC 37)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c37_trigger_binding"`

**C38** - `title='T'` renders `T` inside the header (dialog-component, AC 38)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c38_title_in_header"`

### S5 - Animacao e overrides · 2 files · 8 KB · ~2k

**C39** - `enterAnimation` spy is called 1 time with the panel element; `didPresentEvent` fires after its promise resolves; the default class is absent (dialog-component, AC 39)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c39_enter_animation_override"`

**C40** - `leaveAnimation` spy is called 1 time; `close()` runs after its promise resolves (dialog-component, AC 40)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c40_leave_animation_override"`

**C41** - A rejecting `enterAnimation` still ends in `isOpen()===true` with `didPresentEvent` emitted and 1 logged error (dialog-component, AC 41)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c41_animation_error_completes"`

**C42** - With fake timers, `didPresentEvent` fires at 280 ms when no `animationend` is dispatched (and `didDismissEvent` at 200 ms on dismiss) (dialog-component, AC 42)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c42_animation_safety_timeout"`

### S6 - Sheet (breakpoints) · 3 files · 24 KB · ~6k

**C43** - `breakpoints=[.25,.5]` with `initialBreakpoint=.75` renders no `.dcf-dialog-sheet` class and logs 1 warning (dialog-component, AC 43)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c43_sheet_invalid_config"`

**C44** - `initialBreakpoint=.5` gives `--dcf-dialog-offset: 50%` and `getCurrentBreakpoint()` resolves `0.5` (dialog-component, AC 44)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c44_sheet_initial_breakpoint"`

**C45** - Sheet has 1 `.dcf-dialog-handle`; with `handle=false` it has 0 (dialog-component, AC 45)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c45_sheet_handle_toggle"`

**C46** - With `[0,.5,1]` from `1` the handle press targets `0` and dismisses with role `'breakpoint'`; from `.5` it moves to `1` (dialog-component, AC 46)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c46_handle_cycle"`

**C47** - `handleBehavior='none'` gives an `aria-hidden` non-focusable handle and a click leaves the breakpoint unchanged (dialog-component, AC 47)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c47_handle_none"`

**C48** - `setCurrentBreakpoint(1)` emits `{breakpoint:1}` once; `0` dismisses; `0.3` (not a member) changes nothing and logs 1 warning (dialog-component, AC 48)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c48_set_current_breakpoint"`

**C49** - Sheet resolves `0.5` after open; a centered dialog resolves `undefined` (dialog-component, AC 49)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c49_get_current_breakpoint"`

**C50** - Opening a sheet emits 0 events; one move emits exactly 1 (dialog-component, AC 50)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c50_breakpoint_event_once_per_change"`

**C51** - `backdropBreakpoint=.5` at `.25` opens via `show()` with opacity 0; at `.75` the backdrop opacity is `0.5`; default is `0` (dialog-component, AC 51)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c51_backdrop_breakpoint"`

**C52** - `expandToScroll=true` upward drag from content moves to the next breakpoint; `false` scrolls content and leaves the breakpoint unchanged (dialog-component, AC 52)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c52_expand_to_scroll"`

**C53** - After a mocked `ResizeObserver` callback with a new height, `--dcf-dialog-offset` still equals the current fraction (dialog-component, AC 53)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c53_sheet_resize_preserves_fraction"`

### S7 - Gestos e eventos de drag · 2 files · 18 KB · ~5k

**C54** - `pointerdown` + 2 `pointermove` emit `dragStartEvent` 1 time and set `transform: translateY(<delta>px)` with `transition: none` (dialog-component, AC 54)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c54_drag_start_once_and_follow"`

**C55** - 3 moves in 1 frame emit 1 `dragMoveEvent`; `progress` is never below 0 nor above 1; the 4 keys are numbers (dialog-component, AC 55)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c55_drag_move_payload"`

**C56** - Release at progress `.4` with `[0,.5,1]` snaps to `.5`; a `0.6` px/ms upward release at progress `.5` still snaps to `.5` (no flick); the payload carries all 6 fields (dialog-component, AC 56)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c56_drag_end_snap"`

**C57** - Swipe-to-close release with `deltaY=600`, `velocityY=0`, `height=1000` (`(600+0)/1000 = 0.6 >= 0.5`) yields `isDismissing:true` and `canDismiss` called with role `'gesture'`; `deltaY=300`, `velocityY=0.1` (`(300+100)/1000 = 0.4`) yields `false`; `deltaY=300`, `velocityY=0.3` (`0.6`) yields `true` (dialog-component, AC 57)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c57_drag_dismiss_threshold"`

**C58** - With `canDismiss` false the panel transform returns to `translateY(0)` and `isOpen()` stays `true` (dialog-component, AC 58)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c58_drag_blocked_springs_back"`

**C59** - `pointercancel` mid-drag emits 1 `dragEndEvent` with `isDismissing:false` and 0 dismiss events (dialog-component, AC 59)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c59_drag_pointer_cancel"`

**C60** - A centered dialog receiving `pointerdown`+`pointermove` emits 0 drag events and keeps `transform` unset (dialog-component, AC 60)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c60_drag_disabled_for_centered"`

### S8 - Card, empilhamento e aninhamento · 2 files · 14 KB · ~4k

**C61** - With `presentingElement=el`, panel has the `dcf-dialog-card` class and `el.style.transform` contains `scale(0.915)` (dialog-component, AC 61)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c61_card_presenting_element"`

**C62** - `el` inline `transform` and `transition` equal their pre-open values (including empty) after `didDismissEvent` (dialog-component, AC 62)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c62_card_restores_presenting_styles"`

**C63** - Dismissing the parent calls the child's `dismiss(undefined,'parent-dismissed')`, the child's own `canDismiss` is invoked with role `'parent-dismissed'`, the child's `didDismissEvent` carries that role before the parent's `didDismissEvent`, and a child whose `canDismiss` returns `false` stays open while the parent still closes (dialog-component, AC 63)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c63_nested_dismissed_with_parent"`

**C64** - Two `present()` calls leave 2 `dialog[open]` elements and the later one last in document top-layer order (dialog-component, AC 64)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c64_stacked_dialogs_both_open"`

### S9 - Ciclo de vida seguro, overlay e entrega · 4 files · 24 KB · ~6k

**C65** - Destroying an open fixture leaves `body.style.overflow` restored, focus restored and 0 emissions on all 8 outputs (dialog-component, AC 65)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c65_destroy_while_open_silent"`

**C66** - A guard resolved after `fixture.destroy()` causes 0 emissions and 0 NG0953 warnings (dialog-component, AC 66)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c66_late_async_after_destroy"`

**C67** - Under `provideZonelessChangeDetection`, `await fixture.whenStable()` after `present()` shows `dialog[open]` with no `detectChanges()` call (dialog-component, AC 67)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c67_zoneless_rerender"`

**C68** - `import { DcfDialogComponent } from '../../public-apis'` resolves; `components/index.ts` lists `./dialog/dialog.component` in alphabetical position; no `dialog/index.ts` (dialog-component, AC 68)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c68_barrel_export"`

### Precondition e cross-cutting - 8 checks · ~0k (sem codigo proprio)

**C69** - The spike (throwaway page in the scratchpad, never in the repo) records whether `ion-popover`, `ion-toast`, `ion-alert` and `ion-select` opened from inside a `showModal()` dialog render above it, as verdict `top-layer` or `fallback`; it is REQUIRED before build and is NOT run while writing the checks (plan Assumptions 1)
Proof: `test -s "$SCRATCH/dialog-top-layer-spike/verdict.json" && node -e "const v=require(process.env.SCRATCH+'/dialog-top-layer-spike/verdict.json'); process.exit(['top-layer','fallback'].includes(v.verdict)?0:1)"`

**C70** - No file under `src/lib/components/dialog/` imports `@ionic/*` nor uses an `ion-` element (Landing door 1)
Proof: `! grep -rnE "@ionic|<ion-|ion-[a-z]+\{" src/lib/components/dialog`

**C71** - The feature adds 0 dependencies: `package.json` and `package-lock.json` are byte-identical to the feature base (Landing door 1)
Proof: `git diff --exit-code $(git merge-base HEAD main) -- package.json package-lock.json`

**C72** - The component follows the project conventions: selector `ngx-decaf-dialog`, `@Dynamic()` above `@Component`, `templateUrl` and `styleUrl` present, and no `template:`, `styles:` or `host:` metadata; it exposes `className`, `uid` and `locale` as IDecafComponent members (Landing door 4)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c72_conventions" && ! grep -nE "^\s*(template|styles|host)\s*:" src/lib/components/dialog/dialog.component.ts`

**C73** - The API exposes none of the 10 n/a members of the plan's ion-modal Member Map (`mode`, 4 shorthand events, `ionMount`, `hasController`, `overlayIndex`, `delegate`, `::part`)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c73_na_members_absent"`

**C74** - Every mapped ion-modal member exists with the mapped shape: 22 inputs/models are signals, 8 outputs are output refs, 6 methods are functions (Member Map)
Proof: `npx ng test app --no-watch --include src/lib/components/dialog/dialog.component.spec.ts --filter "c74_member_map_surface"`

**C75** - `src/stories/dialog.stories.ts` exports the 8 stories `Default`, `Sizes`, `NoBackdrop`, `Guarded`, `Stacked`, `Sheet`, `Card`, `ComponentProps` and type-checks
Proof: `for s in Default Sizes NoBackdrop Guarded Stacked Sheet Card ComponentProps; do grep -q "export const $s\b" src/stories/dialog.stories.ts || exit 1; done && npx tsc -p tsconfig.spec.json --noEmit`

**C76** - The existing modal code is untouched: 0 diff lines in `src/lib/components/modal`, `src/lib/components/fieldset`, `src/lib/engine` since the feature base (Impact)
Proof: `git diff --exit-code $(git merge-base HEAD main)..HEAD -- src/lib/components/modal src/lib/components/fieldset src/lib/engine`

**C77** - The project's mandatory validation chain exits 0: type-check spec and lib, lint 0 errors and 0 warnings, the full unit suite with no `--include` filter, and the docs build
Proof: `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch && npm run docs`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| lifecycle input states (4) | `100` C7 · `110` C1 · `120` C2 · `130` C4 | - |
| content input states (4) | `140` C35 · `150` C36 · `160` C39 · `170` C2 | - |
| sheet input states (5) | `240` C44 · `250` C48 · `260` C51 · `270` C51 · `280` C43 | - |
| card input states (2) | `290` C61 · `295` C62 | - |
| output states (4) | `200` C4 · `210` C11 · `220` C65 · `230` C54 | - |
| `present()` states (2) | `300` C1 · `310` C6 | - |
| `dismiss()` states (3) | `400` C4 · `410` C11 · `420` C7 | - |
| `onDidDismiss`/`onWillDismiss` states (2) | `430` C9 · `440` C10 | - |
| breakpoint method states (4) | `350` C48 · `360` C48 · `370` C49 · `380` C48 | - |
| slot states (2) | `500` C31 · `510` C31 | - |
| story states (1) | `520` C75 | - |
| ion-modal props mapped (22) | `keyboardClose` C23 · `enterAnimation` C39 · `leaveAnimation` C40 · `breakpoints` C43 · `expandToScroll` C52 · `initialBreakpoint` C44 · `backdropBreakpoint` C51 · `handle` C45 · `handleBehavior` C46 · `component` C35 · `componentProps` C35 · `cssClass (className)` C33 · `backdropDismiss (closeOnBackdrop)` C17 · `showBackdrop` C18 · `animated` C3 · `presentingElement` C61 · `htmlAttributes` C34 · `isOpen` C8 · `trigger` C37 · `keepContentsMounted` C36 · `focusTrap` C24 · `canDismiss` C11 | - |
| ion-modal events mapped (8) | `willPresent` C1 · `didPresent` C2 · `willDismiss` C4 · `didDismiss` C4 · `ionBreakpointDidChange` C50 · `ionDragStart` C54 · `ionDragMove` C55 · `ionDragEnd` C56 | - |
| ion-modal methods mapped (6) | `present` C1 · `dismiss` C4 · `onDidDismiss` C9 · `onWillDismiss` C10 · `setCurrentBreakpoint` C48 · `getCurrentBreakpoint` C49 | - |
| ion-modal members mapped n/a (10) | `mode` C73 · `didPresentShorthand` C73 · `willPresentShorthand` C73 · `willDismissShorthand` C73 · `didDismissShorthand` C73 · `ionMount` C73 · `hasController` C73 · `overlayIndex` C73 · `delegate` C73 · `::part` C73, table-driven over all 10 | - |
| mapped members present with the mapped shape (36) | 22 props C74 · 8 events C74 · 6 methods C74, table-driven over all 36 | - |
| `canDismiss` forms (8) | `true` C13 · `false` C11 · sync fn true C13 · sync fn false C11 · promise true C13 · promise false C11 · throws C12 · rejects C12 | - |
| dismiss roles (7) | `escape` C14 · `backdrop` C16 · `cancel` C19 · `gesture` C57 · `breakpoint` C46 · `parent-dismissed` C63 · `undefined` C8 | - |
| closing paths syncing `isOpen` (5) | Escape C5 · backdrop C5 · close button C5 · gesture C5 · `dismiss()` C5, table-driven over all 5 | - |
| sizes (4) | `sm` C30 · `md` C30 · `lg` C30 · `xl` C30, table-driven over all 4 | - |
| layout variants (3) | centered C30 · sheet C44 · card C61 | - |
| `handleBehavior` (2) | `cycle` C46 · `none` C47 | - |
| drag detail fields (6) | `currentY` C55 · `deltaY` C55 · `velocityY` C55 · `progress` C55 · `snapBreakpoint` C56 · `isDismissing` C57 | - |
| pointer events (4) | `pointerdown` C54 · `pointermove` C54 · `pointerup` C56 · `pointercancel` C59 | - |
| reserved `htmlAttributes` keys (4) | `role` C34 · `open` C34 · `aria-labelledby` C34 · `id` C34, table-driven over all 4 | - |
| safe-area sides (4) | top C29 · right C29 · bottom C29 · left C29, table-driven over all 4 | - |
| animation modes (4) | default C2 · enter override C39 · leave override C40 · none (`animated=false`) C3 | - |
| Landing doors (9) | 1 C70 · 2 C74 · 3 C13 · 4 C68 · 5 C30 · 6 C24 · 7 C56 · 8 C35 · 9 C39 | - |
| change-detection hosts (2 assemblies) | zoneless TestBed C67 · Storybook host (zoneless) C75 | - |

- Claims naming a state id or a boundary payload: C4, C11, C56, C48 - each has a proof that crosses the component boundary (real `<dialog>` element in the TestBed DOM)
- No other check claims more than the single case its proof exercises

## Swept

- validation: C43, C34
- failure modes: C12, C41, C66
- idempotency: C6, C7
- authorization: n/a - componente de UI local, sem autorizacao; o guard de fechamento e `canDismiss` (C11)
- concurrency: C21, C20, C53
- data lifecycle: C36, C65
- dependency failure: C69, C41
- state transitions: C8, C57, C46
- observability: C12, C41

## Out of scope

- Alterar `DcfModalComponent`, `DcfModalConfirmComponent`, fieldset, `NgxRenderingEngine`, helpers de modal - pedido explicito (proof C76)
- `ModalController.create()` imperativo - fora do escopo do plano
- Migrar chamadores existentes de `ion-modal` - fatia separada

## Handoff

Estimativa por `wc -c` / 4 (skill: tokens = bytes / 4), escrita depois das checks e antes de qualquer codigo. Budget: 150k (sem declaracao em `AGENTS.md`, valor padrao do skill; profile `light`, tambem padrao).

Leituras (existentes, medidas): `plan.md` 32.7 KB + `checks.md` 27.9 KB + `toast.component.{ts,html,scss,spec.ts}` 35.5 KB + `modal.stories.ts` 2.1 KB + `components/index.ts` 2.5 KB + `shared/interfaces.ts` 30.9 KB + `shared/types.ts` 24.1 KB + `shared/helpers.ts` 37.2 KB + `shared/constants.ts` 19.2 KB + `engine/decorators.ts` 6.0 KB = 218 KB.
Escrita (novos, estimados): `dialog.component.ts` ~50 KB + `.html` ~8 KB + `.scss` ~4 KB + `.spec.ts` ~62 KB + `dialog.stories.ts` ~12 KB + 1 linha no barrel = ~136 KB, arredondado 140 KB.

- S1 = 232 KB (218 de leitura + 14) = ~58k, todo em `src/lib/components/dialog/`
- S2 = 14 KB = ~4k; S3 = 12 KB = ~3k; S4 = 16 KB = ~4k; S5 = 8 KB = ~2k; S6 = 24 KB = ~6k; S7 = 18 KB = ~5k; S8 = 10 KB = ~3k; S9 = 24 KB = ~6k
- Total: (218 + 140) KB / 4 = ~90k, abaixo do budget de 150k - one builder, sem pergunta de mecanismo
- Mechanism: one builder (a estimativa cabe; nenhuma slice sozinha passa do budget). O build NAO comeca aqui: fica bloqueado ate o spike C69 gravar o veredito e o humano revisar o plano.
