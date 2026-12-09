# Prompt — Port the Real Login Form from `for-angular`

## Objective

Port and adapt the real Login form flow from the upstream `@decaf-ts/for-angular` application into this Angular 21/Ionic 9 repository, using the newly unified `DcfRendererComponent` and `NgxRenderingEngine` as the only dynamic-rendering path.

This is the first production integration of the unified renderer. The existing Login fixtures proved the engine contract but are not the final implementation. Replace the demo-only behavior with the real model/decorator/handler/page flow adapted to local conventions.

Do not port the legacy `ComponentRendererComponent` or `ModelRendererComponent`. Do not create a second rendering pipeline. Do not modify the upstream repository or `refs/ui-decorators`.

---

## Source of Truth

### Upstream, read-only

Root:

```text
/home/demerson/development/pdm/decaf/decaf-ts/for-angular
```

Read these files completely before implementing:

```text
src/app/forms/LoginForm.ts
src/app/handlers/LoginHandler.ts
src/app/pages/login/login.page.ts
src/app/pages/login/login.page.html
src/app/pages/login/login.page.scss
src/stories/login.page.stories.ts
```

Also inspect the upstream dependencies called by the flow:

```text
src/lib/components/crud-form/crud-form.component.ts
src/lib/components/crud-form/crud-form.component.html
src/lib/components/crud-field/crud-field.component.ts
src/lib/components/layout/layout.component.ts
src/lib/engine/NgxFormDirective.ts
src/lib/services/NgxFormService.ts
```

### Local implementation contracts

Read these before choosing the adaptation:

```text
workdocs/ai/specs/features/engine/plan.md
workdocs/ai/specs/features/engine/review-plan.md
workdocs/ai/specs/features/engine/REPORT.md
src/lib/components/renderer/renderer.component.ts
src/lib/engine/NgxRenderingEngine.ts
src/lib/engine/types.ts
src/lib/components/renderer/testing/fixture-models.ts
src/lib/components/renderer/testing/fixture-components.ts
src/lib/components/renderer/renderer.login-fixture.spec.ts
src/app/engine-demo/login.page.ts
src/app/app.routes.ts
```

### ui-decorators context, read-only

Root:

```text
/home/demerson/development/saaskit/angular/refs/ui-decorators
```

Relevant contracts:

```text
src/model/decorators.ts
src/model/Renderable.ts
src/model/overrides.ts
src/ui/Rendering.ts
src/ui/decorators.ts
src/ui/types.ts
src/ui/constants.ts
```

Use the installed `@decaf-ts/ui-decorators` API. Do not reproduce metadata logic locally.

---

## Required Production Flow

The final flow must be:

```text
/login
  -> production Login page
  -> real LoginForm model and decorators
  -> DcfRendererComponent
  -> NgxRenderingEngine
  -> production form/layout/field components required by Login
  -> form validation
  -> login action/handler
  -> success feedback
  -> /dashboard
```

The page must not import test fixtures from `src/lib/components/renderer/testing/`.

The form must be generated from model metadata. Do not hardcode username/password fields directly into the Login page template.

---

## Behavior to Port

### Login model

Port the upstream `LoginForm` semantics:

- decorated model whose default UI renderer is the CRUD/login form component;
- form-level handler/action key `login`;
- `username` field:
  - text input;
  - label `Username` through the local translation strategy;
  - placeholder `Type your username`;
  - required;
  - minimum length 4;
- `password` field:
  - password input;
  - label `Password` through the local translation strategy;
  - placeholder `Type your password`;
  - required;
- default demo values matching the upstream oracle:
  - username `User`;
  - password `Passd-123`.

The model must use the real decorators from the Decaf packages, not fixture-specific manual `RenderDefinition` objects.

### Login page

Port/adapt the upstream page behavior:

- route `/login`;
- standalone Angular 21 page;
- Ionic 9 imports from `@ionic/angular`, never the removed `/standalone` subpath;
- external HTML and SCSS files where the upstream page has them;
- creates or receives the real `LoginForm` instance;
- renders it through `<ngx-decaf-renderer>`;
- connects renderer events to the Login flow;
- never imports the old model/component renderers;
- never imports renderer test fixtures.

### Action and handler

Port the observable Login handler semantics without introducing real authentication or secrets:

- invalid form must not trigger success effects;
- valid mock credentials produce the submitted `{ username, password }` values;
- the action name is `login`;
- the visible primary action text is `LOGIN`, not `CREATE`;
- successful mock login records the local logged-user state using the project's current approved mechanism;
- successful login requests success toast/feedback through the local Decaf/Ionic abstraction;
- successful login navigates to `/dashboard`;
- failure requests danger/error feedback and does not navigate.

Do not create a backend call. This remains a mock Login matching the upstream demonstration.

---

## Production Components Needed by Login

Port only the minimum production component slice required for the real Login model to render end to end. Derive the exact slice from upstream metadata and the unified engine output.

At minimum, evaluate whether Login requires production adaptations of:

- CRUD form/root form component;
- layout/container component used by the generated child definitions;
- CRUD field adapter;
- input-field component already present locally;
- password-field component already present locally;
- action buttons/back/submit behavior;
- validation-error presentation.

Reuse existing local components whenever their API satisfies the upstream metadata contract. Do not create duplicate form elements just to mirror upstream filenames.

If a required upstream component depends on another not yet ported:

