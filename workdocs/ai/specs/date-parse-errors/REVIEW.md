# REVIEW — date parse errors fix

Scope: `src/lib/utils/DecafFakerRepository.ts` (1-line change) and new
`src/lib/utils/DecafFakerRepository.spec.ts`, against `REPORT.md`.

## Root cause proof — confirmed

- Old line: `item[key] = value?.constructor === Date ? formatDate(value) : ...`.
  `formatDate` (`src/lib/shared/helpers.ts:431`) returns `date.toLocaleString(locale, { year, day, month })`.
  Verified in Node: `new Date().toLocaleString('pt-BR', ...)` → `"31/12/2026"`; `new Date("31/12/2026")` → `Invalid Date`.
  Under `en-US` the same helper yields `"12/31/2026"`, which `new Date` parses at midnight (no time part, wrong format),
  hiding the defect — matches the report.
- `getGeneratedValueFn` returns `faker.date.*()` (a `Date`) for `DBKeys.TIMESTAMP` generated props; `getPropValueFn`
  returns `new Date()` for `Metadata.type === 'date'`. Both were hit by the formatting branch.
- Demo `AppBaseModel.createdAt` is `@createdAt()` (→ `@timestamp` with model format `dd/MM/yyyy HH:mm:ss:S`) and
  `@hideOn(CREATE, UPDATE)`; the mismatch string reaches the model setter (`setDate`), producing the logged
  `Failed to parse date` / `substr` error. Stack in the report matches the model rebuild path in `seed.ts`.
- Spec fails without the fix: under `navigator.language = 'pt-BR'` the old path produces `"31/12/2026"`, the setter
  yields a bound Invalid Date, and `isValidDate(record.createdAt)` is `false` (assertion in the spec). Passes after.

## Fix — correct layer

Passing the `Date` unchanged into `Model.build` lets the property's own `@date`/`@timestamp` setter format it with the
declared format. Removing the now-unused `formatDate` import is correct (helper itself untouched).

## Other faked types — no regression

- Non-Date values: identical ternary for strings (`value.trim()`), numbers, booleans, arrays; string-typed fields
  (`Metadata.type === 'string'`) still yield faker words, unchanged.
- Readonly/display formatting: `helpers.formatDate` still used by `list-item.component.ts`; unchanged.
- `DecafFakerRepository` is only called from `src/app/ram/seed.ts` (CategoryModel, ListOnlyModel); the seeded models
  carry `@createdAt`/`@updatedAt` from `AppBaseModel`. Report's live check on 8110 under pt-BR: 0 errors (was 15);
  dev server left running.
- A plain `Date`-typed property without a `@date` decorator now carries a `Date` instead of a locale display string;
  that is the type-correct value and strictly better for JSON serialization.

## Verification run

- `npm run test:fast -- --include='**/DecafFakerRepository.spec.ts'` → 1 passed.
- `rtk proxy npm run lint` → All files pass linting.
- `src/environments/environment.ts` remains modified and unstaged (dev-server artifact), not part of this change.

APPROVED
