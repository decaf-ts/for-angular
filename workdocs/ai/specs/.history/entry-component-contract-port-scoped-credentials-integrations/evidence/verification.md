# Verification — entry component contract port, harness-ui slice (scoped credentials and integrations)

Reviewer run: 2026-12-16. Repository `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`,
branch `newForAngularMigrations`. Reviewed commits `c47e515e` (S1), `3bc56f6c` (S2) and `96a264b8`
(S3) against base `ee9a48af3f6d5b1aaec65d3677381ed1ce6836f1`, plus the uncommitted working-tree
state of the spec's files. No screenshot was produced, stored or indexed (`POLICY.md`, 2026-12-16).

Verdict: **CHANGES REQUESTED - 2 blocking findings** on the first pass; both fixed in review
round 1 and re-verified at committed HEAD `7e6c379c` -> **APPROVED**.

## Review round 1 (incremental)

Commits on top of `96a264b8`: `8eed55ff` (README provider bound + REPORT round note), `5125ab06`
(chore: commits the shared roadmap/inventory state), `7e6c379c` (evidence gate rerun table).
The sibling commits `51c5e402` and `3d352191` (workspace picker) sit in between and are out of
scope.

Re-verification at a clean worktree of `7e6c379c` (`git worktree add --detach /tmp/spec-head2
7e6c379c`, `node_modules` symlinked, removed after the run; the shared checkout was again
transiently broken by a sibling move - the agent-studio flat files this time - so the gates had to
run outside it):

| Gate | Command | Result |
| --- | --- | --- |
| Contract (state) | `node .../check-scoped-credentials-integrations-contract.mjs` | `rows 11 and 12 assigned to this spec`, exit 0 |
| Contract (gate) | `node .../check-scoped-credentials-integrations-contract.mjs --contract` | `rows 11 and 12 assigned to this spec, contract green`, exit 0 |
| Parent roadmap | `node .../check-roadmap.mjs` / `--contract` | `173 rows, 48 ported, 70 pending, 3 done, 15 in spec, 37 excluded` / `..., contract green`, exit 0 |
| Scoped lib unit | `npm run test:fast -- --include='**/harness-scoped-*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-integrations*.spec.ts' --include='**/harness-workspaces-page*.spec.ts'` | `Test Files 11 passed (11)`, `Tests 124 passed (124)`, exit 0 (7.68 s) |
| Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |

B2 closed: `grep -rn "63" src/harness-ui/projects/harness-scoped-credentials/README.md
src/harness-ui/projects/harness-scoped-integrations/README.md` prints nothing (exit 1); both
`maxProviderLength` rows and the integrations validation note now say `120`, matching
`MAX_PROVIDER_LENGTH = 120` and `[attr.maxlength]="maxProviderLength"`.

B1 closed: rows 11 and 12 read `in spec entry-component-contract-port-scoped-credentials-integrations`
in `roadmap.md` and `evidence/inventory.tsv` at HEAD; the spec gate and the parent gate are green at
the committed tree.

The single chore commit `5125ab06` also carries the sibling planners' assignments (rows 4-13 and
76-81): judged acceptable. `roadmap.md` and `inventory.tsv` are one shared pair of files read by
every sibling gate; committing only rows 11-12 would leave those gates red at HEAD. The commit
message names the scope and `REPORT.md` records the deviation for the owner, so the cross-spec
content is disclosed rather than smuggled. Scope of this review stays the two rows of this spec;
each sibling assignment is its own spec's responsibility to verify.

After the re-verification the sibling agent-editor slice committed `a8956549` on top. It touches
`src/harness-ui/public-api.ts` only outside this spec's export lines (checked at HEAD) and leaves
rows 11-12 `in spec`; the spec contract gate at `a8956549` still prints `rows 11 and 12 assigned to
this spec, contract green`. The approval therefore carries to the newest head for this spec's
files.

## Why the gates ran in a temporary worktree

The shared checkout is mid-move for sibling row 13 (`HarnessWorkspacePickerComponent`): the flat
`src/harness-ui/projects/harness-workspace-picker.component.ts` is staged deleted, the folder files
are untracked, and `harness-project-settings.component.ts`, `harness-projects-page.component.ts`
and `public-api.ts` are modified. The scoped gate in the checkout therefore fails to compile:

