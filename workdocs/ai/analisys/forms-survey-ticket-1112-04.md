# Survey — o que resta do TICKET-11-12-2026-04 (formulários escritos à mão → crud-form)

**Data:** 2026-12-21
**Branch:** `DECAF-26_control-size-tokens` (HEAD `3ad641af`)
**Escopo:** investigação read-only; código e ticket não alterados; outro agente está mexendo em
`tests/playwright/**` em paralelo e isso foi ignorado; dev server em 8110 não tocado.

## Leitura da pergunta

O owner quer saber o que sobrou do inventário do
`workdocs/ai/artifacts/TICKET-11-12-2026-04-convert-hand-written-forms-to-crud-form.md`
(C1..C11 + as duas linhas NOT ASSESSED), verificado contra o checkout atual, com pasta exata, tamanho
e decisões que só ele pode tomar, além de uma varredura de formulários que o ticket não pegou.

## Resposta direta

**Não, não está tudo em `src/app/pages`.** Desde o ticket (2026-12-11) os commits `a09c7185`,
`1ac47c16` e `0b8e90d5` consolidaram quase todas as rotas de features nos modelos e removeram as
páginas escritas à mão. O que sobrou de concreto espalha-se por:

- `src/app/pages/calendar` + `src/app/models/CalendarPageModel.ts` + `src/app/handlers/CalendarHandler.ts` + `src/app/AppRoutes.ts` (C2, **em aberto**, S);
- `src/gantt/components/gantt` — painel de detalhe da tarefa (C1, **em aberto**, M, entry secundária);
- `src/app/components/storyboard-demo` + `src/app/models/StoryboardPageModel.ts` + `src/app/handlers/StoryboardHandler.ts` (C5, **em aberto**, S/M);
- `src/diagrams/components/graph` — painel de run input (C6, **em aberto**, L, bloqueado por decisão/capacidade);
- `src/harness-ui/**` — área nova portada depois do ticket, com formulários nativos por rota `/harness/*` **não cobertos** pelo ticket (XL, decisão de escopo do owner);
- `src/agent/components`, `src/gen-ui/components`, `src/files/components`, `src/scanner/scanner` — superfícies de widget/entry que o ticket não listou (KEEP sugerido, decisão do owner).

C3, C7, C8 (páginas), C9 e C10 já estão feitos/obsoletos no head. C4 está feito na página (controles
live mantidos por veredito do próprio ticket). C11 segue KEEP.

## Panorama atual das rotas (`src/app/AppRoutes.ts`)

Não existe mais o grupo `models` (`/models/*`). O grupo `features` (linha 79) agora aponta direto
para as páginas modelo:

| Rota atual | Destino | Linha em `AppRoutes.ts` |
| --- | --- | --- |
| `/features/scrum` | `ScrumPageModel` | 83-89 |
| `/features/kanban` | `KanbanPageModel` | 90-96 |
| `/features/math` | `MathPageModel` | 98-104 |
| `/features/storyboard` | `StoryboardPageModel` | 105-112 |
| `/features/barcode-model` | `BarcodePageModel` | 114-120 |
| `/features/gantt` | `GanttPageModel` | 122-128 |
| `/features/chat` | `ChatPage` (hospeda `ngx-decaf-agent-chat`) | 130-134 |
| `/features/calendar` | `CalendarPage` (**escrita à mão**, única feature page assim) | 135-139 |
| `/features/charts` | `ChartsPageModel` | 141-147 |
| `/features/code-editor` | `CodeEditorPageModel` | 148-154 |
| `/features/graph*`, `/features/diagrams`, `/features/workflows*` | páginas do canvas/lista | 155-194 |
| `/features/cron-selector` | `CronSelectorPageModel` | 195-200 |
| `/features/medication-schedule` | `MedicationScheduleModel` | 202-207 |
| `/features/steps-form` | `SteppedForm` | 209-215 |
| `/features/user-request` | `UserRequestPageModel` | 216-221 |
| `/features/feature-flags` | `FeatureFlagsPageModel` | 222-227 |
| `/features/form-elements` | `FormElementsPage` (excluída de propósito) | 229-233 |
| `/builders/dashboard` | `BuilderDashboardModel` | 242-249 |
| `/builders/model` | `ModelBuilderPageModel` | 250-260 |
| `/harness/*` | 18 páginas wrapper de `src/harness-ui/**` | 265-365 |

