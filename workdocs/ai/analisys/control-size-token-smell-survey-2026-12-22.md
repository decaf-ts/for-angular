# Control-size token smell survey

Date: 2026-12-22. Branch `DECAF-26_newForAngular` at `3377a5ec`. Read-only survey: no source file was changed.

Rule under test: every control derives its size from `--dcf-control-height` (36px; 44px under `pointer: coarse`) and `--dcf-font-size`. "At 184px" means a consumer overrides the token to 184px. `T` below is `var(--dcf-control-height)`.

## Counts

| Bucket | Count | Unit |
| --- | --- | --- |
| A, explicit fixed size on a control | 186 | source lines: 165 from the scan plus 21 found outside its pattern (`--dcf-size-touch`, `--gx-touch-target`, `--gx-space-6`) |
| A, implicit size (padding, Ionic or browser default) | 12 | groups, listed in A5 |
| B, full token where a fraction is probably intended | 1 | rule, a judgment call |
| C, fixed size that is not a control | 444 | source lines |
| D, harness: real pins | 138 | theme slots (60 in `ui/harness`, 76 in `ui/agent`, 2 in `ui/gen-ui`) |
| D, harness: inert floors | 10 | theme slots |
| D, harness: token-level overrides | 3 | findings D1 to D3 |

The scan matched 821 lines: 165 A, 444 C, 42 that already derive from a token, and 170 noise (`min-w-0`, `min-h-0`, `max-w-0`, a media query string). One control can take two lines (`width` and `height`).

## Read first: this rule conflicts with recorded exemptions

Most of the lib findings were not forgotten. Two delivered specs left them fixed on purpose:

- [control-size-tokens/plan.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/specs/.history/control-size-tokens/plan.md), "Out of scope": checkbox, radio, range and textarea heights; clear and chevron buttons; alert and toast close; `selectTheme.searchInput`; the side menu; the agent entry point. The table attributes the checkbox/radio/range, menu and agent rows to the owner.
- [control-size-entry-points/plan.md](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/workdocs/ai/specs/.history/control-size-entry-points/plan.md), "Out of scope": inline icon affordances ("Exception already accepted by the owner"), cron stepper, builders tile delete, `.dcf-touch-target` at 42px, graph node/edge/port geometry, `--gx-touch-target` at 44px.

The "Exempt" column marks these. **Question for the owner: does the new rule cancel these exemptions, all or some of them?** The fix should not start before that answer.

## Bucket A: controls with a fixed size

### A1. Already wrong at the shipped 36px / 44px values

These do not need a custom token to show the defect.

