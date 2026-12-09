# Dialog Component

## Problem

A biblioteca so oferece sobreposicao modal via `ion-modal` (`DcfModalComponent`). Quem constroi uma tela nova paga o preco do Ionic: shadow DOM que impede estilizar com Tailwind, tamanho fixo 600x500 e tela cheia abaixo de 768px, e um ciclo de vida acoplado ao controller do Ionic. A fonte nao traz metricas; nao ha evidencia numerica.

Quando isto for entregue, um consumidor novo tem um dialogo modal responsivo, estilizado com Tailwind, que oferece todo o contrato publico de `ion-modal` (ciclo de vida, guard, sheet com breakpoints, gestos de arrastar, card, trigger, animacoes) sem depender de `@ionic/*`. O `DcfModalComponent` existente nao muda.

## Flow

Reusa o padrao de componente standalone de `src/lib/components/toast/toast.component.ts` (sinais, outputs `<name>Event`, `@Dynamic()`) e o elemento nativo `<dialog>` do navegador para top layer, foco, inert e `::backdrop` em vez de reimplementar.

1. Consumidor -> `DcfDialogComponent` (door 1) - `isOpen`, `trigger` ou `present()`
2. `DcfDialogComponent` (door 1) - `present()` emite `willPresentEvent`, faz blur do teclado, trava o scroll do body e abre com `showModal()`; com `focusTrap=false` ou breakpoint inicial <= `backdropBreakpoint` abre com `show()` mais o backdrop proprio (door 6)
3. `DcfDialogComponent` (door 1) - animacao padrao ou `enterAnimation` (door 9) termina -> emite `didPresentEvent`
4. Sheet e card: `DcfDialogComponent` (door 1) - pointer events no handle/header movem o painel e emitem `dragStartEvent`/`dragMoveEvent`/`dragEndEvent` (door 7); `setCurrentBreakpoint` emite `breakpointDidChangeEvent`
5. Escape (`cancel` nativo), clique no backdrop, botao fechar, gesto ou `dismiss()` -> `canDismiss` (door 3) -> `willDismissEvent`
6. Saida (padrao ou `leaveAnimation`) -> `<dialog>.close()`, libera scroll lock, restaura foco e estilos do `presentingElement` -> `didDismissEvent`, `isOpen` = false
7. `src/lib/components/index.ts` (exists) exporta o arquivo por caminho (door 4)

Estrutura visual portada de `refs/flowbite-angular/comps/flowbite-angular/modal/src` (Modal, ModalOverlay, ModalHeader, ModalContent, ModalFooter) como classes Tailwind literais; o corpo aceita conteudo projetado ou `component` dinamico via `NgComponentOutlet` (door 8).

## Impact

| Front        | What changes                                                                                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| domain       | new term: `DcfDialogComponent` / `ngx-decaf-dialog` - dialogo nativo baseado em `<dialog>`, vive em `src/lib/components/dialog/`                                                     |
| domain       | new terms: `DcfDialogEventDetail`, `DcfDialogDragDetail`, `DcfDialogAnimation` - tipos declarados no arquivo do componente apos busca em `src/lib/shared/`, reexportados pelo barrel |
| domain       | existing terms `DcfModalComponent`, `DcfModalConfirmComponent`, fieldset, `NgxRenderingEngine`, helpers de modal: nenhuma mudanca; ninguem passa a ramificar sobre o termo novo      |
| shared files | unico arquivo compartilhado tocado: `src/lib/components/index.ts` (uma linha); `src/lib/shared/*` so muda se a busca provar que um tipo equivalente ja existe                        |
| stored data  | nothing to migrate                                                                                                                                                                   |

## Relations

`None - no stored-data shape change`

## Surface

Superficie publica do componente (contrato, nao endpoint HTTP). Os codigos numericos na coluna Status sao ids internos de estado, escolhidos so para o join de Coverage em checks.md; nao sao codigos HTTP. O mapa completo membro a membro esta em `ion-modal Member Map`.

