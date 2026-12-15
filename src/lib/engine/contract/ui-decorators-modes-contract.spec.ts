/**
 * @module lib/engine/contract/ui-decorators-modes-contract.spec
 * @description Characterization of the stepped (wizard) and table/list decorators.
 * @summary Observed through `NgxRenderingEngine.getDecorators`: `@uisteppedmodel` is `uimodel(tag, { pages,
 * paginated, pageTitles, props })` (so it shares the `@uimodel` key with `@uilayout`); `@uipageprop` writes
 * `page`; `@uitablecol` writes a `{ sequence }` mapper entry; `@uiprop` lands on the list item under its own
 * key; `@uiprop` and `@uielement` on one property are rejected. Expectations were observed, not assumed.
 */
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilistmodel, uipageprop, uiprop, uisteppedmodel, uitablecol } from '@decaf-ts/ui-decorators';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../NgxRenderingEngine';

/** @description Two-page wizard model with a paged and an unpaged field. */
@uisteppedmodel('ngx-decaf-crud-wizard', [{ title: 'one', description: 'd1' }, { title: 'two' }], true, { x: 1 })
@model()
class ModesStepped extends Model {
  /** @description Page 1. */
  @uielement('ngx-decaf-crud-field', { label: 'a' })
  @uipageprop(1)
  a!: string;

  /** @description Page 2. */
  @uielement('ngx-decaf-crud-field', { label: 'b' })
  @uipageprop(2)
  b!: string;

  /** @description Not assigned to a page. */
  @uielement('ngx-decaf-crud-field', { label: 'c' })
  c!: string;

  constructor(args: ModelArg<ModesStepped> = {}) {
    super(args);
  }
}

/** @description List model with sequenced columns and a renamed prop. */
@uilistmodel('app-row', {})
@model()
class ModesTable extends Model {
  /** @description Column 2. */
  @uitablecol(2)
  @uielement('ngx-decaf-crud-field', {})
  second!: string;

  /** @description Column 1. */
  @uitablecol(1)
  @uielement('ngx-decaf-crud-field', {})
  first!: string;

  /** @description Pure list prop (no @uielement). */
  @uiprop('renamed', true)
  pr!: string;

  constructor(args: ModelArg<ModesTable> = {}) {
    super(args);
  }
}

/** @description Invalid on purpose: two exclusive decorations on one property. */
@uilistmodel('app-row', {})
@model()
class ModesExclusive extends Model {
  /** @description Both @uiprop and @uielement. */
  @uiprop('x')
  @uielement('ngx-decaf-crud-field', {})
  both!: string;

  constructor(args: ModelArg<ModesExclusive> = {}) {
    super(args);
  }
}

describe('ui-decorators modes contract — stepped and table/list decorators', () => {
  let engine: NgxRenderingEngine;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [...provideTestEngine()],
    }).compileComponents();
    engine = NgxRenderingEngine.instance();
  });

  describe('@uisteppedmodel', () => {
    it('is a @uimodel: tag plus pages, paginated, pageTitles and a NESTED props bag', () => {
      const definition = engine.getDecorators(new ModesStepped(), {});
      expect(definition.tag).toBe('ngx-decaf-crud-wizard');
      expect(definition.props).toMatchObject({
        pages: 2,
        paginated: true,
        pageTitles: [{ title: 'one', description: 'd1' }, { title: 'two' }],
        props: { x: 1 },
      });
    });

    it('@uipageprop writes `page` on the field; unpaged fields carry none', () => {
      const children = engine.getDecorators(new ModesStepped(), {}).children ?? [];
      expect(children.map((c) => [c.props?.['label'], c.props?.['page']])).toEqual([
        ['a', 1],
        ['b', 2],
        ['c', undefined],
      ]);
    });
  });

  describe('@uitablecol and @uiprop', () => {
    it('@uitablecol puts `{ sequence }` objects in the item mapper (not plain property names)', () => {
      const definition = engine.getDecorators(new ModesTable(), {});
      expect(definition.item).toMatchObject({
        tag: 'app-row',
        props: { mapper: { second: { sequence: 2 }, first: { sequence: 1 } } },
      });
    });

    it('@uiprop lands on the item under its own property key as { name, stringify }', () => {
      const definition = engine.getDecorators(new ModesTable(), {});
      expect((definition.item as unknown as Record<string, unknown>)['pr']).toEqual({
        name: 'renamed',
        stringify: true,
      });
      // and a property with only @uiprop is NOT a field child
      expect((definition.children ?? []).map((c) => c.props?.['name'])).toEqual(['second', 'first']);
    });

    it('QUIRK: the accumulated mapper and sequence leak onto the list fields after the first', () => {
      const [first, second] = engine.getDecorators(new ModesTable(), {}).children ?? [];
      expect(first.props).not.toHaveProperty('mapper');
      expect(second.props).toMatchObject({ mapper: { second: { sequence: 2 }, first: { sequence: 1 } }, sequence: 2 });
    });
  });

  describe('exclusive property decorations', () => {
    it('@uiprop together with @uielement on one property is rejected when the definition is built', () => {
      expect(() => engine.getDecorators(new ModesExclusive(), {})).toThrow(/Only one type of decoration is allowed/);
    });
  });
});
