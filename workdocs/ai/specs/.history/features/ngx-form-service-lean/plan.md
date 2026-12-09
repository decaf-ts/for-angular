# Simplificacao de NgxFormService com equivalencia de submissao

## Problem

O servico concentra criacao de controles, registro, validacao, clonagem e extracao de dados sobre o Reactive Forms do Angular. Ha ramificacoes e conversoes proprias cuja necessidade nao esta demonstrada. Isso aumenta o custo de manutencao e o risco de mudar o payload submetido ao simplificar o codigo. O pedido nao fornece uma medida de tamanho ou desempenho; o ganho sera demonstrado por um inventario de responsabilidades e pela remocao de codigo redundante comprovado, com equivalencia funcional observada.

Para quem usa o formulario, o resultado deve continuar igual: mesmos controles e validacoes relevantes, mesma possibilidade de submeter e mesmo objeto entregue ao evento de submissao para as entradas cobertas.

## Flow

O trabalho reutiliza `FormGroup`, `FormArray`, `FormControl` e `ValidatorFactory`, sem criar uma segunda representacao de estado do formulario.

1. Metadados do modelo -> `NgxRenderingEngine` (exists) -> propriedades de campo e chamadas a `NgxFormService.addControlFromProps`.
2. `NgxFormService` (exists) -> arvore Reactive Forms, metadados complementares apenas quando necessarios, validacao e conversao do payload.
3. `DcfFormDirective`, `DcfCrudFormComponent` ou `DcfCrudWizardComponent` (exists) -> `validateFields`, `getFormData` e `submitEvent` com `data`.
4. Consumidores do evento e repositorio existentes recebem o mesmo `data` para a mesma entrada e operacao.

## Impact

| Front | What changes |
| --- | --- |
| servico | Reduzir ramos, wrappers e estado comprovadamente redundantes; manter comportamento observable dos metodos usados. |
| engine e componentes | Chamadas existentes continuam compilando; alterar consumidor apenas se for indispensavel para retirar uma duplicacao demonstrada. |
| payload | Nenhuma migracao de dados; forma, omissao de campos, tipos e valores da submissao ficam iguais aos da baseline. |
| testes | Caracterizacao antes da edicao, fixture complexa local na biblioteca, cenario com `DemoModel` no app e regressao da emissao real. |

## Relations

None - no stored-data shape change.

## Surface

None - no route or external signature changes. The published `NgxFormService` methods used by consumers remain callable with their current signatures; submitted `data` is an existing contract covered by Criteria.

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| Contrato do payload submetido | `submitEvent.data` mantem chaves, aninhamento, omissoes, tipos e valores atuais para a mesma arvore de controles, metadados, modelo e operacao. | Substituir tudo por `form.value` ou `getRawValue()`: ambos mudam o tratamento atual de controles desabilitados, arrays e conversoes. |
| API publica ja consumida | Assinaturas publicas chamadas por `src/lib` ou `src/app` permanecem; metodo publico sem chamador no repositorio so pode ser removido apos verificar exportacao e consumidores externos conhecidos, e registrar a decisao antes da remocao. | Remover todo metodo sem referencia interna: esta biblioteca e publicada e o uso externo nao aparece no grafo local. |

## Criteria

### S1: caracterizar e simplificar sem perder a construcao (P1)

**Acceptance Criteria**

1. WHEN a implementacao comecar THEN o implementador SHALL registrar, antes de editar o servico, um inventario de metodos e ramos: chamadas internas e externas encontradas, responsabilidade, equivalente nativo do Angular quando houver, e decisao manter/simplificar/remover com evidencia.
2. WHEN o renderer monta um formulario com grupos aninhados, arrays, campos escalares e validadores THEN o sistema SHALL produzir a mesma arvore de controles, valores iniciais, estados habilitado/desabilitado e erros de validacao da baseline registrada antes da edicao.
3. WHEN um formulario invalido e submetido THEN o sistema SHALL bloquear o evento de sucesso e preservar a marcacao/estado dos controles observados na baseline.
4. WHEN um formulario valido e submetido THEN o sistema SHALL emitir uma unica vez o evento atual com `data` igual a baseline para a mesma entrada.
5. WHEN a simplificacao terminar THEN o servico SHALL conter somente comportamento necessario as funcionalidades cobertas; cada wrapper, ramo ou mapa auxiliar remanescente SHALL ter um consumidor ou uma diferenca funcional demonstrada no inventario.

**Independent test:** comparar caracterizacoes antes/depois e exercitar a submissao atraves dos consumidores reais, sem simular `getFormData` ou `validateFields`.

### S2: payload complexo e contrato de tipos (P1)

**Acceptance Criteria**

