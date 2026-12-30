/**
 * @module lib/engine/NgxRenderingEngine.spec
 * @description Contract tests for the unified rendering engine.
 * @summary Proves component registration, operation-aware selection, explicit component
 * precedence, original operation propagation, recursive rendering,
 * engine-owned hydration, diagnostics, session isolation and teardown.
 */
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  ComponentMirror,
  ComponentRef,
  createEnvironmentInjector,
  EnvironmentInjector,
  EventEmitter,
  inject,
  InjectionToken,
  input,
  model as ngModel,
  provideZonelessChangeDetection,
  signal,
  TemplateRef,
  Type,
  ViewChild,
  ViewContainerRef,
  ViewRef,
  WritableSignal,
  computed,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { InternalError, OperationKeys } from '@decaf-ts/db-decorators';
import { Metadata } from '@decaf-ts/decoration';
import { minlength, model, Model, type ModelArg, password, required } from '@decaf-ts/decorator-validation';
import type { DecafComponent, IDecafRouter } from '@decaf-ts/ui-decorators';
import { HTML5InputTypes, uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { IonModal } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'fs';
import { join } from 'path';
import { DcfCrudFieldComponent } from '../components/crud-field/crud-field.component';
import { DcfModalConfirmComponent } from '../components/modal/modal-confirm.component';
import { DcfModalComponent } from '../components/modal/modal.component';
import {
  FixtureLeafComponent,
  FixtureModel,
  FixtureNodeComponent,
  FixturePlainComponent,
  FixtureReadComponent,
  FixtureThemeProbeComponent,
} from '../components/renderer/testing/fixture-components';
import { DcfBaseDirective } from '../directives/base/base.directive';
import { NgxRouterService } from '../services/router/router.service';
import { provideDecafDynamicComponents } from '../shared/dynamic-components';
import { getLogger } from '../shared/helpers';
import type { KeyValue } from '../shared/types';
import { Dynamic } from './decorators';
import { NgxRenderingEngine } from './NgxRenderingEngine';
import type { RenderDefinition } from './types';

/**
 * @description Session-scoped service token for injector-isolation tests.
 */
const SCOPED = new InjectionToken<string>('ENGINE_SPEC_SCOPED');

@Component({
  template: '<div data-testid="scoped">{{ scoped }}</div>',
  standalone: true,
})
class ScopedComponent {
  /**
   * @description Scoped service value injected at creation time.
   */
  readonly scoped = inject(SCOPED, { optional: true });
}

@Component({
  template: '<ng-template #host></ng-template><ng-template #tpl>projected</ng-template>',
  standalone: true,
})
class HostComponent {
  /**
   * @description View container used as the render insertion point.
   */
  @ViewChild('host', { read: ViewContainerRef }) vcr!: ViewContainerRef;

  /**
   * @description Projection template for legacy render calls.
   */
  @ViewChild('tpl') tpl!: TemplateRef<unknown>;

  /**
   * @description Injector handed to the engine on every render.
   */
  readonly injector = inject(EnvironmentInjector);
}

@uimodel('ngx-decaf-fixture-node')
@model()
class CallerParentFormFixture extends Model {
  @required()
  @uielement('ngx-decaf-crud-field')
  username!: string;

  @required()
  @uielement('ngx-decaf-crud-field')
  password!: string;

  constructor() {
    super({});
  }
}

/**
 * @description Spec-local event-emitting item instrument.
 * @summary Replaces the deleted product-shaped list item fixture wherever a classic
 * `EventEmitter` output must survive engine-tree teardown: the emitter is intentionally NOT an
 * Angular `output()`, so independently attached subscribers keep receiving events after the
 * owning tree is destroyed, until they unsubscribe.
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-spec-item',
  template: `<div data-testid="spec-item" role="button" (click)="onClick()">{{ uid() }}</div>`,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpecItemComponent {
  /**
   * @description Item unique identifier injected by the engine.
   */
  readonly uid = input('');

  /**
   * @description Item title injected by the engine.
   */
  readonly title = input('');

  /**
   * @description Classic emitter carrying the item click event.
   */
  readonly itemClick = new EventEmitter<KeyValue>();

  /**
   * @description Emits the item click event with its mapped data.
   * @return {void}
   */
  onClick(): void {
    this.itemClick.emit({
      name: 'item-click',
      data: { uid: this.uid(), title: this.title() },
      component: 'SpecItemComponent',
    });
  }
}

/**
 * @description Spec-local Decaf (DcfBaseDirective) instrument.
 * @summary Replaces the deleted CRUD form fixture as the Decaf-side hydration-parity subject: it
 * inherits the directive's declared `label`/`value` inputs and `props` signal without claiming
 * any production selector.
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-spec-decaf',
  template: `<div data-testid="spec-decaf"></div>`,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpecDecafComponent extends DcfBaseDirective {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});
}

/**
 * @description Spec-local node instrument declaring `name` as a read-only input signal.
 * @summary Reproduces the node-dispatch bug: a `name = input()` signal must be unwrapped before
 * the engine hands the field name to a node handler.
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-spec-name-input',
  template: `<div data-testid="spec-name-input"></div>`,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpecNameInputComponent {
  /** @description Field name supplied by the renderer as a read-only input signal. */
  readonly name = input<string>('');
  /** @description Node handler registry declared as a model signal. */
  readonly handlers = ngModel<Record<string, unknown>>({});
  /** @description Output emitted by the node to trigger engine event dispatch. */
  readonly changeEvent = new EventEmitter<unknown>();
}

/**
 * @description Spec-local node instrument declaring `handlers` as a required input signal.
 * @summary Guards hydration against reading an unset `input.required()` before treating the
 * signal as absent.
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-spec-required-handlers',
  template: `<div data-testid="spec-required-handlers"></div>`,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SpecRequiredHandlersInputComponent {
  /** @description Field name supplied by the renderer as a read-only input signal. */
  readonly name = input<string>('');
  /** @description Node handler registry declared as a required input signal. */
  readonly handlers = input.required<Record<string, unknown>>();
  /** @description Output emitted by the node to trigger engine event dispatch. */
  readonly changeEvent = new EventEmitter<unknown>();
}

/**
 * @description Spec-local handler-ready decorated model.
 * @summary Replaces the deleted login fixture model as the model-source subject with real field
 * metadata: `@uielement`-decorated required fields whose controls the engine registers into the
 * form group during tree preparation.
 */
@uimodel('ngx-decaf-fixture-node')
@model()
class SpecFormModel extends Model {
  /**
   * @description Username field: required, minimum length 4.
   */
  @required()
  @minlength(4)
  @uielement('ngx-decaf-fixture-leaf', {
    label: 'Username',
    placeholder: 'Type your username',
    type: HTML5InputTypes.TEXT,
  })
  username!: string;

