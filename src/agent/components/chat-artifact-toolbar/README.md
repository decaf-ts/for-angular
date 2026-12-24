# DcfChatArtifactToolbarComponent

`DcfChatArtifactToolbarComponent` renders the available artifact kinds and requests the selected kind from its host.
Selector: `<ngx-decaf-chat-artifact-toolbar>`.

## Consumer API

Import `DcfChatArtifactToolbarComponent` from `@decaf-ts/for-angular/agent`.

| Signal | Type | Default | Purpose |
| --- | --- | --- | --- |
| `tools` | `AgentChatArtifactTool[]` | text, code, image, sheet | Available tool kinds, optional icon/label and disabled state. |
| `selected` | `AgentChatArtifactKind \| null` | `null` | Controlled active kind; null uses internal selection. |
| `disabled` | `boolean` | `false` | Disables all tools. |
| `toolSelectedEvent` | `output<AgentChatArtifactKind>` | — | Emits the selected kind. |
| `className` | `string` | `''` | Caller classes joined to the root theme. |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | shared signals | generated / empty / false / true | `IDecafComponent` contract members. |

## Selection behavior

The host can control selection through `selected`; when it is null, a successful activation updates the internal selection. A disabled toolbar or disabled tool does not change selection or emit. The `active` state always reads the controlled value first.

The default inventory contains one tool for each artifact kind. A custom tool may supply an icon name, an i18n label key and a disabled flag. Missing icons use the kind mapping, and missing label keys use `component.agent.artifact_toolbar.<kind>`.

## Controls and accessibility

Each action renders the root `ngx-decaf-button` with `aria-pressed`, `disabled` and an accessible name. Glyphs use the shared chat icon, which delegates to the root `ngx-decaf-icon`. The containing region has `role="toolbar"`, a translated name and an `aria-disabled` state. Controls are keyboard operable, have focus-visible outlines and 44px target dimensions.

## Theme and palette

`chatArtifactToolbarTheme` owns the root, control, state, icon and label classes. Active and inactive state slots own their complete border, background and text colors; the base slot does not set those properties. Dark and forced-colors variants are included. `NgxMediaService` applies the palette class unless `enableDarkMode` is false. SCSS only sets host layout sizing.

## Do not regress

- Preserve the four default kinds and their order.
- Preserve custom `labelKey`, `icon` and disabled values.
- Keep active/inactive color utilities mutually exclusive.
- Keep controlled selection precedence and do not emit when disabled.
- Keep both the library button and icon components in the rendered control path.

## Verification

`chat-artifact-toolbar.component.spec.ts` retains all six upstream cases and adds the generic contract proofs for signals, theme, styles, palette, library rendering, translated labels and focus targets.

`src/agent/components/chat-artifact-toolbar/chat-artifact-toolbar.stories.ts` keeps the upstream all-tools, code-selected, image-selected, disabled and custom-tools stories, with Controls, output Actions and a closing Dark mode story.
