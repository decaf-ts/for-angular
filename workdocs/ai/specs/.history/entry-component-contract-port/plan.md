# Entry component contract port — slice 1: harness file preview and rewind confirm

**Approved**: 2026-12-16 - user: "antes de vc seguir para implementar, vai ter que pedir pra o o planner criar um spec usando spec-lean para criar a spec de porte dos compontes, do mais recente adicionado pra o mais antigo, checar se esse componente ja existe em @decaf-ts/for-angular, caso exista, olhar com mais atenção pra ele, pq ele pode estar parcialmente migrado já, componentes que ja atendam nosso contrato, ele marca como ported." (team mode: plan review waived; verification is the team reviewer's)

## Problem

The newest components ported into the secondary entry points do not meet the repository's own
component contract. `HarnessFilePreviewComponent` (added 2026-12-15) and
`HarnessRewindConfirmComponent` (added 2026-12-13) keep inline templates and styles, carry no
`theme.ts`, no component `README.md`, no `@Dynamic()` registration and no `IDecafComponent`
contract; the rewind dialog also carries off-palette hex values (`#0f172a`, `#0f766e`, `#475569`,
`#b91c1c`, ...). A mechanical audit of every secondary-entry component on 2026-12-16 found 125 of
173 with at least one contract gap. Nobody can tell from the repository what is already ported and
which component comes next, so each round re-decides the starting point.

When this ships, the two newest components meet every contract item, carry before/after visual
evidence, and `roadmap.md` states the order and status of all 173 entry components so the next
planner starts at row 3 without re-inventing the inventory.

## Shape

This reuses the contract pattern already implemented in `src/lib` and in the `agent` entry
(external template/styles, `theme.ts` class slots, `IDecafComponent`, README, canonical story with
the `Dark mode` closing story) and adds no new abstraction. The rules that change an outcome (file
kind classification, markdown link sanitization, dialog focus and keyboard state) stay in the
component classes and in their specs.

1. `HarnessFilePreviewComponent` (exists) -> its four inputs pick the preview kind and content -> `harness-file-preview.component.html` (new) renders markdown, code, text or image
2. `harness-file-preview.component.html` (new) -> `theme.ts` (new) supplies every Tailwind class slot; the loading branch uses `ngx-decaf-spinner` (exists)
3. `HarnessRewindConfirmComponent` (exists) -> its inputs drive open/busy/running/error/labels -> `harness-rewind-confirm.component.html` (new) renders the dialog
4. `harness-rewind-confirm.component.html` (new) -> `ngx-decaf-button` (exists) renders both actions, and `theme.ts` (new) supplies every Tailwind class slot
5. `public-api.ts` (exists) re-exports both classes from their new per-component folders; the two hosting files under `src/harness-ui/workspaces` update their import paths in the same change
6. out: Storybook and the `harness-ui` workspace screens render the same behaviour with contract artifacts

```mermaid
flowchart LR
    A["HarnessFilePreviewComponent (exists)"] --> B["harness-file-preview.component.html (new)"]
    B --> C["theme.ts (new)"]
    B --> S["ngx-decaf-spinner (exists)"]
    D["HarnessRewindConfirmComponent (exists)"] --> E["harness-rewind-confirm.component.html (new)"]
    E --> F["ngx-decaf-button (exists)"]
    E --> G["theme.ts (new)"]
    H["public-api.ts (exists)"] --> A
    H --> D
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none - selectors, inputs and outputs stay identical; only the file location and the styling source change |
| stored data | nothing to migrate - both components are stateless presentational views |
| readers | `harness-workspace-files-tab.component.ts` and `harness-workspaces-page.component.ts` update their import paths; `src/harness-ui/public-api.ts` exports the new paths; the stories import through the package entry and keep working |

Data: none - both components are stateless presentational views; no stored entity is read or written.

## Surface

None - nothing consumed outside; both selectors, every input and both outputs stay unchanged, and no route or service is added.

## Landing

None - no persisted schema, no new dependency and no public package contract changes; the moved files keep the same exported class names, and the `theme.ts` pattern already exists in `src/lib` and the `agent` entry. The harness entry README's inline-style exception is a documentation decision recorded in Assumptions for owner review, not a one-way door.

## Criteria

### S1: Roadmap and inventory (P1)

The ordered guide that tells every later planner what is done and what comes next.

**Acceptance Criteria**

1. The system SHALL list all 173 secondary-entry components in `roadmap.md`, one row each, ordered by first-added commit date newest-first, with order index, entry, component, tag, status, spec and gaps.
2. The system SHALL mark a component `ported` only when its folder carries the component `.ts`, `.html`, `.scss`, `theme.ts`, `README.md`, `.spec.ts`, a story with a dark-mode entry, `@Dynamic()`, OnPush, `IDecafComponent`/base, no relative `src/lib` import and no off-palette hex.
   - audit on 2026-12-16 → 173 rows, 48 ported, 125 pending; rows 1 and 2 are `HarnessFilePreviewComponent` and `HarnessRewindConfirmComponent`, both assigned to this spec.
3. The system SHALL mark the two components of this spec `in spec entry-component-contract-port` in both `roadmap.md` and `evidence/inventory.tsv`.
4. WHEN a row is `pending` THEN its Gaps cell SHALL name every missing artifact from the set in criterion 2.
5. WHEN a component is very large THEN the roadmap SHALL assign it a spec of its own; otherwise a spec SHALL carry at most two components that share no file except the entry `README.md` and `public-api.ts`, edited in a stated order.

### S2: HarnessFilePreviewComponent (P1)

The newest ported component reaches the component contract without changing its behavior.

**Acceptance Criteria**

6. The system SHALL move the component to `src/harness-ui/workspaces/harness-file-preview/` with `harness-file-preview.component.ts`, `.html`, `.scss`, `theme.ts`, `.spec.ts` and `README.md` in that folder, and the flat `src/harness-ui/workspaces/harness-file-preview.component.ts` SHALL be deleted.
7. The component SHALL keep its public contract: selector `ngx-decaf-harness-file-preview`; inputs `path: string`, `kind: 'markdown' | 'image' | 'text' | 'code'`, `text: string`, `imageUrl: string | null`; no outputs.
8. The component class SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline `template:` or `styles:` property.
9. The component SHALL expose `protected readonly theme: IHarnessFilePreviewTheme = harnessFilePreviewTheme` from `theme.ts`, with Tailwind class slots for surface, image, loading, pre, markdown, heading1 to heading5, list, quote, hr, link and empty; its spec SHALL assert every slot through the rendered DOM.
10. The component SHALL implement `IDecafComponent` with `className`, `uid`, `locale`, `refreshing` and `elementClass` signal properties, SHALL carry `@Dynamic()` and OnPush, and SHALL toggle `AngularEngineKeys.DARK_PALETTE_CLASS` from `NgxMediaService.isDarkModeSignal()` inside `untracked`.
11. WHEN `kind` is `image` and `imageUrl` is null THEN the component SHALL render `ngx-decaf-spinner` with `role="status"` and the translated `harness.workspaces.fileLoading` text.
12. The component SHALL keep the hook classes `harness-file-preview`, `harness-file-preview__surface`, `harness-file-preview__image`, `harness-file-preview__pre`, `harness-file-preview__empty` and `harness-file-preview__markdown`, so `harness-workspaces-page.component.spec.ts` line 190 passes unchanged.
13. The component SHALL use only palette colors: its own `.ts`, `.html`, `.scss` and `theme.ts` SHALL contain zero off-palette hex values and zero relative `src/lib` imports.
14. The component README SHALL document what it is, the four inputs, the kind classification, the markdown subset, the link policy, the loading state, the gotchas and the spec command.

### S3: HarnessRewindConfirmComponent (P1)

The rewind confirmation dialog reaches the component contract and keeps its proven keyboard behavior.

**Acceptance Criteria**

15. The system SHALL move the component to `src/harness-ui/chat/harness-rewind-confirm/` with the six artifacts of criterion 6, and the flat `src/harness-ui/chat/harness-rewind-confirm.component.ts` SHALL be deleted.
16. The component SHALL keep its public contract: selector `ngx-decaf-harness-rewind-confirm`; inputs `open`, `busy`, `running`, `error`, `messagePreview`, `titleKey`, `titleFallback`, `bodyKey`, `bodyFallback`, `confirmKey`, `confirmFallback`, `cancelKey`, `cancelFallback`; outputs `accept` and `dismiss`.
17. The component SHALL render through `templateUrl` and `styleUrl` and SHALL carry no inline `template:` or `styles:` property.
18. The component SHALL expose `protected readonly theme: IHarnessRewindConfirmTheme = harnessRewindConfirmTheme` from `theme.ts`, with Tailwind class slots for backdrop, dialog, title, body, facts, running, preview, error, actions, cancel, confirm and focus; its spec SHALL assert every slot through the rendered DOM, and the folder SHALL carry zero off-palette hex values.
19. The component SHALL implement `IDecafComponent`, `@Dynamic()` and OnPush, and SHALL toggle the dark palette as in criterion 10.
20. The action controls SHALL render through `ngx-decaf-button`, the confirm with `color="danger"`, both bound to `[disabled]="busy()"`, and one activation SHALL emit exactly one `accept` or one `dismiss`.
21. The dialog SHALL keep `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, `aria-describedby`, initial focus on Cancel, the Tab and Shift+Tab focus trap, Escape dismiss, backdrop dismiss while idle and the busy lockout.
22. The component README SHALL document the API, the focus and keyboard contract, the consumer-owned translation keys, the gotchas and the spec command.

### S4: Stories, evidence and gates (P1)

Both components are proven on the surface the owner uses, with before and after pictures.

**Acceptance Criteria**

23. The story of each component SHALL keep every input and variant covered and SHALL keep a closing `Dark mode` story that enters dark and carries the in-canvas theme toggle.
24. WHEN the template or theme changes THEN the story and its `.stories.spec.ts` SHALL be updated in the same change, and the four component/story spec files SHALL pass in one scoped run.
25. The change SHALL save before and after screenshots for each component in light and dark under `workdocs/ai/reports/entry-component-contract-port-shots/` and SHALL index each file in `evidence/index.md` with one line saying what it proves.
26. The evidence index SHALL record the scoped test, lint, spec typecheck and lib typecheck commands with their exit status at the reviewed HEAD.
27. WHEN the implementation is complete THEN `node workdocs/ai/specs/features/entry-component-contract-port/check-roadmap.mjs --contract` SHALL exit 0 and the default mode SHALL still exit 0.
28. The entry `src/harness-ui/README.md` SHALL state that the two converted screens follow the `theme.ts` contract while the remaining screens keep the inline-style parity until their own specs.

## Out of scope

| Excluded | Why |
| --- | --- |
| Converting the other 27 `harness-ui` components | Each gets its own spec from the roadmap rows 3 onward; this spec covers the two newest |
| Moving the remaining flat entry components | Each spec moves its own component folder, as this one does |
| Replacing the rewind dialog with `ngx-decaf-modal` | The bespoke focus trap is proven by 12 passing tests; a modal swap changes the keyboard contract. Library buttons are reused instead |
| Changing the harness REST client or the workspace screens' behavior | Only the import paths and class slots change in the consumers |
| Running the full suite, `storybook:build`, `build:lib` or Playwright e2e | Owner test economy: the scoped `test:fast` run, lint and the two typechecks settle this slice; the reviewer may run a wider gate |
| Adding seed data or fixtures | Neither component persists data |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| `harness-ui` is in scope | Convert the two newest rows to the component contract; the rest of the entry keeps its documented inline-style parity until its own spec | Owner asked newest-first across secondary entries, and `harness-ui` is a published entry; the prior `upstream-sync-2` out-of-scope row predates this instruction | n |
| Two components in one spec | Pair rows 1 and 2; if the reviewer finds the diff too large, row 2 moves to the next spec | Owner allows up to two components, one only when very large; file-preview is large but the conversion is mechanical | n |
| Shared files | `public-api.ts` and the entry `README.md` are edited once, file-preview first and rewind second | The two components must not race on the same file | n |
| Look preservation | Keep the current layout and tokens; only the styling source moves to Tailwind theme slots and two primitives are swapped in | Owner asked for before/after evidence, not a redesign | n |
| Before screenshots | Evidence of the current state, not a design target | Owner asked for before and after prints per changed component | n |
| `ported` audit | Mechanical audit on 2026-12-16; every future planner re-verifies the first pending row against the code | Auditing 173 components by hand is not this slice's job | n |
| `@decaf-ts/for-angular` check | No counterpart for either component; the class names, tags and feature strings were searched on 2026-12-16 | The owner's check is satisfied; the port is contract alignment in this repository | n |

**Open questions:** none - the `harness-ui` scope call is recorded above for the owner's review and does not block; the newest-first instruction leaves no other candidate.

## Differences from the source

None - no visual design source binds this change; the current component state is evidence, and the contract in `decaf-angular-component` defines the target.

## Sources

- Owner instruction, 2026-12-16 (authoritative task text): "antes de vc seguir para implementar, vai ter que pedir pra o o planner criar um spec usando spec-lean para criar a spec de porte dos compontes, do mais recente adicionado pra o mais antigo, checar se esse componente ja existe em @decaf-ts/for-angular, caso exista, olhar com mais atenção pra ele, pq ele pode estar parcialmente migrado já, componentes que ja atendam nosso contrato, ele marca como ported. cada componente deve conter seu readme com instruções de uso, como pede o contrato dos componentes. a spec deve ser feita pensando em implementação paralela, pra gente ganhar celeridade, cada componente componente altrado deve gerar uma evidence na spec com print de antes e depois. para nao estender demais demais. cada spec pode cobrir até dois componentes, componentes que sejam muito grandes, ficam numa spec só, a spec sendo entregue vc já manda outro planner escrever a proxima e delega a implementação da atual. os implementadores devem correr os testes apenas contra os componentes que estiver implementando, usando npm run test:fast apontando para o componente. as stories tmbm devem seguir o nosso contrato, exibindo as caracteristicas do componente, e tendo um story para alternar entre claro e escuro. ele pode olhar as stories de componentes criados em lib/componentes para ser mais acertivo. um roadmap deve ser criado na pasta da spec, para o planner sempre poder se guiar do que ja foi foi feito e qual o proximo componente"
- Repository contracts: `AGENTS.md`, `workdocs/ai/project/instructions.md`, `workdocs/ai/skills/decaf-angular-component/SKILL.md` (including "Secondary entry points (plugins)"), `decaf-angular-storybook`, `decaf-angular-testing`.
- Inventory: `git log --diff-filter=A --name-only` over every component under the secondary entries; the full audit is `evidence/inventory.tsv`.
- The `@decaf-ts/for-angular` reference checkout at `@decaf-ts/for-angular` was searched for both class names, tags and feature strings; it holds no counterpart.
- Before and after screenshots are proof of the surface state, saved under `workdocs/ai/reports/entry-component-contract-port-shots/`; they do not define the target.