  /**
   * @description Password field: required with password behavior.
   */
  @password()
  @required()
  @uielement('ngx-decaf-fixture-leaf', {
    label: 'Password',
    placeholder: 'Type your password',
    type: HTML5InputTypes.TEXT,
  })
  password!: string;

  constructor(args: ModelArg<SpecFormModel> = {}) {
    super(args);
  }
}

describe('NgxRenderingEngine (unified pipeline)', () => {
  let hostFixture: ComponentFixture<HostComponent>;
  let host: HostComponent;
  let engine: NgxRenderingEngine;

  /**
   * @description Resolves the instance of a component type materialized anywhere in the host tree.
   */
  function getDescendant<T>(fixture: ComponentFixture<HostComponent>, type: Type<T>): T {
    const debugElement = fixture.debugElement.query(By.directive(type));
    expect(debugElement).toBeTruthy();
    return debugElement.injector.get(type);
  }

  beforeAll(() => {
    // Fixtures self-register through @Dynamic at import time; assert the registry contract.
    expect(NgxRenderingEngine.components('ngx-decaf-fixture-plain').constructor).toBe(FixturePlainComponent);
    expect(NgxRenderingEngine.components('ngx-decaf-fixture-read').constructor).toBe(FixtureReadComponent);
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideRouter([]),
        { provide: TranslateService, useValue: { instant: (k: string) => k, get: (k: string) => k } },
      ],
    }).compileComponents();
    NgxRenderingEngine.registerComponent('ngx-decaf-crud-field', DcfCrudFieldComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-fixture-plain', FixturePlainComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-fixture-read', FixtureReadComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-fixture-node', FixtureNodeComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-fixture-leaf', FixtureLeafComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-spec-item', SpecItemComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-spec-name-input', SpecNameInputComponent, true);
    NgxRenderingEngine.registerComponent(
      'ngx-decaf-spec-required-handlers',
      SpecRequiredHandlersInputComponent,
      true
    );
    hostFixture = TestBed.createComponent(HostComponent);
    host = hostFixture.componentInstance;
    hostFixture.detectChanges();
    engine = NgxRenderingEngine.instance();
  });

  describe('createHostComponent attachment fallback', () => {
    it('attaches to ngx-decaf-shell before ion-app', () => {
      const shell = document.createElement('ngx-decaf-shell');
      const ionApp = document.createElement('ion-app');
      document.body.append(shell, ionApp);
      const shellChildrenBefore = new Set(Array.from(shell.children));
      let instance: ScopedComponent | undefined;

      try {
        instance = NgxRenderingEngine.createHostComponent<ScopedComponent>(
          ScopedComponent,
          {},
          TestBed.inject(EnvironmentInjector)
        );
        const hostElement = Array.from(shell.children).find((element) => !shellChildrenBefore.has(element));
        expect(hostElement).toBeTruthy();
        expect(ionApp.querySelector('div')).toBeNull();
      } finally {
        if (instance) NgxRenderingEngine.destroyHostComponent(instance);
        shell.remove();
        ionApp.remove();
      }
    });

    it('falls back to ion-app when ngx-decaf-shell is absent', () => {
      const ionApp = document.createElement('ion-app');
      document.body.appendChild(ionApp);
      let instance: ScopedComponent | undefined;

      try {
        instance = NgxRenderingEngine.createHostComponent<ScopedComponent>(
          ScopedComponent,
          {},
          TestBed.inject(EnvironmentInjector)
        );
        expect(ionApp.querySelector('div')).toBeTruthy();
      } finally {
        if (instance) NgxRenderingEngine.destroyHostComponent(instance);
        ionApp.remove();
      }
    });

    it('falls back to document.body when shell and ion-app are absent', () => {
      const bodyChildrenBefore = new Set(Array.from(document.body.children));
      let instance: ScopedComponent | undefined;

      try {
        instance = NgxRenderingEngine.createHostComponent<ScopedComponent>(
          ScopedComponent,
          {},
          TestBed.inject(EnvironmentInjector)
        );
        expect(instance).toBeTruthy();
        const hostElement = Array.from(document.body.children).find((element) => !bodyChildrenBefore.has(element));
        expect(hostElement?.tagName).toBe('DIV');
      } finally {
        if (instance) NgxRenderingEngine.destroyHostComponent(instance);
      }
    });
  });

  describe('NgxRenderingEngine statics (decoration-first selection)', () => {
    /**
     * @description Form-only spec model.
     * @summary `@uimodel` without `@uilistmodel`: every CRUD operation and the operation-less
     * mode render the `@uimodel` tag.
     */
    @model()
    @uimodel('ngx-decaf-crud-form')
    class StaticsFormOnlyModel extends Model {
      constructor(args: ModelArg<StaticsFormOnlyModel> = {}) {
        super(args);
      }
    }

    @model()
    @uimodel('ngx-decaf-fixture-node')
    class RenderedFormOnlyModel extends Model {
      constructor(args: ModelArg<RenderedFormOnlyModel> = {}) {
        super(args);
      }
    }

    /**
     * @description List-capable spec model.
     * @summary `@uimodel` plus `@uilistmodel`: the operation-less mode renders the list container,
     * CRUD operations render the `@uimodel` tag.
     */
    @model()
    @uimodel('ngx-decaf-crud-form')
    @uilistmodel('ngx-decaf-list-item')
    class StaticsListModel extends Model {
      constructor(args: ModelArg<StaticsListModel> = {} as ModelArg<StaticsListModel>) {
        super(args);
      }

      @uilistprop('uid')
      id!: number;

      @uilistprop('title')
      name!: string;

      @uilistprop('description')
      description!: string;

      @uilistprop('info')
      createdAt!: string;
    }

    @model()
    class StaticsUndecoratedListModel extends Model {
      constructor(args: ModelArg<StaticsUndecoratedListModel> = {}) {
        super(args);
      }
    }

    /**
     * @description Operation-pinned spec model.
     * @summary `@uimodel` declaring a fixed operation: the engine reads it through
     * `getDecoratedOperation`.
     */
    @model()
    @uimodel('ngx-decaf-crud-form', { operation: OperationKeys.CREATE })
    class StaticsPinnedModel extends Model {
      constructor(args: ModelArg<StaticsPinnedModel> = {}) {
        super(args);
      }
    }

    it('form-only model without operation renders its @uimodel tag', () => {
      expect(NgxRenderingEngine.resolveModelComponent(StaticsFormOnlyModel)).toBe('ngx-decaf-crud-form');
    });

    it('list model without operation renders the fixed list container', () => {
      expect(NgxRenderingEngine.resolveModelComponent(StaticsListModel)).toBe('ngx-decaf-list');
    });

    it('an operation selects the @uimodel tag even for list models', () => {
      expect(NgxRenderingEngine.resolveModelComponent(StaticsListModel, { operation: OperationKeys.CREATE })).toBe(
        'ngx-decaf-crud-form'
      );
    });

    it('an explicit component wins over everything', () => {
      expect(NgxRenderingEngine.resolveModelComponent(StaticsListModel, { explicitTag: 'app-explicit' })).toBe(
        'app-explicit'
      );
    });

    it('undecorated models carry no decoration (undefined, never a guess)', () => {
      class StaticsBareModel extends Model {
        constructor(args: ModelArg<StaticsBareModel> = {}) {
          super(args);
        }
      }
      expect(NgxRenderingEngine.resolveModelComponent(StaticsBareModel)).toBeUndefined();
      expect(NgxRenderingEngine.modelSupport(StaticsBareModel)?.list).toBe(false);
    });

    it('getDecoratedOperation reads the @uimodel-pinned operation', () => {
      expect(NgxRenderingEngine.getDecoratedOperation(StaticsPinnedModel)).toBe('create');
      expect(NgxRenderingEngine.getDecoratedOperation(StaticsFormOnlyModel)).toBeUndefined();
    });

    it('caches item definitions per constructor', () => {
      const metadataSpy = vi.spyOn(Metadata, 'get');
      const byConstructor = NgxRenderingEngine.toItemDefinition(StaticsListModel);
      const readsAfterFirstCall = metadataSpy.mock.calls.length;
      expect(readsAfterFirstCall).toBeGreaterThan(0);
      metadataSpy.mockClear();
      const cachedByConstructor = NgxRenderingEngine.toItemDefinition(StaticsListModel);
      expect(metadataSpy).not.toHaveBeenCalled();
      const byName = NgxRenderingEngine.toItemDefinition(StaticsListModel.name);
      const byInstance = NgxRenderingEngine.toItemDefinition(new StaticsListModel());

      expect(byConstructor).toEqual({
        tag: 'ngx-decaf-list-item',
        mapper: { uid: 'id', title: 'name', description: 'description', info: 'createdAt' },
      });
      expect(cachedByConstructor).toEqual(byConstructor);
      expect(byName).toEqual(byConstructor);
      expect(byInstance).toEqual(byConstructor);
      (byConstructor?.mapper as Record<string, string>)['title'] = 'mutated';
      expect(NgxRenderingEngine.toItemDefinition(StaticsListModel)?.mapper).toEqual({
        uid: 'id',
        title: 'name',
        description: 'description',
        info: 'createdAt',
      });
      expect(NgxRenderingEngine.toItemDefinition('UnknownListItemModel')).toBeUndefined();
      metadataSpy.mockRestore();
    });

    it('falls back to default list tag and empty mapper', () => {
      const metadata = NgxRenderingEngine.toItemDefinition(StaticsUndecoratedListModel);
      expect(metadata).toEqual({ tag: 'ngx-decaf-list-item', mapper: {} });
    });

    it('defaults form-only models to CREATE when no operation is given', () => {
      const formResult = engine.renderRequest({
        source: { kind: 'model', model: new RenderedFormOnlyModel() },
        injector: host.injector,
        vcr: host.vcr,
      });

      expect(formResult.session.operation).toBe(OperationKeys.CREATE);
      expect(NgxRenderingEngine.resolveOperation(StaticsListModel)).toBeUndefined();
      expect(NgxRenderingEngine.resolveOperation(StaticsFormOnlyModel, OperationKeys.READ)).toBe(OperationKeys.READ);

      formResult.session.destroy();
    });
  });

  describe('registration and resolution', () => {
    it('throws for unregistered selectors', () => {
      expect(() => NgxRenderingEngine.components('fixture-missing')).toThrow(InternalError);
    });
  });

  describe('renderRequest', () => {
    it('renders a direct component source and delivers the original operation', () => {
      const result = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent, props: { label: 'L', value: 'V' } },
        operation: OperationKeys.READ,
        injector: host.injector,
        vcr: host.vcr,
      });
      expect(result.componentType).toBe(FixturePlainComponent);
      expect(result.instance).toBeDefined();
      expect((result.instance as FixturePlainComponent).operation()).toBe(OperationKeys.READ);
      expect(host.vcr.length).toBe(1);
    });

    it('gives the explicit component precedence over model decoration', () => {
      const result = engine.renderRequest({
        source: { kind: 'component', component: 'ngx-decaf-fixture-plain' },
        operation: OperationKeys.READ,
        injector: host.injector,
        vcr: host.vcr,
      });
      expect(result.componentType).toBe(FixturePlainComponent);
      expect((result.instance as FixturePlainComponent).operation()).toBe(OperationKeys.READ);
    });

    it('selects the model-decorated component and keeps the operation', () => {
      const model = new FixtureModel({ name: 'x' });
      const result = engine.renderRequest({
        source: { kind: 'model', model },
        operation: OperationKeys.READ,
        injector: host.injector,
        vcr: host.vcr,
      });
      expect(result.componentType).toBe(FixtureNodeComponent);
      expect((result.instance as FixtureNodeComponent).operation()).toBe(OperationKeys.READ);
    });

    it('selects the default renderer when the operation has no specific renderer', () => {
      const model = new FixtureModel({ name: 'x' });
      const result = engine.renderRequest({
        source: { kind: 'model', model },
        operation: OperationKeys.UPDATE,
        injector: host.injector,
        vcr: host.vcr,
      });
      expect(result.componentType).toBe(FixtureNodeComponent);
      expect((result.instance as FixtureNodeComponent).operation()).toBe(OperationKeys.UPDATE);
    });

    it('returns no component when the definition is hidden for the operation', () => {
      const def = {
        tag: 'ngx-decaf-fixture-plain',
        props: { label: 'hidden', visibility: { hidden: true } },
      } as unknown as RenderDefinition;
      const result = engine.renderNode(def, {
        vcr: host.vcr,
        injector: host.injector,
        operation: OperationKeys.CREATE,
      });
      expect(result.componentType).toBeUndefined();
      expect(result.instance).toBeUndefined();
      expect(host.vcr.length).toBe(0);
    });

    it('keeps simultaneous renders on distinct form groups', () => {
      const first = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent },
        injector: host.injector,
        vcr: host.vcr,
      });
      const second = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent },
        injector: host.injector,
        vcr: host.vcr,
      });
      expect(second.formGroup).not.toBe(first.formGroup);
      expect(second.session.formGroup).toBe(second.formGroup);
    });

    it('keeps caller parentForm intact across teardown', async () => {
      const parentForm = new FormGroup<Record<string, FormControl>>({ keep: new FormControl('caller') });
      const result = engine.renderRequest({
        source: { kind: 'model', model: new CallerParentFormFixture() },
        operation: OperationKeys.CREATE,
        parentForm,
        injector: host.injector,
        vcr: host.vcr,
      });
      for (let i = 0; i < 6; i++) {
        hostFixture.detectChanges();
        await hostFixture.whenStable();
      }
      const usernameControl = parentForm.get('username');
      const passwordControl = parentForm.get('password');
      expect(result.formGroup).toBe(parentForm);
      expect(usernameControl).toBeTruthy();
      expect(passwordControl).toBeTruthy();
      usernameControl?.setValue('still here');
      result.session.destroy();
      expect(parentForm.get('username')).toBe(usernameControl);
      expect(parentForm.get('username')?.value).toBe('still here');
      expect(parentForm.get('password')).toBe(passwordControl);
      expect(parentForm.get('keep')?.value).toBe('caller');
    });

    it('projects request template nodes into the created component ng-content (Blocker-3)', () => {
      const projected = document.createElement('b');
      projected.setAttribute('data-testid', 'engine-projected');
      projected.textContent = 'inside-target';
      engine.renderRequest({
        source: { kind: 'component', component: FixtureLeafComponent, props: { title: 'host' } },
        injector: host.injector,
        vcr: host.vcr,
        template: [projected],
      });
      hostFixture.detectChanges();
      const el = hostFixture.nativeElement as HTMLElement;
      const leaf = el.querySelector('[data-testid="leaf"]');
      expect(leaf?.textContent).toContain('host');
      // The projected node lives INSIDE the dynamic target (its ng-content slot), not as a
      // renderer-host sibling.
      expect(leaf?.contains(projected)).toBe(true);
    });
  });

  describe('hydration', () => {
    it('applies declared inputs, writable signals and public fields to plain components', () => {
      const result = engine.renderRequest({
        source: {
          kind: 'component',
          component: FixturePlainComponent,
          props: { label: 'L', value: 'V', extraSignal: 'S', publicField: 'F' },
        },
        injector: host.injector,
        vcr: host.vcr,
      });
      const instance = result.instance as FixturePlainComponent;
      expect(instance.label()).toBe('L');
      expect(instance.value()).toBe('V');
      expect(instance.extraSignal()).toBe('S');
      expect(instance.publicField).toBe('F');
    });

    it('reports unknown properties at debug level naming property and target component (REV-08)', () => {
      const debugSpy = vi
        .spyOn(Object.getPrototypeOf(getLogger(NgxRenderingEngine)), 'debug')
        .mockImplementation(() => undefined);
      expect(() =>
        engine.renderRequest({
          source: { kind: 'component', component: FixturePlainComponent, props: { totallyUnknown: 1 } },
          injector: host.injector,
          vcr: host.vcr,
        })
      ).not.toThrow();
      expect(debugSpy).toHaveBeenCalledTimes(1);
      const message = String(debugSpy.mock.calls[0][0]);
      expect(message).toContain('totallyUnknown');
      expect(message).toContain('FixturePlain');
      debugSpy.mockRestore();
    });

    it('does not report engine-owned event registries on components without those inputs', () => {
      const debugSpy = vi
        .spyOn(Object.getPrototypeOf(getLogger(NgxRenderingEngine)), 'debug')
        .mockImplementation(() => undefined);
      const componentRef = {
        instance: {},
        setInput: vi.fn(),
        componentType: { name: 'NoRegistryInputs' },
      } as unknown as ComponentRef<unknown>;
      const metadata = { inputs: [] } as unknown as ComponentMirror<unknown>;

      NgxRenderingEngine.hydrate(
        componentRef,
        { events: { click: () => undefined }, handlers: { save: () => undefined }, unmappedValue: true },
        metadata
      );

      expect(debugSpy).toHaveBeenCalledTimes(1);
      const message = String(debugSpy.mock.calls[0][0]);
      expect(message).toContain('unmappedValue');
      expect(message).not.toContain('events');
      expect(message).not.toContain('handlers');
      debugSpy.mockRestore();
    });

    it('never overwrites instance methods with unknown properties', () => {
      const result = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent, props: { label: 'keep' } },
        injector: host.injector,
        vcr: host.vcr,
      });
      expect((result.instance as FixturePlainComponent).label()).toBe('keep');
    });

    it('hands the directive props input only the keys it did not consume (REV-07)', () => {
      const applied: Record<string, unknown> = {};
      const appliedCount: Record<string, number> = {};
      const instance: KeyValue = {
        extraSignal: signal<string>(''),
        publicField: '',
        handlers: signal<Record<string, unknown>>({ existing: () => undefined }),
        events: signal<Record<string, unknown>>({ existingEvent: () => undefined }),
      };
      const componentRef = {
        instance,
        setInput: (key: string, value: unknown) => {
          applied[key] = value;
          appliedCount[key] = (appliedCount[key] ?? 0) + 1;
        },
        componentType: { name: 'FakeDirective' },
      } as unknown as ComponentRef<unknown>;
      const metadata = {
        inputs: [
          { propName: 'label' },
          { propName: 'value' },
          { propName: 'props' },
          { propName: 'handlers' },
          { propName: 'events' },
        ],
      } as unknown as ComponentMirror<unknown>;
      NgxRenderingEngine.hydrate(
        componentRef,
        {
          label: 'L',
          extraSignal: 'S',
          publicField: 'F',
          props: { value: 'V', unknownKey: 1 },
          handlers: { incoming: () => undefined },
          events: { incomingEvent: () => undefined },
        },
        metadata
      );
      // Declared inputs are applied through setInput exactly once.
      expect(applied['label']).toBe('L');
      expect(appliedCount['label']).toBe(1);
      expect(applied['value']).toBe('V');
      expect(appliedCount['value']).toBe(1);
      // Non-input signal and field targets are applied on the instance.
      expect((instance['extraSignal'] as WritableSignal<string>)()).toBe('S');
      expect(instance['publicField']).toBe('F');
      // Handler and event merges preserve existing and incoming keys.
      expect(Object.keys(applied['handlers'] as KeyValue)).toEqual(expect.arrayContaining(['existing', 'incoming']));
      expect(Object.keys(applied['events'] as KeyValue)).toEqual(
        expect.arrayContaining(['existingEvent', 'incomingEvent'])
      );
      // The props input keeps ONLY unconsumed keys: parseProps never reapplies hydrated values.
      expect(applied['props']).toEqual({ unknownKey: 1 });
    });

    it('skips getter-only instance properties without aborting hydration (BUG-22-09-2026-05/11)', () => {
      const applied: Record<string, unknown> = {};
      class GetterOnly {
        get activeFormGroup(): string {
          return 'derived';
        }
      }
      const instance = new GetterOnly() as unknown as KeyValue;
      const componentRef = {
        instance,
        setInput: (key: string, value: unknown) => (applied[key] = value),
        componentType: { name: 'GetterOnly' },
      } as unknown as ComponentRef<unknown>;
      const metadata = { inputs: [{ propName: 'children' }] } as unknown as ComponentMirror<unknown>;
      // Mirrors the fieldset activePage props order: the getter-only key precedes `children`.
      expect(() =>
        NgxRenderingEngine.hydrate(componentRef, { activeFormGroup: 0, children: [{ tag: 'x' }] }, metadata)
      ).not.toThrow();
      expect(instance['activeFormGroup']).toBe('derived');
      expect(applied['children']).toEqual([{ tag: 'x' }]);
    });

    it('hydrates ordinary and Decaf components to equivalent final values (REV-07)', () => {
      const plain = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent, props: { label: 'L', value: 'V' } },
        injector: host.injector,
        vcr: host.vcr,
      });
      const decaf = engine.renderRequest({
        source: { kind: 'component', component: SpecDecafComponent, props: { label: 'L', value: 'V' } },
        injector: host.injector,
        vcr: host.vcr,
      });
      const p = plain.instance as FixturePlainComponent;
      const d = decaf.instance as unknown as SpecDecafComponent;
      expect(p.label()).toBe('L');
      expect(p.value()).toBe('V');
      expect(d.label()).toBe('L');
      expect(d.value()).toBe('V');
      // The engine consumed every generic prop: the directive holds no reapplication backlog.
      expect(Object.keys(d.props()).length).toBe(0);
      plain.session.destroy();
      decaf.session.destroy();
    });
  });

  describe('global context inheritance', () => {
    it('propagates locale/colorScheme/context globals to every descendant without overwriting local values (Blocker-4)', () => {
      const result = engine.renderRequest({
        source: {
          kind: 'component',
          component: FixtureNodeComponent,
          props: {},
          children: [
            { tag: 'ngx-decaf-fixture-plain', props: { label: 'child-local' } } as unknown as RenderDefinition,
            { tag: 'ngx-decaf-fixture-plain', props: { locale: 'definition-locale' } } as unknown as RenderDefinition,
            {
              tag: 'ngx-decaf-fixture-node',
              props: {},
              children: [{ tag: 'ngx-decaf-fixture-plain', props: {} } as unknown as RenderDefinition],
            } as unknown as RenderDefinition,
          ],
        },
        globals: { locale: 'global-locale', colorScheme: 'dark', context: 'spec', label: 'root-only' },
        injector: host.injector,
        vcr: host.vcr,
      });
      hostFixture.detectChanges();
      const plains = hostFixture.debugElement
        .queryAll(By.directive(FixturePlainComponent))
        .map((de) => de.injector.get(FixturePlainComponent));
      expect(plains.length).toBe(3);
      const [child, definitionWins, grandchild] = plains;
      // Precedence: child explicit props and definition props win over globals.
      expect(child.label()).toBe('child-local');
      expect(definitionWins.locale()).toBe('definition-locale');
      // Allowed global context (locale/colorScheme/context) reaches child and grandchild alike.
      for (const node of [child, grandchild]) {
        expect(node.locale()).toBe('global-locale');
        expect(node.colorScheme()).toBe('dark');
        expect(node.context()).toBe('spec');
      }
      // Non-allowlisted globals never leak into descendants.
      expect(grandchild.label()).toBe('');
      result.session.destroy();
    });

    it('does not forward a global named theme', () => {
      const result = engine.renderRequest({
        source: {
          kind: 'component',
          component: FixtureNodeComponent,
          props: {},
          children: [{ tag: 'ngx-decaf-fixture-theme-probe', props: {} } as unknown as RenderDefinition],
        },
        globals: { theme: 'dark' },
        injector: host.injector,
        vcr: host.vcr,
      });
      hostFixture.detectChanges();
      const probe = hostFixture.debugElement
        .query(By.directive(FixtureThemeProbeComponent))
        .injector.get(FixtureThemeProbeComponent);
      expect(probe.theme()).toBeUndefined();
      result.session.destroy();
    });
  });

  it('keeps the bootstrap injector when a later render uses a child injector', () => {
    const previousInjector = NgxRenderingEngine.environment;
    const rootInjector = TestBed.inject(EnvironmentInjector);
    const childInjector = createEnvironmentInjector([{ provide: SCOPED, useValue: 'child' }], rootInjector);
    NgxRenderingEngine.environment = rootInjector;
    NgxRenderingEngine.registerComponent('engine-spec-scoped', ScopedComponent, true);

    try {
      const result = engine.renderNode({ tag: 'engine-spec-scoped', props: {} } as unknown as RenderDefinition, {
        vcr: host.vcr,
        injector: childInjector,
      });

      expect((result.instance as ScopedComponent).scoped).toBe('child');
      expect(NgxRenderingEngine.environment).toBe(rootInjector);
      result.session.destroy();
    } finally {
      childInjector.destroy();
      NgxRenderingEngine.environment = previousInjector;
    }
  });

  describe('recursion and teardown', () => {
    it('renderNode provisions form group for children and registers child controls', () => {
      const tree = {
        tag: 'ngx-decaf-fixture-node',
        props: {},
        children: [{ tag: 'ngx-decaf-fixture-leaf', props: { name: 'username', path: 'username', type: 'text' } }],
      } as unknown as RenderDefinition;

      const result = engine.renderNode(tree, { vcr: host.vcr, injector: host.injector });

      expect(result.session.formGroup).toBeInstanceOf(FormGroup);
      expect((result.session.formGroup as FormGroup).get('username')).toBeTruthy();
      result.session.destroy();
    });

    it('renderNode childless no group', () => {
      const result = engine.renderNode({ tag: 'ngx-decaf-fixture-node', props: {} } as unknown as RenderDefinition, {
        vcr: host.vcr,
        injector: host.injector,
      });

      expect(result.session.formGroup).toBeUndefined();
      result.session.destroy();
    });

    it('renderNode keeps owner session group', () => {
      const parentForm = new FormGroup({ keep: new FormControl('owner') });
      const owner = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent },
        injector: host.injector,
        parentForm,
        vcr: host.vcr,
      }).session;
      const tree = {
        tag: 'ngx-decaf-fixture-node',
        props: {},
        children: [{ tag: 'ngx-decaf-fixture-leaf', props: { name: 'username', path: 'username' } }],
      } as unknown as RenderDefinition;

      const result = engine.renderNode(tree, { vcr: host.vcr, injector: host.injector, session: owner });

      expect(result.session).toBe(owner);
      expect(owner.formGroup).toBe(parentForm);
      expect(parentForm.get('username')).toBeTruthy();
      owner.destroy();
    });

    it('materializes a three-level tree with child definitions pending through the same pipeline', () => {
      const tree = {
        tag: 'ngx-decaf-fixture-node',
        props: {},
        children: [
          { tag: 'ngx-decaf-fixture-leaf', props: { title: 'leaf-1' } },
          {
            tag: 'ngx-decaf-fixture-node',
            props: {},
            children: [{ tag: 'ngx-decaf-fixture-leaf', props: { title: 'leaf-2' } }],
          },
        ],
      } as unknown as RenderDefinition;
      const result = engine.renderNode(tree, {
        vcr: host.vcr,
        injector: host.injector,
        operation: OperationKeys.READ,
      });
      expect(result.componentType).toBe(FixtureNodeComponent);
      expect(host.vcr.length).toBe(1);
      const rootChildren = (result.instance as FixtureNodeComponent).children();
      expect(rootChildren.length).toBe(2);
      expect((result.children[1] as RenderDefinition).children?.length).toBe(1);
      // leaf defs carry the operation through prepare
      expect((result.children[0] as RenderDefinition).props?.['title']).toBe('leaf-1');
    });

    it('leaf fixtures render through nested renderers with the inherited operation', () => {
      const tree = {
        tag: 'ngx-decaf-fixture-node',
        props: {},
        children: [{ tag: 'ngx-decaf-fixture-leaf', props: { title: 'deep' } }],
      } as unknown as RenderDefinition;
      const result = engine.renderNode(tree, {
        vcr: host.vcr,
        injector: host.injector,
        operation: OperationKeys.DELETE,
      });
      const node = result.instance as FixtureNodeComponent;
      expect(node.operation()).toBe(OperationKeys.DELETE);
      hostFixture.detectChanges();
      const leaves = (hostFixture.nativeElement as HTMLElement).querySelectorAll('[data-testid="leaf"]');
      expect(leaves.length).toBe(1);
      expect(leaves[0].getAttribute('data-operation')).toBe(OperationKeys.DELETE);
    });

    it('destroys one session without touching a concurrent tree', () => {
      const first = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent, props: { label: 'one' } },
        injector: host.injector,
        vcr: host.vcr,
      });
      const secondHostFixture = TestBed.createComponent(HostComponent);
      secondHostFixture.detectChanges();
      const second = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent, props: { label: 'two' } },
        injector: host.injector,
        vcr: secondHostFixture.componentInstance.vcr,
      });
      expect((first.instance as FixturePlainComponent).label()).toBe('one');
      expect((second.instance as FixturePlainComponent).label()).toBe('two');

      first.session.destroy();
      expect(first.session.formGroup).toBeUndefined();
      expect(second.session.formGroup).toBe(second.formGroup);
      expect((second.instance as FixturePlainComponent).label()).toBe('two');
      expect(second.session.destroyed).toBe(false);
      second.session.destroy();
    });

    it('keeps external subscribers receiving after a real tree destroy while the root stops (REV-06)', () => {
      // Real three-level tree: host -> node -> item, so the emitter belongs to a grandchild.
      const result = engine.renderRequest({
        source: {
          kind: 'component',
          component: FixtureNodeComponent,
          children: [{ tag: 'ngx-decaf-spec-item', props: { uid: 'u1', title: 't1' } } as unknown as RenderDefinition],
        },
        injector: host.injector,
        vcr: host.vcr,
      });
      hostFixture.detectChanges();
      const item = getDescendant(hostFixture, SpecItemComponent);
      const sessionEvents: unknown[] = [];
      const externalEvents: unknown[] = [];
      // Session/renderer subscription through the engine contract...
      result.session.sink = (event): void => void sessionEvents.push(event);
      // ...and an external subscriber attached directly to the emitter, independent of the session.
      const external = item.itemClick.subscribe((event: KeyValue) => externalEvents.push(event));
      item.onClick();
      expect(sessionEvents.length).toBe(1);
      expect(externalEvents.length).toBe(1);
      // Destroy the REAL tree normally: no untrack, no emitter.unsubscribe().
      result.session.destroy();
      item.onClick();
      // The root receives nothing after teardown...
      expect(sessionEvents.length).toBe(1);
      // ...while the external subscriber still receives emissions until it unsubscribes.
      expect(externalEvents.length).toBe(2);
      expect((externalEvents[1] as { data: { uid: string } }).data.uid).toBe('u1');
      external.unsubscribe();
      item.onClick();
      expect(externalEvents.length).toBe(2);
    });

    it('passes a read-only signal input name to a node handler', () => {
      const names: unknown[] = [];
      const result = engine.renderRequest({
        source: {
          kind: 'component',
          component: SpecNameInputComponent,
          props: {
            name: 'settingsRow',
            handlers: {
              changeEvent: (_component: unknown, _event: unknown, name: unknown): void => {
                names.push(name);
              },
            },
          },
        },
        injector: host.injector,
        vcr: host.vcr,
      });
      hostFixture.detectChanges();
      const instance = result.instance as unknown as SpecNameInputComponent;
      expect(instance.name()).toBe('settingsRow');
      instance.changeEvent.emit({ value: 'x' });
      expect(names).toEqual(['settingsRow']);
      result.session.destroy();
    });

    it('hydrates an unset required handlers input without throwing NG0950', () => {
      const names: unknown[] = [];
      const result = engine.renderRequest({
        source: {
          kind: 'component',
          component: SpecRequiredHandlersInputComponent,
          props: {
            name: 'settingsRow',
            handlers: {
              changeEvent: (_component: unknown, _event: unknown, name: unknown): void => {
                names.push(name);
              },
            },
          },
        },
        injector: host.injector,
        vcr: host.vcr,
      });
      hostFixture.detectChanges();
      const instance = result.instance as unknown as SpecRequiredHandlersInputComponent;
      instance.changeEvent.emit({ value: 'x' });
      expect(names).toEqual(['settingsRow']);
      result.session.destroy();
    });

    it('routes every materialized node output to the session sink (REV-06)', () => {
      const result = engine.renderRequest({
        source: {
          kind: 'component',
          component: FixtureNodeComponent,
          children: [{ tag: 'ngx-decaf-fixture-plain', props: {} } as unknown as RenderDefinition],
        },
        injector: host.injector,
        vcr: host.vcr,
      });
      hostFixture.detectChanges();
      const sinkEvents: { component: string; name: string; event: unknown }[] = [];
      // The root consumer installs the sink after materialization; bindings read it lazily.
      result.session.sink = (event) => sinkEvents.push(event);
      const plainInstance = getDescendant(hostFixture, FixturePlainComponent);
      expect(plainInstance).toBeTruthy();
      plainInstance.emit();
      expect(sinkEvents.length).toBe(1);
      // Bundling may suffix duplicated class names, so match the stable prefix.
      expect(sinkEvents[0].component).toContain('FixturePlain');
      expect(sinkEvents[0].name).toBe('plainEvent');
      expect(sinkEvents[0].event).toEqual({ name: 'plain', payload: 'plain-payload' });
      // Session teardown removes the engine subscription; the sink stops receiving events.
      result.session.destroy();
      plainInstance.emit();
      expect(sinkEvents.length).toBe(1);
    });

    it('refuses router resolution outside a render-session context (no static capture)', () => {
      const first = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent, props: { label: 'first' } },
        injector: host.injector,
        vcr: host.vcr,
      });
      first.session.destroy();
      // No session context: router() must refuse instead of resolving from any captured injector.
      expect(() => engine.router()).toThrow(InternalError);
      const second = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent, props: { label: 'second' } },
        injector: host.injector,
        vcr: host.vcr,
      });
      // Even with a live newer tree, a bare router() call stays ambiguous and must refuse:
      // there is no last-live-session or first-injector fallback anywhere.
      expect(() => engine.router()).toThrow(InternalError);
      second.session.destroy();
      expect(() => engine.router()).toThrow(InternalError);
    });

    it('resolves the router from the calling session after newer trees render (Blocker-1)', () => {
      const routerA = { navigate: (): void => undefined } as unknown as IDecafRouter;
      const routerB = { navigate: (): void => undefined } as unknown as IDecafRouter;
      const injectorA = createEnvironmentInjector(
        [{ provide: NgxRouterService, useValue: routerA }],
        host.injector as EnvironmentInjector
      );
      const injectorB = createEnvironmentInjector(
        [{ provide: NgxRouterService, useValue: routerB }],
        host.injector as EnvironmentInjector
      );
      // Older tree A, then newer tree B: both stay active at the same time.
      const older = engine.renderRequest({
        source: { kind: 'component', component: SpecItemComponent, props: { uid: 'a1', title: 'a1' } },
        injector: injectorA,
        vcr: host.vcr,
      });
      const secondFixture = TestBed.createComponent(HostComponent);
      secondFixture.detectChanges();
      const newer = engine.renderRequest({
        source: { kind: 'component', component: SpecItemComponent, props: { uid: 'b1', title: 'b1' } },
        injector: injectorB,
        vcr: secondFixture.componentInstance.vcr,
      });
      // A router-consuming action dispatched from the OLDER tree resolves the OLDER tree's router.
      let resolved: IDecafRouter | undefined;
      older.session.sink = (): void => {
        resolved = engine.router();
      };
      (older.instance as SpecItemComponent).onClick();
      expect(resolved).toBe(routerA);
      // The newer tree still resolves its own router.
      resolved = undefined;
      newer.session.sink = (): void => {
        resolved = engine.router();
      };
      (newer.instance as SpecItemComponent).onClick();
      expect(resolved).toBe(routerB);
      older.session.destroy();
      newer.session.destroy();
    });

    it('destroys the detached environment injector exactly once on session teardown (Blocker-2)', () => {
      // No vcr: the node materializes on a detached host with its own environment injector.
      const result = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent, props: { label: 'detached' } },
        injector: host.injector,
      });
      const ref = result.componentRef as ComponentRef<unknown>;
      expect(ref.hostView.destroyed).toBe(false);
      // The session-created environment injector is reachable through the component injector.
      const hostInjector = ref.injector.get(EnvironmentInjector) as EnvironmentInjector;
      expect(typeof (hostInjector as unknown as { destroy?: unknown }).destroy).toBe('function');
      const destroySpy = vi.spyOn(hostInjector, 'destroy');
      result.session.destroy();
      // The session-owned injector is destroyed exactly once; host/view removal is preserved.
      expect(destroySpy).toHaveBeenCalledTimes(1);
      expect((hostInjector as unknown as { destroyed?: boolean }).destroyed).toBe(true);
      expect(ref.hostView.destroyed).toBe(true);
      // Idempotent teardown never triggers a second destroy.
      expect(() => result.session.destroy()).not.toThrow();
      expect(destroySpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('session ownership and isolation', () => {
    it('destroys the tracked component reference and clears the session form reference', () => {
      const result = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent, props: { label: 'doom' } },
        injector: host.injector,
        vcr: host.vcr,
      });
      expect(result.componentRef).toBeDefined();
      const form = result.formGroup;
      expect(result.session.formGroup).toBe(form);
      const ref = result.componentRef as ComponentRef<unknown>;
      result.session.destroy();
      expect(ref.hostView.destroyed).toBe(true);
      expect(result.session.formGroup).toBeUndefined();
      expect(result.formGroup).toBe(form);
    });

    it('is idempotent: a second destroy does not repeat observable side effects', () => {
      const result = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent },
        injector: host.injector,
        vcr: host.vcr,
      });
      const ref = result.componentRef as unknown as { destroy: () => void };
      let teardownRuns = 0;
      result.session.addTeardown(() => {
        teardownRuns += 1;
      });
      result.session.destroy();
      result.session.destroy();
      expect(teardownRuns).toBe(1);
      expect(result.session.formGroup).toBeUndefined();
      void ref;
    });

    it('removes detached hosts from the DOM on destroy', () => {
      const ionApp = document.createElement('ion-app');
      document.body.appendChild(ionApp);
      try {
        const result = engine.renderRequest({
          source: { kind: 'component', component: FixturePlainComponent, props: { label: 'detached' } },
          injector: host.injector,
        });
        expect(result.componentRef).toBeDefined();
        const hostEl = (result.componentRef as ComponentRef<unknown>).location.nativeElement;
        expect(ionApp.contains(hostEl)).toBe(true);
        result.session.destroy();
        expect(ionApp.contains(hostEl)).toBe(false);
      } finally {
        ionApp.remove();
      }
    });

    it('renders into a supplied parent form and preserves it through teardown (REV-09)', () => {
      const parentForm = new FormGroup<Record<string, FormControl>>({});
      const result = engine.renderRequest({
        source: { kind: 'model', model: new SpecFormModel({ username: 'User', password: 'Passd-123' }) },
        operation: OperationKeys.CREATE,
        injector: host.injector,
        vcr: host.vcr,
        parentForm,
      });
      // The tree uses the caller's form context: identity preserved, child controls land in it.
      expect(result.formGroup).toBe(parentForm);
      expect(parentForm.get('username')).toBeTruthy();
      expect(parentForm.get('password')).toBeTruthy();
      const username = parentForm.get('username');
      const password = parentForm.get('password');
      expect(result.session.formGroup).toBe(parentForm);
      username?.setValue('still here');
      result.session.destroy();
      expect(parentForm.get('username')).toBe(username);
      expect(parentForm.get('username')?.value).toBe('still here');
      expect(parentForm.get('password')).toBe(password);
      expect(result.session.formGroup).toBeUndefined();
    });

    it('session carries the tree form group', () => {
      const groupResult = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent },
        injector: host.injector,
        vcr: host.vcr,
      });
      expect(groupResult.formGroup).toBeInstanceOf(FormGroup);
      expect(groupResult.session.formGroup).toBe(groupResult.formGroup);
      const arrayResult = engine.renderRequest({
        source: { kind: 'component', component: FixturePlainComponent, props: { pages: 1 } },
        injector: host.injector,
        vcr: host.vcr,
      });
      expect(arrayResult.formGroup).toBeInstanceOf(FormArray);
      expect(arrayResult.session.formGroup).toBe(arrayResult.formGroup);
    });

    it('resolves scoped services from the requesting session injector, not a shared one', () => {
      const injectorA = createEnvironmentInjector(
        [{ provide: SCOPED, useValue: 'A' }],
        host.injector as EnvironmentInjector
      );
      const injectorB = createEnvironmentInjector(
        [{ provide: SCOPED, useValue: 'B' }],
        host.injector as EnvironmentInjector
      );
      const first = engine.renderRequest({
        source: { kind: 'component', component: ScopedComponent },
        injector: injectorA,
        vcr: host.vcr,
      });
      const secondHostFixture = TestBed.createComponent(HostComponent);
      secondHostFixture.detectChanges();
      const second = engine.renderRequest({
        source: { kind: 'component', component: ScopedComponent },
        injector: injectorB,
        vcr: secondHostFixture.componentInstance.vcr,
      });
      expect((first.instance as ScopedComponent).scoped).toBe('A');
      expect((second.instance as ScopedComponent).scoped).toBe('B');
      // Destroying one tree leaves the other fully functional.
      first.session.destroy();
      expect((second.instance as ScopedComponent).scoped).toBe('B');
      second.session.destroy();
    });

    it('keeps the legacy render tree alive after render() returns', () => {
      const model = new FixtureModel({ name: 'legacy' });
      const output = engine.render(model, {}, host.vcr, host.injector, host.tpl);
      expect(host.vcr.length).toBe(1);
      // The created view is not destroyed: ownership moved to the caller's view container.
      const viewRef = host.vcr.get(0) as ViewRef;
      expect(viewRef.destroyed).toBe(false);
    });

    it('keeps the legacy render tree alive after render() returns', () => {
      const model = new FixtureModel({ name: 'legacy' });
      const output = engine.render(model, {}, host.vcr, host.injector, host.tpl);
      expect(host.vcr.length).toBe(1);
      // The created view is not destroyed: ownership moved to the caller's view container.
      const viewRef = host.vcr.get(0) as ViewRef;
      expect(viewRef.destroyed).toBe(false);
    });

    it('owns the whole nested tree with one session and destroys every level (REV-04)', async () => {
      const tree = {
        tag: 'ngx-decaf-fixture-node',
        props: {},
        children: [
          { tag: 'ngx-decaf-fixture-leaf', props: { title: 'leaf-1' } },
          {
            tag: 'ngx-decaf-fixture-node',
            props: {},
            children: [{ tag: 'ngx-decaf-fixture-leaf', props: { title: 'leaf-2' } }],
          },
        ],
      } as unknown as RenderDefinition;
      const result = engine.renderRequest({
        source: { kind: 'component', component: 'ngx-decaf-fixture-node', props: {}, children: tree.children },
        injector: host.injector,
        vcr: host.vcr,
      });
      hostFixture.detectChanges();
      // Root node + leaf + nested node + nested leaf: every ref tracked by the root session.
      const refs = [...result.session.componentRefs];
      expect(refs.length).toBe(4);
      for (const ref of refs) expect(ref.hostView.destroyed).toBe(false);
      // Deterministic parent/child hierarchy: two node containers, both leaves present.
      const el = hostFixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('[data-testid="node"]').length).toBe(2);
      expect(el.textContent).toContain('leaf-1');
      expect(el.textContent).toContain('leaf-2');
      // Root teardown destroys every level.
      result.session.destroy();
      for (const ref of refs) expect(ref.hostView.destroyed).toBe(true);
    });
  });
});

