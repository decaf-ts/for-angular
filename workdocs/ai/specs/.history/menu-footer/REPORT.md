# Menu Footer Implementation Report

## Summary of Changes

Implemented the `menu-footer` feature across the menu, imenu, shell, demo app, Storybook, and skill docs, committed locally on `main` at `7da2b748` (`feat(menu): add sticky menu footer slot and item flag`).

- **Interfaces & Builder**:
  - Added `footer?: boolean` to `IDcfMenuItem` and `IDcfRouteOptionsMenu`, and `footer?: Type<unknown>` to `IDecafMenuConfig` in `src/lib/shared/interfaces.ts` with JSDoc.
  - Updated `builMenu` in `src/lib/components/menu/menu.builder.ts` to copy `route.menu.footer` when defined.
- **Menu & IMenu Components**:
  - Added `footer` slot (`dcf-menu-footer shrink-0 max-h-[50%] overflow-y-auto overflow-x-hidden border-t border-gray-200 dark:border-gray-700 py-3`) plus `shrink-0` on `header` and `min-h-0` on `nav` in `src/lib/components/menu/theme.ts`.
  - Kept one `menuTree()` in `DcfMenuComponent` (`src/lib/components/menu/menu.component.ts`); added `mainItems`, `footerItems`, `hasFooterContent` computeds, and `ngAfterContentChecked()` projected-node detection (`syncProjectedFooter()`).
  - Updated `getVisibleItems()` and `handleKeyDown` (`ArrowDown`, `ArrowUp`, `Home`, `End`, `ArrowRight`, `ArrowLeft`, `Escape`) to traverse across `#menuBody` (wrapping `<nav>` and `#footerElement`).
  - Updated both `src/lib/components/menu/menu.component.html` and `src/lib/components/imenu/imenu.component.html` with `<ng-content select="[menuFooter]">` and `footerItems()` fallback via `ngx-decaf-menu-list`.
- **Shell Integration**:
  - Updated `src/lib/components/structure/shell/shell.component.ts` (`CommonModule`) and `shell.component.html` to project `menuConfig?.footer` via `ngComponentOutlet` into `menuFooter` when configured, and omit `menuFooter` projection when unconfigured so `footerItems()` fallback renders.
- **Tests**:
  - Created `src/lib/components/menu/menu-footer.spec.ts` (`describe('menu footer', ...)` with exact test names matching `checks.md` C1–C3, C6–C12, written failing first).
  - Updated `menuTheme contract` in `src/lib/components/menu/menu.component.spec.ts` to assert `menuTheme.footer` token rendering.
- **Demo App & Documentation**:
  - Marked `builders` with `footer: true` in `src/app/AppRoutes.ts`.
  - Updated `src/lib/components/menu/README.md`, `src/lib/components/imenu/README.md`, `src/lib/components/structure/shell/README.md`.
  - Added `WithFooterItems` and `WithProjectedFooter` to `src/stories/menu.stories.ts`, and `FooterItems` and `CustomFooterComponent` to `src/stories/shell.stories.ts`.
  - Added `workdocs/ai/skills/decaf-angular-pages/references/menu-footer.md` and linked it in `workdocs/ai/skills/decaf-angular-pages/SKILL.md`.
  - Rebuilt `src/assets/core.css` via `npm run build:lib-css`.

## Deviations & Difficulties

- **`checks.md` `Build:` / `Run unit:` vs `check_proofs.py`**:
  - `npx tsc -p tsconfig.lib.json --noEmit` exits `2` (`TS5051`) because `tsconfig.lib.json` sets `inlineSources: true` without `sourceMap` (per `decaf-angular-testing`, `--sourceMap` is required and passes with exit `0`).
  - `Run unit:` in `checks.md` omits `--reporters=verbose`, so Vitest's default summary reporter did not emit individual `✓ menu footer > ...` lines for `check_proofs.py` stdout matching, causing `check_proofs.py` to report `**no test ran**` on C1–C3, C6–C12 despite all 10 tests passing when run with `--reporters=verbose`. Per task instructions not to edit check criteria/claims, `checks.md` commands were left unchanged.
  - `check_proofs.py` also flagged dirty tree due to pre-existing untracked `IMPLEMENTER-PROMPT.md` (and `workdocs/ai/artifacts/TICKET-08-12-2026-02-renderer-wrappers-lose-spacing-inside-la.md` which was left untouched per scope rules).
