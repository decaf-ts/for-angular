# Schematics

## Problem

Toda vez que um componente novo entra na biblioteca, quem o escreve monta a mao o mesmo conjunto: `<name>.component.ts/html/scss/spec.ts`, o `theme.ts`, a story em `src/stories/` e o export no barrel. As regras ficam em skills (`decaf-angular-component`, `decaf-angular-storybook`, `decaf-angular-testing`) e so valem se alguem lembrar de aplica-las; a story em particular repete o mesmo boilerplate de `applicationConfig` + `moduleMetadata` em cada arquivo. O upstream `for-angular` resolve isto com um pacote `schematics/`, mas aquele gera codigo do padrao antigo (`ForAngularCommonModule`, `NgxBaseComponentDirective`, sem `theme.ts`, sem `@Dynamic()`), que hoje violaria as regras do repositorio. Nenhuma evidencia numerica na origem; o custo e retrabalho e drift entre componentes.

Quando isto for entregue, `ng g <colecao>:component <nome>` cria um componente que ja nasce no padrao do repositorio, e `ng g <colecao>:storybook <nome>` gera a story lendo o `theme.ts` do componente, com uma story por valor de cada uniao coberta pelo theme.

## Flow

Reusa o pacote `schematics/` copiado do upstream (utilitarios `util/ast-util.ts`, `util/change.ts`, `mergeSchemaOptions`, `buildSelector`) e o `Tree` do Angular Devkit em vez de criar um motor proprio; nada de Nx.

1. Consumidor -> `ng g <colecao>:component <nome>` -> `collection.json` (exists) resolve para `schematics/src/component/index.ts` (exists, reescrito)
2. `component/index.ts` (exists) le o projeto em `angular.json` (`prefix`, `sourceRoot`), monta o seletor `<prefix>-<nome>` e aplica `files/*.template` (exists, reescritos) -> `<nome>/<nome>.component.{ts,html,scss,spec.ts}` + `theme.ts`
3. `component/index.ts` (exists) acrescenta o export por caminho no barrel do topo `src/lib/components/index.ts` (exists), em ordem alfabetica
4. Consumidor -> `ng g <colecao>:storybook <nome>` -> `schematics/src/storybook/index.ts` (new, door 1) localiza `theme.ts` do componente e o parseia com a API do TypeScript (`typescript` ja instalado)
5. `storybook/index.ts` (new, door 1) resolve cada slot do `IXTheme` cujo tipo de chave e uma uniao de literais (local, `Extract<...>`, ou `(typeof OBJ)[keyof typeof OBJ]` de um objeto `as const`, seguindo o import relativo dentro do `Tree`) e renderiza `files/*.stories.ts.template` em `src/stories/<nome>.stories.ts`
6. A story gerada espalha o resultado do helper `getStoryMeta` de `src/stories/utils/story-meta.ts` (new, door 3) no `Meta`: `decorators` (`applicationConfig` + `moduleMetadata`) e `argTypes`
7. Build: `tsc -p schematics/tsconfig.json` emite `dist/lib/schematics/`, e um script copia `collection.json`, `schema.json` e `files/**` para la (door 2)

## Impact

| Front       | What changes                                                                                                                                                                                                                                       |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain      | novo termo: schematic `storybook` - gerador de story a partir de `theme.ts`, vive em `schematics/src/storybook`                                                                                                                                    |
| domain      | termo existente: schematic `component` do upstream gerava componente com modulo Ionic e `ForAngularCommonModule`; passa a gerar o padrao dos skills. Ninguem neste repositorio o chama hoje (a pasta acabou de ser copiada)                        |
| stored data | nothing to migrate                                                                                                                                                                                                                                 |
| package     | `package.json` da raiz ganha o campo `"schematics"` e o script de build; `angular.json`, `ng-package.json` e `tsconfig.lib*.json` nao mudam (o `include` de `tsconfig.lib.json` e so `src/lib/**`, entao `schematics/` nao entra no bundle da lib) |
| stories     | nenhuma story existente e alterada; o helper e novo e opt-in                                                                                                                                                                                       |

## Relations

None - no stored-data shape change

## Surface

