# uiguard blockOperations forwarded to the page

## Problem

Hoje `@uiguard({ blockOperations: [...] })` (ou `@BlockOperations` no model) só alimenta o guard do app: a chave fica no topo da rota e `appAccessGuard` redireciona a URL bloqueada. A página não recebe nada, então `DcfPageDirective` entrega sempre `operations: CrudOperationRoles` (todas) para a lista e o CRUD. O usuário vê botão de criar, ações de editar/excluir nas linhas e botões do form para operações que o guard vai recusar, e só descobre ao clicar.

Evidência: `page.directive.ts` `list`/`crud` passam `operations: this.allowedOperations` (sempre o conjunto completo); `README.md` do uidecorators declara "blocking an operation is the guard's job".

Quando entregar: uma rota com `blockOperations: ['delete']` mostra a lista sem a ação de excluir, sem o app escrever nada.

## Flow

Reusa o que existe: a chave `blockOperations` já é resolvida e herdada por `transformRoute`; só falta repassá-la como dado da rota ao input da página, e o `operations` já consumido por lista/renderer/CRUD continua sendo o canal de "o que está habilitado".

1. `@uiguard`/`@BlockOperations` -> `transformRoute` (exists) - resolve `blockOperations` e herda para filhos (já faz hoje)
2. `transformRoute` (exists) - copia o valor final para `route.data.blockOperations` (door 1)
3. `withComponentInputBinding` (exists) - liga `data.blockOperations` ao input homônimo; filhos CRUD herdam `data` do pai sem componente
4. `DcfBaseDirective` (exists) - novo input `blockOperations` e helper `withoutBlocked(ops)`; `isAllowed` passa a filtrar o bloqueado; toda diretiva/componente herda (door 2)
5. `DcfPageDirective.list`/`crud` (exists) - `globals.operations` passa a usar `withoutBlocked(allowedOperations)`; `allowedOperations` segue como vocabulário de parse (`resolveState`, `resolvePageRoute`)
6. renderer -> `DcfListComponent`/`DcfCrudFormComponent` (exist) - já escondem botões por `operations`; sem mudança

## Impact

| Front | What changes |
| --- | --- |
| domain | `allowedOperations` mantém o significado "operações que a página sabe parsear da URL"; novo helper do base `withoutBlocked` = operações oferecidas na UI. Quem lê `allowedOperations` hoje: `resolveState` (page.directive.ts:283), `resolvePageRoute` (:368), `page.directive.spec.ts:248-269`, `model.page.ts`/`model.page.html` do app (campo próprio, fora do escopo) |
| domain | rota sem `blockOperations` gera `withoutBlocked(CrudOperationRoles)` idêntico a `CrudOperationRoles`: lista/CRUD recebem exatamente o array de hoje |
| stored data | nothing to migrate |
| route output | `route.data` passa a ter a chave `blockOperations` quando a rota (própria ou herdada) a define; specs que comparam `data` por igualdade estrita nessas rotas mudam |

## Relations

`None - no stored-data shape change`

## Surface

`None - nothing consumed outside` (a chave `blockOperations` em `route.data` é contrato interno entre `transformRoute` e a página; ver Landing door 1)

## Landing

| One-way door | Literal shape | Alternative rejected |
| --- | --- | --- |
| 1. nome da chave de dado de rota e do input da página | `route.data.blockOperations: CrudOperations[]` <-> `blockOperations = input<CrudOperations[]>([])` | `data.operations` (inverte a semântica de um nome que lista/renderer já usam como "permitidas"); ler `route.routeConfig` dentro da página (a página não lê ActivatedRoute, L-107) |
| 2. a lógica de permitidas NÃO é invertida: `operations` segue sendo lista de permitidas em lista/renderer/CRUD; só a página converte bloqueadas -> permitidas | `DcfBaseDirective.withoutBlocked(ops) => ops.filter(op => !this.blockOperations().includes(op))` (lógica no base, owner 2026-10-20) | trocar `operations` por `blockOperations` em todo o pipeline: toca todo consumidor de `operations`, e `allowedOperations` também é vocabulário de parse da URL (se encolher, `resolvePageRoute` não removeria o segmento da operação e `resolveState` mandaria a operação bloqueada para a lista). Retroage |

- Nothing else in this change is hard to reverse

## Criteria

