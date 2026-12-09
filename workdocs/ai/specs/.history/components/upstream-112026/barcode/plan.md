# Barcode

**Approved**: 2026-11-12 - user: "segue com as especificações e implementação"

## Problem

`@decaf-ts/for-angular/barcode` ships the upstream helper module as one 645-line file (`src/barcode/components/barcode-renderer.ts`) that mixes the public API with ~20 private allowlist constants, patterns and ranges, inside a folder called `components` although the entry has no component. It has no README of its own, its 29 tests (10 groups, a security fuzzing suite) are Jest-era (`jest.spyOn`) and excluded from `ng test`, so its security contract (SVG allowlist, option validation, payload bounds) is unproven in our toolchain. It does not follow the repository file layout (types, interfaces and constants in their own files; one folder per unit).

When this ships, the barcode helpers sit in their own folder with the repository layout, the whole fuzzing suite runs under Vitest in `ng test`, and the behaviour is byte-for-byte the upstream contract.

Upstream contract (read from `src/barcode/components/barcode-renderer.ts` at b61c10d): `BarcodeTypes` (`gs1datamatrix`, `datamatrix`, `qrcode`), `BarcodeType`, `DEFAULT_BARCODE_OPTIONS`, `BarcodeRenderOptions`, `renderBarcodeSvg(text, options)`, `validateBarcodeSvg(svg)`, `createBarcodeContainer(text, options)`; options allowlist by category with numeric ranges; `text` at most 4096 characters; `bcid` an own key of `BarcodeTypes`; SVG allowlist (elements `svg defs clippath rect path`, fixed attribute set, no `on*`/`style`/`href`/scheme URIs/text/comments); fail-closed without `DOMParser`; `createBarcodeContainer` validates `width`/`height` (`^\d{1,5}(px)?$`), returns `undefined` and logs with `console.error` when encoding or option validation fails.

## Shape

Reuses `ValidationError` from `@decaf-ts/db-decorators` and the existing `@bwip-js/browser` peer; no new dependency. The rules that change an outcome run in the pure functions and are proven by the spec.

1. `barcode-renderer` (exists) moves from `src/barcode/components/` to `src/barcode/barcode-renderer/`, split into `barcode-renderer.ts` (the three public functions plus the private option validators), `constants.ts` (`BarcodeTypes`, `DEFAULT_BARCODE_OPTIONS`, allowlists, patterns, ranges), `types.ts` (`BarcodeType`), `interfaces.ts` (`BarcodeRenderOptions`)
2. `public-api` (exists) exports the four files; the `components/index.ts` barrel disappears
3. `angular.json` and `tsconfig.spec.json` (exist) stop excluding `src/barcode/**/*.spec.ts`

```mermaid
flowchart LR
  A[barcode-renderer] -->|2 exports| B[public-api]
  C[test config] -->|3 runs| A
```

**Changes underneath**

| Front | What changes |
| --- | --- |
| domain | none: names, signatures and behaviour are unchanged |
| stored data | none |
| readers | none in the repo (no consumer of `@decaf-ts/for-angular/barcode` or `barcode-renderer` outside `src/barcode`) |

Data: none - no stored entity is touched.

## Surface

None - nothing consumed outside beyond the package exports named in criterion 1

## Landing

None - the public names and behaviour do not change, only file placement

## Criteria

### S1: structure (P1)

**Acceptance Criteria**

1. The system SHALL export `renderBarcodeSvg`, `validateBarcodeSvg`, `createBarcodeContainer`, `BarcodeTypes`, `BarcodeType`, `BarcodeRenderOptions` and `DEFAULT_BARCODE_OPTIONS` from `src/barcode/public-api.ts`.
2. The folder `src/barcode/barcode-renderer/` SHALL contain exactly `README.md`, `barcode-renderer.ts`, `barcode-renderer.spec.ts`, `constants.ts`, `interfaces.ts` and `types.ts`; `src/barcode/components` SHALL NOT exist.
3. Constants (`BarcodeTypes`, `DEFAULT_BARCODE_OPTIONS`, the allowlists, patterns and ranges) SHALL live in `constants.ts`, `BarcodeType` in `types.ts`, `BarcodeRenderOptions` in `interfaces.ts`, and `barcode-renderer.ts` SHALL declare no top-level `Set` or `RegExp` constant; JSDoc of every moved declaration SHALL be preserved.
4. Imports from the root lib, when needed, SHALL use `@decaf-ts/for-angular`, and the entry SHALL import nothing from `src/lib` by relative path.

### S2: behaviour preserved (P1)

**Acceptance Criteria**

5. The 10 test groups and the 29 test declarations of the upstream spec SHALL run under `ng test app` as Vitest, with no `jest.*` API and no test dropped or weakened; the `src/barcode/**/*.spec.ts` exclusion SHALL be removed from `angular.json` and `tsconfig.spec.json`.
6. IF `text` is not a string or longer than 4096 characters, `bcid` is not an own key of `BarcodeTypes`, an option key is not allowlisted or its value breaks its type or numeric range THEN `renderBarcodeSvg` SHALL throw `ValidationError` and return no markup.
   - `text` of exactly 4096 characters → renders; 4097 → throws; `bcid` `'DATAMATRIX'` (wrong case) → throws; `scale` `'0.01'` (string) → coerced and accepted, `0.009` → throws; `scale` `100` → accepted, `100.01` → throws
7. IF the SVG contains an element or attribute outside the allowlist, an `on*` attribute, `style`/`href`/`xlink:href`, a scheme URI, non-whitespace text, a comment, CDATA or a processing instruction, a non-SVG-namespace element or more than one root THEN `validateBarcodeSvg` SHALL throw `ValidationError`; WHEN `DOMParser` is undefined THEN it SHALL throw (fail closed).
8. IF `createBarcodeContainer` receives a `width` or `height` outside `^\d{1,5}(px)?$` THEN it SHALL throw `ValidationError`; IF encoding or option validation fails THEN it SHALL return `undefined` and log through `console.error`.

### S3: docs and gates (P1)

**Acceptance Criteria**

9. `src/barcode/barcode-renderer/README.md` SHALL document the contract (60-120 lines, English: what it is, consumer API, options allowlist summary, security contracts marked "do not regress", spec pointer) and `src/barcode/README.md` SHALL point to it and use the new paths.
10. The gates of the series README (tsc spec, lint, `build:lib`, `storybook:build`, full `ng test app`) SHALL pass, and `dist/lib` SHALL expose `./barcode` with the helpers.

## Out of scope

| Excluded | Why |
| --- | --- |
| a `DcfBarcodeComponent` and a story | upstream has neither; pendings P-014 |
| changes to the validation rules | the upstream security contract is preserved as is |
| other entries | one spec per entry |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Helper-only entry | no theme, no `@Dynamic`, no story | the entry has no component (series README rule 13) | y |
| Folder name | `barcode-renderer` | one folder per unit, same name as the file | y |
| `console.error` | kept as upstream | behaviour preserved; only the file layout changes | y |

**Open questions:** none - all resolved or logged above.

## Differences from the source

None - the product matches the source

## Sources

- upstream `for-angular` `src/barcode` at the merged commit b61c10d (module, 29-test spec, README) - binding - behaviour to preserve
- `workdocs/ai/specs/components/upstream-112026/README.md` - binding - common contract and rule 13
