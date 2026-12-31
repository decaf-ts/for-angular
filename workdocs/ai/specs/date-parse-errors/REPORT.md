# REPORT — "Failed to parse date" console errors in the demo app

## Symptom

Opening `http://localhost:8110/features/code-editor` logged 15 errors:

```
Failed to parse date: Cannot read properties of undefined (reading 'substr')
```

around the seeded `CategoryModel` / `ListOnlyModel` records, before "Angular is running in
development mode".

## Reproduction

Fresh browser session (no `localStorage`/`sessionStorage` data), dev server on 8110:
`navigator.language = 'pt-BR'` reproduces 15 errors on every boot; default `en-US` shows none.
Error stack captured by wrapping `console.error` in an init script:

```
at CategoryModel2.setDate [as createdAt] (.../chunk-ST2FYN77.js:2805:19)
at CategoryModel2.set (.../chunk-ST2FYN77.js:2821:29)
at fromModel (.../chunk-ST2FYN77.js:4294:21)
at new CategoryModel (.../chunk-ST2FYN77.js:5352:7)
at _Repository.<anonymous> (.../chunk-3U2M2ZQD.js:3464:16)
```

It is every boot, not that page only, and not persisted data.

## Root cause

`DecafFakerRepository.getFakerData` converted generated `Date` values into a string using the
display helper `formatDate` (`src/lib/shared/helpers.ts`), which formats with the browser locale
(`navigator.language`) and no time part. Under `pt-BR` this yields `"31/12/2026"`, which does not
match the model `@timestamp` format (`dd/MM/yyyy HH:mm:ss:S`) and is not parseable by
`new Date("31/12/2026")`.

`@decaf-ts/decorator-validation` `parseDate` then returns a bound Invalid Date
(`dateFromFormat` falls back to `new Date(value)`, and `bindDateToString` overrides
`toString`/`toISOString`). When the repository rebuilds the seeded model (`fromModel`), assigning
that bound Invalid Date triggers the setter's `formatDate(v, format)`, where
`DAYS_OF_WEEK_NAMES[NaN]` is `undefined` and `.substr(0, 3)` throws; the setter catches and logs
the error. Under `en-US` `"12/31/2026"` happens to parse (as a wrong order), hiding the bug.

Not caused by commits `74649d34` / `8b2944b7`; the formatting line predates them.

## Fix

`src/lib/utils/DecafFakerRepository.ts`: pass generated values through unchanged (only trim
strings) instead of formatting Dates with the locale display helper. `Model.build` sets the Date
through the model's own `@date`/`@timestamp` setter, which formats and parses it with the
property's declared format. Removed the now-unused `formatDate` import.

The dependency's behavior (a string that does not match the format silently becomes an Invalid
Date, and `bindDateToString` on it later throws) was not patched in `node_modules`; the upstream
file is `node_modules/@decaf-ts/decorator-validation/lib/esm/utils/dates.js` (`dateFromFormat`,
`bindDateToString`, `formatDate`).

## Proof

- Spec `src/lib/utils/DecafFakerRepository.spec.ts` ("generates valid date values under a
  day-first locale (pt-BR)"): failed on the old code (`AssertionError: expected false to be true`),
  passes after the fix.
- Live check on port 8110 with `navigator.language = 'pt-BR'`: 0 console errors (was 15).
- Gates: `npm run test:fast -- --include='**/DecafFakerRepository.spec.ts'` (1 passed),
  `rtk proxy npm run lint` (All files pass linting).

STATUS: DONE
