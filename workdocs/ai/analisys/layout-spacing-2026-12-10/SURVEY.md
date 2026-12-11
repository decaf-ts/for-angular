# Layout spacing and MAIN dashboard parity - survey (2026-12-10)

HERE = /home/demerson/development/pdm/decaf/decaf-ts/for-angular
MAIN = /home/demerson/development/_outros/for-angular (read-only)

## 0. Method and limits
- No server started (port 8110 was down). Both apps were loaded from their prebuilt `www/` through Playwright
  request interception (`capture.mjs`). 1280x800, plus `-tall` (1280x2200) shots.
- MAIN `www` built 2026-11-25; MAIN HEAD 2026-12-09. Since that build only visibility logic changed in
  layout (`layout.component.html/.ts`); no scss or spacing change. MAIN has one uncommitted whitespace edit in FieldsetForm.ts (not mine).
- HERE `www/main.js` built 19:38 then 19:52 (another agent). HERE DOM dumps were identical across both. HEAD at end: c431ec4a.
- MAIN dark: this build does not switch palette with prefers-color-scheme. MAIN dark shots deleted. HERE dark shots exist.
- Not measured: Storybook, modals, list-in-layout read mode, mobile widths.
- Files: `shots/{main,here}-{dashboard,fieldset,steps}-light[-tall].png`, `shots/here-*-dark*.png`,
  `shots/here-layout{gridroot,flex}-*`; DOM + rects + margins in `dom/*.txt`.

## 1. Cause analysis
### 1.1 The ticket's rule: real, but nearly inert today
`src/lib/components/layout/layout.component.scss:79` `::ng-deep ngx-decaf-renderer > * > div { margin-bottom:0 !important }`.
Top level, no `:host`, so GLOBAL once any layout loads. It hits the SECOND level under a renderer (a div inside the
component host), not the wrapper host. Tailwind `mb-8!` wins because layered !important beats unlayered !important.
MAIN equivalent: `ngx-decaf-component-renderer > * > div` (same block in MAIN layout.component.scss).

Runtime strip of the rule on ~30 demo routes (`experiment-reset*.txt`): the only computed change is
`ngx-decaf-card-title > div.mb-2` 0 -> 8px, on /models/{math,charts,scrum,feature-flags,user-request,cron-selector}-model.
The ticket's logo `mb-8!` case is NOT reproduced here (HERE logo sits in the shell menuHeader, not under a renderer).
The ticket link points to saaskit/angular; the original note is in its `.history/TICKET-07-12-2026-01-*`.

### 1.2 The visible spacing defects come from the gap/rhythm rules
a. crud-form, fieldset (edit) and crud-wizard pass `gap="collapse"` (crud-form.component.html:26,93;
   fieldset.component.html:65; crud-wizard.component.html:79,124). MAIN passes `'small'` (crud-form:26,91;
   fieldset:62 edit; stepped-form:77,160). Fieldset READ is `collapse` in both (HERE :296, MAIN :342).
   NOTE: `collapse` is a DELIBERATE owner edit (saaskit 889327cb 2026-10-07, 69d1d436 2026-10-19), while saaskit spec
   `workdocs/ai/specs/.history/product-layout-replica/plan.md:9` had asked for `small` (upstream parity).
b. Replacement rhythm, layout.component.scss:5-9:
   `.dcf-crud-form-grid.dcf-grid-collapse ngx-decaf-col` is a DESCENDANT selector, so it leaks into nested fieldset grids
   (/demos/fieldset: 4 cols matched, only 1 is a direct child). No last-child reset (last field to buttons 50px vs 30 MAIN).
c. Second selector `.dcf-crud-wizard-form.dcf-grid-collapse ngx-decaf-grid ngx-decaf-col` never matches: the class is on
   `<form>`, which has no `.dcf-grid`. querySelectorAll = 0 on /features/steps-form. Result: 0px between rows (MAIN 28).
d. A root `ngx-decaf-layout` model (ProductGridLayout, /layouts/grid) has no `dcf-crud-form-grid` ancestor, so the
   nested AIModel fieldset has 0px between fields. The same fields in /layouts/flex/create (root crud-form) get 26.4px.
=> Spacing depends on which ANCESTOR exists, not on the level that renders the fields. That is the multi-level bug.