| Route                                                       | In                                                                                                                                                                                                                              | Out                                                                                                                                                                                                                                             | Status                                                                                                                       |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `<ngx-decaf-dialog>` lifecycle inputs                       | `isOpen` (model), `size`, `animated`, `showBackdrop`, `closeOnBackdrop`, `closeOnEscape`, `canDismiss`, `focusTrap`, `keyboardClose`, `trigger`, `htmlAttributes`, `title`, `showHeader`, `showCloseButton`, `className`, `uid` | `isOpen` atualizado                                                                                                                                                                                                                             | `100` closed, `110` opening, `120` open, `130` closing                                                                       |
| `<ngx-decaf-dialog>` content inputs                         | `component`, `componentProps`, `keepContentsMounted`, `enterAnimation`, `leaveAnimation`                                                                                                                                        | conteudo montado ou destruido                                                                                                                                                                                                                   | `140` component mounted, `150` component destroyed after close, `160` custom animation, `170` default animation              |
| `<ngx-decaf-dialog>` sheet inputs                           | `breakpoints`, `initialBreakpoint`, `backdropBreakpoint`, `handle`, `handleBehavior`, `expandToScroll`                                                                                                                          | sheet renderizada                                                                                                                                                                                                                               | `240` sheet initial, `250` breakpoint changed, `260` backdrop inactive, `270` backdrop active, `280` invalid config fallback |
| `<ngx-decaf-dialog>` card input                             | `presentingElement`                                                                                                                                                                                                             | estilos do elemento apresentador                                                                                                                                                                                                                | `290` presenting styles applied, `295` presenting styles restored                                                            |
| `<ngx-decaf-dialog>` outputs                                | -                                                                                                                                                                                                                               | `willPresentEvent` void, `didPresentEvent` void, `willDismissEvent` `{data, role}`, `didDismissEvent` `{data, role}`, `breakpointDidChangeEvent` `{breakpoint}`, `dragStartEvent` void, `dragMoveEvent` drag detail, `dragEndEvent` drag detail | `200` emitted, `210` blocked by canDismiss, `220` silent after destroy, `230` drag emitted                                   |
| `present(): Promise<void>`                                  | -                                                                                                                                                                                                                               | resolve apos abrir                                                                                                                                                                                                                              | `300` opened, `310` already open                                                                                             |
| `dismiss(data?, role?): Promise<boolean>`                   | `data`, `role`                                                                                                                                                                                                                  | `true` fechou, `false` bloqueado                                                                                                                                                                                                                | `400` dismissed, `410` blocked, `420` already closed                                                                         |
| `onDidDismiss<T>()` / `onWillDismiss<T>()`                  | -                                                                                                                                                                                                                               | `Promise<{data?, role?}>`                                                                                                                                                                                                                       | `430` resolved, `440` pending until next dismissal                                                                           |
| `setCurrentBreakpoint(bp)` / `getCurrentBreakpoint()`       | `bp`                                                                                                                                                                                                                            | `Promise<void>` / `Promise` de numero ou `undefined`                                                                                                                                                                                            | `350` moved, `360` unknown breakpoint, `370` non-sheet undefined, `380` zero dismisses                                       |
| slots `[dcf-dialog-header]`, default, `[dcf-dialog-footer]` | conteudo projetado                                                                                                                                                                                                              | renderizado                                                                                                                                                                                                                                     | `500` rendered, `510` header hidden                                                                                          |
| story `src/stories/dialog.stories.ts`                       | args do componente                                                                                                                                                                                                              | render                                                                                                                                                                                                                                          | `520` variants rendered                                                                                                      |

## Landing

| One-way door            | Literal shape                                                                                                                                                                                                                                                                                                                                                    | Alternative rejected                                                                                                                       |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. base tecnica         | `<dialog>` nativo com `showModal()`/`close()`, zero dependencias novas                                                                                                                                                                                                                                                                                           | `ng-primitives` (3 dependencias novas) e overlay `div` manual (reimplementa foco, top layer e inert)                                       |
| 2. payload de eventos   | `export interface DcfDialogEventDetail<T = unknown> { data?: T; role?: string }`; outputs `willPresentEvent`, `didPresentEvent`, `willDismissEvent`, `didDismissEvent`, `breakpointDidChangeEvent`, `dragStartEvent`, `dragMoveEvent`, `dragEndEvent` (padrao `<name>Event`)                                                                                     | nomes `ionModalDidPresent` e afins (aliases DOM duplicados, L-009) e reutilizar `presentEvent` do toast (nao pareia com `didDismissEvent`) |
| 3. guard                | `canDismiss = input<boolean \| ((data?: unknown, role?: string) => boolean \| Promise<boolean>)>(true)`                                                                                                                                                                                                                                                          | apenas `boolean` ou apenas `Promise` (nao cobre funcao sincrona nem confirmacao assincrona)                                                |
| 4. selector e barrel    | `ngx-decaf-dialog`, `export * from './dialog/dialog.component'` em `components/index.ts` na ordem alfabetica, sem `index.ts` por componente                                                                                                                                                                                                                      | prefixo `ngx-decaf-` ou barrel por pasta (proibidos por instructions.md)                                                                   |
| 5. API de tamanho       | `size = input<'sm' \| 'md' \| 'lg' \| 'xl'>('md')` para `max-w-md`, `max-w-lg`, `max-w-4xl`, `max-w-7xl`                                                                                                                                                                                                                                                         | largura livre em px (foge da escala flowbite e do responsivo)                                                                              |
| 6. caminho nao modal    | `focusTrap=false` ou breakpoint inicial <= `backdropBreakpoint` abre com `<dialog>.show()` e um `<div class="dcf-dialog-backdrop">` proprio com opacidade dirigida por breakpoint                                                                                                                                                                                | `showModal()` sempre e tentar remover o inert (a plataforma nao permite desfazer o inert de um dialogo modal)                              |
| 7. sheet e gestos       | inputs `breakpoints: number[]`, `initialBreakpoint`, `backdropBreakpoint=0`, `handle`, `handleBehavior: 'none' \| 'cycle'`, `expandToScroll=true`; `export interface DcfDialogDragDetail { currentY: number; deltaY: number; velocityY: number; progress: number; snapBreakpoint?: number; isDismissing?: boolean }`; gestos por Pointer Events no handle/header | HammerJS ou os gestos do `@ionic/core` (dependencia nova e proibicao de `@ionic/*`)                                                        |
| 8. conteudo dinamico    | `component = input<Type<unknown>>()`, `componentProps = input<Record<string, unknown>>({})` renderizados com `NgComponentOutlet` e `ngComponentOutletInputs`                                                                                                                                                                                                     | `ViewContainerRef.createComponent` imperativo (inputs nao reativos e destruicao manual)                                                    |
| 9. override de animacao | `export type DcfDialogAnimation = (panel: HTMLElement, dialog: HTMLDialogElement) => Animation \| Promise<unknown> \| void` em `enterAnimation` e `leaveAnimation`                                                                                                                                                                                               | `AnimationBuilder` do `@ionic/core` (acopla a `@ionic/*`)                                                                                  |

