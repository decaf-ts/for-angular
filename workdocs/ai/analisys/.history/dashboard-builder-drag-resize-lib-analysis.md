# Análise: GridStack.js vs interact.js para drag/resize do dashboard-builder

Data: 26-09-2026
Autor: sessão AI (Claude)
Componente avaliado: [dashboard-builder.component.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/structure/dashboard-builder/dashboard-builder.component.ts)

## Estado atual

Drag e resize são implementados à mão com `pointermove`/`pointerup` no `document`,
recalculando posição via `pointerToGrid` e agendando preview por `requestAnimationFrame`
(`schedulePreview`). Placement/colisão vêm de `canPlace`/`snapDrag`/`snapResize` em
[dashboard-builder.utils.ts](file:///home/demerson/development/saaskit/angular/src/lib/components/structure/dashboard-builder/dashboard-builder.utils.ts).
Sem inércia, sem multi-touch, sem restrição de eixo, sem animação de transição —
motivo provável da UX ruim reportada.

## GridStack.js

- Framework-agnostic, zero dependências, wrapper Angular dedicado.
- Já entrega grid completo: colunas responsivas, drag, resize, grids aninhados,
  drag entre grids, suporte mobile.
- Dono do próprio DOM (`.grid-stack`, `.grid-stack-item`) e do próprio modelo de
  layout/CSS.
- Custo: adotar = substituir `canPlace`/`snapDrag`/`snapResize`/estrutura de template
  pelo modelo do GridStack. Reescrita grande, perde a integração fina já feita com
  `DashPlacement`/`buildDashboardModel`/renderer Decaf.

## interact.js

- Toolkit de baixo nível: draggable, resizable, gestures, snapping, inércia,
  auto-scroll, touch unificado. Não tem grid layout embutido — snapping é só um
  modifier de posição, não um sistema de layout.
- Sem wrapper Angular; integra direto no DOM (`interact(el).draggable(...)`).
- "Não move nada por conta própria" — quem decide onde o elemento vai continua
  sendo o código do componente (igual hoje).

## Comparação para este cenário

| Critério | GridStack.js | interact.js |
|---|---|---|
| Mantém `DashPlacement`/`canPlace`/model Decaf | Não — precisa reescrever o dono do layout | Sim — só troca o motor de pointer |
| Esforço de integração | Alto (reescrita) | Baixo (troca de camada de interação) |
| Ganhos de UX (inércia, touch, snap suave, restrict) | Sim, "de fábrica" | Sim, via modifiers (`interact.modifiers.snap`, `restrictRect`, etc.) |
| Wrapper Angular oficial | Sim | Não |
| Grid multi-instância / nested grid | Sim | Não se aplica (não é grid) |

## Recomendação

**interact.js.** O componente já tem lógica própria de grid/colisão/serialização
madura (`dashboard-builder.utils.ts`) e integrada ao model Decaf — trocar isso pelo
modelo de dados do GridStack é reescrita grande para resolver um problema que é só
de camada de interação (falta de inércia/touch/snap suave no pointer handling manual).
interact.js substitui apenas `handleDragStart`/`handlePointerMove`/`schedulePreview`
por `interact(tileEl).draggable({ inertia: true, modifiers: [...] })` e
`.resizable({ edges: {...} })`, mantendo `snapDrag`/`snapResize`/`canPlace` como estão
(interact chama esses callbacks a cada `move`, só troca quem dispara os eventos e como
o gesto é lido).

GridStack.js só valeria a pena se o objetivo fosse abandonar o grid model custom e
ganhar grids aninhados / drag entre múltiplos grids — não é o caso descrito.

**Próximo passo (não feito nesta sessão):** trocar os handlers de pointer em
`dashboard-builder.component.ts` por `interact.js`, mantendo `dashboard-builder.utils.ts`
intacto. Adiciona uma dependência nova; sem instalação/prova de conceito ainda.
