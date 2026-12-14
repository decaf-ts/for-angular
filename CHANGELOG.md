# Changelog

All notable changes to `@decaf-ts/for-angular` are recorded here. This package
follows semantic versioning.

## 1.2.0 — UI visibility contract v2 consumer (DECAF-895)

**Requires:** `@decaf-ts/ui-decorators@^1.4.0` (`UI_VISIBILITY_CONTRACT_VERSION = 2`)

for-angular now reads exactly one visibility decision,
`props.visibility?.hidden === true`, resolved once by the ui-decorators engine.
The legacy `props.hidden` union is authored metadata only and is never branched
on (or invoked) by a UI consumer.

### Release/contract guardrail (SAA-3062)

- `tests/visibility-contract/` drives the shared
  `ui-decorators/tests/contract/ui-visibility.contract.json` matrix plus the
  batch-create regression.
- `visibility-contract-compat.yaml` packs the just-built workspace
  ui-decorators, installs it into `node_modules` for the run (disposable;
  restored afterwards), and fails on a stale registry copy, duplicate
  resolution, fixture hash drift, or a declared range that does not accept the
  workspace pin. Published manifests keep the registry range `^1.4.0`.
- `publish-on-release.yaml` runs that compat job before `npm publish`; a
  for-angular release cannot ship against an older ui-decorators contract.
- `contract:parity` asserts `npm ls @decaf-ts/ui-decorators` resolves exactly
  one version equal to the workspace pin.
