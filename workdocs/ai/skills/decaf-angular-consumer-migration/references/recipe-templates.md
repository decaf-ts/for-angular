# Recipe — strictTemplates cleanup

Enable `strictTemplates: true` LAST (after the build is green). While module resolution is
broken, its error list is 90% cascade noise. Gate iterations with:

```bash
npx ngc -p tsconfig.app.json --noEmit    # checks templates; plain tsc does NOT
```

Strip ANSI codes before grepping (`| sed 's/\x1b\[[0-9;]*m//g'`), otherwise `error TS` counts
come out as zero.

## Error patterns → minimal fix

| Error | Meaning | Fix |
| --- | --- | --- |
| TS2774 "condition always true, function always defined" | signal read as truthy in `@if`/binding | call it: `@if(initialized())` |
| TS2551 `__@ɵINPUT_SIGNAL_BRAND_WRITE_TYPE` in a template | value bound where a signal object was expected (or dual-core; see packaging) | call the signal: `[locale]="locale()"` |
| TS2322 `InputSignal<…>/ModelSignal<…> is not assignable to <plain type>` | binding passes the signal object to a plain-typed input | call it: `[modelId]="modelId()"` |
| TS4111 "comes from an index signature, use ['x']" | `item().productCode` on a `Record`-typed value | `item()['productCode']` |
| TS7053 "string can't index <Interface>" | dynamic key access on a typed object | widen the interface with the missing optional members, or bracket access with a cast |
| TS2532 "possibly undefined" | optional chain missing | `?.` or `?? fallback` per runtime intent; `(x?.length ?? 0) > 1` form for comparisons |
| TS2345 argument mismatches | typed slots receiving wider values | cast or widen on the TS side; `$any(expr)` in templates when the cast site is the binding: `[model]="$any(model())"` |
| TS2345 `Event` vs `CustomEvent` in `@HostListener` | host event arrives as base `Event` | widen the handler param to `Event`, cast inside |
| TS2367 impossible comparison | leftover logic bug | preserve behavior with `$any`, FLAG it — do not silently "fix" logic during migration |
| TS2469 "'+' on symbol" | keyvalue-pipe `key` is `symbol` | `$any(item).key` |
| NG8002 "Can't bind to X on Y" | missing directive import OR dead binding | form bindings (`formGroup`, `formControlName`, `ngModel`) → import `ReactiveFormsModule`/`FormsModule` INTO that component; ion-* form directives come from ReactiveFormsModule too. If the property genuinely does not exist on the target (e.g. `regex` on ion-input) the binding is dead — remove it and flag it |
| NG8001 "X is not a known element" | missing Ionic component import | add the component (e.g. `IonNote`, `IonInput`, `IonText`) to `imports` |
| NG8004 "No pipe found with name" | pipe missing from `imports` | add it (usually `TranslatePipe`) |
| NG8113 unused imports | leftovers after binding removal | safe to prune |
| NG8107 "optional chain can be replaced" | style only | leave unless touching the file anyway |

## Migration-specific traps

- **card-title double-translate**: the card translates `title`/`subtitle` INTERNALLY — pages pass
  the RAW keys (`[title]="locale() + '.title'"`, no pipe). A page-side `| translate` double-
  translates: a value like "Tasks" re-resolves against the catalog section named `Tasks` and
  renders `[object Object]`. Sweep all pages after enabling strictTemplates.
- **Renderer `[operation]`**: an explicit `[operation]="operation()"` is harmless, but no longer
  required; the renderer mirrors `[operation] ?? globals.operation` into `activeOperation`.
- **`operations()` vs `allowedOperations`**: the `operations()` input reads `undefined` under
  `withComponentInputBinding` (L-076) — templates and globals use the page's
  `allowedOperations` field.

## Policy

- Mechanical adaptation only: same runtime behavior, same markup shape.
- Removing a binding is allowed only when it provably never worked (no directive/input anywhere
  could consume it) — every removal is listed in the migration report.
- Logic bugs found through type-checking (always-false comparisons, wrong branch) are PRESERVED
  via `$any` and flagged — fixing behavior is a separate, owned decision.
- When the fix requires editing a file owned by another workstream, cast at the binding site
  (`x!`, `$any(x)`) and flag the cleaner fix.

## Sequence tip

Fix the few highest-count templates first (they anchor whole-component imports like
`ReactiveFormsModule`), then sweep the one-liner pages. Re-run `ngc` after each file — later
errors shift as imports land.