### 1.3 DOM wrapper chain per level (HERE; MAIN in brackets)
- L1 root: `ngx-decaf-layout > section > ngx-decaf-grid.dcf-grid[gap] > ngx-decaf-col > ngx-decaf-renderer > HOST > ...`
  [MAIN `ngx-decaf-layout > section.dcf-layout-container > div.dcf-layout-row.dcf-grid > div.dcf-grid-col > ngx-decaf-component-renderer > HOST`]
- L2 @uichild crud-form: `renderer > ngx-decaf-crud-form > form.dcf-form-grid > ngx-decaf-layout > section >
  grid.dcf-crud-form-grid.dcf-grid-nested > col > renderer > ngx-decaf-crud-field > (div = hit by 1.1)`
  [MAIN `div.dcf-grid-col > ngx-decaf-card > ion-card > ngx-decaf-model-renderer > ngx-decaf-crud-form > form > ...`]
- L2/L3 fieldset: `renderer > ngx-decaf-fieldset > div.dcf-fieldset-component (hit by 1.1) > ngx-decaf-card > div.dcf-card >
  div.dcf-fieldset-content > ngx-decaf-layout > section > grid (no marker class) > col > renderer > crud-field`
- Wizard: `crud-wizard > section.dcf-crud-wizard > form.dcf-crud-wizard-form > layout > grid > col > renderer > fieldset > ...`
- Section: `renderer > ngx-decaf-section > section.dcf-section > layout > grid[gap=small] > col` ; rows use `gap-y-3`.
- Renderer hosts are `display:inline`; layout `grid=false` yields `div.dcf-layout-row` (no spacing rules at all).
  `grid` vs `flexMode`: flexMode only changes width fractions (layout.component.ts buildRows) and adds `.dcf-flex-mode`.

