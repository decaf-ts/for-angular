# CLI Module

## Problem

Hoje as schematics (`component`, `page`, `storybook`) so rodam via `ng g @decaf-ts/for-angular:<tipo>`, e quem ja usa o binario `decaf` (`@decaf-ts/cli`) nao encontra nenhum comando deste pacote: o `decaf` so lista o que descobre em arquivos chamados `cli-module`, e este pacote nao tem um. O `cli-module.ts` do upstream `for-angular` existe, mas e um wrapper fino e mal feito sobre `ng generate` (somente leitura, nao e modelo). O custo e dois vocabularios de linha de comando para o mesmo gerador e nenhum ponto de entrada unico para o ecossistema decaf. Nenhuma evidencia numerica na origem.

Quando isto for entregue, `decaf angular generate component some/feature --project lib` roda a schematic com as mesmas regras de caminho, projeto e sobrescrita do `ng g`, e o mesmo modulo passa a ser descoberto pelo `decaf` depois do rename do pacote para `@decaf-ts/for-angular`.

## Flow

Reusa as schematics por inteiro: o modulo so repassa argumentos ao `ng generate`; regra de caminho, projeto, prompt de projeto (inquirer `select` quando ha TTY) e sobrescrita continuam em `tools/src/util/target.ts` (exists) e nao sao repetidas aqui.

1. `decaf angular generate <type> <name> [--project <p>] [--path <d>]` -> `@decaf-ts/cli` `CliWrapper` (exists, fora deste repo) descobre `cli-module.cjs` e chama o export default (door 3)
2. `tools/src/cli/cli-module.ts` (new, door 1) devolve o `Command` `angular` com o subcomando `generate`; valida `<type>` contra `component | page | storybook`
3. o mesmo modulo resolve o `ng` do workspace do usuario (`@angular/cli/bin/ng.js` a partir do `cwd`) e monta `ng generate <colecao>:<type> <name> [--project] [--path]`, com `<colecao>` lido do `name` do `package.json` do proprio pacote
4. `child_process.spawn` (exists, node) executa `process.execPath ng.js ...` com `stdio: inherit`; a saida, o prompt e o exit code sao do `ng`
5. `tools/tsconfig.json` (exists) emite `dist/lib/schematics/src/cli/cli-module.js`; `bin/build-schematics-assets.mjs` (exists) passa a renomear esse arquivo para `cli-module.cjs` (door 3)
6. `package.json` raiz (exists) declara `exports["./cli"]`; `ng-packagr` (exists) o preserva no `dist/lib/package.json`, como ja faz com `./assets/*` (door 2)

## Impact

| Front              | What changes                                                                                                                                                                                                                                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| domain             | new term: `cli-module` - nome de arquivo que o `@decaf-ts/cli` procura (`CLI_FILE_NAME`, extensao `.cjs` ou `.mjs`), vive em `tools/src/cli/`                                                                                                                                                                                                     |
| domain             | new term: `angular` - nome do comando raiz no `decaf`; quem consome e o usuario final e qualquer script dele                                                                                                                                                                                                                                      |
| published contract | `dist/lib/package.json` ganha `exports["./cli"]` e o pacote publicado passa a conter `schematics/src/cli/cli-module.cjs`                                                                                                                                                                                                                          |
| build              | `npm run build:schematics` passa a produzir `cli-module.cjs`: `tsc` emite `.js` e o `tools/package.json` (`type: commonjs`) e copiado para `dist/lib/schematics/`, entao o `.js` roda como CJS mas o `decaf` so aceita `.cjs`/`.mjs`                                                                                                              |
| dependency         | o modulo importa `Command` de `@decaf-ts/cli` (a mesma classe que o `CliWrapper` valida, sem copia propria do `commander`); `@decaf-ts/cli` e `@inquirer/prompts` (este ja importado por `tools/src/util/target.ts`) passam a constar em `peerDependencies` opcionais no `package.json` raiz, sem instalar nada: ambos ja estao em `node_modules` |
| lockfile           | `package-lock.json` (raiz do lock) fica desatualizado em relacao ao `package.json`; regenerar com `npm install --package-lock-only`, que nao instala pacotes                                                                                                                                                                                      |
| coupling           | o nome da colecao (`@decaf-ts/for-angular`) deixa de ser literal: e lido do `package.json` do pacote, para sobreviver ao rename                                                                                                                                                                                                                   |
| stored data        | nada a migrar; o pacote nao guarda dados                                                                                                                                                                                                                                                                                                          |

