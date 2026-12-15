---
author: claude/glm-5.3-flash
session: e6847343
date: 2026-12-15
---

# TICKET-15-12-2026-03 — Model builder parity with the upstream tsoxos commits

## Found while

DECAF-26 master-merge round (branch `DECAF-26_mergingMaster`, base commit `26f0d9e0`), 2026-12-15.
Owner request (verbatim): "o de tsoxos, nosso componente é uma versão diferente da dele, nossa única obrigação é cumprir o contrato de funcionalidade dele, entao é ler o codigo e garantir que fazemos o mesmo que ele cobre."
The planner read the upstream tsoxos commits in `65c74c42..origin/master` of `/home/demerson/development/_outros/for-angular` (READ ONLY — the model-builder component and the model-builder page) and produced the behaviour-by-behaviour contract table in the task folder's `REPORT.md`.

## What is missing

`DcfModelBuilderComponent` (`src/lib/components/builders/model/`) covers the pre-range model-builder contract, but the tsoxos commits (`254853a0`, `8dfa5135`, `9014e971`, `44359469`, `c0a4cfff`, `f3002726` and siblings) added behaviours ours does not cover:

- input model loading (`inputModelConstructor` / `inputModel` inputs; `loadInputModel` reads the model's metadata back into the editor) and `mergeModelMetadata` back into the source model class;
- property type `"model"` with a nested child model builder, `childErrors` output, `setInnerBuildErrors` and debounced auto-build;
- single primary key (checkbox, `deselectPrimaryKeys`, `pk()` decorator, pk badge, `Model.pk()` mapping on load), per-property default values (typed coercion + `ModelWithDefaults` subclass), per-property description;
- `flavour` input (`uses()`), `blacklist` input hiding configuration sections;
- optional `uielement` / `uilistprop` / `uilayoutprop` toggles that clear their decorator metadata when switched off, plus rename metadata cleanup;
- `hasUilayout` toggle + `layoutTag` field with `uilayout` metadata clearing;
- the build button listing the errors (`getErrors`) while the model is not buildable.

The full contract table (upstream file:line, ours file:line or GAP) is in
`workdocs/ai/tasks/TICKET-15-12-2026-03-model-builder-parity-with-upstream-tsoxos/REPORT.md` (## Contract table).

## What stands in its place

Our component covers the pre-range contract: model settings, properties with validators / `@uielement` / `@uilayoutprop` / `@uiorder` / `@hideOn`, the mandatory list-prop select, a render-component catalog with extras, drag+keyboard reorder, live preview, build summary and localized catalogs. Those stay; only the gaps above are planned, in our component's style (signals, theme.ts slots, i18n keys, OnPush).

## Dependency

`src/lib/components/add-properties/` (TICKET-15-12-2026-02) is required by the upstream behaviours that embed `<ngx-decaf-add-properties>` (uilistprop props, uiChild props). It is already landed at HEAD `26f0d9e0` with the API the upstream embed consumes (`inputObject`, `classNames`, `objectBuild`, `readonlyProperties`); its committed state and docs are also readable in worktree `.agents/worktrees/c31ee946` (READ ONLY).

## Suggested starting point

Task folder `workdocs/ai/tasks/TICKET-15-12-2026-03-model-builder-parity-with-upstream-tsoxos/IMPLEMENTER-PROMPT.md` — slices 1–7 in order; the contract table is the acceptance reference.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it; in a team-mode session the orchestrator's closing commit does it, after the reviewer approves.
