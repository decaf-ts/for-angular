# DcfChatArtifactSkeletonComponent

`DcfChatArtifactSkeletonComponent` renders an accessible loading placeholder for an artifact panel or an inline artifact row. It is presentation-only and does not fetch data.

## Consumer API

Import the component from `@decaf-ts/for-angular/agent` and render `<ngx-decaf-chat-artifact-skeleton>`.

| Signal | Type | Default | Purpose |
| --- | --- | --- | --- |
| `variant` | `'full' \| 'inline'` | `'full'` | Chooses the panel or compact row layout. Unknown values fall back to full. |
| `lines` | `number` | `4` | Number of full-panel content bars; values below one render one bar. |
| `label` | `string \| null` | `null` | Caller-provided accessible loading label. |
| `className` | `string` | `''` | Additional classes applied to the themed root. |
| `uid` | `string` | generated | Stable per-instance identity from the shared component contract. |
| `locale` | `string` | `''` | Shared locale signal. |
| `refreshing` | `boolean` | `false` | Shared refresh model. |
| `enableDarkMode` | `boolean` | `true` | Enables palette synchronization from `NgxMediaService`. |

The component has no outputs. Its wrapper exposes `role="status"`, `aria-busy="true"` and a translated label. A supplied `label` overrides the catalog default.

## Layout and theme

`theme.ts` owns all Tailwind classes. The `variant` map contains the supported full and inline root states, while the remaining slots cover the header, placeholder bars, content and label. The full panel uses responsive flex sizing and both palette variants.

The bar gradient is component SCSS because Tailwind utilities do not express the moving gradient surface. Motion uses the shared reduced-motion utility. The status wrapper is not interactive and has no focus target.

The component follows the class-based dark palette and toggles its host through `NgxMediaService`. Set `enableDarkMode` to false when the caller owns palette application.

## Do not regress

- Preserve the full panel default, four-line default and minimum one rendered line.
- Preserve the inline variant label and the caller label override.
- Keep the root status role and busy state in both variants.
- Keep the translated defaults under `component.agent.artifact_skeleton` in both catalogs.
- Keep `variant` fallback behavior for unknown values.
- Keep class strings in `theme.ts`; the template consumes slots rather than authored utility strings.
- Keep the global motion reduction and the dark palette reaction.
- Do not replace the skeleton with a native control or a hand-made spinner.

## Verification and story

`chat-artifact-skeleton.component.spec.ts` covers the upstream behavior, signal API, root class joining, every theme slot and variant fallback, computed state styling, translated labels, palette reaction and the non-interactive status region.

`src/agent/components/chat-artifact-skeleton/chat-artifact-skeleton.stories.ts` preserves the upstream `fullPanel`, `inline`, `longDocument` and `customLabel` examples, adds Controls-driven defaults and closes with the Dark mode story.