None - nenhuma rota de rede: o contrato dos comandos `ng g` e a door 1, e os codigos de saida sao os criterios 6, 7, 14 e 15

## Landing

| One-way door                             | Literal shape                                                                                                                                                                                                                                                                                                       | Alternative rejected                                                                                                                                                                                                                                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Nomes da colecao e opcoes             | `collection.json`: `component` (alias `c`), `storybook`; opcoes `name`, `project`, `path`, `prefix`, `spec`                                                                                                                                                                                                         | Generators do Nx (`nx g tools:component`): so rodam dentro de um workspace Nx, o consumidor do pacote publicado nao os alcanca                                                                                                                                                                      |
| 2. Layout publicado                      | `package.json`: `"schematics": "./schematics/collection.json"`; saida em `dist/lib/schematics/{collection.json,src/**}` gerada apos `ng build lib` (o ng-packagr limpa o `dest`)                                                                                                                                    | Colocar os schematics como asset do ng-packagr: copia `.ts` sem compilar, e a colecao precisa de `.js`                                                                                                                                                                                              |
| 3. Contrato do helper de story           | `src/stories/utils/story-meta.ts` exporta `getStoryMeta(imports)` que devolve `Partial<Meta>` com `decorators` (`applicationConfig` com `provideRouter([])` + `moduleMetadata({ imports })`) e `argTypes` que desligam `formGroup`, `formControl` e `parentForm`; as stories geradas fazem `...getStoryMeta([...])` | `getComponentMeta` do upstream: e monolitico e acoplado ao app do upstream (imports fixos de `ForAngularCommonModule`, `HeaderComponent`, `RouterService`, e `getEngine`/`./setup` que o `.storybook/preview.ts` daqui ja cobre); so o padrao e os `argTypes` dos controles circulares valem a pena |
| 4. Forma do arquivo gerado do componente | `<name>/<name>.component.ts` com `@Dynamic()`, `standalone`, `OnPush`, `implements IDecafComponent`, `templateUrl`/`styleUrl`, ao lado de `theme.ts` com `I<Name>Theme` e `<name>Theme` `as const satisfies`                                                                                                        | Manter o template do upstream (`extends NgxBaseComponentDirective`, `ForAngularCommonModule`): viola `decaf-angular-component`                                                                                                                                                                      |

- Nothing else in this change is hard to reverse

## Criteria

### S1: Gerar um componente no padrao do repositorio (P1)

`ng g <colecao>:component <nome>` cria um componente que passa nas regras do skill `decaf-angular-component` sem edicao.

**Acceptance Criteria**

1. WHEN `ng g <colecao>:component card-x` roda em um projeto cujo `prefix` e `ngx-decaf` THEN the system SHALL criar `card-x/card-x.component.ts` com `selector: 'ngx-decaf-card-x'`, a classe `DcfCardXComponent`, `@Dynamic()`, `standalone: true` e `ChangeDetectionStrategy.OnPush`
2. WHEN o componente e gerado THEN the system SHALL criar `theme.ts` ao lado com `ICardXTheme` e `cardXTheme` declarado `as const satisfies ICardXTheme`, e o `.component.ts` SHALL NOT declarar constantes nem interfaces proprias
3. WHEN o componente e gerado THEN the system SHALL usar `templateUrl` e `styleUrl` (`.scss`) e SHALL NOT gerar `template` inline, `@Input`, `@Output` nem `EventEmitter`
4. WHEN `--spec` nao e `false` THEN the system SHALL criar `card-x.component.spec.ts` que importa apenas o proprio componente e o `theme.ts` e contem o teste de existencia
5. WHEN o componente e gerado THEN the system SHALL acrescentar `export * from './card-x/card-x.component'` ao barrel `src/lib/components/index.ts` mantendo a ordem alfabetica
6. IF `--project` nao existe em `angular.json` THEN the system SHALL falhar com `SchematicsException` `Project "<nome>" does not exist.` e SHALL NOT criar arquivo algum
7. IF o diretorio do componente ja existe THEN the system SHALL falhar com `SchematicsException` e SHALL NOT sobrescrever arquivo algum
8. The system SHALL derivar o prefixo do seletor de `angular.json` (ou de `--prefix`) e SHALL NOT conter a string `ngx-` literal em nenhum template

