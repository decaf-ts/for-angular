---
author: claude/sonnet-5.5
session: session_01RD8YPrJKfJyhZcvN5QmY8Q
date: 2026-11-12
resolved_by: "codex/gpt-6-luna"
resolved_session: "sess_4bc71b8e-cc48-49a6-8703-69a9aaea838d"
resolved_at: "2026-11-24"
resolution: "fixed"
resolution_note: "2px focus-within outline on the Ionic select through the ionicTrigger theme slot; verified on the real component in light (9.28:1) and dark (14.09:1)"
---

# BUG: Ionic branch of ngx-decaf-select has no visible keyboard focus indicator

## What was being done

An orchestrator session was rebuilding the upstream entry points (spec series `workdocs/ai/specs/components/upstream-112026/`). In the spec `lib-form-a11y` (decision AD-021), an implementer gave every form field of the root lib a visible focus indicator (WCAG 2.4.7, 2.4.11, 1.4.11). The independent Verifier of the scrum entry found that the select control had no visible focus outline.

The fix for the other branches landed in commit `531d31a` on branch `feat/forAngularMergePrepare`. The Ionic branch of the select was left out because its folder was being edited by another implementer at the time.

Date: 2026-11-12.

## Symptom and evidence

- The Ionic branch of `ngx-decaf-select` (the `<ion-select>` element, `src/lib/components/form-elements/select/select.component.html`, around line 84) has no visible keyboard focus indicator that meets WCAG.
- The only focus styling is the rule `ion-select.dcf-select:focus-within` in `src/assets/theme/overrides/ionic.scss` (around lines 589-593):
  - border colour from `color-mix(in srgb, var(--dcf-color-primary) 55%, white)`;
  - 3px box-shadow ring at 20% primary opacity;
  - explicit `outline: none`.
- Both are low contrast: below the 3:1 non-text contrast required by WCAG 1.4.11, and not a clear focus-visible indicator as required by 2.4.7 and 2.4.11. This applies in light and in dark.
- The native `<select>` branch of the same component is fixed. The shared field classes in `src/lib/directives/form-field/config.ts` now use `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-shade dark:focus-visible:outline-primary-tint`, measured at 9.28:1 in light and 15.14:1 in dark.

Reproduce: render `ngx-decaf-select` with `[native]="false"`, focus it with the keyboard (Tab), and inspect the computed outline and contrast.

## Suggested fix or starting point

- Remove `outline: none` from the `ion-select.dcf-select:focus-within` rule in `ionic.scss`.
- Add a `:focus-visible` outline (or `:focus-within:has(:focus-visible)` if focus lands on the inner shadow element) of 2px with 2px offset. Use the same primary tokens as the native branch: `primary-shade` in light, `primary-tint` in dark. Both are existing theme tokens, so contrast stays at least 3:1.
- Add a spec in `src/lib/components/form-elements/select/select.component.spec.ts` that renders the Ionic branch and asserts the outline is present on the focused control.
- Owner chose to resolve this one personally.

## Closing move-to-history instruction

**The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.**

## Fix (codex gpt-6-luna, 2026-11-24, finished by the orchestrator; the owner delegated the bug, superseding the note above). The `outline: none` of the `ion-select.dcf-select:focus-within` rule in src/assets/theme/overrides/ionic.scss is gone. The Ionic host now gets a 2px `focus-within` outline with a 2px offset through the new `ionicTrigger` slot of the select theme (the `dcf-select` hook plus `focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary-shade`), and the dark palette sets the outline color to `--dcf-color-primary-tint` next to the other ion overrides of the same stylesheet. The orchestrator moved the classes from the template into the theme slot, so the theme contract of the component holds, and documented the behavior in the select README.

Why `focus-within` and not `:focus-visible`: keyboard focus lands on a button inside the shadow root of the element, so `:focus-visible` and `:has(:focus-visible)` on the host never match. The outline therefore shows whenever the control holds focus, like the border highlight that was already there.

Regression spec: select.component.spec.ts renders the Ionic branch, waits for Ionic hydration and for the shadow button to hold focus, and asserts that the host carries the `ionicTrigger` classes.

Verification (implementer): headless Chrome on a hydrated Ionic host on the Gantt route, canvas-composited pixels: light 8.88:1, dark 15.14:1; before the fix, no outline in either theme. `npm run build:lib-css`, select spec 74 passed, tsc lib and spec, `npx ng lint lib`, `npm run docs`: all exit 0.

Verification (orchestrator): the real component in the running demo app — the family select of /features/charts was switched to the Ionic branch for the check and the page restored afterwards. Computed outline `solid 2px 2px` on the focused control in both palettes: light rgb(76, 37, 184) at 9.28:1 against the surrounding surface, dark rgb(240, 234, 255) at 14.09:1; visible and unclipped in screenshots. select and tokens specs: 2 files, 128 tests passed; tsc lib and spec exit 0; `npx ng lint lib` -> "All files pass linting."; `npm run docs` exit 0; full suite twice green (340 files, 5132 tests).

Finding reported by the implementer: no demo route renders the Ionic branch of the select; Storybook carries it (src/stories/select.stories.ts, IonicBranch).
