# ui-decorators 1.5.0 → 1.7.0 difference report

Compared before any code change of slice 7, per `IMPLEMENTER-PROMPT.md` §Batch 7 step 4.

- 1.5.0: the install present at the start of this task, copied to a temporary directory before `npm install`.
- 1.7.0: `node_modules/@decaf-ts/ui-decorators` after `npm install` (`^1.7.0`), `VERSION = "1.7.0"`, `COMMIT = "10feb88"`.
- Method: file-by-file diff of `lib/esm/**` and `lib/types/**` between both installs.

## What changed

| Area | Change | Engine effect |
| --- | --- | --- |
| `lib/esm/index.js` | Only `VERSION`/`COMMIT`/`FULL_VERSION` constants. | none |
| `lib/types/index.d.mts` | Same version constants only; no exported symbol added, removed or retyped. | none |
| `lib/esm/plugin/types.js` + `lib/types/plugin/types.d.mts` | Plugin contribution metadata gains optional `title`, `label`, `description`, `location`; `PluginContributionRegistry.register` accepts `AnyPluginContribution`; `PluginContext` and the registry gain an optional `kinds`. | none (plugin package surface) |
| `lib/esm/plugin/registry.js` (new) | `ContributionKindRegistry` / `DefaultContributionKindRegistry`, re-exported from `plugin/index`. Backward compatible: base kinds are seeded and registrations are reversible. | none (it is not imported by the renderer) |
| `lib/esm/plugin/index.js` | Adds the `registry.js` re-export. | none |

## Files the engine depends on — byte-identical in both versions

`ui/visibility.js`, `ui/decorators.js`, `ui/Rendering.js`, `ui/index.js`, `ui/constants.js`,
`model/Renderable.js`, `model/decorators.js`, `model/model.js`, `model/overrides.js`,
`dashboard/**`, `overrides/**`. The whole `lib/esm` tree outside the two plugin files and the
root version constants is identical.

## Conclusion

1.7.0 changes only version metadata and the plugin contribution API. `toFieldDefinition`,
`getUIAttributeKey`, the `visibility` resolution (`props.visibility.hidden`, `hideSatisfied`,
`hiddenOn` output) and every decorator reader that `NgxRenderingEngine` consumes are unchanged.
The local 1.5.0 visibility behavior (`isLegacyReadonly`, `NgxRenderingEngine.HIDDEN_ON_KEY`) is
not affected, so the work continues without an owner decision.

## Companion dependency

`@decaf-ts/integrations` moved 1.4.0 → 1.7.0 as planned. Its public export names are unchanged;
`./utils/timeout` moved to `./timeout` and the plugin SDK gained a `kinds` module. This library
reads only `feature-flags` entry points in `src/app`, whose API is unchanged.
