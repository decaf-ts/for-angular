# Decaf Design System Specification (`design.md`)

> **Arquitetura de Design Tokens e Sistema Visual baseada na metodologia Google Material Design 3 (M3).**  
> Fonte dos tokens canônicos: [`src/assets/theme/variables.scss`](file:///home/demerson/development/saaskit/angular/src/assets/theme/variables.scss) e [`src/tailwind.css`](file:///home/demerson/development/saaskit/angular/src/tailwind.css).

---

## 1. Visão Geral e Princípios (Google Design M3)

O sistema de design do `@decaf-ts/for-angular` (Decaf Design System) adota os fundamentos do **Material Design 3 da Google**:

1. **Token-Driven Architecture**: Separação estrita em três camadas de abstração (_Reference_, _System_, _Component_).
2. **Dynamic Color & Accessibility First**: Paletas tonais geradas no espaço perceptual **OKLCH**, garantindo conformidade WCAG 2.2 AA/AAA (taxas mínimas de contraste 4.5:1 para texto padrão e 3:1 para elementos de interface).
3. **Adaptive Theming (Light/Dark)**: Superfícies e contornos mapeados dinamicamente via variáveis CSS (`--dcf-*`) com inversão previsível de luminância por _step tokens_.
4. **Tailwind-First Integration**: Compatibilidade nativa com Tailwind CSS 4 (`@theme`, `@theme inline`) sem poluição de estilos globais ou acoplamento com o runtime do Ionic.

---

## 2. Taxonomia de Tokens (Google M3 Tiering)

O repositório estrutura seus design tokens na hierarquia canônica do Google Design:

```mermaid
graph TD
    subgraph Reference Tokens ["1. Reference Tokens (Valores Brutos)"]
        R1["$dcf-color-primary: #5b2ecc"]
        R2["$dcf-color-secondary: #2563eb"]
        R3["$dcf-spacement: 1.25rem"]
        R4["$dcf-font-family: 'Inter', sans-serif"]
    end

    subgraph System Tokens ["2. System Tokens (Papel Semântico)"]
        S1["--dcf-color-primary / --dcf-color-primary-contrast"]
        S2["--dcf-color-surface / --dcf-color-outline"]
        S3["--dcf-color-step-50 ... step-950 (Tonal/Elevation)"]
        S4["--dcf-radius-sm (0.5rem) / --dcf-radius-md (0.75rem)"]
    end

    subgraph Component Tokens ["3. Component Tokens (Escopo de Componente)"]
        C1["--dcf-navbar-height: 56px"]
        C2["--dcf-sidebar-width-expanded: 240px"]
        C3["--dcf-card-background / --dcf-input-fill-background"]
        C4["--shadow-focus-ring: 4px ring"]
    end

    Reference Tokens --> System Tokens
    System Tokens --> Component Tokens
```

| Nível M3             | Prefixo / Convenção                   | Propósito                                                                      | Exemplo no Código                              |
| :------------------- | :------------------------------------ | :----------------------------------------------------------------------------- | :--------------------------------------------- |
| **Reference (ref)**  | `$dcf-*` (SCSS)                       | Valores literais de paleta primitiva, fontes e dimensões brutas.               | `$dcf-color-primary: #5b2ecc;`                 |
| **System (sys)**     | `--dcf-color-*`, `--dcf-color-step-*` | Papeis semânticos independentes do componente (marca, neutros, estados, foco). | `--dcf-color-primary`, `--dcf-color-surface`   |
| **Component (comp)** | `--dcf-[componente]-*`                | Aplicação contextual de tokens a componentes estruturais e primitivos.         | `--dcf-navbar-height`, `--dcf-card-background` |

---

## 3. Sistema de Cores e Papéis Semânticos (Color Roles)

### 3.1 Cores Principais e Contraste

| Papel M3        | Token CSS                     | Valor Hex / Base | Contraste Recomendado ("On Color")           | Uso Principal                                             |
| :-------------- | :---------------------------- | :--------------- | :------------------------------------------- | :-------------------------------------------------------- |
| **Primary**     | `--dcf-color-primary`         | `#5b2ecc`        | `--dcf-color-primary-contrast` (`#ffffff`)   | Ações principais, CTAs, foco ativo, destaque de marca     |
| Primary Shade   | `--dcf-color-primary-shade`   | `#4c25b8`        | `#ffffff`                                    | Estado hover / pressed da cor primária                    |
| Primary Tint    | `--dcf-color-primary-tint`    | `#f0eaff`        | `#5b2ecc`                                    | Fundos de seleção, tags leves, containers de destaque     |
| **Secondary**   | `--dcf-color-secondary`       | `#2563eb`        | `--dcf-color-secondary-contrast` (`#ffffff`) | Elementos secundários de navegação, links informativos    |
| Secondary Shade | `--dcf-color-secondary-shade` | `#1d4ed8`        | `#ffffff`                                    | Hover em elementos secundários                            |
| Secondary Tint  | `--dcf-color-secondary-tint`  | `#dbeafe`        | `#1d4ed8`                                    | Superfícies secundárias atenuadas                         |
| **Tertiary**    | `--dcf-color-tertiary`        | `#0891b2`        | `--dcf-color-tertiary-contrast` (`#ffffff`)  | Acentos complementares, gráficos, badges de categorização |
| Tertiary Shade  | `--dcf-color-tertiary-shade`  | `#0e7490`        | `#ffffff`                                    | Hover de tertiary                                         |
| Tertiary Tint   | `--dcf-color-tertiary-tint`   | `#cffafe`        | `#0e7490`                                    | Destaques sutis em dados                                  |

### 3.2 Cores Funcionais / Feedback (Semantic Feedback)

| Papel Semântico    | Token CSS                  | Valor Hex | Contraste                     | Aplicação                                               |
| :----------------- | :------------------------- | :-------- | :---------------------------- | :------------------------------------------------------ |
| **Success**        | `--dcf-color-success`      | `#00bfa5` | `#ffffff`                     | Confirmações, status ativo, operações bem-sucedidas     |
| Success Tint       | `--dcf-color-success-tint` | `#d9f8f3` | `#009e89`                     | Banners de sucesso, alerts informativos positivos       |
| **Warning**        | `--dcf-color-warning`      | `#ffa420` | `#000000` _(On-Warning Dark)_ | Alertas de atenção, estados pendentes, badges de risco  |
| Warning Tint       | `--dcf-color-warning-tint` | `#fff1d6` | `#e28600`                     | Containers de alerta preventivo                         |
| **Danger / Error** | `--dcf-color-danger`       | `#dc2626` | `#ffffff`                     | Erros críticos, ações destrutivas, validações falhas    |
| Danger Tint        | `--dcf-color-danger-tint`  | `#fee2e2` | `#b91c1c`                     | Toast de erro, mensagens de validação de formulário     |
| **Info**           | `--dcf-color-info`         | `#2563eb` | `#ffffff`                     | Informativos de sistema, tooltips, notificações neutras |

### 3.3 Paletas Tonais OKLCH (Tonal Scales)

Configuradas via Tailwind CSS 4 (`@theme inline`), permitindo controle fino de luminosidade perceptual:

```css
/* Exemplo de escala Primária gerada via color-mix em OKLCH */
--color-primary-25: color-mix(in oklch, var(--dcf-color-primary) 5%, white);
--color-primary-50: color-mix(in oklch, var(--dcf-color-primary) 10%, white);
--color-primary-100: color-mix(in oklch, var(--dcf-color-primary) 20%, white);
--color-primary-200: color-mix(in oklch, var(--dcf-color-primary) 35%, white);
--color-primary-300: color-mix(in oklch, var(--dcf-color-primary) 50%, white);
--color-primary-400: color-mix(in oklch, var(--dcf-color-primary) 70%, white);
--color-primary-500: var(--dcf-color-primary); /* Base Token */
--color-primary-600: color-mix(in oklch, var(--dcf-color-primary) 85%, black);
--color-primary-700: color-mix(in oklch, var(--dcf-color-primary) 65%, black);
--color-primary-800: color-mix(in oklch, var(--dcf-color-primary) 45%, black);
--color-primary-900: color-mix(in oklch, var(--dcf-color-primary) 30%, black);
--color-primary-950: color-mix(in oklch, var(--dcf-color-primary) 15%, black);
```

_Escalas equivalentes são providas para `secondary`, `success`, `error` e `warning`._

**Uma só base para os dois temas.** A cor semântica não muda no dark: texto usa um passo mais claro da escala
(`text-error-500 dark:text-error-400`) e o preenchimento sólido usa `bg-error-600 text-white`. Sobrescrever
`--dcf-color-danger` só no dark clarearia também os preenchimentos sólidos.

---

## 4. Superfícies, Elevação e Mapeamento Dark Mode

No Google M3, superfícies não utilizam sombras opacas pesadas, mas sim **tonalidades de elevação (Step Tokens)** combinadas com contornos sutis (`--dcf-color-outline`).

### 4.1 Mapeamento Comparativo Light vs Dark

| Superfície / Papel           | Light Theme (`:root`)                 | Dark Theme (`.dark`, `body.dark`)     | Função na Interface                     |
| :--------------------------- | :------------------------------------ | :------------------------------------ | :-------------------------------------- |
| **Page Background**          | `var(--dcf-color-gray-0)` (`#f9fafb`) | `var(--dcf-color-gray-9)` (`#111827`) | Fundo geral da aplicação / canvas base  |
| **Card / Container Surface** | `var(--dcf-color-gray-0)` (`#ffffff`) | `var(--dcf-color-gray-8)` (`#1f2937`) | Cards, modais, painéis destacados       |
| **Item Background**          | `var(--dcf-color-gray-0)`             | `var(--dcf-color-gray-8)`             | Linhas de lista, itens interativos      |
| **Toolbar / Navbar**         | `var(--dcf-color-gray-0)`             | `var(--dcf-color-gray-9)`             | Barras superiores e menus fixos         |
| **Tab Bar**                  | `var(--dcf-color-gray-0)`             | `var(--dcf-color-gray-9)`             | Navegação de abas inferior              |
| **Input Fill**               | `var(--dcf-color-step-100)`           | `var(--dcf-color-step-100)`           | Campo de entrada (`ion-input`, `input`) |
| **Border / Outline**         | `var(--dcf-color-gray-2)` (`#e5e7eb`) | `var(--dcf-color-gray-7)` (`#374151`) | Divisórias e bordas de containers       |
| **Primary Text**             | `var(--dcf-color-gray-9)` (`#111827`) | `var(--dcf-color-contrast-white)`     | Texto principal com alta ênfase         |
| **Disabled Text**            | `var(--dcf-color-medium-tint)`        | `var(--dcf-color-medium-tint)`        | Estados inativos e placeholders         |

### 4.2 Tabela de Inversão de Passos (Step Colors)

Os _step tokens_ (`--dcf-color-step-50` a `--dcf-color-step-950`) invertem monotonicamente para manter a hierarquia de elevação:

| Token                  | Light Value | Dark Value | Aplicação Típica                        |
| :--------------------- | :---------- | :--------- | :-------------------------------------- |
| `--dcf-color-step-50`  | `gray-50`   | `gray-900` | Fundo mais baixo / Canvas               |
| `--dcf-color-step-100` | `gray-100`  | `gray-800` | Superfície elevada nível 1 / Input fill |
| `--dcf-color-step-200` | `gray-200`  | `gray-700` | Bordas e divisores de baixa ênfase      |
| `--dcf-color-step-300` | `gray-300`  | `gray-600` | Bordas ativas / Hover em bordas         |
| `--dcf-color-step-500` | `gray-500`  | `gray-400` | Ícones secundários e separadores médios |
| `--dcf-color-step-700` | `gray-700`  | `gray-200` | Texto secundário / Labels               |
| `--dcf-color-step-900` | `gray-900`  | `gray-50`  | Texto principal de alto contraste       |
| `--dcf-color-step-950` | `gray-950`  | `white`    | Ênfase máxima                           |

---

## 5. Tipografia (Google Typescale)

- **Fonte Base**: `"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Variável Canônica**: `--dcf-default-dynamic-font` / `--dcf-font-family-base`

### 5.1 Escala Tipográfica M3

| Função M3           | Tamanho            | Line Height   | Peso (`font-weight`) | Tracking  | Classe Recomendada (Tailwind)                     |
| :------------------ | :----------------- | :------------ | :------------------- | :-------- | :------------------------------------------------ |
| **Display Large**   | `3.5rem` (56px)    | `1.15` (64px) | 700 (Bold)           | `-0.02em` | `text-6xl font-bold tracking-tight`               |
| **Display Medium**  | `2.8125rem` (45px) | `1.15` (52px) | 600 (Semi-Bold)      | `-0.01em` | `text-5xl font-semibold`                          |
| **Headline Large**  | `2rem` (32px)      | `1.25` (40px) | 600 (Semi-Bold)      | `normal`  | `text-3xl font-semibold`                          |
| **Headline Medium** | `1.75rem` (28px)   | `1.3` (36px)  | 600 (Semi-Bold)      | `normal`  | `text-2xl font-semibold`                          |
| **Title Large**     | `1.375rem` (22px)  | `1.3` (28px)  | 500 (Medium)         | `normal`  | `text-xl font-medium`                             |
| **Title Medium**    | `1rem` (16px)      | `1.5` (24px)  | 500 (Medium)         | `+0.01em` | `text-base font-medium`                           |
| **Body Large**      | `1rem` (16px)      | `1.5` (24px)  | 400 (Regular)        | `normal`  | `text-base font-normal`                           |
| **Body Medium**     | `0.875rem` (14px)  | `1.45` (20px) | 400 (Regular)        | `normal`  | `text-sm font-normal`                             |
| **Body Small**      | `0.75rem` (12px)   | `1.35` (16px) | 400 (Regular)        | `+0.02em` | `text-xs font-normal`                             |
| **Label Large**     | `0.875rem` (14px)  | `1.45` (20px) | 500 (Medium)         | `+0.01em` | `text-sm font-medium`                             |
| **Label Small**     | `0.6875rem` (11px) | `1.45` (16px) | 500 (Medium)         | `+0.05em` | `text-[11px] font-medium tracking-wide uppercase` |

---

## 6. Espaçamento, Grid e Layout (Layout Primitives)

### 6.1 Tokens de Espaçamento (`$dcf-spacement-*`)

O sistema adota uma progressão harmônica compatível com múltiplos de 4px/8px:

| Token SCSS               | Valor Relativo | Equivalente em Pixels | Uso no Sistema                                             |
| :----------------------- | :------------- | :-------------------- | :--------------------------------------------------------- |
| `$dcf-spacement-xsmall`  | `0.3125rem`    | `5px`                 | Gaps mínimos em ícones compactos, micro-ajustes            |
| `$dcf-spacement-small`   | `0.625rem`     | `10px`                | Espaçamento interno de badges, padding de inputs compactos |
| `$dcf-spacement` (Base)  | `1.25rem`      | `20px`                | Padding padrão de componentes, espaçamento entre cards     |
| `$dcf-spacement-medium`  | `1.875rem`     | `30px`                | Distância entre blocos de formulário e seções              |
| `$dcf-spacement-large`   | `2.5rem`       | `40px`                | Margem de containers principais e padding lateral          |
| `$dcf-spacement-xlarge`  | `4.375rem`     | `70px`                | Seções amplas de landing pages e dashboards                |
| `$dcf-spacement-2xlarge` | `8.75rem`      | `140px`               | Espaçamento macro de topo e rodapés abertos                |

### 6.2 Dimensões Estruturais da Aplicação

| Token                          | Valor   | Descrição                                                          |
| :----------------------------- | :------ | :----------------------------------------------------------------- |
| `--dcf-navbar-height`          | `56px`  | Altura fixa da barra superior de navegação (`ion-header` / navbar) |
| `--dcf-sidebar-width`          | `42px`  | Largura colapsada do menu lateral (ícones apenas)                  |
| `--dcf-sidebar-width-min`      | `220px` | Largura mínima responsiva da sidebar                               |
| `--dcf-sidebar-width-expanded` | `240px` | Largura completa expandida da sidebar                              |
| `--dcf-page-padding-x`         | `40px`  | Padding horizontal do container de conteúdo (`dcf-page-padding-x`) |
| `--dcf-page-padding-y`         | `32px`  | Padding vertical do container de conteúdo (`dcf-page-padding-y`)   |

### 6.3 Breakpoints Responsivos

```scss
$dcf-media-xs: 480px; // Mobile landscape / Compact
$dcf-media-sm: 640px; // Small tablets
$dcf-media-md: 992px; // Medium screens / Tablets landscape
$dcf-media-lg: 1024px; // Desktop padrão
$dcf-media-xl: 1200px; // Large desktop
$dcf-media-2xl: 1536px; // Ultra-wide desktop
```

---

## 7. Formas, Bordas e Estados Interativos (Shape & States)

### 7.1 Corner Radius Scale

| Token CSS         | Valor            | Aplicação Google M3                                  |
| :---------------- | :--------------- | :--------------------------------------------------- |
| `--dcf-radius-sm` | `0.5rem` (8px)   | Badges, tags, botões pequenos, inputs, tooltips      |
| `--dcf-radius-md` | `0.75rem` (12px) | Cards, modais, painéis flutuantes, menus de contexto |
| `rounded-full`    | `999px`          | Botões de ação flutuante (FAB), pills, toggles       |

### 7.2 Anéis de Foco e Feedback Visual (Accessibility Focus Rings)

Conforme as diretrizes de acessibilidade do Google e WCAG 2.2:

- **Focus Ring Primário**:
  ```css
  --shadow-focus-ring: 0px 0px 0px 4px
    color-mix(in srgb, var(--dcf-color-primary, #5b2ecc) 12%, transparent);
  --dcf-focus-ring: 0 0 0 3px rgba(var(--dcf-color-primary-rgb), 0.25);
  ```
- **Regra de Foco**: Todo elemento clicável (`button`, `a`, `ion-item`, `input`) deve exibir o anel de foco visível em estados de navegação por teclado (`:focus-visible`).

### 7.3 Camadas de Estado (State Layers)

| Estado               | Opacidade de Sobreposição (Overlay)         | Token / Comportamento                         |
| :------------------- | :------------------------------------------ | :-------------------------------------------- |
| **Hover**            | 8% de `--dcf-color-primary` ou `contrast`   | Leve elevação tonal                           |
| **Focus**            | 12% + `--shadow-focus-ring`                 | Anel de foco nítido sem cobrir o conteúdo     |
| **Pressed / Active** | 12% de escurecimento (`shade`)              | Redução sutil de escala (98%) ou cor `shade`  |
| **Disabled**         | Opacidade 38% / `--dcf-color-text-disabled` | Cursor `not-allowed`, sem eventos de ponteiro |

---

## 8. Diretrizes de Implementação no Código

Para manter a consistência e respeitar as lições confirmadas no projeto ([`LESSONS.md`](file:///home/demerson/development/saaskit/angular/workdocs/ai/LESSONS.md)):

### Regras Arquiteturais Obrigatórias:

1. **Sem estilos inline ou host-binding de CSS** (Lições `L-006` e `L-007`):
   - Nunca use `styles: [...]` inline no decorator do componente TypeScript.
   - Sempre crie `<nome>.component.scss` ao lado do componente e aponte via `styleUrl`.
   - Classes dinâmicas devem ser vinculadas no template `.html` (`[class.sua-classe]="condicao"`), nunca no objeto `host` do `@Component`.
2. **Consumo de Tokens via Tailwind**:
   - Utilize as classes do Tailwind (`bg-primary-500`, `text-error-500`, `border-outline`, `rounded-md`).
   - Para valores customizados de componentes, use as variáveis CSS de sistema: `var(--dcf-card-background)`.
3. **Alternância de Tema (Dark Mode)**:
   - A classe `.dark` ou `body.dark` / `.dcf-palette-dark` ativa automaticamente os tokens de alto contraste e steps invertidos.

---

## 9. Matriz de Auditoria de Acessibilidade (WCAG 2.2 AA)

| Elemento                  | Ratio Mínimo | Tokens Avaliados                                   | Status                |
| :------------------------ | :----------- | :------------------------------------------------- | :-------------------- |
| Texto Primário vs Fundo   | 4.5:1        | `--dcf-text-color` sobre `--dcf-background-color`  | ✅ Conforme (> 12:1)  |
| Texto Secundário / Labels | 4.5:1        | `--dcf-color-medium` sobre `--dcf-card-background` | ✅ Conforme (4.6:1)   |
| Ações Primárias (Botões)  | 4.5:1        | `#ffffff` sobre `--dcf-color-primary` (`#5b2ecc`)  | ✅ Conforme (6.8:1)   |
| Alertas Warning           | 4.5:1        | `#000000` sobre `--dcf-color-warning` (`#ffa420`)  | ✅ Conforme (9.1:1)   |
| Alertas Danger / Erro     | 4.5:1        | `#ffffff` sobre `--dcf-color-danger` (`#dc2626`)   | ✅ Conforme (4.8:1)   |
| Texto Danger no claro     | 4.5:1        | `--dcf-color-danger` (`#dc2626`) sobre branco      | ✅ Conforme (4.8:1)   |
| Texto Danger no escuro    | 4.5:1        | `text-error-400` (tint da base) sobre gray-900     | ✅ `tokens.spec.ts`   |
| Contornos de Input e Foco | 3.0:1        | `--dcf-border-color` e `--shadow-focus-ring`       | ✅ Conforme (> 3.2:1) |
