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
