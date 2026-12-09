# Consumer packaging & wiring

Do this BEFORE touching consumer source code. Most "impossible" errors (module resolution,
nominal-brand mismatches, imports that "obviously exist") are wiring errors.

## 1. Symlink to the library build

```
<consumer-root>/node_modules/<lib-scope>/<lib-pkg>  ->  <lib-repo>/dist/lib
```

- The consumer's `package.json` keeps the registry dependency (Docker/CI cannot see sibling
  checkouts). Locally, the symlink overrides it.
- **Every `npm install` re-resolves the registry package and destroys the symlink.** Guard it
  with a `postinstall` hook: a small script that (a) exits 0 when the sibling checkout does not
  exist (Docker/CI keeps the registry version), (b) exits 0 when the symlink already points at
  the target, (c) otherwise `rm -rf` + `symlink`. Chain it after the existing postinstall.
- Add `legacy-peer-deps=true` to the consumer `.npmrc` — the published legacy package declares
  old optional peers that conflict with the migrated tree.
- Prove the guard once: run a bare `npm install` and check the link afterwards.

## 2. tsconfig `paths` — the dual-`@angular/core` fix

The library's `.d.ts` resolves `@angular/core` from the LIBRARY repo's `node_modules` (module
resolution walks up from the dist folder). Angular's `InputSignal`/`ModelSignal`/`InjectionToken`
use **protected-brand nominal typing**, so the two core copies are incompatible types:

- Symptom A — every template binding to a library signal input fails with
  `TS2551: Property '__@ɵINPUT_SIGNAL_BRAND_WRITE_TYPE@…' does not exist…` (hundreds of errors).
- Symptom B — `inject(DB_ADAPTER_PROVIDER_TOKEN)` fails with `TS2769 … not assignable to
  parameter of type 'ProviderToken<never>'` (InjectionToken `_desc` is protected).

Fix in the consumer `tsconfig.json` (both `compilerOptions.paths` **and**
`angularCompilerOptions.paths`):

```jsonc
"paths": {
  "@angular/*": ["node_modules/@angular/*"],
  // existing entries stay
}
```

Residual cross-package type clashes (`@decaf-ts/core` Condition, `@angular/forms` FormGroup)
are handled with signature bridges, not global aliases (the library genuinely pins its own
copies):

```ts
// Condition passed from the app into a library-typed repository call:
Condition.attribute<M>(rel as keyof M).eq(id) as unknown as Parameters<DecafRepository<M>['query']>[0],
// InjectionToken typed against the library build's core copy:
inject(TOKEN as unknown as InjectionToken<DecafRepositoryAdapter>) as DecafRepositoryAdapter
```

Do NOT map `@decaf-ts/*` globally — the library must keep type-checking against its own pinned
versions.

## 3. Runtime dependencies the symlink does not pull

The symlink is not an npm install: the consumer never receives the library's `dependencies`.
Before the dev server can even boot, the consumer needs everything the library FESM imports at
module level — check `grep -o "from \"[^\"]*\"" <lib-dist>/fesm2022/*.mjs | sort -u` against the
consumer's `node_modules`. Typical members: gridstack css/js, flatpickr, cronstrue, plus any
peer of sibling toolkits (e.g. cron-parser). Vite reports them one at a time as
`Failed to resolve import "X"` overlays — fix the whole list up front instead.

## 4. Optional peers — the faker scheme

A class that statically imports a heavy optional package must stay OUT of the public barrel:

- Remove `export * from './ThatClass'` from the utils barrel (upstream parity: upstream never
  exported it).
- Declare the package as `peerDependencies` + `peerDependenciesMeta.optional: true`, NOT as a
  regular dependency, and keep it out of `allowedNonPeerDependencies`.
- Tree-shaking then drops the class and its import from the built FESM — consumers install the
  package only when they use the class directly.
- Verify with `grep -c "faker\|Faker" <lib-dist>/fesm2022/*.mjs` → only doc-comment mentions.

