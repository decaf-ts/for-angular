# Lib form field accessibility verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at cb03822
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `form-field.directive.spec.ts` `form-field focus > the shared field classes produce a visible focus-visible outline in light and dark` plus the grep | no - `toContain` on class strings only; the 9.28:1 and 15.14:1 figures are a comment, no contrast is computed from `variables.scss`. The tokens are right (probe: #4c25b8 on white 9.28, #f0eaff on gray-900 15.14, on gray-950 17.18) |
| C2 | `form-field.directive.spec.ts` `form-field focus > puts the focus indicator on the focusable control of every field family` | no - class presence on input, select, textarea, date, multi-select only; time, password, file, checkbox, radio and switch are not covered, and no outline is resolved |
| C3 | `label.component.spec.ts` `renders label text as text and never as markup`, `still resolves a translation key` | yes - literal markup, no `em`, `control.labels` name checked; ng-content kept in the template |
| C4 | full `ng test app --watch=false` | no - proof failed (P-016 flake), not proven |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| High: the checkbox switch shows no focus indicator. `peer-focus-visible:*` sits on the track, but the track is a child of `div.relative`, a sibling of the `peer` input, so the `~*` selector never matches. Browser probe with `core.css`: focused switch track has `outline-style: none`; radio control and input, textarea, select, file, tabindex div resolve `solid 2px rgb(76,37,184)` | `checkbox.component.html:45-52,88-98` (track nested in wrapper); `checkbox/theme.ts` `switch.trackBase`; the spec `shows keyboard focus on the visible switch track` asserts class strings only | put the outline on the wrapper (`peer-focus-visible` on `div.relative`) or make the track the input's direct sibling, and assert the resolved outline in a real-DOM test | |
| Medium: the multi-select chevron `<button>` is tab-focusable and keeps `outline-hidden focus:outline-hidden`, so focus on it has no indicator (the wrapper's outline only matches when the wrapper itself is focused) | `multi-select/theme.ts:107` `chevronButton`; `multi-select.component.html:128-131,306-309` (no tabindex) | give the button the same `focus-visible:outline-*` classes | |
| Medium: C1 and C2 tests assert class names, not real numbers or a resolved outline, and C2 omits six families the claim names | `form-field.directive.spec.ts` focus describe; `checks.md` C1/C2 | compute contrast from `variables.scss` hex values in the test; add time, password, file, checkbox, radio, switch; ideally assert `getComputedStyle(...).outlineStyle` | |
| Low: C4 not proven (full-suite flake P-016) | `proofs.md` C4 fail | rerun green or record the baseline | |
