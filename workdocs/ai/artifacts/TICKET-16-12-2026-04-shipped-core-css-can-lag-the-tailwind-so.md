---
author: claude-code/neutron
session: 03e7ee97-7970-4b28-824e-1011a51dd01d
date: 2026-12-16
---

# Shipped core.css can lag the Tailwind source scan and diverge from Storybook

## Context

Found on 2026-12-16 during the gantt group-caret work (`6af44f20` added the caret, `6787e40f`
inlined it). The caret initially used Tailwind utility classes:

```html
class="block size-0 shrink-0 border-y-[4px] border-l-[5px] border-y-transparent [border-left-color:currentColor]"
[class.rotate-90]="header.expanded"
```

Storybook rendered the caret correctly while the same class list did not resolve in the shipped
`src/assets/core.css`, which was reported as "core.css only compiles `src/lib` utilities".

## Verified findings

The reported root cause does **not** reproduce. `core.css` is not limited to `src/lib`.

- [tailwind.lib.css](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/tailwind.lib.css)
  does declare `@source "./**/*.{html,ts}"` (relative to `src/lib/`) plus `@source not "../../workdocs"`.
- Tailwind 4 automatic source detection is still active, so the compiled asset also contains class
  names that exist **only** outside `src/lib`:
  - `.inset-ring-1` -> only [harness-decisions/theme.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/harness-ui/chat/harness-decisions/theme.ts)
  - `.rotate-90` -> only [chat-greeting/theme.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-greeting/theme.ts)
  - `[&_.dcf-calendar__marker]:bg-white` -> only [calendar/theme.ts](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/calendar/components/calendar/theme.ts)
- A fresh build from the shipped input is byte-identical to the committed asset:
  `tailwindcss -i src/lib/tailwind.lib.css -o /tmp/core-check.css --minify` -> `cmp` reports
  IDENTICAL with [core.css](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/assets/core.css) (211.9K).
- At `6af44f20` the committed `core.css` already held `.rotate-90` (from the agent entry) but not
  `.size-0` / `.border-y-transparent`, because the asset was last regenerated in `a3d013ee`, before
  the caret markup landed. The divergence was a **stale generated asset**, not scan scope.
- The semantic prefixes `.genui-`, `.harness-`, `.dcf-gantt-` are not Tailwind-generated in either
  sheet (0 hits in both); they live in the entry SCSS, so they are not evidence of a scan gap.

Verification commands and results:

```text
$ grep -c 'genui-' src/assets/core.css                      -> 0
$ grep -c 'genui-' /tmp/sb.css                              -> 0
  (sb.css = tailwindcss -i src/tailwind.css -o /tmp/sb.css --minify)
$ grep -c 'inset-ring-1' src/assets/core.css                -> 1
  (inset-ring-1 exists only in src/harness-ui/.../harness-decisions/theme.ts)
$ cmp /tmp/core-check.css src/assets/core.css               -> identical
```

## What is actually missing

- [core.css](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/assets/core.css)
  is a generated artifact that is **committed** and refreshed only by `npm run build:lib-css`
  (`prebuild:lib`). Storybook and the dev app compile Tailwind live, so the two can and did diverge
  during development; a consumer that links/reads the committed `assets/main.scss` from a checkout
  sees the stale sheet until a build regenerates it.
- The asset's contents depend on implicit whole-repository source detection (entries, `src/app`,
  `src/stories`, everything except `workdocs`). The `@source` line reads as `src/lib`-only while the
  real set is implicit and cwd/git-root dependent; the `@source not "../../workdocs"` comment records
  a past incident where docs class samples broke the compiled CSS.

## Suggested resolution (owner decides)

1. Make the scan explicit and stable: `@import "tailwindcss" source(none)` plus explicit `@source`
   entries for `src/lib/**` and every shipped `src/<entry>/**`, then measure the asset size.
2. Add a verification step (script or CI) that fails when a fresh build differs from the committed
   asset, so a stale `core.css` cannot be committed.
3. Optionally have the Storybook script regenerate or consume the shipped asset, or document that
   Storybook uses its own live-compiled sheet.

Option 1 is not required for consumers to receive entry utilities today: a build from the current
sources already includes them.

## Scope

Deferred. Not fixed in the gantt delivery (the caret was inlined as palette-driven SCSS in
`gantt-theme.scss`). No code change made while authoring this ticket.

The agent that resolves this MUST move this file to
`workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the
orchestrator's closing commit does it, after the reviewer approves.