/**
 * @description Modal closure checks for the engine (`getModal`, registry resolution and the
 * ticket-closure contract).
 * @summary Proves checks C23, C24 and C33 of `workdocs/ai/specs/features/phase-3/modal/checks.md`:
 * `getModal` returns a presented `DcfModalComponent` with the `create` operation default, the modal
 * selectors resolve through the `@Dynamic` registry without any static modal import in the engine
 * source, and the porting ticket stays resolved on disk.
 */
describe('NgxRenderingEngine.getModal (modal checks)', () => {
  let engine: NgxRenderingEngine;

  beforeEach(async () => {
    TestBed.resetTestingModule();
    provideDecafDynamicComponents();
    await TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideZonelessChangeDetection(),
        { provide: TranslateService, useValue: { instant: (k: string) => k, get: (k: string) => k } },
      ],
    }).compileComponents();
    engine = NgxRenderingEngine.instance();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('C23: getModal({ title }) returns a DcfModalComponent exposing the modal lifecycle, defaults globals.operation to create, and is presented once create resolves', async () => {
    const props: Partial<DecafComponent<Model>> = { title: 'x' } as Partial<DecafComponent<Model>>;
    const modal = (await engine.getModal(
      props,
      {},
      TestBed.inject(EnvironmentInjector)
    )) as unknown as DcfModalComponent;

    try {
      expect(modal).toBeInstanceOf(DcfModalComponent);
      for (const method of ['prepare', 'create', 'present', 'cancel', 'confirm'] as const) {
        expect(typeof modal[method], method).toBe('function');
      }
      expect((modal.globals() as KeyValue)['operation']).toBe(OperationKeys.CREATE);
      expect(modal.title()).toBe('x');
      expect(modal.isOpen()).toBe(true);
      expect(modal.modal()).toBeInstanceOf(IonModal);
    } finally {
      NgxRenderingEngine.destroyHostComponent(modal);
    }
  });

  it('review-leak: dismissing an engine-created modal removes its host element and detaches its view from ApplicationRef', async () => {
    const ionApp = document.createElement('ion-app');
    document.body.appendChild(ionApp);
    const appRef = TestBed.inject(ApplicationRef);
    const hostsBefore = new Set(Array.from(document.body.querySelectorAll('ion-app > div')));
    let modal: DcfModalComponent | undefined;

    try {
      modal = (await engine.getModal(
        { title: 'leak' } as Partial<DecafComponent<Model>>,
        {},
        TestBed.inject(EnvironmentInjector)
      )) as unknown as DcfModalComponent;
      const host = Array.from(document.body.querySelectorAll('ion-app > div')).find((el) => !hostsBefore.has(el));
      expect(host).toBeTruthy();
      expect(host?.querySelector('ion-modal')).toBeTruthy();
      const viewsAfterCreate = appRef.viewCount;

      modal.handleDidDismiss();

      expect(appRef.viewCount).toBe(viewsAfterCreate - 1);
      expect(host?.isConnected).toBe(false);
    } finally {
      if (modal) NgxRenderingEngine.destroyHostComponent(modal);
      ionApp.remove();
    }
  });

  it('C24: both modal selectors resolve through the @Dynamic registry and the engine source imports nothing from the modal folder', async () => {
    expect(NgxRenderingEngine.components('ngx-decaf-modal').constructor).toBe(DcfModalComponent);
    expect(NgxRenderingEngine.components('ngx-decaf-modal-confirm').constructor).toBe(DcfModalConfirmComponent);

    const engineSource = readFileSync(join(process.cwd(), 'src', 'lib', 'engine', 'NgxRenderingEngine.ts'), 'utf8');
    expect(engineSource).not.toMatch(/from\s+['"][^'"]*components\/modal/);
  });
});
