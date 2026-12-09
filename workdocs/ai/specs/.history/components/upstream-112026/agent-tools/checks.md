# Agent tools family checks

Build: `npx tsc -p tsconfig.spec.json --noEmit; npm run lint; npm run build:lib; npm run storybook:build`
Run unit: `NO_COLOR=1 npx ng test app --watch=false --reporters=verbose --include='**/agent/components/{chat-tool,chat-tool-orders,chat-tool-tracker,chat-tool-weather,chat-approval,chat-agent-step,chat-nested-agent,chat-workflow-status,chat-telemetry}/*.spec.ts'`
Plan: `workdocs/ai/specs/components/upstream-112026/agent-tools/plan.md`

73 checks in 4 slices · 0 one-way doors · 0 open

## Checks

### S1 - structure and contract

**C1** - Every rebuilt class and theme is exported and no old class name remains (AC 1)
Proof: `for n in DcfChatToolComponent DcfChatToolOrdersComponent DcfChatToolTrackerComponent DcfChatToolWeatherComponent DcfChatApprovalComponent DcfChatAgentStepComponent DcfChatNestedAgentComponent DcfChatWorkflowStatusComponent DcfChatTelemetryComponent; do grep -rqE "export class $n\b" src/agent/components || { echo "missing $n"; exit 1; }; done; for f in chat-tool chat-tool-orders chat-tool-tracker chat-tool-weather chat-approval chat-agent-step chat-nested-agent chat-workflow-status chat-telemetry; do grep -q "components/$f/theme" src/agent/index.ts || { echo "theme not exported $f"; exit 1; }; done; ! grep -rnE "\b(ChatToolComponent|ChatToolOrdersComponent|ChatToolTrackerComponent|ChatToolWeatherComponent|ChatApprovalComponent|ChatAgentStepComponent|ChatNestedAgentComponent|ChatWorkflowStatusComponent|ChatTelemetryComponent)\b" src --include=*.ts --include=*.html --include=*.md | grep -v "Dcf\w*"`

**C2** - Each folder holds only the contract files plus its pre-existing helpers (AC 2)
Proof: `for f in chat-tool chat-tool-orders chat-tool-tracker chat-tool-weather chat-approval chat-agent-step chat-nested-agent chat-workflow-status chat-telemetry; do D=src/agent/components/$f; for e in component.ts component.html component.scss component.spec.ts; do test -f $D/$f.$e || { echo "missing $f.$e"; exit 1; }; done; test -f $D/theme.ts && test -f $D/README.md || { echo "missing theme or README $f"; exit 1; }; grep -q templateUrl $D/$f.component.ts && grep -q styleUrl $D/$f.component.ts && grep -q CommonModule $D/$f.component.ts && ! grep -qE '^\s*host:' $D/$f.component.ts && ! grep -qE '@(Input|Output)\(' $D/$f.component.ts || { echo "contract $f"; exit 1; }; done`

**C3** - Class, selector, @Dynamic, OnPush and the signals API are in place for every component (AC 3)
Proof: `F=src/agent/components/chat-tool/chat-tool.component.ts; grep -q "export class DcfChatToolComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-tool['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-tool"; exit 1; }; F=src/agent/components/chat-tool-orders/chat-tool-orders.component.ts; grep -q "export class DcfChatToolOrdersComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-tool-orders['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-tool-orders"; exit 1; }; F=src/agent/components/chat-tool-tracker/chat-tool-tracker.component.ts; grep -q "export class DcfChatToolTrackerComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-tool-tracker['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-tool-tracker"; exit 1; }; F=src/agent/components/chat-tool-weather/chat-tool-weather.component.ts; grep -q "export class DcfChatToolWeatherComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-tool-weather['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-tool-weather"; exit 1; }; F=src/agent/components/chat-approval/chat-approval.component.ts; grep -q "export class DcfChatApprovalComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-approval['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-approval"; exit 1; }; F=src/agent/components/chat-agent-step/chat-agent-step.component.ts; grep -q "export class DcfChatAgentStepComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-agent-step['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-agent-step"; exit 1; }; F=src/agent/components/chat-nested-agent/chat-nested-agent.component.ts; grep -q "export class DcfChatNestedAgentComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-nested-agent['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-nested-agent"; exit 1; }; F=src/agent/components/chat-workflow-status/chat-workflow-status.component.ts; grep -q "export class DcfChatWorkflowStatusComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-workflow-status['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-workflow-status"; exit 1; }; F=src/agent/components/chat-telemetry/chat-telemetry.component.ts; grep -q "export class DcfChatTelemetryComponent\b" $F && grep -q "selector: ['\"]ngx-decaf-chat-telemetry['\"]" $F && grep -q '@Dynamic()' $F && grep -q 'ChangeDetectionStrategy.OnPush' $F && grep -q IDecafComponent $F || { echo "contract chat-telemetry"; exit 1; }`

