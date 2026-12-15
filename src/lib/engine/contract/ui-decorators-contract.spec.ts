/**
 * @module lib/engine/contract/ui-decorators-contract.spec
 * @description Characterization of what the ui-decorators layer hands the engine.
 * @summary Learning specs, written by reading `RenderingEngine.toFieldDefinition` in
 * `@decaf-ts/ui-decorators` (src/ui/Rendering.ts) and observing the real output through
 * `NgxRenderingEngine.getDecorators` — the exact leg production uses. Every expectation was
 * observed, not assumed. They pin the rules that routinely get re-discovered: how `@uichild`
 * replaces a child model's class-level `tag`/`props`, which class metadata a child keeps, how
 * `@uimodel` and `@uilayout` collide on one class, and the precedence of globals.
 */
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import {
  hideFor,
  hideOn,
  showFor,
  uichild,
  uielement,
  uihandlers,
  uilayout,
  uilayoutprop,
  uilistmodel,
  uilistprop,
  UIMediaBreakPoints,
  uimodel,
  uiorder,
} from '@decaf-ts/ui-decorators';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../NgxRenderingEngine';

/** @description Marker handler used to prove which class carries `@uihandlers`. */
class ChildHandler {}
/** @description Second marker handler. */
class RootHandler {}

/**
 * @description A model with its OWN class decorations, rendered both as primary and as a child.
 * @summary Carries `@uilistmodel` (item), `@uilayout` (flex, small breakpoint) and `@uihandlers`.
 */
@uilistmodel('ngx-decaf-list-item', { icon: 'ti-child' })
@uilayout('ngx-decaf-crud-form', true, 1, { breakpoint: UIMediaBreakPoints.SMALL })
@uihandlers({ submit: ChildHandler })
@model()
class OwnDecoratedChild extends Model {
  /** @description Field placed by the child's own `@uilayoutprop`. */
  @uielement('ngx-decaf-crud-field', { label: 'a' })
  @uilistprop('title')
  @uilayoutprop(2)
  a!: string;

  constructor(args: ModelArg<OwnDecoratedChild> = {}) {
    super(args);
  }
}

/**
 * @description Grid root that consumes `OwnDecoratedChild` through `@uichild`.
 * @summary The root declares `borders`/`breakpoint` on its own layout; the child declaration
 * carries only `borders` and `pk`.
 */
@uilayout('ngx-decaf-layout', 3, 1, { borders: true, breakpoint: UIMediaBreakPoints.XLARGE })
@uihandlers({ submit: RootHandler })
@model()
class GridRoot extends Model {
  /** @description Child placed at column 2 of row 1. */
  @uichild(OwnDecoratedChild.name, 'ngx-decaf-fieldset', { borders: false, pk: 'id' })
  @uilayoutprop(2, 1)
  child!: OwnDecoratedChild;

  constructor(args: ModelArg<GridRoot> = {}) {
    super(args);
  }
}

/** @description Child fixture with distinct handlers for nested inheritance. */
@uimodel('', {})
@uihandlers({ submit: RootHandler, render: RootHandler })
@model()
class NestedChild extends Model {
  @uichild(OwnDecoratedChild.name, 'ngx-decaf-fieldset', {})
  leaf!: OwnDecoratedChild;

  constructor(args: ModelArg<NestedChild> = {}) {
    super(args);
  }
}

/** @description Root used to pin handler isolation across grandchild recursion. */
@uimodel('', {})
@model()
class NestedRoot extends Model {
  @uichild(NestedChild.name, 'ngx-decaf-fieldset', {})
  child!: NestedChild;

  constructor(args: ModelArg<NestedRoot> = {}) {
    super(args);
  }
}

/** @description Root with an array-valued linked child. */
@uimodel('', {})
@model()
class CollectionRoot extends Model {
  @uichild(OwnDecoratedChild.name, 'ngx-decaf-fieldset', {})
  items!: OwnDecoratedChild[];

  constructor(args: ModelArg<CollectionRoot> = {}) {
    super(args);
  }
}

