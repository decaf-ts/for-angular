# Schematics Paths

## Problem

Hoje `ng g <colecao>:component` ignora a profundidade: sem `schematics.path` no `angular.json` do projeto, o componente cai na raiz do projeto (`src/lib/card-x/`, verificado rodando `ng generate` de verdade). Quando o `path` existe, `components/test` vira `components/components/test`, porque nada compara o argumento com o diretorio padrao. Com dois projetos no workspace (`lib` e `app`, ambos com `root` cobrindo o workspace inteiro) nada escolhe o projeto pelo caminho digitado. A schematic `storybook` acha o `theme.ts` so pelo nome (o ultimo `theme.ts` visitado ganha) e a `page` existe em `tools/src/page` mas nao esta registrada no `collection.json`, entao `ng g <colecao>:page` nao funciona. Quem sobrescreve e quem nao depende do recurso: a story recusa, o componente recusa so se a pasta ja tem arquivos. Nenhuma evidencia numerica na origem; o custo e retrabalho manual e arvore de pastas errada.

Quando isto for entregue, `ng g component some/feature` cria `some/feature/feature.component.ts` sob o diretorio padrao do projeto certo, sem duplicar segmentos, sem sobrescrever nada, e `page` e `storybook` seguem a mesma regra de caminho.

## Flow

Reusa `parseName`, `buildDefaultPath` e `mergeSchemaOptions` (ja em `tools/src/util/index.ts`) em vez de reescrever a resolucao dentro de cada schematic.

1. `ng g <colecao>:<tipo> <nome-ou-path>` -> `collection.json` (exists) resolve `component`, `storybook` e `page` (door 3)
2. `tools/src/util/target.ts` (new, door 1) escolhe o projeto (`--project`, senao o de maior prefixo de `sourceRoot` que contem o caminho, senao o unico projeto, senao erro listando projetos), tira o segmento repetido do diretorio padrao (so quando o caminho nao e completo) e devolve `{ project, dir, name }`
3. `component/index.ts` (exists) e `page/index.ts` (exists) renderizam `files/*.template` em `dir/name` e falham com `resource exists, <path>` se o recurso ja existe
4. `page/index.ts` (exists) confere `@ionic/angular` no `package.json` da arvore antes de gerar e acrescenta a rota em `app.routes.ts` (exists) com import relativo ao arquivo de rotas
5. `storybook/index.ts` (exists) usa `target.ts` para localizar o `theme.ts` por caminho exato (ou por nome, com erro se ambiguo) e escreve `src/stories/<nome>.stories.ts` (exists, convencao centralizada)
6. Build: `tsc -p tools/tsconfig.json` + `bin/build-schematics-assets.mjs` (exists) emitem tudo em `dist/lib/schematics/`

## Impact

| Front              | What changes                                                                                                                                                                                                                                                                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain             | new term: `default resource dir` - o `path` de `@schematics/angular:<tipo>` (ou `@ionic/angular-toolkit:<tipo>`) do projeto, vive em `util/target.ts`                                                                                                                                                                                  |
| domain             | existing term: `path` do componente passa a ser, quando vem de `--path`, do cwd ou de um argumento que comeca no `sourceRoot` de um projeto, o caminho completo a partir da raiz do workspace e usado literal; `mergeSchemaOptions` e chamada por `component/index.ts` e `page/index.ts`                                               |
| behavior           | as mensagens `Component folder "..." already exists.` e `Story "..." already exists.` mudam para `resource exists, <path>`; os testes de `tools/tests/component.spec.ts` e `storybook.spec.ts` que as assertam mudam no mesmo commit                                                                                                   |
| published contract | `page` passa a existir no `collection.json` publicado em `dist/lib/schematics/`                                                                                                                                                                                                                                                        |
| config contract    | os defaults do projeto para as nossas schematics passam a ficar sob `@decaf-ts/for-angular:<tipo>` no `angular.json` (feito: `cli.schematicCollections` aponta para `./dist/lib/schematics/collection.json`, seguido de `@schematics/angular`); `mergeSchemaOptions` deixa de ler `@schematics/angular:*` e `@ionic/angular-toolkit:*` |
| behavior           | `component` deixa de acrescentar o export ao barrel `src/lib/components/index.ts` (AC 21); os testes de `component.spec.ts` e `build.spec.ts` que assertam o export alfabetico mudam no mesmo commit, citando AC 21                                                                                                                    |
| CLI contract       | os schemas de `component`, `page` e `storybook` perdem o `$default: projectName` de `project`: o Angular CLI o preenche sozinho e, neste repo (`lib.root = "."`, `app.root = ""`), sempre com `lib`, o que tornaria `--project` digitado indistinguivel do padrao; so `resolveTarget` escolhe o projeto                                |
| stored data        | nada a migrar; o pacote nao guarda dados                                                                                                                                                                                                                                                                                               |

