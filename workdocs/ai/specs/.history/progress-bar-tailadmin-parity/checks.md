# Progress bar — TailAdmin parity, gradient and palette inputs checks

Build: `npx tsc -p tsconfig.spec.json --noEmit`; `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`; `rtk proxy npm run lint`; `npm run storybook:build`
Run unit: `npm run test:fast -- --include='lib/components/progress/progress.component.spec.ts'`
Plan: `workdocs/ai/specs/features/progress-bar-tailadmin-parity/plan.md`

Reference for every visual check: `https://angular-demo.tailadmin.com/progress-bar` and
`workdocs/ai/reports/tailadmin-progressbar/progress-bar.png` (owner-supplied print, git-ignored; the
captured DOM is in `evidence/REFERENCE.md`). Per `POLICY.md` (2026-12-16) no screenshot is produced,
committed or demanded: the browser proof is judged against that URL and print and noted verbally.

18 checks in 3 slices · 3 one-way doors · 0 open, of which 0 block

Run-unit gotcha, measured at the base commit: the spec prints one line per file, not per test; every
unit proof below reads the `✓ for-angular-app src/lib/components/progress/progress.component.spec.ts`
line, and the specific test behind each claim is named in the claim's criterion.

## Checks

### S1 - Reference parity in the existing component

**C1** - With no `gradient` and no `palette`, the bar renders today's default (`h-2`, `rounded-full`, `bg-gray-200 dark:bg-gray-700`, `bg-primary-500`) and the nine baseline tests keep passing (AC 1)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts

**C2** - `labelPosition="outside"` renders `40%`, `70%` and `30%` for 40/100, 7/10 and 30/100 at the right of the track in the `percentLabel` slot (AC 2)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts

**C3** - `labelPosition="inside"` renders the rounded percent white and centered inside the fill, and indeterminate renders no percent in either position (AC 3)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts

**C4** - `size` exposes five values mapping to `h-1.5`, `h-2`, `h-3`, `h-4`, `h-5`, defaults to `default` (`h-2`), and each renders through the DOM (AC 4)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts

**C5** - `gradient` true renders `bg-linear-to-r from-primary-500 to-primary-700`; false renders `bg-primary-500` and no gradient utility (AC 5)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts

**C6** - The progressbar exposes `aria-valuetext` equal to the rounded percent when determinate and omits it when indeterminate, keeping role, min `0`, resolved max and determinate now (AC 6)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts

**C7** - The white inner label reaches 4.5:1 on both gradient stops: `#5b2ecc` measures 7.77:1 on white and `primary-700` is darker, in both palettes (AC 7)
Proof: walk - read the gradient slot `from-primary-500 to-primary-700` and compute the WCAG ratio for `#5b2ecc` against `#ffffff` (7.77:1); `primary-700` mixes the same base with black, so its ratio is higher

**C8** - The rendered layout matches the reference composition (bar row, outside/inside percent positions, five track heights, gradient) in the Storybook dev server, light and dark (AC 2, 3, 4, 5)
Proof: browser - open the new stories in the existing Storybook dev server and compare each against `https://angular-demo.tailadmin.com/progress-bar` and the print; record the result verbally in `REPORT.md` (no screenshot, `POLICY.md`)

### S2 - The palette input

**C9** - The first entry in declaration order whose rule matches the rounded percent wins, and each of `<`, `>`, `<=`, `>=` matches at its boundary (AC 8, 9)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts

**C10** - An unparsable rule is skipped without throwing and later entries still evaluate (AC 10)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts

**C11** - An empty palette and a palette with no match both keep the default fill (AC 8)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts

**C12** - A hex colour (`#rgb`, `#rrggbb`, `#rrggbbaa`) renders as an inline background-color; a non-hex value renders as fill class tokens with no default colour or gradient, so exactly one colour source renders (AC 11)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts

