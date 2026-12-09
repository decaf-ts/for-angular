---
author: zcode/glm-5.3-flash
session: sess_8c39224c-a299-48d9-8b99-a8009a1d2dbf
date: 2026-10-05
resolved_by: "claude/sonnet-5.5"
resolved_session: "01RD8YPreMfyY964Z6X3XH6J"
resolved_at: "2026-12-02"
resolution: "obsolete"
resolution_note: "superseded or completed; open items live in their own tickets"
---

# Handoff — 2026-10-05

> A fresh agent reads this to continue the work.
> Do not duplicate artifacts (PRDs, plans, ADRs, commits, diffs).
> Reference them by path or URL.

## Goal of next session

Consumer **ew-frontend** (`../saaskit/ew-frontend`): a re-migração para a lib nova está **concluída e validada**. O trabalho desta sessão é **trocar TODOS os componentes locais do ew que têm equivalente na lib** — não só menu/header: **botões, ícones, containers, card-title, logo, back-button, empty-state, switcher e afins** entram também.

Escopo mínimo declarado pelo user: menu (`ngx-decaf-imenu`/`ngx-decaf-menu`), header (`ngx-decaf-header`), botões (`ngx-decaf-button`), ícones (`ngx-decaf-icon` — substituir `ion-icon` remanescente), containers (`ngx-decaf-container` — já trocado nas páginas; revisar usos remanescentes de `app-container`) e "etc": varrer `src/app/components/` do ew contra `src/lib/components/` da lib e substituir TUDO que a lib serve, mantendo apenas os componentes de domínio que a lib não tem (leaflet-item, product-item, task-terminal, external-file-*, modal-diffs, select-field, expiry-date, leaflet-resolver-url-input, card-title composto).

Hoje o ew usa `app-menu` (estende `DcfMenuComponent`) e `app-header` (estende `DcfBaseDirective`) próprios — JÁ migrados pra base nova e funcionais, mas com o visual/comportamento ew. O objetivo (do user) é substituí-los pelos equivalentes da lib: a lib tem `imenu` (variante Ionic do menu lateral com collapse/flyout), `ngx-decaf-logo`, lang toggle e theme toggle — ver `src/lib/components/` da lib.

A lib (`@decaf-ts/for-angular`) vive em `../saaskit/angular`, branch `refs2_tailwindIntegration`, e **NÃO deve ser editada** (exceto fixes próprios commitados).

## State of play

_Git context (auto-included from config)._

- Branch: `refs2_tailwindIntegration`
- Last commit: `1d2c720 fix(media): dark mode is opt-in — without provideDecafDarkMode the service resolves to LIGHT and never follows prefers-color-scheme`
- Dirty files: 1
- Lib: commitada até `1d2c720` (+ TICKET-02 `3b87140`).
- Ew-frontend: submodule com git que FUNCIONA agora (foi consertado), branch `development`; **TODAS as mudanças não-commitadas — 100% NÃO-COMMITADA (zero commits)**.

### Done

- O ew passou por uma RE-MIGRAÇÃO completa em 2026-10-05: o working tree antigo (com toda a migração não-commitada) foi perdido por um re-clone do GitHub às 13:02. A re-migração foi refeita sobre o clone limpo EM UM DIA, validada, e está 100% não-commitada (**experimento do user — NÃO commitar sem pedido expresso**).
- ⚠️ **REGRA DE OURO: NUNCA rodar git reset/checkout/clean/clone/stash no ew-frontend.** Todo o trabalho vive só no working tree. Um clone perdeu a migração inteira uma vez já.
- Estado atual validado (todos os checks verdes):
  - Build de produção: 0 erros (tsc + AOT). `npm run build:prod`.
  - CRUD /products validado no browser: CREATE POST 201, UPDATE PUT 200, lista com dados.
  - /leaflets e /batches: tabelas com 10 linhas cada (Product/Batch/Document Type/Language/Market + Actions).
  - /audit: tabela com 10 entradas. /tasks e /resolvers: empty states traduzidos. /account e /dashboard: ok.
  - Navegação entre páginas: funcionando (bloco estrutural `.ion-page` agora VEM DA LIB — ver contratos abaixo).
  - Sem `[object Object]`, sem chaves i18n cruas, sem dark mode acidental.

