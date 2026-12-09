# NgxFormService lean checks

Profile: light
Plan: `.specs/features/ngx-form-service-lean/plan.md`

17 checks in 3 slices · 2 one-way doors · 0 open, of which 0 block. Aprovado pelo usuario nesta conversa antes da derivacao destes checks.

## Checks

### S1 - caracterizar e simplificar sem perder a construcao · 5 arquivos · ~65 KB · ~17k tokens

**C1** - O inventario anterior a edicao lista os 25 metodos `static` atuais e os dois mapas estaticos, seus consumidores, a decisao sobre cada um e as evidencias; toda remocao posterior aponta para uma linha dele (plan AC 1, 5).
Proof: `python3 -c "import pathlib,re; s=pathlib.Path('src/lib/services/NgxFormService/NgxFormService.ts').read_text(); i=pathlib.Path('.specs/features/ngx-form-service-lean/inventory.md').read_text(); rows=re.findall(r'^- ([A-Za-z][A-Za-z0-9_]*):', i, re.M); current=re.findall(r'^  (?:private )?static ([A-Za-z][A-Za-z0-9_]*)\\(', s, re.M); assert len(rows)==27 and len(set(rows))==27 and set(current+['controls','formRegistry'])<=set(rows)"` (as 27 linhas sao registradas antes da edicao; o Verifier confere as evidencias, nao so a presenca dos nomes).

**C2** - Um formulario de fixture com scalar, grupo aninhado, array e pagina preserva tipos de controle, valor inicial, `disabled`, `updateOn` e erros literais da caracterizacao anterior (plan AC 2).
Proof: `npx ng test app --no-watch --include='**/NgxFormService.spec.ts' --filter='characterizes complex form construction'`

**C3** - Submeter controle `required` vazio retorna `false`, nao emite evento de sucesso e marca o controle `touched`/`dirty` como na baseline (plan AC 3).
Proof: `npx ng test app --no-watch --include='**/form.directive.spec.ts' --filter='blocks invalid form submission without success event'`

**C4** - Submeter um formulario valido uma vez emite exatamente um evento cujo `data` e o objeto literal congelado antes da edicao (plan AC 4).
Proof: `npx ng test app --no-watch --include='**/form.directive.spec.ts' --filter='emits characterized payload exactly once'`

### S2 - payload complexo e contrato de tipos · 2 arquivos · ~56 KB · ~15k tokens

**C5** - A fixture `@model()` local produz no submit o payload literal de numero, texto, data, checkbox booleano e string, grupo e colecao; cada campo e seu tipo sao assertados profundamente (plan AC 6; Landing payload).
Proof: `npx ng test app --no-watch --include='**/NgxFormService.spec.ts' --filter='submits complex local model with exact payload'`

**C6** - Os casos `FormGroup` e `FormArray` vazios, desabilitados e com item invalido mantem as mesmas chaves omitidas/incluidas, formato de array e estado final dos controles que a baseline (plan AC 7).
Proof: `npx ng test app --no-watch --include='**/NgxFormService.spec.ts' --filter='preserves empty disabled and invalid collection cases'`

**C7** - O submit CREATE de `DemoModel` emite payload literal com `id`, `birthdate`, `agree`, `category`, `user`, `tags`, `avatar` e `document`, com seus tipos atuais e campos ocultos/readonly aplicaveis (plan AC 8).
Proof: `npx ng test app --no-watch --include='**/DemoModel.spec.ts' --filter='submits DemoModel CREATE with exact payload'`

**C8** - O submit UPDATE de `DemoModel` emite payload literal com os mesmos campos aplicaveis, preserva PK readonly quando presente e omite `agree` conforme `@hideOn` (plan AC 8).
Proof: `npx ng test app --no-watch --include='**/DemoModel.spec.ts' --filter='submits DemoModel UPDATE with exact payload'`

**C9** - Data, arquivo, texto com espacos/HTML, `null`/vazio e checkbox em modelo aninhado seguem conversoes literais da baseline, inclusive o tipo do checkbox declarado pelo modelo (plan AC 9; Landing payload).
Proof: `npx ng test app --no-watch --include='**/NgxFormService.spec.ts' --filter='preserves scalar and nested coercion edge cases'`

### S3 - manter consumidores · 5 arquivos · ~61 KB · ~16k tokens

**C10** - CRUD form preserva o bloqueio de submit invalido, a emissao valida e o payload recebido pelo handler (plan AC 10).
Proof: `npx ng test app --no-watch --include='**/crud-form.component.spec.ts' --filter='preserves form submission contract'`