1. finish the current production component adaptation;
2. verify whether the dependency is truly absent from `src/lib`;
3. follow the repository Migration Protocol in `AGENTS.md` for any deferral.

Do not silently stub missing dependencies or replace them with test fixtures.

---

## Fixture Boundary

The existing files under:

```text
src/lib/components/renderer/testing/
```

remain private engine test support.

They may be used as behavioral references, but the production Login page/model/components must not import them. Do not export fixtures from any production barrel.

After the real Login flow exists, adapt tests so that:

- engine fixture tests continue proving the renderer in isolation;
- Login production integration tests prove the real model and real production components;
- redundant fixture-only Login browser hosting may be removed only if the production route covers every existing oracle assertion and no engine test loses coverage.

---

## Public API and Naming

Follow local conventions:

- component classes begin with `Dcf`;
- component selectors begin with `ngx-decaf-`;
- pages use the existing application naming convention;
- every production library component is standalone;
- every dynamically renderable library component has `@Dynamic()` above `@Component`;
- use Angular signal inputs/outputs where consistent with the existing local component layer;
- output names end in `Event` for new public outputs;
- handler methods begin with `handle`, not `on`;
- styles live in dedicated `.scss` files;
- methods have explicit return types;
- keep full upstream documentation, adjusting only statements made incorrect by the port;
- use only top-level folder barrels; no nested component `index.ts` files;
- export a production file only after its colocated test exists.

Before introducing a type or interface, search `src/lib/shared/` and existing barrels.

---

## Required Tests

### Model metadata

Prove that the real Login model produces the expected definitions:

- root renderer tag resolves to the production form component;
- action/handler key is `login`;
- username and password child definitions exist in the correct order;
- validators and field types match the upstream declarations;
- placeholders and labels match the observable contract.

### Dynamic integration

Using Angular TestBed and the real `DcfRendererComponent`, prove:

- real Login model creates the production form root;
- real child components are rendered recursively;
- username starts as `User`;
- password starts as `Passd-123`;
- username input type is text;
- password input type is password;
- placeholders and accessible labels are correct;
- visible primary action is `LOGIN`;
- no fixture component appears in the production tree.

### Validation

Prove:

- empty username is invalid;
- username shorter than four characters is invalid;
- empty password is invalid;
- invalid submit produces no successful Login effect;
- valid values produce a payload containing exact username and password values.

### Handler/page flow

Prove:

- action name is `login`;
- valid submit requests success feedback;
- valid submit navigates to `/dashboard`;
- invalid/failure path requests danger/error feedback;
- failure path does not navigate;
- page teardown does not leak renderer sessions, form registry entries, handlers, or subscriptions.

### Regression

All existing engine/renderer/form/list tests must remain green. Test count must not decrease. Do not delete, skip, weaken, or rewrite correct assertions to match new implementation behavior.

---

## Browser Acceptance

Use the running upstream app as the behavioral oracle when available:

```text
http://localhost:8110/login
```

Upstream observed contract:

```text
Username
  value: User
  placeholder: Type your username
  type: text

Password
  value: Passd-123
  placeholder: Type your password
  type: password

Primary action: LOGIN
Valid submit destination: /dashboard
```

Add or adapt the local executable browser gate so that the production `/login` route, not a fixture-only showcase, proves:

1. labels, input types, placeholders and initial values;
2. visible LOGIN action;
3. invalid input stays on Login and exposes validation state;
4. valid mock submit reaches `/dashboard`;
5. no browser console error occurs.

Do not compare Ionic internal markup or pixel-perfect screenshots. Compare user-observable roles, labels, values, messages, actions and routes.

---

## Validation Commands

Documentation is intentionally deferred for this feature until the `better-docs`/React conflict is handled separately.

Required code gates:

```bash
npx tsc -p tsconfig.spec.json --noEmit && \
npx tsc -p tsconfig.lib.json --noEmit && \
npx ng lint lib && \
npx ng test app --no-watch
```

Required builds:

```bash
npm run build:lib && \
npm run build:app && \
npm run build:app:prod && \
npm run format:check && \
npm run storybook:build
```

Run the executable browser gate covering production Login.

`npm run docs` is out of this feature's completion gate by explicit project decision for now.

---

## Scope Limits

Do not:

- modify the upstream repository;
- modify `refs/ui-decorators`;
- reinstall or downgrade dependencies;
- change React, Storybook, Tabler or documentation dependencies;
- port unrelated dashboard contents beyond the minimum destination needed to prove navigation;
- implement real authentication, tokens, storage security or backend calls;
- introduce a second renderer;
- keep the production Login dependent on renderer fixtures;
- undertake the deferred Tabler icon consolidation recorded in `.agents/handoffs/2026-09-20-icon-consolidation-analysis.md`;
- fix the deferred `better-docs` issue;
- reset, restore, stash or clean unrelated working-tree changes.

---

## Completion Evidence

When this port is finished, report:

- every production file added or changed;
- which upstream file each ported artifact came from;
- adaptations made for Angular 21, Ionic 9, local signals and unified renderer;
- metadata test evidence;
- integration/validation/handler test evidence with exact counts;
- browser gate result for production `/login`;
- complete validation command results;
- confirmation that fixtures remain private and production Login imports none of them;
- any migration casts and their required `MIGRATION NOTES` entries;
- any missing dependency handled through the repository Migration Protocol;
- any intentional divergence from upstream and its rationale.
