# BUG-14-12-2026-04 - isValidDate accepts an Invalid Date

Found while implementing TICKET-14-12-2026-08 (date seed hardening).

## Symptom

`isValidDate(new Date('not-a-date'))` returns truthy in `@decaf-ts/decorator-validation`. Callers that rely on it to reject invalid dates pass an Invalid Date through.

## Root cause

`node_modules/@decaf-ts/decorator-validation/lib/esm/utils/dates.js` (`isValidDate`) ends with `!Number.isNaN(date)`. `Number.isNaN` on a Date object is always false, so the `getTime()` check never runs.

## Workaround in this repository

`NgxFormService.seedDate` checks `Number.isNaN(date.getTime())` locally. The upstream function is not patched (out of scope: `node_modules`).

## Fix location

`@decaf-ts/decorator-validation` (upstream). Fix: `!Number.isNaN(date.getTime())`. Then remove the local workaround if it is no longer needed.

## Status

Open. Not fixed in this repository.