6. WHEN uma fixture local `@model()` complexa (campos numerico, texto, data, checkbox tipado como booleano e como string, grupo aninhado e colecao) e submetida THEN `data` SHALL ter exatamente as chaves, tipos, valores e estrutura capturados antes da mudanca, inclusive conversoes de numero/data, coercao de checkbox e tratamento da colecao.
7. WHEN um controle ou grupo estiver desabilitado, vazio ou invalido nas combinacoes hoje aceitas THEN `data` SHALL manter exatamente as inclusoes, omissoes e formato de array/grupo da baseline, e os controles SHALL terminar no mesmo estado observado apos a extracao.
8. WHEN o formulario real de `DemoModel` for submetido nas operacoes CREATE e UPDATE THEN o evento SHALL manter os valores e tipos atuais de `id`, `birthdate`, `agree`, `category`, `user`, `tags`, arquivos opcionais e campos ocultos/readonly aplicaveis a cada operacao.
9. WHEN um campo data, arquivo, string com espacos/HTML ou checkbox de modelo aninhado estiver presente THEN a conversao SHALL preservar o resultado exato da baseline, inclusive valores nulos e vazios onde aplicavel.

**Independent test:** fixture complexa minima em spec da biblioteca; spec do app usando `DemoModel` e submissao real com assercao profunda do payload. A fixture da biblioteca nao importa `src/app`.

### S3: manter os consumidores (P1)

**Acceptance Criteria**

10. WHEN um formulario comum, um wizard e um fieldset repetivel usam o servico THEN criacao, validacao, adicao de grupo, reset e submissao SHALL manter os resultados observados na baseline para seus caminhos exercitados.
11. WHEN a regressao completa for executada THEN verificacao de tipos, lint, testes do app e geracao de docs SHALL terminar com os resultados exigidos pela skill local; falhas preexistentes deverao ser identificadas com o mesmo comando antes/depois.

**Independent test:** specs de `NgxFormService`, `DcfFormDirective`, `DcfCrudFormComponent`, `DcfCrudWizardComponent`, `DcfFieldsetComponent` e `DemoModel`, seguidas da cadeia completa do projeto.

## Regression plan

| Area | Cenario que precisa de baseline antes da mudanca | Prova apos a mudanca |
| --- | --- | --- |
| construcao | simples, aninhado, array, pagina, validators, `updateOn`, valor inicial, registro/limpeza | igualdade de arvore, estados e erros; specs da biblioteca |
| validacao | requerido falso/verdadeiro, invalido, array opcional e obrigatorio, unicidade de PK | resultado booleano, erros, touched/dirty, habilitacao; specs da biblioteca |
| serializacao | numero, data, checkbox `String`/`Boolean`, texto com HTML/espacos, arquivo, grupo/array vazio e desabilitado | `toEqual` profundo contra valores literais capturados antes da mudanca; fixture complexa |
| consumidores | form, wizard, fieldset e evento de submit real | payload emitido e contagem de eventos; specs dos consumidores |
| app | `DemoModel` em CREATE e UPDATE, incluindo relacoes, tags e `agree` | payload literal e tipos por campo; spec do app |
| integracao | render -> controles -> submit -> handler/repository | fluxo real sem mocks do servico; teste de integracao existente ou menor teste novo necessario |

Os valores esperados devem vir de uma execucao da implementacao atual e do contrato documentado, nao de asserts derivados da implementacao nova. Se a baseline revelar um defeito, preserva-lo neste escopo e registrar separadamente; mudar o payload exige revisao deste plano.

## Out of scope

| Excluded | Why |
| --- | --- |
| Novo comportamento de formulario ou mudanca de payload | O pedido exige equivalencia do resultado submetido. |
| Mudar modelos de dominio, seeds ou persistencia | Nao e necessario para simplificar o servico. |
| Remover API publicada com uso externo desconhecido | Exige decisao explicita de compatibilidade. |
| Refatoracao visual de componentes | Nenhuma mudanca de interface foi pedida. |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Significado de "igual ao atual" | Equivalencia profunda do `submitEvent.data` para as mesmas entradas, incluindo tipos e efeitos observaveis sobre controles. | Evita que um objeto parecido esconda diferencas de persistencia. | n |
| Escopo de remocao | Remover somente codigo demonstrado redundante; manter API publica consumida e pedir revisao antes de remocao publica potencialmente incompativel. | Biblioteca publicada pode ter consumidores fora do repositorio. | n |

**Open questions:** none - os defaults acima sao revisaveis no plano.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| `submitEvent.data` | formato, valores e tipos | AC 4, 6, 7, 8, 9 |
| formulario invalido | erro e bloqueio da submissao | AC 3 |
| documento de implementacao | inventario e resultado da regressao para revisao | AC 1, 5, 11 |
| tela, API HTTP, autorizacao e limites | n/a - nenhuma superficie dessas muda neste refactor | n/a - fora do escopo |

## Sources

- Pedido do usuario nesta conversa: simplificar `NgxFormService`, preservar dados submetidos, criar e testar modelo complexo, planejar regressao e entregar prompt do harness.
- `workdocs/ai/project/instructions.md` Decisions e Gotchas: fixture da biblioteca independente do app; timestamp/readonly e contrato atual de `getFormData`.
- `workdocs/ai/project/decisions.md` D-001 e D-011: coercao de checkbox por tipo do modelo e metadados de grupos intermediarios.
