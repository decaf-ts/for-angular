# Review round 2: documentation drift and xterm requirement

**Reviewer task page:** `prompts/review-docs-drift-rd1.md` (round 1 archived at `workdocs/ai/reports/review-docs-drift-round1.md`).
**Repository:** `/home/demerson/development/pdm/decaf/decaf-ts/for-angular`, branch `DECAF-26_control-size-tokens`.
**Incremental commit reviewed:** `7592bf00` (`DECAF-26 docs(readme): regenerate after the xterm requirement and narrow demo route claim`), after `e7c6f17e`.
**Scope:** round 1 refusing findings 1 and 2 only.

## Fix verification

### Finding 1 — README regenerated and matching its workdocs sources

`7592bf00` updates `README.md` lines 69, 404 and 614-625 to the required-xterm wording from `workdocs/4-Description.md:31` and `workdocs/5-HowToUse.md:363-373`, and fixes the route-table intro at `README.md:760-762`.

Generated comparison (config copy pointing at a temp output path; tracked files untouched):

```
$ npx markdown-include "$TMP/readme-config.json"
gen exit=0
$ diff -u README.md "$TMP/README.gen.md" | head -40
diff_exit=0
```

`README.md` is byte-identical to the output generated from `workdocs/Readme.md` (which includes `workdocs/4-Description.md` and `workdocs/5-HowToUse.md`).

### Finding 2 — route-table claim narrowed and true

`workdocs/5-HowToUse.md:509-511` and `README.md:760-762` now say:

```
backend. The routes in the table below live under the `/features` group and are
driven by page models in `src/app/models/*PageModel.ts`, except `/features/chat`
and `/features/diagrams`, which are custom page components:
```

Checked against `src/app/AppRoutes.ts`: table routes `barcode-model`, `charts`, `code-editor`, `math`, `storyboard`, `calendar` are `model:` page-model routes; `chat` (line 132) and `diagrams` (line 164) are `loadComponent` custom pages under the `features` group. Statement matches the code.

### Other checks on the incremental diff

- Files changed: `README.md`, `workdocs/5-HowToUse.md` — documentation text only, no code.
- Commit message: `DECAF-26 docs(readme): ...`, body present, `Status: in review`, no attribution/co-author lines.
- Sensitive data: none.
- `rtk proxy npm run lint` → `All files pass linting.` (after `7592bf00`).

## Round 1 notes (unchanged, non-refusing)

- `workdocs/ai/project/instructions.md:93` edit remains on disk only (file gitignored, `.gitignore:296`).
- `route-declaration-variants.md:48` `ClockPageModel.ts` remains an illustrative placeholder.

## Token report

Reviewer: not available

## Documented symbols

None changed in round 2.

## Verdict

**APPROVED**

STATUS: DONE