- Nothing else in this change is hard to reverse

## ion-modal Member Map

Contrato completo de `ion-modal` (`@ionic/core` `modal.d.ts`, `modal-interface.d.ts`, `overlays-interface.d.ts`) mapeado para o nosso. `AC` aponta o criterio; `n/a` so onde ha razao de plataforma.

| ion-modal member                                                                             | Kind     | Our name / shape                                                                       | AC or n/a reason                                                                                                                                                  |
| -------------------------------------------------------------------------------------------- | -------- | -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `keyboardClose`                                                                              | prop     | `keyboardClose = input(true)`                                                          | AC 23                                                                                                                                                             |
| `enterAnimation`                                                                             | prop     | `enterAnimation = input<DcfDialogAnimation>()`                                         | AC 39                                                                                                                                                             |
| `leaveAnimation`                                                                             | prop     | `leaveAnimation = input<DcfDialogAnimation>()`                                         | AC 40                                                                                                                                                             |
| `breakpoints`                                                                                | prop     | `breakpoints = input<number[]>()`                                                      | AC 43, AC 44                                                                                                                                                      |
| `expandToScroll`                                                                             | prop     | `expandToScroll = input(true)`                                                         | AC 52                                                                                                                                                             |
| `initialBreakpoint`                                                                          | prop     | `initialBreakpoint = input<number>()`                                                  | AC 43, AC 44                                                                                                                                                      |
| `backdropBreakpoint`                                                                         | prop     | `backdropBreakpoint = input(0)`                                                        | AC 51                                                                                                                                                             |
| `handle`                                                                                     | prop     | `handle = input<boolean>()` (default `true` when sheet)                                | AC 45                                                                                                                                                             |
| `handleBehavior`                                                                             | prop     | `handleBehavior = input<'none' \| 'cycle'>('cycle')`                                   | AC 46, AC 47                                                                                                                                                      |
| `component`                                                                                  | prop     | `component = input<Type<unknown>>()`                                                   | AC 35                                                                                                                                                             |
| `componentProps`                                                                             | prop     | `componentProps = input<Record<string, unknown>>({})`                                  | AC 35                                                                                                                                                             |
| `cssClass`                                                                                   | prop     | `className` (IDecafComponent, string separated by spaces)                              | AC 33                                                                                                                                                             |
| `backdropDismiss`                                                                            | prop     | `closeOnBackdrop = input(true)`                                                        | AC 16, AC 17                                                                                                                                                      |
| `showBackdrop`                                                                               | prop     | `showBackdrop = input(true)`                                                           | AC 18, AC 24                                                                                                                                                      |
| `animated`                                                                                   | prop     | `animated = input(true)`                                                               | AC 3                                                                                                                                                              |
| `presentingElement`                                                                          | prop     | `presentingElement = input<HTMLElement>()`                                             | AC 61, AC 62                                                                                                                                                      |
| `htmlAttributes`                                                                             | prop     | `htmlAttributes = input<Record<string, string>>({})`                                   | AC 34                                                                                                                                                             |
| `isOpen`                                                                                     | prop     | `isOpen = model(false)`                                                                | AC 5, AC 8                                                                                                                                                        |
| `trigger`                                                                                    | prop     | `trigger = input<string>()`                                                            | AC 37                                                                                                                                                             |
| `keepContentsMounted`                                                                        | prop     | `keepContentsMounted = input(false)`                                                   | AC 36                                                                                                                                                             |
| `focusTrap`                                                                                  | prop     | `focusTrap = input(true)`                                                              | AC 24                                                                                                                                                             |
| `canDismiss`                                                                                 | prop     | `canDismiss = input<boolean \| ((data?, role?) => boolean \| Promise<boolean>)>(true)` | AC 11, AC 12, AC 13                                                                                                                                               |
| `willPresent`                                                                                | event    | `willPresentEvent = output<void>()`                                                    | AC 1                                                                                                                                                              |
| `didPresent`                                                                                 | event    | `didPresentEvent = output<void>()`                                                     | AC 2                                                                                                                                                              |
| `willDismiss`                                                                                | event    | `willDismissEvent = output<DcfDialogEventDetail>()`                                    | AC 4                                                                                                                                                              |
| `didDismiss`                                                                                 | event    | `didDismissEvent = output<DcfDialogEventDetail>()`                                     | AC 4                                                                                                                                                              |
| `ionBreakpointDidChange`                                                                     | event    | `breakpointDidChangeEvent = output<{ breakpoint: number }>()`                          | AC 48, AC 50                                                                                                                                                      |
| `ionDragStart`                                                                               | event    | `dragStartEvent = output<void>()`                                                      | AC 54                                                                                                                                                             |
| `ionDragMove`                                                                                | event    | `dragMoveEvent = output<DcfDialogDragDetail>()`                                        | AC 55                                                                                                                                                             |
| `ionDragEnd`                                                                                 | event    | `dragEndEvent = output<DcfDialogDragDetail>()`                                         | AC 56, AC 57, AC 59                                                                                                                                               |
| `present()`                                                                                  | method   | `present(): Promise<void>`                                                             | AC 1, AC 6                                                                                                                                                        |
| `dismiss(data?, role?)`                                                                      | method   | `dismiss(data?, role?): Promise<boolean>`                                              | AC 4, AC 7                                                                                                                                                        |
| `onDidDismiss<T>()`                                                                          | method   | `onDidDismiss<T>(): Promise<DcfDialogEventDetail<T>>`                                  | AC 9                                                                                                                                                              |
| `onWillDismiss<T>()`                                                                         | method   | `onWillDismiss<T>(): Promise<DcfDialogEventDetail<T>>`                                 | AC 10                                                                                                                                                             |
| `setCurrentBreakpoint(bp)`                                                                   | method   | `setCurrentBreakpoint(bp): Promise<void>`                                              | AC 48                                                                                                                                                             |
| `getCurrentBreakpoint()`                                                                     | method   | `getCurrentBreakpoint(): Promise<number \| undefined>`                                 | AC 49                                                                                                                                                             |
| `mode` (virtual prop)                                                                        | prop     | n/a                                                                                    | ios/md mudam a plataforma visual; a biblioteca tem um unico contrato visual Tailwind, entao um seletor de modo seria uma prop sem efeito                          |
| `didPresentShorthand`, `willPresentShorthand`, `willDismissShorthand`, `didDismissShorthand` | event    | n/a                                                                                    | sao aliases DOM (`ionModalDidPresent` etc.) do mesmo payload dos quatro outputs; duplicar geraria API redundante (LESSONS L-009), e o Angular ja expoe os outputs |
| `ionMount`                                                                                   | event    | n/a                                                                                    | sinal interno para o iOS rodar a transicao depois de montar o overlay; o `<dialog>` ja esta no DOM, nao existe passo de montagem                                  |
| `hasController`, `overlayIndex`, `delegate`                                                  | prop     | n/a                                                                                    | internos do `modalController`/framework delegate; nao ha controller e o Angular renderiza o conteudo                                                              |
| `::part(backdrop \| content \| handle)`                                                      | css part | n/a                                                                                    | partes existem por causa do shadow DOM; nosso DOM e leve e usa classes `dcf-dialog-backdrop`, `dcf-dialog-content`, `dcf-dialog-handle`                           |
| `.modal-content` slot padrao                                                                 | slot     | slot padrao do `ng-content`                                                            | AC 30, AC 31                                                                                                                                                      |