## 2. Consumers a change can regress
Renderer wrapper CSS / layout rules:
- Global reset (layout.scss:79): every `ngx-decaf-renderer > X > div`. Hosts with a root div include crud-field, fieldset,
  empty-state, card-title, badge, button, checkbox, radio, input, select, text-area, list, table, logo, filter, searchbar,
  range, image grids, barcode, gantt, scrum/*, chart, curve-editor, code-editor, math-input, cron, app-switcher.
- `<ngx-decaf-layout>` users: crud-form, fieldset, crud-wizard, section, layout itself; renderer users: page, list, modal,
  model-builder, dsw-settings-drawer, echart chart, app-switcher, app pages (category, layout-replica, login, model, steps-form, graph modal).
- `.dcf-grid-small > ngx-decaf-col` margin (layout.scss:66-75): section (default gap small) opts out with
  `[&>ngx-decaf-col]:mb-0!` (section/theme.ts:62). Used by 7 *PageModel files (Charts 19x, FeatureFlags 10x, ...).
- `.dcf-grid-small` on plain divs (crud-form/theme.ts buttonsGrid, filter/theme.ts) - not affected by `> ngx-decaf-col`.
- App-level overrides: CodeEditorPageModel.ts:49 ROW_CLASS, MathPageModel.ts:113 `mb-0!`, StoryboardPageModel `-mb-3!`,
  src/app.scss:74 storyboard `.dcf-grid-collapse`; src/global.scss:97 `.dcf-grid ... + div` (dead: cols are not div).
- Specs touching gaps: fieldset.component.spec.ts:1446-1476, layout.component.spec.ts:186, grid.component.spec.ts:20,31.

## 3. MAIN dashboard
- Route `/dashboard` loadComponent (MAIN src/app/app.routes.ts:20). Page `src/app/pages/dashboard/dashboard.page.{ts,html}`:
  app-header "Dashboard" > ion-content > main > ngx-decaf-container (default `expand`) > `ngx-decaf-layout [model]`.
- There is NO DashboardModel/DashboardPageModel in MAIN. The model is `DashboardLayout` (src/app/layouts/Dashboard.ts):
  `@uilayout('ngx-decaf-layout', 3, [3 literal row titles])`; main (empty-state, full, row1); employee
  (@uichild EmployeeModel crud-form, col 3, row2); employeeRight (empty-state match, row3); category (@uichild
  CategoryModel crud-form CREATE, row3); categoryRight (empty-state className dcf-card-default, row3).
- Handlers: none. `getData()` random values are never rendered. Services: none.

| MAIN piece | HERE equivalent | Missing / different |
|---|---|---|
| DashboardLayout | app/layouts/DashboardLayout.ts (same shape, i18n titles) | en.json layouts.dashboard.first/second_title say "First component - full width"/"Second component"; MAIN "Title of first/second Line" |
| DashboardPage | app/pages/dashboard (custom page, AppRoutes.ts:69-74) | not model-route; `dcf-container-expand` is flex so title and layout sit SIDE BY SIDE (layout 552px of 1104) |
| app-header title | DcfPageComponent / shell title | model route `title` |
| container expand | ngx-decaf-container | padding 40px vs MAIN 70px at >=1200 |
| layout | DcfLayoutComponent | no card wrapper for crud-form children (MAIN wraps in ngx-decaf-card); `match` default false (MAIN true) |
| empty-state x3 | ngx-decaf-empty-state | always-rendered `.dcf-spinner-container` adds 32px (and keeps aria-busy="true") when idle; card has no 10px margin; employeeRight shows no "title" text |
| EmployeeModel | same fields via AppBaseModel | renders "Created at -"/"Updated at -" (AD-024 legacy readonly); MAIN shows neither |
| CategoryModel | exists but DIFFERENT | HERE is `@uilayout(crud-form, true, 1)` flex with col weights; in a 1/3 column fields are 34-80px wide. MAIN is single column, has `sets2` select |
| crud-field input/select/radio/textarea | present | kit look differs (MAIN ion floating labels 56px; HERE label above, 70px) |

### Rebuild as model-driven route
- New `app/models/DashboardPageModel.ts` (or reuse DashboardLayout; keep `static ngxProviders` for any app tag).
- AppRoutes.ts:69-74: `{ path:'dashboard', model: () => import(...), isCrud:false, title:'menu.dashboard', page:{ card:'blank' }, menu }`
  (`page.card:'blank'` precedent at AppRoutes.ts:266). Root tag `ngx-decaf-layout`, same as ProductGridLayout /layouts/grid.
- Delete app/pages/dashboard + dashboard.page.spec.ts (C26/C27 assertions move to a model/route spec); DashboardLayout.spec.ts too if renamed.
- Dashboard needs a MAIN-like category child model (a dashboard-local one); do not change the shared CategoryModel.

## 4. Nested form pages chosen
A. Fieldset in crud-form: HERE `/demos/fieldset/create` (FieldSetModel, @uichild multiple fieldset) vs MAIN `/fieldset` (FieldSetForm).
B. Fieldset in wizard: HERE `/features/steps-form` (SteppedForm, @uichild fieldset borders) vs MAIN `/steps-form`.
Grid vs flex: MAIN app has NO flex form (no flexMode/`uilayout(..., true` in MAIN src/app or stories); both MAIN pages are grid.
HERE both render FLEX because HERE CategoryModel declares it. For a grid comparison, use a single-column local CategoryModel
copy (same as MAIN). HERE-only flex/grid pair: /layouts/flex/create and /layouts/grid.

## 5. Parity baseline (MAIN, 1280x800, light; px)
Dashboard (content 1010: container padding 30/70/15/70, layout width 870):
- row title h3: h20, padding-left 15, 17px/600; title bottom -> card top 10.
- cards: margin 10 (width 850 = 870-20); row1 card h180; row2 card h382, inner form x+31, width 788;
  row3: three cards w270 h715 (equal, match), horizontal gap 20. Row boxes h224 / 426 / 759; card bottom -> next title 14.
- form: field h56, field->field 28, last field->buttons 30, buttons h40, buttons->card bottom 49.
HERE today: layout w552, row boxes 211/551/476, cards flush (0 gap), row3 heights 130/-/254 (unequal), field gap 26.4, last->buttons 50.

Fieldset page: MAIN card w850; fieldset box w812 padding 10/4; field w794; field->field 28 (+4 top padding);
last field->max message 8; add-button row h49; card inner bottom buttons h40.
HERE: card w1136; fields 2-column flex; name/period row -> description 26; buttons y631.
Steps page: MAIN card w850 padding 15; stepper h40; fieldset box w772 padding 30; field w702; field->field 28
(+4); fieldset bottom -> Previous/Next 29.
HERE: fieldset box w1086 padding 0 (content touches the border), field rows 0px apart, box -> buttons 25.

Runtime prototypes on HERE (crud-field row gaps; `prototype-small-gaps.txt`), switching those grids to `small`:
/layouts/grid 0 -> 28; /layouts/flex 26 -> 28; dashboard 26 -> 28; but between separate flex ROW grids
fieldset 26 -> 12 and steps 0 -> 12 (last-child has 0 margin; `.dcf-grid + .dcf-grid-small` gives 12; MAIN would give 15).

## 6. Recommended fix
Principle: each grid that renders form fields declares its own rhythm; no ancestor-descendant selector, no global reset.
1. crud-form, fieldset edit, crud-wizard: `gap="small"` (MAIN parity; reuses existing layout.scss:61-76). Keep fieldset READ `collapse`.
   Reverses the owner's 889327cb/69d1d436 edit -> confirm first.
2. Delete layout.scss:5-9 (descendant collapse rule) and :79-81 (global reset).
3. Flex multi-row forms: add ONE scoped rule if 12px between row grids is too tight, e.g.
   `.dcf-grid-small.dcf-form-rows + .dcf-grid-small.dcf-form-rows { margin-top:1.75rem }` with the marker passed by the three form
   components. Do not apply to sections. (MAIN itself gives 15px here.)
4. Card-title: accept the restored 8px on the six model routes, or add `mb-0!` where a screenshot shows a regression.
5. Separately for the dashboard: empty-state spinner container only occupies space while refreshing; card frame for crud-form
   children + match/10px card spacing (owner question 2).
If the owner keeps `collapse`: replace the rule at :5-9 by a direct-child rule on a marker class
(`.dcf-form-rows > ngx-decaf-col:not(:last-child)`) passed by all three components. Same multi-level fix, not MAIN-exact.

Rejected: blanket `row-gap:1.75rem` on every `.dcf-grid-small` grid. Prototype (`prototype-gaps-models.txt`) moved section
gaps 12 -> 28 on ~12 model routes, because sections intentionally use `gap-y-3`.
Also rejected: only scoping/removing the global reset (the ticket's suggestion): changes nothing visible except card titles.

## 7. Verification checklist (measure with capture.mjs after a build or on `npm start` :8110)
Compare widths as a ratio of layout width (sidebars differ: HERE 64px, MAIN 270px). Vertical values +-2px.
- [ ] field->field 28 at L2 (dashboard), L3 fieldset in form, L3 fieldset in wizard, root-layout fieldset (/layouts/grid).
- [ ] last field -> form buttons 30 (+-2; HERE button margin is 24, MAIN 30: decide).
- [ ] flex row grid -> next row grid >= 12 (or 28 if step 3 applied); never 0.
- [ ] dashboard: layout spans full content width; row3 = three equal widths (1/3 each) and equal heights; card gap 20;
      title->card 10; no field narrower than 150px; no 32px idle spinner box.
- [ ] grid and flex both checked: /layouts/grid, /layouts/flex/create, plus single-column vs flex category child.
- [ ] section pages: all 12px/28px gaps on /models/* unchanged against `prototype-gaps-models.txt` "before".
- [ ] consumer margin survives: a renderer-hosted root div with `mb-8` computes 32px (add one spec).
- [ ] fieldset multiple add/edit/reorder and READ unchanged; READ keeps collapse.
- [ ] light and dark screenshots of dashboard, fieldset, steps; focus rings not clipped (fieldset has overflow-x rules).
- [ ] existing specs green via package scripts (`npm test`); update gap assertions listed in section 2.

## 8. Open questions for the owner
1. Revert form gaps `collapse` -> `small` (your 10-07/10-19 edits)?
2. Port MAIN layout behaviour (auto card around crud-form children, match default true) into HERE layout, or declare it in the dashboard model only?
3. Does "pixel parity" include control look (ion floating inputs vs HERE kit)? Assumed: no, only block geometry.
4. Dashboard-local single-column CategoryModel and hidden audit fields OK?
5. Where is the logo `mb-8!` case (ew-frontend?)? Not reproducible in this repo.
