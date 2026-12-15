# Worked examples — verdicts and incidents

## Verdict examples from this project

1. **crud-field string-coercion fix — NOT APPLICABLE.** Our `crud-field` delegates rendering to child components; there is no string-coercion code path to port.
2. **model-builder `TranslatePipe` — NOT APPLICABLE.** Our `components/builders/model` already imports the translate pipe; upstream's hunk is already present.
3. **`fromProps` falsy-preservation fix — APPLIES.** The upstream hunk fixes behavior we still had; port it and its tests.
4. **`OnChanges` added without a method — NOT APPLICABLE (noise).** Upstream added a hook declaration with no behavior; nothing to port.
5. **AD-024 legacy readonly — DIVERGENCE.** Our `isLegacyReadonly` rule deliberately differs from upstream Variant-B; record it as DIVERGENCE, never overwrite it with upstream's editable-control shape.

A CONFLICT example: upstream raises `@decaf-ts/ui-decorators` from `^1.8.0` to `^1.8.2` and hand-editing `package-lock.json` would leave `node_modules` at 1.8.0 until the owner runs `npm install`; flag it explicitly for the owner (`DECISION FLAGGED FOR REVIEW`) instead of silently deciding.

## core.css / prettier incident

`src/assets/core.css` is a minified generated artifact that several specs read as text. Running prettier over `.css` reflows it and breaks those assertions; the package `format` script intentionally covers only `ts`, `json` and `scss`. Builds and `npm install` also rewrite `src/assets/core.css` and `src/environments/environment.ts`. Never run prettier on `.css`, and after every build run `git checkout -- src/assets/core.css src/environments/environment.ts`. Never commit the regenerated files unless the source change owns the diff.

## Reconstructed-file selector case

In `upstream-sync-3`, `harness-file-preview.component.ts` was a local RECONSTRUCTION (ours never had the real upstream file). The reconstructed template/spec used `.harness-file-preview__text`, while upstream's real file uses `.harness-file-preview__pre`. In TICKET-15-12-2026-05 the upstream whole file replaced the reconstruction (with `DcfTranslatePipe` rename and local formatting): the local test title `navigates into a directory and opens a file into the editor surface` was kept, but its assertion was updated to `.harness-workspaces__editor-surface .harness-file-preview__pre`, and the code-editor stub was dropped from the TestBed setup because upstream removed the editor. Lesson: when a local file was a reconstruction, take master's whole file and update the local spec's selector/assertion to the real markup instead of preserving reconstruction markup.