## Criteria

Agrupado por slice; a numeracao corre por todo o plano. Cada criterio tem exatamente um comportamento observavel.

### S1: Abrir e fechar (ciclo de vida) (P1)

O dialogo abre e fecha por `isOpen`, `present()` e `dismiss()`, sempre em sincronia, com as quatro promessas de evento.

**Acceptance Criteria**

1. WHEN `present()` is called on a closed dialog THEN the system SHALL emit `willPresentEvent` before `<dialog>.showModal()` runs and set `isOpen` to `true`
2. WHEN the enter animation ends THEN the system SHALL emit `didPresentEvent` exactly once
3. WHERE `animated` is `false` or `prefers-reduced-motion: reduce` matches the system SHALL emit `didPresentEvent` and `didDismissEvent` in the same task as the state change, without waiting for `animationend`
4. WHEN `dismiss(data, role)` is called on an open dialog and `canDismiss` allows it THEN the system SHALL emit `willDismissEvent` with `{ data, role }`, call `<dialog>.close()` after the exit animation, emit `didDismissEvent` with the same `{ data, role }`, and return `true`
5. WHEN the dialog is closed by Escape, backdrop click, close button, gesture or `dismiss()` THEN the system SHALL set `isOpen` to `false`
6. IF `present()` is called while the dialog is open THEN the system SHALL do nothing and emit no event
7. IF `dismiss()` is called while the dialog is closed THEN the system SHALL return `false` and emit no event
8. WHEN the parent sets `isOpen` to `true` THEN the system SHALL behave as `present()`; WHEN it sets `false` THEN the system SHALL behave as `dismiss()` and, IF `canDismiss` blocks it, SHALL set `isOpen` back to `true`
9. WHEN `onDidDismiss<T>()` is called THEN the system SHALL return a promise that resolves with the `{ data, role }` of the next `didDismissEvent`
10. WHEN `onWillDismiss<T>()` is called THEN the system SHALL return a promise that resolves with the `{ data, role }` of the next `willDismissEvent`

**Independent test:** abrir por `isOpen`, fechar por `dismiss('x','ok')`, conferir eventos, payload e `isOpen`.

### S2: Guard, Escape e backdrop (P1)

Toda via de fechamento passa por `canDismiss`, e cada via tem seu `role`.

