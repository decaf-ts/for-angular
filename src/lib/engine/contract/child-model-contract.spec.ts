/**
 * @module lib/engine/contract/child-model-contract.spec
 * @description Characterization of what a model rendered through `@uichild` actually receives at runtime.
 * @summary `getDecorators` (ui-decorators layer) lets a `@uichild` replace the child's class layout
 * props. At runtime the engine fills an undefined/null `model` input from the SESSION model, while
 * preserving a node's own model prop (`NgxRenderingEngine.materializeDefinition`).
 */
import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { pk } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import {
  uichild,
  uielement,
  uilayout,
  uilayoutprop,
  uilistmodel,
  uilistprop,
  UIMediaBreakPoints,
} from '@decaf-ts/ui-decorators';
import { provideTestEngine } from '../../../tests/TestEngine';
import { DcfEmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { DcfFieldsetComponent } from '../../components/fieldset/fieldset.component';
import { DcfLayoutComponent } from '../../components/layout/layout.component';
import { DcfListComponent } from '../../components/list/list.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';
import { NgxRenderingEngine } from '../NgxRenderingEngine';

/** @description Child that declares FLEX in its own class decoration. */
@uilayout('ngx-decaf-fieldset', true, 1, { breakpoint: UIMediaBreakPoints.SMALL })
@model()
class ChildDeclaresFlex extends Model {
  /** @description Single leaf field. */
  @uielement('ngx-decaf-empty-state', { title: 'x' })
  @uilayoutprop(1)
  x!: string;

  constructor(args: ModelArg<ChildDeclaresFlex> = {}) {
    super(args);
  }
}

/** @description Child that declares GRID (two columns) in its own class decoration. */
@uilayout('ngx-decaf-fieldset', 2, 1)
@model()
class ChildDeclaresGrid extends Model {
  /** @description Single leaf field. */
  @uielement('ngx-decaf-empty-state', { title: 'y' })
  @uilayoutprop(1, 1)
  y!: string;

  constructor(args: ModelArg<ChildDeclaresGrid> = {}) {
    super(args);
  }
}

/** @description GRID root (3 columns) wrapping the FLEX-declaring child. */
@uilayout('ngx-decaf-layout', 3, 1, { borders: true })
@model()
class GridRootWithFlexChild extends Model {
  /** @description Child declared with only `borders`. */
  @uichild(ChildDeclaresFlex.name, 'ngx-decaf-fieldset', { borders: false, required: true })
  @uilayoutprop(2, 1)
  child!: ChildDeclaresFlex;

  constructor(args: ModelArg<GridRootWithFlexChild> = {}) {
    super(args);
  }
}

/** @description FLEX root wrapping the GRID-declaring child. */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class FlexRootWithGridChild extends Model {
  /** @description Child declared with only `borders`. */
  @uichild(ChildDeclaresGrid.name, 'ngx-decaf-fieldset', { borders: false, required: true })
  @uilayoutprop(2)
  child!: ChildDeclaresGrid;

  constructor(args: ModelArg<FlexRootWithGridChild> = {}) {
    super(args);
  }
}

/** @description GRID root wrapping the GRID-declaring child whose `@uichild` asks for flex. */
@uilayout('ngx-decaf-layout', 3, 1)
@model()
class GridRootWithFlexDeclaredChild extends Model {
  /** @description Child whose declared `@uichild` props must beat its own grid decoration. */
  @uichild(ChildDeclaresGrid.name, 'ngx-decaf-fieldset', { flexMode: true, required: true })
  @uilayoutprop(2)
  child!: ChildDeclaresGrid;

  constructor(args: ModelArg<GridRootWithFlexDeclaredChild> = {}) {
    super(args);
  }
}

/** @description FLEX root wrapping the FLEX-declaring child whose `@uichild` forces grid. */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class FlexRootWithGridDeclaredChild extends Model {
  /** @description Child whose declared `@uichild` props must beat its own flex decoration. */
  @uichild(ChildDeclaresFlex.name, 'ngx-decaf-fieldset', { flexMode: false, required: true })
  @uilayoutprop(2)
  child!: ChildDeclaresFlex;

  constructor(args: ModelArg<FlexRootWithGridDeclaredChild> = {}) {
    super(args);
  }
}

/** @description Model a list child is declared over (ew-frontend `Leaflet` shape). */
@uilistmodel('ngx-decaf-list-item', {})
@uilayout('ngx-decaf-crud-form', true, 1)
@model()
class ListedDocument extends Model {
  @pk({ type: Number })
  id!: number;

  /** @description Mapped to the item title. */
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', {})
  title!: string;

  constructor(args: ModelArg<ListedDocument> = {}) {
    super(args);
  }
}

/** @description Instance handed through the `@uichild` props, as ew-frontend's `getLeafletEpiProps` does. */
const declaredDocumentModel = new ListedDocument();

/** @description Flex root with a LIST child that declares its own `model` and `operation` props. */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class RootWithListChild extends Model {
  /** @description List child declared like ew-frontend's EpiLayout.document. */
  @uichild(ListedDocument.name, 'ngx-decaf-list', {
    operation: OperationKeys.READ,
    readonly: true,
    model: declaredDocumentModel,
    title: 'Docs',
  })
  @uilayoutprop(1)
  document!: ListedDocument;

  /** @description Sibling list child without a declared operation. */
  @uichild(ListedDocument.name, 'ngx-decaf-list')
  @uilayoutprop(2)
  inheritedDocument!: ListedDocument;

  /** @description Sibling list child explicitly fixed to CREATE. */
  @uichild(ListedDocument.name, 'ngx-decaf-list', { operation: OperationKeys.CREATE })
  @uilayoutprop(3)
  createDocument!: ListedDocument;

  constructor(args: ModelArg<RootWithListChild> = {}) {
    super(args);
  }
}

/** @description CREATE root with a fieldset child fixed to READ. */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class RootWithReadFieldsetChild extends Model {
  /** @description The fieldset must keep this explicitly declared READ operation. */
  @uichild(ChildDeclaresFlex.name, 'ngx-decaf-fieldset', {
    operation: OperationKeys.READ,
    required: true,
  })
  @uilayoutprop(1)
  child!: ChildDeclaresFlex;

  constructor(args: ModelArg<RootWithReadFieldsetChild> = {}) {
    super(args);
  }
}

/** @description Minimal host binding only a model to the renderer. */
@Component({
  selector: 'ngx-decaf-child-model-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" [operation]="operation()" />`,
})
class ChildModelHostComponent {
  /** @description Model rendered as the primary source. */
  readonly source = input<Model>();

  /** @description Operation applied to the root renderer. */
  readonly operation = input<string>(OperationKeys.CREATE);
}

/** @description Reads the protected `modelProps` computed of a component. */
type WithModelProps = { modelProps: () => Record<string, unknown> };

describe('child model contract — @uichild and the session model at runtime', () => {
  let fixture: ComponentFixture<ChildModelHostComponent>;

  beforeEach(async () => {
    NgxRenderingEngine.registerComponent('ngx-decaf-layout', DcfLayoutComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-list', DcfListComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-fieldset', DcfFieldsetComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-empty-state', DcfEmptyStateComponent, true);
    await TestBed.configureTestingModule({
      imports: [ChildModelHostComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    fixture = TestBed.createComponent(ChildModelHostComponent);
  });

  /**
   * @description Renders a model and waits for the async tree.
   * @param {Model} source - The primary model.
   * @return {Promise<void>} Resolves once stable.
   */
  async function render(source: Model, operation: string = OperationKeys.CREATE): Promise<void> {
    fixture.componentRef.setInput('source', source);
    fixture.componentRef.setInput('operation', operation);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      if (source instanceof RootWithListChild) {
        expect(fixture.debugElement.queryAll(By.directive(DcfListComponent))).toHaveLength(3);
        return;
      }
      expect(fixture.debugElement.queryAll(By.directive(DcfLayoutComponent)).length).toBeGreaterThan(1);
    });
    await fixture.whenStable();
    fixture.detectChanges();
  }

  it('a child with its own model keeps that model instead of the ROOT model', async () => {
    const root = new GridRootWithFlexChild();
    await render(root);
    const fieldset = fixture.debugElement.query(By.directive(DcfFieldsetComponent))
      .componentInstance as DcfFieldsetComponent;
    expect(fieldset.model()).toBeInstanceOf(ChildDeclaresFlex);
    expect(fieldset.model()).not.toBe(root);
  });

  it('grid root + flex-declaring child: the fieldset modelProps use the child model', async () => {
    await render(new GridRootWithFlexChild());
    const fieldset = fixture.debugElement.query(By.directive(DcfFieldsetComponent))
      .componentInstance as unknown as WithModelProps;
    const props = fieldset.modelProps();
    expect(props['flexMode']).toBe(true);
    expect(props['cols']).toBe(1);
    expect(props['breakpoint']).toBe('small');
  });

  it('grid root + flex-declaring child: the layout INSIDE the fieldset is flex', async () => {
    await render(new GridRootWithFlexChild());
    const layouts = fixture.debugElement.queryAll(By.directive(DcfLayoutComponent));
    // [0] is the root layout; the nested one belongs to the fieldset
    const inner = layouts[layouts.length - 1].componentInstance as DcfLayoutComponent;
    expect(layouts.length).toBeGreaterThan(1);
    expect(inner.flexMode()).toBe(true);
  });

  it('flex root + grid-declaring child: the layout INSIDE the fieldset is grid from the child model', async () => {
    await render(new FlexRootWithGridChild());
    const layouts = fixture.debugElement.queryAll(By.directive(DcfLayoutComponent));
    const inner = layouts[layouts.length - 1].componentInstance as DcfLayoutComponent;
    expect(layouts.length).toBeGreaterThan(1);
    expect(inner.flexMode()).toBe(false);
  });

  it('a flexMode declared on the @uichild makes the layout INSIDE the fieldset flex over the child grid', async () => {
    await render(new GridRootWithFlexDeclaredChild());
    const layouts = fixture.debugElement.queryAll(By.directive(DcfLayoutComponent));
    const inner = layouts[layouts.length - 1].componentInstance as DcfLayoutComponent;
    expect(layouts.length).toBeGreaterThan(1);
    expect(inner.flexMode()).toBe(true);
  });

  it('a flexMode: false declared on the @uichild keeps the layout INSIDE the fieldset in grid over the child flex', async () => {
    await render(new FlexRootWithGridDeclaredChild());
    const layouts = fixture.debugElement.queryAll(By.directive(DcfLayoutComponent));
    const inner = layouts[layouts.length - 1].componentInstance as DcfLayoutComponent;
    expect(layouts.length).toBeGreaterThan(1);
    expect(inner.flexMode()).toBe(false);
  });

  it('@uichild declared props DO reach the child component as inputs', async () => {
    await render(new GridRootWithFlexChild());
    const fieldset = fixture.debugElement.query(By.directive(DcfFieldsetComponent))
      .componentInstance as DcfFieldsetComponent;
    expect(fieldset.borders()).toBe(false);
  });

  it('a fieldset child explicitly declared READ receives READ under a CREATE root', async () => {
    await render(new RootWithReadFieldsetChild(), OperationKeys.CREATE);
    const fieldset = fixture.debugElement.query(By.directive(DcfFieldsetComponent))
      .componentInstance as DcfFieldsetComponent;
    expect(fieldset.operation()).toBe(OperationKeys.READ);
  });

  describe('a LIST child declared with its own model and operation (ew-frontend EpiLayout.document)', () => {
    it('getDecorators keeps the declared operation and the declared model instance on the child', () => {
      const child = (NgxRenderingEngine.instance().getDecorators(new RootWithListChild(), { operation: 'create' })
        .children ?? [])[0];
      // @uichild props win over the incoming globals (operation 'create') ...
      expect(child.props['operation']).toBe(OperationKeys.READ);
      // ... and the instance travels by reference
      expect(child.props['model']).toBe(declaredDocumentModel);
      expect(child.item).toMatchObject({ tag: 'ngx-decaf-list-item', props: { mapper: { title: 'title' } } });
    });

    it('definition keeps an explicit operation and inherits the root operation when absent', () => {
      const children =
        NgxRenderingEngine.instance().getDecorators(new RootWithListChild(), {
          operation: OperationKeys.CREATE,
        }).children ?? [];

      expect(children[0].props['operation']).toBe(OperationKeys.READ);
      expect(children[1].props['operation']).toBe(OperationKeys.CREATE);
      expect(children[2].props['operation']).toBe(OperationKeys.CREATE);
    });

    it('a list child keeps its OWN declared model', async () => {
      await render(new RootWithListChild());
      const list = fixture.debugElement.query(By.directive(DcfListComponent))
        .componentInstance as DcfListComponent<Model>;
      expect(list.model()).toBe(declaredDocumentModel);
    });

    it('explicit READ and inherited CREATE operations reach their respective list children', async () => {
      await render(new RootWithListChild());
      const lists = fixture.debugElement.queryAll(By.directive(DcfListComponent));
      expect((lists[0].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.READ);
      expect((lists[1].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.CREATE);
      expect((lists[2].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.CREATE);
    });

    it('root UPDATE flows to undeclared children while the declared READ stays READ', async () => {
      await render(new RootWithListChild(), OperationKeys.UPDATE);
      const lists = fixture.debugElement.queryAll(By.directive(DcfListComponent));
      expect((lists[0].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.READ);
      expect((lists[1].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.UPDATE);
      expect((lists[2].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.CREATE);
    });

    it('a declared CREATE survives the readonly propagation from a READ root', async () => {
      await render(new RootWithListChild(), OperationKeys.READ);
      const lists = fixture.debugElement.queryAll(By.directive(DcfListComponent));
      expect((lists[0].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.READ);
      expect((lists[1].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.READ);
      expect((lists[2].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.CREATE);
    });

    it('other declared props (title, readonly) DO reach the list', async () => {
      await render(new RootWithListChild());
      const list = fixture.debugElement.query(By.directive(DcfListComponent))
        .componentInstance as DcfListComponent<Model>;
      expect(list.title()).toBe('Docs');
    });
  });

  describe('upstream parity', () => {
    it.todo(
      'a @uichild node receives its OWN model instance (props.model = the child Clazz), so its inner layout reads the CHILD decoration under the @uichild props — upstream layout creates children from child.props via component-renderer, no session-model override'
    );
    it('a list child keeps its declared model and operation while sibling children inherit the root operation', async () => {
      await render(new RootWithListChild(), OperationKeys.UPDATE);
      const lists = fixture.debugElement.queryAll(By.directive(DcfListComponent));
      expect((lists[0].componentInstance as DcfListComponent<Model>).model()).toBe(declaredDocumentModel);
      expect((lists[0].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.READ);
      expect((lists[1].componentInstance as DcfListComponent<Model>).operation()).toBe(OperationKeys.UPDATE);
    });
  });
});
