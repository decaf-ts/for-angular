/**
 * @module lib/components/renderer/testing/fixture-components
 * @description Neutral test instruments for the unified renderer.
 * @summary Throwaway, non-product component shapes used by lib engine isolation tests: none of
 * them claims a production selector (`ngx-decaf-crud-form`, `ngx-decaf-crud-field`,
 * `ngx-decaf-list*`), so production components remain the unconditional owners of their selectors.
 * These are test infrastructure: never exported from the components barrel nor from
 * `public-apis.ts`. Instruments needing a classic `EventEmitter` output or a handler-carrying
 * decorated model are defined inside the spec files that need them.
 */
import {
  ChangeDetectionStrategy,
  Component,
  input,
  ModelSignal,
  model as ngModel,
  output,
  signal,
} from '@angular/core';
import { CrudOperations } from '@decaf-ts/db-decorators';
import { model, Model, required } from '@decaf-ts/decorator-validation';
import { uimodel } from '@decaf-ts/ui-decorators';
import { Dynamic } from '../../../engine/decorators';
import type { RenderDefinition } from '../../../engine/types';
import type { IDcfRenderSession } from '../../../engine/interfaces';
import { DcfRendererComponent } from '../renderer.component';

/**
 * @description Ordinary standalone fixture without {@link DcfBaseDirective}.
 * @summary Proves engine hydration parity for non-Decaf components: declared inputs, a writable
 * signal and a public field are all applied by the engine.
 * @component FixturePlainComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-fixture-plain',
  template: `<div data-testid="plain">
    {{ label() }}:{{ value() }}:{{ operation() }}:{{ extraSignal() }}:{{ publicField }}
    <span data-testid="plain-context">{{ locale() }}:{{ colorScheme() }}:{{ context() }}</span>
  </div>`,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FixturePlainComponent {
  /**
   * @description Declared label input.
   */
  readonly label = input('');

  /**
   * @description Declared model input, exercised by direct-source hydration guard tests: the
   * engine must keep caller-supplied `model` props when the session carries no model.
   */
  readonly model = input<unknown>();

  /**
   * @description Declared value input.
   */
  readonly value = input('');

  /**
   * @description Declared operation input, filled by the engine with the execution operation.
   */
  readonly operation = input<string | undefined>();

  /**
   * @description Declared locale input, filled by inherited global context.
   */
  readonly locale = input<string | undefined>();

  /**
   * @description Declared colorScheme input, filled by inherited global context.
   */
  readonly colorScheme = input<string | undefined>();

  /**
   * @description Declared context input, filled by inherited global context.
   */
  readonly context = input<string | undefined>();

  /**
   * @description Writable signal hydrated by the engine without being a declared input.
   */
  extraSignal = signal<string>('');

  /**
   * @description Public field hydrated by the engine without being a declared input.
   */
  publicField = '';

  /**
   * @description Output emitted by {@link FixturePlainComponent.emit} to exercise engine event bubbling.
   */
  readonly plainEvent = output<unknown>();

  /**
   * @description Emits {@link FixturePlainComponent.plainEvent} so tests can trigger output bubbling.
   * @return {void}
   */
  emit(): void {
    this.plainEvent.emit({ name: 'plain', payload: 'plain-payload' });
  }
}

/**
 * @description Operation-state fixture used to verify operation delivery.
 * @summary Marker component that displays the operation selected by the engine.
 * @component FixtureReadComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-fixture-read',
  template: `<div data-testid="read">read:{{ operation() }}</div>`,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FixtureReadComponent {
  /**
   * @description Declared operation input.
   */
  readonly operation: ModelSignal<CrudOperations | ''> = ngModel<CrudOperations | ''>('');
}

/**
 * @description Neutral container fixture that recursively renders child definitions.
 * @summary Every child goes through `ngx-decaf-renderer` again, so nested trees exercise the same
 * engine pipeline as the root, including operation and override inheritance.
 * @component FixtureNodeComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-fixture-node',
  template: `
    <div data-testid="node" [attr.data-operation]="operation()">
      @for (child of children(); track $index) {
        <ngx-decaf-renderer [definition]="child" [session]="session()" [operation]="operation()" />
      }
    </div>
  `,
  standalone: true,
  imports: [DcfRendererComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FixtureNodeComponent extends FixtureReadComponent {
  /**
   * @description Declared label input, exercising dual-source props merged into the model root.
   */
  readonly label = input('');

  /**
   * @description Child definitions injected by the engine.
   */
  readonly children = input<RenderDefinition[]>([]);

  /**
   * @description Model injected by the engine from the owning session (model-source trees).
   */
  readonly model = input<unknown>();

  /**
   * @description Owning session of the parent tree, forwarded to nested renderers.
   * @summary Injected by the engine on session-aware components so descendants materialize
   * through the same teardown owner as the root.
   */
  readonly session = input<IDcfRenderSession | undefined>();
}

/**
 * @description Neutral leaf fixture.
 * @summary Terminal node of recursive fixture trees; reports its title and operation in the DOM.
 * @component FixtureLeafComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-fixture-leaf',
  template: `<div data-testid="leaf" [attr.data-operation]="operation() ?? ''">
    {{ title() }}<ng-content></ng-content>
  </div>`,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FixtureLeafComponent {
  /**
   * @description Title text displayed by the leaf.
   */
  readonly title = input('');

  /**
   * @description Execution operation delivered to this leaf.
   */
  readonly operation = input<string | undefined>();
}

/**
 * @description Neutral model fixture for model-source rendering tests.
 * @summary Registered under the `fixture-node` default renderer with no child properties.
 */
@uimodel('ngx-decaf-fixture-node')
@model()
export class FixtureModel extends Model {
  /**
   * @description Required plain property.
   */
  @required()
  name!: string;

  constructor(args?: Record<string, unknown>) {
    super(args as never);
  }
}

/**
 * @description Fixture proving a global named `theme` is not forwarded to a component `theme` input.
 * @summary Every library component exposes a public `theme` input; the engine must not set it from
 * globals after the global context key was renamed to `colorScheme`.
 * @component FixtureThemeProbeComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-fixture-theme-probe',
  template: `<span data-testid="theme-probe">{{ theme() ?? '' }}</span>`,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FixtureThemeProbeComponent {
  /** @description Theme override input; must never be populated from engine globals. */
  readonly theme = input<object | undefined>();
}
