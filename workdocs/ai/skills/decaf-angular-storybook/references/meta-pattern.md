# Meta pattern reference — `getStoryMeta` shells + canonical story set

Complete story-file skeleton: [template.md](template.md) (the copy-paste artifact). Helper:
`src/stories/utils/story-meta.ts`; Dark mode frame: `src/stories/utils/dark-mode.ts`.

```ts
import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { DcfButtonComponent } from '../lib/components/button/button.component';
import { DcfThemeToggleButtonComponent } from '../lib/components/utils/theme-toggle/theme-toggle-button.component';
import { darkModeTemplate } from './utils/dark-mode';
import { getStoryMeta } from './utils/story-meta';

const meta: Meta<DcfButtonComponent> = {
  title: 'Components/Button',
  component: DcfButtonComponent, // the REAL component — no host classes
  ...getStoryMeta([DcfThemeToggleButtonComponent], [], { // story-local children in imports
    args: { /* Meta defaults; outputs wired with fn() */ },
    argTypes: { /* select/inline-radio per union input */ },
  }),
};

export default meta;
type Story = StoryObj<DcfButtonComponent>;
```

## Canonical story set (badge pattern) — in this order

1. **`Default`** — Controls-driven canvas. Pure `{}` when all content comes from inputs; WHEN the
   label is projected (`ng-content`), bind every input through `render` with a representative
   label (a pure `{}` default renders an empty shell):

   ```ts
   export const Default: Story = {
     render: (args) => ({
       props: args,
       template: `<ngx-decaf-button [color]="color" [fill]="fill" [size]="size" [shape]="shape" [expand]="expand" [strong]="strong" [disabled]="disabled">Button</ngx-decaf-button>`,
     }),
   };
   ```

2. **One gallery per variant union** — `Fills`, `Colors`, `Sizes`, `Shapes`, … each rendering all
   values side by side (one gallery per input, never per value):

   ```ts
   export const Fills: Story = {
     name: 'Fills',
     render: () => ({
       template: `
         <div class="flex flex-wrap items-center gap-3">
           <ngx-decaf-button fill="solid">Solid</ngx-decaf-button>
           <ngx-decaf-button fill="light">Light</ngx-decaf-button>
           <ngx-decaf-button fill="outline">Outline</ngx-decaf-button>
           <ngx-decaf-button fill="clear">Clear</ngx-decaf-button>
         </div>
       `,
     }),
   };
   ```

3. **`States`** — boolean/expand inputs side by side (`strong`, `expand="block"`, `expand="full"`,
   `disabled`), inside a padded dashed frame when width matters.

4. **`DarkMode`** — closing story, export `DarkMode`, `name: 'Dark mode'`. ENTERS in dark: a
   story-level decorator forces the palette on mount (same contract as the toolbar global), and
   the content is framed by `darkModeTemplate(inner, '<Component> Theme Colors')` which carries
   the in-canvas theme toggle button:

   ```ts
   export const DarkMode: Story = {
     name: 'Dark mode',
     decorators: [
       (Story) => {
         const root = document.documentElement;
         root.classList.add('dcf-palette-dark');
         root.style.colorScheme = 'dark';
         localStorage.setItem('dcf-color-scheme', 'dark');
         return Story();
       },
     ],
     render: () =>
       darkModeTemplate(`
         @for (fill of ['outline', 'clear', 'light', 'solid']; track fill) {
           <div>
             <h4 class="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">{{ fill }} fills</h4>
             <div class="flex flex-wrap items-center gap-2">
               <ngx-decaf-button [fill]="fill" color="primary">Primary</ngx-decaf-button>
               <!-- ... -->
             </div>
           </div>
         }
       `, 'Button Theme Colors'),
   };
   ```

5. Optional, when applicable: slots gallery (`Icons`, `ComposedContent`) and edge cases
   (`LongContent`, `Empty`).

**Icons use registered Tabler NAMES** (`[startIcon]="'check'"` → sprite `#tabler-check`), never
inline SVG constants; the component layer may accept both (name preferred, inline = legacy
compat via `safeHtml`).

## Shell cases (`getStoryMeta` 4th arg)

- `'component'` (default; omit): bare `ion-app` frame with padding + height — presentational
  components and overlays.
- `'page'`: `ion-app > ion-content [fullscreen] > main > ngx-decaf-container` — data/page-shell
  components (list, table, crud surfaces, pages).
- `'none'`: stories that ARE a shell (menus) — no wrapper.

`preview.ts` skips its global wrapper for any rendered template that already contains
`<ion-app`, so helper shells never nest. Do not re-declare `parameters:`/`decorators:`/
`argTypes:` after the `...getStoryMeta()` spread — story fields go through `extra`.

## Non-negotiables

1. **Meta component is the real lib component; stories are plain `args`; outputs wired with
   `fn()`.** No host component classes — the only exception is `<ng-content>` projection via
   inline `render` (no host class).
2. **Repo-driven data via `import './setup'`** (volatile `ram` flavour, no `localStorage`;
   `SessionRamAdapter` is the demo-app adapter, backed by `SessionRamAdapter.storage`, `localStorage` by default). Seeded records must satisfy the model's
   validation rules. Prefer `model: new SomeModel({})` in Meta `args` over `[data]`/
   `[customSource]` mocks.
3. **Global wiring stays in `preview.ts`** (environment, i18n, dynamic registry, Ionic, dark
   mode, theme toolbar). Only story-specific providers (db adapter, seed) go in the helper's
   `providers` argument.
4. **Every i18n key a story renders must exist** in `src/lib/i18n/data/*.json` — a raw
   `component.*` string on the canvas is a catalog bug, not a story bug.
5. **No component `.ts`/`.html`/`.scss` changes inside a migration** — component bugs surfaced
   are findings, not drive-by fixes.