**C4** - `DcfChatToolComponent` exposes its API as signals (name, title, state, toolInput, toolOutput, error, open, toggle) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatToolComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatToolComponent > joins the theme root classes with the caller className in elementClass

**C5** - `DcfChatToolOrdersComponent` exposes its API as signals (orders, title, orderSelect) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatToolOrdersComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatToolOrdersComponent > joins the theme root classes with the caller className in elementClass

**C6** - `DcfChatToolTrackerComponent` exposes its API as signals (status, progress, label, description) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatToolTrackerComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatToolTrackerComponent > joins the theme root classes with the caller className in elementClass

**C7** - `DcfChatToolWeatherComponent` exposes its API as signals (location, condition, high, low, unit, night, state, error) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatToolWeatherComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatToolWeatherComponent > joins the theme root classes with the caller className in elementClass

**C8** - `DcfChatApprovalComponent` exposes its API as signals (runId, toolName, payload, resumeData, rejectReason, status, disabled, approve, reject) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatApprovalComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatApprovalComponent > joins the theme root classes with the caller className in elementClass

**C9** - `DcfChatAgentStepComponent` exposes its API as signals (name, agentId, status, stepInput, stepOutput, error) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatAgentStepComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatAgentStepComponent > joins the theme root classes with the caller className in elementClass

**C10** - `DcfChatNestedAgentComponent` exposes its API as signals (name, runId, depth, ancestry, text, streaming, status, toolErrors) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatNestedAgentComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatNestedAgentComponent > joins the theme root classes with the caller className in elementClass

**C11** - `DcfChatWorkflowStatusComponent` exposes its API as signals (steps, title) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > joins the theme root classes with the caller className in elementClass

**C12** - `DcfChatTelemetryComponent` exposes its API as signals (roundtrips, open, title, toggle) and the IDecafComponent members (AC 3)
Proof: run unit | ✓ DcfChatTelemetryComponent > exposes the upstream inputs and outputs and the IDecafComponent members as signals
Proof: run unit | ✓ DcfChatTelemetryComponent > joins the theme root classes with the caller className in elementClass

**C13** - The family imports the root lib through the package and never by relative path (AC 4)
Proof: `! grep -rnE "from '(\.\./)+(lib|shared|services|engine|pipes|directives)" src/agent/components/chat-tool src/agent/components/chat-tool-orders src/agent/components/chat-tool-tracker src/agent/components/chat-tool-weather src/agent/components/chat-approval src/agent/components/chat-agent-step src/agent/components/chat-nested-agent src/agent/components/chat-workflow-status src/agent/components/chat-telemetry && grep -rq "from '@decaf-ts/for-angular'" src/agent/components/chat-tool src/agent/components/chat-tool-orders src/agent/components/chat-tool-tracker src/agent/components/chat-tool-weather src/agent/components/chat-approval src/agent/components/chat-agent-step src/agent/components/chat-nested-agent src/agent/components/chat-workflow-status src/agent/components/chat-telemetry`

### S2 - theme and styling