## Relations

`None - no stored-data shape change`

## Surface

Comandos que esta entrega adiciona ou cuja assinatura muda.

| Route                                     | In                                                  | Out                                                                                | Status                                                                                                                    |
| ----------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `ng g <colecao>:component <nome-ou-path>` | `--project`, `--path`, `--spec`                     | arquivos `<nome>.component.{ts,html,scss,spec.ts}` e `theme.ts` em `dir/<nome>/`   | `200` ok, `409` `resource exists`, `422` projeto nao resolvido, `400` caminho fora do projeto                             |
| `ng g <colecao>:page <nome-ou-path>`      | `--project`, `--path`, `--routePath`, `--skipRoute` | arquivos `<nome>.page.{ts,html,scss}` em `dir/<nome>/` e a rota em `app.routes.ts` | `200` ok, `409` `resource exists`, `412` projeto nao Ionic, `422` projeto nao resolvido, `400` caminho fora do projeto    |
| `ng g <colecao>:storybook <nome-ou-path>` | `--project`, `--path`                               | `src/stories/<nome>.stories.ts`                                                    | `200` ok, `409` `resource exists`, `404` `theme.ts` nao encontrado, `409` `theme.ts` ambiguo, `422` projeto nao resolvido |

Os codigos sao rotulos HTTP-analogos para o gate; no terminal todo erro e exit code `1` com a mensagem do Landing 2.

## Landing

| One-way door                                                           | Literal shape                                                                                                                                                                                                 | Alternative rejected                                                                                                            |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 1. Modulo unico de resolucao de alvo que as tres schematics copiam     | `resolveTarget(host, { type, name, path?, project? }): Promise<{ project: string; dir: string; name: string }>` em `tools/src/util/target.ts`                                                                 | logica ad hoc dentro de cada `index.ts`: e o estado atual, e as tres divergem (a story ja recusa sobrescrita, o componente nao) |
| 2. Contrato de erro que o consumidor le no terminal                    | `resource exists, <path>` (path relativo a raiz do workspace, com `/`); `page` em projeto sem `@ionic/angular`: `page requires an Ionic project`; projeto nao resolvido: lista os projetos e cita `--project` | mensagens por schematic: nao deixam um script casar um unico texto                                                              |
| 3. Nome publico `page` no `collection.json`                            | `"page": { "factory": "./src/page/index#page", "schema": "./src/page/schema.json" }` (mesmo nome do upstream `for-angular`)                                                                                   | outro nome (`ionic-page`): quebra quem migra do upstream                                                                        |
| 4. Projeto escolhido pelo maior prefixo de `sourceRoot`, nao de `root` | `lib.sourceRoot = src/lib` vence `app.sourceRoot = src` para `src/lib/components/x`; empate ou nenhum prefixo cai no projeto unico ou em erro                                                                 | `root`: `lib.root = "."` e `app.root = ""` contem o workspace inteiro, todo caminho seria ambiguo                               |

| 5. Chave de configuracao das nossas schematics | `"schematics": { "@decaf-ts/for-angular:component": { "path": "src/lib/components" } }` no projeto | ler tambem `@schematics/angular:*` e `@ionic/angular-toolkit:*`: essas chaves configuram outras colecoes, e a nossa herdaria defaults que nao sao dela |

- Nada mais nesta mudanca e dificil de reverter

## Criteria

### S1: componente no lugar certo, com profundidade (P1)

`ng g component` respeita o diretorio padrao, a profundidade e o projeto.

**Acceptance Criteria**