### S2: Gerar a story a partir do `theme.ts` (P1)

`ng g <colecao>:storybook <nome>` gera uma story que cobre cada valor de cada uniao presente no theme, no estilo de `card.stories.ts`.

**Acceptance Criteria**

9. WHEN `ng g <colecao>:storybook button` roda e existe `src/lib/components/primitives/button/theme.ts` THEN the system SHALL criar `src/stories/button.stories.ts` com `title: 'Primitives/Button'`, `@module` JSDoc e `decorators` e `argTypes` vindos do helper
10. WHEN um slot do `IXTheme` e `Readonly<Record<Uniao, T>>` (T qualquer, inclusive outro `Record`, como o slot `color` do button) e a uniao resolve para literais THEN the system SHALL gerar um `argTypes.<slot>` com `options` contendo exatamente esses literais e uma story de galeria que renderiza todos eles
11. WHEN a uniao e `ElementColor` (importada de `shared/types`) THEN the system SHALL seguir o import relativo dentro do `Tree` e listar todos os membros de `ElementColor`, na ordem declarada
12. IF uma uniao nao resolve para literais (import nao relativo, tipo generico, referencia circular) THEN the system SHALL emitir um comentario `// TODO: <slot> - uniao <nome> nao resolvida` na story e SHALL NOT inventar valores
13. WHEN o theme tem o slot `interaction` com a chave `disabled` THEN the system SHALL gerar as stories `Disabled` e `Dark`, esta ultima envolvendo o conteudo em `dcf-palette-dark`
14. IF `src/lib/components/**/<nome>/theme.ts` nao existe THEN the system SHALL falhar com `SchematicsException` citando o caminho procurado e SHALL NOT criar a story
15. IF `src/stories/<nome>.stories.ts` ja existe THEN the system SHALL falhar com `SchematicsException` e SHALL NOT sobrescrever a story

### S3: Helper compartilhado de meta de story (P2)

O boilerplate de `applicationConfig` + `moduleMetadata`, e os `argTypes` que protegem o Controls, deixam de se repetir nas stories geradas.

**Acceptance Criteria**

16. WHEN uma story chama `getStoryMeta` com os componentes a importar THEN the system SHALL devolver `decorators` que contem `provideRouter([])` e `moduleMetadata` com exatamente esses imports
17. WHEN uma story chama `getStoryMeta` THEN the system SHALL devolver `argTypes` com `control: false` e `table: { disable: true }` para `formGroup`, `formControl` e `parentForm`
18. The system SHALL NOT redeclarar no helper o que `.storybook/preview.ts` ja fornece (`provideDecafEnvironment`, i18n, registro de componentes dinamicos, tema)

### S4: Build e publicacao dos schematics (P1)

Os schematics compilam e ficam no pacote, e `ng g` funciona a partir do `dist`.

**Acceptance Criteria**

19. WHEN `npm run build:schematics` roda depois de `ng build lib` THEN the system SHALL emitir `dist/lib/schematics/collection.json`, os `.js` compilados e `files/**` e SHALL terminar com exit 0
20. WHEN `dist/lib/package.json` e lido THEN the system SHALL conter `"schematics": "./schematics/collection.json"`
21. WHEN `npm run build:schematics` roda THEN the system SHALL NOT alterar nenhum arquivo dentro de `dist/lib` fora de `dist/lib/schematics/`
22. WHEN `ng g ./dist/lib/schematics/collection.json:component <nome>` roda em um workspace de teste THEN the system SHALL produzir a mesma arvore de arquivos do criterio 1

## Out of scope