**C14** - Every component has `I<Name>Theme` and `<name>Theme` declared as const satisfies and the class holds logic only (AC 5)
Proof: `T=src/agent/components/chat-tool/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-tool"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-tool/chat-tool.component.html || { echo "inline classes chat-tool"; exit 1; }; T=src/agent/components/chat-tool-orders/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-tool-orders"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-tool-orders/chat-tool-orders.component.html || { echo "inline classes chat-tool-orders"; exit 1; }; T=src/agent/components/chat-tool-tracker/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-tool-tracker"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-tool-tracker/chat-tool-tracker.component.html || { echo "inline classes chat-tool-tracker"; exit 1; }; T=src/agent/components/chat-tool-weather/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-tool-weather"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-tool-weather/chat-tool-weather.component.html || { echo "inline classes chat-tool-weather"; exit 1; }; T=src/agent/components/chat-approval/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-approval"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-approval/chat-approval.component.html || { echo "inline classes chat-approval"; exit 1; }; T=src/agent/components/chat-agent-step/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-agent-step"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-agent-step/chat-agent-step.component.html || { echo "inline classes chat-agent-step"; exit 1; }; T=src/agent/components/chat-nested-agent/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-nested-agent"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-nested-agent/chat-nested-agent.component.html || { echo "inline classes chat-nested-agent"; exit 1; }; T=src/agent/components/chat-workflow-status/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-workflow-status"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-workflow-status/chat-workflow-status.component.html || { echo "inline classes chat-workflow-status"; exit 1; }; T=src/agent/components/chat-telemetry/theme.ts; grep -qE 'export interface I\w+Theme' $T && grep -qE 'as const satisfies' $T || { echo "theme chat-telemetry"; exit 1; }; ! grep -qE "class=\"[^\"]*(bg|text|border|p[xytblr]?|m[xytblr]?|flex|grid|rounded)-" src/agent/components/chat-telemetry/chat-telemetry.component.html || { echo "inline classes chat-telemetry"; exit 1; }`

**C15** - `DcfChatToolComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatToolComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatToolComponent > keeps one state class over its base slot in computed style with core.css loaded

**C16** - `DcfChatToolOrdersComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatToolOrdersComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatToolOrdersComponent > keeps one state class over its base slot in computed style with core.css loaded

**C17** - `DcfChatToolTrackerComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatToolTrackerComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatToolTrackerComponent > keeps one state class over its base slot in computed style with core.css loaded

**C18** - `DcfChatToolWeatherComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatToolWeatherComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatToolWeatherComponent > keeps one state class over its base slot in computed style with core.css loaded

**C19** - `DcfChatApprovalComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatApprovalComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatApprovalComponent > keeps one state class over its base slot in computed style with core.css loaded

**C20** - `DcfChatAgentStepComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatAgentStepComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatAgentStepComponent > keeps one state class over its base slot in computed style with core.css loaded

**C21** - `DcfChatNestedAgentComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatNestedAgentComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatNestedAgentComponent > keeps one state class over its base slot in computed style with core.css loaded

**C22** - `DcfChatWorkflowStatusComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > keeps one state class over its base slot in computed style with core.css loaded

**C23** - `DcfChatTelemetryComponent` reaches every slot and union key and keeps one state class over its base in computed style (AC 6, 7)
Proof: run unit | ✓ DcfChatTelemetryComponent > renders every theme slot and every union key with its fallback
Proof: run unit | ✓ DcfChatTelemetryComponent > keeps one state class over its base slot in computed style with core.css loaded

**C24** - `DcfChatToolComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatToolComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C25** - `DcfChatToolOrdersComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatToolOrdersComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C26** - `DcfChatToolTrackerComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatToolTrackerComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C27** - `DcfChatToolWeatherComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatToolWeatherComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C28** - `DcfChatApprovalComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatApprovalComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C29** - `DcfChatAgentStepComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatAgentStepComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C30** - `DcfChatNestedAgentComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatNestedAgentComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C31** - `DcfChatWorkflowStatusComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > receives the dark palette class and ignores it when enableDarkMode is false

**C32** - `DcfChatTelemetryComponent` reacts to the dark palette and honours `enableDarkMode` false (AC 8)
Proof: run unit | ✓ DcfChatTelemetryComponent > receives the dark palette class and ignores it when enableDarkMode is false

### S3 - library components and accessibility

**C33** - No native control, hand-made spinner or empty state remains in the family templates (AC 9)
Proof: `! grep -rnE "<(button|select|input|textarea)\b" --include=*.html src/agent/components/chat-tool src/agent/components/chat-tool-orders src/agent/components/chat-tool-tracker src/agent/components/chat-tool-weather src/agent/components/chat-approval src/agent/components/chat-agent-step src/agent/components/chat-nested-agent src/agent/components/chat-workflow-status src/agent/components/chat-telemetry`