## Relations

`None - no stored-data shape change`

## Surface

Comandos que esta entrega adiciona.

| Route                                  | In                                                                                   | Out                                            | Status                                                                                                                                                                       |
| -------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `decaf angular generate <type> <name>` | `<type>` (`component`, `page`, `storybook`), `<name>`, `--project <p>`, `--path <d>` | saida do `ng generate` repassada sem alteracao | `200` `ng` terminou com exit 0, `400` `<type>` desconhecido, `424` `ng` do workspace nao resolvido, `500` `ng` terminou com exit diferente de 0 (o mesmo codigo e propagado) |

Os codigos sao rotulos HTTP-analogos para o gate; no terminal o exit code de `200` e `0`, o de `400` e `1` (erro do `commander`), o de `424` e `1` e o de `500` e o proprio codigo do `ng`.

## Landing

| One-way door                            | Literal shape                                                                                                                                               | Alternative rejected                                                                                                                                                                                       |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Nome do comando raiz e do subcomando | `decaf angular generate <type> <name>`; `export default function angular(): Command` com `new Command("angular")` em `tools/src/cli/cli-module.ts`          | `decaf ng g` ou `decaf generate`: `ng` colide com o binario `ng`, e `generate` solto nao diz de qual pacote vem quando outros modulos (`graph`, `init`) chegarem                                           |
| 2. Export publico do modulo             | `"exports": { "./cli": { "default": "./schematics/src/cli/cli-module.cjs" } }` no `package.json` raiz                                                       | nao exportar (so o descobrimento por varredura): o toolkit de referencia exporta `./cli`, e sem o export um `require("@decaf-ts/for-angular/cli")` do consumidor falha com `ERR_PACKAGE_PATH_NOT_EXPORTED` |
| 3. Nome do arquivo compilado            | `cli-module.cjs` (nao `.js`), profundidade 3 abaixo da raiz do pacote publicado (`schematics/src/cli/`), dentro do limite `crawlLevels = 4` do `CliWrapper` | `cli-module.js`: o regex `cli-module\.[cm]js$` do `CliWrapper` nao casa, o modulo nunca e descoberto e nenhum erro aparece                                                                                 |

| 4. Peers declarados no pacote publicado | `"peerDependencies": { "@decaf-ts/cli": "^0.13.2", "@inquirer/prompts": "^7.10.1" }` com `"peerDependenciesMeta": { "@decaf-ts/cli": { "optional": true }, "@inquirer/prompts": { "optional": true } }` no `package.json` raiz (o `tools/package.json` nao entra: o npm so le o `package.json` da raiz do pacote instalado) | `dependencies` (instalaria uma segunda copia do `@decaf-ts/cli` e do `commander` no consumidor); `commander` proprio (a classe `Command` viria de outra copia e o `instanceof` do `CliWrapper` pode recusa-la) |

- Nada mais nesta mudanca e dificil de reverter

## Criteria

### S1: `decaf angular generate` repassa ao `ng generate` (P1)

O comando e uma casca: monta a linha do `ng` e devolve o resultado dele.

**Acceptance Criteria**