**Acceptance Criteria**

11. IF `canDismiss` is `false`, or a function returning `false` or a promise of `false`, THEN the system SHALL keep the dialog open, emit no `willDismissEvent` nor `didDismissEvent`, and `dismiss()` SHALL resolve `false`
12. IF the `canDismiss` function throws or its promise rejects THEN the system SHALL treat the result as `false`, keep the dialog open and log the error once
13. WHEN a closing attempt is made THEN the system SHALL call a function `canDismiss` exactly once with the `(data, role)` of that attempt
14. WHEN the native `cancel` event fires THEN the system SHALL call `preventDefault()` on it and route the closing through `canDismiss` with role `'escape'`
15. WHERE `closeOnEscape` is `false` the system SHALL keep the dialog open on `cancel` and call `canDismiss` 0 times
16. WHEN the user clicks the backdrop (click target is the `<dialog>` element itself, outside the panel) and `closeOnBackdrop` is `true` THEN the system SHALL route the closing through `canDismiss` with role `'backdrop'`
17. WHERE `closeOnBackdrop` is `false` the system SHALL ignore backdrop clicks
18. WHERE `showBackdrop` is `false` the system SHALL render the backdrop fully transparent (opacity `0`), keep it click-active, and SHALL NOT set `overflow: hidden` on `document.body` for that dialog (as `ion-modal` `locksAppRoot`)
19. WHEN the close button is clicked THEN the system SHALL call `dismiss(undefined, 'cancel')`
20. WHILE two dialogs are open the system SHALL close only the top one on `cancel`
21. WHILE an asynchronous `canDismiss` is pending the system SHALL resolve any further closing attempt with `false` without calling `canDismiss` again

**Independent test:** dialogo com `canDismiss` retornando `Promise<false>`; Escape e clique no backdrop nao fecham.

### S3: Foco, scroll lock e acessibilidade (P1)

Foco, scroll do body, ARIA, focus trap, teclado virtual e safe-area seguem a semantica nativa do `<dialog>`.

**Acceptance Criteria**

22. WHEN the dialog opens THEN the system SHALL move focus to the first focusable element inside it (or to the panel with `tabindex="-1"` when there is none) and, WHEN it closes, SHALL restore focus to the element that was focused before `present()`
23. WHERE `keyboardClose` is `true` (default) and the active element is an `input`, `textarea` or `[contenteditable]` WHEN presenting THEN the system SHALL call `blur()` on it before `showModal()`; WHERE `false` the system SHALL leave it focused
24. WHERE `focusTrap` is `true` (default) the system SHALL open with `<dialog>.showModal()`; WHERE `false` the system SHALL open with `<dialog>.show()` (page not inert), render no native `::backdrop`, and render the own backdrop element only when `showBackdrop` is `true`
25. WHILE at least one dialog that locks the app root (`focusTrap` true, `showBackdrop` true and `backdropBreakpoint` 0) is open the system SHALL set `overflow: hidden` on `document.body`, and SHALL restore the original inline value only when the last open dialog closes
26. The system SHALL render the panel with `role="dialog"` and, WHERE `title` is non-empty, `aria-labelledby` equal to the title element id derived from `uid`
27. The system SHALL NOT set `aria-modal` manually and SHALL rely on `showModal()` for modal semantics
28. WHILE `prefers-reduced-motion: reduce` matches the system SHALL disable enter and exit transitions (duration `0`)
29. The system SHALL pad the panel by `env(safe-area-inset-top)`, `env(safe-area-inset-right)`, `env(safe-area-inset-bottom)` and `env(safe-area-inset-left)`

**Independent test:** botao abre dialogo, foco entra, Escape fecha, foco volta ao botao, `body` volta ao estilo original.

### S4: Layout, slots e API de conteudo (P2)

Tamanho, slots, classes, atributos, componente dinamico, montagem e `trigger`.

**Acceptance Criteria**

30. The system SHALL map `size` `sm|md|lg|xl` to `max-w-md|max-w-lg|max-w-4xl|max-w-7xl` with `w-full`, default `md`, and a max height of `90dvh` with vertical scroll on the content area
31. WHERE `showHeader` is `false` the system SHALL hide the header while keeping the header slot in the DOM (`ng-content` outside `@if`)
32. WHERE `showCloseButton` is `true` the system SHALL render exactly 1 close button with an accessible name
33. The system SHALL apply `className` (space-separated classes) to the panel in addition to the size classes
34. WHERE `htmlAttributes` is set the system SHALL set each key as an attribute on the `<dialog>`, SHALL NOT override the reserved keys `role`, `open`, `aria-labelledby` and `id`, and SHALL remove an attribute when its key leaves the object
35. WHERE `component` is set the system SHALL render it in the content area with `componentProps` as its inputs and SHALL update those inputs when `componentProps` changes
36. WHERE `keepContentsMounted` is `false` (default) the system SHALL destroy the `component` instance after `didDismissEvent`; WHERE `true` the system SHALL keep the same instance across close and reopen
37. WHERE `trigger` is the id of an element in the document, WHEN that element is clicked THEN the system SHALL call `present()`; WHEN `trigger` changes THEN the listener SHALL move to the new element; IF no element has that id THEN the system SHALL do nothing and throw no error
38. WHERE `title` is non-empty and `showHeader` is `true` the system SHALL render the title in the header