**C34** - `DcfChatToolComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatToolComponent > renders library components for every control and state

**C35** - `DcfChatToolOrdersComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatToolOrdersComponent > renders library components for every control and state

**C36** - `DcfChatToolTrackerComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatToolTrackerComponent > renders library components for every control and state

**C37** - `DcfChatToolWeatherComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatToolWeatherComponent > renders library components for every control and state

**C38** - `DcfChatApprovalComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatApprovalComponent > renders library components for every control and state

**C39** - `DcfChatAgentStepComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatAgentStepComponent > renders library components for every control and state

**C40** - `DcfChatNestedAgentComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatNestedAgentComponent > renders library components for every control and state

**C41** - `DcfChatWorkflowStatusComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > renders library components for every control and state

**C42** - `DcfChatTelemetryComponent` renders library components for every control and state, and a lib gap is flagged, never patched (AC 9)
Proof: run unit | ✓ DcfChatTelemetryComponent > renders library components for every control and state

**C43** - The `en` and `pt` catalogs carry the same `component.agent.<name>` key set for every component (AC 10)
Proof: `node -e "const k=l=>Object.keys(require('./src/lib/i18n/data/'+l+'.json').component?.agent||{}).sort().join(); const e=k('en'); if(!e||e!==k('pt')) process.exit(1); for (const n of ['tool', 'tool_orders', 'tool_tracker', 'tool_weather', 'approval', 'agent_step', 'nested_agent', 'workflow_status', 'telemetry']) { const o=require('./src/lib/i18n/data/en.json').component.agent; if(!Object.keys(o).some(x=>x===n||x.startsWith(n))) { console.error('no keys for '+n); process.exit(1);} }"`

**C44** - `DcfChatToolComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatToolComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatToolComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C45** - `DcfChatToolOrdersComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatToolOrdersComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatToolOrdersComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C46** - `DcfChatToolTrackerComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatToolTrackerComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatToolTrackerComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C47** - `DcfChatToolWeatherComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatToolWeatherComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatToolWeatherComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C48** - `DcfChatApprovalComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatApprovalComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatApprovalComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C49** - `DcfChatAgentStepComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatAgentStepComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatAgentStepComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C50** - `DcfChatNestedAgentComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatNestedAgentComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatNestedAgentComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C51** - `DcfChatWorkflowStatusComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

**C52** - `DcfChatTelemetryComponent` has accessible names and states from translated keys, caller inputs win, and every interactive element shows a resolved focus outline with a 24 by 24 target (AC 10, 11)
Proof: run unit | ✓ DcfChatTelemetryComponent > exposes accessible names and states from translated keys and lets inputs override them
Proof: run unit | ✓ DcfChatTelemetryComponent > shows a visible focus outline and a 24 by 24 target on every interactive element

### S4 - behaviour preserved, stories and docs

**C53** - Every upstream test of `DcfChatToolComponent` runs as Vitest with its title kept (12 tests, AC 12)
Proof: run unit | ✓ DcfChatToolComponent > renders the title as the heading and the tool name beneath it
Proof: run unit | ✓ DcfChatToolComponent > falls back to the name when no title is provided
Proof: run unit | ✓ DcfChatToolComponent > renders every state label and tone
Proof: run unit | ✓ DcfChatToolComponent > resolves the state label through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatToolComponent > applies the busy class only while the input is streaming
Proof: run unit | ✓ DcfChatToolComponent > hides the trigger and content when there is nothing to expand
Proof: run unit | ✓ DcfChatToolComponent > renders the error alert even while collapsed
Proof: run unit | ✓ DcfChatToolComponent > wires aria-expanded and aria-controls to the content panel
Proof: run unit | ✓ DcfChatToolComponent > renders input and output JSON panes when both values exist
Proof: run unit | ✓ DcfChatToolComponent > omits a pane whose value is undefined
Proof: run unit | ✓ DcfChatToolComponent > emits toggle exactly once per trigger click with the new value
Proof: run unit | ✓ DcfChatToolComponent > keeps the open input in sync with the expanded signal

