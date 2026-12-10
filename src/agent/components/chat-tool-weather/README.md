# DcfChatToolWeatherComponent

`ngx-decaf-chat-weather` renders a weather tool result: location, condition,
temperatures and loading or error feedback. It is a display component; the host
owns the forecast and the tool lifecycle.

## Consumer API

Import `DcfChatToolWeatherComponent` from `@decaf-ts/for-angular/agent`.

| Member | Kind | Purpose |
| --- | --- | --- |
| `location` | input signal | Forecast location. |
| `condition` | input signal | Optional caller-provided condition label. |
| `high`, `low` | input signals | Temperatures in the selected unit. |
| `unit` | input signal | Temperature suffix, defaulting to Celsius. |
| `night` | input signal | Selects the night icon and condition key. |
| `state` | input signal | `loading`, `success` or `error`; unknown runtime values fall back to success. |
| `error` | input signal | Optional caller-provided error message. |
| `className` | input signal | Additional classes appended to the theme root. |
| `uid`, `locale`, `refreshing`, `enableDarkMode` | component contract signals | Shared Decaf values. |

The component keeps the upstream input names and `ngx-decaf-chat-weather`
selector. It has no outputs.

## Rendering contract

- Day and night use `ngx-decaf-icon` with the corresponding icon name.
- Loading uses `ngx-decaf-spinner` in a busy status region with a translated
  screen-reader label.
- Errors use `role="alert"` and preserve caller text when supplied.
- The location is part of the accessible name. Temperature labels and default
  condition, loading and error messages come from `component.agent.chat_tool_weather`.
- Caller `condition` and `error` values override their translated defaults.
- `NgxMediaService` synchronizes the dark palette unless `enableDarkMode` is false.
- Tailwind utilities live in `theme.ts`; SCSS contains no active styling.

## Do not regress

- Keep the day/night variant and weather state visible through data attributes.
- Preserve `high`, `low` and unit formatting without rounding caller values.
- Keep the loading state out of the temperature and condition branches.
- Keep caller condition and error strings verbatim.
- Use library icon and spinner components; do not replace them with inline SVG or
  hand-built loading markup.

## Verification

`chat-tool-weather.component.spec.ts` covers the upstream rendering states,
input signals, theme slots, dark palette and accessibility contract. Run the
agent family include command in the family checks file.