```
npm run test:fast -- --include='**/harness-scoped-*.spec.ts' ...
ERROR Could not resolve "./harness-workspace-picker.component"
  src/harness-ui/projects/harness-project-settings.component.ts:8:48
ERROR Could not resolve "./projects/harness-workspace-picker.component"
  src/harness-ui/public-api.ts:33:48
```

That failure belongs to the sibling slice and is not judged here. To measure this spec at its
committed head, gates ran in a detached worktree of `96a264b8` with `node_modules` symlinked:

```
git worktree add --detach /tmp/spec-head 96a264b8
ln -s <repo>/node_modules /tmp/spec-head/node_modules
```

The worktree was removed after the run. During the review the sibling row-13 implementer committed
`51c5e402` on top of `96a264b8`; after that commit the scoped gate rerun in the working tree is
green again (`11 files / 124 tests`, contract gate `rows 11 and 12 assigned to this spec`, exit 0).
The committed state of this spec's roadmap rows is unchanged by that commit (B1).

## Gates at the reviewed head

| # | Gate | Command | Result |
| --- | --- | --- | --- |
| 1 | Scoped lib unit | `npm run test:fast -- --include='**/harness-scoped-*.spec.ts' --include='**/harness-project-settings*.spec.ts' --include='**/harness-integrations*.spec.ts' --include='**/harness-workspaces-page*.spec.ts'` | `Test Files 11 passed (11)`, `Tests 124 passed (124)`, exit 0 (8.43 s) |
| 2 | App unit | `npm run test:app` | `Test Files 75 passed (75)`, `Tests 439 passed (439)`, exit 0 (28.00 s) |
| 3 | Lint | `rtk proxy npm run lint` | `All files pass linting.`, exit 0 |
| 4 | Spec typecheck | `npx tsc -p tsconfig.spec.json --noEmit` | `TypeScript: No errors found`, exit 0 |
| 5 | Lib typecheck | `npx tsc -p tsconfig.lib.json --noEmit --sourceMap` | `TypeScript: No errors found`, exit 0 |
| 6 | Spec contract (state) | `node .../check-scoped-credentials-integrations-contract.mjs` | **FAIL at committed HEAD**, see B1 |
| 7 | Spec contract (gate) | `node .../check-scoped-credentials-integrations-contract.mjs --contract` | **FAIL at committed HEAD**, see B1; in the working tree: `check-scoped-credentials-integrations-contract: rows 11 and 12 assigned to this spec, contract green`, exit 0 |
| 8 | Parent roadmap | `node .../check-roadmap.mjs` | `check-roadmap: 173 rows, 48 ported, 84 pending, 3 done, 1 in spec, 37 excluded`, exit 0 |
| 8b | Parent roadmap contract | `node .../check-roadmap.mjs --contract` | `... contract green`, exit 0 |

Per-file scoped counts match the evidence index: credentials 22, integrations 21, panel contrast 11,
credentials stories 3, integrations stories 3, project settings 18 + stories 2, integrations page
13 + stories 2, workspaces page 26 + stories 3 = 124.

## Blocking findings

### B1 - Roadmap rows 11 and 12 are not committed; the spec contract gate is red at HEAD

Command (clean `96a264b8` worktree):

```
node workdocs/ai/specs/features/entry-component-contract-port-scoped-credentials-integrations/check-scoped-credentials-integrations-contract.mjs
```

Output:

```
ERROR roadmap row 11 status is 'pending', expected 'in spec entry-component-contract-port-scoped-credentials-integrations'
ERROR roadmap row 11 spec is '', expected this spec
ERROR inventory row 11 status is 'pending', expected 'in spec entry-component-contract-port-scoped-credentials-integrations'
ERROR roadmap row 12 status is 'pending', expected 'in spec entry-component-contract-port-scoped-credentials-integrations'
ERROR roadmap row 12 spec is '', expected this spec
ERROR inventory row 12 status is 'pending', expected 'in spec entry-component-contract-port-scoped-credentials-integrations'

check-scoped-credentials-integrations-contract: 6 error(s)
exit=1
```

Required: the same command exits 0 with `rows 11 and 12 assigned to this spec` (C1, C11, C24), and
`git log -S 'in spec entry-component-contract-port-scoped-credentials-integrations'` finds the
assignment in a commit. It finds none:

```
git log --oneline -S 'in spec entry-component-contract-port-scoped-credentials-integrations' -- workdocs/ai/specs/features/entry-component-contract-port-program/roadmap.md workdocs/ai/specs/features/entry-component-contract-port-program/evidence/inventory.tsv
(no output)
```

The rows 11-12 assignment exists only as uncommitted edits in the working tree (concurrent with
sibling assignments for rows 5-10, 76-79 and, at the time, row 13 - all out of scope). The S3 commit
`96a264b8` claims to close the slice but carries no roadmap change, and the sibling commit
`51c5e402` that landed during the review does not carry it either: at both committed heads
`git show HEAD:.../roadmap.md | grep '^| 1[12] '` prints `pending`. A checkout at HEAD fails the
spec's own gate. Fix: commit only the rows 11-12 lines of `roadmap.md` and
`evidence/inventory.tsv` (the sibling rows stay untouched), then rerun gates 6 and 7.

### B2 - Both new READMEs document the provider bound as 63 characters, the code uses 120

Command:

```
grep -rn "63\|120" src/harness-ui/projects/harness-scoped-credentials/README.md src/harness-ui/projects/harness-scoped-integrations/README.md
```

Output:

```
src/harness-ui/projects/harness-scoped-credentials/README.md:44:| `maxProviderLength` | `63` | `MAX_PROVIDER_LENGTH` bound carried by the provider input. |
src/harness-ui/projects/harness-scoped-credentials/README.md:79:2. key format via `isValidCredentialKey` (120-character bound included) →
src/harness-ui/projects/harness-scoped-integrations/README.md:46:| `maxProviderLength` | `63` | `MAX_PROVIDER_LENGTH` bound carried by the provider input. |
src/harness-ui/projects/harness-scoped-integrations/README.md:86:2. `isValidProvider` format check (63-character bound included) →
```

The actual constant and input bound:

```
src/harness-ui/projects/scoping-validation.ts:8:export const MAX_PROVIDER_LENGTH = 120;
```

and both templates bind `[attr.maxlength]="maxProviderLength"`. C9/C17 require the README to
document the validation rules and limits; 63 is wrong. Fix: state 120 in both READMEs (the
`MAX_CREDENTIAL_KEY_LENGTH` 120 lines are correct).

## Checks

S1 (credentials): C1-C10 pass on the code and gates, except C9 carries B2. S2 (integrations):
C11-C18 pass, except C17 carries B2. S3: C19, C20, C21, C22, C25, C26 pass; C23 is accurate for
the implemented code but its gate table labels the contract rows "at the reviewed HEAD" while they
were green only with the uncommitted roadmap rows (part of B1); C24 fails at committed HEAD (B1).

Evidence inspected per check, not only exit codes:

- C1/C11: six artifacts per folder exist; flat files gone; `public-api.ts` exports both from the
  folder paths; no remaining flat-path importer anywhere in `src` or `workdocs`.
- C2/C12: `templateUrl`/`styleUrl` only; `.scss` is `:host { display: block; }`; no `host` metadata.
- C3/C12: selectors, three inputs with defaults, no outputs, `OnPush`, every signal/helper and the
  `../scoping-validation` import are unchanged; the added null-`scopeId` integrations test covers
  the AC-12 branch.
- C4/C13: theme key lists match exactly 26/27 + the four `sourceTone` keys; the specs walk every
  slot through DOM class lists taken from the theme constant, and every tone (including
  `unresolved`) is asserted on the rendered badge's `classList` for its `data-source` row.
- C5/C13: zero hex, `color-mix`, `rgb()`/`hsl()` (palette) in the four own files; no relative
  `src/lib` import.
- C6/C14: contract gate confirms 20/19 testids (19/18 + `credential-form` /
  `integration-binding-form`), `data-source`, `data-scope-kind`, `aria-busy`, `role="alert"`,
  `role="status"`, `role="list"`, and the integrations `datalist`.
- C7/C15: old 17/14 behavior assertions are byte-identical in the new specs (diff shows insertions
  only); the new tests add theme/source-tone/dark/IDecaf surface plus the integrations null-scope
  and never-rendered-resolved-secret probes.
- C8/C16: `@Dynamic()`, `IDecafComponent`, generated `uid`, `elementClass` joining caller classes,
  dark effect with `AngularEngineKeys.DARK_PALETTE_CLASS` inside `untracked`.