## 5. Vendored stylesheets

Stylesheets the library previously loaded via `../../node_modules/...` paths break in `dist`
(the relative depth changes). Vendor them next to the entry stylesheet:

- copy `node_modules/<pkg>/<file>.css` into the library's assets source folder,
- `@use "./<file>.css";` (relative — resolves from any consumer depth),
- a `prebuild` step re-copies from `node_modules` so a dependency bump refreshes the copy,
- remove the duplicate entry from the demo app's `angular.json` styles (each styles entry is a
  separate compilation — the css would ship twice).

## 6. Ionic major alignment

The library peer-requires the Ionic major it was built against. If the consumer is one major
behind, the dev server fails with `does not provide an export named 'provideIonicAngular'`
(the symbol moved between majors). Migrating the consumer major:

- the `<pkg>/standalone` subpath was REMOVED — the main entry point IS the standalone export now:
  `sed "s|'@ionic/angular/standalone'|'@ionic/angular'|g"` across consumer `src/**.ts`;
- `IonicModule` is gone; standalone components/directives come from the main entry;
- expect peer-dep noise during install — use the `.npmrc` from §1 and re-create the symlink
  afterwards (the guard does it automatically).

## 7. Known consumer-repo hazards

- The consumer may be a git submodule with a broken gitdir link — `git` commands fail there.
  Do not try to fix git during the migration; edits are fine, the owner handles VCS.
- `package-lock.json` drifts during guard-testing installs; a later clean `npm install`
  reconciles it. Never commit a lockfile whose library entry points at the registry copy
  replacing a link the owner relies on without saying so.

## 8. Production peer-dedup (esbuild)

The production build embeds TWO copies of every shared peer: the lib dist sits outside the
consumer's `node_modules`, so its peer imports resolve against the LIB's tree. Symptoms:
NG0203 at boot (dual `@angular/core`) and `RenderingError: no ui definitions` (dual `@decaf-ts`
splits the decorator registry). The dev server (Vite) dedupes on its own — only `ng build`
needs the fix: an esbuild plugin in `esbuild.config.mjs` with `build.onResolve` matching
`/^(@angular|@decaf-ts|@ionic|@ngx-translate|rxjs)(\/|$)/` that redirects imports originating
OUTSIDE the app root to the app's own `node_modules` copy (resolver anchor: any package.json in
app node_modules; `import.meta.resolve(path, anchor)`). `tslib` must stay OUT of the redirect —
deduping it breaks CJS default-interop.

## 9. What the package already ships (consumer installs nothing visual)

- Compiled tailwind utilities: `assets/core.css`, imported by `assets/main.scss`
  (regenerated by `build:lib-css`, chained into the lib prebuild). The consumer needs NO
  tailwind setup — but its own `tailwind.theme.css` copy must track the lib theme if it
  compiles its own tailwind.
- Structural `.ion-page` rules (router-outlet page stacking, split-pane/imenu rail): shipped in
  `assets/theme/overrides/ionic.scss`, which the consumer adds to its `angular.json` styles array
  — `assets/main.scss` does not import it (corrected 2026-10-14; see the consumer impact list in
  SKILL.md for the ordering and the missing-entry symptoms). A consumer that copied these during a
  migration can delete its copy.
- Dark mode is OPT-IN: `provideDecafDarkMode` in consumer providers. Without it the app never
  goes dark (no prefers-color-scheme fallback). With it, `dcf-palette-dark` toggles follow
  the media service.

## 10. Fresh-clone traps

- `bin/patch-env.js` may arrive COMMENTED OUT ("patch env skipped") — the generated
  `src/assets/env.js` never regenerates. Write it directly with the environment's real values;
  stale values from another org flavor break auth at runtime (CORS on the keycloak fetch,
  login bounces to the login route).
- Service worker: keep `provideServiceWorker(..., { enabled: false })` in dev/experiment
  checkouts — the SW serves stale chunks after every rebuild and masks fixes.
