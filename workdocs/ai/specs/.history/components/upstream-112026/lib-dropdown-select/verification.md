# Lib dropdown and select verification

**Verdict**: PASS
**Proofs**: `proofs.md` at f29d8bf
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | grep of `src/lib/components/index.ts` for both dropdown exports | yes |
| C2 | `dropdown.component.spec.ts` `renders each item with role menuitem...`, `applies the ariaLabel or ariaLabelledBy input to the menu`, `forwards ariaLabelledBy to the menu` | yes at 393656d - ariaLabelledBy now asserted forwarded |
| C3 | `dropdown.component.spec.ts` `focuses the first enabled item when the menu opens`, `moves focus with ArrowDown, ArrowUp, Home and End, wrapping and skipping disabled items`, `keeps a roving tabindex with only the focused item at tabindex 0` | yes - disabled middle item, wrap both ways, Home/End and tabindex values asserted |
| C4 | `dropdown.component.spec.ts` `returns focus to the trigger after a choice, Escape or outside click`, `closes on Tab and lets focus move on` | yes |
| C5 | `dropdown.component.spec.ts` `keeps the existing open, close and item click behaviour` | yes at 393656d - asserts open, outside mousedown close, item click and `clickEvent` |
| C6 | `select.component.spec.ts` `forwards ariaDescribedBy to the select and merges it with the error id` | yes - native and ion branches, with and without error |
| C7 | `select.component.spec.ts` `emits the requested value and restores the host value when the host does not change it`, `shows the new value when the host accepts it`, `keeps the uncontrolled default behaviour unchanged` | yes at 393656d - form-bound and ion cases added |
| C8 | grep of both READMEs and `select.stories.ts` | yes |
| C9 | name-only diff filter on `src/lib` plus full `ng test app` | yes |
| C10 | `select.component.spec.ts` `keeps the FormControl and the DOM on the host value when bound to a form group...`, `restores the ion select after it was set to the requested value` | yes - fails if the accessor write is not stopped; ion value set before dispatch |
| C11 | `dropdown.component.spec.ts` `moves to the last item with ArrowUp and the first with ArrowDown when the container has focus` | yes |
| C12 | `dropdown.component.spec.ts` `forwards ariaLabelledBy to the menu`, `opens on isOpen, closes on choice and emits the item click` | yes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| Medium: `controlled` does not hold when the select is bound to a form group. Probe at HEAD with `formGroup` holding `country: 'us'`, `controlled` true: after a user change to `br` the FormControl ends at `br` and dirty on both branches; native DOM shows `us` (control and DOM disagree), ion DOM shows `br`; without a `value` input native DOM shows empty | `select.component.ts:305-312` and `:327-334` - the `formControlName` value accessor (`select.component.html:44`, `:102`) writes the refused value after `handleChange`/`handleIonChange` restore it | in controlled mode, restore the control after the accessor (or read the host value from the control when bound) and add a form-bound case to C7, native and ion |  393656d |
| Low: C7 ion assertion is vacuous | `select.component.spec.ts` controlled test - `ionSelect.value` is never set to `br` before dispatching `ionChange`, so `toBe('us')` passes with the restore removed | set `ionSelect.value = 'br'` before dispatch |  393656d |
| Low: ArrowUp with focus on the menu container lands on the second-to-last item, not the last | `dropdown.component.ts:88-89` - `current` is -1, `(current - 1 + n) % n` gives n-2; probe with 3 enabled items focused index 1. Reachable: container has `tabindex="-1"` and takes focus on a click in its padding or in the all-disabled fallback | treat `current < 0` as wrapping to `n - 1` on ArrowUp |  393656d |
| Low: C2 does not prove `ariaLabelledBy` is forwarded | `dropdown.component.spec.ts` `applies the ariaLabel or ariaLabelledBy input` - asserts `aria-labelledby` is null only | set `ariaLabelledBy` in a second case and assert the attribute |  393656d |
| Low: C5 named test asserts less than its name | `dropdown.component.spec.ts` `keeps the existing open, close and item click behaviour` - only the outside mousedown | assert open render and item `clickEvent` too, or rename |  393656d |

## Re-verification at HEAD (fix commit 393656d)

All five first-round findings are closed: finding 1 by the form-bound case (`keeps the FormControl and the DOM on the host value when bound to a form group...`; the capture listener stops the event before the value accessor, so the control stays on the host value), finding 2 by `ionSelect.value = 'br'` before the dispatch plus `restores the ion select after it was set to the requested value`, finding 3 by `dropdown.component.ts:89` (`current < 0` wraps to the last item), finding 4 by `forwards ariaLabelledBy to the menu`, finding 5 by the rewritten `keeps the existing open, close and item click behaviour`. Not rerun: another session's broken untracked `src/kanban/.../probe.spec.ts` blocks `ng test`; relied on `proofs.md` (26 pass) plus reading.

New observations, all Low and not blocking:

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| Low: in controlled mode the capture listeners call `stopImmediatePropagation`, so a consumer `(change)` or `(ionChange)` binding on the inner select never fires (only `changeEvent` does) | `select.component.ts` effect with `handleControlledChange` / `handleControlledIonChange` | document that `changeEvent` is the only channel when `controlled` | |
| Low: focus return is a no-op when the opener is re-rendered or detached while the menu is open, and when `activeElement` was `body` at open (Safari button click) | `dropdown.component.ts` `focusReturnTarget` captured at open, `handleClose` | re-check `isConnected`; fall back to `.dropdown-toggle` | |