Pastas vazias sobraram em `src/app/pages/{barcode,charts,code-editor,gantt,kanban,math,scrum,storyboard,cron-selector,steps-form,user-request}`
(Git não versiona diretório vazio); `src/app/pages/feature-flags` ainda contém
`feature-flags.models.ts`, que continua vivo (importado por `FeatureFlagsHandler.ts:23` e
`src/app/services/feature-flag-demo.service.ts:18`).

## Inventário C1..C11 + NOT ASSESSED

Status: **feito** = conversão aplicada e verificável no head; **obsoleto** = a página/duplicata sumiu
e não há ação pendente; **em aberto** = ainda há formulário escrito à mão no caminho ativo ou
pendência explícita do ticket; **KEEP** = veredito mantido (não é formulário de dados ou é widget
interno/ferramenta de canvas).

| Item | Assunto | Status | Pasta(s) exata(s) | Tamanho | Decisão necessária |
| --- | --- | --- | --- | --- | --- |
| C1 | Painel de detalhe da tarefa do gantt | **em aberto** | `src/gantt/components/gantt` (entry secundária) + spec e README da entry | M | D2 |
| C2 | Formulário add-event do calendar | **em aberto** | `src/app/pages/calendar`, `src/app/models/CalendarPageModel.ts`, `src/app/handlers/CalendarHandler.ts`, `src/app/AppRoutes.ts` | S | D1 |
| C3 | Controles da página barcode | **feito** | nenhuma pendência; rota/modelo em `src/app/AppRoutes.ts` + `src/app/models/BarcodePageModel.ts` | — | — |
| C4 | Página charts (controles live mantidos) | **feito** (página); controles KEEP | `src/app/components/chart-controls`, `src/app/components/chart-curve-controls` (se um dia converter) | — / S cada | D8 |
| C5 | Nome + confirm do storyboard | **em aberto** | `src/app/components/storyboard-demo`, `src/app/models/StoryboardPageModel.ts`, `src/app/handlers/StoryboardHandler.ts` | S/M | D3 |
| C6 | Painel de run input do graph | **em aberto** | `src/diagrams/components/graph` (entry secundária) + doc `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` | L | D4 |
| C7 | Toggles da página feature-flags | **obsoleto/feito** | nenhuma pendência (página removida em `0b8e90d5`; rota modelo viva) | — | — |
| C8 | Toolbars scrum/kanban e controles de board | **feito** (páginas); widgets KEEP | `src/scrum/components/sprint-selector`, `src/scrum/components/scrum-backlog` (se um dia converter) | — | — |
| C9 | Página code-editor | **obsoleto/feito** | nenhuma pendência (página removida em `1ac47c16`; rota modelo viva) | — | — |
| C10 | Página math + erro do widget | **feito** (convergência; variante a) | opcional variante b em `src/math/components/math-input`, `src/app/handlers/MathHandler.ts`, `src/app/models/MathPageModel.ts` | — / S-M | D5 |
| C11 | Canvas/builder/widget internals | **KEEP** (nada a fazer) | `src/builders/dashboard`, `src/diagrams/components/graph`, `src/cron/components/cron-builder` | — | D7 (se quiser converter editores do graph) |
| NA-1 | Filtro `ion-select` de `/features/workflows` | **avaliado: KEEP** | `src/app/pages/graph/list/workflow-list.page.html` | S se converter | — |
| NA-2 | Rename inline `ion-input` do breadcrumb do graph | **avaliado: KEEP** | `src/app/pages/graph/graph-breadcrumbs.component.html` | S se converter | — |

### C1 — Gantt task detail panel — **em aberto**