1. WHEN `ng g component test` roda e o projeto tem `@schematics/angular:component.path = src/lib/components` THEN the system SHALL criar `src/lib/components/test/test.component.ts`
2. WHEN `ng g component some/feature` roda com o mesmo projeto THEN the system SHALL criar `src/lib/components/some/feature/feature.component.ts`
3. WHEN o argumento tem mais de um segmento THEN the system SHALL usar o ultimo segmento como nome do componente e manter o tipo no nome dos arquivos (`feature.component.ts`, `feature.component.html`, `feature.component.scss`, `feature.component.spec.ts`)
4. WHEN o argumento comeca por segmentos iguais ao final do diretorio padrao (`components/test` com padrao `src/lib/components`, ou `lib/components/test`) THEN the system SHALL remover esses segmentos e criar `src/lib/components/test/test.component.ts`
5. WHEN o argumento ou `--path` comeca no `sourceRoot` de um projeto (`src/lib/components/test`) THEN the system SHALL usar o caminho literal, sem remover segmento algum
6. WHEN o projeto nao tem `path` configurado para o tipo THEN the system SHALL usar o `sourceRoot` do projeto como diretorio padrao
7. IF o caminho resolvido sai da raiz do projeto (`..`) THEN the system SHALL falhar sem criar arquivo algum

### S2: escolha do projeto (P1)

**Acceptance Criteria**

8. WHEN `--project` e informado THEN the system SHALL usar esse projeto
9. WHEN `--project` nao e informado e o caminho (argumento, `--path` ou cwd) esta dentro do `sourceRoot` de mais de um projeto THEN the system SHALL escolher o de `sourceRoot` mais longo (`src/lib/components/x` escolhe `lib`, nao `app`)
10. WHEN `--project` nao e informado, nenhum `sourceRoot` contem o caminho e o workspace tem um unico projeto THEN the system SHALL usar esse projeto
11. IF `--project` nao e informado, nenhum `sourceRoot` contem o caminho e o workspace tem mais de um projeto THEN the system SHALL falhar listando os nomes dos projetos e citando `--project`, sem criar arquivo algum
12. IF `--project` nomeia um projeto que nao existe THEN the system SHALL falhar com `Project "<nome>" does not exist.`

### S3: nunca sobrescrever (P1)

**Acceptance Criteria**

13. IF o recurso alvo do componente ja existe (a pasta `dir/<nome>` tem qualquer arquivo) THEN the system SHALL falhar com `resource exists, <path>` e deixar todos os arquivos existentes intactos
14. IF `src/stories/<nome>.stories.ts` ja existe THEN the system SHALL falhar com `resource exists, src/stories/<nome>.stories.ts` e deixar o arquivo intacto
15. IF a pasta da page ja existe THEN the system SHALL falhar com `resource exists, <path>` e nao alterar `app.routes.ts`
16. WHEN uma schematic falha THEN the system SHALL deixar a arvore do workspace sem nenhum arquivo novo

### S4: page registrada e so em projeto Ionic (P1)

**Acceptance Criteria**

17. WHEN `ng g <colecao>:page my-card` roda em um projeto Ionic THEN the system SHALL criar `<dir>/my-card/my-card.page.{ts,html,scss}`
18. IF o `package.json` do workspace nao lista `@ionic/angular` em `dependencies`, `devDependencies` ou `peerDependencies` THEN the system SHALL falhar com `page requires an Ionic project`, sem criar arquivo algum
19. WHEN a page e criada e `app.routes.ts` existe THEN the system SHALL acrescentar a rota com o import relativo ao arquivo de rotas (`./some/feature/feature.page` para uma page em `some/feature`)
20. WHEN `--skipRoute` e informado THEN the system SHALL nao alterar `app.routes.ts`
21. The system SHALL nao alterar nenhum barrel `index.ts` ao gerar componente, page ou story

### S5: storybook aceita caminho (P2)

**Acceptance Criteria**

22. WHEN o argumento ou `--path` aponta uma pasta com `theme.ts` THEN the system SHALL ler esse `theme.ts` e escrever `src/stories/<nome>.stories.ts`
23. WHEN so o nome e informado e existe exatamente um `theme.ts` de componente com esse nome THEN the system SHALL usa-lo
24. IF so o nome e informado e ha mais de um `theme.ts` de componente com esse nome THEN the system SHALL falhar listando os caminhos candidatos e pedindo o caminho, sem criar arquivo algum
25. IF nenhum `theme.ts` e encontrado THEN the system SHALL falhar com os caminhos pesquisados, como hoje

