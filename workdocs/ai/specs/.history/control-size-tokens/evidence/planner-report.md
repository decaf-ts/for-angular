# Planner report — control size and font tokens

- Date: 2026-12-21
- Branch: `DECAF-26_control-size-tokens` (in place; task base `622199a5`, planner HEAD `d47eeced` first pass unreviewed)
- One-line summary: route: spec · playbook: feature · outcome: plan+checks validators 0/0, baseline green (43 specs / 977 tests, tsc lib+spec, lint, check:lib-css, DESIGN.md lint; `npm run docs` pre-existing red in untouched `src/harness-ui/**`) · 7 flow-folder files (39 first-pass task files in the feature diff) · complexity 7/10
- Flow folder: `workdocs/ai/specs/features/control-size-tokens/` (`plan.md`, `checks.md`, `REPORT.md`, `IMPLEMENTER-PROMPT.md`, `REVIEWER-PROMPT.md`, `evidence/findings.md`, `evidence/PROPOSALS.md`)
- Flagged decisions (in `REPORT.md`): token placement P1 unlayered in `variables.scss` (consumer `@theme` overrides of `--text-*` lose) vs `@theme static` in `tailwind.theme.css`; round button ignores `size`; theme/lang toggles follow `--dcf-control-height` (36/44) instead of 40px; remaining 10/11px micro text maps to `text-xs`; "fields/buttons" scope boundary (select panel search and inline icon affordances stay compact).
- Key findings: the list search 5px offset is new (stale `[searchbarHeight]="'40px'"` in `src/app/pages/model/model.page.html:40` + bottom-aligned create button; base had 40px/40px alignment); first pass leaves fixed pins in toggles, empty-state action button and modal lightbox close; broken `@property control` JSDoc in both picker themes; remaining fixed `text-[11px]`/`text-[10px]` and apexcharts 10px declarations.

STATUS: DONE