### S1: rota entrega as operações bloqueadas à página (P1)

A rota passa o valor final de `blockOperations` como dado para a página.

**Acceptance Criteria**

1. WHEN uma rota com model resolve `blockOperations` (declarado, `@BlockOperations` ou herdado) THEN o sistema SHALL emitir `route.data.blockOperations` com exatamente esse array
2. WHEN a rota declara `blockOperations: []` THEN o sistema SHALL emitir `route.data.blockOperations` igual a `[]`
3. WHEN nenhuma fonte define `blockOperations` THEN o sistema SHALL NOT criar a chave `blockOperations` em `route.data`
4. WHEN um filho CRUD gerado (`''`, `:operation`, `:operation/:modelId`) é ativado THEN a página SHALL receber o `blockOperations` do pai
5. The system SHALL manter `blockOperations` no topo da rota (o guard do app continua lendo `routeConfig`)

**Independent test:** `toAngularRoutes` de uma classe com `@uiguard({ blockOperations: ['delete'] })` e leitura de `route.data`.

### S2: a página habilita só as operações não bloqueadas (P1)

**Acceptance Criteria**

6. WHILE `blockOperations` contém `delete` o sistema SHALL passar a `globals.operations` da lista e do CRUD todas as operações exceto `delete`, na ordem de `CrudOperationRoles`
7. WHILE `blockOperations` é `[]`, ausente ou `undefined` (input sem dado) o sistema SHALL passar a `globals.operations` um array igual a `CrudOperationRoles`
8. WHEN `blockOperations` contém `create` THEN a lista SHALL NOT exibir o botão de criar
9. WHEN `blockOperations` contém `delete` THEN `isAllowed('delete')` de qualquer diretiva que estenda `DcfBaseDirective` SHALL retornar `false`, e com `blockOperations` vazio SHALL retornar o mesmo que hoje
10. The system SHALL manter `allowedOperations` igual a `CrudOperationRoles` independentemente de `blockOperations`
11. WHEN a URL traz uma operação bloqueada THEN `resolveState` e `resolvePageRoute` SHALL resolver a operação e a rota base como hoje (o bloqueio de URL continua sendo do guard)
12. IF `blockOperations` traz um valor fora de `CrudOperationRoles` THEN o sistema SHALL ignorá-lo sem erro

**Independent test:** instanciar `DcfPageComponent`, `setInput('blockOperations', ['delete'])` e ler `list()`/`crud()` `globals.operations`.

## Out of scope

| Excluded | Why |
| --- | --- |
| a biblioteca bloquear a navegação por URL | continua sendo do guard do app (`appAccessGuard`); README do uidecorators |
| `ModelPage` do app (`allowedOperations` próprio) | demo isolada do app, não usa `DcfPageDirective` |
| renomear/inverter `operations` em lista, renderer e CRUD | retroage; rejeitado em Landing door 2 |
| `isCrud`/geração dos filhos CRUD para operação bloqueada | "todas as rotas CRUD continuam geradas" (README) |

## Assumptions

| Assumption | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| a cópia para `data` vale para toda rota com `blockOperations`, não só as de página padrão | copiar sempre; input inexistente é ignorado pelo binding | `showMenu`/`handlers` já seguem o mesmo padrão; página custom sem o input não muda | n |
| nome do input é `blockOperations` (igual à chave da rota) | sim | binding por nome (L-100) | n |
| README do uidecorators e a skill `decaf-angular-route-access` são atualizados na mesma mudança | sim | frase "blocking is the guard's job" fica falsa para a UI | n |

**Open questions:** none - all resolved or logged above.

## Observable

| Surface | Decision | Landing |
| --- | --- | --- |
| screen lista | botão de criar e ações de linha de operação bloqueada | AC 6, 8 |
| screen CRUD | botões do form de operação bloqueada | AC 6 |
| screen lista/CRUD | sem bloqueio, nada muda | AC 7 |
| route data | erro/valor inválido | AC 11 |
| route data | versioning, rate limits | n/a - chave interna de rota, sem consumo externo |

## Sources

- `src/lib/engine/routes.ts` `transformRoute` (§6.1.6) e `src/lib/directives/page/page.directive.ts` - pontos de mudança
- `src/lib/engine/uidecorators/README.md` "### `blockOperations`" - contrato atual que muda de "só guard" para "guard + UI"