- **ESLint `interactive-supports-focus`**: Adding `(keydown)="handleKeyDown($event)"` to `#menuBody` triggered `@angular-eslint/template/interactive-supports-focus`; resolved by adding `tabindex="-1"` on `#menuBody`.
- **Storybook `shell.stories.ts` TDZ & duplicate routes**: First Storybook preview failed with `TypeError: T is not iterable` (TDZ ordering of `footerRoutes` before `storybookRoutes`), then showed duplicated empty `WORKSPACE`/`SYSTEM` separators due to double `provideRouter(...)`. Fixed by ordering declarations after `storybookRoutes` and using `{ provide: ROUTES, multi: true, useValue: footerExtraRoutes }`.

## Flagged Decisions

- `DECISION FLAGGED FOR REVIEW: Wrap <nav> and #footerElement in #menuBody (tabindex="-1", (keydown)) vs placing footer inside <nav> — preserves the single <nav> landmark for primary links while keeping main and footer items inside one handleKeyDown traversal.`
- `DECISION FLAGGED FOR REVIEW: Detect projected menuFooter content in ngAfterContentChecked (ignoring .dcf-menu-footer-items) with [attr.hidden] and conditional theme.footer vs pure CSS :has(*) — ensures .dcf-menu-footer is absent/hidden synchronously in DOM tests when empty (C3) without wrapping <ng-content select="[menuFooter]"> in @if (C10).`
- `DECISION FLAGGED FOR REVIEW: Branch <ngx-decaf-imenu> on @if (menuConfig?.footer) / @else in shell.component.html (sharing <ng-template #menuHeaderLogo> with ngProjectAs="[menuHeader]") vs wrapping <ng-container menuFooter> inside @if in one <ngx-decaf-imenu> — avoids Angular compile-time projection slot mismatch across @if boundaries so both C11 and C12 render reliably.`
- `DECISION FLAGGED FOR REVIEW: Mark existing builders group footer: true in src/app/AppRoutes.ts vs adding a new route — keeps AppRoutes.spec.ts's 24-loader assertion intact while showing a real footer section in the demo app.`

## Gate Results

| Check | Command | Exit Code | Notes |
| --- | --- | --- | --- |
| Lint | `npx ng lint lib` | `0` | All files pass linting |
| Lib typecheck (as listed) | `npx tsc -p tsconfig.lib.json --noEmit` | `2` | `TS5051`: `inlineSources` requires `--sourceMap` |
| Lib typecheck (with flag) | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `0` | Clean |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `0` | Clean |
| Full test suite | `NO_COLOR=1 npm test` | `0` | 363 passed (363); 5359 passed, 1 skipped, 1 todo |
| Verbose feature spec | `NO_COLOR=1 npx ng test app --watch=false --include='src/lib/components/menu/menu-footer.spec.ts' --reporters=verbose` | `0` | 10 passed (10) in `menu footer` |
| Lib CSS | `npm run build:lib-css` | `0` | Built `src/assets/core.css` |
| Lib build | `npm run build:lib` | `0` | Built all 14 entry points + tools |
| Storybook build | `npx ng run lib:build-storybook --output-dir /tmp/storybook-menu-footer` | `0` | Clean (checked after final story edit) |
| Spec proofs | `python3 ~/.claude/skills/spec-lean/scripts/check_proofs.py menu-footer` | `1` | 7 pass, 11 fail (`TS5051` without `--sourceMap` + Vitest non-verbose reporter missing test lines) |

## Screenshots (`workdocs/ai/specs/features/menu-footer/screenshots/`)

1. `01-pinned.png` — Desktop 1440x900 `/dashboard`, sidebar pinned, `Builders` (`Dashboard Builder`, `Model Builder`) fixed at bottom below top border.
2. `02-rail.png` — Desktop 1440x900 collapsed 64px rail, `...` marker and two tool icons centered at bottom.
3. `03-rail-hover.png` — Desktop 1440x900 hover-expanded 290px overlay, footer labels visible at bottom.
4. `04-long-list.png` — Short window 1440x520 with `nav` scrolled (`scrollTop=220`), `Builders` footer stays visible at bottom.
5. `05-mobile-drawer.png` — Mobile 390x844 drawer open, `Builders` footer visible at bottom.
6. `06-dark.png` — Desktop 1440x900 `.dcf-palette-dark`, dark border and footer items rendered.
7. `07-custom-component.png` — Storybook `Components/Shell > Custom footer component` (`provideDecafMenu({ footer: ShellCustomFooterComponent })`), `Ada Lovelace` / `ada@decaf.dev` rendered in footer replacing `Help & Docs`.

## Execution

- **Harness**: agy
- **Model**: Gemini 4 Hydrogen (High)
- **Tokens**: input `509,994`, cache_read `28,991,441`, output `89,834`, total `29,591,269` (from session `transcript.jsonl`)
- **Cost**: not exposed in transcript
- **Duration**: `1410.0s` (~23m 30s, `2026-12-08T15:28:09Z` to `2026-12-08T15:51:39Z`)