**C54** - Every upstream test of `DcfChatToolOrdersComponent` runs as Vitest with its title kept (10 tests, AC 12)
Proof: run unit | ✓ DcfChatToolOrdersComponent > falls back to the orders title and exposes it as the aria label
Proof: run unit | ✓ DcfChatToolOrdersComponent > renders a custom title verbatim
Proof: run unit | ✓ DcfChatToolOrdersComponent > resolves the title through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatToolOrdersComponent > renders the count badge
Proof: run unit | ✓ DcfChatToolOrdersComponent > renders one row per order with name, date, id and optional status
Proof: run unit | ✓ DcfChatToolOrdersComponent > renders a thumbnail image with alt text when an image is provided
Proof: run unit | ✓ DcfChatToolOrdersComponent > renders an icon when the order has no image
Proof: run unit | ✓ DcfChatToolOrdersComponent > emits the selected order on row click
Proof: run unit | ✓ DcfChatToolOrdersComponent > renders the empty state when there are no orders
Proof: run unit | ✓ DcfChatToolOrdersComponent > resolves the empty state through AgentTranslateFallbackPipe

**C55** - Every upstream test of `DcfChatToolTrackerComponent` runs as Vitest with its title kept (14 tests, AC 12)
Proof: run unit | ✓ DcfChatToolTrackerComponent > renders three nodes in box/gps/home order with two connectors
Proof: run unit | ✓ DcfChatToolTrackerComponent > maps each status to its default progress percentage
Proof: run unit | ✓ DcfChatToolTrackerComponent > lets an explicit progress override the status default and clamps it
Proof: run unit | ✓ DcfChatToolTrackerComponent > derives complete, active and pending node states for ordered
Proof: run unit | ✓ DcfChatToolTrackerComponent > derives node states for shipped, delivered and cancelled
Proof: run unit | ✓ DcfChatToolTrackerComponent > exposes data-status theming on the root
Proof: run unit | ✓ DcfChatToolTrackerComponent > renders the progressbar accessibility contract
Proof: run unit | ✓ DcfChatToolTrackerComponent > resolves the progressbar label through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatToolTrackerComponent > defaults the footer label to the percentage and status
Proof: run unit | ✓ DcfChatToolTrackerComponent > renders the translated status in the footer when available
Proof: run unit | ✓ DcfChatToolTrackerComponent > lets the label input override the footer label
Proof: run unit | ✓ DcfChatToolTrackerComponent > renders the per-status description fallback
Proof: run unit | ✓ DcfChatToolTrackerComponent > lets the description input override the per-status description
Proof: run unit | ✓ DcfChatToolTrackerComponent > renders the cancelled description for a cancelled delivery

**C56** - Every upstream test of `DcfChatToolWeatherComponent` runs as Vitest with its title kept (9 tests, AC 12)
Proof: run unit | ✓ DcfChatToolWeatherComponent > renders the day SVG variant by default and the night variant when night
Proof: run unit | ✓ DcfChatToolWeatherComponent > renders high and low temperatures with the unit
Proof: run unit | ✓ DcfChatToolWeatherComponent > renders an explicit condition verbatim
Proof: run unit | ✓ DcfChatToolWeatherComponent > falls back to the day and night condition keys
Proof: run unit | ✓ DcfChatToolWeatherComponent > resolves the fallback condition through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatToolWeatherComponent > renders the loading state with a loader, text and aria-busy
Proof: run unit | ✓ DcfChatToolWeatherComponent > renders the error state with the provided message
Proof: run unit | ✓ DcfChatToolWeatherComponent > falls back to the generic error message when none is provided
Proof: run unit | ✓ DcfChatToolWeatherComponent > exposes a descriptive aria label including the location

**C57** - Every upstream test of `DcfChatApprovalComponent` runs as Vitest with its title kept (12 tests, AC 12)
Proof: run unit | ✓ DcfChatApprovalComponent > marks the root as a suspended tool call and renders the run id
Proof: run unit | ✓ DcfChatApprovalComponent > renders the tool name and the payload JSON
Proof: run unit | ✓ DcfChatApprovalComponent > uses descending h3/h4 headings and an accessible scrollable payload
Proof: run unit | ✓ DcfChatApprovalComponent > renders the empty payload state when no payload is provided
Proof: run unit | ✓ DcfChatApprovalComponent > approves with the payload as resumeData by default
Proof: run unit | ✓ DcfChatApprovalComponent > lets an explicit resumeData override the payload on approve
Proof: run unit | ✓ DcfChatApprovalComponent > rejects with the reason only when one is provided
Proof: run unit | ✓ DcfChatApprovalComponent > does not emit and disables both buttons once decided
Proof: run unit | ✓ DcfChatApprovalComponent > does not emit and disables both buttons when disabled
Proof: run unit | ✓ DcfChatApprovalComponent > renders the status chip for all three states
Proof: run unit | ✓ DcfChatApprovalComponent > renders the approve and reject button labels
Proof: run unit | ✓ DcfChatApprovalComponent > resolves the action labels through AgentTranslateFallbackPipe

