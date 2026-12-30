![Banner](./workdocs/assets/decaf-logo.svg)

# Decaf's Angular Module

> Current package version: **1.7.2** (see `package.json`). See
> [workdocs/reports/CHANGELOG.md](./workdocs/reports/CHANGELOG.md) for release history
> and [workdocs/reports/DEPENDENCIES.md](./workdocs/reports/DEPENDENCIES.md) for the dependency set.

![Licence](https://img.shields.io/github/license/decaf-ts/for-angular.svg?style=plastic)
![GitHub language count](https://img.shields.io/github/languages/count/decaf-ts/for-angular?style=plastic)
![GitHub top language](https://img.shields.io/github/languages/top/decaf-ts/for-angular?style=plastic)

[![Build & Test](https://github.com/decaf-ts/for-angular/actions/workflows/jest-coverage.yaml/badge.svg?event=pull_request)](https://github.com/decaf-ts/for-angular/actions/workflows/jest-coverage.yaml)
[![CodeQL](https://github.com/decaf-ts/for-angular/actions/workflows/codeql-analysis.yml/badge.svg)](https://github.com/decaf-ts/for-angular/actions/workflows/codeql-analysis.yml)[![Snyk Analysis](https://github.com/decaf-ts/for-angular/actions/workflows/snyk-analysis.yaml/badge.svg)](https://github.com/decaf-ts/for-angular/actions/workflows/snyk-analysis.yaml)
[![Release](https://github.com/decaf-ts/for-angular/actions/workflows/release-on-merge-pr.yml/badge.svg?event=pull_request)](https://github.com/decaf-ts/for-angular/actions/workflows/release-on-merge-pr.yml)

![Open Issues](https://img.shields.io/github/issues/decaf-ts/for-angular.svg)
![Closed Issues](https://img.shields.io/github/issues-closed/decaf-ts/for-angular.svg)
![Pull Requests](https://img.shields.io/github/issues-pr-closed/decaf-ts/for-angular.svg)
![Maintained](https://img.shields.io/badge/Maintained%3F-yes-green.svg)

![Line Coverage](workdocs/reports/coverage/badge-lines.svg)
![Function Coverage](workdocs/reports/coverage/badge-functions.svg)
![Statement Coverage](workdocs/reports/coverage/badge-statements.svg)
![Branch Coverage](workdocs/reports/coverage/badge-branches.svg)


![Forks](https://img.shields.io/github/forks/decaf-ts/for-angular.svg)
![Stars](https://img.shields.io/github/stars/decaf-ts/for-angular.svg)
![Watchers](https://img.shields.io/github/watchers/decaf-ts/for-angular.svg)

![Node Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fdecaf-ts%2Ffor-angular%2Fmaster%2Fpackage.json&label=Node&query=$.engines.node&colorB=blue)
![NPM Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fdecaf-ts%2Ffor-angular%2Fmaster%2Fpackage.json&label=NPM&query=$.engines.npm&colorB=purple)

Documentation available [here](https://decaf-ts.github.io/for-angular/)

Minimal size: ##PACKAGE_SIZE## kb gzipped


### Description

Angular 21 integration for Decaf: the rendering engine, metadata-driven components, directives, services, forms, i18n, and the feature secondary entry points that render Decaf models as Angular UI.



### Entry points

The package is a **core root** plus dedicated secondary entry points. Every
feature is exported only from its own entry point, so a core consumer never
installs a feature engine it does not use.

```bash
npm install @decaf-ts/for-angular
```

Then add only the optional peers required by the entry points you import:

| Entry point | Extra optional peers | Documentation |
| --- | --- | --- |
| `@decaf-ts/for-angular` (root) | none — uses the required Angular/Ionic/Decaf peers | this README |
| `@decaf-ts/for-angular/kanban` | `@angular/cdk@^21.2.14` | [kanban/README.md](./src/kanban/README.md) |
| `@decaf-ts/for-angular/scrum` | `@angular/cdk@^21.2.14` (through `/kanban`) | [scrum/README.md](./src/scrum/README.md) |
| `@decaf-ts/for-angular/gantt` | `@worktile/gantt@^21.0.0`, `html2canvas@^1.4.1`; `date-fns@^4` and `@date-fns/tz@^1` are used by the gantt locale and are not declared as peers — install them in apps importing `/gantt` | [gantt/README.md](./src/gantt/README.md) |
| `@decaf-ts/for-angular/charts` | `echarts@^6.1.0`, `@cortex-js/compute-engine@^0.147.0` | [charts/README.md](./src/charts/README.md) |
| `@decaf-ts/for-angular/math` | `mathlive@^0.111.1` | [math/README.md](./src/math/README.md) |
| `@decaf-ts/for-angular/code-editor` | the CodeMirror 6 family | [code-editor/README.md](./src/code-editor/README.md) |
| `@decaf-ts/for-angular/barcode` | `@bwip-js/browser@^4.11.4` | [barcode/README.md](./src/barcode/README.md) |
| `@decaf-ts/for-angular/calendar` | none | [calendar/README.md](./src/calendar/README.md) |
| `@decaf-ts/for-angular/agent` | `@decaf-ts/as-graph@^0.13.0`, `ng-diagram@^1.4.0` (through `/diagrams`), `@ai-sdk/angular@^3.0.166` | [agent/README.md](./src/agent/README.md) |
| `@decaf-ts/for-angular/terminal` | `@xterm/xterm@^6.0.0`, `@xterm/addon-fit@^0.11.0` (required by consumers of this entry, optional peers at package level) | this README |
| `@decaf-ts/for-angular/cron` | `cronstrue@^3.24.0` | [cron/README.md](./src/cron/README.md) |
| `@decaf-ts/for-angular/primitives` | none | [primitives/README.md](./src/primitives/README.md) |
| `@decaf-ts/for-angular/slots` | none | [slots/README.md](./src/slots/README.md) |
| `@decaf-ts/for-angular/diagrams` | `@decaf-ts/as-graph@^0.13.0`, `ng-diagram@^1.4.0` | [diagrams/README.md](./src/diagrams/README.md) |
| `@decaf-ts/for-angular/storyboard` | none | [storyboard/README.md](./src/storyboard/README.md) |
| `@decaf-ts/for-angular/harness-ui` | none (Angular surface of `@decaf-ts/harness`) | [harness-ui/README.md](./src/harness-ui/README.md) |
| `@decaf-ts/for-angular/ascii` | none | [ascii/README.md](./src/ascii/README.md) |
| `@decaf-ts/for-angular/ascii-kit` | none | [ascii-kit/README.md](./src/ascii-kit/README.md) |
| `@decaf-ts/for-angular/ascii-core` | none | [ascii-core/README.md](./src/ascii-core/README.md) |
| `@decaf-ts/for-angular/builders` | `gridstack` | source `src/builders/public-api.ts` |
| `@decaf-ts/for-angular/camera` | none | [camera/README.md](./src/camera/README.md) |
| `@decaf-ts/for-angular/files` | none | source `src/files/index.ts` |
| `@decaf-ts/for-angular/gen-ui` | none | [gen-ui/README.md](./src/gen-ui/README.md) |
| `@decaf-ts/for-angular/scanner` | `@zxing/ngx-scanner@^21.0.0`, `@zxing/library@^0.21.3`, `@zxing/browser@^0.1.4` (not declared as package peers; install in apps that import `/scanner`) | [scanner/README.md](./src/scanner/README.md) |

The model builder component (`DcfModelBuilderComponent`) lives in
`src/lib/components/builders/model/model-builder.component.ts`; it is currently
not re-exported from the root barrel (`src/lib/components/index.ts` omits the
`builders` barrel). The `/builders` secondary entry point exports the dashboard
builder (`DcfBuilderDashboardComponent`) and its catalog service instead.

Every entry point can be imported independently from the packed npm artifact.
Feature-to-feature dependencies are **`/scrum → /kanban`** (the sprint board and
backlog compose the shared Kanban primitives instead of shipping a second
drag/drop engine), **`/agent → /diagrams`** (the chat transcript reuses the
graph I/O viewer), and **`/ascii → /ascii-kit → /ascii-core`** (`/ascii` keeps
a deprecated `kit` namespace re-export from `/ascii-kit` for one minor and
re-exports `banner()` and the piece types from `/ascii-core` through its
`src/ascii/banner.ts` and `src/ascii/types.ts` shims; `/ascii-kit` builds on the
`/ascii-core` piece contract and `banner()` without depending on the piece
registry or the Angular components). `/diagrams` receives its code-editor and
model-builder surfaces through injection tokens, so it does not import those
entry points.

Because `/ascii` statically re-exports the deprecated `kit` alias, importing
`/ascii` still brings the `/ascii-kit` implementation into the bundle: the demo
`/features/ascii` route chunk includes the kit code and no separate kit chunk is
emitted yet. The split only reduces that chunk after the one-minor compatibility
alias is removed.

### Migrating to 1.2.0

`Primitive*` components and the `Slot*` registry were previously re-exported
from the root entry point. As of `1.2.0` they live in their own secondary
entry points and are **no longer exported from `@decaf-ts/for-angular`**.
Update imports:

```ts
// before
import { PrimitiveModelComponent, SlotRegistry } from "@decaf-ts/for-angular";

// after
import { PrimitiveModelComponent } from "@decaf-ts/for-angular/primitives";
import { SlotRegistry } from "@decaf-ts/for-angular/slots";
```

### Compatibility

| Package | Supported / tested |
| --- | --- |
| `@angular/*` | peer `^21.2.0` (Angular 21 line; lockfile resolves `21.2.26`) |
| TypeScript | Repository compiler: `6.0.3` (pinned in `package.json`) |
| Node / npm | `>=22.0.0` / `>=10.0.0` |
| `@ai-sdk/angular` | `^3.0.166` (optional peer — required by `/agent`) |
| Server rendering | Supported: components avoid import-time `window`/`document` access and emit host placeholders. |
| Zoneless | Not advertised or tested in this release. |

Development builds skip external font inlining so `npm run build` does not
require Google Fonts access during compilation. Production builds retain font
inlining.

Any Angular 21 host that pins `@angular/core`, `@angular/common` and (for
`/kanban` or `/scrum`) `@angular/cdk` to 21.x installs cleanly. A plain
`npm install` of the tarball in a **truly empty** directory can hit npm 11's
optional-peer resolution artifact: npm auto-installs `@angular/cdk`, floats
Angular to 22 and collides with this package's `^21.2.0` anchor. Use
`npm install @decaf-ts/for-angular --legacy-peer-deps` for a scratch or
non-Angular host. This is a documented npm resolver artifact, not a missing
manifest peer.

### How to Use

- [Initial Setup](./workdocs/tutorials/For%20Developers.md#_initial-setup_)
- [Installation](./workdocs/tutorials/For%20Developers.md#installation)
- Theming: override a semantic colour through its `--dcf-color-*` base (for example `--dcf-color-danger`); Ionic and the Tailwind scales follow it, and dark text uses a lighter step of the same base.
- Sizing: `--dcf-control-height` (36px; 42px on touch screens, a coarse primary pointer; the touch value is the single `--dcf-size-touch` token) sets the height of single-line fields and buttons. `--dcf-font-size` (14px; 16px on touch screens; a narrow window with a mouse keeps 36px / 14px) sets the base of the `text-xs` to `text-xl` scale.
  - Override either one on `:root` in a stylesheet loaded after the library theme. A plain `:root` override applies to every screen size, so repeat it inside `@media (pointer: coarse)` to keep a different touch value.
  - `--dcf-control-height` can also be set on any ancestor to resize that subtree. A scoped `--dcf-font-size` does not re-derive the text scale; override `--text-*` on that scope instead. An `@theme` override of `--text-*` has no effect.
- Breaking: the `ngx-decaf-add-properties` theme no longer has the `label`, `input`, `saveButton` and `removeButton` slots. Its fields and actions are `ngx-decaf-input` and `ngx-decaf-button`, which own their appearance.

## Basic usage

Install the package and the stylesheet, import `ForAngularCommonModule.forRoot()`
at the app root, and decorate your models with `ui-decorators` metadata:

```ts
// src/app/app.module.ts (or bootstrapApplication providers)
import { NgModule } from "@angular/core";
import { ForAngularCommonModule } from "@decaf-ts/for-angular";

@NgModule({ imports: [ForAngularCommonModule.forRoot()] })
export class AppModule {}
```

```scss
/* src/global.scss */
@use "@decaf-ts/for-angular/assets/main.scss";
```

```ts
import {
  Model,
  ModelArg,
  model,
  required,
} from "@decaf-ts/decorator-validation";
import { uimodel, uielement } from "@decaf-ts/ui-decorators";

@model()
@uimodel("ngx-decaf-crud-form")
export class User extends Model {
  @required()
  @uielement("ngx-decaf-crud-field", {
    type: "text",
    label: "user.name.label",
    placeholder: "user.name.placeholder",
  })
  name!: string;

  constructor(arg?: ModelArg<User>) {
    super(arg);
  }
}
```

Render it from a standalone component with the unified renderer:

```ts
import { Component } from "@angular/core";
import { DcfRendererComponent } from "@decaf-ts/for-angular";

@Component({
  selector: "app-user-page",
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="user" operation="create" />`,
})
export class UserPage {
  readonly user = new User();
}
```

The renderer resolves the model metadata through `NgxRenderingEngine` and
instantiates the registered `ngx-decaf-*` components. For direct Angular-only
usage, import `DcfCrudFormComponent` and the other standalone components
directly.

## Components

> The curve editor and math input below now live in the `/charts` and `/math`
> entry points. Import them from their dedicated entry point; the root barrel
> no longer re-exports feature components.

### `<ngx-decaf-curve-editor>`

Standalone interactive curve editor backed by Apache ECharts: a line series with draggable control points, drawn with linear or monotone cubic (Fritsch–Carlson, no overshoot) interpolation. The control points are the source of truth for the rendered curve; a LaTeX formula can also be set, and is sampled over the x range into control points. Curve drags regenerate the formula, so both stay consistent. MathLive and ECharts types never leak through the public API.

| Binding                 | Type                        | Description                                                                 |
| ----------------------- | --------------------------- | --------------------------------------------------------------------------- |
| `[(points)]`            | `CurvePoint[]` (`{ x, y }`) | Control points, kept sorted by ascending `x` (two-way)                      |
| `[(formula)]`           | `string`                    | LaTeX formula describing the curve (two-way)                                |
| `[interpolation]`       | `'monotonic' \| 'linear'`   | Interpolation strategy (default `'monotonic'`)                              |
| `[xRange]` / `[yRange]` | `[number, number]`          | Inclusive `[min, max]` domains (default `[0, 1]`)                           |
| `[lockEndpoints]`       | `boolean`                   | Pins the first/last points to the x range bounds and prevents their removal |
| `[height]`              | `number`                    | Rendered chart height in pixels (default `320`)                             |

Outputs: `pointAddedEvent` (`CurvePoint`), `pointRemovedEvent` (`CurvePoint`), `pointMovedEvent` (`{ index, point, previous }`), `curveChangedEvent` (sampled `CurvePoint[]`), `formulaChangedEvent` (`string`).

```html
<ngx-decaf-curve-editor
  [(points)]="points"
  [(formula)]="formula"
  [interpolation]="'monotonic'"
  [xRange]="[0, 10]"
  [yRange]="[0, 1]"
  [lockEndpoints]="true"
  (pointMovedEvent)="onPointMoved($event)"
>
</ngx-decaf-curve-editor>
```

### Chart components

Four CRD chart layout components backed by Apache ECharts are exported from the
`/charts` entry point: `ngx-decaf-line-chart`, `ngx-decaf-bar-chart`,
`ngx-decaf-pie-chart` and `ngx-decaf-scatter-chart` (base:
`ngx-decaf-chart`). In `READ` operation each renders its dataset; in
`CREATE`/`UPDATE` it also renders its decorated configuration model through
`ngx-decaf-renderer` (`DcfRendererComponent`). The same entry point exports the
Apex-backed family (`ngx-decaf-apex-chart`, `ngx-decaf-apex-bar-chart`,
`ngx-decaf-apex-line-chart`, `ngx-decaf-apex-pie-chart`,
`ngx-decaf-apex-radar-chart`, `ngx-decaf-apex-radial-chart`) with the same
binding contract, plus `VirtualDataset` for query-backed rows.

| Binding          | Type                                   | Description                                                                    |
| ---------------- | -------------------------------------- | ------------------------------------------------------------------------------ |
| `[operation]`    | `CrudOperations`                       | `READ` renders the chart; `CREATE`/`UPDATE` also render the configuration form |
| `[config]`       | `ChartConfig \| Model`                 | Plain configuration or a decorated family config model                         |
| `[dataset]`      | `VirtualDataset \| VirtualDatasetView` | Query source to sub-query or an already narrowed view                          |
| `[datasetQuery]` | `VirtualDatasetQuery`                  | Sub-query applied to a `VirtualDataset` source                                 |
| `[data]`         | `readonly unknown[]`                   | Direct rows, taking precedence over `dataset`                                  |
| `[height]`       | `number \| string`                     | Canvas height (default `320`)                                                  |

Outputs: `configChangedEvent` after a submitted configuration and
`chartErrorEvent` for dataset/render failures. `VirtualDataset` composes a sub-query over a global
`@decaf-ts/core` query — AND-combined conditions, the smaller limit and additive
offsets — and delegates execution to the source loader. See
[charts/README.md](./src/charts/README.md#chart-components) for the configuration
models, option builder and dataset examples.

```html
<ngx-decaf-bar-chart
  operation="READ"
  [dataset]="salesDataset"
  [datasetQuery]="{ where: regionCondition }"
  [config]="{ title: 'Sales', xField: 'month', yField: 'revenue' }"
>
</ngx-decaf-bar-chart>
```

### `<ngx-decaf-math-input>`

Standalone LaTeX formula input wrapping the MathLive `<math-field>` custom element (lazy-loaded on first render, no MathLive types in the public API). The field value is a plain LaTeX string emitted on every input.

| Binding         | Type      | Description                               |
| --------------- | --------- | ----------------------------------------- |
| `[(value)]`     | `string`  | LaTeX value, emitted on input (two-way)   |
| `[placeholder]` | `string`  | Placeholder shown when the field is empty |
| `[disabled]`    | `boolean` | Renders the field read-only               |

```html
<ngx-decaf-math-input [(value)]="formula" placeholder="f(x) = ..."></ngx-decaf-math-input>
```

Typical pairing: bind both components to the same `formula` string — editing the math field re-samples the curve over the x range, and dragging curve points regenerates the formula.

### `<ngx-decaf-agent-chat>`

Standalone agent conversation UI over a graph workflow run, exported from the
[`/agent`](./src/agent/README.md) secondary entry point. `/agent` reuses the graph
I/O viewer from [`/diagrams`](./src/diagrams/README.md) through its public
specifier, so it needs the same optional peers (`@decaf-ts/as-graph`,
`ng-diagram`) plus the `@ai-sdk/angular` peer that backs its conversation
state machine. The entry point ships the shell together with the SDK transport
seam (`AgentChatSdkTransport`, the `AgentChatUIMessage` envelope) and the
legacy `AgentChatTransport` contract (`send`/`replay`/`cancel`), the
`AGENT_CHAT_TRANSPORT`, `AGENT_CHAT_HISTORY_SOURCE` and
`AGENT_CHAT_KNOWLEDGE_BASE_SOURCE` injection tokens, the composer/message
models, the envelope fold (`agentChatFoldEnvelope`) and the
`AgentChatEnvelopeChunkProducer` that converts run envelopes into
`UIMessageChunk`s, the per-component `AgentChatService` conversation state,
the markdown transcript builder, the in-memory history/knowledge-base sources,
the media-URL scheme guard (`safeMediaUrl`), and the translation fallback pipe.
The shell owns only transient UI state (draft, staged attachments, drawers,
inline editing, selectors): it projects `AgentChatService` signals into the
`ngx-decaf-chat-*` component suite below and forwards user actions back to the
service and transport.

| Binding                 | Type                            | Description                                                                             |
| ----------------------- | ------------------------------- | --------------------------------------------------------------------------------------- |
| `[workflow]`            | `GraphWorkflowDocument \| null` | Workflow document the chat runs against (namespace chips derive from its auth metadata) |
| `[workflowId]`          | `string \| null`                | Backend workflow id to run (`null` clears a previously configured value)                |
| `[sessionId]`           | `string \| null`                | Conversation session id (generated as `agent-chat-<epoch>-<seq>` when unset)            |
| `[headerTitleKey]`      | `string`                        | Localized header title key (default `agent.chat.title`)                                 |
| `[headerTitleFallback]` | `string`                        | Header title fallback when the key is missing (default `Agent chat`)                    |
| `[knowledgeSources]`    | `AgentChatKnowledgeSource[]`    | Knowledge-base options offered in the composer                                          |
| `[suggestions]`         | `string[]`                      | Starter prompts shown above the composer on an empty transcript                         |
| `[slashCommands]`       | `AgentChatSlashCommand[]`       | Slash commands offered by the composer popover                                          |
| `[models]`              | `AgentChatModel[]`              | Models offered by the composer's model selector                                         |
| `[visibility]`          | `AgentChatVisibility`           | Initial conversation visibility (default `private`)                                     |
| `[showHistory]`         | `boolean`                       | Whether the history rail is rendered (default `true`)                                   |
| `[showKnowledgeBase]`   | `boolean`                       | Whether the knowledge-base selector is available (default `true`)                       |

Outputs: `downloadEvent` (`AgentChatTranscriptDownload` — the markdown transcript
payload built by the conversation toolbar), `historySelectedEvent`
(`AgentChatHistoryEntry` — a conversation picked in the history rail), and
`messageActionEvent` (`AgentChatMessageActionEvent` — a per-message action).

```html
<ngx-decaf-agent-chat
  [workflow]="document"
  [workflowId]="id"
  [suggestions]="suggestions"
  [slashCommands]="slashCommands"
  [models]="models"
>
</ngx-decaf-agent-chat>
```

The transcript is a `role="log"` live region with per-role styling,
action/attachment chips and auto-scroll; the composer handles Enter-to-send /
Shift+Enter newline, metadata-only attachments (file contents are never read),
and a knowledge-base selector forwarded as `knowledgeBaseIds` run inputs. A
collapsible telemetry strip shows per-roundtrip rows, the structured-object
panel reuses the graph I/O viewer for the latest structured output, and
namespace chips derive from the configured workflow document's auth metadata.

### Agent chat transports and data sources

The conversation runs on the `@ai-sdk/angular` `Chat` state machine (optional
peer, `^3.0.166`): `Chat` owns the transcript, streaming status and tool parts
from the transport seam onward, and `AgentChatService` projects `Chat.messages`
into the `AgentChatMessageView` read model the `ngx-decaf-chat-*` components
render. Compared with the envelope-fold model this replaces:

- `AgentChatService.messages` is a read-only projection of the SDK message
  list (a `computed` signal) — mutate the transcript through the service's
  `editMessage`/`removeMessage`/`setVote`/`reset` helpers instead of writing
  the signal;
- message ids are SDK-generated (`<runId>:assistant` for agent messages)
  rather than the old `user:<n>` / `error:<n>` local counters;
- the `pending` placeholder flag is retired — the SDK state machine owns the
  placeholder/streaming bookkeeping (the `streaming` view flag remains);
- `send`/`replay` schedule the roundtrip through the SDK and return
  immediately — stream/transport failures surface on the `error` signal (with
  the `backendAvailable` tri-state for backend unavailability) instead of
  rejecting the call.

Every run goes through the injectable `AGENT_CHAT_TRANSPORT` token. The
default `GraphRunAgentChatTransport` implements the SDK `ChatTransport` seam
(`AgentChatSdkTransport`) on top of the graph backend's `POST /graph/runs` +
SSE envelope stream, folding each envelope into `UIMessageChunk`s with
`AgentChatEnvelopeChunkProducer` (replay from sequence zero via
`reconnectToStream`, idempotent cancel). Decaf-owned domain state (telemetry
rows, structured-object history, backend availability) travels through the
`AgentChatSideChannelHandlers` side channel alongside the chunk stream, never
duplicated into the SDK message model. A transport that still implements the
legacy envelope-callback `AgentChatTransport` contract is bridged onto the SDK
seam automatically by `AgentChatLegacyChatTransportAdapter`, so existing
custom transports keep working unchanged. Override the token at component or
environment level to plug in an alternative transport (e.g. the scripted fake
transport below).

The history rail and knowledge-base selector read through the
`AGENT_CHAT_HISTORY_SOURCE` and `AGENT_CHAT_KNOWLEDGE_BASE_SOURCE` tokens.
Both default to an empty in-memory store; provide the seedable
`InMemoryAgentChatHistorySource` / `InMemoryAgentKnowledgeBaseSource` or your
own `AgentChatHistorySource` / `AgentChatKnowledgeBaseSource` implementation.

### `AgentChatFakeTransport` (scripted demo transport)

`AgentChatFakeTransport` is a deterministic, in-browser `AgentChatTransport`
used by the demo `/chat` page and the Storybook integration stories — no
network, no backend, no randomness. `configure({ scenario, speed })` selects
the scripted scenario (`conversation` or `structured-object`) and the playback
speed; every `send` replays it through the same envelope contract as the real
transport, exercising token-by-token streaming, reasoning and code blocks,
tool calls (orders, tracker, weather), workflow steps, progress, an approval
prompt, telemetry and a streamed structured object. Component families that
live outside the transcript (tool result cards, workflow status, progress,
agent steps, nested agents, approval, notifications) are delivered through the
demo-only `demoEvents![Banner](./workdocs/assets/decaf-logo.svg)

# Decaf's Angular Module

> Current package version: **1.7.2** (see `package.json`). See
> [workdocs/reports/CHANGELOG.md](./workdocs/reports/CHANGELOG.md) for release history
> and [workdocs/reports/DEPENDENCIES.md](./workdocs/reports/DEPENDENCIES.md) for the dependency set.

![Licence](https://img.shields.io/github/license/decaf-ts/for-angular.svg?style=plastic)
![GitHub language count](https://img.shields.io/github/languages/count/decaf-ts/for-angular?style=plastic)
![GitHub top language](https://img.shields.io/github/languages/top/decaf-ts/for-angular?style=plastic)

[![Build & Test](https://github.com/decaf-ts/for-angular/actions/workflows/jest-coverage.yaml/badge.svg?event=pull_request)](https://github.com/decaf-ts/for-angular/actions/workflows/jest-coverage.yaml)
[![CodeQL](https://github.com/decaf-ts/for-angular/actions/workflows/codeql-analysis.yml/badge.svg)](https://github.com/decaf-ts/for-angular/actions/workflows/codeql-analysis.yml)[![Snyk Analysis](https://github.com/decaf-ts/for-angular/actions/workflows/snyk-analysis.yaml/badge.svg)](https://github.com/decaf-ts/for-angular/actions/workflows/snyk-analysis.yaml)
[![Release](https://github.com/decaf-ts/for-angular/actions/workflows/release-on-merge-pr.yml/badge.svg?event=pull_request)](https://github.com/decaf-ts/for-angular/actions/workflows/release-on-merge-pr.yml)

![Open Issues](https://img.shields.io/github/issues/decaf-ts/for-angular.svg)
![Closed Issues](https://img.shields.io/github/issues-closed/decaf-ts/for-angular.svg)
![Pull Requests](https://img.shields.io/github/issues-pr-closed/decaf-ts/for-angular.svg)
![Maintained](https://img.shields.io/badge/Maintained%3F-yes-green.svg)

![Line Coverage](workdocs/reports/coverage/badge-lines.svg)
![Function Coverage](workdocs/reports/coverage/badge-functions.svg)
![Statement Coverage](workdocs/reports/coverage/badge-statements.svg)
![Branch Coverage](workdocs/reports/coverage/badge-branches.svg)


![Forks](https://img.shields.io/github/forks/decaf-ts/for-angular.svg)
![Stars](https://img.shields.io/github/stars/decaf-ts/for-angular.svg)
![Watchers](https://img.shields.io/github/watchers/decaf-ts/for-angular.svg)

![Node Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fdecaf-ts%2Ffor-angular%2Fmaster%2Fpackage.json&label=Node&query=$.engines.node&colorB=blue)
![NPM Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fdecaf-ts%2Ffor-angular%2Fmaster%2Fpackage.json&label=NPM&query=$.engines.npm&colorB=purple)

Documentation available [here](https://decaf-ts.github.io/for-angular/)

Minimal size: ##PACKAGE_SIZE## kb gzipped


### Description

Angular 21 integration for Decaf: the rendering engine, metadata-driven components, directives, services, forms, i18n, and the feature secondary entry points that render Decaf models as Angular UI.



### Entry points

The package is a **core root** plus dedicated secondary entry points. Every
feature is exported only from its own entry point, so a core consumer never
installs a feature engine it does not use.

```bash
npm install @decaf-ts/for-angular
```

Then add only the optional peers required by the entry points you import:

| Entry point | Extra optional peers | Documentation |
| --- | --- | --- |
| `@decaf-ts/for-angular` (root) | none — uses the required Angular/Ionic/Decaf peers | this README |
| `@decaf-ts/for-angular/kanban` | `@angular/cdk@^21.2.14` | [kanban/README.md](./src/kanban/README.md) |
| `@decaf-ts/for-angular/scrum` | `@angular/cdk@^21.2.14` (through `/kanban`) | [scrum/README.md](./src/scrum/README.md) |
| `@decaf-ts/for-angular/gantt` | `@worktile/gantt@^21.0.0`, `html2canvas@^1.4.1`; `date-fns@^4` and `@date-fns/tz@^1` are used by the gantt locale and are not declared as peers — install them in apps importing `/gantt` | [gantt/README.md](./src/gantt/README.md) |
| `@decaf-ts/for-angular/charts` | `echarts@^6.1.0`, `@cortex-js/compute-engine@^0.147.0` | [charts/README.md](./src/charts/README.md) |
| `@decaf-ts/for-angular/math` | `mathlive@^0.111.1` | [math/README.md](./src/math/README.md) |
| `@decaf-ts/for-angular/code-editor` | the CodeMirror 6 family | [code-editor/README.md](./src/code-editor/README.md) |
| `@decaf-ts/for-angular/barcode` | `@bwip-js/browser@^4.11.4` | [barcode/README.md](./src/barcode/README.md) |
| `@decaf-ts/for-angular/calendar` | none | [calendar/README.md](./src/calendar/README.md) |
| `@decaf-ts/for-angular/agent` | `@decaf-ts/as-graph@^0.13.0`, `ng-diagram@^1.4.0` (through `/diagrams`), `@ai-sdk/angular@^3.0.166` | [agent/README.md](./src/agent/README.md) |
| `@decaf-ts/for-angular/terminal` | `@xterm/xterm@^6.0.0`, `@xterm/addon-fit@^0.11.0` (required by consumers of this entry, optional peers at package level) | this README |
| `@decaf-ts/for-angular/cron` | `cronstrue@^3.24.0` | [cron/README.md](./src/cron/README.md) |
| `@decaf-ts/for-angular/primitives` | none | [primitives/README.md](./src/primitives/README.md) |
| `@decaf-ts/for-angular/slots` | none | [slots/README.md](./src/slots/README.md) |
| `@decaf-ts/for-angular/diagrams` | `@decaf-ts/as-graph@^0.13.0`, `ng-diagram@^1.4.0` | [diagrams/README.md](./src/diagrams/README.md) |
| `@decaf-ts/for-angular/storyboard` | none | [storyboard/README.md](./src/storyboard/README.md) |
| `@decaf-ts/for-angular/harness-ui` | none (Angular surface of `@decaf-ts/harness`) | [harness-ui/README.md](./src/harness-ui/README.md) |
| `@decaf-ts/for-angular/ascii` | none | [ascii/README.md](./src/ascii/README.md) |
| `@decaf-ts/for-angular/ascii-kit` | none | [ascii-kit/README.md](./src/ascii-kit/README.md) |
| `@decaf-ts/for-angular/ascii-core` | none | [ascii-core/README.md](./src/ascii-core/README.md) |
| `@decaf-ts/for-angular/builders` | `gridstack` | source `src/builders/public-api.ts` |
| `@decaf-ts/for-angular/camera` | none | [camera/README.md](./src/camera/README.md) |
| `@decaf-ts/for-angular/files` | none | source `src/files/index.ts` |
| `@decaf-ts/for-angular/gen-ui` | none | [gen-ui/README.md](./src/gen-ui/README.md) |
| `@decaf-ts/for-angular/scanner` | `@zxing/ngx-scanner@^21.0.0`, `@zxing/library@^0.21.3`, `@zxing/browser@^0.1.4` (not declared as package peers; install in apps that import `/scanner`) | [scanner/README.md](./src/scanner/README.md) |

The model builder component (`DcfModelBuilderComponent`) lives in
`src/lib/components/builders/model/model-builder.component.ts`; it is currently
not re-exported from the root barrel (`src/lib/components/index.ts` omits the
`builders` barrel). The `/builders` secondary entry point exports the dashboard
builder (`DcfBuilderDashboardComponent`) and its catalog service instead.

Every entry point can be imported independently from the packed npm artifact.
Feature-to-feature dependencies are **`/scrum → /kanban`** (the sprint board and
backlog compose the shared Kanban primitives instead of shipping a second
drag/drop engine), **`/agent → /diagrams`** (the chat transcript reuses the
graph I/O viewer), and **`/ascii → /ascii-kit → /ascii-core`** (`/ascii` keeps
a deprecated `kit` namespace re-export from `/ascii-kit` for one minor and
re-exports `banner()` and the piece types from `/ascii-core` through its
`src/ascii/banner.ts` and `src/ascii/types.ts` shims; `/ascii-kit` builds on the
`/ascii-core` piece contract and `banner()` without depending on the piece
registry or the Angular components). `/diagrams` receives its code-editor and
model-builder surfaces through injection tokens, so it does not import those
entry points.

Because `/ascii` statically re-exports the deprecated `kit` alias, importing
`/ascii` still brings the `/ascii-kit` implementation into the bundle: the demo
`/features/ascii` route chunk includes the kit code and no separate kit chunk is
emitted yet. The split only reduces that chunk after the one-minor compatibility
alias is removed.

### Migrating to 1.2.0

`Primitive*` components and the `Slot*` registry were previously re-exported
from the root entry point. As of `1.2.0` they live in their own secondary
entry points and are **no longer exported from `@decaf-ts/for-angular`**.
Update imports:

```ts
// before
import { PrimitiveModelComponent, SlotRegistry } from "@decaf-ts/for-angular";

// after
import { PrimitiveModelComponent } from "@decaf-ts/for-angular/primitives";
import { SlotRegistry } from "@decaf-ts/for-angular/slots";
```

### Compatibility

| Package | Supported / tested |
| --- | --- |
| `@angular/*` | peer `^21.2.0` (Angular 21 line; lockfile resolves `21.2.26`) |
| TypeScript | Repository compiler: `6.0.3` (pinned in `package.json`) |
| Node / npm | `>=22.0.0` / `>=10.0.0` |
| `@ai-sdk/angular` | `^3.0.166` (optional peer — required by `/agent`) |
| Server rendering | Supported: components avoid import-time `window`/`document` access and emit host placeholders. |
| Zoneless | Not advertised or tested in this release. |

Development builds skip external font inlining so `npm run build` does not
require Google Fonts access during compilation. Production builds retain font
inlining.

Any Angular 21 host that pins `@angular/core`, `@angular/common` and (for
`/kanban` or `/scrum`) `@angular/cdk` to 21.x installs cleanly. A plain
`npm install` of the tarball in a **truly empty** directory can hit npm 11's
optional-peer resolution artifact: npm auto-installs `@angular/cdk`, floats
Angular to 22 and collides with this package's `^21.2.0` anchor. Use
`npm install @decaf-ts/for-angular --legacy-peer-deps` for a scratch or
non-Angular host. This is a documented npm resolver artifact, not a missing
manifest peer.

 side channel so a host page can drive its own panels
from the same scripted run. `cancel` clears every pending timer and emits a
single `WORKFLOW_CANCELLED` terminal envelope. It implements the legacy
envelope-callback contract and is bridged onto the SDK seam automatically, so
the provider below needs no adapter.

```ts
providers: [
  AgentChatFakeTransport,
  { provide: AGENT_CHAT_TRANSPORT, useExisting: AgentChatFakeTransport },
];
```

### Chat component suite

The 44 `ngx-decaf-chat-*` standalone components exported from the same
[`/agent`](./src/agent/README.md) entry point. The shell composes most of them;
each is also usable on its own, and every user-facing string resolves through
the `agent.chat.*` i18n subtree via the `translateFallback` pipe
(`AgentTranslateFallbackPipe`), which renders a hardcoded English fallback
when the host provides no translation. Full per-component bindings live in
the source JSDoc and the Storybook stories (`npm run storybook`).

Image media in the attachment preview/part, artifact panel/document/editor and
tool-order cards flows through the exported `safeMediaUrl` guard: only
`https:`, `http:`, `blob:` and `data:image/*` URLs render — anything else
(including `javascript:`, non-image `data:` URLs and URLs containing control
characters) renders the component's placeholder/empty fallback instead.

#### Conversation and history

| Component                      | Selector                          | Purpose                                                                                        |
| ------------------------------ | --------------------------------- | ---------------------------------------------------------------------------------------------- |
| `ChatHeaderComponent`          | `ngx-decaf-chat-header`           | Chat header bar: title, namespace badges, history/knowledge-base/telemetry toggles             |
| `ChatIconComponent`            | `ngx-decaf-chat-icon`             | Inline SVG icon renderer with a fixed chat icon-name set                                       |
| `ChatConversationComponent`    | `ngx-decaf-chat-conversation`     | Scrollable transcript with autoscroll, empty state and markdown download                       |
| `ChatMessageComponent`         | `ngx-decaf-chat-message`          | Single message: role avatar/label, text and nested parts (attachments, tools, reasoning, code) |
| `ChatMessageActionsComponent`  | `ngx-decaf-chat-message-actions`  | Per-message copy/vote/edit/delete bar with role-aware defaults                                 |
| `ChatMessageEditorComponent`   | `ngx-decaf-chat-message-editor`   | Inline message editor (Escape cancels, Ctrl/Cmd+Enter saves)                                   |
| `ChatThinkingMessageComponent` | `ngx-decaf-chat-thinking-message` | Typing placeholder while the agent composes                                                    |
| `ChatGreetingComponent`        | `ngx-decaf-chat-greeting`         | Empty-state greeting or info card with optional call-to-action                                 |
| `ChatHistoryComponent`         | `ngx-decaf-chat-history`          | History sidebar/drawer fed by entries, an observable stream or an injected source              |
| `ChatHistoryItemComponent`     | `ngx-decaf-chat-history-item`     | Single history row with visibility badge and inline delete confirmation                        |

#### Composer and input

| Component                            | Selector                                 | Purpose                                                                                  |
| ------------------------------------ | ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| `ChatComposerComponent`              | `ngx-decaf-chat-composer`                | Auto-growing prompt composer: Enter-to-send, status-aware send/stop, clear-and-refocus   |
| `ChatAttachmentInputComponent`       | `ngx-decaf-chat-attachment-input`        | Attachment intake: file picker, drag-drop overlay, clipboard paste, MIME/size validation |
| `ChatAttachmentPreviewComponent`     | `ngx-decaf-chat-attachment-preview`      | Staged-attachment strip with thumbnails and per-item removal                             |
| `ChatAttachmentPartComponent`        | `ngx-decaf-chat-attachment-part`         | Sent attachment inside a message: image, decoded text or fallback chip                   |
| `ChatSuggestedActionsComponent`      | `ngx-decaf-chat-suggested-actions`       | Grid of starter prompts shown only in the empty state                                    |
| `ChatSlashCommandsComponent`         | `ngx-decaf-chat-slash-commands`          | Slash-command popover with prefix filtering and keyboard navigation                      |
| `ChatSuggestionDialogComponent`      | `ngx-decaf-chat-suggestion-dialog`       | Modal presenting an AI-generated suggestion (Enter applies, Escape ignores)              |
| `ChatModelSelectorComponent`         | `ngx-decaf-chat-model-selector`          | Searchable model dropdown filtering by name/id/provider/description                      |
| `ChatVisibilitySelectorComponent`    | `ngx-decaf-chat-visibility-selector`     | Private/shared visibility dropdown with optimistic update and rollback                   |
| `ChatKnowledgeBaseSelectorComponent` | `ngx-decaf-chat-knowledge-base-selector` | Knowledge-base panel: selectable entries, upload queue, deletion                         |

#### Reasoning, code and structured output

| Component                       | Selector                           | Purpose                                                                              |
| ------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------ |
| `ChatReasoningComponent`        | `ngx-decaf-chat-reasoning`         | Collapsible reasoning panel for model thinking content                               |
| `ChatCodeBlockComponent`        | `ngx-decaf-chat-code-block`        | Syntax-highlighted code block with header and copy button                            |
| `ChatStructuredObjectComponent` | `ngx-decaf-chat-structured-object` | Structured object rendered as flattened rows, with streaming ghost state and history |

#### Artifacts

| Component                            | Selector                                 | Purpose                                                                              |
| ------------------------------------ | ---------------------------------------- | ------------------------------------------------------------------------------------ |
| `ChatArtifactComponent`              | `ngx-decaf-chat-artifact`                | Artifact panel shell: title, kind/visibility badges, streamed text or image media    |
| `ChatArtifactDocumentComponent`      | `ngx-decaf-chat-artifact-document`       | Loads and displays an artifact document via an optional loader, with reload handling |
| `ChatArtifactEditorComponent`        | `ngx-decaf-chat-artifact-editor`         | Editable artifact content (code editor, text area or image preview)                  |
| `ChatArtifactSkeletonComponent`      | `ngx-decaf-chat-artifact-skeleton`       | Loading placeholder for artifact content                                             |
| `ChatArtifactToolbarComponent`       | `ngx-decaf-chat-artifact-toolbar`        | Toolbar of artifact kind tools emitting the selected kind                            |
| `ChatArtifactVersionFooterComponent` | `ngx-decaf-chat-artifact-version-footer` | Version navigation footer (older/newer, current version label)                       |
| `ChatArtifactDiffComponent`          | `ngx-decaf-chat-artifact-diff`           | Line diff between previous and current text with side-by-side/inline modes           |
| `ChatArtifactConsoleComponent`       | `ngx-decaf-chat-artifact-console`        | Resizable console log panel with level styling and clear action                      |

#### Tools and agent network

| Component                     | Selector                         | Purpose                                                                           |
| ----------------------------- | -------------------------------- | --------------------------------------------------------------------------------- |
| `ChatToolComponent`           | `ngx-decaf-chat-tool`            | Collapsible tool-call card: name, lifecycle state, input/output/error payloads    |
| `ChatToolOrdersComponent`     | `ngx-decaf-chat-tool-orders`     | Tool-result renderer for order lists (emits the selected order)                   |
| `ChatToolTrackerComponent`    | `ngx-decaf-chat-tool-tracker`    | Delivery-tracker tool result: packed / in transit / delivered progress            |
| `ChatToolWeatherComponent`    | `ngx-decaf-chat-weather`         | Tool-result renderer for the weather tool: location, condition, temperature range |
| `ChatWorkflowStatusComponent` | `ngx-decaf-chat-workflow-status` | Workflow step list with per-step status icons and optional serialized output      |
| `ChatAgentStepComponent`      | `ngx-decaf-chat-agent-step`      | One agent-network step: name, lifecycle status, input/output payloads             |
| `ChatNestedAgentComponent`    | `ngx-decaf-chat-nested-agent`    | Nested sub-agent transcript block with ancestry path and streamed text            |
| `ChatApprovalComponent`       | `ngx-decaf-chat-approval`        | Approval prompt for a suspended run, emitting resume/deny decisions               |
| `ChatProgressComponent`       | `ngx-decaf-chat-progress`        | Progress indicator driven by the latest run progress event                        |

#### Feedback

| Component                   | Selector                      | Purpose                                                                      |
| --------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| `ChatNotificationComponent` | `ngx-decaf-chat-notification` | Toast stack with severity icons, auto-dismiss timers and action forwarding   |
| `ChatTelemetryComponent`    | `ngx-decaf-chat-telemetry`    | Collapsible telemetry panel listing roundtrip rows with durations and tokens |
| `ChatReferenceTextComponent` | `ngx-decaf-chat-reference-text` | Renders user text with `@path`, `@folder/` and `/skill` chips (`parseReferenceTokens`); used by `ngx-decaf-chat-message` for user text only |
| `ChatSkillRowComponent` | `ngx-decaf-chat-skill-row` | Renders a `skill` tool call as a disclosure row (`resolveSkillRowView`) |

### `<ngx-decaf-terminal-surface>`

Web terminal front-door for human-in-the-loop agent interactions — the model's
`ask_user_question` questions and tool-approval requests — exported from the
`/terminal` secondary entry point together with the three child components
(`ngx-decaf-terminal-question`, `ngx-decaf-terminal-approval` and
`ngx-decaf-terminal-emulator`) and the snapshot/answer types. A host fetches pending `TerminalInteractionSnapshot`s
from its backend, feeds them to the surface, and posts the emitted answers
back; the decaf harness client mounts it on its `/terminal` page.

| Binding          | Type                            | Description                                                               |
| ---------------- | ------------------------------- | ------------------------------------------------------------------------- |
| `[interactions]` | `TerminalInteractionSnapshot[]` | Interaction snapshots (pending and settled)                               |
| `[activeId]`     | `string \| null`                | Interaction to focus; defaults to the first pending one                   |
| `[title]`        | `string`                        | Surface title override (default localized `agent.terminal.surface.title`) |
| `[disabled]`     | `boolean`                       | Blocks answering/cancelling (default `false`)                             |

Outputs: `selectEvent` (`string` — interaction id picked in the pending list),
`answerEvent` (`TerminalAnswerSubmission` — question answers or an approval decision
for the focused interaction), and `cancelEvent` (`TerminalCancelRequest` for the
focused interaction).

```html
<ngx-decaf-terminal-surface
  [interactions]="interactions()"
  [activeId]="activeId()"
  [disabled]="busy() !== null"
  (selectEvent)="setActive($event)"
  (answerEvent)="submitAnswer($event)"
  (cancelEvent)="cancelInteraction($event)"
>
</ngx-decaf-terminal-surface>
```

The child components can also be used directly:

- `<ngx-decaf-terminal-question>` renders one question interaction's
  `TerminalQuestionItem[]`: single- or multi-select options plus an optional
  custom answer per question, with `secret` questions rendered as masked
  inputs. Inputs: `[questions]`, `[disabled]`; outputs: `answeredEvent`
  (`TerminalQuestionResult`) and `cancelEvent`.
- `<ngx-decaf-terminal-approval>` renders one approval interaction's
  `TerminalApprovalPayload` — tool name and description, JSON-serialized
  arguments, request reason. Inputs: `[payload]`, `[reason]`, `[disabled]`;
  outputs: `decideEvent` (`TerminalApprovalDecision`, `{ approved }`) and
  `cancelEvent`.

### `<ngx-decaf-terminal-emulator>`

xterm-backed interactive terminal exported from the same `/terminal` entry point.
It is a thin Angular adapter with an inputs/outputs boundary: output arrives
through the `write(data)` and `reset(snapshot?)` methods, user input leaves on
`(dataEvent)` (`{ data, typed }`) and grid changes on `(resizeEvent)`
(`{ cols, rows }`); the host wires both to its PTY transport. `@xterm/xterm`
(`^6.0.0`) and `@xterm/addon-fit` (`^0.11.0`) are required by any consumer of
the `/terminal` entry (they stay optional peers at package level so consumers of
other entries do not need them): install them with
`npm install @xterm/xterm@^6.0.0 @xterm/addon-fit@^0.11.0`, otherwise bundling
the entry fails with `Could not resolve "@xterm/xterm"` and
`Could not resolve "@xterm/addon-fit"`. They are loaded lazily on first render;
if the runtime import fails (for example a blocked chunk), the component stays
mounted, inert, and shows the translated `agent.terminal.emulator.unavailable`
status message.
Inputs: `[writable]` (default `true`), `[scrollback]`, `[maxCols]`, `[maxRows]`,
`[ariaLabel]`, `[fontFamily]`, `[fontSize]`. Full contract:
[terminal-emulator/README.md](./src/terminal/components/terminal-emulator/README.md).

Labels resolve `agent.terminal.*` translation keys through the translate-fallback
pipe (`AgentTranslateFallbackPipe`, exported by the root library) and degrade to
built-in English fallbacks when the host provides no translations.

### `<ngx-decaf-calendar>`

Controlled month-grid calendar exported from the [`/calendar`](./src/calendar/README.md)
entry point: a fixed six-week grid (leading/trailing days from adjacent months
stay rendered and selectable), single-date selection by default with optional
range selection, host-owned event markers (up to three colour dots per day plus
a `+N` overflow counter) and month navigation. It is presentation only — the
host owns the rendered month, the selection and the events, so
`dateSelectedEvent`, `rangeSelectedEvent` and `monthNavigateEvent` are requests
the host applies back to the inputs. The entry point adds no runtime dependency
of its own: only `@angular/*` and the platform `Intl` API.

| Binding              | Type                              | Description                                                                                                              |
| -------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `[year]` / `[month]` | `number`                          | Rendered year and month (`month` is `1`-based; out-of-range values roll into adjacent years)                             |
| `[selectedDate]`     | `string \| null`                  | Selected local date key (`YYYY-MM-DD`), or `null`                                                                        |
| `[selectionMode]`    | `'single' \| 'range'`             | Selection behavior (default `'single'`); range mode reports completed ranges                                          |
| `[selectedRange]`    | `{ start, end } \| null`          | Controlled range selection; `end` stays `null` while choosing                                                            |
| `[calendarEvents]`   | `readonly CalendarEvent[]`        | Host-owned markers (`{ id, date, title, color?, data? }`) projected onto dates in host order; invalid dates are skipped |
| `[isDateDisabled]`   | `((date: string) => boolean) \| null` | Optional predicate disabling individual date keys                                                                   |
| `[minDate]` / `[maxDate]` | `string \| null`             | Earliest/latest selectable local date keys                                                                               |
| `[today]`            | `string \| null`                  | Override for the date marked as today (deterministic hosts/tests)                                                        |
| `[locale]`           | `string`                          | BCP 47 locale for month, weekday and accessible labels (empty follows the application language)                           |
| `[firstDayOfWeek]`   | `CalendarWeekday`                 | First grid column (`0` Sunday, `1` Monday; default `1`)                                                                  |

Outputs: `dateSelectedEvent` (`CalendarSelectionEvent`: `{ date, previousDate, year, month, day }`),
`rangeSelectedEvent` (`CalendarRangeSelectionEvent`: `{ start, end }`, emitted when a range end is selected),
and `monthNavigateEvent` (`CalendarMonthChangeEvent`: `{ year, month, previousYear, previousMonth, direction }`
with `direction` of `previous`, `next` or `today`). Keyboard navigation (arrows move by day/week,
`Home`/`End` jump to the week edges, disabled dates are skipped) with a roving tabindex is built in.
The accessible-label inputs (`label`, `previousMonthLabel`, `nextMonthLabel`, `todayLabel`), the
`instanceId` prefix and the exported pure date helpers are documented in
[calendar/README.md](./src/calendar/README.md).

```html
<ngx-decaf-calendar
  [year]="year()"
  [month]="month()"
  [selectedDate]="selectedDate()"
  [calendarEvents]="events"
  [selectionMode]="'single'"
  (dateSelectedEvent)="onSelected($event)"
  (monthNavigateEvent)="onMonthChange($event)"
>
</ngx-decaf-calendar>
```

Because the calendar is controlled, the host applies each emitted request back:

```ts
onSelected(event: CalendarSelectionEvent): void {
  this.selectedDate.set(event.date);
}

onMonthChange(event: CalendarMonthChangeEvent): void {
  this.year.set(event.year);
  this.month.set(event.month);
}
```

## Forms and hidden fields

`ui-decorators` owns the visibility interface and resolves visibility exactly
once into one boolean, `props.visibility.hidden`. `for-angular` implements that
interface: every consumer — the layout, the CRUD field, the rendering engine and
`NgxFormService` — reads only that boolean and never re-evaluates authored
metadata. There is no contract version or shared fixture.

Two kinds of authored visibility exist and they have different DOM effects:

- **Hide gates** (`@hideOn(...)`, `@hideFor(...)`, `@hidden(...)`, or an authored
  `props.hidden` value): the field stays in the render tree, hidden via
  `[hidden]`/`dcf-hidden`, but it is excluded from form participation — no
  control is registered, it contributes no validation, and it submits no payload
  key. This keeps server-managed columns such as `createdAt` / `updatedAt` out
  of create and update forms even when they are marked `@required()`.
- **Render gates** (`@showFor(...)` / `@renderIf(...)`, and a render-kind
  `@visibleIf(...)`): when the gate is not satisfied the host is not rendered at
  all — there is no field in the DOM to hide.

```ts
@uimodel('ngx-decaf-crud-form')
@model()
class TimestampedModel extends Model {
  @uielement('ngx-decaf-crud-field', { label: 'model.name.label' })
  name!: string;

  @required()
  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  @uielement('ngx-decaf-crud-field', { label: 'model.createdAt.label', type: 'date' })
  createdAt!: Date;
}
```

Set `includeHidden: true` on the field's `@uielement` props (or on a parent
subtree) to opt a hidden field back into form participation: the control is
registered, validated and submitted again. The field itself stays visually
hidden — `includeHidden` restores participation, not visibility.

```ts
@uielement('ngx-decaf-crud-field', {
  label: 'model.createdAt.label',
  type: 'date',
  includeHidden: true,
})
createdAt!: Date;
```

`props.hidden` is an authored input only: the engine resolves it once into
`visibility.hidden` and strips it from engine output. `hideSatisfied` is
removed; there is no mirror on the definition or its props. Read
`props.visibility.hidden` instead.

### How visibility is resolved

1. The engine reads the visibility gates (`@hideOn`, `@hideFor`, `@hidden`,
   `@showFor`/`@renderIf`, class-level `@hidden`) and any authored
   `props.hidden` value with the full render context (`globalProps.operation`,
   `namespace`/`namespaces`, feature flags).
2. It computes the decision **once per render pass** and writes a single
   boolean, `props.visibility.hidden`, onto the emitted field definition.
   Render-gate failure is carried separately as `renderSatisfied: false`, which
   removes the node instead of hiding it.
3. Consumers read only `props.visibility.hidden`; none of them re-invokes an
   authored `props.hidden` mapper or re-evaluates an operation or namespace
   array during change detection.
4. The engine returns `ResolvedFieldDefinition`, whose `children` are
   recursively `ResolvedFieldDefinition`s, so the boolean is guaranteed by the
   types at every depth. There is no runtime contract assertion and no
   development/production branch.

## Demo pages

The demo app served by `npm run start` (`http://localhost:8110`) ships one lazy
route per feature entry point, each exercising the public surface without a
backend. The routes in the table below live under the `/features` group and are
driven by page models in `src/app/models/*PageModel.ts`, except the custom
graph, diagrams and chat pages. Additional `/features` model routes cover
`scrum`, `kanban`, `gantt`, `cron-selector`, `medication-schedule`, `steps-form`,
`user-request`, `feature-flags`, `form-elements` and `ascii`; `/builders/*` and
`/harness/*` exercise those entry points.

| Route                        | What it exercises                                                                                                                                                                                                                                                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/features/barcode-model`    | [`/barcode`](./src/barcode/README.md): `renderBarcodeSvg` over an editable payload with symbology (all `BarcodeTypes`) and scale selectors, sanitized SVG output and the error path                                                                                                                                                                        |
| `/features/charts`           | [`/charts`](./src/charts/README.md): the CRD chart components in `READ` over an editable dataset with smooth/area/stack/legend/tooltip toggles, plus the curve editor's two-way `points`/`formula` binding and interpolation switch                                                                                                                         |
| `/features/code-editor`      | [`/code-editor`](./src/code-editor/README.md): `DcfCodeEditorComponent` in `code` and `formula` modes with preloaded snippets, live line/character counts and validity feedback                                                                                                                                                                           |
| `/features/math`             | [`/math`](./src/math/README.md): `DcfMathInputComponent` with example LaTeX snippets evaluated through `@cortex-js/compute-engine`, a clear action and an inline error state for formulas that cannot be evaluated                                                                                                                                         |
| `/features/storyboard`       | [`/storyboard`](./src/storyboard/README.md): `DcfStoryboardTutorialComponent` + `StoryboardTutorialService` running a four-step scenario with a custom non-blocking focus strategy, start/next/previous/abort/end controls and a live status/event readout                                                                                                  |
| `/features/diagrams`         | [`/diagrams`](./src/diagrams/README.md): `GraphRendererComponent` over an in-memory fixture node catalogue (no backend) with a two-node preview workflow and the input/output panels open                                                                                                                                                                  |
| `/features/calendar`         | [`/calendar`](./src/calendar/README.md): `DcfCalendarComponent` with host-owned month/selection signals, month navigation applied back from `monthNavigateEvent`, event add/remove with colour markers and locale following the app language                                                                                                          |
| `/features/chat`             | [`/agent`](./src/agent/README.md): `ngx-decaf-agent-chat` in fake mode over the deterministic `AgentChatFakeTransport` (no backend needed), with a conversation/structured-object scenario switcher and live panels for the non-transcript component families (tool results, workflow status, progress, agent step, nested agent, approval, notifications) |

## Running the graph UI against a backend

The graph pages (`/graph`, workflow list, runs) talk to a standalone `@decaf-ts/as-graph` backend
over `http://localhost:3000` (the `GRAPH_BACKEND_URL` injection token, default
`http://localhost:3000`). The UI is backend-agnostic: it lists whatever engine catalogue the backend
serves and gates create/run/save from the served capability manifest, so switching engines needs no
UI change.

The backend is booted by the `@decaf-ts/as-graph` standalone host. `for-angular` wires one script
per variant:

| Script                                          | Backend it boots                      |
| ----------------------------------------------- | ------------------------------------- |
| `npm run start:backend` / `start:backend:local` | local built-in engine                 |
| `npm run start:backend:mastra`                  | Mastra (`@mastra/core`)               |
| `npm run start:backend:dagster`                 | Dagster (needs `DAGSTER_GRAPHQL_URL`) |

`npm run start` runs the UI dev server on `http://localhost:8110`. To boot a backend and the UI
together, use `npm run start:dev` (local), `npm run start:dev:mastra`, or
`npm run start:dev:dagster`.

**Prerequisites**

- `@decaf-ts/as-graph` must be installed with the variant-capable standalone host
  (`lib/cjs/nest/graph/main.cjs`); if the installed version predates it, build and link the local
  `as-graph` package first.
- This repository installs every optional peer declared by `@decaf-ts/as-graph` and
  `@decaf-ts/integrations` as a development dependency, including the Mastra driver packages. The
  project `.npmrc` uses legacy peer resolution because some independently optional adapters declare
  incompatible peer ranges when installed together.
- `mastra`: Mastra's optional peers (including `@mastra/core@^1.77.0`) are installed for local
  backend testing.
- `dagster`: a Dagster gateway plus `DAGSTER_GRAPHQL_URL`; the `as-graph` package's
  `npm run prepare-it-tests` provisions the pinned fixture, and `npm run teardown-it-tests` stops it.
- `start:backend:dagster` reads `../as-graph/.env` and `.env.secret` when present, like the Mastra
  backend script, so `DAGSTER_GRAPHQL_URL` can live in either local file.

See the `@decaf-ts/as-graph` "Running each backend + UI combination" guide for the full setup, port,
and verification details.

**The `/workflows` catalogue** — `/workflows` is the catalog surface: it lists the selected engine's
served catalogue (`graph/engines/{engineId}/workflows`) and falls back to the legacy
`GET /graph/workflows` endpoint when the manifest does not advertise catalogue browsing. Create
Workflow routes to the empty canvas (`graph/create`) only when the selected engine's served manifest
allows authoring (`canCreateWorkflow`); otherwise the button is hidden and its tooltip reports that
the engine does not support creating workflows.

**Row-click navigation & deep links** — clicking a catalogue row opens the workflow's own
`/workflows/:workflowId` editor route (forwarding the selected engine as `?engine=`), and the route
also works as a direct deep link: without the query parameter the page resolves through the served
manifest's default engine, and an unknown engine disables Run instead of falling back permissively.
A row may carry `runnable: false` — a read-only canonical document the engine serves but does not
execute — which disables that row's Run action (and Run on the editor page) with a read-only
explanation. See
[Workflow deep link & row navigation](./workdocs/graph/workflow-deep-link.md).

**Run console & failed runs** — the run console is a docked bar that stays mounted while lowered and
animates its drawer open on demand; a `workflow.failed` terminal surfaces on the canvas as an alert
with the engine's structured error, anchors the failure on the node the run was working on (so an
engine-level failure never reads as a neutral canvas), and records a `failed` entry in the console.
See [Run console & failed-run surfacing](./workdocs/graph/run-console.md).

**Editor side panels & typed inputs** — the floating Workflow inputs / Run result panels collapse to
rails while the canvas re-fits around them; each typed workflow-input field can be dragged onto the
canvas (or placed with its `+` button) to move its input boundary, with the control type derived
from the port's declared value schema. See
[Editor side panels & typed workflow inputs](./workdocs/graph/editor-side-panels.md).

**Loop editor** — a foreach body is an ordered mandatory chain with labeled edges (`item`, the next
node's input port, `loop`); the add-node ghost is an editor-only affordance for an empty loop and is
never persisted into the document, deleting a mid-loop node repairs the chain, and ghosts are not
projected while a run is on the canvas. See [Loop editor](./workdocs/graph/loop-editor.md).

**Node I/O panels** — after a run, each node's inputs/outputs render capped at
`GRAPH_IO_PANEL_LIMIT` (default 256 KB / 2000 lines, provider-overridable) so a large run payload
cannot overflow the page; a download action fetches the entire untruncated payload from the run
detail endpoint (requires the run id and node id). See
[Node I/O panel](./workdocs/graph/node-io-panel.md).

**Editor chrome, pinning & transfer** — the editor ships a unified inspector dock
(Parameters/Settings/Docs/Output), a trigger-first node picker, expression/condition editing,
node disable + status pill, run-data viewer modes (`json|table|schema|raw|binary`), engine-capability
gating, canvas zoom + expand/collapse-all, sticky notes, run-from-node / retry-from-failed-node,
data pin/unpin, and file/JSON import-export with a templates gallery (n8n mapping documented under
`src/diagrams/components/graph/n8n/README.md`). Publish/draft remains backlog and is hidden behind a
capability gate. See [Pinning UI](./workdocs/graph/pinning-ui.md) and
[Execution events](./workdocs/graph/execution-events.md).

**Canvas ports, boundaries & annotations** — document port handles stay canonical; only an output handle that collides
with an input on the same node (e.g. `core.flow.log:value`) gets a canvas-only `__out` suffix. Workflow input/output
boundaries project as `input-*`/`output-*` nodes whose dragged positions persist in `document.ui.boundaryPositions`,
and sticky notes persist under `document.ui.annotations` (engine-ignored). The floating zoom/fit and
expand/collapse-all controls are driven through `GraphCanvasControlService`. See
[Canvas ports, boundaries & annotations](./workdocs/graph/canvas-ports-and-annotations.md).

**Verification** — with a backend on `:3000`, open `http://localhost:8110/workflows`; the workflow
table lists the selected engine's scenarios. The UI unit tests for this surface are
`npm run test:graph`, and the per-engine UI validation lane — booting each engine's backend and
driving list/show/replay/node-I-O for every fixture with Playwright — runs through
`tests/playwright/graph/per-engine/run-per-engine-ui.sh`. All graph components carry Storybook
stories (`npm run storybook`); every built-in functional node kind additionally gets a
working-workflow story that plays a real run against the backend selected by the story URL
(boundary kinds excluded) — see
[Storybook working-workflow stories](./workdocs/graph/storybook-working-workflows.md).

### Editor dark mode & accessibility gate

The graph editor surfaces carry their palette in `src/diagrams/assets/theme/graph-theme.scss` (`--gx-*`
custom properties, plus canvas `--ngd-*` remaps): the `:root` values are byte-identical to the
literals they replaced (light mode pixel-for-pixel unchanged), and the dark palette applies under
both triggers the decaf engine uses — `html.dcf-palette-dark` (engine toggle) and
`@media (prefers-color-scheme: dark)` (OS preference) — so the editor follows both without touching
surfaces outside the graph editor. Host apps embedding the editor must load `graph-theme.scss`
globally. The editor is covered by an axe-core accessibility gate
(`tests/playwright/graph/a11y.spec.ts`, WCAG 2.x AA) over the canvas/toolbar/palette, the inspector
dock and inline editor, the node/switch editors, the model-builder surface, the workflow-create
modal, and the workflow/executions lists — including a forced dark-mode pass. The P5-01 run records
**0 axe violations** across 9 desktop and 13 mobile (`@390`/`@320`) surfaces, **≥44×44 touch
targets** (rendered 45×45), no horizontal scroll, and the mobile bottom-sheet inspector.

## Harness UI (`/harness-ui`)

`@decaf-ts/for-angular/harness-ui` is the Angular surface of the `@decaf-ts/harness` application: standalone, `OnPush` screens plus a typed `HttpClient` client for the harness work-management, AI-plane, Studio, and workflow REST routes. It is an application surface, not a general-purpose widget, so the host must serve the harness API. When the UI and API are on different origins, set `globalThis.HARNESS_API_BASE_URL` (trailing slashes trimmed); otherwise `HARNESS_UI_API_BASE` resolves to same-origin (`""`).

| Export | Selector / role |
| --- | --- |
| `HarnessBoardPage` | `ngx-decaf-harness-board-page` — board columns from `GET /board`, `projectId` input, source intake |
| `HarnessProjectsPage` | `ngx-decaf-harness-projects-page` — project list/create/edit over `/projects`; the create/edit form captures name, key, description, default branch, and visibility |
| `HarnessProjectSettings` | `ngx-decaf-harness-project-settings` — project settings section |
| `HarnessWorkspacesPage` | `ngx-decaf-harness-workspaces-page` — registry list/selection, session attachments, active/archived sessions and the bounded-index tag; **New workspace** dialog (folder path + folder browser/create that defaults to the first allowed root and surfaces `403` policy errors for protected, outside-root, or symlink-escaping paths; title; optional project assignment), explorer with in-harness markdown/code/text/raster-image previews (`GET /workspaces/:id/files/raw` serves raster images only and returns `415` for SVG/other types; SVG is previewed as code/text), and a **New session** link scoped to the selected workspace |
| `HarnessWorkspaceFilesTab` | `ngx-decaf-harness-workspace-files-tab` — workspace files inspector tab (`workspaceId` input) with an inline file preview using `HarnessFilePreviewComponent` |
| `HarnessWorkspaceSessionPage` | `ngx-decaf-harness-workspace-session` — workspace session (files, diff, transcript) surface plus a **New session** link when `workspaceId` is set |
| `HarnessFilePreviewComponent`, `filePreviewKind`, `HarnessFilePreviewKind` | `ngx-decaf-harness-file-preview` — shared in-harness preview for markdown, raster images, code, and plain text; `filePreviewKind(path)` classifies by extension and treats SVG as code rather than an image; markdown links are restricted to `http(s)://`, `mailto:`, `#fragment`, root-relative `/…`, and only `./`/`../` relative paths (protocol-relative and backslash-leading links are rejected) |
| `HarnessWorkspacePickerComponent` | `ngx-decaf-harness-workspace-picker` — workspace selector control |
| `HarnessScopedCredentialsComponent` | `ngx-decaf-harness-scoped-credentials` — scoped credential-binding editor |
| `HarnessScopedIntegrationsComponent` | `ngx-decaf-harness-scoped-integrations` — scoped integration-binding editor |
| `GraphCanvas` | `ngx-decaf-graph-canvas` — layered task-DAG canvas (`projectId`/`graph`/`height` inputs) |
| `RunGraphMini` | `ngx-decaf-run-graph-mini` — compact read-only graph summary (`graph`/`projectId`/`label` inputs) |
| `HarnessProvidersPage` | `ngx-decaf-harness-providers-page` — AI provider models and settings (`catalog`/`modelProviders` inputs; `settingsSave` output of `{ providerId, values }`); distinguishes built-in catalog providers (`Catalog · not configured`) from user-configured providers, sets the first configured provider as default when none is selected, and shows a success notice plus inline submit errors |
| `HarnessProviderManagerComponent` | `ngx-decaf-harness-provider-manager` — presentation-only add/edit/test/set-default/remove surface for custom providers; validates draft fields (id, label, baseUrl, models, defaultModel, credential) and renders inline errors without emitting on invalid input; emits intent outputs with either a raw `apiKey` (accepted once, encrypted server-side; responses expose only `credentialRef` + `hasCredential`) or a credential reference, plus `autoOpen`, `initialDraft`, and `successMessage` inputs |
| `HarnessRecoveryCardComponent` | `ngx-decaf-harness-recovery-card` — inline auto-resume recovery card: undecided/progress rows, resume/dismiss/acknowledge, policy and crash-loop notes; renders nothing when empty |
| `HarnessRecoverableGroupComponent` | `ngx-decaf-harness-recoverable-group` — sidebar **Recoverable** group of interrupted sessions; renders nothing when there is nothing to recover |
| `HarnessSessionActivitiesComponent` | `ngx-decaf-harness-session-activities` — Session panel **Activities** sections from additive `session-activity` contributions; empty/hidden when nothing reports |
| `HarnessRewindConfirmComponent` | `ngx-decaf-harness-rewind-confirm` — retract-message confirmation dialog for the `rewind` plugin; inert while `open` is `false` |
| `HarnessMemorySkillsComponent` | `ngx-decaf-harness-memory-skills` — memory-plugin skill list, rename/merge before/after preview, reversible history, and custom-root/evolution settings |
| `HarnessRunnersPage` | `ngx-decaf-harness-runners-page` — agent runner capabilities (`catalog`/`runners` inputs) |
| `HarnessUsagePage` | `ngx-decaf-harness-usage-page` — cost rows and usage widgets (`rows`/`catalog`/`usageWidgets`/`loading`/`error` inputs) |
| `HarnessCostAttributionPage` | `ngx-decaf-harness-cost-page` — cost attribution rows, provider limits and budget meter (`rows`/`providerLimits`/`guardrails` inputs) |
| `HarnessProviderLimit`, `HarnessBudgetGuardrails` | usage types — per-provider cap (`id`/`label`/`used`/`limit`/`unit`) and budget guardrails (`perRunCap`/`hardStop`/`askFirst`/`alertAt`/`fallback`) |
| `HarnessAgentLibrary` | `ngx-decaf-harness-agent-library` — Studio agent library, editor, published versions, and test bench over `/agents` |
| `HarnessAgentEditor` | `ngx-decaf-harness-agent-editor` — agent profile form (`agent` input, `save`/`publish` outputs) |
| `HarnessAgentTestBench` | `ngx-decaf-harness-agent-test-bench` — one-shot agent run over `POST /agents/:id/test` (`agent` input) |
| `HarnessAgenticRunPage` | `ngx-decaf-harness-agentic-run` — live agentic-run transcript and delegation tree |
| `HarnessAgentHierarchyPage` | `ngx-decaf-harness-agent-hierarchy` — agent hierarchy editor over the hierarchy REST routes |
| `HarnessWorkflowCanvas` | `ngx-decaf-harness-workflow-canvas` — single mixed-block workflow canvas over `/workflows` (palette, inspector, validate, publish, run, human gate) |
| `HarnessBlockPalette` | `ngx-decaf-harness-block-palette` — the nine block kinds; emits `add` |
| `HarnessBlockInspector` | `ngx-decaf-harness-block-inspector` — per-block fields, agent picker, remove (`block`/`agents` inputs, `change`/`remove` outputs) |
| `BLOCK_KINDS`, `BLOCK_PALETTE`, `deriveBlockMix`, `defaultDocument`, `newBlock`, `blockClassOf`, `isLlmKind` | workflow block taxonomy/constants and the client-side block-mix helpers used by the canvas |
| `HarnessEvalsPage` | `ngx-decaf-harness-evals-page` — eval suite list/create over `/evals` |
| `HarnessEvalRunPage` | `ngx-decaf-harness-eval-run-page` — eval run progress and per-case results |
| `HarnessEvalResultsPage` | `ngx-decaf-harness-eval-results-page` — eval comparison/results |
| `HarnessPromptEvalPage` | `ngx-decaf-harness-prompt-eval-page` — prompt comparison over `/evals/prompt` |
| `HarnessIntegrationsPage` | `ngx-decaf-harness-integrations-page` — provider connections, status/field mapping and sync, with scoped credential/integration bindings |
| `HarnessDecisionsComponent` | `ngx-decaf-harness-decisions` — chat decision cards |
| `HarnessPlanTableComponent` | `ngx-decaf-harness-plan-table` — plan-step table |
| `HarnessShellComponent` | `ngx-decaf-harness-shell` — app shell (rail, routed content, command palette) |
| `HarnessBreadcrumbComponent` | `ngx-decaf-harness-breadcrumb` — destination breadcrumb trail |
| `HarnessCommandPaletteComponent` | `ngx-decaf-harness-command-palette` — command-palette overlay |
| `HarnessUiApi`, `HARNESS_UI_API_BASE` | typed REST client and base-URL injection token |
| `asWorkflowRunEvent` | type guard narrowing an SSE workflow-run frame to `WorkflowRunEvent` |
| `HarnessSessionGroup`, `HarnessSessionTimestamps` | session-grouping types consumed by `groupSessionsByRecency` (`today`/`yesterday`/`earlier` buckets) |
| `createHarnessCostClient`, `HarnessCostClientError`, `normalizeCostRow` | typed client for `GET /ai/cost` and `GET /ai/cost/totals`; every returned row is runtime-validated and normalized by `normalizeCostRow` (string `provider`/`model` and valid `createdAt` required, currency→`USD`, non-finite numbers→0, unusable rows dropped) |
| `normalizeModelProvider` / `normalizeAgentRunner` / `normalizeUsageWidget`, `collectModelProviders` / `collectAgentRunners` / `collectUsageWidgets`, `summarizeCostRows` | AI contribution normalizers, catalog collectors and cost aggregation over the `GET /plugins/ui-contributions` body |

The Providers, Runners and Usage screens are contributed by the `providers`, `runners` and `cost` plugins; enable them on the harness server through the plugin allowlist (`PLUGINS__ENABLED__N`) or the patch overlay. See the `@decaf-ts/harness` README's "AI plane" and "Screens and plugins" sections for provider routing, cost endpoints, and enable/disable semantics.

The Studio and workflow screens are contributed by the harness `studio.agents` and `studio.workflows` plugins. `HarnessUiApi` adds typed methods for both surfaces — `agents`/`agent`/`createAgent`/`updateAgent`/`publishAgent`/`agentVersions`/`testAgent` and `workflows`/`workflow`/`createWorkflow`/`updateWorkflow`/`deleteWorkflow`/`validateWorkflowDocument`/`publishWorkflow`/`workflowVersions`/`runWorkflow`/`workflowRuns`/`workflowRun`/`resumeWorkflowRun`. The canvas re-derives the `deterministic`/`llm`/`mixed` badge locally through `deriveBlockMix` so the header updates before saving. All Studio/workflow strings live under the `harness.studio.*` and `harness.workflow.*` i18n namespaces in both `en` and `pt`; testing helpers (`agentProfileView`, `workflowView`, `workflowRunView`, `blockMix`, `settleFixture`, …) ship from the harness-ui testing module.

`HarnessUiApi` also exposes the workspace onboarding and explorer methods `createWorkspace`, `workspacePickerList`, `workspacePickerCreate`, `workspaceFileMeta`, and `workspaceFileBlob` with the `CreateWorkspaceRequest`, `WorkspaceCreateValue`, `WorkspacePickerEntry`, `WorkspacePickerListing`, and `WorkspaceFileMeta` types; `createFakeHarnessApi` includes their jest mock defaults. `HarnessProviderWriteRequest`, `HarnessProviderUpdateRequest`, and `HarnessProviderDraft` carry the optional raw `apiKey` field alongside `credentialRef`.

## FAQ and known issues

**I imported `ForAngularComponentsModule` and it is not exported.**
There is no `ForAngularComponentsModule`; components are standalone exports
from `@decaf-ts/for-angular`, and the shared module is
`ForAngularCommonModule.forRoot()`.

**Where are `CrudFormComponent`, `NgxSvgDirective`, `DecafTranslatePipe`, etc.?**
The Angular port renamed the public classes to the `Dcf` prefix:
`DcfCrudFormComponent`, `DcfCrudFieldComponent`, `DcfSvgDirective`,
`DcfTooltipDirective`, `DcfTranslatePipe`, `DcfTruncatePipe`,
`DcfSafeHtmlPipe`. `ModelRendererComponent` and `ComponentRendererComponent`
were replaced by the single `DcfRendererComponent` (`ngx-decaf-renderer`).

**My `@uielement("input", ...)` field does not render.**
for-angular renders registered Angular components, not HTML primitives. Use a
registered selector such as `ngx-decaf-crud-field` (or your own `@Dynamic()`
component) and always give `ngx-decaf-crud-field` a translated `label` key.

**A hidden field vanished from the form instead of rendering hidden.**
`@showFor`/`@renderIf` (and render-kind `@visibleIf`) are render gates: when
unsatisfied, `renderSatisfied` is `false` and the host is removed. `@hideOn`,
`@hideFor`, and `@hidden` keep the field in the tree with
`props.visibility.hidden === true`; it is excluded from form participation
unless `includeHidden: true`.

**Why is `props.hidden` not on the rendered field definition?**
It is an authored input only. The engine resolves visibility once and exposes
`props.visibility.hidden`; `hideSatisfied` no longer exists.

**`NgxRenderingEngine.get()` is not typed as an Angular engine.**
Use `NgxRenderingEngine.instance()` for the shared typed singleton, or cast the
inherited `RenderingEngine.get()` result.

**Dark mode does nothing.**
Dark mode is opt-in. Call `provideDecafDarkMode()` in app providers (or
`NgxMediaService.allowDarkMode()` before service construction); otherwise the
media service resolves to light unconditionally.

**Why do components render unstyled?**
The host application must load `@decaf-ts/for-angular/assets/main.scss` from
its global stylesheet; the common module and components load no CSS.

**Where do I import the model builder component?**
`DcfModelBuilderComponent` exists at
`src/lib/components/builders/model/model-builder.component.ts` but is not
re-exported from the root barrel yet (source gap recorded for CTO). The
`/builders` secondary entry point exports the dashboard builder
(`DcfBuilderDashboardComponent`) instead.

**I cannot import graph classes from `@decaf-ts/for-angular/graph`.**
Graph UI code lives under `src/diagrams/components/graph` and is published
through the `/diagrams` secondary entry point:
`@decaf-ts/for-angular/diagrams`.

**Why does the translate pipe show raw keys?**
`I18nLoader.enabled` is false or the translation resource is missing; call
`provideDecafI18nConfig({ fallbackLang: "en", lang: "en" }, resources, false, true)`
(the fourth argument enables library keys) and check the resource path.

## Coding Principles

- group similar functionality in folders (analog to namespaces but without any namespace declaration)
- one class per file;
- one interface per file (unless interface is just used as a type);
- group types as other interfaces in a types.ts file per folder;
- group constants or enums in a constants.ts file per folder;
- group decorators in a decorators.ts file per folder;
- always import from the specific file, never from a folder or index file (exceptions for dependencies on other packages);
- prefer the usage of established design patters where applicable:
  - Singleton (can be an anti-pattern. use with care);
  - factory;
  - observer;
  - strategy;
  - builder;
  - etc;

## Development Scripts

Always run checks through these scripts (not `ng`, `vitest` or `playwright` directly).

- `npm start`: clean `.angular` and serve the demo app on http://localhost:8110 (`prestart` applies the local environment).
- `npm run start:backend`: start the `@decaf-ts/as-graph` backend (`start:backend:local`, `:mastra` and `:dagster` select the engine).
- `npm run start:dev`: backend and demo app together through `concurrently` (`start:dev:mastra` and `start:dev:dagster` pick the engine).
- `npm test`: unit tests (runs `test:all`, Vitest through `ng test for-angular-app`: library and `tests/**`; demo app and Playwright excluded).
- `npm run test:app`: demo app unit tests (`src/app/**`).
- `npm run test:fast`: the library suite with one worker per 5 GB of free memory, at most 8 (`test:fast -- app` for the demo app).
- `npm run coverage`: the same suite with v8 coverage (`workdocs/reports/coverage`) and a JUnit report (`workdocs/reports/junit`).
- `npm run test:components`, `test:services`, `test:graph`: scoped unit suites.
- `npm run playwright` (`playwright-ui` for the UI): end-to-end tests against `npm start`.
- `npm run lint` / `npm run lint-fix`: ESLint.
- `npm run build:lib`: build the library (`dist/lib`); `npm run build:prod`: lint, build the library and build the app for production.
- `npm run build:lib-css`: regenerate the committed Tailwind assets (`src/assets/core.css`, `tailwind.consumer.css`, `tailwind.theme.css`). `SKIP_LIB_CSS=1 npm run build:lib` (or `npm run build:lib-css -- --skip-lib-css`) skips only this step; icons and the package-root copy still run. Keep the assets fresh before committing: `npm run check:lib-css` fails when they are stale.
- `npm run storybook` / `npm run storybook:build`: component documentation.
- `npm run docs`: generate the API docs in `./docs`.
- `npm run prepare-pr` / `npm run prepare-release`: lint-fix, `build:prod`, coverage and docs.
- `npm run release`: run `bin/tag-release.sh` (requires branch `master` or `main`, bumps the version from the message suffix, pushes the tag and publishes `./dist/lib`).

## Release Documentation Hooks

Stay aligned with the automated release pipeline by reviewing [Release Notes](./workdocs/reports/CHANGELOG.md) and [Dependencies](./workdocs/reports/DEPENDENCIES.md) after trying these recipes (updated on 2025-11-26).


### Related

[![decaf-ts](https://github-readme-stats.vercel.app/api/pin/?username=decaf-ts&repo=decaf-ts)](https://github.com/decaf-ts/decaf-ts)
[![ui-decorators](https://github-readme-stats.vercel.app/api/pin/?username=decaf-ts&repo=ui-decorators)](https://github.com/decaf-ts/ui-decorators)
[![styles](https://github-readme-stats.vercel.app/api/pin/?username=decaf-ts&repo=styles)](https://github.com/decaf-ts/styles)
[![decorator-validation](https://github-readme-stats.vercel.app/api/pin/?username=decaf-ts&repo=decorator-validation)](https://github.com/decaf-ts/decorator-validation)
[![db-decorators](https://github-readme-stats.vercel.app/api/pin/?username=decaf-ts&repo=db-decorators)](https://github.com/decaf-ts/db-decorators)


### Social

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/decaf-ts/)




#### Languages

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![NodeJS](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![ShellScript](https://img.shields.io/badge/Shell_Script-121011?style=for-the-badge&logo=gnu-bash&logoColor=white)

## Getting help

If you have bug reports, questions or suggestions please [create a new issue](https://github.com/decaf-ts/ts-workspace/issues/new/choose).

## Contributing

I am grateful for any contributions made to this project. Please read [this](./workdocs/tutorials/Contributing.md) to get started.

## Supporting

The first and easiest way you can support it is by [Contributing](./workdocs/tutorials/Contributing.md). Even just finding a typo in the documentation is important.

Financial support is always welcome and helps keep both me and the project alive and healthy.

So if you can, if this project in any way. either by learning something or simply by helping you save precious time, please consider donating.

## License

This project is licensed under the [Mozilla Public License 2.0 (MPL-2.0)](./LICENSE.md).

By developers, for developers...