### S6: configuracao propria (P1)

**Acceptance Criteria**

26. WHEN o projeto define `path` sob `@decaf-ts/for-angular:<tipo>` THEN the system SHALL usa-lo como diretorio padrao do tipo e ignorar `path` sob `@schematics/angular:<tipo>` e `@ionic/angular-toolkit:<tipo>`

**Independent test:** `ng g component foo --project lib --dry-run` cria em `src/lib/components/foo/`.

## Out of scope

| Excluded                                                           | Why                                                                                                                                                                   |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lista interativa de projetos                                       | O Angular Devkit so oferece `x-prompt` com itens estaticos no schema, entao nao ha como listar projetos do workspace em runtime; fica com a CLI propria (a conversar) |
| Story ao lado do componente                                        | A skill `decaf-angular-storybook` manda centralizar em `src/stories/`; mudar isso e outra decisao                                                                     |
| Modulo `graph`, CLI, Nx                                            | Adiados pelo usuario                                                                                                                                                  |
| Achatar pastas `form-elements/`, `layout/`, `structure/`, `utils/` | Ficam como estao                                                                                                                                                      |
| Barrel `index.ts` de subpasta profunda                             | O usuario decidiu: comportamento normal, sem barrel                                                                                                                   |

## Assumptions

| Assumption                             | Chosen default                                                                                                                               | Rationale                                                                                                 | Confirmed? |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------- |
| Como detectar projeto Ionic            | `@ionic/angular` no `package.json` da arvore                                                                                                 | Unico sinal checavel na `Tree`; nao depende de builder                                                    | n          |
| Projeto nao resolvido sem prompt       | erro listando projetos e citando `--project` (usuario: "da a lista com as opcoes de projetos")                                               | Devkit nao tem prompt dinamico; a lista interativa e da CLI                                               | y          |
| Arquivo de rotas da page               | `<sourceRoot>/app/app.routes.ts`; se nao existe, aviso no console e a page e gerada mesmo assim                                              | E o comportamento atual (`src/app/app.routes.ts`)                                                         | n          |
| Path do erro `resource exists`         | pasta do recurso para componente e page; arquivo para a story                                                                                | O recurso de componente e page e a pasta                                                                  | n          |
| Story continua plana em `src/stories/` | colisao de nome resulta em `resource exists`, nunca em sobrescrita                                                                           | Regra da skill `decaf-angular-storybook` (centralizada)                                                   | y          |
| Colecao padrao do repo                 | `cli.schematicCollections` = nossa colecao em `dist/` seguida de `@schematics/angular`, para `service` e `directive` continuarem funcionando | Feito e verificado em dry-run: `component` cai em `src/lib/components/`, `service` em `src/lib/services/` | y          |
| Escopo do `path` vindo do cwd          | tratado como caminho completo (literal), igual a `--path`                                                                                    | O CLI preenche `path` com o cwd via `workingDirectory`; nao ha como distinguir                            | n          |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface                                 | Decision                      | Landing                                                         |
| --------------------------------------- | ----------------------------- | --------------------------------------------------------------- |
| command `ng g component/page/storybook` | output format                 | existing - o CLI imprime `CREATE <arquivo>` por arquivo         |
| command `ng g component/page/storybook` | every flag and its default    | AC 8, 6, 20 (demais flags ja existentes e inalteradas)          |
| command `ng g component/page/storybook` | exit code and failure halfway | AC 16 (arvore do Devkit nao e gravada quando a schematic lanca) |
| command `ng g component/page/storybook` | error shape                   | AC 11, 13, 14, 15, 18, 24                                       |

## Sources

- Respostas do usuario nesta sessao (decisoes 1 a 11, 2026-09-24) - regras de projeto, path, dedupe, erro e page
- `workdocs/ai/skills/decaf-angular-storybook/SKILL.md` - stories centralizadas em `src/stories/`
- `/home/demerson/development/pdm/decaf/decaf-ts/for-angular/schematics/collection.json` - registro da `page` no upstream (somente leitura)