**Independent test:** renderizar cada tamanho, um `component` com `componentProps` e um `trigger` externo.

### S5: Animacao e overrides (P2)

Animacao padrao com fallback e `enterAnimation`/`leaveAnimation` substituiveis.

**Acceptance Criteria**

39. WHERE `enterAnimation` is set the system SHALL call it once per `present()` with `(panel, dialog)`, await its result, and only then emit `didPresentEvent`, replacing the default animation
40. WHERE `leaveAnimation` is set the system SHALL call it once per dismissal, await its result, and only then call `<dialog>.close()`
41. IF an animation function throws or rejects THEN the system SHALL log the error once and complete the present or dismiss without animation
42. IF no `animationend` arrives within the animation duration (`280` ms on present, `200` ms on dismiss, as in `ion-modal` `md`) of starting the default animation THEN the system SHALL proceed as if it had ended

**Independent test:** passar um `enterAnimation` e ver o dialogo aguardar a promise antes de `didPresentEvent`.

### S6: Sheet (breakpoints) (P2)

Com `breakpoints` e `initialBreakpoint` o dialogo vira uma sheet ancorada embaixo com alturas discretas.

**Acceptance Criteria**

43. IF `initialBreakpoint` is not a member of `breakpoints`, or a breakpoint is outside `0..1`, THEN the system SHALL log a warning once and render a centered dialog instead of a sheet
44. WHERE `breakpoints` and a member `initialBreakpoint` are set the system SHALL render a sheet anchored to the bottom whose visible height fraction equals the current breakpoint
45. WHERE the dialog is a sheet the system SHALL render the handle by default, and SHALL NOT render it WHERE `handle` is `false`
46. WHERE `handleBehavior` is `'cycle'` (default) the system SHALL render the handle as a focusable `button` and, WHEN it is activated, SHALL move to the next breakpoint in ascending order (wrapping to the first), and IF the target is `0` THEN dismiss with role `'breakpoint'`
47. WHERE `handleBehavior` is `'none'` the system SHALL render the handle with `aria-hidden="true"` and `tabindex="-1"`, and activating it SHALL change nothing
48. WHEN `setCurrentBreakpoint(bp)` is called with a member of `breakpoints` THEN the system SHALL move the sheet there, resolve after the transition, and emit `breakpointDidChangeEvent` with `{ breakpoint: bp }`; IF `bp` is `0` THEN dismiss with role `'breakpoint'`; IF `bp` is not a member THEN resolve with no change and log a warning
49. WHEN `getCurrentBreakpoint()` is called THEN the system SHALL resolve the committed breakpoint of a sheet, and `undefined` for a non-sheet dialog
50. The system SHALL emit `breakpointDidChangeEvent` once per committed breakpoint change and 0 times on the initial presentation
51. WHILE the current breakpoint is less than or equal to `backdropBreakpoint` the system SHALL keep the page interactive (dialog opened with `show()`, backdrop opacity `0`, backdrop `pointer-events: none`); WHILE it is greater the system SHALL set the backdrop opacity to `(bp - backdropBreakpoint) / (1 - backdropBreakpoint)` and treat backdrop clicks as `closeOnBackdrop`; the default `backdropBreakpoint` is `0`
52. WHERE `expandToScroll` is `true` (default) and the content is at `scrollTop === 0` WHEN a drag or wheel gesture goes up THEN the system SHALL expand to the next breakpoint before scrolling the content; WHERE `false` the system SHALL scroll the content, and only the handle or header drag SHALL move the sheet
53. WHILE a sheet is open, WHEN the viewport height changes THEN the system SHALL recompute the panel height so the current breakpoint fraction is preserved

**Independent test:** sheet com `[0, 0.25, 0.5, 1]` abrindo em `0.5`; `setCurrentBreakpoint(1)` sobe e emite o evento.

### S7: Gestos e eventos de drag (P2)

Arrastar a sheet ou o card com pointer events, sem dependencias, com os tres eventos de drag.

**Acceptance Criteria**

54. WHERE the dialog is a sheet or a card, WHEN `pointerdown` on the handle or header is followed by a `pointermove` THEN the system SHALL emit `dragStartEvent` exactly once and translate the panel by the pointer delta with transitions disabled
55. WHILE dragging the system SHALL emit `dragMoveEvent` at most once per animation frame with `{ currentY, deltaY, velocityY, progress }` where `progress` is clamped to `0..1`
56. WHEN `pointerup` ends a sheet drag THEN the system SHALL compute `snapBreakpoint` as the breakpoint closest to `progress` (velocity does not alter the snap, as in `ion-modal`), emit `dragEndEvent` with `{ currentY, deltaY, velocityY, progress, snapBreakpoint, isDismissing }`, and move the sheet to it
57. WHEN a released drag ends a swipe-to-close gesture (no sheet breakpoints) with `(deltaY + velocityY * 1000) / height >= 0.5`, or ends a sheet drag with `snapBreakpoint === 0`, THEN the system SHALL set `isDismissing` to `true` and call the dismissal with role `'gesture'` through `canDismiss` (same rule and constants as `ion-modal`)
58. IF `canDismiss` blocks a gesture dismissal THEN the system SHALL animate the panel back to its rest position and keep the dialog open
59. WHEN `pointercancel` fires during a drag THEN the system SHALL return the panel to its rest position, emit `dragEndEvent` with `isDismissing: false` and NOT dismiss
60. WHERE the dialog is neither a sheet nor a card the system SHALL NOT move the panel on pointer drag and SHALL emit no drag event

