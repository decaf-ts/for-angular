# ui-decorators 1.7.0 → 1.8.0 (and integrations 1.7.0 → 1.8.0)

Written immediately after the `npm install` of slice 6 (the dependency bump was moved forward
from slice 8 because the slice-6 session-activities model imports
`SessionActivityItem`/`SessionActivityContribution`/`SESSION_ACTIVITY_ITEM_STATUSES` from
`@decaf-ts/ui-decorators/plugin`, which 1.7.0 does not export). Compared the extracted 1.7.0
tarballs against the installed 1.8.0 packages (lib sources, typings, dist bundles; no changelog
file ships in either package).

## @decaf-ts/ui-decorators 1.7.0 → 1.8.0

- `lib/esm/index.js` / `lib/cjs/index.cjs` / main typings: only `VERSION`, `COMMIT` and
  `FULL_VERSION` constants changed (1.7.0-10feb88 → 1.8.0-c263f2c). `dist/ui-decorators.js`
  is byte-identical; `dist/ui-decorators.cjs` differs only in the embedded version constant
  (`1.7.0` occurs 0 times, `1.8.0` once in the new bundle).
- `plugin/index` re-exports two NEW modules, present only in 1.8.0:
  - `plugin/session-activity`: `SessionActivityContribution`, `SessionActivityItem`,
    `SessionActivityItemStatus`, `SESSION_ACTIVITY_ITEM_STATUSES` — the plugin-contribution
    contract the new `session-activities-model.ts` consumes.
  - `plugin/message-action`: the contributed `message-action` client kind.
- No decorator, metadata key, visibility, `toFieldDefinition`, hidden/`hideOn` or renderer
  output change: the whole diff is version constants plus additive plugin modules.

## @decaf-ts/integrations 1.7.0 → 1.8.0

- `lib/esm/index.js`: only the `VERSION`/`COMMIT`/`FULL_VERSION` constants.
- `lib/esm/plugins/backend.js`: two ADDITIVE client kinds, `"session-activity"` and
  `"message-action"`, mirrored into the backend plugin client-kind list so a backend plugin
  can declare them without a plugin API version bump (doc comment updated accordingly). They
  travel through the open contribution envelope; no root slot or existing kind changed.

## Engine impact

None. The engine-facing surface (`ui.*` metadata keys, visibility gates, hidden/read-only
handling that `isLegacyReadonly` and `props.visibility.hidden` rely on) is byte-identical
between 1.7.0 and 1.8.0. Behaviour proof: `src/lib/engine/visibility.spec.ts` and
`src/lib/engine/contract/ui-decorators-contract.spec.ts` re-run on 1.8.0 in slice 6 (see
REPORT.md check results), and the full set runs again with the slice-8 gates.
