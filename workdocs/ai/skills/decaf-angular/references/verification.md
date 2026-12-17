# Verification (consumer side)

## Gates

Use the app's own commands (its `package.json` scripts, its project instructions). The usual Angular set, one
command at a time, each judged by its own exit code (never through a pipe to `tail`, `grep` or `tee`):

```bash
npm run lint
npx tsc -p tsconfig.app.json --noEmit
npx tsc -p tsconfig.spec.json --noEmit
npx ng test --watch=false
npx ng build --configuration development
```

- `tsc` does not check templates; the build does. A template change is not verified until the build passes.
- A failing gate blocks completion: fix the cause, never disable a rule or a test.
- Do not run a formatter over the whole tree; format only the files you changed.
- Do not run `npm install` to "fix" a library error when the library is linked or vendored: it can replace the
  link (`decaf-angular-consumer-migration/references/packaging-wiring.md`).

## Browser check

A green build does not prove a model route renders: the engine resolves tags at runtime.

- Open every changed route in a real browser and read the rendered DOM, not only the HTTP status.
- Console: `No Component registered under <tag>` means a missing registration (`components.md`, "Registration");
  `No @uielement or @uichild found in "<key>"` means a visibility decorator (`@hideOn`, ...) on a property with no
  UI definition.
- Exercise the flow: submit the form, open the dialog, scroll the infinite list, switch the tab. A route whose
  render hook loads data shows nothing until the hook runs.
- Check light and dark (when dark mode is provided), at a mobile width (about 390px) and a desktop width, with the
  pointer and with the Tab key (focus visible on every control).
- Use a dev server you started yourself on a free port and stop it by its PID; never stop a server you did not
  start. Read login credentials in-session only; never print them or write them to a report or file name.
- If the app cannot be run, report "not visually verified" and list what must be checked.
