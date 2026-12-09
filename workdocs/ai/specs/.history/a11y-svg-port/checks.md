# A11y and SVG sanitization port checks

Build: `npx ng build lib`; `npx ng lint lib`; `npx tsc -p tsconfig.app.json --noEmit`
Plan: `.specs/features/a11y-svg-port/plan.md`

<The ng unit-test builder prints only a summary, so every proof is a lone command judged by its exit code; each spec file must contain the tests named in the check.>

16 checks in 3 slices · 1 one-way door · 0 open

## Checks

### S1 - SVG cannot link or load outside itself

**C1** - `sanitizeSvg` removes `href` / `xlink:href` not starting with `#`: absolute external address, `//host/x`, `/local.svg` removed; `#grad1` and `  #grad1` kept (AC 1)
Proof: `npx ng test app --watch=false --include='**/media.service.spec.ts'`

**C2** - `<use xlink:href="#sym">` and `<a href="#top">` keep the attribute after sanitising (AC 2)
Proof: `npx ng test app --watch=false --include='**/media.service.spec.ts'`

**C3** - `loadSvg` fetches nothing and emits empty SafeHtml for `\\host/a.svg` and `//host/a.svg`, and fetches `/assets/a.svg`, `assets/a.svg` and an absolute https address (AC 3)
Proof: `npx ng test app --watch=false --include='**/media.service.spec.ts'`

### S2 - Keyboard and screen-reader semantics

**C4** - Modal expand button `aria-label` is the expand text while collapsed and the collapse text while expanded; `component.modal.buttons.collapse` exists in `en.json` and `pt.json` (AC 4)
Proof: `npx ng test app --watch=false --include='**/modal.component.spec.ts'`

**C5** - Modal-confirm code message has an id; the code input has `aria-describedby` equal to it; the confirm button has it only when a confirm code is required (AC 5)
Proof: `npx ng test app --watch=false --include='**/modal-confirm.component.spec.ts'`

**C6** - Modal-confirm code input has no `outline: none !important` and defines a `:focus-visible` 2px outline in the primary variable, offset 2px (AC 6)
Proof: `npx ng test app --watch=false --include='**/modal-confirm.component.spec.ts'`
Proof: walk - focus the code input with Tab and read the computed outline

**C7** - File-upload drop area is `role="group"` with `aria-label`, has no `role="button"`, `tabindex` or keydown handler; the select button is the only control; the error span is `role="alert"` (AC 7)
Proof: `npx ng test app --watch=false --include='**/file-upload.component.spec.ts'`

**C8** - A list of 3 items renders no `id` repeated by the list-item template (the list host/`ion-list` duplicate is tracked in BUG-11-11-2026-01, out of scope), and the actions wrapper has class `dcf-actions` (AC 8)
Proof: `npx ng test app --watch=false --include='**/list-item.component.spec.ts'`

**C9** - Filter input has `aria-label` from the locale search key (AC 9)
Proof: `npx ng test app --watch=false --include='**/filter.component.spec.ts'`

**C10** - Filter with the dropdown open and no suggestions shows the no-suggestions text inside a `role="status"` element with class `sr-only`, outside the listbox; with suggestions the element is present and empty (AC 9)
Proof: `npx ng test app --watch=false --include='**/filter.component.spec.ts'`

**C11** - `ion-select` has `aria-required` true when required, absent or false otherwise, and no Angular `RequiredValidator` is activated (AC 10)
Proof: `npx ng test app --watch=false --include='**/select.component.spec.ts'`

### S3 - Recorded items

**C12** - The ticket history file lists items 1, 2 (other hosts), 5, 7, 10, 11, 12 each with a one-line reason (AC 11)
Proof: `grep -c "^| *\(1\|2\|5\|7\|10\|11\|12\) " workdocs/ai/artifacts/.history/TICKET-06-11-2026-01-port-for-angular-accessibility-and-svg-s.md`

**C13** - Every key this change adds is present in `en.json` and `pt.json`, none hardcoded; five older pt omissions (`errors.date`, `errors.step`, `errors.list`, `errors.enum`, `demo.title`) pre-exist and are not this change's (rule of the port)
Proof: `node -e "const e=require('./src/assets/i18n/en.json'),p=require('./src/assets/i18n/pt.json');const f=(o,k='')=>Object.entries(o).flatMap(([a,b])=>typeof b==='object'?f(b,k+a+'.'):[k+a]);const a=f(e),b=new Set(f(p));const m=a.filter(x=>!b.has(x));const old=['errors.date','errors.step','errors.list','errors.enum','demo.title'];const n=m.filter(x=>!old.includes(x));if(n.length){console.log(n);process.exit(1)}"`

**C14** - A class used by more than one component is declared once in `src/assets/theme/utils/a11y.scss`, not copied into component scss (user rule)
Proof: walk - diff shows no rule declared in two component scss files

**C15** - Full unit suite stays green (no regression)
Proof: `npx ng test app --watch=false`

**C16** - Every changed screen still opens from the nav (modal, list, filter, file-upload demos)
Proof: walk - open each demo route in the browser and exercise the control

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| href values (5) | external C1 · `//host` C1 · `/local.svg` C1 · `#grad1` C1 · `  #grad1` C1 | - |
| loadSvg paths (5) | `\\host/a.svg` C3 · `//host/a.svg` C3 · `/assets/a.svg` C3 · `assets/a.svg` C3 · absolute https C3 | - |
| ticket items applied (6) | 14 C1/C2 · 13 C3 · 3 C4 · 4 C5/C6 · 6 C7 · 8 C8 · 9 C9/C10 · 2(select) C11 | - |
| ticket items recorded (7) | item 1 C12 · item 2 C12 · item 5 C12 · item 7 C12 · item 10 C12 · item 11 C12 · item 12 C12 | - |

## Swept

- validation: C1, C3
- failure modes: C3 (nothing fetched, empty output)
- idempotency: n/a - markup and attributes only
- authorization: n/a - no caller identity involved
- concurrency: n/a - no shared state
- data lifecycle: n/a - nothing stored
- dependency failure: C3 (HttpClient absent already returns empty, existing)
- state transitions: C4 (collapsed/expanded label), C10 (open with/without results)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** item 13 = rule A: "Faz A, fica por risco do usuario usar"; plan approved with that answer
- **Dispatched:** Terra build + fix1 + fix2 returned; Luna browser reviews (app, storybook, C6 re-review) returned; Verifier: dispatched at HEAD 33fd5d6
- **Boundary:** none
- **Abandoned:** none. C15 note: under machine load 85-127 (another session's Playwright jobs) the full suite times out in 6 unrelated specs (DemoModel, card, container, empty-state, modal-helpers, header: barrel-import tests); each passes alone (17/44/15/14/9/26 tests) and an earlier full run at normal load had 2080 passed, 0 failed
- **Walked:** Luna in Storybook (port 6010): C4,C5,C6(after fix),C7,C9,C10,C11,C16, pt labels PASS; app dashboard/categories SVGs PASS; C14: new classes only in component themes plus Tailwind sr-only, no shared custom class was needed
