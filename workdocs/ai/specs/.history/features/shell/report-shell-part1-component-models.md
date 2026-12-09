# Report — shell part 1: `DcfShellComponent` + shell models + `NgxMenuService.visible()`

Date: 2026-09-28/29. Creation only — the shell is NOT applied anywhere (app untouched).

## Files created / changed

| File | Change |
| ---- | ------ |
| `src/lib/components/structure/shell/ShellModel.ts` | NEW — `ShellModel` (`@uimodel('ngx-decaf-shell')`, `@model()`, `@pk() id='main'`) + nested `ShellMenu`, `ShellHeader`, `ShellLogo` in ONE file; `super(args)` ctors only; no `Model.register`. |
| `src/lib/components/structure/shell/shell.component.ts` | REWRITTEN scaffold — extends `DcfRepositoryDirective<ShellModel>`, `@Dynamic()`, OnPush, standalone; model resolution effect; `className` input; `shellModel()` + `elementClass()` signals. |
| `src/lib/components/structure/shell/shell.component.html` | `ion-split-pane` → `ngx-decaf-imenu` (logo in `menuHeader`, `[(collapsed)]`/`[(fixed)]` to `NgxMenuService`, rendered only when `menuService.visible()`) + content column (`ngx-decaf-header` on top, `<ion-router-outlet />` below). No `ion-app`. |
| `src/lib/components/structure/shell/shell.component.scss` | Layout rules ported byte-for-byte from `src/app/app.component.scss` (renamed `dcf-shell*`), plus `dcf-shell-full` zeroing the rail margin when the menu is hidden. App file untouched. |
| `src/lib/components/structure/shell/theme.ts` | `IShellTheme` + `shellTheme` (`shell`, `shellFull`, `header`, `content`) + `SHELL_CONTENT_ID`. |
| `src/lib/components/structure/shell/shell.component.spec.ts` | NEW — C1 structure/no ion-app, C2 defaults, C3 model re-render, C4 visible() gating, C5 collapsed/fixed bridge, C6 theme classes, C7 modelId fallback to defaults. |
| `src/lib/components/structure/shell/README.md` | NEW — component-skill format (consumer API, model source resolution, contract, gotchas). |
| `src/lib/services/menu.service.ts` | ADDITIVE — `visible` signal: resolved from the deepest defined `data.showMenu` on the active route snapshot, default `true`, recomputed at construction + on `NavigationEnd`; optional Router (no ActivatedRoute, L-069). All existing members unchanged. |
| `src/lib/services/menu.service.spec.ts` | NEW — registry toggle contract + visible(): default true, deepest wins, parent-only value inherited, updates on navigation. |
| `src/stories/shell.stories.ts` | NEW — `Default` + `CustomModel` (ShellModel instance via args). |
| `src/lib/components/index.ts` | Barrel lines: `./structure/shell/ShellModel`, `./structure/shell/shell.component`. |
| `shell-01-default.png`, `shell-02-custom-model.png` | Story screenshots at repo root. |

## Model fields → inputs (1:1)

| Model | Field | Default | Drives |
| ----- | ----- | ------- | ------ |
| `ShellModel` | `id` (pk) | `'main'` | record identity (repository read) |
| | `menu` | `ShellMenu()` | imenu + split pane |
| | `header` | `ShellHeader()` | `ngx-decaf-header` |
| | `logo` | `ShellLogo()` | `ngx-decaf-logo` in `menuHeader` |
| `ShellMenu` | `when` | `'(min-width: 1200px)'` | `ion-split-pane [when]` |
| | `glassEffect` | `true` | imenu `[glassEffect]` |
| `ShellHeader` | `showSearch` | `true` | header `[showSearch]` |
| | `showThemeButton` | `true` | header `[showThemeButton]` |
| | `showLangButton` | `'icon'` | header `[showLangButton]` |
| | `searchBreakpoint` | `'xl'` | header `[searchBreakpoint]` |
| `ShellLogo` | `title`/`subtitle` | `''` | logo `[title]`/`[subtitle]` |
| | `iconSrc`/`logoSrc`/`logoSrcDark` | decaf assets | logo icon/light/dark assets |

Collapsed/fixed stay in `NgxMenuService` (runtime state), two-way bound.

## Gates (foreground)

- `ng test app --include='**/shell.component.spec.ts' --include='**/menu.service.spec.ts'` — 13/13 green.
- `ng test app --watch=false` (full) — **1325/1325 green**, 103 files, zero failures.
- `ng lint lib` — all files pass.
- `tsc -p tsconfig.lib.json --noEmit` — exit 0.
- Storybook live on 6006: `components-shell--default` and `components-shell--custom-model` render (rail + header + outlet; custom model proves brand block, hidden search and full lang toggle). Screenshots at repo root.
- `git status --short`: only the allowed files above changed by this task (other dirty paths were already dirty at session start or belong to parallel sessions — engine/*, part-1/2 work, HANDOFF-29-09).

## DECISION FLAGGED FOR REVIEW

1. `DECISION FLAGGED FOR REVIEW: extends DcfRepositoryDirective<ShellModel> + repository.read(parsePkValue(id, pkType())) vs extends DcfModelDirective + handleRead — model.directive.ts imports the components barrel ('../components'), so exporting the shell from that barrel creates a module-evaluation cycle in which DcfModelDirective is still undefined when the shell's `extends` clause evaluates (build broke exactly that way). The repository directive sits outside the cycle and its getter already resolves pk/pkType/repository; the read reuses the chain instead of new persistence code.`
2. `DECISION FLAGGED FOR REVIEW: nested ShellLogo model vs flat fields on ShellModel — nested, mirroring ShellMenu/ShellHeader so all three chrome slots resolve the same way; field names still mirror the logo inputs 1:1.`
3. `DECISION FLAGGED FOR REVIEW: no interactive HiddenMenu story — menu visibility is service-owned (no input to bind), and Storybook 10 did not instantiate host components rendered from a story template (moduleMetadata imports not applied to render templates — host element stayed empty). Visible() behavior is proven in shell spec C4 + 5 menu.service.spec cases; user also asked to drop the story ("descarta esse story, faz depois").`
4. `DECISION FLAGGED FOR REVIEW: content id fixed (SHELL_CONTENT_ID='dcf-shell-main') vs input — the shell is the routed layout, instantiated once per app; a stable id keeps the split-pane/imenu/outlet contract without caller configuration.`

## Missing inputs found on header/imenu/logo

None — every field the models drive already exists as an input/model on the hosted components
(logo: title/subtitle/iconSrc/logoSrc/logoSrcDark/collapsed; imenu: glassEffect/collapsed/fixed/
contentId/uid; header: showSearch/showThemeButton/showLangButton/searchBreakpoint). Nothing added.

## Needs user attention

- Shell not applied anywhere (per scope). Applying = uiroutes provider step (analysis §5).
- Repository-backed per-locale shell config (web-page style) deferred; a `modelId` read today
  resolves defaults when no ShellModel repository is registered (graceful — spec C7).
- The `@uimodel('ngx-decaf-shell')` mapping only becomes renderable once the shell is exported
  where the engine registry sees it (already in the components barrel).
