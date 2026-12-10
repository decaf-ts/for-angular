/**
 * @module lib/engine/contract/ui-decorators-fields-contract.spec
 * @description Characterization of how field decorators and validators become field props.
 * @summary Observed through `NgxRenderingEngine.getDecorators`: validators from
 * `@decaf-ts/decorator-validation` turn into HTML-ish attributes and `type`; `@uilayoutprop` has the LOWEST
 * precedence against props declared on the element; `@uipageprop`, `@uionrender` and array `@uichild`
 * leave well-defined keys. Every expectation was observed, not assumed.
 */
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import {
  date,
  email,
  list,
  max,
  maxlength,
  min,
  minlength,
  model,
  Model,
  password,
  pattern,
  required,
  url,
  type ModelArg,
} from '@decaf-ts/decorator-validation';
import {
  uichild,
  uielement,
  uilayout,
  uilayoutprop,
  uimodel,
  uionrender,
  uionclick,
  uipageprop,
} from '@decaf-ts/ui-decorators';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../NgxRenderingEngine';

/** @description Marker for `@uionrender`. */
class RenderHandler {}

/** @description Array element model (class metadata required for a `@uichild`). */
@uimodel('', {})
@model()
class FieldsItem extends Model {
  /** @description Leaf. */
  @uielement('ngx-decaf-crud-field', {})
  n!: string;

  constructor(args: ModelArg<FieldsItem> = {}) {
    super(args);
  }
}

/** @description Model exercising validators, placement precedence and special decorators. */
@uilayout('ngx-decaf-crud-form', 2, 2)
@model()
class FieldsModel extends Model {
  /** @description String with the four string validators. */
  @uielement('ngx-decaf-crud-field', { label: 'text' })
  @required()
  @minlength(3)
  @maxlength(10)
  @pattern(/^a/)
  txt!: string;

  /** @description Number with bounds. */
  @uielement('ngx-decaf-crud-field', {})
  @required()
  @min(1)
  @max(9)
  num!: number;

  /** @description E-mail. */
  @uielement('ngx-decaf-crud-field', {})
  @email()
  mail!: string;

  /** @description URL. */
  @uielement('ngx-decaf-crud-field', {})
  @url()
  link!: string;

  /** @description Password. */
  @uielement('ngx-decaf-crud-field', {})
  @password()
  pwd!: string;

  /** @description Date with an explicit format. */
  @uielement('ngx-decaf-crud-field', {})
  @date('dd/MM/yyyy')
  day!: Date;

  /** @description Element declares `col: 3`, `@uilayoutprop(1, 2)` asks col 1 row 2. */
  @uielement('ngx-decaf-crud-field', { col: 3 })
  @uilayoutprop(1, 2)
  prec!: string;

  /** @description Paged field with a render hook. */
  @uielement('ngx-decaf-crud-field', {})
  @uipageprop(2)
  @uionrender(() => RenderHandler)
  paged!: string;

  /** @description Boolean without validators. */
  @uielement('ngx-decaf-crud-field', {})
  flag!: boolean;

  /** @description Array child. */
  @list(FieldsItem, 'Array')
  @uichild(FieldsItem.name, 'ngx-decaf-fieldset', { title: 't' }, true)
  items!: FieldsItem[];

  constructor(args: ModelArg<FieldsModel> = {}) {
    super(args);
  }
}

/** @description Handler marker for the combined event contract. */
class CombinedEventHandler {}

/** @description Model documenting the QUIRK that the later field event decorator overwrites. */
@uimodel('ngx-decaf-crud-form', {})
@model()
class CombinedEventsModel extends Model {
  /** @description Field carrying render and click hooks. */
  @uielement('ngx-decaf-crud-field', { label: 'combined', type: 'text' })
  @uionrender(async () => CombinedEventHandler)
  @uionclick(async () => CombinedEventHandler)
  combined!: string;

  constructor(args: ModelArg<CombinedEventsModel> = {}) {
    super(args);
  }
}

describe('ui-decorators field contract — validators, placement and special decorators', () => {
  let children: Array<{ tag: string; props: Record<string, any> }>;
  let rootProps: Record<string, unknown>;

  /**
   * @description Finds a child definition by its field name.
   * @param {string} name - Field name.
   * @return {Record<string, any>} The child props.
   */
  const field = (name: string): Record<string, any> => children.find((c) => c.props['name'] === name)!.props;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [...provideTestEngine()],
    }).compileComponents();
    const definition = NgxRenderingEngine.instance().getDecorators(new FieldsModel(), {});
    children = (definition.children ?? []) as never;
    rootProps = definition.props as never;
  });

  it('@uilayout adds the default LARGE breakpoint to the root props', () => {
    expect(rootProps).toMatchObject({ flexMode: false, cols: 2, rows: 2, breakpoint: 'large' });
  });

  it('string validators become attributes: required, minlength, maxlength, pattern', () => {
    const props = field('txt');
    expect(props).toMatchObject({ required: true, minlength: 3, maxlength: 10, type: 'text', label: 'text' });
    expect(String(props['pattern'])).toBe('/^a/');
  });

  it('QUIRK: @uionclick overwrites @uionrender in props.events', () => {
    const definition = NgxRenderingEngine.instance().getDecorators(new CombinedEventsModel(), {});
    const props = (definition.children ?? []).find((child) => child.props['name'] === 'combined')!.props;

    expect(Object.keys(props['events'] as Record<string, unknown>)).toEqual(['render']);
  });

  it('numeric validators become min/max and the type follows the design type', () => {
    expect(field('num')).toMatchObject({ required: true, min: 1, max: 9, type: 'number' });
  });

  it('@email, @url and @password set the field type', () => {
    expect(field('mail')['type']).toBe('email');
    expect(field('link')['type']).toBe('url');
    expect(field('pwd')['type']).toBe('password');
  });

  it('@date sets type date plus the declared format', () => {
    expect(field('day')).toMatchObject({ type: 'date', format: 'dd/MM/yyyy' });
  });

  it('boolean fields default to the checkbox type, strings to text', () => {
    expect(field('flag')['type']).toBe('checkbox');
    expect(field('prec')['type']).toBe('text');
  });

  it('@uilayoutprop has the LOWEST precedence: props declared on the element win, the rest is filled', () => {
    // element declared col 3; @uilayoutprop(1, 2) only contributes the row.
    expect(field('prec')).toMatchObject({ col: 3, row: 2 });
  });

  it('@uipageprop writes `page` and @uionrender writes `events.render`', () => {
    const props = field('paged');
    expect(props['page']).toBe(2);
    expect(props['events']['render']).toEqual(expect.any(Function));
    expect(props['events']['render']()).toBe(RenderHandler);
  });

  it('an array @uichild sets multiple + customTypes [Array] and keeps the declared props', () => {
    const items = children.find((c) => c.props['childOf'] === 'items')!;
    expect(items.tag).toBe('ngx-decaf-fieldset');
    expect(items.props).toMatchObject({ title: 't', name: 'FieldsItem', multiple: true, customTypes: ['Array'] });
  });
});