| Excluded                                             | Why                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Schematic `page`                                     | O template do upstream importa `@ionic/angular/standalone` (nao existe no Ionic 9) e `src/app/components/header`; e app-only. A copia fica em `schematics/src/page` sem alteracao e nao entra em `collection.json`; o usuario decide como ficam as paginas e ajusta o template a mao depois. Se algo do schematic do Ionic for necessario, e trazido para ca |
| Schematic `service` / `directive`                    | `ng g service                                                                                                                                                                                                                                                                                                                                                | directive`do Angular ja cobre, com os paths de`angular.json` |
| CLI `decaf angular generate` (`cli-module.ts`)       | Decisao do usuario pendente (mesmo pacote ou descartar); e um wrapper fino sobre `ng generate`                                                                                                                                                                                                                                                               |
| Modulo `graph` (entry point secundario ou pacote)    | Decisao do usuario pendente; nao afeta este trabalho                                                                                                                                                                                                                                                                                                         |
| Instalacao das devDependencies do Devkit             | Ja feita pelo usuario fora deste plano (`@angular-devkit/core`, `@angular-devkit/schematics`, `@schematics/angular` em `^21.2.24`)                                                                                                                                                                                                                           |
| Nx                                                   | Analise em `workdocs/ai/analisys/nx-vs-angular-cli.md`; recomendacao e ficar no Angular CLI, decisao do usuario pendente                                                                                                                                                                                                                                     |
| Migrar as stories existentes para o helper           | Refatoracao de 38 arquivos sem ganho para o contrato; o helper e opt-in                                                                                                                                                                                                                                                                                      |
| Ler `input()`/`output()` do `.component.ts` na story | O usuario escolheu o nivel medio (le so o `theme.ts`); a cobertura de inputs fora do theme continua manual (skill `decaf-angular-storybook`)                                                                                                                                                                                                                 |
| Alterar `angular.json` (prefixo)                     | O usuario troca para `ngx-decaf` por conta propria                                                                                                                                                                                                                                                                                                           |

## Assumptions

| Assumption                                                                                   | Chosen default                                                                                                                  | Rationale                                                                                                              | Confirmed? |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------- |
| Nome da pasta dos schematics                                                                 | `schematics/` (nome do upstream)                                                                                                | Renomear para `tools/` depois e trivial e nada aponta para o nome da pasta alem de `package.json` e do script de build | n          |
| Nome da colecao no comando `ng g`                                                            | O `name` do `package.json` na hora da publicacao; nos testes usa-se o caminho da colecao                                        | `@decaf-ts/for-angular` e nome temporario (vira o decaf for-angular)                                                   | n          |
| Um slot do theme corresponde a um input de mesmo nome (`size` -> `size`, `color` -> `color`) | Sim; slots cuja chave nao e uniao de literais (ex.: `weight` com `bold`/`regular`, mapeado a `strong`) ficam como TODO na story | O `theme.ts` nao declara o nome do input; ler o `.component.ts` ficou fora do nivel escolhido                          | n          |
| `typescript` para o parser                                                                   | O ja instalado (5.9.3), importado pelo schematic                                                                                | Sem dependencia nova; o consumidor que roda `ng g` ja tem `typescript`                                                 | n          |
| Onde a story gerada procura o `theme.ts`                                                     | Busca por `src/lib/components/**/<nome>/theme.ts` no `Tree`                                                                     | E o layout atual (`primitives/button/theme.ts`) e agora o skill tambem descreve `theme.ts`                             | n          |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface                            | Decision                                     | Landing                                                                                                  |
| ---------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| command `ng g :component`          | flags, defaults, exit codes                  | AC 1, 4, 6, 7                                                                                            |
| command `ng g :component`          | o que imprime ao falhar no meio              | AC 6, 7 (falha antes de criar qualquer arquivo)                                                          |
| command `ng g :storybook`          | flags, defaults, exit codes                  | AC 9, 14, 15                                                                                             |
| command `ng g :storybook`          | uniao nao resolvida                          | AC 12                                                                                                    |
| generated component                | estados vazio, loading, erro, nao autorizado | n/a - o esqueleto gerado nao tem tela; o que o autor construir sobre ele e coberto pelas regras do skill |
| generated story                    | dark palette e estado disabled               | AC 13                                                                                                    |
| command `npm run build:schematics` | saida, exit code, verbosidade                | AC 19, 21                                                                                                |

## Sources

- `workdocs/ai/skills/decaf-angular-component/SKILL.md` e `workdocs/ai/skills/decaf-angular-storybook/SKILL.md` - regras vinculantes do que o gerador deve produzir
- `workdocs/ai/analisys/nx-vs-angular-cli.md` - decisao de ficar no Angular CLI e no Devkit