**C58** - Every upstream test of `DcfChatAgentStepComponent` runs as Vitest with its title kept (9 tests, AC 12)
Proof: run unit | ✓ DcfChatAgentStepComponent > marks the root as a network step and renders the name and agent id
Proof: run unit | ✓ DcfChatAgentStepComponent > omits the agent id when it is not provided
Proof: run unit | ✓ DcfChatAgentStepComponent > renders chip, icon and busy state for every status
Proof: run unit | ✓ DcfChatAgentStepComponent > sets data-status=failed for failed steps
Proof: run unit | ✓ DcfChatAgentStepComponent > resolves the status chip through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatAgentStepComponent > renders input and output details only when defined
Proof: run unit | ✓ DcfChatAgentStepComponent > omits panes whose values are undefined
Proof: run unit | ✓ DcfChatAgentStepComponent > renders an error as an alert
Proof: run unit | ✓ DcfChatAgentStepComponent > exposes a descriptive aria label with the step name

**C59** - Every upstream test of `DcfChatNestedAgentComponent` runs as Vitest with its title kept (12 tests, AC 12)
Proof: run unit | ✓ DcfChatNestedAgentComponent > marks the root as a nested tool agent step
Proof: run unit | ✓ DcfChatNestedAgentComponent > renders the name, run id and status chip
Proof: run unit | ✓ DcfChatNestedAgentComponent > falls back to the nested agent title and omits a missing run id
Proof: run unit | ✓ DcfChatNestedAgentComponent > joins the ancestry with a chevron and exposes it as a title
Proof: run unit | ✓ DcfChatNestedAgentComponent > renders no ancestry when the list is empty
Proof: run unit | ✓ DcfChatNestedAgentComponent > indents by depth * 16px and caps at eight levels
Proof: run unit | ✓ DcfChatNestedAgentComponent > keeps the group aria-label without an aria-level
Proof: run unit | ✓ DcfChatNestedAgentComponent > renders text and the streaming caret only while streaming
Proof: run unit | ✓ DcfChatNestedAgentComponent > renders no text block when the text is empty
Proof: run unit | ✓ DcfChatNestedAgentComponent > renders one alert per tool error with the tool name and message
Proof: run unit | ✓ DcfChatNestedAgentComponent > renders no error list when there are no tool errors
Proof: run unit | ✓ DcfChatNestedAgentComponent > resolves the status chip through AgentTranslateFallbackPipe

**C60** - Every upstream test of `DcfChatWorkflowStatusComponent` runs as Vitest with its title kept (10 tests, AC 12)
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > marks the root as a workflow and renders the count badge
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > renders one workflow row per step with its name
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > renders the status chip, tone and icon for every status
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > resolves the status chip through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > renders a details JSON pane only when output is defined
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > renders an output pane for null but not for undefined
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > renders step errors as alerts
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > renders the empty state when there are no steps
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > resolves the empty state through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatWorkflowStatusComponent > renders a custom title and uses it as the aria label

**C61** - Every upstream test of `DcfChatTelemetryComponent` runs as Vitest with its title kept (13 tests, AC 12)
Proof: run unit | ✓ DcfChatTelemetryComponent > is collapsed by default and wires aria-expanded/aria-controls
Proof: run unit | ✓ DcfChatTelemetryComponent > expands and collapses on trigger clicks, emitting toggle once per click
Proof: run unit | ✓ DcfChatTelemetryComponent > renders one row per run with run id, status and node counts
Proof: run unit | ✓ DcfChatTelemetryComponent > prefers durationMs and formats milliseconds versus seconds
Proof: run unit | ✓ DcfChatTelemetryComponent > resolves the duration unit through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatTelemetryComponent > renders the replay chip only for replayed runs
Proof: run unit | ✓ DcfChatTelemetryComponent > renders a run error as an alert
Proof: run unit | ✓ DcfChatTelemetryComponent > renders generation metadata when present
Proof: run unit | ✓ DcfChatTelemetryComponent > omits metadata for a run without generation data
Proof: run unit | ✓ DcfChatTelemetryComponent > renders the empty state when there are no roundtrips
Proof: run unit | ✓ DcfChatTelemetryComponent > resolves the empty state through AgentTranslateFallbackPipe
Proof: run unit | ✓ DcfChatTelemetryComponent > renders a custom title and uses it as the aria label
Proof: run unit | ✓ DcfChatTelemetryComponent > resolves the status label through AgentTranslateFallbackPipe