1. WHEN `decaf angular generate component some/feature --project lib` roda em um workspace Angular THEN the system SHALL executar `ng generate @decaf-ts/for-angular:component some/feature --project lib` com `stdio` herdado
2. WHEN `--project` ou `--path` nao e informado THEN the system SHALL omitir a opcao correspondente da linha do `ng`, sem valor padrao proprio
3. WHEN o `ng` termina THEN the system SHALL terminar o processo com o mesmo exit code do `ng`
4. WHEN o `<type>` e `component`, `page` ou `storybook` THEN the system SHALL usar `<colecao>:<type>` onde `<colecao>` e o `name` do `package.json` do proprio pacote
5. IF `<type>` nao e `component`, `page` ou `storybook` THEN the system SHALL falhar com exit code `1` listando os tipos aceitos, sem executar o `ng`
6. IF o `@angular/cli` nao e resolvivel a partir do `cwd` THEN the system SHALL falhar com exit code `1` e uma mensagem que cita `@angular/cli`, sem executar nada
7. The system SHALL NOT reimplementar regra de caminho, escolha de projeto, prompt de projeto ou recusa de sobrescrita: a decisao e do `ng` e das schematics

### S2: modulo descoberto pelo `decaf` (P1)

**Acceptance Criteria**

8. WHEN `npm run build:schematics` termina THEN the system SHALL ter `dist/lib/schematics/src/cli/cli-module.cjs` cujo export default e uma funcao chamada `angular` (o `CliWrapper` registra o modulo pelo `name` da funcao) que devolve um `Command` de nome `angular` com o subcomando `generate`
9. WHEN `ng build lib` termina THEN the system SHALL ter `exports["./cli"]` em `dist/lib/package.json` apontando para o arquivo do criterio 8
10. WHERE o pacote esta instalado em `node_modules/<escopo>/<nome>/` ao lado do `@decaf-ts/cli`, WHEN o `decaf` inicia THEN the system SHALL listar `angular` entre os comandos (verificado contra a arvore publicada, ver Assumptions)

11. The system SHALL obter `Command` de `@decaf-ts/cli` no `cli-module.cjs` e nao importar `commander` diretamente
12. WHEN `ng build lib` termina THEN the system SHALL ter `@decaf-ts/cli` (`^0.13.2`) e `@inquirer/prompts` (`^7.10.1`) em `peerDependencies` de `dist/lib/package.json`, ambos marcados `optional: true` em `peerDependenciesMeta`

**Independent test:** `node -e "console.log(require('./dist/lib/schematics/src/cli/cli-module.cjs').default().name())"` imprime `angular`.

## Out of scope

| Excluded                                                       | Why                                                                                          |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Comando `init`                                                 | Decidido pelo usuario: so `generate` nesta entrega                                           |
| Modulo `graph`                                                 | Adiado pelo usuario                                                                          |
| Nx                                                             | Adiado pelo usuario                                                                          |
| Qualquer comando alem de `generate` (`build`, `serve`, `test`) | O `ng` ja os tem; o modulo nao vira segundo CLI do Angular                                   |
| Repetir regras de caminho ou projeto no wrapper                | Sao das schematics (`target.ts`); duplicar cria duas fontes de verdade                       |
| Rename do pacote para `@decaf-ts/for-angular`                  | Decisao do usuario, tratada a parte; este plano so garante que nada quebra nele (criterio 4) |

## Assumptions