**C13** - Palette resolution leaves indeterminate unchanged and the README states the class/`dark:` and hex-same-palette behaviour (AC 12)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts
Proof: walk - open `src/lib/components/progress/README.md` and read the palette section against AC 12

### S3 - Theme, story, docs and evidence

**C14** - Every new class string lives in `progressTheme`/`progressSizes`; the template binds no literal utility class; the theme contract test walks every slot and every size key (AC 13)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts
Proof: walk - open `progress.component.html` and confirm every `[class]` binding reads a theme member

**C15** - The stories `LabelOutside`, `LabelInside`, `Sizes`, `Gradient` and `Palette` exist with the new controls, and the dark-mode story reaches the new variants (AC 14)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts
Proof: walk - open `src/stories/progress.stories.ts` and the Storybook ids `for-angular-progress--label-outside`, `--label-inside`, `--sizes`, `--gradient`, `--palette`

**C16** - The README documents the four inputs, rule grammar, first-match precedence, percent scale, hex/class application, dark caveat and compatibility (AC 15)
Proof: walk - open `src/lib/components/progress/README.md` against AC 15

**C17** - The delivery records the reference URL and print path in `checks.md` and `REPORT.md` and adds no screenshot (AC 16)
Proof: walk - open this file's reference line and `REPORT.md` `## Reference`; both carry `https://angular-demo.tailadmin.com/progress-bar` and `workdocs/ai/reports/tailadmin-progressbar/progress-bar.png`, and `git status` lists no image

**C18** - The scoped gates are green at the reviewed head, and the existing contracts hold: clamping, indeterminate `aria-valuenow` absence, dark host class, `IDecafComponent` signals and barrel exports (AC 17, 18)
Proof: run unit | ✓ for-angular-app src/lib/components/progress/progress.component.spec.ts
Proof: browser - run the `Build:` line commands at `HEAD` (both tsc projects, lint, Storybook build) and read their exit codes

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| reference variants (4) | default C1 · label outside C2 · label inside C3 · multiple sizes C4 | - |
| `labelPosition` values (3) | above C1 · outside C2 · inside C3 | - |
| `size` values (5) | small C4 · default C4 · medium C4 · large C4 · xlarge C4 (table-driven over 5) | - |
| gradient states (2) | false C5 · true C5 | - |
| palette operators (4) | `<` C9 · `>` C9 · `<=` C9 · `>=` C9 | - |
| palette outcomes (5) | first match C9 · later match loses C9 · no match C11 · empty C11 · unparsable C10 | - |
| colour kinds (2) | hex C12 · class C12 | - |
| determinate/indeterminate (2) | determinate C3, C13 · indeterminate C3, C13 | - |
| a11y members (5) | role C6 · valuemin C6 · valuemax C6 · valuenow C6 · valuetext C6 | - |
| theme slots (10) | base C14 · label C1 · row C14 · track C1 · fill C1 · fillColor C1 · gradient C5 · indeterminate C13 · percentLabel C2 · innerLabel C3 | - |
| `progressSizes` record (5) | small C4 · default C4 · medium C4 · large C4 · xlarge C4 | - |
| story ids (5) | label-outside C15 · label-inside C15 · sizes C15 · gradient C15 · palette C15 | - |
| baseline regressions (1) | whole suite file (9 tests) C1, C18 | - |

## Swept

- validation: C10 (unparsable rules), C12 (hex classification) - invalid input never throws and never leaves the fill colourless
- failure modes: n/a - presentational component, no I/O and no async path
- idempotency: n/a - pure render of inputs
- authorization: n/a - no data access
- concurrency: n/a - signals, no shared mutable state
- data lifecycle: n/a - persists nothing
- dependency failure: n/a - no external calls
- state transitions: C1, C13 (determinate/indeterminate, palette match/no-match)
- observability: n/a - no logging requirement in this slice

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none - the planner wrote `evidence/PROPOSALS.md` itself (subagent entry rule)
- **Boundary:** none yet
- **Abandoned:** none
- **Walked:** none yet