**C62** - No jest API remains in the family specs, no test is skipped, the test count did not drop and the exclusion entries of the family are gone (AC 12)
Proof: `S=src/agent/components/chat-tool/chat-tool.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 12 || { echo "spec chat-tool"; exit 1; }; ! grep -q "components/chat-tool/" angular.json tsconfig.spec.json; S=src/agent/components/chat-tool-orders/chat-tool-orders.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 10 || { echo "spec chat-tool-orders"; exit 1; }; ! grep -q "components/chat-tool-orders/" angular.json tsconfig.spec.json; S=src/agent/components/chat-tool-tracker/chat-tool-tracker.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 14 || { echo "spec chat-tool-tracker"; exit 1; }; ! grep -q "components/chat-tool-tracker/" angular.json tsconfig.spec.json; S=src/agent/components/chat-tool-weather/chat-tool-weather.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 9 || { echo "spec chat-tool-weather"; exit 1; }; ! grep -q "components/chat-tool-weather/" angular.json tsconfig.spec.json; S=src/agent/components/chat-approval/chat-approval.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 12 || { echo "spec chat-approval"; exit 1; }; ! grep -q "components/chat-approval/" angular.json tsconfig.spec.json; S=src/agent/components/chat-agent-step/chat-agent-step.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 9 || { echo "spec chat-agent-step"; exit 1; }; ! grep -q "components/chat-agent-step/" angular.json tsconfig.spec.json; S=src/agent/components/chat-nested-agent/chat-nested-agent.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 12 || { echo "spec chat-nested-agent"; exit 1; }; ! grep -q "components/chat-nested-agent/" angular.json tsconfig.spec.json; S=src/agent/components/chat-workflow-status/chat-workflow-status.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 10 || { echo "spec chat-workflow-status"; exit 1; }; ! grep -q "components/chat-workflow-status/" angular.json tsconfig.spec.json; S=src/agent/components/chat-telemetry/chat-telemetry.component.spec.ts; ! grep -n 'jest\.' $S && ! grep -nE '\b(it|describe)\.(skip|only|todo)\(' $S && test "$(grep -cE '^\s*it(\.each)?\(' $S)" -ge 13 || { echo "spec chat-telemetry"; exit 1; }; ! grep -q "components/chat-telemetry/" angular.json tsconfig.spec.json; ! grep -q 'src/agent/\*\*/\*.spec.ts' angular.json tsconfig.spec.json`

**C63** - `src/stories/chat-tool.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (collapsed, expanded, inputStreaming, inputAvailable, outputError, outputDenied) (AC 13)
Proof: `F=src/stories/chat-tool.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in collapsed expanded inputStreaming inputAvailable outputError outputDenied; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C64** - `src/stories/chat-tool-orders.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (defaultState, customTitle, empty) (AC 13)
Proof: `F=src/stories/chat-tool-orders.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in defaultState customTitle empty; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C65** - `src/stories/chat-tool-tracker.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (ordered, shipped, delivered, cancelled, customProgress) (AC 13)
Proof: `F=src/stories/chat-tool-tracker.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in ordered shipped delivered cancelled customProgress; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C66** - `src/stories/chat-tool-weather.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (day, night, fahrenheit, loading, error) (AC 13)
Proof: `F=src/stories/chat-tool-weather.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in day night fahrenheit loading error; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C67** - `src/stories/chat-approval.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (pending, approved, rejected, customResumeData, disabled, withoutPayload) (AC 13)
Proof: `F=src/stories/chat-approval.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in pending approved rejected customResumeData disabled withoutPayload; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C68** - `src/stories/chat-agent-step.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (succeeded, running, failed, suspended, waiting) (AC 13)
Proof: `F=src/stories/chat-agent-step.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in succeeded running failed suspended waiting; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C69** - `src/stories/chat-nested-agent.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (succeeded, streaming, withToolErrors, deeplyNested) (AC 13)
Proof: `F=src/stories/chat-nested-agent.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in succeeded streaming withToolErrors deeplyNested; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C70** - `src/stories/chat-workflow-status.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (defaultState, failed, empty) (AC 13)
Proof: `F=src/stories/chat-workflow-status.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in defaultState failed empty; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C71** - `src/stories/chat-telemetry.stories.ts` exists with the canonical set, a Dark mode story and every upstream story (collapsed, expanded, singleRun, empty) (AC 13)
Proof: `F=src/stories/chat-telemetry.stories.ts && test -f $F && grep -q getStoryMeta $F && grep -q "from '@decaf-ts/for-angular/agent'" $F && grep -qE 'export const (DarkMode|Dark)\b' $F && for s in collapsed expanded singleRun empty; do grep -qiE "export const $s\b|name: '$s'" $F || { echo "missing story $s"; exit 1; }; done`