- Template atual: `src/gantt/components/gantt/gantt.component.html:329` (date picker `start`),
  `:367` (date picker `end`), `:390-404` (`<p role="alert">` do erro de data), `:415`
  (`ngx-decaf-input type=number` de progresso), `:437-449` (`<p role="alert">` do erro de progresso).
  O painel vive no offcanvas (`:298-455`, aproximadamente), sempre montado; a lógica está em
  `src/gantt/components/gantt/gantt.component.ts:474-478` (signals `detailDateError` /
  `detailProgressError`) e `:799-825` (`handleDetailDateChange`, `handleDetailProgressChange`).
- A condição 1 do ticket **caiu**: `BUG-11-12-2026-07` está arquivado em
  `workdocs/ai/artifacts/.history/BUG-11-12-2026-07-gantt-rejection-reason-not-rendered-next-to-date-field.md`
  (resolução `fixed`, commits `55ccd7f0`/`157467b8`, arquivado em `ce33079e8`); o spec
  `src/gantt/components/gantt/gantt.component.spec.ts:994` ("shows the rejection reason next to the
  field and emits the rejection output") está verde no head e lê `aria-describedby` do date picker.
- Continuam valendo as condições 2 e 3 do ticket: o painel está numa entry de biblioteca (`src/gantt`),
  logo o modelo + handler devem ser library-owned (sem handlers em `src/app`), e o teste de rejeição
  acima precisa ser reescrito contra o erro do campo do crud-form em vez do `<p>` do host.
- Tamanho: **M**. Pasta: `src/gantt/components/gantt` (mais `README.md` da entry e spec).
- Decisão D2 (open question 3 do ticket).

### C2 — Calendar add-event — **em aberto**

- A página escrita à mão continua roteada em `/features/calendar`:
  `src/app/AppRoutes.ts:135-139` → `CalendarPage`.
- O formulário nativo está em `src/app/pages/calendar/calendar.page.html:156` (`<form (submit)>`),
  `:167` (`<input type=text>`), `:180` (`<select>`), `:192-199` (submit).
- O gêmeo modelo já existe e está completo: `src/app/models/CalendarPageModel.ts:38`
  (`CalendarControlsModel`), `:107` (`CalendarOutputModel`), `:148` (`CalendarPageModel`);
  `src/app/handlers/CalendarHandler.ts` existe e tem spec (`CalendarHandler.spec.ts`). **Nenhuma
  rota referencia `CalendarPageModel`** (grep em `src/app/AppRoutes.ts` só acha `CalendarPage`).
- Tamanho: **S** (adicionar entrada no grupo `features` + aposentar a página + retarget de spec/story
  da página; `tests/playwright` fora deste mandato). Decisão D1; o
  `TICKET-11-12-2026-03` (aberto) também registra `CalendarPageModel` sem rota.

### C3 — Barcode — **feito**

- A página foi removida em `1ac47c16` (o diretório `src/app/pages/barcode` está vazio) e a rota
  modelo está em `src/app/AppRoutes.ts:114-120` como `/features/barcode-model` →
  `src/app/models/BarcodePageModel.ts`.
- Atenção ao nome: a URL atual é `/features/barcode-model`, não `/features/barcode`; o commit
  `0313c075` acertou a paridade da página modelo com a feature page antes da remoção.
- Nada restante.

### C4 — Charts — **feito (página); controles KEEP**

- Página removida em `0b8e90d5` (`src/app/pages/charts` vazio); rota `/features/charts` →
  `ChartsPageModel` em `src/app/AppRoutes.ts:141-147`.
- O modelo usa `ngx-decaf-editable-table` (`src/app/models/ChartsPageModel.ts:114`) e badges de erro;
  continua hospedando os dois hosts app `app-chart-controls` (`:86`) e
  `app-chart-curve-controls` (`:398`).
- Esses hosts ficam em `src/app/components/chart-controls/chart-controls.component.ts` (checkboxes
  `ngx-decaf-checkbox`) e `src/app/components/chart-curve-controls/chart-curve-controls.component.ts:23`
  (`ngx-decaf-select`) e `:31` (`ngx-decaf-input`). O ticket decidiu **KEEP** (superfícies live que
  re-renderizam o gráfico a cada mudança, já aceitas na rota modelo). Eles não estão em
  `src/app/pages`, e sim em `src/app/components`. Decisão D8 apenas se o owner quiser promovê-los.

### C5 — Storyboard name + confirm — **em aberto**

- Página removida em `1ac47c16`; rota `/features/storyboard` → `StoryboardPageModel`
  (`src/app/AppRoutes.ts:105-112`; modelo em `src/app/models/StoryboardPageModel.ts:79`, que hospeda
  `app-storyboard-demo` em `:109` e marca a seção de controles com
  `dcf-storyboard-model-controls` em `:103`).
- O par nome + confirm **continua dentro do host**: `src/app/components/storyboard-demo/storyboard-demo.component.ts:29-43`
  (`ngx-decaf-input` das linhas 30-38 e `ngx-decaf-button data-tutorial="confirm"` da linha 41);
  `StoryboardHandler` continua lendo `nameInputEvent`/`confirmEvent`/`personName`/`confirmedValue`
  (`src/app/handlers/StoryboardHandler.ts:195-205`).
- Condição inalterada: preservar os ganchos do tutorial — `#tutorial-name`,
  `[data-tutorial="confirm"]` e `.dcf-storyboard-model-controls`
  (`StoryboardHandler.ts:108-134`; alvos nas linhas 110, 118, 124, 126). Promover nome + confirm a
  campos diretos de `StoryboardPageModel` deixando `app-storyboard-demo` só com o painel de status.
- Tamanho: **S/M**. Pastas: `src/app/components/storyboard-demo` (+ `theme.ts`, spec, README),
  `src/app/models/StoryboardPageModel.ts`, `src/app/handlers/StoryboardHandler.ts`. Decisão D3.

### C6 — Graph run-input panel — **em aberto (bloqueado)**

- Continua escrito à mão no renderer do graph:
  `src/diagrams/components/graph/components/graph-renderer/graph-renderer.component.html:522`
  (`[formGroup]="workflowInputForm()"`), controles entre `:569-632`
  (`textarea`/`input` por `field.controlType`, `formControlName`) e a lista de erros do host em
  `:640` (`graph-renderer__errors`).
- Formas irmãs: `src/diagrams/components/graph/components/graph-node-inspection/graph-workflow-input-editor.component.html:4`
  (`[formGroup]`, inputs/textarea em `:18-78`) e
  `graph-node-inline-editor.component.html:1` (`<form>`, `ion-input` em `:58`, `ion-textarea` em `:64`).
- O precedente in-repo existe: `src/app/pages/graph/graph-workflow-create.modal.ts:19-24` renderiza
  `GraphWorkflowFormModel` via `ngx-decaf-renderer` (`graph-workflow-create.modal.html:17-22`).
- Continua bloqueado na **capacidade faltante** (modelo/definição gerados em runtime a partir dos
  ports) e na decisão D4; qualquer mudança aqui exige atualizar
  `workdocs/ai/project/technical-docs/design-specification/08-graph-design.md` na mesma mudança.
  Tamanho: **L**. Pasta: `src/diagrams/components/graph` (entry secundária).

### C7 — Feature-flags — **obsoleto/feito**

- Página removida em `0b8e90d5`; rota `/features/feature-flags` → `FeatureFlagsPageModel`
  (`src/app/AppRoutes.ts:222-227`; modelo em `src/app/models/FeatureFlagsPageModel.ts:482`, toggles
  em `:108-163`). O arquivo restante `src/app/pages/feature-flags/feature-flags.models.ts` é usado
  pelo handler e pelo serviço de demo (`FeatureFlagsHandler.ts:23`,
  `src/app/services/feature-flag-demo.service.ts:18`), não é código morto nem formulário escrito à mão.

### C8 — Scrum / Kanban — **feito (páginas); widgets KEEP**

- Páginas removidas em `1ac47c16`; rotas `/features/scrum` e `/features/kanban` →
  `ScrumPageModel`/`KanbanPageModel` (`src/app/AppRoutes.ts:83-96`).
- Os controles internos continuam em
  `src/scrum/components/sprint-selector/sprint-selector.component.html:6` e
  `src/scrum/components/scrum-backlog/scrum-backlog.component.html:54`; nenhum formulário na entry
  `src/kanban`. Veredito do ticket era KEEP; nada a fazer.

### C9 — Code-editor — **obsoleto/feito**

- Página removida em `1ac47c16`; rota `/features/code-editor` → `CodeEditorPageModel`
  (`src/app/AppRoutes.ts:148-154`). O `<textarea>` em
  `src/code-editor/components/code-editor/code-editor.component.html:8` é interno do widget
  CodeMirror (KEEP).

### C10 — Math — **feito (variante a); variante b opcional**

- Página removida em `1ac47c16`; rota `/features/math` → `MathPageModel`
  (`src/app/AppRoutes.ts:98-104`). O campo é `ngx-decaf-math-input` em
  `src/app/models/MathPageModel.ts:30`; o erro de avaliação hoje vai para o badge de resultado
  (`src/app/handlers/MathHandler.ts:66` `RESULT_ERROR_TEXT = 'Not a computable formula.'`, escrito
  em `:121`, `:126`, `:135`).
- O widget (`src/math/components/math-input`) estende `DcfInputFieldComponent` e o template diz que a
  mensagem de erro é renderizada pelo `ngx-decaf-crud-field`
  (`math-input.component.html:34`); a avaliação não é ligada ao erro do campo. Ou seja, a conversão
  equivale à variante (a) do ticket (badge). A variante (b) — widget/campo com erro de avaliação no
  slot de erro do campo — continua opcional (D5) e mexeria em `src/math` + `MathHandler` + modelo.

### C11 — Canvas / builder tool surfaces — **KEEP (verificado)**

- `src/builders/dashboard/builder-dashboard.component.html`: checkboxes `ngx-decaf-checkbox` em
  `:71` e `:94`, selects `ngx-decaf-select` em `:130`, `:151`, `:172`, `:193`; a rota
  `/builders/dashboard` agora é `BuilderDashboardModel` (`src/app/models/BuilderDashboardModel.ts:25`,
  `@uimodel('ngx-decaf-builder-dashboard')`, `AppRoutes.ts:242-249`). O widget continua por tag.
- Gantt/graph/cron: `src/cron/components/cron-builder/cron-builder.component.html:55` e `:204`
  (`<input>`), `:123` (`ngx-decaf-select`); integração sancionada via
  `ngx-decaf-cron-selector-field` consumida em `src/app/models/MedicationScheduleModel.ts:53`.
- Superfícies do graph citadas no ticket continuam KEEP: palette search
  (`graph-renderer.component.html:204`), annotations (`:118`), snapshot dev (`:805`), headerbar
  (`graph-headerbar.component.html:27`, `:71`, `:290` + erro em `:303`), io-viewer
  (`graph-io-viewer.component.html:123`, `:274`).
- **Editores do graph que o ticket não enumerou individualmente** (mesma família de ferramenta de
  canvas; sugerido KEEP por coerência com C11): `graph-condition-editor` (`ion-select` em `:44`,
  `:66`; `ion-input` em `:57`, `:79`; erro do host em `:121`), `graph-node-edit-modal`
  (`ion-input` em `:92`, `:120`; `ion-textarea` em `:126`; erros em `:77-79`), `graph-switch-edit-modal`
  (`ion-input` em `:57`), `graph-port-field` (`ion-textarea` em `:81`; `ion-input` em `:90`),
  `parameters/components/graph-*-parameter.component.ts` (ex.: `graph-text-parameter.component.ts:36`,
  `:44`; `graph-options-parameter.component.ts:43`, `:55`), `graph-engine-workflow-picker.component.html:26`
  (`ion-select`), `feature-host/graph-code-editor-host.component.ts:42` e
  `graph-model-builder-host.component.ts:42` (`ion-textarea`). Se o owner quiser aplicar a regra
  do erro-pertence-ao-campo aos editores de nó do graph, isso é um programa à parte (L/XL) e exige
  atualizar `08-graph-design.md`.

### NOT ASSESSED — avaliação agora

- **`/features/workflows` filtro `ion-select`** — `src/app/pages/graph/list/workflow-list.page.html:38`
  (`ion-select` de engine, mostrado por `canSelectEngine()` em `:31-49`; handler `onEngineChange` em
  `workflow-list.page.ts:161-170` recarrega o catálogo do engine selecionado). É filtro/toolbar live
  de lista, sem erro de campo e sem submit; **KEEP** (mesma classe dos filtros do scrum/kanban).
- **Graph breadcrumbs rename** — `src/app/pages/graph/graph-breadcrumbs.component.html:16`
  (`ion-input` inline; `commitRename`/`cancelRename` no componente, doc da spec §13 em
  `graph-breadcrumbs.component.ts:14-20`). Ação inline de renomear no breadcrumb, não formulário de
  dados; **KEEP**.

## Varredura de formulários que o ticket não cobriu

Critério: arquivos não-spec em `src/` com `<form>`, `<input>`, `<select>`, `<textarea>`,
`ion-input`/`ion-select`/`ion-textarea` ou campos `ngx-decaf-*` escritos à mão (fora de modelos
`@uielement`).

### 1. `src/harness-ui/**` — **maior lacuna, fora do ticket (XL)**

- Área portada em 2026-12-16, depois do ticket (ex.: `ad2a7227` portou projects; histórico recente em
  `src/harness-ui`). Não aparece no inventário original.
- Contagem por grep (arquivos não-spec): **21 arquivos**, **14 `<form>` em 10 arquivos**, **66
  `<input>`**, **30 `<select>`**, **10 `<textarea>`**; **9 arquivos** com `FormGroup`/`formGroup`/
  `formControlName`/`ngModel`.
- Rotas: grupo `harness` em `src/app/AppRoutes.ts:265-365` (18 filhos); os wrappers em
  `src/app/pages/harness/**` apenas hospedam os componentes da entry com `createHarnessDemoApi()`.
- Formulários com erro desenhado pelo host (alvo direto da regra do owner), exemplos:
  `src/harness-ui/providers/harness-provider-manager/harness-provider-manager.component.html:68-218`
  (inputs/textarea/select + `fieldError`/`role="alert"`), `harness-providers.page.ts` (13 controles),
  `src/harness-ui/memory/harness-memory-skills/harness-memory-skills.component.html:70`, `:142`,
  `:494` (3 forms + erros de campo), `src/harness-ui/projects/harness-scoped-credentials/harness-scoped-credentials.component.html:83-85`,
  `harness-project-settings.component.html:98-99`, `:146`,
  `harness-projects-page.component.html`, `harness-scoped-integrations.component.html`,
  `harness-workspace-picker.component.ts` (inline template),
  `src/harness-ui/studio/harness-agent-editor/harness-agent-editor.component.html` (`ngModel`),
  `harness-agent-hierarchy.page.ts` (3 forms), `harness-agentic-run.page.ts`,
  `harness-workflow-canvas.component.html` (7 controles),
  `harness-workspaces-page.component.html`, `evals/harness-evals.page.ts`,
  `evals/harness-prompt-eval.page.ts`, `integrations/harness-integrations.page.ts` (7),
  `board/harness-board-page.component.html` (2), `command-palette` (1).
- Não há modelos de harness em `src/app/models` (grep só acha `RouterTestingHarness` em spec).
- Pastas a mudar se converter: `src/harness-ui/{projects,providers,studio,memory,workflow,workspaces,evals,integrations,board,command-palette}`
  e, se model-driven, modelos/handlers novos em `src/app/models`/`src/app/handlers` (ou na própria
  entry). Tamanho: **XL** (várias rotas/sprints). Decisão D6.

### 2. `src/agent/components/**` — widgets do chat (S/M por componente)

- Renderizados em `/features/chat` via `ngx-decaf-agent-chat` (`src/app/pages/chat/chat.page.html:53`;
  rota `AppRoutes.ts:130-134`).
- `chat-composer.component.html:13` (`ngx-decaf-text-area`),
  `chat-message-editor.component.html:2` (`ngx-decaf-text-area`) e `:6` (erro do host `role="alert"`),
  `chat-model-selector.component.html:117` (`ngx-decaf-input`),
  `chat-knowledge-base-selector.component.html:74` (`<input type=checkbox>`).
- Sugestão: **KEEP** como internos do widget de chat (mesma classe de cron/terminal); decisão D7 se
  quiser model-driven. Pastas: `src/agent/components/*`.

### 3. `src/gen-ui/components/genui-node` — blocos GenUI dinâmicos (L)

- `src/gen-ui/components/genui-node/genui-node.component.html:457-615` (radio, checkbox, switch,
  inputs, textareas, select, date inputs) renderizados a partir de JSON GenUI; sem alertas de erro
  de campo; consumido em mensagens do chat via `ngx-decaf-genui-fence`
  (`src/agent/components/chat-message/chat-message.component.html:61`), portanto visível em
  `/features/chat`.
- Renderização dinâmica por spec (sem modelo/decoração); converter exigiria a mesma capacidade de
  modelo/definição em runtime do C6. Sugestão: **KEEP**/decisão D7.

### 4. `src/files/components/at-file-settings` — painel `@` de arquivos (S/M)

- `src/files/components/at-file-settings/at-file-settings.component.html:12`, `:28` (checkboxes),
  `:102` (`<select>`), `:111`, `:123` (`<input>`), erro próprio em `:159` (`role="alert"`).
- Atualizado em 2026-12-17 (`07d34067`), depois de o ticket dizer "src/files: none"; **não tem rota
  nem consumidor no app** (só story `src/stories/files/at-file-settings.stories.ts` e export em
  `src/files/index.ts:19`). Sugestão: KEEP como componente/widget de biblioteca; se virar tela
  roteada, a regra do owner se aplica (D7).

### 5. `src/scanner/scanner` — modal de entrada manual (S)

- `src/scanner/scanner/scanner.component.html:171` (`<form>` no `ion-modal` manual) e `:189`
  (`<input>`). Sem rota/consumidor no app (só docs/stories); interno do widget de scanner.
  Sugestão: **KEEP** (D7).

### 6. Páginas do app conferidas e limpas

- `src/app/pages`: só `calendar.page.html` tem formulário escrito à mão; `graph-breadcrumbs` e
  `workflow-list` são os KEEP acima. `handler-forms.page.ts:75-81` cria `FormGroup` mas monta
  `ngx-decaf-crud-form` por template (demo de superfícies de handler, sem campos à mão) — limpo.
  `login.page.html` já renderiza `ngx-decaf-renderer` com modelo (e `/login-form` existe em
  `AppRoutes.ts:61-67`; os comentários do ticket sobre login estão desatualizados, não há campos à
  mão). `chat`, `access`, `category`, `diagrams`, `model`, `layout-replica` e `harness/*` sem campos
  no próprio template (os formulários de harness estão na entry `src/harness-ui`).
  `form-elements` continua excluída de propósito (`AppRoutes.ts:229-233`).
- `src/terminal/components/terminal-question`: continua sem rota (`AppRoutes.ts`); fora de escopo,
  como no ticket.
- Entries `src/barcode`, `src/calendar`, `src/charts`, `src/code-editor`, `src/files` (exceto o
  painel acima), `src/kanban`, `src/primitives`, `src/slots`, `src/storyboard`: sem campos escritos à
  mão encontrados além do já citado.

## Decisões que só o owner pode tomar

1. **D1 — Calendar (C2):** rotear `CalendarPageModel` e aposentar `/features/calendar` escrita à mão
   (recomendado, S) vs manter a página atual e o gêmeo modelo sem rota. Ligado ao
   `TICKET-11-12-2026-03` (aberto) e ao agente paralelo de `tests/playwright`.
2. **D2 — Gantt detail (C1):** aceitar modelo + handler library-owned dentro de `src/gantt`
   (recomendado se a regra do owner vale para a entry; M) vs manter os três campos escritos à mão e
   só preservar a ligação de erro já corrigida (BUG-07 resolvido).
3. **D3 — Storyboard (C5):** promover nome + confirm para `StoryboardPageModel` deixando
   `app-storyboard-demo` só com o status (recomendado, S/M) vs manter o playground como host app
   (rota já é modelo). Condição: manter `#tutorial-name`, `[data-tutorial="confirm"]` e
   `.dcf-storyboard-model-controls`.
4. **D4 — Graph run input (C6):** investir na capacidade de modelo/definição gerados em runtime
   para o crud-form (L, atualizando `08-graph-design.md`) vs manter o form reativo como ferramenta
   do canvas. Se a regra for estendida aos editores de nó do graph (condition/modal/port/parameters),
   dimensionar um programa separado (L/XL).
5. **D5 — Math (C10):** manter o erro de avaliação no badge de resultado (estado atual, variante a)
   vs tornar `ngx-decaf-math-input`/`MathHandler` capazes de escrever o erro de avaliação no slot de
   erro do campo (variante b, S/M).
6. **D6 — Harness UI:** o `src/harness-ui/**` (rotas `/harness/*`, 14 forms nativos, 66 inputs, 30
   selects, 10 textareas, erros do host) entra no escopo da regra "formulário é crud-form model-driven"
   (XL, fatiar por rota) ou fica registrado como exceção/fora de escopo?
7. **D7 — Widgets internos (agent chat, gen-ui, at-file-settings, scanner):** confirmar KEEP como
   internos de widget (recomendado) ou promover algum a crud-form quando houver rota/consumidor.
8. **D8 — Charts control hosts:** confirmar o KEEP do ticket para
   `src/app/components/chart-controls` e `chart-curve-controls` (recomendado) ou promovê-los a
   campos do modelo.

## Recomendação de ordem

1. **D1/C2 (Calendar, S)** — único formulário escrito à mão ainda dentro de `src/app/pages`; o
   modelo já existe e só falta rota/remoção.
2. **D3/C5 (Storyboard, S/M)** — resíduo pequeno em `src/app/components`, com gancho de tutorial a
   preservar.
3. **D2/C1 (Gantt detail, M)** — primeira entrada de biblioteca; BUG-07 já destravou a condição 1.
4. **D6 (Harness UI, XL)** — decisão de escopo antes de qualquer trabalho; é a maior massa de
   formulários fora do ticket.
5. **D4/C6 (Graph, L)** — continua bloqueado em capacidade; não colocar em caminho crítico.
6. **D5/D7/D8** — manter como estão salvo decisão contrária do owner.

## Gotchas / observações de verificação

- O grupo `models` do `AppRoutes.ts` sumiu; as URLs do corpo do ticket (`/models/...`) não existem
  mais. As rotas modelo agora são `/features/<nome>` (exceção: `/features/barcode-model`).
- O ticket dizia que a página `/features/calendar` era a única dependência de `CalendarPageModel`;
  isso continua verdadeiro, mas a remoção em massa (`0b8e90d5`) deixou `CalendarPage` como a única
  feature page de formulário escrita à mão.
- `BUG-11-12-2026-07` foi arquivado como corrigido; a condição 1 de C1 não bloqueia mais.
- O arquivo `src/app/pages/feature-flags/feature-flags.models.ts` parece resíduo de página removida,
  mas é importado por `FeatureFlagsHandler` e `feature-flag-demo.service`; não remover por engano.
- `src/harness-ui/**` foi portado depois do ticket e não tem modelos em `src/app/models`; qualquer
  conversão mexe em entry + páginas wrapper + testes próprios da entry (que já têm specs).
- O `workdocs/ai/project/instructions.md` exige atualizar
  `08-graph-design.md` na mesma mudança para qualquer alteração de código do graph (C6 e editores
  extras).
- `tests/playwright/**` foi ignorado conforme o mandato (outro agente está alterando em paralelo).

STATUS: DONE