| # | Where | Current | Should derive from | Visible effect | Pinned by | Exempt | Risk |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | [filter/filter.component.scss:137](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/filter/filter.component.scss#L137), [filter/filter.component.scss:192](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/filter/filter.component.scss#L192) | `height: 44px` on `.dcf-filter`; `min-height: 44px` on its input | `T` | Desktop: 44px filter beside a 36px sort select. At 184px: 44 beside 184. | None found | No | Low. The chips inside (24px) must fit |
| 2 | [pagination/pagination.component.scss:23](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/pagination/pagination.component.scss#L23), [pagination/pagination.component.scss:24](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/pagination/pagination.component.scss#L24) | `min-width` and `height: var(--dcf-size-touch)` (42px) | `T` | 42px beside 36px buttons on desktop and 44px on touch. Stays 42 at 184px. | [pagination.component.spec.ts:551-564](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/pagination/pagination.component.spec.ts#L551) | Yes in part: "dropdown/pagination arrows" and the 42px value of `--dcf-size-touch` | Low. Desktop pages shrink by 6px |
| 3 | `src/agent` buttons, 65 lines, listed in A4 | `min-h-11`, `h-10`, `min-h-9`, `min-h-8`, `min-h-6`, 28/32/36/38px | `T` for full buttons; `T - 0.5rem` for compact ones | 44px and 40px on desktop beside 36px fields; the size never reacts to the token | 24+ agent specs assert the literal class (A4) | Yes, owner list | Medium. Desktop buttons shrink from 44 to 36px |
| 4 | [checkbox/theme.ts:114](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/checkbox/theme.ts#L114), [checkbox/theme.ts:116](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/checkbox/theme.ts#L116) | `w-5 h-5` box and wrap | `T*5/9` | 20px box beside a 44px field on touch, while the switch now scales. 20px at 184px. | [checkbox.component.spec.ts:54,77](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/checkbox/checkbox.component.spec.ts#L54) query `.w-5`; README line 83 on the label row | Yes, owner list | Medium. Also changes the radio checkbox mode, which reuses these slots |
| 5 | [checkbox/theme.ts:118,119,122,123](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/checkbox/theme.ts#L118) | `w-3 h-3` check and minus glyphs | `T*1/3` | 12px mark inside a scaled box | None found | Yes, owner list | Must change together with row 4 |
| 6 | [radio/theme.ts:153,154](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/radio/theme.ts#L153) | `h-4 w-4` (sm), `h-5 w-5` (md) | `T*4/9`, `T*5/9` | 20px circle beside a 44px field on touch | [radio.component.spec.ts:122-133](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/radio/radio.component.spec.ts#L122) | Yes, owner list | Low |
| 7 | [radio/theme.ts:161,162](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/radio/theme.ts#L161) | `h-1.5 w-1.5`, `h-2.5 w-2.5` dot | `T/6`, `T*5/18` | Dot does not follow the circle | None found | Yes, owner list | Must change together with row 6 |
| 8 | [range/range.component.scss:10,11,18,19](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/range/range.component.scss#L10) | `1.25rem` thumb (WebKit and Mozilla) | `T*5/9` | 20px thumb at any token | None found | Yes, owner list | Low. Keep both engines equal |
| 9 | [range/theme.ts:50,51,52](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/range/theme.ts#L50) | `h-1`, `h-2`, `h-3` track | `T/9`, `T*2/9`, `T/3` | 4/8/12px at any token | [range/README.md:28](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/range/README.md#L28) | Yes, owner list | Low |
| 10 | [terminal-question/theme.ts:88,90,92](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/terminal/components/terminal-question/theme.ts#L88) | `size-4`; marks `after:size-1.5`, `after:h-2 after:w-1` | `T*4/9`; marks `T/6`, `T*2/9`, `T/9` | 16px radio and checkbox beside token-sized terminal input and buttons | None found | Not named | Low |

### A2. Fixed touch tokens that replace the control token

| # | Where | Current | Should derive from | Visible effect | Pinned by | Exempt | Risk |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 11 | [tokens/graph-design.tokens.scss:121](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/tokens/graph-design.tokens.scss#L121); primitives at 203, 204, 216, 217 | `--gx-touch-target: 44px` | `max(44px, T)` | Every rule in A3 stops at 44px | `graph-design.tokens.spec.ts` (177-334), `src/theme/entry-tokens.spec.ts` (252, 308), `tests/playwright/graph/mobile-responsive.spec.ts:44`, `src/diagrams/README.md:182`, `08-graph-design.md` | Yes | Low if kept as a floor. One line fixes most of A3 |
| 12 | [theme/variables.scss:135](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/assets/theme/variables.scss#L135), [utils/a11y.scss:23,24](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/assets/theme/utils/a11y.scss#L23) | `--dcf-size-touch: 42px`, used by `.dcf-touch-target` | `max(42px, T)`, or drop its use on token-sized controls | 42px floor at any token; larger than a 36px desktop control and smaller than a 44px touch one | Pagination spec, `DESIGN.md:78,137`, styling skill | Yes | Medium. The agent entry, some lib icon buttons and pagination share it |

Row 13 is not counted. [diagrams/variables.scss:209,365,538](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/variables.scss#L209) redefines `--dcf-size-touch` as 44px on `:root`, but I found no effect. Only `sidebar-menu` and `graph-headerbar` load that file, both with emulated encapsulation, so the rule should not reach the page root. Line 365 sits in a mixin that nothing includes. It is dead code to delete, not a sizing defect.

### A3. Graph editor (`src/diagrams`), 51 scanned lines plus 12 outside the pattern

The media blocks `@media (max-width: 640px), (pointer: coarse)` also fire on a narrow window with a mouse. That contradicts the Decision "touch only, no width condition".

"Replaces" means the media rule sets the same property that the base rule takes from the token: the control stops at 44px, and comfortable density drops from 56 to 44px. "Floor" means `min-*` over a token `height` or `width`: harmless when the token is larger.

| # | Where | Current | Should derive from | Effect at 184px | Risk |
| --- | --- | --- | --- | --- | --- |
| 14 | [graph-toolbar/graph-toolbar.component.scss:301-303](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.scss#L301) | `min-width`, `width`, `height: 44px` on every float button (replaces) | `T` | 44px on touch or narrow; 184 elsewhere | Low |
| 15 | [sidebar-menu/sidebar-menu.component.scss:187-189](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/sidebar-menu/sidebar-menu.component.scss#L187) | `width`, `min-width`, `height: 44px` (replaces) | `T` | 44px | Low |
| 16 | [graph-headerbar/graph-headerbar.component.scss:470-472](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss#L470) | `width`, `height: 44px` on icon and ghost buttons (replaces) | `T` | 44px | Low |
| 17 | [graph-logs-widget/graph-logs-widget.component.scss:348,349](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-logs-widget/graph-logs-widget.component.scss#L348) | `min-height: 44px` over token `min-height` on filter, icon button and handle (replaces); floor on toggle | `max(44px, T)` | 44px | Low |
| 18 | [graph-engine-workflow-picker/graph-engine-workflow-picker.component.scss:93,94](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-engine-workflow-picker/graph-engine-workflow-picker.component.scss#L93), [graph-templates-gallery/graph-templates-gallery.component.scss:168,169](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-templates-gallery/graph-templates-gallery.component.scss#L168), [graph-node-inspection/graph-node-inline-editor.component.scss:90](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-node-inspection/graph-node-inline-editor.component.scss#L90) | `min-*: 44px` over token `min-*` (replaces). Gallery close button: floor only | `max(44px, T)` | 44px | Low |
| 19 | [graph-condition-editor/graph-condition-editor.component.scss:234](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-condition-editor/graph-condition-editor.component.scss#L234), [graph-headerbar/graph-headerbar.component.scss:465](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss#L465), [graph-switch-edit-modal/graph-switch-edit-modal.component.scss:183,184](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-switch-edit-modal/graph-switch-edit-modal.component.scss#L183) | `min-*: 44px` over token `height` (floor); `.dcf-add-tag` and the drag handle have no token base | `max(44px, T)` | Token-based ones reach 184; the other two stay 44px | Low |
| 20 | [graph-node-inspection/graph-node-inspection.component.scss:131,132](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.scss#L131); touch 694, 695, 699 | Close button 32px (`--gx-space-6`); tabs, retry and pin have no base size, 44px on touch | `T` | 32px or text height; 44px on touch | Low |
| 21 | [graph-renderer/graph-renderer.component.scss:113,114,250,251](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss#L113) | Side toggle and field-place 32px (`--gx-space-6`) | `T` or `T*8/9` | 32px | Low |
| 22 | [graph-renderer/graph-renderer.component.scss:767,768,820,821,924,925](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss#L767) | Palette close, search clear, back and shortcuts: 44px always, desktop too | Clear: `T*2/3`; others `T` | 44px. The clear button is bigger than the padding-only search input that hosts it | Medium. Input right padding at line 799 uses the same token |
| 23 | [graph-renderer/graph-renderer.component.scss:1497](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss#L1497), [graph-toolbar/graph-toolbar.component.scss:310,314,318](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.scss#L310), [graph-headerbar/graph-headerbar.component.scss:481](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss#L481), [home/home.component.scss:70](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/home/home.component.scss#L70) | 44px minimum on touch only; no desktop size | `max(44px, T)` in base and touch rules | 44px | Low |
| 24 | [graph-port-field/graph-port-field.component.scss:115,116,139,140,197,198,301](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.scss#L115) | Convert 18px (min 24), mode 22x18px, split 20px; 44px minimum height on touch | `max(24px, T*2/3)`, `T*5/9` | 18 to 24px beside a 184px field | Medium. Dense row. The 24px WCAG minimum must stay |
| 25 | [graph-io-viewer/graph-io-viewer.component.scss:54,55](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-io-viewer/graph-io-viewer.component.scss#L54), [graph-headerbar/graph-headerbar.component.scss:198,199,476,477](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss#L198) | Search clear 1.15rem; tag remove 16px (44px on touch, inside a small pill) | `T/2`, `T*4/9` | Stays 18px and 16px | Medium. The 44px tag remove already dominates its pill |
| 26 | [graph-node-template/graph-node-template.component.scss:359,360,428,429](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-node-template/graph-node-template.component.scss#L359), [boundary-node-template/boundary-node-template.component.scss:148,149,184,185](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/boundary-node-template/boundary-node-template.component.scss#L148) | Node action buttons 20px and 16px; 44px on touch | `T*5/9`, `T*4/9`, or keep as canvas geometry | Unchanged | High. Nodes have a fixed 96px size and canvas zoom. Exempt as geometry |
| 27 | [externals/ng-diagram.scss:90](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/assets/theme/externals/ng-diagram.scss#L90), [theme/ng-diagram.scss:89](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/assets/theme/ng-diagram.scss#L89) | `--ngd-nav-button-size: 1.25rem` (vendor) | `T*5/9` | 20px | Low. Not verified whether the vendor navigation buttons are shown |

Rows 14 to 26 carry the same pins as row 11. A graph change must also update `08-graph-design.md` (repository rule).

### A4. Agent entry (`src/agent`), 65 lines

The harness does not import `@decaf-ts/for-angular/agent`; it has a diverged copy in `src/ui/agent` (section D). A fix here does not reach it.

Effects: `min-h-11` is 44px on desktop beside 36px fields and stays 44px at 184px. `h-10` is always 40px. `min-h-6` buttons are 24px plus padding or text. All use `unstyled` library buttons or raw elements, so no token height sits below. Classes with `dcf-touch-target` also carry the 42px floor from row 12.

| Where | Current | Should derive from |
| --- | --- | --- |
| [chat-conversation/theme.ts:52,56](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-conversation/theme.ts#L52) | `min-h-11,min-w-11` | `T` |
| [chat-notification/theme.ts:30,32](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-notification/theme.ts#L30) | `min-h-11,min-w-11` | `T` |
| [chat-greeting/theme.ts:54](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-greeting/theme.ts#L54) | `min-h-11,min-w-[24px]` | `T` |
| [chat-artifact-console/theme.ts:31](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-artifact-console/theme.ts#L31) | `min-h-11,min-w-11` | `T` |
| [chat-message-actions/theme.ts:17](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-message-actions/theme.ts#L17) | `min-h-11,min-w-[24px]` | `T` |
| [chat-message-editor/theme.ts:16,18](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-message-editor/theme.ts#L16) | `min-h-11` | `T` |
| [chat-slash-commands/theme.ts:21,23](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-slash-commands/theme.ts#L21) | `min-h-6,min-w-6` | `max(1.5rem, T - 0.5rem)` |
| [chat-artifact-document/theme.ts:51](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-artifact-document/theme.ts#L51) | `min-h-11,min-w-11` | `T` |
| [chat-history/theme.ts:68,70,86](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-history/theme.ts#L68) | `min-h-11,min-w-11` | `T` |
| [dsw-settings-drawer/dsw-settings-drawer.component.scss:70](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.scss#L70) | `width: 28px` | `T - 0.5rem` |
| [dsw-settings-drawer/dsw-settings-drawer.component.scss:71](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-settings-drawer/dsw-settings-drawer.component.scss#L71) | `height: 28px` | `T - 0.5rem` |
| [chat-attachment-preview/theme.ts:36](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-attachment-preview/theme.ts#L36) | `min-h-6,min-w-6` | `max(1.5rem, T - 0.5rem)` |
| [chat-knowledge-base-selector/theme.ts:86,115,123](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-knowledge-base-selector/theme.ts#L86) | `min-h-6,min-w-6` | `max(1.5rem, T - 0.5rem)` |
| [chat-knowledge-base-selector/theme.ts:100,105,127](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-knowledge-base-selector/theme.ts#L100) | `min-h-6` | `max(1.5rem, T - 0.5rem)` |
| [chat-knowledge-base-selector/theme.ts:110](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-knowledge-base-selector/theme.ts#L110) | `h-6,w-6` | `T*2/3` (checkbox box) |
| [chat-suggested-actions/theme.ts:14](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-suggested-actions/theme.ts#L14) | `min-h-11,min-w-[24px]` | `T` |
| [chat-tool/theme.ts:34](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-tool/theme.ts#L34) | `min-h-11` | `T` |
| [chat-history-item/theme.ts:36,47,53,55](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-history-item/theme.ts#L36) | `min-h-11,min-w-11` | `T` |
| [chat-artifact-version-footer/theme.ts:15](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-artifact-version-footer/theme.ts#L15) | `min-h-11,min-w-11` | `T` |
| [chat-artifact/theme.ts:44](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-artifact/theme.ts#L44) | `min-h-11,min-w-11` | `T` |
| [chat-composer/theme.ts:23,24](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-composer/theme.ts#L23) | `h-10,w-10` | `T` |
| [chat-code-block/theme.ts:54](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-code-block/theme.ts#L54) | `min-h-11,min-w-[24px]` | `T` |
| [chat-artifact-toolbar/theme.ts:22](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-artifact-toolbar/theme.ts#L22) | `min-h-11,min-w-11` | `T` |
| [chat-tool-orders/theme.ts:30](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-tool-orders/theme.ts#L30) | `min-h-11` | `T` |
| [chat-model-selector/theme.ts:29](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-model-selector/theme.ts#L29) | `h-10` | `T` |
| [chat-model-selector/theme.ts:36](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-model-selector/theme.ts#L36) | `min-h-8` | `T - 0.5rem` |
| [chat-model-selector/theme.ts:39](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-model-selector/theme.ts#L39) | `min-h-9` | `T` |
| [chat-header/theme.ts:24](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-header/theme.ts#L24) | `min-h-11,min-w-11` | `T` |
| [dsw-session-header/dsw-session-header.component.scss:108](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-session-header/dsw-session-header.component.scss#L108) | `width: 28px` | `T - 0.5rem` |
| [dsw-session-header/dsw-session-header.component.scss:109](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-session-header/dsw-session-header.component.scss#L109) | `height: 28px` | `T - 0.5rem` |
| [chat-reasoning/theme.ts:18](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-reasoning/theme.ts#L18) | `min-h-11` | `T` |
| [chat-structured-object/theme.ts:116](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-structured-object/theme.ts#L116) | `min-h-11,min-w-[24px]` | `T` |
| [chat-attachment-input/theme.ts:17](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-attachment-input/theme.ts#L17) | `h-10,w-10` | `T` |
| [chat-artifact-diff/theme.ts:44](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-artifact-diff/theme.ts#L44) | `min-h-11,min-w-11` | `T` |
| [chat-telemetry/theme.ts:32](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-telemetry/theme.ts#L32) | `min-h-11` | `T` |
| [dsw-sidebar/dsw-sidebar.component.scss:85](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-sidebar/dsw-sidebar.component.scss#L85) | `width: 28px` | `T - 0.5rem` |
| [dsw-sidebar/dsw-sidebar.component.scss:86](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-sidebar/dsw-sidebar.component.scss#L86) | `height: 28px` | `T - 0.5rem` |
| [dsw-sidebar/dsw-sidebar.component.scss:114](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-sidebar/dsw-sidebar.component.scss#L114) | `height: 38px` | `T` |
| [dsw-sidebar/dsw-sidebar.component.scss:150,261](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-sidebar/dsw-sidebar.component.scss#L150) | `width: 36px` | `T` |
| [dsw-sidebar/dsw-sidebar.component.scss:151](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-sidebar/dsw-sidebar.component.scss#L151) | `height: 36px` | `T` |
| [dsw-sidebar/dsw-sidebar.component.scss:194](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/dsw-sidebar/dsw-sidebar.component.scss#L194) | `min-height: 32px` | `T - 0.5rem` |
| [chat-visibility-selector/theme.ts:17](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-visibility-selector/theme.ts#L17) | `h-10` | `T` |
| [chat-visibility-selector/theme.ts:23,25](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-visibility-selector/theme.ts#L23) | `min-h-6,min-w-6` | `max(1.5rem, T - 0.5rem)` |
| [chat-suggestion-dialog/theme.ts:23](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-suggestion-dialog/theme.ts#L23) | `min-h-6,min-w-6` | `max(1.5rem, T - 0.5rem)` |
| [chat-suggestion-dialog/theme.ts:29,31,33](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-suggestion-dialog/theme.ts#L29) | `min-h-6` | `max(1.5rem, T - 0.5rem)` |
| [chat-approval/theme.ts:42,44](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-approval/theme.ts#L42) | `min-h-11` | `T` |

Specs that assert these literals: the `.component.spec.ts` of chat-conversation, notification, greeting, artifact-console, message-actions, message-editor, slash-commands, artifact-document, history, attachment-preview, message (line 487, the code-block copy button), knowledge-base-selector, suggested-actions, tool, artifact-version-footer, artifact, composer, code-block, artifact-toolbar, tool-orders, header, reasoning, structured-object, attachment-input, artifact-diff, telemetry, visibility-selector, suggestion-dialog and approval. Some also assert the compiled rule (`compiledRule('min-h-6')`, `compiledRule('h-10')`).

Risk: medium. On desktop the 44px buttons shrink to 36px, and `min-h-6` holds the WCAG 24px minimum, so keep it as a floor.

### A5. Compact parts of a larger control, and implicit sizes

| # | Where | Current | Should derive from | Effect at 44px / 184px | Exempt | Risk |
| --- | --- | --- | --- | --- | --- | --- |
| 28 | [input-field/theme.ts:81](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/input-field/theme.ts#L81), [date-picker/theme.ts:61](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/date-picker/theme.ts#L61), [time-picker/theme.ts:61](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/time-picker/theme.ts#L61), [select/theme.ts:127](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/select/theme.ts#L127) | `size-7` clear button | `T*7/9` | 28px / 28px in a 184px field | Yes | Medium. The offsets (`right-3`, `right-8`, `right-9`), text padding (`pr-10`, `pr-[4.5rem]`) and `--padding-end: 4.5rem` ([overrides/ionic.scss:558](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/assets/theme/overrides/ionic.scss#L558)) must scale too |
| 29 | [searchbar/theme.ts:58](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/searchbar/theme.ts#L58) | `size-6` clear button | `T*2/3` | 24px / 24px | Yes | Medium. `pl-10 pr-12` on line 54 is tied to it |
| 30 | [select/theme.ts:114](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/select/theme.ts#L114) | `min-h-8` panel filter input, shared by multi-select | `T - 0.5rem`, like the small preset | 32px / 32px | Yes | Low. Desktop goes from 32 to 28px with that formula; use `T*8/9` to keep 32 |
| 31 | [multi-select/theme.ts:123,125](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/multi-select/theme.ts#L123) | `w-7` wrap, `h-6 w-6` chevron button | `T*7/9`, `T*2/3` | 24px / 24px | Yes | Low |
| 32 | [alert/theme.ts:110,111](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/alert/theme.ts#L110), [toast/theme.ts:78,80](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/toast/theme.ts#L78) | `!min-h-0 !h-8 !w-8` close button | `T*8/9` | 32px / 32px | Yes | Medium. Negative margins are tuned to the box; `!important` hides the button token |
| 33 | [filter/filter.component.scss:148,149,159,160,164,165](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/filter/filter.component.scss#L148) | 24px chips | `T*2/3` | 24px / 24px | No | Must change together with row 1 |
| 34 | [filter/filter.component.scss:213,221](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/filter/filter.component.scss#L213) | `min-width: 40px` clear and search icon cells | `T` | 40px / 40px | No | Low |
| 35 | [filter/filter.component.scss:124](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/filter/filter.component.scss#L124) | `.dcf-sort-select ::ng-deep select { height: 44px }` | Delete the rule | None: `ngx-decaf-select` renders no native `select`, so the rule looks dead | No | Low. Same for the dark rule at line 66. Confirm in the browser |
| 36 | [list/list.component.scss:73](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/list/list.component.scss#L73) | `min-width: 2.25rem` on pager buttons | `T` | Narrower than tall on touch: 36px / 36px minimum width | No | Low |
| 37 | [file-upload/theme.ts:135](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/file-upload/theme.ts#L135) | `h-5 w-5` remove button | `T*5/9` | 20px / 20px | Not named | Low |
| 38 | [cron-builder/theme.ts:251](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/cron/components/cron-builder/theme.ts#L251) | `h-4 w-6` stepper chevrons | `T*4/9`, `T*2/3` | Two chevrons fill 34px of a 44px / 184px input | Yes | Low. Named in the cron README, line 51 |
| 39 | [dashboard/theme.ts:368](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/builders/dashboard/theme.ts#L368) | `size-6` tile delete | `T*2/3` | 24px / 24px | Yes | Low |

**Implicit sizes (12 groups).** No literal, so they react to the font size but not to the control token:

1. [tab/theme.ts:52](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/tab/theme.ts#L52): tabs, `py-2` or `py-3`.
2. [select/theme.ts:117](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/select/theme.ts#L117): option row `py-2`. The Ionic popover rows do use the token.
3. [menu/theme.ts:84,94,100,104](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/menu/theme.ts#L84): menu collapse button, separator and items, `p-2` / `py-2`. Exempt (side menu).
4. [multi-select/theme.ts:116,120](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/multi-select/theme.ts#L116): chip and its remove button.
5. [searchbar/theme.ts:56](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/searchbar/theme.ts#L56): shortcut badge.
6. [graph-renderer/graph-renderer.component.scss:273,305,345,550,684,797,1139,1346](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss#L273): fields, retry, snapshot, palette, note buttons and dock tabs; the checkbox keeps the browser size.
7. [graph-node-inspection/graph-node-inspection.component.scss:162,327,386,546](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-node-inspection/graph-node-inspection.component.scss#L162): tabs, retry, nested toggle, pin toggle.
8. [graph-headerbar/graph-headerbar.component.scss:208,317](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-headerbar/graph-headerbar.component.scss#L208) and [graph-toolbar/graph-toolbar.component.scss:159](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-toolbar/graph-toolbar.component.scss#L159): add tag and menu items.
9. [graph-port-field/graph-port-field.component.scss:240](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-port-field/graph-port-field.component.scss#L240): preview button.
10. Raw `ion-button`, `ion-toggle` and `ion-checkbox` in the switch modal, node edit modal, toolbar and collection and boolean parameters, plus `ion-input`, `ion-select` and `ion-textarea` in `src/diagrams/components/graph/parameters/components/`. I found no stylesheet rule in `src/diagrams` that sizes the parameter ones; Ionic's default probably applies.
11. [storyboard-tutorial/storyboard-tutorial.component.scss:64](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/storyboard/components/storyboard-tutorial/storyboard-tutorial.component.scss#L64): bubble close button. Exempt.
12. [chat-message-actions/theme.ts:23](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-message-actions/theme.ts#L23) and [chat-skill-row/theme.ts:61](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/agent/components/chat-skill-row/theme.ts#L61): menu item and row trigger.

## Bucket B: full token where a fraction is probably intended

| Where | Current | Should derive from | Effect | Risk |
| --- | --- | --- | --- | --- |
| [graph-renderer/graph-renderer.component.scss:1427,1428](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.scss#L1427) `.graph-annotation__delete` | `var(--gx-control-height)`, 36px | `T*2/3`, it sits in the header of a note | 36px delete button in a note whose minimum is 120x96px; 184px button at 184px | Low. Judgment call: as a standalone button it is valid |

Every other full-token use was read and is a standalone field, button, row or cell (buttons, inputs, select triggers, pin cells, calendar cells, terminal, scanner, graph toolbar). `small` (`T - 0.5rem`) and `large` (`T + 0.75rem`) are recorded owner formulas, so they are not findings.

## Bucket C: legitimately fixed, not controls (444 lines)

Counts by area: agent 116, diagrams 115, lib 93, `assets/theme` 66, gantt 16, other entry points 38. Examples:

- Icons: [menu/theme.ts:107](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/menu/theme.ts#L107) `size-6`.
- Intentional hit-area minimum: [checkbox/theme.ts:103](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/checkbox/theme.ts#L103) `min-h-6` on the label row (WCAG 24px).
- Layout: [container/container.component.scss:14](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/container/container.component.scss#L14) `max-width: 1200px`.

Borderline items kept in C: [crud-wizard/theme.ts:44](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/crud-wizard/theme.ts#L44) (step badge `h-10 w-10`, a status badge; its connector `mt-5` depends on it), [file-upload/theme.ts:139](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/file-upload/theme.ts#L139) (180x150px add tile, a card), [file-input/theme.ts:72](file:///home/demerson/development/pdm/decaf/decaf-ts/for-angular/src/lib/components/form-elements/file-input/theme.ts#L72) (`size-8` preview thumbnail, an image), textareas (multi-line).

## Bucket D: harness

Base folder: `/home/demerson/development/pdm/harness/src`. Nothing in the harness redefines `--dcf-control-height` or `--dcf-font-size`, and [global.scss](file:///home/demerson/development/pdm/harness/src/frontend/src/global.scss) no longer sets a switch size.

### Token-level overrides (highest impact)

| # | Where | Current | Should derive from | Effect | Risk |
| --- | --- | --- | --- | --- | --- |
| D1 | [styles/variables.css:419-429](file:///home/demerson/development/pdm/harness/src/ui/harness/styles/variables.css#L419) with [styles/tokens.css:479-490](file:///home/demerson/development/pdm/harness/src/ui/harness/styles/tokens.css#L479) | `--text-xs..xl` set to fixed 12/14/16/17/21px on `:root` | Remove, or alias to the library `--text-*` | By load order these win over the library scale (the library sheet is imported at the top of the same file). `--dcf-font-size` then has no effect, and touch text stays 14px instead of 16px, so iOS can zoom on focus | Medium. Text grows on touch. Read from the source, not measured in a browser |
| D2 | [styles/tokens.css:609-616](file:///home/demerson/development/pdm/harness/src/ui/harness/styles/tokens.css#L609) used in [styles/menu.css:103,104,157,158,230,231,310-312,342,343,366,395,396,441,444,450,451,494,502](file:///home/demerson/development/pdm/harness/src/ui/harness/styles/menu.css#L103) | Parallel fixed scale: `size-control-board` 36px, `size-control-form` 32px and six steps with no use in `src/ui` or `src/frontend` | `T` and `T*8/9` (or `T - 0.5rem`) in `tokens.css` | Sidebar buttons, rows and fields ignore the token; 36px beside 44px fields on touch | Low. One place to change. `TOKEN-MAP.md:535-540` documents it |
| D3 | [global.scss:334,382,389-403](file:///home/demerson/development/pdm/harness/src/frontend/src/global.scss#L334) | Selectors match the literal class `min-h-9` | A stable hook (`data-*`, `role`) instead of a size class | No size effect, but the select border and error styles depend on that class | High. Replacing `min-h-9` in the slots below silently removes the select styling |

### Real pins (138 slots)

These are `unstyled` library buttons, `!important` sizes, or a class that competes with the token class. They keep the listed size at 44px and at 184px. Derive `min-h-11`, `size-11`, `h-10`, `min-h-9`, `size-9`, `h-9` and 34px from `T`; 26 to 32px from `T - 0.5rem`; 24px and below from a fraction with a 24px floor.

Strongest cases: [open-with/theme.ts:26,29](file:///home/demerson/development/pdm/harness/src/ui/harness/open-with/theme.ts#L26) (`h-8!`), [harness-workspace-approval-selector/theme.ts:39](file:///home/demerson/development/pdm/harness/src/ui/harness/workspaces/harness-workspace-approval-selector/theme.ts#L39) (`h-7!`) and [chat-model-selector/theme.ts:106](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-model-selector/theme.ts#L106) (`h-9!`) force a size on styled library controls. [harness-workspace-sessions-list/theme.ts:200](file:///home/demerson/development/pdm/harness/src/ui/harness/workspaces/harness-workspace-sessions-list/theme.ts#L200) (`h-7` on a library input) competes with the token class; the compiled CSS order decides, which I did not check.

| Theme file | Slots (line, value) |
| --- | --- |
| [harness/board/harness-board-page/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/board/harness-board-page/theme.ts) | `chipAction` (195) `min-h-7`; `newTask` (198) `min-h-[30px]`; `alertClose` (202) `h-7`; `drawerClose` (245) `h-7`; `action` (287) `min-h-8`; `actionPrimary` (289) `min-h-8`; `actionGhost` (291) `min-h-8` |
| [harness/chat/harness-decisions/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/chat/harness-decisions/theme.ts) | `button` (144) `h-[26px]` |
| [harness/chat/session-activities/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/chat/session-activities/theme.ts) | `toggle` (61) `min-h-6` |
| [harness/graph/graph-canvas/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/graph/graph-canvas/theme.ts) | `button` (143) `min-h-9`; `buttonGhost` (145) `min-h-9`; `zoomButton` (158) `min-h-9`; `zoomValue` (160) `min-h-9`; `inspectorClose` (187) `h-8` |
| [harness/integrations/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/integrations/theme.ts) | `buttonSmall` (197) `min-h-6`; `segItem` (224) `h-[26px]` |
| [harness/open-with/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/open-with/theme.ts) | `main` (26) `h-8!`; `arrow` (29) `h-8!` |
| [harness/projects/harness-project-settings/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/projects/harness-project-settings/theme.ts) | `button` (96) `min-h-9`; `buttonGhost` (98) `min-h-9` |
| [harness/projects/harness-projects-page/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/projects/harness-projects-page/theme.ts) | `button` (251) `min-h-9`; `buttonGhost` (253) `min-h-9`; `link` (288) `min-h-9`; `inspectorAction` (366) `min-h-9` |
| [harness/projects/harness-scoped-credentials/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/projects/harness-scoped-credentials/theme.ts) | `button` (93) `min-h-[34px]`; `link` (94) `min-h-[30px]` |
| [harness/projects/harness-scoped-integrations/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/projects/harness-scoped-integrations/theme.ts) | `button` (95) `min-h-[34px]`; `link` (96) `min-h-[30px]` |
| [harness/right-panel/harness-right-panel/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/right-panel/harness-right-panel/theme.ts) | `add` (50) `size-8` |
| [harness/runners/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/runners/theme.ts) | `button` (165) `min-h-9`; `quietButton` (167) `min-h-9` |
| [harness/shell/harness-rail/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/shell/harness-rail/theme.ts) | `button` (58) `size-11`; `buttonActive` (60) `size-11` |
| [harness/shell/harness-shell/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/shell/harness-shell/theme.ts) | `toggle` (93) `size-11`; `close` (95) `size-8` |
| [harness/workspaces/harness-workspace-approval-selector/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/workspaces/harness-workspace-approval-selector/theme.ts) | `trigger` (39) `h-7!` |
| [harness/workspaces/harness-workspace-chat/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/workspaces/harness-workspace-chat/theme.ts) | `errorRetry` (102) `h-7`; `composerPlus` (117) `size-7` |
| [harness/workspaces/harness-workspace-sessions-list/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/workspaces/harness-workspace-sessions-list/theme.ts) | `workspaceTrigger` (149) `h-7`; `orchestrationButton` (160) `h-7`; `iconButton` (162) `size-7`; `iconButtonCompact` (164) `size-6`; `searchButton` (166) `size-5`; `sectionHeaderButton` (169) `h-7`; `sessionRow` (184) `h-8`; `sessionRowSelected` (186) `h-8`; `overflowButton` (197) `h-7`; `searchInput` (200) `h-7`; `searchClear` (202) `size-7`; `searchResultRow` (204) `min-h-12`; `searchResultSelected` (206) `min-h-12` |
| [harness/workspaces/harness-workspace-topbar/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/workspaces/harness-workspace-topbar/theme.ts) | `action` (19) `size-8` |
| [harness/workspaces/harness-workspaces-page/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/workspaces/harness-workspaces-page/theme.ts) | `button` (160) `min-h-[34px]`; `buttonPrimary` (162) `min-h-[34px]`; `buttonQuiet` (164) `min-h-[30px]`; `sessionCheck` (194) `size-4`; `entry` (206) `min-h-9`; `entryDirectory` (208) `min-h-9`; `workspaceItem` (211) `min-h-9`; `workspaceActive` (213) `min-h-9` |
| [agent/components/agent-session-header/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/agent-session-header/theme.ts) | `menu` (55) `h-7` |
| [agent/components/agent-settings-drawer/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/agent-settings-drawer/theme.ts) | `close` (51) `h-7` |
| [agent/components/agent-sidebar/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/agent-sidebar/theme.ts) | `toggle` (88) `h-7`; `newSession` (91) `h-9`; `newSessionCollapsed` (93) `h-9`; `pluginButton` (102) `min-h-8`; `pluginButtonCollapsed` (104) `min-h-8` |
| [agent/components/chat-approval/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-approval/theme.ts) | `approve` (42) `dcf-touch-target,min-h-11`; `reject` (44) `dcf-touch-target,min-h-11` |
| [agent/components/chat-artifact/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-artifact/theme.ts) | `close` (43) `dcf-touch-target,min-h-11` |
| [agent/components/chat-artifact-console/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-artifact-console/theme.ts) | `clear` (31) `dcf-touch-target,min-h-11` |
| [agent/components/chat-artifact-diff/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-artifact-diff/theme.ts) | `mode` (47) `dcf-touch-target,min-h-11` |
| [agent/components/chat-artifact-document/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-artifact-document/theme.ts) | `retry` (51) `dcf-touch-target,min-h-11` |
| [agent/components/chat-artifact-toolbar/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-artifact-toolbar/theme.ts) | `tool` (22) `dcf-touch-target,min-h-11` |
| [agent/components/chat-artifact-version-footer/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-artifact-version-footer/theme.ts) | `button` (15) `dcf-touch-target,min-h-11` |
| [agent/components/chat-attachment-input/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-attachment-input/theme.ts) | `trigger` (19) `dcf-touch-target-hit,h-10`; `file` (20) `min-h-6` |
| [agent/components/chat-attachment-preview/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-attachment-preview/theme.ts) | `removeButton` (44) `min-h-6`; `pillRemove` (56) `size-4` |
| [agent/components/chat-code-block/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-code-block/theme.ts) | `copy` (63) `min-h-11` |
| [agent/components/chat-composer/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-composer/theme.ts) | `send` (34) `dcf-touch-target-hit,h-10`; `stop` (35) `dcf-touch-target-hit,h-10` |
| [agent/components/chat-conversation/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-conversation/theme.ts) | `scroll` (55) `dcf-touch-target,min-h-11`; `download` (60) `dcf-touch-target,min-h-11` |
| [agent/components/chat-greeting/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-greeting/theme.ts) | `link` (61) `dcf-touch-target,min-h-11` |
| [agent/components/chat-header/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-header/theme.ts) | `action` (24) `dcf-touch-target,min-h-11` |
| [agent/components/chat-history/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-history/theme.ts) | `newChat` (68) `dcf-touch-target,min-h-11`; `close` (70) `dcf-touch-target,min-h-11`; `loadMore` (86) `dcf-touch-target,min-h-11` |
| [agent/components/chat-history-item/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-history-item/theme.ts) | `main` (36) `min-h-11`; `delete` (47) `dcf-touch-target,min-h-11`; `confirmDelete` (53) `min-h-11`; `cancel` (55) `min-h-11` |
| [agent/components/chat-knowledge-base-selector/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-knowledge-base-selector/theme.ts) | `iconButton` (86) `min-h-6`; `uploadAction` (100) `min-h-6`; `clear` (105) `min-h-6`; `entryCheckbox` (110) `min-h-6`; `danger` (115) `min-h-6`; `queueDismiss` (123) `min-h-6`; `done` (127) `min-h-6` |
| [agent/components/chat-message/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-message/theme.ts) | `toolGroupButton` (160) `h-5` |
| [agent/components/chat-message-actions/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-message-actions/theme.ts) | `action` (27) `min-h-11`; `actionLabeled` (29) `min-h-11` |
| [agent/components/chat-message-editor/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-message-editor/theme.ts) | `save` (16) `dcf-touch-target,min-h-11`; `cancel` (18) `dcf-touch-target,min-h-11` |
| [agent/components/chat-model-selector/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-model-selector/theme.ts) | `trigger` (69) `h-10`; `compactTrigger` (72) `size-9`; `back` (79) `min-h-8`; `row` (82) `min-h-9`; `panelTrigger` (97) `h-7`; `panelSearchField` (106) `h-9!` |
| [agent/components/chat-navigation/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-navigation/theme.ts) | `markButton` (37) `h-2.5,min-h-0` |
| [agent/components/chat-notification/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-notification/theme.ts) | `action` (30) `min-h-11`; `close` (32) `dcf-touch-target,min-h-11` |
| [agent/components/chat-reasoning/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-reasoning/theme.ts) | `trigger` (17) `dcf-touch-target,min-h-11` |
| [agent/components/chat-slash-commands/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-slash-commands/theme.ts) | `option` (32) `min-h-6`; `optionActive` (34) `min-h-6` |
| [agent/components/chat-structured-object/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-structured-object/theme.ts) | `historyButton` (120) `min-h-11` |
| [agent/components/chat-suggested-actions/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-suggested-actions/theme.ts) | `item` (13) `min-h-11` |
| [agent/components/chat-suggestion-dialog/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-suggestion-dialog/theme.ts) | `closeButton` (23) `min-h-6`; `secondaryAction` (29) `min-h-6`; `primaryAction` (31) `min-h-6`; `primaryActionDisabled` (33) `min-h-6` |
| [agent/components/chat-telemetry/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-telemetry/theme.ts) | `trigger` (58) `dcf-touch-target,min-h-11`; `turnTrigger` (89) `h-7,min-h-0`; `turnGroupTrigger` (98) `h-7,min-h-0`; `turnRow` (104) `h-7,min-h-0`; `turnRetry` (120) `h-7` |
| [agent/components/chat-tool/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-tool/theme.ts) | `trigger` (61) `dcf-touch-target,min-h-11`; `rowButton` (90) `h-5` |
| [agent/components/chat-tool-orders/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-tool-orders/theme.ts) | `row` (30) `dcf-touch-target,min-h-11` |
| [agent/components/chat-visibility-selector/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/chat-visibility-selector/theme.ts) | `trigger` (17) `h-10`; `option` (23) `min-h-6`; `optionSelected` (25) `min-h-6` |
| [agent/components/harness-command-claim-chip/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/harness-command-claim-chip/theme.ts) | `remove` (20) `size-6` |
| [agent/components/harness-feedback-dialog/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/agent/components/harness-feedback-dialog/theme.ts) | `submit` (23) `min-h-6` |
| [gen-ui/components/genui-gantt/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/gen-ui/components/genui-gantt/theme.ts) | `groupToggle` (242) `min-h-8`; `milestone` (301) `h-[1.375rem]` |

### Inert floors (10 slots)

`min-h-*` on a styled `ngx-decaf-input` or `ngx-decaf-select`. The library token height still applies, so the control grows at 44px and 184px. The class only stops it from shrinking below the literal. Remove for cleanliness, together with D3.

| Theme file | Slots |
| --- | --- |
| [harness/board/harness-board-page/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/board/harness-board-page/theme.ts) | `select` (274) `min-h-8` |
| [harness/projects/harness-workspace-picker/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/projects/harness-workspace-picker/theme.ts) | `input` (42) `min-h-9`; `select` (44) `min-h-9` |
| [harness/projects/harness-scoped-credentials/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/projects/harness-scoped-credentials/theme.ts) | `input` (98) `min-h-[34px]` |
| [harness/projects/harness-project-settings/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/projects/harness-project-settings/theme.ts) | `fieldControl` (93) `min-h-9` |
| [harness/projects/harness-projects-page/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/projects/harness-projects-page/theme.ts) | `search` (296) `min-h-8`; `fieldControl` (382) `min-h-9` |
| [harness/projects/harness-scoped-integrations/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/projects/harness-scoped-integrations/theme.ts) | `input` (100) `min-h-[34px]` |
| [harness/integrations/theme.ts](file:///home/demerson/development/pdm/harness/src/ui/harness/integrations/theme.ts) | `searchInput` (160) `min-h-8`; `input` (215) `min-h-8` |

Slots built from a constant escape the script. Seen by hand, all on fields: [harness-memory-skills/theme.ts:145,147](file:///home/demerson/development/pdm/harness/src/ui/harness/memory/harness-memory-skills/theme.ts#L145), [harness-commands-settings/theme.ts:60](file:///home/demerson/development/pdm/harness/src/ui/harness/settings/harness-commands-settings/theme.ts#L60), [harness-skills-settings/theme.ts:57](file:///home/demerson/development/pdm/harness/src/ui/harness/settings/harness-skills-settings/theme.ts#L57) (`min-h-9`). More may exist.

Harness spec that blocks a formula: [agent-chat/agent-chat.component.spec.ts:1201](file:///home/demerson/development/pdm/harness/src/ui/agent/components/agent-chat/agent-chat.component.spec.ts#L1201) accepts only literal classes and `min-h-(--dcf-control-height)`; a `calc(...)` height would fail it.

## Inherited from master?

Checkout `/home/demerson/development/_outros/for-angular` (`master`, `eb5ed532`):

- Inherited: filter chips at 24px, `--gx-touch-target: 44px`, pagination on `--dcf-size-touch`.
- Not found there: the Tailwind literals searched (`w-5 h-5`, `size-7`, `min-h-8`, `h-8 w-8`, `min-h-11`). They were introduced in this rebuild. The 44px filter shell is also absent from master's filter stylesheet.

## Suggested fix order

1. Owner answer on the exemptions.
2. One-line token changes: row 11, row 12, D1, D2.
3. Filter, pagination and list pager (rows 1, 2, 33 to 36).
4. Checkbox, radio, range and terminal marks (rows 4 to 10), with the same fractions as the switch.
5. Compact parts (rows 28 to 32, 37 to 39), scaling offsets and paddings together.
6. Agent here and in the harness copy; then the harness slots together with D3.

Also update after any fix: compiled `src/assets/core.css`, `DESIGN.md`, the "Sizing tokens" Decision and the "Stay compact" line of the styling skill.

## Not verified

- No browser was used. Effects come from reading the source and the cascade order.
- `/home/demerson/development/pdm/harness/plugins/*/src/ui` was not surveyed. It is outside the requested scope, but it is compiled into the same app.
- Harness slots were matched by script (template class to `theme.ts` slot); I spot-checked them, I did not open all 148. Raw HTML controls in the harness are outside this count.
- `src/scanner` was in neither scope list. Its buttons and input already use the token.
- The harness working tree had uncommitted changes, so its line numbers can move.