### Contratos da lib nova (o que quebrou e como ficou)

- `DcfPageDirective` é PASSIVA: `resolveState(operation, modelId)` precisa ser chamada pelo consumer (a base faz replay no bootstrap + `ionViewWillEnter` — ver `src/app/utils/NgxEwBasePage.ts` no ew, método `replayUrlState` com guarda `_replayed`).
- Views de LISTA: a diretiva limpa `model()` de propósito — tabelas/listas bindam um `listModel` estável da própria página (padrão em products/leaflets/batches/resolvers).
- Carga de dados no FIRST LOAD: subscriptions de `activatedRoute.url` NÃO emitem no primeiro load — chamar o load direto no ngOnInit (padrão `loadRows()` em leaflets/batches).
- `operations()` input é clobbered por `withComponentInputBinding` (L-076) — templates usam `allowedOperations` (campo da base ew).
- Renderer model-driven precisa `[operation]="operation()"` explícito (globals não propagam pro crud-form).
- Tabelas (`ngx-decaf-table`): colunas derivam do `mapper` — construir a partir das decorações `@uitablecol` (UIKeys.UILISTPROP, shape `{ name, props: { sequence, valueParserFn } }`) — getter `leafletsMapper`/`batchesMapper` nas páginas; assinatura nova do valueParserFn: `(component, column, raw, record)`.
- `@uitablecol` grava em UIKeys.UILISTPROP; `listMetadataOf` (lib) só mapeia name→name — a tabela precisa do RAW.
- Handlers NÃO chamam `this.submit` (a pipeline é da page; evento borbulha via listenEvent). `NgxEventHandler.submit` existe e delega pro host.
- card-title traduz title/subtitle INTERNAMENTE — páginas passam as chaves CRUAS (sem `| translate`, senão double-translate → `[object Object]` quando o valor colide com uma seção do catálogo).
- Dark mode é OPT-IN: `provideDecafDarkMode` no app.config (está COMENTADO de propósito — sem ele NUNCA escurece; contrato definido pelo user, implementado na lib no commit `1d2c720`: `NgxMediaService.darkModeAllowed`).
- i18n: catálogos en/pt refeitos (`src/assets/i18n/` do ew) — chaves aninhadas `empty.title/subtitle`, seções capitalizadas `Tasks`/`Audit`, `COMPONENT.APP_SWITCHER.*`.
- Skill completa do processo: `workdocs/ai/skills/decaf-angular-consumer-migration/` (na lib) + memória ai-memory do projeto `ew-frontend-lib9-migration`.

### Como o ambiente funciona (não refazer)

- `npm run start:pdm` = dev server com watch (porta 8130, configurada no script). O browser de teste aponta pro gateway interno pdm que roteia pra esse server.
- ⚠️ O DEV WATCH PODE TRAVAR EM ESTADO DE ERRO sem retry ("Application bundle generation failed" e fica mudo): tocar qualquer arquivo força rebuild. Se mudança "não aplicar", checar esse log antes de qualquer teoria.
- `src/assets/env.js` foi ESCRITO DIRETO com os valores pdm (o `bin/patch-env.js` do clone veio COMENTADO/skipped — start:pdm não regenera). Se precisar regenerar, os valores são os do `.env.pdm` + ORG_DOMAIN.
- `bin/relink-decaf.mjs` recria o symlink `node_modules/@decaf-ts/for-angular` → `../angular/dist/lib`. TODO `npm install` mata o symlink — rodar o relink depois (postinstall já chama).
- `.npmrc` com `legacy-peer-deps=true`: sem isso o npm morre em ERESOLVE (o 0.5.27 publicado declara peer Ionic 8; o ew usa Ionic 9).
- `.angular/cache`: se mudanças estranhas aparecerem, `rm -rf .angular` (o start:pdm já faz).
- Service worker DESATIVADO no app.config (`enabled: false`) — SW servia chunk velho após cada build. Não reativar no experimento.
- Login de teste: usuário `pla-writer` (senha = a mesma dos e2e tests em `_ptp/workspace/e2e-tests`). O fluxo: navegar pro gateway `/v1/auth/login` do backend (host pdm do environment) → keycloak → sign in → voltar pro app. O fetch de SSO automático morre em CORS no primeiro load sem sessão.

