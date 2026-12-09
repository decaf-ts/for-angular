# Lib dropdown and select checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/components/{dropdown,form-elements/select}/**/*.spec.ts'`

**Approved**: 2026-11-12 - user: "Corrigir o dropdown na lib (Recomendado)" and "Sim, mesma rodada (Recomendado)" (select)

## Intent

Two root-lib components block the upstream-112026 entries under series rule 16 (AD-015, AD-020). `ngx-decaf-dropdown` renders `role="menu"` but its items are plain buttons without `role="menuitem"`, focus does not enter the menu when it opens, there is no arrow-key navigation and focus does not return to the trigger; the kanban move menu (AD-016) needs all of that. `ngx-decaf-select` binds `aria-describedby` only to its own error id, so a caller cannot describe the control (scrum sprint selector status text), and it keeps showing the value the user picked when the host does not accept it, so it cannot be used as a controlled control (scrum sprint choice and assignment, AD-012). Both are fixed additively in the lib: existing consumers (the language toggle uses the dropdown; many forms use the select) keep their current behaviour, proven by their existing specs staying green unchanged. Both components are also exported from the package root (AD-019, done in the kanban worktree, repeated here identically). No other lib file changes.

## Checks

**C1** - The package root exports the dropdown and its item (AD-019)
Proof: `grep -q "export \* from './dropdown/dropdown.component';" src/lib/components/index.ts && grep -q "export \* from './dropdown/item/dropdown-item.component';" src/lib/components/index.ts`

**C2** - Dropdown items are menu items and the menu is named or labelled by its trigger when the caller provides it
Proof: run unit | ✓ DcfDropdownComponent > accessibility > renders each item with role menuitem inside the role menu container
Proof: run unit | ✓ DcfDropdownComponent > accessibility > applies the ariaLabel or ariaLabelledBy input to the menu

**C3** - Opening moves focus to the first enabled item; ArrowDown, ArrowUp, Home and End move focus between enabled items with wrap; only the focused item is in the tab order
Proof: run unit | ✓ DcfDropdownComponent > keyboard > focuses the first enabled item when the menu opens
Proof: run unit | ✓ DcfDropdownComponent > keyboard > moves focus with ArrowDown, ArrowUp, Home and End, wrapping and skipping disabled items
Proof: run unit | ✓ DcfDropdownComponent > keyboard > keeps a roving tabindex with only the focused item at tabindex 0

**C4** - Choosing an item, Escape and an outside click close the menu (closeEvent) and focus returns to the element that had focus before opening; Tab closes without trapping
Proof: run unit | ✓ DcfDropdownComponent > closing > returns focus to the trigger after a choice, Escape or outside click
Proof: run unit | ✓ DcfDropdownComponent > closing > closes on Tab and lets focus move on

**C5** - Existing dropdown consumers keep working: the language toggle spec and the existing dropdown tests pass unchanged
Proof: run unit | ✓ DcfDropdownComponent > keeps the existing open, close and item click behaviour
Proof: `git diff --quiet HEAD~0 -- src/lib/components/utils/lang-toggle && NO_COLOR=1 npx ng test app --watch=false --include='**/lang-toggle/**/*.spec.ts'`

**C6** - Select forwards a caller `ariaDescribedBy` to the control, merged with its own error id when an error shows
Proof: run unit | ✓ DcfSelectComponent > accessibility > forwards ariaDescribedBy to the select and merges it with the error id

**C7** - Select supports a controlled mode: with `controlled` true a user change emits the requested value but the control keeps showing the host value until the host changes it; with `controlled` false (default) behaviour is unchanged
Proof: run unit | ✓ DcfSelectComponent > controlled > emits the requested value and restores the host value when the host does not change it
Proof: run unit | ✓ DcfSelectComponent > controlled > shows the new value when the host accepts it
Proof: run unit | ✓ DcfSelectComponent > controlled > keeps the uncontrolled default behaviour unchanged

**C8** - Docs and stories: both READMEs document the new inputs and the keyboard contract; the dropdown and select stories show the keyboard menu and the controlled select
Proof: `grep -qi "menuitem" src/lib/components/dropdown/README.md && grep -qi "Arrow" src/lib/components/dropdown/README.md && grep -q "ariaDescribedBy" src/lib/components/form-elements/select/README.md && grep -qi "controlled" src/lib/components/form-elements/select/README.md && grep -qi "controlled" src/stories/select.stories.ts`

**C9** - Nothing else in the lib changes and the full suite passes
Proof: `test -z "$(git diff --name-only HEAD -- src/lib | grep -vE '^src/lib/components/(index\.ts|dropdown/|form-elements/select/)')"`
Proof: `NO_COLOR=1 npx ng test app --watch=false`

**C10** - Controlled mode holds with a bound form control on both branches: the FormControl, the DOM and the emitted value agree (host value kept, change requested), and the ion-branch test really sets the requested value before dispatching (Verifier findings 1, 2)
Proof: run unit | ✓ DcfSelectComponent > controlled > keeps the FormControl and the DOM on the host value when bound to a form group on the native and ion branches
Proof: run unit | ✓ DcfSelectComponent > controlled > restores the ion select after it was set to the requested value

**C11** - ArrowUp with no item focused lands on the last enabled item, ArrowDown on the first (finding 3)
Proof: run unit | ✓ DcfDropdownComponent > keyboard > moves to the last item with ArrowUp and the first with ArrowDown when the container has focus

**C12** - `ariaLabelledBy` is forwarded and the existing open, close and item-click behaviour is proven (findings 4, 5)
Proof: run unit | ✓ DcfDropdownComponent > accessibility > forwards ariaLabelledBy to the menu
Proof: run unit | ✓ DcfDropdownComponent > opens on isOpen, closes on choice and emits the item click

**C13** - Only one dropdown menu is open at a time: a mousedown on another dropdown's toggle closes the first menu; only the dropdown's own toggle is exempt from the outside-click close (kanban finding 8)
Proof: run unit | ✓ DcfDropdownComponent > closing > closes the open menu when another dropdown trigger is pressed and keeps its own toggle exempt

**C14** - The consumers' open/close contract stays intact: the lang-toggle and the kanban card menu still toggle with their own trigger (the lang-toggle and kanban card specs stay unchanged and green)
Proof: `git diff --quiet HEAD -- src/lib/components/utils/lang-toggle src/kanban && NO_COLOR=1 npx ng test app --watch=false --include='**/lang-toggle/**/*.spec.ts'`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| dropdown gaps (4) | menuitem C2 · focus on open C3 · arrows C3 · focus return C4 | - |
| select gaps (2) | aria-describedby C6 · controlled value C7 | - |
| consumers (2) | lang-toggle C5 · forms C9 | - |

## Swept

- validation: n/a - no user data is validated by these controls
- failure modes: n/a - no I/O
- idempotency: C7 (host keeps the value)
- authorization: n/a - client components
- concurrency: n/a - synchronous UI state
- data lifecycle: C7 (host owns the value)
- dependency failure: n/a - no remote dependency
- state transitions: C3 C4 (open, navigate, close)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** Codex Luna (gpt-6-luna, high) 2026-11-12 in worktree `.claude/worktrees/lib` (branch `wt/lib`)
- **Boundary:** none yet
- **Abandoned:** none
- **Walked:** n/a - no capture binds