**Independent test:** arrastar o handle da sheet para baixo alem de 50% e ver `dragEndEvent` com `isDismissing: true`.

### S8: Card, empilhamento e aninhamento (P2)

`presentingElement` cria o dialogo em formato card; dialogos aninhados fecham junto com o pai.

**Acceptance Criteria**

61. WHERE `presentingElement` is set the system SHALL render a card (top gap `calc(env(safe-area-inset-top) + 10px)`, `rounded-t-xl`, full width) and, on present, SHALL apply `transform: scale(0.915)` to the presenting element
62. WHEN the card dismisses THEN the system SHALL restore the inline `transform` and `transition` that the presenting element had before `present()`
63. WHEN a dialog is dismissed while a nested `ngx-decaf-dialog` inside it is open THEN the system SHALL first call `dismiss(undefined, 'parent-dismissed')` on each nested dialog, which runs the nested dialog's own `canDismiss` (not bypassed), without awaiting their outcome, and only then run the parent's own `canDismiss` check (same order as `ion-modal` `dismissNestedModals`)
64. WHEN a dialog is opened while another is open THEN the system SHALL keep both open and leave stacking order to the native top layer

**Independent test:** abrir com `presentingElement` e ver a pagina escalar e ser restaurada; fechar o pai com um filho aberto.

### S9: Ciclo de vida seguro, overlay e entrega (P1)

Destruicao limpa, zoneless, spike de overlay Ionic, barrel, story e restricoes de repositorio.

**Acceptance Criteria**

65. WHEN the component is destroyed while open THEN the system SHALL set a destroyed flag as the first step of `ngOnDestroy`, close the `<dialog>`, release the scroll lock and restore focus, and SHALL emit no event on any output
66. IF an asynchronous `canDismiss`, animation callback or `setCurrentBreakpoint` resolves after destroy THEN the system SHALL NOT write any signal or model nor emit any output
67. The system SHALL keep all reactive state in signals (`signal()`, `model()`) with no `zone.js` dependency, so a signal write re-renders the view in a zoneless host
68. The system SHALL export `DcfDialogComponent` from `public-apis.ts` through the `components` barrel, alphabetically between `crud-form` and `empty-state`, and SHALL NOT add `src/lib/components/dialog/index.ts`

**Independent test:** destruir o fixture com o dialogo aberto; rodar a cadeia de validacao completa.

## Out of scope

| Excluded                                                                                                  | Why                                                                |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Alterar `DcfModalComponent`, `DcfModalConfirmComponent`, fieldset, `NgxRenderingEngine`, helpers de modal | pedido explicito: uso novo apenas                                  |
| Migrar chamadores existentes de `ion-modal` para o dialog                                                 | nao pedido; fica para outra fatia                                  |
| `ModalController.create()` imperativo e `modalController`                                                 | ion-modal foi migrado como componente; controller e outro artefato |
| Injetar o dialog dentro do `component` montado                                                            | quem monta usa `dismiss()` por referencia de template              |

## Assumptions