### In flight

- Próxima fase (o trabalho desta sessão): trocar menu/header por componentes da lib. Pontos de atenção conhecidos:
  - SidebarStateService do ew controla collapsed/fixed (o shell ew consome).
  - Overrides de vidro do menu no `global.scss` do ew (`ion-menu` glass em min-width 1200).
  - Logo swap light/dark.
  - Header mostra title/operations/back-button/lang.

### Blocked

- Nada bloqueado. Pendentes anotados fora do escopo da próxima fase (ver Open decisions).

## Open decisions

- **Commit da re-migração do ew**: hoje há zero commits — tudo vive no working tree por ser experimento do user. NÃO commitar sem pedido expresso; a decisão de quando/ como commitar é do user.
- **Escopo da troca do shell**: substituição completa via `ngx-decaf-shell` vs. troca avulsa de `ngx-decaf-imenu`/`ngx-decaf-header`. Tradeoff: o shell completo traz collapse/flyout + logo + lang/theme toggle de graça, mas obriga a acomodar o SidebarStateService do ew (collapsed/fixed), os overrides de vidro do `global.scss` (`ion-menu` glass em min-width 1200), o logo swap light/dark e o header (title/operations/back-button/lang).
- **Pendentes (fora do escopo da próxima fase, anotados)**:
  - select-field: pipeline de options portado localmente pelo agente (getOptions/modal) — revisar contratos.
  - modal-diffs/BatchHandler: expiry diff formata valor corrente (não o diff antigo/novo) — revisar.
  - Angular: 19 falhas pré-existentes no `ng test app` (AppRoutes/DemoModel/dashboard.page/list.component/page.directive).
  - `npm run lint` do ew não rodou nesta fase.

## Skills to use

- `decaf-angular-consumer-migration` — skill completa do processo de migração do consumer (wiring/symlink, mapa old→new API, receitas de erro do dev server).
- `decaf-angular-component` — a troca envolve componentes/diretivas da lib (imenu/header/shell/logo) e possíveis fixes commitados nela.
- `decaf-angular-styling` — overrides de vidro do menu no `global.scss`, logo light/dark, dark mode opt-in.
- `decaf-angular-pages` — se a troca do shell mexer no layout/rotas/páginas do ew.
- `playwright-cli` (ou `browser-harness`) — validação visual no browser; o daemon morre em run-code longos, usar sessões curtas.

## Artifacts

- Skill do processo: `../saaskit/angular/workdocs/ai/skills/decaf-angular-consumer-migration/`
- Memória ai-memory do projeto: `ew-frontend-lib9-migration`
- Base ew com replay de estado: `../saaskit/ew-frontend/src/app/utils/NgxEwBasePage.ts` (`replayUrlState`, guarda `_replayed`)
- Env do ew: `../saaskit/ew-frontend/src/assets/env.js`, `../saaskit/ew-frontend/bin/patch-env.js`, `../saaskit/ew-frontend/bin/relink-decaf.mjs`, `.env.pdm`
- Componentes da lib (imenu/header/shell/logo): `../saaskit/angular/src/lib/components/`
- Commits de referência na lib: `1d2c720` (dark mode opt-in), `3b87140` (TICKET-02)
- Credenciais de teste: usuário `pla-writer`; senha = a mesma dos e2e tests em `_ptp/workspace/e2e-tests` (não replicar aqui)

---

_Inspired by Matt Pocock's handoff (MIT). See README for full credit._