/** @description Root that declares its own handler for its linked child. */
@uimodel('', {})
@model()
class DeclaredChildHandlersRoot extends Model {
  @uichild(NestedChild.name, 'ngx-decaf-fieldset', { handlers: { submit: ChildHandler } })
  child!: NestedChild;

  constructor(args: ModelArg<DeclaredChildHandlersRoot> = {}) {
    super(args);
  }
}

/**
 * @description Class carrying BOTH `@uimodel` (written first/top) and `@uilayout`.
 * @summary Decorators apply bottom-up, so `@uimodel` is applied last.
 */
@uimodel('tag-from-uimodel', { fromUiModel: 1, shared: 'uimodel' })
@uilayout('tag-from-uilayout', 2, 2, { shared: 'uilayout' })
@uihandlers({ submit: RootHandler })
@model()
class UiModelAndLayout extends Model {
  /** @description Hidden on CREATE, order 2. */
  @uielement('ngx-decaf-crud-field', { label: 'one' })
  @hideOn(OperationKeys.CREATE)
  @uiorder(2)
  one!: string;

  /** @description Hidden for the `guest` namespace, order 1. */
  @uielement('ngx-decaf-crud-field', { label: 'two' })
  @hideFor('guest')
  @uiorder(1)
  two!: string;

  /** @description Shown only for the `admin` namespace, no order. */
  @uielement('ngx-decaf-crud-field', { label: 'three' })
  @showFor('admin')
  three!: string;

  constructor(args: ModelArg<UiModelAndLayout> = {}) {
    super(args);
  }
}

/** @description List-mode model with an empty `@uimodel` tag. */
@uilistmodel('app-list-row', { icon: 'ti-row' })
@uimodel('', {})
@model()
class ListMapped extends Model {
  /** @description Mapped to the item `title`. */
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', {})
  t!: string;

  /** @description Mapped to the item `description`. */
  @uilistprop('description')
  @uielement('ngx-decaf-crud-field', {})
  d!: string;

  constructor(args: ModelArg<ListMapped> = {}) {
    super(args);
  }
}

/**
 * @description Returns the `label` of every child, in order.
 * @param {{ children?: Array<{ props?: Record<string, unknown> }> }} definition - Field definition.
 * @return {Array<unknown>} The labels.
 */
function labels(definition: { children?: Array<{ props?: Record<string, unknown> }> }): unknown[] {
  return (definition.children ?? []).map((child) => child.props?.['label']);
}

