# Baseline gates at `014ef1d1`

Run 2026-12-17 from the repository root, before any change.

## `npm run test:fast -- --include='lib/components/progress/progress.component.spec.ts'`

```
✓ for-angular-app  src/lib/components/progress/progress.component.spec.ts (9 tests)
 Test Files  1 passed (1)
      Tests  9 passed (9)
```

## `npx tsc -p tsconfig.spec.json --noEmit`

Exit 0, no output.

## `npx tsc -p tsconfig.lib.json --noEmit --sourceMap`

Exit 0, no output.

## `rtk proxy npm run lint`

```
Linting "for-angular"...
All files pass linting.
```

## Not run at baseline

`npm run storybook:build` — the story file is unchanged at the base commit and the gate runs once at
review time (checks.md `Build:` line). `npm start` was not needed and not started.
