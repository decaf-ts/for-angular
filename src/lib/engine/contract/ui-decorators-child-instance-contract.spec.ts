/**
 * @module lib/engine/contract/ui-decorators-child-instance-contract.spec
 * @description Characterization of the child INSTANCE contract and of the errors `toFieldDefinition` raises.
 * @summary Mirrors the behaviors encoded by ui-decorators' own tests (`tests/unit/rendering-engine.test.ts`) and
 * observed here: a `@uichild` property that is empty on the parent instance yields `props.model` = a fresh
 * child instance, while one that already holds an object yields `props.model` = `undefined` (the definition
 * is built from the held object); nested children get dotted `childOf` paths; a child that is not a model
 * and a model without ANY class-level ui decorator are rejected with `RenderingError`.
 */
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uielement, uilayout, uilistmodel, uimodel } from '@decaf-ts/ui-decorators';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../NgxRenderingEngine';

/** @description Grandchild. */
@uimodel('', {})
@model()
class InstGrandchild extends Model {
  /** @description Leaf. */
  @uielement('ngx-decaf-crud-field', { label: 'g' })
  g!: string;

  constructor(args: ModelArg<InstGrandchild> = {}) {
    super(args);
  }
}

/** @description Child with a nested child. */
@uimodel('', {})
@model()
class InstChild extends Model {
  /** @description Leaf. */
  @uielement('ngx-decaf-crud-field', { label: 'c' })
  c!: string;

  /** @description Nested child. */
  @uichild(InstGrandchild.name, 'ngx-decaf-fieldset', {})
  sub!: InstGrandchild;

  constructor(args: ModelArg<InstChild> = {}) {
    super(args);
  }
}

/** @description Root with one child property. */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class InstRoot extends Model {
  /** @description Child property. */
  @uichild(InstChild.name, 'ngx-decaf-fieldset', {})
  child!: InstChild;

  constructor(args: ModelArg<InstRoot> = {}) {
    super(args);
  }
}

/** @description Plain class that is not a registered model. */
class NotAModel {}

/** @description Root whose child declaration points at something that is not a model. */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class InstBadChild extends Model {
  /** @description Invalid child. */
  @uichild(NotAModel.name, 'ngx-decaf-fieldset', {})
  bad!: unknown;

  constructor(args: ModelArg<InstBadChild> = {}) {
    super(args);
  }
}

/** @description Model with field decorators but NO class-level ui decorator. */
@model()
class InstNoClassUi extends Model {
  /** @description Field. */
  @uielement('ngx-decaf-crud-field', {})
  a!: string;

  constructor(args: ModelArg<InstNoClassUi> = {}) {
    super(args);
  }
}

/** @description Model whose ONLY class-level ui decorator is `@uilistmodel`. */
@uilistmodel('app-row', {})
@model()
class InstOnlyListModel extends Model {
  /** @description Field. */
  @uielement('ngx-decaf-crud-field', {})
  a!: string;

  constructor(args: ModelArg<InstOnlyListModel> = {}) {
    super(args);
  }
}

describe('ui-decorators child instance contract', () => {
  let engine: NgxRenderingEngine;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [...provideTestEngine()],
    }).compileComponents();
    engine = NgxRenderingEngine.instance();
  });

  it('an EMPTY child property yields a fresh child instance in props.model', () => {
    const child = (engine.getDecorators(new InstRoot(), {}).children ?? [])[0];
    expect(child.props['model']).toBeInstanceOf(InstChild);
  });

  it('a child property that already HOLDS an object yields props.model = undefined and builds from that object', () => {
    const held = new InstChild({ c: 'held' });
    const child = (engine.getDecorators(new InstRoot({ child: held }), {}).children ?? [])[0];
    expect(Object.keys(child.props)).toContain('model');
    expect(child.props['model']).toBeUndefined();
    expect(
      ((child.children ?? []).find((c) => c.props?.['name'] === 'c')?.props as Record<string, unknown>)['value']
    ).toBe('held');
  });

  it('nested children carry dotted childOf and path', () => {
    const child = (engine.getDecorators(new InstRoot(), {}).children ?? [])[0];
    const sub = (child.children ?? []).find((c) => c.props?.['childOf'] === 'child.sub');
    expect(sub?.tag).toBe('ngx-decaf-fieldset');
    const leaf = (sub?.children ?? [])[0];
    expect(leaf?.props).toMatchObject({ name: 'g', childOf: 'child.sub', path: 'child.sub.g' });
  });

  it('a @uichild that is not a model is rejected', () => {
    expect(() => engine.getDecorators(new InstBadChild(), {})).toThrow(/must be a model/);
  });

  it('a model without ANY class-level ui decorator is rejected: "No ui definitions set"', () => {
    expect(() => engine.getDecorators(new InstNoClassUi(), {})).toThrow(
      /No ui definitions set for model InstNoClassUi/
    );
  });

  it('any class-level ui decorator is enough: @uilistmodel alone does not throw (no tag, empty item)', () => {
    const definition = engine.getDecorators(new InstOnlyListModel(), {});
    expect(definition.tag).toBeUndefined();
    // the item TAG only reaches `definition.item` when at least one @uilistprop/@uitablecol exists; without
    // one, `item` is just the @uilistmodel props. The engine reads the tag straight from the metadata
    // (`toItemDefinition`), so list rendering does not depend on this.
    expect(definition.item).toEqual({});
    expect(NgxRenderingEngine.toItemDefinition(InstOnlyListModel)!.tag).toBe('app-row');
  });
});
