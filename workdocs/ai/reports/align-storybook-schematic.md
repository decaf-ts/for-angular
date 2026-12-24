# Align storybook schematic with component schematic

Files changed: `tools/collection.json`, `tools/README.md`, `tools/src/schemas/storybook/index.ts`,
`tools/src/schemas/storybook/interfaces.ts`, `tools/src/schemas/storybook/parser.ts`,
`tools/src/schemas/storybook/files/__name@dasherize__.stories.ts.template`,
`tools/src/schemas/component/index.ts`, `tools/tests/storybook.spec.ts`, `tools/tests/component.spec.ts`,
`tools/tests/resources.spec.ts`.
Story skeleton moved to one shared template, rendered with `apply`/`url`/`applyTemplates`/`move`/`mergeWith`;
`../storybook/files` resolves from both `storybook` and `component`.
Story tag and component class are read from `<name>.component.ts` AST; fallback remains prefix-name and `Dcf<Name>Component`.
`storybook` now throws a `SchematicsException` listing missing helpers and writes nothing; `component` still skips the story.
Tests: `Test Files 7 passed (7)`, `Tests 74 passed (74)`; `npx eslint tools/src` exit 0.
Byte comparison: `button`, `badge` and generated `card-x` stories are byte-for-byte identical to baseline.
DECISION FLAGGED FOR REVIEW: require `story-meta.ts`, `story-frame.ts` and `dark-mode.ts` vs only the first two - generated stories always import `dark-mode`.
DECISION FLAGGED FOR REVIEW: class-name match by classified name ending in `Component` vs exact `Dcf<Name>Component` - keeps named app/entry classes but still picks `DcfCardComponent` over `DcfCardMetaComponent`.
Not done: none.
STATUS: DONE