**C11** - Wizard preserva validacao por pagina e payload final da raiz, sem mock dos metodos sob teste (plan AC 10).
Proof: `npx ng test app --no-watch --include='**/crud-wizard.component.spec.ts' --filter='preserves wizard submission contract'`

**C12** - Fieldset repetivel preserva adicao de grupo, unicidade de PK, reset e os dados extraidos da colecao (plan AC 10).
Proof: `npx ng test app --no-watch --include='**/fieldset.component.spec.ts' --filter='preserves repeatable fieldset contract'`

**C13** - A checagem de tipos dos specs termina com exit 0 (plan AC 11).
Proof: `npx tsc -p tsconfig.spec.json --noEmit`

**C14** - A checagem de tipos da biblioteca termina com exit 0 (plan AC 11).
Proof: `npx tsc -p tsconfig.lib.json --noEmit`

**C15** - O lint da biblioteca termina com exit 0 e zero warnings (plan AC 11).
Proof: `npx ng lint lib`

**C16** - A suite integral do app termina com exit 0 e executa os testes de C2-C12 (plan AC 11).
Proof: `npx ng test app --no-watch`

**C17** - A geracao de docs termina com exit 0 (plan AC 11).
Proof: `npm run docs`

Os nomes entre `--filter` especificam os testes que o harness devera criar ou atualizar. Em toda prova, confirmar que o resumo executou ao menos um teste; filtro que seleciona zero nao prova o check. Capturar a baseline antes de editar o servico e inserir valores literais nos asserts; nao usar uma funcao da implementacao nova como oraculo. Os casos C5-C9 exigem valores literais completos na spec; esta lista de campos nao substitui os asserts.

## Coverage

| Set (size) | Member -> proof | Unproven |
| --- | --- | --- |
| Landing (2) | equivalencia do `submitEvent.data` C4/C5/C7/C8 · API consumida C1/C13 | - |
| tipos de controle (4) | `FormControl` C2 · `FormGroup` C2 · `FormArray` C2 · pagina C2 | - |
| tipos de payload (9) | numero C5 · texto C5/C9 · data C5/C9 · checkbox Boolean C5 · checkbox String C5 · grupo C5 · colecao C5/C6 · arquivo C7/C9 · valor nulo/vazio C9 | - |
| estrutura e estado (6) | grupo vazio C6 · grupo desabilitado C6 · array vazio C6 · array desabilitado C6 · item invalido C6 · estado apos extracao C6 | - |
| operacoes `DemoModel` (2) | CREATE C7 · UPDATE C8 | - |
| consumidores (4) | diretiva C3/C4 · CRUD form C10 · wizard C11 · fieldset C12 | - |
| qualidade (5) | tipos specs C13 · tipos lib C14 · lint C15 · suite integral C16 · docs C17 | - |

Nao ha novas rotas em `Surface` nem entidades em `Relations`. O evento emitido e coberto no limite do consumidor por C4, C7 e C8; a tabela de conversao e coberta na propria camada por C5, C6 e C9.

## Swept

- validation: C2, C3, C6, C10-C12 - validadores, bloqueio e unicidade atuais.
- failure modes: C3, C6 - invalido, vazio e desabilitado.
- idempotency: C4 - uma chamada de submit emite um evento; retries externos nao pertencem ao servico.
- authorization: n/a - este servico nao e uma fronteira de autorizacao.
- concurrency: n/a - operacoes sincronas sobre uma instancia de formulario; nenhuma nova fila ou escrita concorrente.
- data lifecycle: C1, C16 - registro/limpeza mantidos; nenhuma migracao persistida.
- dependency failure: n/a - Angular Forms e `ValidatorFactory` sao dependencias locais sincronas; falhas ja observaveis entram na regressao integral C16.
- state transitions: C2, C3, C6, C10-C12 - disabled, touched, dirty, reset e adicao de grupo.
- observability: C1, C13-C17 - inventario e comandos com saida registrada; nenhuma nova telemetria de produto.

## Handoff

Estimativa pelos arquivos afetados: S1 ~65 KB / 4 = ~17k tokens; S2 ~56 KB / 4 = ~15k; S3 ~61 KB / 4 = ~16k. Total ~48k tokens, abaixo do budget padrao de 150k. Um implementador, seguido de Verifier independente apos a ultima alteracao. O usuario autorizou aqui apenas plano e checks; a implementacao aguarda nova instrucao.
