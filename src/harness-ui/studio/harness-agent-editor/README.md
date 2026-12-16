# HarnessAgentEditor (`ngx-decaf-harness-agent-editor`)

Guide for LLM agents using this component. Read this before writing consumer code or
touching the component internals.

## What it is

The agent-profile editor form of the harness studio (`src/harness-ui`, entry
`@decaf-ts/for-angular/harness-ui`). It projects the bound `agent` into ten field signals and renders
identity, persona, model and budget, tools, memory scope and handoff panels. It persists nothing: a
submit emits `save` with a normalized `AgentProfileRequest`, the publish button emits `publish`. It
renders through `harness-agent-editor.component.html` and the `harnessAgentEditorTheme` slots
(`theme.ts`); it implements `IDecafComponent`, carries `@Dynamic()` and OnPush, and follows the media
service's dark palette.

## Consumer API

```html
<ngx-decaf-harness-agent-editor
  [agent]="selected"          <!-- AgentProfileView | undefined; default undefined -->
  (save)="save($event)"       <!-- AgentProfileRequest -->
  (publish)="publish()"       <!-- void -->
/>
```

| Member | Default | Contract |
| --- | --- | --- |
| `agent` | `undefined` | Input; the profile projected into the ten field signals. |
| `save` | - | Output; the normalized `AgentProfileRequest` on submit. |
| `publish` | - | Output; emitted by the publish button, which is disabled without an `agent`. |
| `name`, `description`, `persona`, `provider`, `model`, `cheapModel`, `fallbackModel`, `tools`, `memory`, `handoff` | `''` | Public field signals, repopulated from `agent` on every change (blank when absent). |
| `initials` | Computed | Avatar text: `AI` when empty, two uppercase letters for one word, first letters of the first two words. |
| `toolList` | Computed | Comma split, trimmed, empty entries filtered. |
| `setting(key)` | - | Value of `agent.settings[key]`; `—` for an absent or blank value, `String(value)` otherwise. |
| `onSubmit()` | - | Emits the normalized request (see below). |
| `uid` | Generated | `IDecafComponent` instance id (`dcf-harness-agent-editor-<value>`). |
| `locale`, `refreshing`, `className`, `elementClass`, `enableDarkMode` | `''`, `false`, `''`, computed, `true` | Shared `IDecafComponent` surface; `enableDarkMode` toggles `AngularEngineKeys.DARK_PALETTE_CLASS` from the media signal. |

## Request normalization

`onSubmit` (the form's `(submit)` calls `preventDefault()` first) emits:

- `name`, `persona` and `model` verbatim, even when blank;
- `description`, `provider`, `cheapModel`, `fallbackModel`, `memory` and `handoff` as `undefined` when
  blank, never as an empty string;
- `tools` as a trimmed, non-empty array from the comma-separated input.

The publish button renders `disabled` without an `agent` and emits `publish` only otherwise.

## i18n keys

Every rendered string is a `harness.studio.*` key resolved through `DcfTranslatePipe`:
`editor.{newTitle,editTitle,published,draft}`, `panel.{identity,persona,model,tools,memory,handoff}`,
`field.{name,description,persona,provider,model,cheapModel,fallbackModel,tools,memory,handoff,temperature,maxTokens,costCap}`,
`tools.empty`, `memory.{none,session,project,cross}`, `handoff.reviews` and `action.{save,publish}`.
No key is added by this component. The three `{{project}}`/`{{workspace}}`/`{{task}}` persona
variable chips are literal placeholder tokens, not translations.

## data-testid contract (do not regress)

| testid | Element |
| --- | --- |
| `agent-title` | Form title (`<h2>`, new or edit copy). |
| `agent-revision` | Model/revision line; rendered only when an agent is bound. |
| `agent-name-input`, `agent-description-input`, `agent-persona-input`, `agent-provider-input`, `agent-model-input`, `agent-cheap-model-input`, `agent-fallback-model-input`, `agent-tools-input`, `agent-memory-input`, `agent-handoff-input` | The ten editable controls. |
| `agent-save`, `agent-publish` | The submit and publish buttons. |

Accessibility structure: the tool list keeps `role="list"`, the memory scope keeps `role="group"`
with a translated `aria-label`, and the decorative avatar, tool dot and toggle keep `aria-hidden`.

## Gotchas

- The memory scope options are display-only today (no interaction); the session segment renders
  through the `scopeItemActive` slot. Do not make them inputs without a product decision.
- `pillSuccess`, `scopeItemActive` and `buttonPrimary` are complete class strings that repeat their
  base slot classes; binding only the variant slot drops the base layout.
- The sticky publish-disabled rule is `[disabled]="!agent()"`; the disabled look comes from the
  `button` slot's `disabled:` utilities.
- The editor and the layout stack below the `sm` breakpoint with Tailwind responsive utilities; do
  not reintroduce a media query in the component SCSS (host rule only).

## Spec

`harness-agent-editor.component.spec.ts` — four behavior tests plus the theme-slot, `IDecafComponent`
and dark-palette tests. Run:

`npm run test:fast -- --include='**/harness-agent-editor*.spec.ts'`
