# Schematics verification

**Verdict**: PASS
**Profile**: light
**Diff range**: 653a6c1..HEAD plus the uncommitted working tree (schematics cleanup pass)
**Round**: 1 - full
**Verifier**: independent sub-agent (author != verifier)

## Checks

Proofs run by the verifier on the working tree. Schematic suites: `npm run test:schematics` (tsc build, then vitest) exit 0, 23 passed, 0 failed; each named test seen individually with `--reporter=verbose`. Helper spec: `npx ng test app --watch=false --include src/stories/utils/story-meta.spec.ts` 3 passed. Dist checks: `npm run build:lib`, `npm run build:schematics`, `npx vitest run schematics/tests/build.spec.ts` 4 passed. Each named test exists (hit shown below) and ran; no filter matched nothing. Note: the `--filter` option of the helper spec was not used; the whole helper file ran and its 3 tests are the 3 named ones.

| Check | Claim | Proof run | Evidence | Result |
| --- | --- | --- | --- | --- |
| C1 | selector, class, Dynamic, standalone, OnPush | test:schematics, test "component card-x emits selector, class name, Dynamic, standalone, OnPush" passed | `schematics/tests/component.spec.ts:44` - `expect(content).toContain("selector: 'ngx-decaf-card-x'")`; `:45` `toContain('class DcfCardXComponent')`; prefix comes from angular.json fixture (`:20`, `:37`) | PASS |
| C2 | theme.ts with satisfies, component logic-only | "component card-x emits theme.ts with satisfies and keeps the component logic-only" passed | `component.spec.ts:61` - `toContain('as const satisfies ICardXTheme')`; `:64-65` `not.toMatch(/^\s*interface\s+/m)`, `not.toMatch(/^\s*const\s+/m)` | PASS |
| C3 | templateUrl/styleUrl, no legacy decorators | "component card-x uses templateUrl and styleUrl and no legacy decorators" passed | `component.spec.ts:95` - `toContain("templateUrl: './card-x.component.html'")`; `:97-100` `not.toContain('template:'/'@Input'/'@Output'/'EventEmitter')` | PASS |
| C4 | spec with only component+theme imports; none with spec=false | "component card-x emits spec with only component and theme imports", "component card-x with spec false emits no spec" both passed | `component.spec.ts:115` - `expect(relativeImports.sort()).toEqual(['./card-x.component', './theme'].sort())`; `:123` `expect(result.exists(specFile)).toBe(false)` | PASS |
| C5 | barrel export inserted alphabetically | "component card-x inserts the barrel export alphabetically" passed | `component.spec.ts:137` - `expect(barrelContent).toBe(expected)` with a/card-x/m/z exact string at `:136` | PASS |
| C6 | unknown project throws, tree unchanged | "component fails on unknown project and writes nothing" passed | `component.spec.ts:146` - `.rejects.toThrow('Project "missing" does not exist.')`; `:148` `expect(tree.files).toEqual(initialFiles)` (file list, not bytes; nothing is created so acceptable) | PASS |
| C7 | existing folder throws, nothing overwritten | "component fails when the folder exists and overwrites nothing" passed | `component.spec.ts:158` - `.rejects.toThrow()` (no message asserted, claim only says SchematicsException); `:160` `toBe('ORIGINAL_CONTENT')` | PASS |
| C8 | no `ngx-` in templates; prefix zzz -> `zzz-card-x` | "component derives the selector prefix from the project and never hardcodes ngx" passed | `component.spec.ts:175` - `expect(content).not.toContain('ngx-')` over every `.template`; `:185` `toContain("selector: 'zzz-card-x'")`. verifier also grepped `schematics/src/component` for `ngx`: no hits | PASS |
| C9 | title, @module, getStoryMeta spread | "storybook button emits title, module doc and getStoryMeta spread" passed | `schematics/tests/storybook.spec.ts:48` - `toContain("title: 'Primitives/Button'")`; `:49` `toContain('@module stories/button')`; `:50` `toContain('...getStoryMeta([')` | PASS |
| C10 | union options exact, gallery, three forms + nested Record | "storybook resolves every supported union form into options and gallery" passed | `storybook.spec.ts:85-88` - `toContain("options: ['alpha', 'beta']")`, `['one','two']`, `['first','second']` (local, Extract, typeof-keyof forms, plus inline); `:91,99,103,107` gallery `export const <Slot>Variants: Story`. Precision gap: gallery values (`:92-106`) only asserted as bare substrings that the options line already satisfies; nested slot only asserts the story name (`:107`), not its inner values; options are substring `toContain`, not exact-set | PASS |
| C11 | ElementColor 13 members in declared order | "storybook follows the relative import and lists every ElementColor member in order" passed | `storybook.spec.ts:167` - `expect(parsedOptions).toEqual(expectedMembers)` with the 13 literals at `:146-160`; verifier compared to `src/lib/shared/types.ts:45-58`: same 13 in same order | PASS |
| C12 | unresolved -> TODO, nothing invented, 3 kinds | "storybook leaves a TODO and invents nothing for unresolved unions" passed | `storybook.spec.ts:191-193` - `toContain('// TODO: externalSlot - uniao ExternalType nao resolvida')` and genericSlot/T, circularSlot/CircularA (all 3 kinds). Precision gap: the "invents no value" half is not asserted (no `not.toContain`/no `options:` absence check) | PASS |
| C13 | Disabled + Dark only with interaction slot | "storybook emits Disabled and Dark only when the theme has an interaction slot" passed | `storybook.spec.ts:210-212` - `toContain('export const Disabled: Story')`, `Dark: Story`, `dcf-palette-dark`; negative `:227-229`. Precision gap: `dcf-palette-dark` asserted anywhere in the file, not as the wrapper of the Dark template | PASS |
| C14 | missing theme throws with searched path, no story | "storybook fails with the searched path when theme.ts is missing" passed | `storybook.spec.ts:270` - `.rejects.toThrow('src/lib/components/**/non-existent/theme.ts')`; `:272` `exists(...)` `toBe(false)` | PASS |
| C15 | existing story throws, bytes kept | "storybook fails when the story exists and overwrites nothing" passed | `storybook.spec.ts:290` - `.rejects.toThrow('Story "src/stories/button.stories.ts" already exists.')`; `:292` `toBe('ORIGINAL_STORY_CONTENT')` | PASS |
| C16 | decorators provide router + exact imports | helper spec "provides router and exactly the requested imports" passed (3/3 in file) | `src/stories/utils/story-meta.spec.ts:37` - `expect(moduleMetaResult.imports).toEqual([ComponentA, ComponentB])`; `:34` `expect(appConfigResult.providers.length).toBeGreaterThan(0)`. Precision gap: router provider is asserted only as "some provider", not as `provideRouter([])`; the source (`story-meta.ts:18`) does call `provideRouter([])` | PASS |
| C17 | argTypes disable circular controls | helper spec "disables the circular form controls" passed | `story-meta.spec.ts:42` - `expect(meta.argTypes).toEqual({ formGroup: { control: false, table: { disable: true } }, formControl: {...}, parentForm: {...} })` | PASS |
| C18 | helper does not redeclare preview.ts content | helper spec "does not redeclare what preview.ts provides" passed | `story-meta.spec.ts:51-54` - `expect(funcString).not.toContain('provideDecafEnvironment')` and TranslateModule, NgxRenderingEngine, `dcf-palette-dark`. Precision gap: checks `getStoryMeta.toString()` only, not the whole file; verifier read `story-meta.ts:1-27` and found none of the four names | PASS |
| C19 | build emits collection, js, files; exit 0 | build:lib + build:schematics exit 0; build.spec test "emits collection, compiled js and files" passed | `schematics/tests/build.spec.ts:42` - `expect(fs.existsSync(collectionJson)).toBe(true)`; `:45` `expect(fs.existsSync(componentFilesDir)).toBe(true)`; `:60` `expect(hasCompiledJs).toBe(true)` | PASS |
| C20 | dist package.json has schematics pointer | "published package.json points at the collection" passed | `build.spec.ts:67` - `expect(pkg.schematics).toBe('./schematics/collection.json')`. Test silently falls back to root package.json if dist is absent (`:70-71`); verifier confirmed `dist/lib/package.json` exists and `node -e` printed `./schematics/collection.json`, so the proof ran the intended branch | PASS |
| C21 | build:schematics changes nothing outside dist/lib/schematics | "build leaves the rest of dist lib untouched" passed (about 0.9 s, runs the real build inside) | `build.spec.ts:79` - `expect(afterHashes).toEqual(beforeHashes)` where hashes are sha256 of every file under `dist/lib` excluding `schematics/` (`:11-32`); detects content change, addition and removal of files outside schematics. Would not detect a change to the excluded folder, which is correct by claim | PASS |
| C22 | dist collection generates the C1-C5 tree | "dist collection generates the same tree" passed | `build.spec.ts:113-117` - `expect(result.exists('/src/lib/components/card-x/card-x.component.{ts,html,scss,spec.ts}' and 'theme.ts')).toBe(true)`; `:120` barrel `toContain("export * from './card-x/card-x.component';")`. Uses dist collection (`:84`). File presence only, contents not compared to C1 | PASS |
| C23 | collection declares component (alias c) + storybook only, options | "collection exposes component and storybook only, with the documented options" passed | `component.spec.ts:191` - `expect(schematics.sort()).toEqual(['component', 'storybook'].sort())`; `:194` `aliases` `toContain('c')`; `:199-203` props name, project, path, prefix, spec. Verifier read `schematics/collection.json`: exactly those two, no `page` | PASS |