**C72** - Each component has a README of 40 to 120 lines and the entry README lists the family with the new class names (AC 14)
Proof: `for f in chat-tool chat-tool-orders chat-tool-tracker chat-tool-weather chat-approval chat-agent-step chat-nested-agent chat-workflow-status chat-telemetry; do n=$(wc -l < src/agent/components/$f/README.md); test $n -ge 40 && test $n -le 120 || { echo "README size $f"; exit 1; }; done; for n in DcfChatToolComponent DcfChatToolOrdersComponent DcfChatToolTrackerComponent DcfChatToolWeatherComponent DcfChatApprovalComponent DcfChatAgentStepComponent DcfChatNestedAgentComponent DcfChatWorkflowStatusComponent DcfChatTelemetryComponent; do grep -q "$n" src/agent/README.md || { echo "entry README misses $n"; exit 1; }; done`

**C73** - The build gates pass and `dist/lib` exposes `./agent` (AC 15)
Proof: `npx tsc -p tsconfig.spec.json --noEmit && npm run lint && npm run build:lib && node -e "const p=require('./dist/lib/package.json'); if(!p.exports['./agent']) process.exit(1)"`
Proof: `NO_COLOR=1 npx ng test app --watch=false`

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| components (9) | chat-tool C4 · chat-tool-orders C5 · chat-tool-tracker C6 · chat-tool-weather C7 · chat-approval C8 · chat-agent-step C9 · chat-nested-agent C10 · chat-workflow-status C11 · chat-telemetry C12 | - |
| generic obligations per component (8) | signals C4 · root class C4 · slots C15 · computed style C15 · dark palette C24 · library components C34 · accessible names C44 · focus and target size C44 | - |
| components with upstream tests (9) | chat-tool C53 · chat-tool-orders C54 · chat-tool-tracker C55 · chat-tool-weather C56 · chat-approval C57 · chat-agent-step C58 · chat-nested-agent C59 · chat-workflow-status C60 · chat-telemetry C61 | - |
| components with upstream stories (9) | chat-tool C63 · chat-tool-orders C64 · chat-tool-tracker C65 · chat-tool-weather C66 · chat-approval C67 · chat-agent-step C68 · chat-nested-agent C69 · chat-workflow-status C70 · chat-telemetry C71 | - |
| acceptance criteria (15) | AC1 C1 · AC2 C2 · AC3 C3 · AC4 C13 · AC5 C14 · AC6 C15 · AC7 C15 · AC8 C24 · AC9 C33 · AC10 C43 · AC11 C44 · AC12 C62 · AC13 C63 · AC14 C72 · AC15 C73 | - |

## Swept

- validation: n/a - presentation components, inputs are rendered as text
- failure modes: n/a - no I/O in the family
- idempotency: n/a - stateless rendering
- authorization: n/a - client components
- concurrency: n/a - synchronous rendering
- data lifecycle: n/a - no stored data
- dependency failure: n/a - no remote dependency
- state transitions: C13 (theme state slots)
- observability: n/a - no logging requirement

## Handoff

- **Settled mid-build:** none
- **Dispatched:** none yet
- **Boundary:** none yet
- **Abandoned:** none
- **Walked:** n/a - no capture binds
