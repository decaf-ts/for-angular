---
author: claude/sonnet-5.5
session: 01RD8YPpGzEbKRMKyrNMfzig
date: 2026-12-07
resolved_by: "codex/gpt-6"
resolved_session: "01a255c2-0823-7811-b7c7-83056b361d2f"
resolved_at: "2026-12-08"
resolution: "fixed"
resolution_note: "Added configurable image sizes, independent alt text, theme reaction, and shell passthrough; see verification evidence in the artifact."
---

# TICKET: ngx-decaf-logo has a fixed image size and related gaps

## Context
Found on 2026-12-07 while a consumer app (an HR portal that uses a vendored build of this library) restyled its login. Component: src/lib/components/utils/logo/ (logo.component.ts, logo.component.html, logo.component.scss).

## What is missing
1. Size is not configurable. logo.component.html fixes both full-logo images at `h-8 w-28` and the collapsed icon at `h-8 w-8`. `className` only reaches the outer wrapper, not the images. A logo with another aspect ratio (150x69 in the consumer) is shrunk and distorted. Owner's requirement: accept the dimensions as inputs; when not given, keep the current size as fallback.
2. No alternative-text input independent from the visible `title`: alt falls back to the literal 'Logo' unless `title` is set, which also renders the title text block. The shell menu therefore shows alt="Logo".
3. The component does not react to NgxMediaService (color scheme), which the library component skill requires.
4. The component is also driven by the shell (see src/lib/components/structure/shell/ShellModel.ts), so new inputs need to be passed through it.

Also noted, possibly a separate layout issue: a layout grid rule zeroes the bottom margin of the element wrapper, so the consumer needs `mb-8!` to space the logo.

## Current workaround
The consumer subclasses DcfLogoComponent (`app-brand-logo`) and copies its template and styles to add width, height and alt inputs.

## Suggested fix
Add optional inputs (for example logoWidth, logoHeight, iconSize, alt), apply them as style bindings so the current classes remain the fallback, pass them through the shell model, and add spec coverage. Then the consumer can drop the copied template.

## Resolution evidence

Added optional `logoWidth`, `logoHeight`, and `iconSize` inputs. CSS length strings pass through; numbers mean pixels. Omitted dimensions keep the existing utility-class sizes. Explicit full-logo dimensions use non-shrinking image classes. Added independent `alt`, which falls back to the visible title and then `Logo`; an explicit empty value stays empty. `ShellLogo` passes every new setting through to the component. Added a logo `theme.ts`, media-service reaction, DOM contract specs, Storybook coverage, and API documentation. Files: [logo.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/utils/logo/logo.component.ts), [logo.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/utils/logo/logo.component.html), [theme.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/utils/logo/theme.ts), [logo.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/utils/logo/logo.component.spec.ts), [README.md](file:///home/demerson/development/saaskit/angular/src/lib/components/utils/logo/README.md), [ShellModel.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/structure/shell/ShellModel.ts), [shell.component.html](file:///home/demerson/development/saaskit/angular/src/lib/components/structure/shell/shell.component.html), [shell.component.spec.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/structure/shell/shell.component.spec.ts), and [logo.stories.ts](file:///home/demerson/development/saaskit/angular/src/stories/logo.stories.ts).

Verification output:

```text
npx tsc -p tsconfig.spec.json --noEmit — exit 0
npx tsc -p tsconfig.lib.json --noEmit --sourceMap — exit 0
npx ng lint lib — exit 0; All files pass linting.
npx ng test app --no-watch — exit 0, three consecutive runs:
  Test Files 362 passed (362)
  Tests 5342 passed | 1 skipped | 1 todo (5344)
```

Demo browser check used `playwright-cli -s=codex` on the app at 4322. Saw 32×32 fallback icon and 112×32 fallback full logo; dark-mode toggle selected the dark source and added `dcf-palette-dark` to the logo host. With shell inputs set to 150×69 and 48, the images retained those computed dimensions and alt became `Acme company logo`. Screenshots: [default](file:///tmp/logo-default.png), [dark](file:///tmp/logo-dark.png), [custom dark](file:///tmp/logo-custom-dark.png), and [narrow menu](file:///tmp/logo-narrow-open.png). No browser console errors; existing warnings remained.

Skipped `npm run docs` as requested because it installs a package and rewrites `docs/`. Storybook build was not run; the known missing Azure package export blocks it. The separate layout wrapper margin issue remains unchanged and is tracked in [TICKET-08-12-2026-02](file:///home/demerson/development/saaskit/angular/workdocs/ai/artifacts/TICKET-08-12-2026-02-renderer-wrappers-lose-spacing-inside-la.md).

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.
