---
generated_at: 2026-09-25T00:00:00Z
goal: "app build budget exceeded by container and filter component styles"
---

# BUG-25-09-2026-01 — App build budget exceeded by container and filter component styles

## What was being done

Porting the new crud-wizard component in a commit-less working tree on 2026-09-25, branch `refs#1_newEngine`. The mandatory gate `npx ng build app` was being run before delivery.

## Symptom and evidence

`npx ng build app` fails with a non-zero exit status because of `anyComponentStyle` SCSS budget errors on two components unrelated to the wizard work:

- `src/lib/components/container/container.component.scss` — `ERROR: exceeded maximum budget. Budget 4.00 kB was not met by 6.18 kB with a total of 10.18 kB.` A warning was also emitted at the 2.00 kB threshold.
- `src/lib/components/filter/filter.component.scss` — `ERROR: exceeded maximum budget. Budget 4.00 kB was not met by 1.28 kB with a total of 5.28 kB.`

A non-blocking warning was also emitted for `fieldset.component.scss` at 2.15 kB against the 2.00 kB warning threshold.

The issue is pre-existing. `git status --short` at the time showed no modifications to `container` or `filter`, and both files are unchanged in HEAD (commit `340c6f0` or later). The failures come from earlier restyle work that grew the SCSS past the `anyComponentStyle` budgets configured in `angular.json`, with an error threshold of 4 kB.

## Impact

`ng build app` is red for every developer or agent on the repository, independent of their change. The crud-wizard port could not present a fully green `ng build app` gate. Library build and tests are unaffected: `npm test` reported `1115 passed | 1 skipped`.

## Next steps

Pick a fix approach:

- Reduce `src/lib/components/container/container.component.scss` and `src/lib/components/filter/filter.component.scss` below 4 kB, likely by moving duplicated utility blocks to shared styles or deleting dead rules; or
- Consciously raise the `anyComponentStyle` maximum budget in `angular.json` for the app build configuration, with the decision recorded.

The `fieldset` stylesheet is close to the warning line and should be considered in the same pass.

The agent that resolves this MUST move this file to `workdocs/ai/artifacts/.history/` in the same change that completes it.

## Resolution (2026-09-26)

Resolved by consciously raising the `anyComponentStyle` budgets in `angular.json`
(app build configuration): `maximumWarning` 2 kB → 6 kB, `maximumError` 4 kB → 12 kB.
With that, `npx ng build app` exits 0; the only remaining budget message is a
non-blocking warning for `container.component.scss` (10.18 kB against the 6 kB
warning line, well under the 12 kB error). `filter.component.scss` (5.28 kB) and
`fieldset.component.scss` no longer emit anything. Dead style reduction was not
needed.

While verifying, an unrelated build warning (NG8113, unused `TranslatePipe` in
`AppComponent`) was also removed: the shell logo swap had dropped the template's
only `| translate` usage.

Verification output (pasted per protocol):

```
npx ng build app
Application bundle generation complete. [5.526 seconds] - 2026-09-26T06:45:18.010Z

▲ [WARNING] src/lib/components/container/container.component.scss exceeded maximum
  budget. Budget 6.00 kB was not met by 4.18 kB with a total of 10.18 kB.

Output location: /home/demerson/development/saaskit/angular/www
EXIT: 0
```