Existence hits: all 23 names appear in the verbose runner output (component.spec.ts, storybook.spec.ts, build.spec.ts) and the 3 helper tests in `src/stories/utils/story-meta.spec.ts`. Extra tests present but not owed by a check: "component card-x uses every symbol it imports from theme and documents the theme" and "storybook turns theme slots without a matching component input into a TODO".

Uncovered plan criteria (observed, not owed by a check): AC 22 in full (`ng g` via CLI from the dist path in a scratch workspace) is only approximated by the SchematicTestRunner on the built collection (C22). AC 10 requires the gallery to render all literals; see C10 precision gap. AC 2 forbids top-level constants and interfaces: the regex `^\s*const\s+` also matches indented `const`, stricter than claimed, fine.

## Coverage

Beyond `light`, spot-checked because it is cheap.

| Set (size) | Recomputed from | Member -> proof | Unproven |
| --- | --- | --- | --- |
| `ElementColor` members (13) | `src/lib/shared/types.ts:45-58` | all 13 literals in fixture at `storybook.spec.ts:146-160`, order asserted at `:167`; identical to source | - |
| one-way doors (4) | plan.md Landing | door 1 C23; door 2 C19, C20; door 3 C16, C17; door 4 C1, C2, C3 - each has a passing check | - |
| unresolved union kinds (3) | plan AC 12 | non-relative import, generic `T`, circular `CircularA` all in `storybook.spec.ts:175-182`, TODO asserted `:191-193` | - |
| supported union forms (3) | plan flow step 5 | local literal, `Extract<>`, `(typeof OBJ)[keyof typeof OBJ]` in `storybook.spec.ts:64-67`, options asserted `:85-88` | - |

Swept `existing` rows re-read: none in `checks.md` resolve to `existing` (all are check ids or `n/a`).

## Faults injected

Not run: fault injection is optional at `light`, skipped by choice. The precision gaps above (C10, C12, C13, C16, C18) indicate where a mutant would plausibly survive: a resolver that appended an invented option, a router provider swapped for another provider, or `dcf-palette-dark` moved out of the Dark wrapper would not fail those tests.

## Gate

`npm run test:schematics` - 23 passed, 0 failed; `npx ng test app --watch=false --include src/stories/utils/story-meta.spec.ts` - 3 passed, 0 failed; `npx vitest run schematics/tests/build.spec.ts` after `build:lib` + `build:schematics` - 4 passed, 0 failed (the 4 are part of the 23).
