# cli-module verification

**Verdict**: PASS
**Profile**: light (matches checks.md; no faults injected, so no Faults or Coverage-recompute sections owed)
**Diff range**: d10b814..HEAD (feature commit ca2d026)
**Round**: 1 - full
**Verifier**: fresh sub-agent, no inherited context (author != verifier)

## Binding sources

Opened: `plan.md` (user decisions recorded there). CliWrapper discovery rules are not re-read here (light profile; the C10 proof exercises them against the real `@decaf-ts/cli` copy).

## Gate

`npx ng build lib` then `npm run test:schematics -- --reporter=verbose` - 62 passed, 0 failed (7 files). Every named test appeared individually as passed. Existence confirmed with `rg`-equivalent numbered listing of `tools/tests/cli.spec.ts` (tests at lines 44, 59, 64, 69, 77, 87, 95, 105, 112, 140, 146, 152). All 12 are new in ca2d026, none is an untouched pre-existing test.

## Checks

| Check | Claim                                                        | Proof run                                                                             | Evidence                                                                                                                                                                           | Result |
| ----- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| C1    | exact argv forwarded                                         | "generate forwards type, name, project and path to ng generate" passed                | `tools/tests/cli.spec.ts:48` `expect(ngArgs(result.stdout)).toEqual([... 'generate', `${packageName}:component`, 'some/feature','--project','lib','--path','src/lib/components'])` | PASS   |
| C2    | omitted options absent                                       | "generate omits the options that were not given" passed                               | `cli.spec.ts:61` `expect(ngArgs(result.stdout)).toEqual(['generate', `${packageName}:component`, 'x'])`                                                                            | PASS   |
| C3    | exit code propagated 0 and 7                                 | "generate exits with the exit code of ng" passed                                      | `cli.spec.ts:65-66` `.status).toBe(0)` / `.status).toBe(7)`                                                                                                                        | PASS   |
| C4    | collection from package name, every type, never `schematics` | "generate builds the collection name from the package name for every type" passed     | `cli.spec.ts:70` `expect(packageName).not.toBe('schematics')`; `:73` `expect(ngArgs(result.stdout)[1], type).toBe(`${packageName}:${type}`)`                                       | PASS   |
| C5    | unknown type: exit 1, stderr lists types, ng never run       | "generate rejects an unknown type without running ng" passed                          | `cli.spec.ts:80` `toBe(1)`; `:82` `toContain(type)` x3; `:84` `expect(fs.existsSync(ws.marker)).toBe(false)`                                                                       | PASS   |
| C6    | no @angular/cli: exit 1, names it, nothing run               | "generate fails naming @angular/cli when it cannot be resolved" passed                | `cli.spec.ts:90` `toBe(1)`; `:91` `toContain('@angular/cli')`; `:92` marker absent                                                                                                 | PASS   |
| C7    | no reimplemented rules                                       | "the wrapper does not reimplement path, project or overwrite rules" passed            | `cli.spec.ts:98` `expect(source, forbidden).not.toContain(forbidden)`; `:100` `.not.toMatch(/from ['"]\.\.\/util/)`                                                                | PASS   |
| C8    | built cjs, fn `angular`, Command `angular`, sub `generate`   | "built cli-module exports a function named angular with a generate subcommand" passed | `cli.spec.ts:106` cjs exists; `:109` `toEqual(['angular','angular',['generate']])`                                                                                                 | PASS   |
| C9    | `exports["./cli"]` in dist package.json, file exists         | "published package exports the cli entry" passed (after fresh ng build)               | `cli.spec.ts:148` `expect(pkg.exports['./cli'].default).toBe('./schematics/src/cli/cli-module.cjs')`; `:149` file exists                                                           | PASS   |
| C10   | decaf lists `angular` in consumer install                    | "decaf discovers the angular module in a consumer install" passed                     | `cli.spec.ts:137` `expect(plain).toMatch(/^\s+angular \[options\]/m)` on `decaf --help`                                                                                            | PASS   |
| C11   | Command from @decaf-ts/cli, no commander                     | "cli-module takes Command from @decaf-ts/cli and not from commander" passed           | `cli.spec.ts:142` `toContain('require("@decaf-ts/cli")')`; `:143` `.not.toContain('require("commander")')`                                                                         | PASS   |
| C12   | optional peers declared                                      | "published package declares the optional peers" passed                                | `cli.spec.ts:154-157` `'^0.13.2'`, `'^7.10.1'`, both meta `toEqual({ optional: true })`                                                                                            | PASS   |

## Level and sampling judgment

| Mutation the test must catch                             | Caught? | Why                                                                                                                                          |
| -------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| extra or reordered forwarded args                        | yes     | C1/C2 use whole-array `toEqual`, order-sensitive                                                                                             |
| collection from nearest package.json (stub `schematics`) | yes     | C1/C4 compare to `dist/lib/package.json` name and assert it is not `schematics`                                                              |
| child exit code swallowed                                | yes     | C3 asserts 7                                                                                                                                 |
| `commander` required directly                            | yes     | C11 (string match on double-quoted `require`; tsc emits that form, a single-quoted form would slip past but the emitter does not produce it) |
| file stays `.js`                                         | yes     | C8 exists check, C9 exists check, C10 discovery                                                                                              |

C10 is real discovery: a real `cpSync` copy of `@decaf-ts/cli` next to a real copy of `dist/lib` as `@decaf-ts/for-angular`, the actual `cli.cjs` binary run with `--help`, and the assertion matches the registered command line. It is not weaker than the plan asks (plan Assumption confirms discovery is by sibling scan; this layout exercises exactly that).

AC 10 says `decaf list`; this @decaf-ts/cli version has no `list` command, so the test asserts on `decaf --help`. That still settles AC 10: the criterion's intent is that `decaf` lists `angular` among its commands at startup, and the help output is that listing. checks.md C10 text still says `decaf list` (documented as settled mid-build in Handoff); a wording drift, not a proof gap.

## Coverage and Swept re-read (light: read, not recomputed by fault)

- Plan Surface statuses 200/400/424/500: C1, C5, C6, C3, each proven by a real child process. All four have proof.
- Four Landing doors: 1 (name) C8; 2 (export) C9; 3 (`.cjs` name and depth) C8/C10; 4 (peers) C12. All proven.
- Swept `existing` rows: C5, C6 constraints exist in `tools/src/cli/cli-module.ts:26-35`; C12 peers exist in dist package.json. `n/a` rows are user policy.
- Members with no proof: none.

## Findings

| Severity | Finding                                                                                                           | Location                                                                    |
| -------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| info     | Plan Assumption "signal-terminated child becomes exit 1" (`?? 1`) has no test                                     | `tools/src/cli/cli-module.ts:41`; not tied to any AC, so not a failed check |
| info     | C7 is a substring guard on the source, not a behaviour proof; adequate for AC 7 (a negative structural criterion) | `cli.spec.ts:95-101`                                                        |
| info     | checks.md C10 text says `decaf list`, test uses `--help`                                                          | `checks.md` C10 vs `cli.spec.ts:131`                                        |

No contradiction with binding sources, no precision gap that blocks a check.

## Overall

PASS - 12/12 checks proven with located assertions, 62 passed / 0 failed at HEAD.