describe('ui-decorators contract — what getDecorators hands the engine', () => {
  let engine: NgxRenderingEngine;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [...provideTestEngine()],
    }).compileComponents();
    engine = NgxRenderingEngine.instance();
  });

  describe('a model rendered as PRIMARY uses its own class decorations', () => {
    it('keeps tag, layout props, item and handlers of its own decorators', () => {
      const definition = engine.getDecorators(new OwnDecoratedChild(), {});
      expect(definition.tag).toBe('ngx-decaf-crud-form');
      expect(definition.props).toMatchObject({ flexMode: true, cols: 1, rows: 1, breakpoint: 'small' });
      expect(definition.props['handlers']).toEqual({ submit: ChildHandler });
      expect(definition.item).toMatchObject({ tag: 'ngx-decaf-list-item', props: { icon: 'ti-child' } });
    });
  });

  describe('the same model rendered as a CHILD (@uichild)', () => {
    it('takes tag and props from the @uichild declaration', () => {
      const root = engine.getDecorators(new GridRoot(), {});
      const child = (root.children ?? [])[0];
      expect(child.tag).toBe('ngx-decaf-fieldset');
      expect(child.props).toMatchObject({ borders: false, pk: 'id', name: OwnDecoratedChild.name, multiple: false });
    });

    it('REPLACES the child class layout props (flexMode/cols/rows/breakpoint) — no merge', () => {
      const child = (engine.getDecorators(new GridRoot(), {}).children ?? [])[0];
      for (const key of ['flexMode', 'cols', 'rows']) expect(child.props).not.toHaveProperty(key);
      // neither the child's own SMALL nor the root's XLARGE: nothing declared it on the @uichild
      expect(child.props).not.toHaveProperty('breakpoint');
    });

    it('keeps child class `item` and inherits linked-model class `handlers` (@uihandlers)', () => {
      const child = (engine.getDecorators(new GridRoot(), {}).children ?? [])[0];
      expect(child.item).toMatchObject({ tag: 'ngx-decaf-list-item', props: { icon: 'ti-child' } });
      expect(child.props['handlers']).toEqual({ submit: ChildHandler });
    });

    it('uses declared @uichild handlers when present', () => {
      const child = (engine.getDecorators(new DeclaredChildHandlersRoot(), {}).children ?? [])[0];
      expect(child.props['handlers']).toEqual({ submit: ChildHandler });
    });

    it('inherits linked-model handlers on an array-valued child', () => {
      const child = (engine.getDecorators(new CollectionRoot(), {}).children ?? [])[0];
      expect(child.props['handlers']).toEqual({ submit: ChildHandler });
    });

    it('inherits each linked model class handlers through child and grandchild nodes', () => {
      const child = (engine.getDecorators(new NestedRoot(), {}).children ?? [])[0];
      const grandchild = (child.children ?? [])[0];
      expect(child.props['handlers']).toEqual({ submit: RootHandler, render: RootHandler });
      expect(grandchild.props['handlers']).toEqual({ submit: ChildHandler });
    });

    it('does not leak the root class props or handlers into the child', () => {
      const child = (engine.getDecorators(new GridRoot(), {}).children ?? [])[0];
      expect(child.props).not.toHaveProperty('cols');
      expect(child.props['handlers']).toEqual({ submit: ChildHandler });
    });

    it('places the child with the parent @uilayoutprop(col, row) — FIRST ARG IS COL', () => {
      const child = (engine.getDecorators(new GridRoot(), {}).children ?? [])[0];
      expect(child.props).toMatchObject({ col: 2, row: 1 });
    });

    it('stamps childOf and passes the incoming globals (operation) to the child', () => {
      const child = (engine.getDecorators(new GridRoot(), { operation: OperationKeys.UPDATE }).children ?? [])[0];
      expect(child.props).toMatchObject({ childOf: 'child', operation: OperationKeys.UPDATE });
    });

    it('child fields keep the child own @uilayoutprop placement', () => {
      const child = (engine.getDecorators(new GridRoot(), {}).children ?? [])[0];
      const field = (child.children ?? [])[0];
      expect(field.props).toMatchObject({ name: 'a', col: 2, row: 1, path: 'child.a', childOf: 'child' });
    });
  });

  describe('@uimodel + @uilayout on the same class', () => {
    it('the decorator applied LAST (written first) replaces tag and props wholesale', () => {
      const definition = engine.getDecorators(new UiModelAndLayout(), {});
      expect(definition.tag).toBe('tag-from-uimodel');
      expect(definition.props).toMatchObject({ fromUiModel: 1, shared: 'uimodel' });
      for (const key of ['flexMode', 'cols', 'rows']) expect(definition.props).not.toHaveProperty(key);
    });
  });

  describe('globals', () => {
    it('override the class props at the root, but never the tag', () => {
      const definition = engine.getDecorators(new UiModelAndLayout(), { shared: 'globals', tag: 'ignored' });
      expect(definition.tag).toBe('tag-from-uimodel');
      expect(definition.props).toMatchObject({ fromUiModel: 1, shared: 'globals', tag: 'ignored' });
    });

    it('never override @uihandlers: the decorator handlers are applied last', () => {
      const definition = engine.getDecorators(new UiModelAndLayout(), { handlers: { submit: ChildHandler } });
      expect(definition.props['handlers']).toEqual({ submit: RootHandler });
    });

    it('inheritProps replaces the class tag and props entirely (used by @uichild)', () => {
      const definition = engine.getDecorators(new UiModelAndLayout(), {
        inheritProps: { tag: 'tag-inherited', props: { shared: 'inherited' } },
      });
      expect(definition.tag).toBe('tag-inherited');
      expect(definition.props['shared']).toBe('inherited');
      expect(definition.props).not.toHaveProperty('fromUiModel');
      expect(definition.props['handlers']).toEqual({ submit: RootHandler });
    });
  });

  describe('visibility and ordering of children', () => {
    it('sorts by @uiorder; children without order come first', () => {
      expect(labels(engine.getDecorators(new UiModelAndLayout(), { namespace: 'admin' }))).toEqual([
        'three',
        'two',
        'one',
      ]);
    });

    it('@hideOn sets props.visibility.hidden = true for that operation only and the engine stamps the @hideOn metadata as hiddenOn (authored hidden is stripped)', () => {
      const create = engine.getDecorators(new UiModelAndLayout(), { operation: OperationKeys.CREATE });
      expect(labels(create)).toEqual(['two', 'one']);
      expect(create.children?.find((c) => c.props?.['label'] === 'two')?.props?.['visibility']?.hidden).toBe(false);
      expect(create.children?.find((c) => c.props?.['label'] === 'one')?.props?.['visibility']?.hidden).toBe(true);
      expect(create.children?.find((c) => c.props?.['label'] === 'one')?.props?.['hidden']).toBeUndefined();
      expect(
        create.children?.find((c) => c.props?.['label'] === 'one')?.props?.[NgxRenderingEngine.HIDDEN_ON_KEY]
      ).toEqual([OperationKeys.CREATE]);

      const update = engine.getDecorators(new UiModelAndLayout(), { operation: OperationKeys.UPDATE });
      expect(labels(update)).toEqual(['two', 'one']);
      expect(update.children?.find((c) => c.props?.['label'] === 'one')?.props?.['visibility']?.hidden).toBe(false);
      expect(update.children?.find((c) => c.props?.['label'] === 'one')?.props?.['hidden']).toBeUndefined();
      expect(
        update.children?.find((c) => c.props?.['label'] === 'one')?.props?.[NgxRenderingEngine.HIDDEN_ON_KEY]
      ).toEqual([OperationKeys.CREATE]);
    });

    it('@hideFor sets props.visibility.hidden = true while @showFor removes denied fields via globals.namespace(s)', () => {
      const guest = engine.getDecorators(new UiModelAndLayout(), { namespaces: ['guest'] });
      expect(labels(guest)).toEqual(['two', 'one']);
      expect(guest.children?.find((c) => c.props?.['label'] === 'two')?.props?.['visibility']?.hidden).toBe(true);
      expect(guest.children?.find((c) => c.props?.['label'] === 'two')?.props?.['hidden']).toBeUndefined();
      expect(guest.children?.find((c) => c.props?.['label'] === 'one')?.props?.['hidden']).toBeUndefined();
      expect(
        guest.children?.find((c) => c.props?.['label'] === 'one')?.props?.[NgxRenderingEngine.HIDDEN_ON_KEY]
      ).toEqual([OperationKeys.CREATE]);

      const none = engine.getDecorators(new UiModelAndLayout(), {});
      expect(labels(none)).toEqual(['two', 'one']);
      expect(none.children?.find((c) => c.props?.['label'] === 'two')?.props?.['visibility']?.hidden).toBe(false);
    });
  });

  describe('list mode metadata', () => {
    it('@uilistmodel + @uilistprop become `item` with the mapper; the tag falls back to the class name', () => {
      const definition = engine.getDecorators(new ListMapped(), {});
      expect(definition.tag).toBe('ListMapped');
      expect(definition.item).toMatchObject({
        tag: 'app-list-row',
        props: { mapper: { title: 't', description: 'd' }, icon: 'ti-row' },
      });
    });

    it('QUIRK: the item props accumulate onto the list-prop fields after the first one', () => {
      const definition = engine.getDecorators(new ListMapped(), {});
      const [first, second] = definition.children ?? [];
      expect(first.props).not.toHaveProperty('mapper');
      expect(second.props).toMatchObject({ mapper: { title: 't', description: 'd' }, icon: 'ti-row' });
    });
  });
});