| Assumption                                      | Chosen default                                                                                                                                                                                                                                                                                                           | Rationale                                                                                                                                                                                                                           | Confirmed? |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Descoberta fora do escopo `@decaf-ts`           | Funciona ja hoje, por varredura de irmaos: `getSiblingPackageRoots` lista todo pacote de `node_modules` que envolve o `@decaf-ts/cli` (inclusive `@decaf-ts/for-angular`) e faz `crawl` de 4 niveis; `getScopePackageRoots` so olha `@decaf-ts/*`, entao nao seria ele. O rename garante o segundo caminho, mais robusto | Leitura integral de `CliWrapper.cjs` (`boot`, `getScopePackageRoots`, `getSiblingPackageRoots`, `crawl`); depende do `@decaf-ts/cli` estar dentro de um `node_modules` (instalacao global nao varre irmaos) e da versao 0.13.2 lida | n          |
| Como achar o `ng`                               | `require.resolve("@angular/cli/bin/ng.js", { paths: [process.cwd()] })` e executar com `process.execPath`                                                                                                                                                                                                                | Nao depende de `PATH`: `node_modules/.bin` so esta no `PATH` dentro de `npm run`/`npx`, e `shell: true` abre injecao de argumento. Alternativa: `spawn("ng")`                                                                       | n          |
| Onde nasce o `cli-module.cjs`                   | `bin/build-schematics-assets.mjs` renomeia o `.js` emitido pelo `tsc`                                                                                                                                                                                                                                                    | Menor mudanca: `tools/package.json` ja forca `commonjs` e o `tsconfig` ja emite; alternativa e um segundo `tsc` com `.cts`                                                                                                          | n          |
| Nome da colecao                                 | lido do `name` do `package.json` do proprio pacote em tempo de execucao                                                                                                                                                                                                                                                  | Sobrevive ao rename sem editar codigo; alternativa e literal `@decaf-ts/for-angular` trocado a mao                                                                                                                                  | n          |
| Nome da colecao a partir de qual `package.json` | `dist/lib/package.json`, lido por caminho relativo (`../../../package.json` a partir de `schematics/src/cli/`)                                                                                                                                                                                                           | O `package.json` mais proximo de `cli-module.cjs` e o stub de `dist/lib/schematics/` (`name: "schematics"`), que daria a colecao errada                                                                                             | n          |
| `.action` do `Command` do `@decaf-ts/cli`       | o subcomando `generate` nasce de `root.command("generate <type> <name>")` (classe base do `commander`), nunca de `.action` direto na raiz                                                                                                                                                                                | Em 0.13.2 o `Command.action` do `@decaf-ts/cli` embrulha o callback e nao o chama (verificado); o `.command()` devolve o `Command` puro do `commander`, onde `.action` roda normal                                                  | n          |
| Sinal recebido pelo filho                       | processo terminado por sinal vira exit code `1`                                                                                                                                                                                                                                                                          | O `decaf` nao tem convencao propria; simples e nao mascara falha                                                                                                                                                                    | n          |
| `ng-packagr` preserva `exports` extra           | `exports["./cli"]` do `package.json` raiz chega ao `dist/lib/package.json`                                                                                                                                                                                                                                               | Mesma via de `./assets/*`, que esta nos dois arquivos hoje; confirmar com `ng build lib` (criterio 9)                                                                                                                               | n          |
| Faixa dos peers                                 | `@decaf-ts/cli ^0.13.2` (a versao lida no toolkit e neste repo) e `@inquirer/prompts ^7.10.1` (a versao exata que o `@angular/cli` 21 fixa)                                                                                                                                                                              | Usuario: "opcional na raiz, mesma coisa pro inquirer" (2026-09-25); `commander` fica de fora porque o `Command` vem do `@decaf-ts/cli`                                                                                              | y          |
| Saida do filho                                  | nada e capturado nem reformatado                                                                                                                                                                                                                                                                                         | `stdio: inherit` mantem cor, TTY e o prompt de projeto das schematics                                                                                                                                                               | y          |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface                          | Decision                             | Landing                                         |
| -------------------------------- | ------------------------------------ | ----------------------------------------------- |
| command `decaf angular generate` | output format and verbosity          | AC 1 (saida do `ng` repassada sem alteracao)    |
| command `decaf angular generate` | every flag and its default           | AC 2 (`--project`, `--path` sem padrao proprio) |
| command `decaf angular generate` | exit codes                           | AC 3, 5, 6                                      |
| command `decaf angular generate` | what it prints when it fails halfway | AC 3 (a falha e do `ng`, exit code repassado)   |

## Sources

- Decisoes do usuario nesta sessao (2026-09-25) - CLI em `tools/`, comando `angular`, subcomando `generate`, so `component`/`page`/`storybook`; `@decaf-ts/cli` e `@inquirer/prompts` como peers opcionais na raiz
- `node_modules/@decaf-ts/cli/lib/cjs/CliWrapper.cjs` do toolkit de referencia (`/home/demerson/development/pdm/pharmaledger/_ptp/workspace/toolkit`) - regras de descoberta, `CLI_FILE_NAME = "cli-module"` em `constants.cjs`
- `workdocs/ai/specs/.history/schematics-paths/plan.md` - regras de caminho e projeto que o wrapper nao repete
