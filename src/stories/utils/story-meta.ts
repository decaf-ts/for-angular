import { provideRouter } from '@angular/router';
import { IonApp, IonContent } from '@ionic/angular';
import { applicationConfig, componentWrapperDecorator, moduleMetadata, type Meta } from '@storybook/angular-vite';
import { DcfCardComponent, DcfThemeToggleButtonComponent } from 'src/lib/components';
import { DcfContainerComponent } from '../../lib/components/container/container.component';
import { COMPONENT_SHELL, FRAMED_PAGE_SHELL, PAGE_SHELL } from './contants';
import { withStoryFrame, type StoryFrameWidth } from './story-frame';
import type { MetaLike, StoryShell } from './types';
/**
 * Shell handed to every story, mirroring the upstream `getComponentMeta` `type` parameter.
 * - `component` (default): the bare ion-app frame every canvas needs for Ionic hydration and
 *   overlay positioning (previously owned by `preview.ts`).
 * - `page`: the full page habitat — `ion-content` scroll container plus the responsive
 *   `ngx-decaf-container` — so page-shell stories mount exactly like a routed page.
 * - `none`: no wrapper, for stories that ARE a shell (menus) or need a bare canvas.
 */

/**
 * @description Generates Storybook Meta decorators and argTypes for components.
 * @summary Configures the story shell, router providers and module imports via decorators, and
 * disables circular form controls in argTypes.
 * @param {any[]} [imports=[]] - Components or modules to import for the story.
 * @param {any[]} [providers=[]] - Extra story-level providers (engine adapters, seed initializers)
 * merged after the router provider; global wiring (environment, i18n, dynamic components) stays in
 * `preview.ts` and must not be repeated here.
 * @param {Partial<Meta<T>>} [extra={}] - Story-specific meta fields (`args`, `parameters`, …)
 * spread onto the result. `argTypes` is merged over the circular-control disables instead of
 * replacing them, so story-level controls compose with the shared defaults.
 * @param {StoryShell} [shell='component'] - Which shell wraps the story canvas (see
 * {@link StoryShell}). The `dcfShell` parameter marks helper-wrapped stories so `preview.ts`
 * skips its own global wrapper instead of nesting `ion-app` inside `ion-app`.
 * @returns {Partial<Meta<T>>} Partial Meta containing decorators and argTypes, typed to the story's
 * component so the spread into `Meta<T>` stays type-checked.
 */
export function getStoryMeta<T>(
  imports: any[] = [],
  providers: any[] = [],
  extra: Partial<MetaLike<T>> = {},
  shell: StoryShell = 'component'
): Partial<Meta<T>> {
  const { argTypes: extraArgTypes, ...extraMeta } = extra;
  const frameWidth = extraMeta.parameters?.['dcfFrame'] as StoryFrameWidth | undefined;
  const pageShell = frameWidth ? FRAMED_PAGE_SHELL : PAGE_SHELL;
  const decorators: Partial<Meta<T>>['decorators'] = [
    applicationConfig({ providers: [provideRouter([]), ...providers] }),
    moduleMetadata({
      imports: [...imports, IonApp, DcfCardComponent, IonContent, DcfContainerComponent, DcfThemeToggleButtonComponent],
    }),
    // Before the shell, so the frame is drawn inside it.
    withStoryFrame(frameWidth),
  ];
  if (shell !== 'none') {
    decorators.push(
      componentWrapperDecorator((story) =>
        shell === 'page' ? pageShell.replace('${story}', story) : COMPONENT_SHELL.replace('${story}', story)
      )
    );
  }
  const result = {
    ...(extraMeta as Partial<Meta<T>>),
    parameters: {
      ...(extraMeta.parameters ?? {}),
      dcfShell: shell,
    },
    decorators,
    argTypes: {
      formGroup: { control: false, table: { disable: true } },
      formControl: { control: false, table: { disable: true } },
      parentForm: { control: false, table: { disable: true } },
      ...extraArgTypes,
    } as Partial<Meta<T>>['argTypes'],
  };
  return result;
}
