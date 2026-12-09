# report-bugs (continuation)
Specs (targeted, one at a time, 10G scope), all pass: crud-wizard 15, badge 22, button 118, checkbox 37, page 9, dashboard.page 4, StepsFormHandler 2, user-requests 12, AppRoutes 17, feature-flags 25, graph-run-item 6, workflow-execution-list 11, graph.page 16, workflow-list 26, login 7, model 5, layout-replica 3.
Not run: build:lib, build:app (c7-done never appeared). Full suite, Storybook, dev server not run.

Bug 01: wizard merges FormArray pages in crud-wizard.component.ts; spec expectations updated to flat payload + new test for non-paginated flat merge; flattenPagedFormData gone from src. Resolved, moved to .history.
Bug 03: contrast measured on canvas-composited pixels (google-chrome, tokens from tailwind.theme.css + core.css).
 Badge text: light.success 3.31->6.07, light.warning 2.86->5.41 (dark 5.30->7.89); solid.success 2.33->6.54, solid.error 3.81->5.58, solid.warning 1.98->8.94, solid.light 2.60->11.85 (dark 2.20->12.31).
 Button non-text borders: primary 2.13->6.76 (dark), gray 1.60->6.35 (dark), gray-300 1.47->4.84 (light); light-fill variant texts all >=5.41; outline texts >=5.58.
 Switch: off track light 1.24->4.84, dark 1.34->3.41; on track dark 2.13->4.44; gray on dark 1.34->13.34; knob gray-900 on primary-400 4.77. Checkbox box border 1.47->4.84 (L), 1.60->6.35 (D).
 Checkbox spec change at :183 verified NOT weakened: it is a new test (role=switch, shrink-0, dark classes); only edit to an old expectation was bg-gray-200->bg-gray-500 matching the theme. Resolved, moved.
Bug 04: nested <main> -> <div data-testid="decaf-page"> in page.component.html, 22 app pages cleaned, no <main remaining in src/app or src/lib html; page spec adds no-main test. Resolved, moved.
Bug 05: angular.json styles (app build, storybook, build-storybook) now main.scss before tailwind.css. Spec fixed (angular.json is JSONC, L-277: comments stripped; removed false premise). Proof of cascade in built CSS PENDING build. Artifact left in place.
DECISION FLAGGED FOR REVIEW: kept Reset button color medium + fill outline on feature-flags model vs removing it - medium outline passes (4.84 L/6.35 D) and is a neutral secondary action, not only contrast; badge fill=outline workaround is already absent from the page html.
DECISION FLAGGED FOR REVIEW: dropped "dark-only utility absent from core.css" assertion vs keeping it - core.css now contains every dark: class used in src/app (incl. dark:bg-white/[0.04]), so the premise no longer holds; proof is order in styles array (+ build output check pending).