- C19: token block, integrations-page subtitle block and pre-fix rejection tests unchanged; the
  two component blocks read the new `theme.ts` files and keep the AA pairing, `text-error-*` and
  four tone families with `dark:` counterparts.
- C20: app projects page spec changed only in its two import paths; both tags still render.
- C21: both stories untouched (no `src/stories` diff), nine exports each, closing `Dark mode`;
  story specs green.
- C22: entry README names both components additively and keeps the inline-parity sentence.
- C25/C26: gate table above.

## Code-reviewer pass

Universal and TypeScript checklists: no security finding (no interpolation into queries/shell, no
secret literal; the never-rendered-secret rule is tested; testids/docs unchanged), no async hazard
added (same `takeUntilDestroyed` pipeline), no resource leak, error paths preserved (secondary
lookups `catchError`, direct lookup surfaces the banner). TypeScript: no `any`, no non-null
assertion in production code, `as const satisfies` theme, typed unions. No finding beyond B2.

Notes, non-blocking:

- The integrations checkbox keeps `accent-primary-500` inline with no `dark:` counterpart; the
  remaining colour classes are paired. No rendered defect was proved; the analog also leaves solid
  fills (`text-white`) unpaired.
- `theme.button` repeats `dark:bg-primary-500` (same as light). Harmless.
- `workspaceIdOfProject()` is dead code kept from the base; not introduced by this change.
- Inherited `<li>` reuse the `rowMeta` slot (flagged deviation): rendered spacing 0.375rem vs the
  old 0.4rem; behaviour and DOM contract intact.
- `sourceOf` narrowed to `BindingScopeType | 'unresolved'` (flagged deviation): the union is the
  true value set, no caller outside the templates, JSDoc updated.
- The credentials app-spec submits moved in S1 (flagged deviation): confirmed, and required for the
  S1 app gate since the old class hook disappears in that commit.

## Live scenario (prose only, no screenshot)

Storybook already running on `localhost:6006` was reused:

- `Components/Harness/Scoped Credentials` default: three rows (`GITHUB_TOKEN` workspace,
  `JIRA_TOKEN` project, `OPENAI_API_KEY` organization); badges render `data-source` and the
  `dcf-harness-credentials__source` slot plus the matching tone classes from `theme.ts`.
- Its `Dark mode` story: `dcf-palette-dark` on `documentElement`, section background
  `oklab(... / 0.03)` (white/3%), text `rgb(255,255,255)`, subtitle gray-400, badges tinted.
- `Validation error`: add form open through `credential-form`, `A credential key is required.` in
  `credential-form-error`.
- `Components/Harness/Scoped Integrations` default: `github` project override and `jira`
  organization inheritance with their tones; add form through `integration-binding-form` with eight
  `datalist` options; submitting empty shows `A provider id is required.`; remove opens the inline
  confirmation with `role="alert"`, `aria-live="polite"` and the translated question.
- Its `Dark mode` story: dark class, white/3% surface, white text, tinted badges.

Remaining state stories (no-scope, loading, error, empty, workspace scope) could not be re-walked
after the first stories: the shared Storybook re-imports the story module from the working tree and
now fails with `Failed to fetch dynamically imported module: .../harness-scoped-credentials.stories.ts`,
caused by the sibling row-13 file move mid-flight, not by this spec. Those states are covered by the
green deterministic specs (empty, null scope, loading, error/retry, workspace scope, validation) at
the reviewed head. No console error came from either component while it rendered.

## Decisions judged

- Two rows in one spec: twins with disjoint product folders, shared files edited sequentially -
  accepted; roadmap allowance satisfied.
- Folder moves vs flat `theme.ts`: matches every delivered harness-ui slice and the component
  skill - accepted.
- Additive form testids vs editing the app spec to new classes: a testid is the stable query
  contract, the app spec still proves the submit gesture - accepted.
- Re-pointing the panel-contrast spec: keeps the SAA-3707 AA proof, token/page/pre-fix blocks
  unchanged - accepted.
- Implementer deviations (union return, `rowMeta` reuse, checkbox focus inline, consolidated JSDoc,
  S1 app-spec move): all verified above; none changes behavior or the public surface.

## Tokens

- reviewer: not available