| Assumption                                                                                                                                                                         | Chosen default                                                                                                                                                                                                                                                                                                                                                                                                                                             | Rationale                                                                                                                                  | Confirmed?      |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------- |
| Overlays Ionic (`ion-popover`, `ion-toast`, `ion-alert`, `ion-select`) sao anexados a `ion-app` fora do top layer e podem aparecer ATRAS de um `<dialog>` aberto com `showModal()` | Precondicao: um spike descartavel no scratchpad (nunca no repo) roda ANTES do build e grava veredito `top-layer` ou `fallback`. Se `fallback`, o plano volta para revisao (nao se remodela em silencio); fallback candidato: abrir sempre pelo caminho nao modal (door 6) com backdrop proprio, ou reparentar overlays para dentro do dialog                                                                                                               | Risco nao resolvido por palpite; a base tecnica (door 1) depende do resultado                                                              | n               |
| `::backdrop` nao herda custom properties nem cores de ancestrais                                                                                                                   | Cores do backdrop declaradas diretamente em `dialog::backdrop` ou via variante Tailwind `backdrop:`                                                                                                                                                                                                                                                                                                                                                        | Comportamento da plataforma                                                                                                                | n               |
| O componente NAO estende `DcfBaseDirective`                                                                                                                                        | Segue o padrao de `DcfToastComponent`: standalone, `implements IDecafComponent`, com `className`, `uid`, `locale` proprios                                                                                                                                                                                                                                                                                                                                 | A base traz host binding `id`, forms e i18n que um dialogo nao usa                                                                         | n               |
| Roles de dismiss                                                                                                                                                                   | `'escape'`, `'backdrop'`, `'cancel'` (botao fechar), `'gesture'`, `'breakpoint'`, `'parent-dismissed'`; `dismiss()` sem role deixa `role` `undefined`                                                                                                                                                                                                                                                                                                      | Nomes livres por decisao do usuario                                                                                                        | n               |
| Valores numericos do gesto e da animacao                                                                                                                                           | Iguais ao `ion-modal` (lidos em `@ionic/core` `swipe-to-close.js`, `sheet.js`, `md.enter.js`, `md.leave.js`): dismiss por arraste quando `(deltaY + velocityY*1000)/height >= 0.5`; sheet encaixa no breakpoint mais proximo do `progress` sem flick; escala do card `0.915`; gap do card `10px`; entrada `280` ms `cubic-bezier(0.36,0.66,0.04,1)`, saida `200` ms `cubic-bezier(0.47,0,0.745,0.715)`; duracao de retorno do gesto `clamp(400, restante/( | velocidade                                                                                                                                 | *1.1), 500)` ms | Decisao do usuario: mesmos valores do Ionic | s   |
| Caminho nao modal deixa a pagina sem `inert` e sem trap nativo                                                                                                                     | Aceito so quando `focusTrap=false` ou `backdropBreakpoint` ativo; `showBackdrop=false` mantem `showModal()` com backdrop transparente clicavel (como o `ion-backdrop` `backdrop-hide`), mas sem travar o scroll do body, como o `locksAppRoot` do `ion-modal` (`focusTrap=false`, `showBackdrop=false` ou `backdropBreakpoint>0` nao travam o root); documentado no JSDoc                                                                                  | Mesma troca que o Ionic documenta para `focusTrap=false` e `backdropBreakpoint`; a plataforma nao oferece dialogo modal parcialmente inert | n               |
| Dialogos aninhados fecham com o pai                                                                                                                                                | role `'parent-dismissed'`, filho primeiro, `canDismiss` do filho respeitado, resultado do filho nao aguardado pelo pai                                                                                                                                                                                                                                                                                                                                     | Igual ao `ion-modal` (`dismissNestedModals` em `modal.js`), confirmado pelo usuario                                                        | s               |
| Tipos novos ficam no arquivo do componente                                                                                                                                         | Antes de declarar, buscar em `src/lib/shared/{types,interfaces,constants,helpers}.ts`; se nada servir, declarar em `dialog.component.ts` e reexportar pelo barrel                                                                                                                                                                                                                                                                                          | Regra do projeto (evita colisao no barrel)                                                                                                 | n               |
| `handle`                                                                                                                                                                           | default `true` quando ha sheet, `false` fora dela                                                                                                                                                                                                                                                                                                                                                                                                          | Igual ao Ionic                                                                                                                             | n               |

**Open questions:** none - all resolved or logged above.

Gate de validacao do build futuro (nao executado aqui): `npx tsc -p tsconfig.spec.json --noEmit && npx tsc -p tsconfig.lib.json --noEmit && npx ng lint lib && npx ng test app --no-watch && npm run docs`.

## Observable

| Surface                    | Decision                              | Landing                                                                                                        |
| -------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| screen `dialog`            | empty state                           | n/a - o conteudo e projetado ou montado pelo consumidor; sem dados proprios                                    |
| screen `dialog`            | loading state                         | n/a - sem carregamento proprio; o consumidor projeta o que precisar                                            |
| screen `dialog`            | error state                           | AC 12 (falha do guard), AC 41 (falha de animacao)                                                              |
| screen `dialog`            | unauthorised state                    | n/a - sem controle de acesso no componente                                                                     |
| screen `dialog`            | density and ordering                  | AC 30, AC 31, AC 64                                                                                            |
| screen `dialog`            | destructive action confirms           | existing - `canDismiss` (AC 11) e o mecanismo de confirmacao; fechar em si nao e destrutivo                    |
| screen `dialog` sheet      | resting states and handle             | AC 44, AC 45, AC 46, AC 47                                                                                     |
| screen `dialog` sheet/card | gesture states (drag, snap, blocked)  | AC 54, AC 56, AC 57, AC 58, AC 59                                                                              |
| screen `dialog` card       | presenting page state                 | AC 61, AC 62                                                                                                   |
| `present()`/`dismiss()`    | error shape and codes                 | AC 6, AC 7, AC 11                                                                                              |
| `present()`/`dismiss()`    | who may call, versioning, rate limits | n/a - metodo publico local sem autorizacao nem versionamento                                                   |
| outputs                    | payload and ordering                  | AC 1, AC 2, AC 4, AC 55, AC 66                                                                                 |
| story `dialog`             | states covered                        | AC 30, AC 44, AC 61 (story mostra default, sizes, no-backdrop, guarded, stacked, sheet, card, component-props) |

## Sources

- Instrucao do usuario (base nativa, contrato completo de `ion-modal`, sem implementacao ainda) - decide escopo e nomes
- `node_modules/@ionic/core/dist/types/components/modal/modal.d.ts` e `modal-interface.d.ts` - lista de membros migrados
- `refs/flowbite-angular/comps/flowbite-angular/modal/src` - estrutura e escala de tamanhos
- `workdocs/ai/project/instructions.md` e `workdocs/ai/LESSONS.md` (L-006, L-007, L-009, L-013, L-023, L-025, L-030, L-035) - convencoes do projeto
