/**
 * @module lib/components/page/page.component
 * @description Default agnostic page for routes transformed by `provideDecafRoutes`.
 * @summary Reads model and renderer configuration through {@link DcfPageDirective} and presents
 * the selected list or model view through one root {@link DcfRendererComponent}.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  input,
  model,
  OnInit,
  Provider,
  runInInjectionContext,
    computed,
} from '@angular/core';
import { Model } from '@decaf-ts/decorator-validation';
import { ElementSizes } from '@decaf-ts/ui-decorators';
import { IonContent } from '@ionic/angular';
import { DcfPageDirective } from '../../directives/page/page.directive';
import { Dynamic } from '../../engine/decorators';
import type { DecafRepository, KeyValue } from '../../shared/types';
import { DcfCardComponent, DcfCardTitleComponent } from '../card/card.component';
import { CardSize } from '../card/theme';
import { DcfContainerComponent } from '../container/container.component';
import { ContainerSizes } from '../container/theme';
import { DcfCrudFormComponent } from '../crud-form/crud-form.component';
import { DcfFieldsetComponent } from '../fieldset/fieldset.component';
import { DcfListComponent } from '../list/list.component';
import { DcfRendererComponent } from '../renderer/renderer.component';
import { pageTheme } from './theme';
import type { IPageTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Default page component for model-driven Decaf routes.
 * @summary Receives its configuration as inputs (bound from route data by withComponentInputBinding)
 * and passes it straight to one root renderer, which selects list or form by operation.
 * Built-in list and CRUD-form tags are registered declaratively in this lazy page's providers.
 * @class DcfPageComponent
 * @extends {DcfPageDirective<Model>}
 * @memberOf module:lib/components/page/page.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-page',
  standalone: true,
  imports: [
    IonContent,
    CommonModule,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfContainerComponent,
    DcfRendererComponent,
    DcfCardComponent,
  ],
  providers: [DcfListComponent, DcfCrudFormComponent, DcfFieldsetComponent],
  templateUrl: './page.component.html',
  styleUrl: './page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfPageComponent extends DcfPageDirective<Model> implements OnInit {
  /** @description Theme slots used by the page template. */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IPageTheme>>}
   */
  readonly theme = input<Partial<IPageTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IPageTheme>}
   */
  protected readonly resolvedTheme = computed<IPageTheme>(() => mergeTheme<IPageTheme>(pageTheme, this.theme()));

  /** @description Card size preset applied to the page's optional card wrapper. */
  readonly card = input<CardSize, CardSize | undefined>(ElementSizes.default, {
    transform: (value) => value ?? ElementSizes.default,
  });

  /**
   * @description Whether the page fills the viewport height.
   * @summary When true the width container renders in its fullscreen mode (at least the viewport height), the
   * card still wraps the content and the card title is omitted; when false (default) the container, card and
   * title wrap it. A route may set it through the same-named `page` key.
   * @type {boolean}
   */
  readonly fullscreen = input(false, { transform: (value: boolean | undefined) => value ?? false });

  /**
   * @description Model for the width slot of the wrapping `ngx-decaf-container`.
   * @summary Defaults to `expand`, can be set by the same-named `page` route key and exposes the
   * two-way `sizeChange` output.
   * @type {ContainerSizes}
   */
  readonly size = model<ContainerSizes>(ElementSizes.expand);

  /**
   * @description Extra inputs for the rendered component, bound to the renderer's `[props]`.
   * @summary Routes declare it as the `page.props` data key; values merge over `[globals]` in the
   * renderer and lose to the model branch's own `@uimodel` props (decorator < globals < props
   * applies only within the direct-component source). Plain `KeyValue` on purpose: the target is
   * the renderer's `props` input, so arbitrary component inputs must type-check.
   * @type {KeyValue}
   */
  override readonly props = model<KeyValue>({});

  /**
   * @description Additional providers for the page's injector.
   * @summary Routes declare it as the `page.providers` route-data key; the declared providers are
   * available in the page's injection context through {@link DcfPageComponent.injectProviders}.
   * @type {Provider[]}
   * @default []
   */
  readonly providers = input<Provider[], Provider[] | undefined>([], { transform: (value) => value ?? [] });

  async ngOnInit(): Promise<void> {
    await super.initialize();
    if (!this.size()) {
      this.size.set(ElementSizes.expand);
    }
  }

  /**
   * @description Injects additional providers into the page's injector.
   * @summary Creates an injector with the declared providers and runs the provided logic
   * inside that injection context.
   * @return {void}
   */
  injectProviders(): void {
    const providers = this.providers();
    if (providers.length && this.injector) {
      const customInjector = Injector.create({
        providers,
        parent: this.injector,
      });

      // 4. Executa a lógica usando o runInInjectionContext
      runInInjectionContext(customInjector, () => {
        this.log.for(this.injectProviders).info(`${JSON.stringify(providers)} injected`);
      });
    }
  }

  /**
   * @description Dispatches events re-emitted by the renderer through `listenEvent`.
   * @summary Normal route/model handlers already run in the renderer's model directive and return
   * without bubbling. For events that reach this page, the override passes the page as the optional
   * instance argument to `super.handleEvent`.
   * @param {unknown} evt - Event envelope emitted by the root renderer.
   * @param {DecafRepository<Model>} [repository] - Optional repository for the default submit path.
   * @return {Promise<void>} Resolves when event dispatch completes.
   */
  override async handleEvent(evt: unknown, repository?: DecafRepository<Model>): Promise<void> {
    await super.handleEvent(evt, repository, this);
  }
}
