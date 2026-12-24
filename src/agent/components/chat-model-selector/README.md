# `DcfChatModelSelectorComponent`

Two-level model and reasoning-effort menu for the agent chat composer. The trigger shows a bolt icon, the selected model name, and a chevron. It shows the localized placeholder when no model is selected.

Selector: `<ngx-decaf-chat-model-selector>`.

The root menu has Model and, when supported, Effort rows. Model opens a searchable pane grouped by provider in catalogue order, with providerless models in the final localized Other group. Effort opens the selected model's effort list. The selector renders only supplied models; it never creates an automatic choice.

Model and effort options reserve a fixed leading check column, including on unselected rows. Their labels are left-aligned in a shared column; provider group headings and pane titles align with those labels.

## Import

```ts
import { DcfChatModelSelectorComponent } from '@decaf-ts/for-angular/agent';
```

## Inputs and outputs

| Member | Type | Default | Purpose |
| --- | --- | --- | --- |
| `models` | `AgentChatModel[]` | `[]` | Available models and optional reasoning choices. |
| `model` | `AgentChatModel \| string \| null` | `null` | Selected model object or id. |
| `effort` | `string \| null` | `null` | Selected reasoning effort id; null uses the model default. |
| `disabled` | `boolean` | `false` | Disables opening and selection. |
| `ariaLabel` | `string` | `''` | Optional trigger accessible name override. |
| `className` | `string` | `''` | Classes appended to root theme classes. |
| `uid` | `string` | generated | Per-instance component identifier. |
| `locale` | `string` model | `''` | Shared locale state. |
| `refreshing` | `boolean` model | `false` | Shared refreshing state. |
| `enableDarkMode` | `boolean` | `true` | Follows the media service dark palette when enabled. |
| `modelChange` | `AgentChatModel` output | — | Emits the chosen model. |
| `effortChange` | `string \| undefined` output | — | Emits the effort id, or undefined for provider default. |
| `openChangeEvent` | `boolean` output | — | Emits each open or closed transition. |

Models may include `reasoning: { efforts: [{ id, name }], defaultEffort? }`. When no default effort exists, the effort pane offers Provider default first. Search matches model name, id, and description, and hides groups without matches.

The panel opens upward. Rows use `role="menuitem"`; model groups use `role="group"`. Arrow keys move focus, Escape returns to the prior pane and then closes with focus on the trigger, and Tab or an outside click closes the menu. The model search field receives focus when its pane opens. Home, End, and Space remain available for search editing.

## Translation keys

The English and Portuguese catalogs define `component.agent.model_selector.label`, `trigger`, `search`, `model`, `effort`, `provider_default`, `other`, and `no_matching`.

## Theme

`chatModelSelectorTheme` in `theme.ts` owns all visual classes. The SCSS file contains only host positioning rules.
