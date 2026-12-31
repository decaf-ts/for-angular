/**
 * @module lib/engine/contract/ngx-rendering-engine-cache.spec
 * @description Focused verification for NgxRenderingEngine's revision-keyed metadata caches.
 * @summary Proves the `@hideOn` operation read cache and `@uichild` property scan reuse cached
 * metadata, invalidate on `Metadata.set` revisions, and that array-valued `@uichild` collection
 * data is separated from the child schema without mutating the original model.
 */
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { DecorationKeys, Metadata } from '@decaf-ts/decoration';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { getUIAttributeKey, hideOn, uichild, uielement, UIKeys, uimodel, visibilityKey } from '@decaf-ts/ui-decorators';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../NgxRenderingEngine';

@uimodel('cache-form')
@model()
class CacheLeaf extends Model {
  @uielement('cache-field', { label: 'Leaf Name' })
  name!: string;

  constructor(args: ModelArg<CacheLeaf> = {}) {
    super(args);
  }
}

@uimodel('cache-root-form')
@model()
class CacheRoot extends Model {
  @uielement('cache-field', { label: 'Name' })
  @hideOn(OperationKeys.UPDATE)
  name!: string;

  @uichild(CacheLeaf.name, 'cache-fieldset', {})
  items!: CacheLeaf[];

  @uichild(CacheLeaf.name, 'cache-fieldset', {})
  scalarChild!: CacheLeaf;

  @uielement('cache-field', { label: 'Tags' })
  tags!: string[];

  constructor(args: ModelArg<CacheRoot> = {}) {
    super(args);
  }
}

function uiMetadataReads(spy: { mock: { calls: unknown[][] } }): unknown[][] {
  return spy.mock.calls.filter((call) => {
    const key = call[1];
    return typeof key === 'string' && (key === UIKeys.REFLECT || key.startsWith(`${UIKeys.REFLECT}.`));
  });
}

function childByNameOrOf(
  definition: { children?: unknown[] },
  name: string,
  childOf?: string
): { tag?: string; props?: Record<string, any>; children?: any[] } | undefined {
  return (definition.children ?? []).find((entry) => {
    const child = entry as { props?: Record<string, any> };
    return child.props?.['name'] === name && (childOf === undefined || child.props?.['childOf'] === childOf);
  }) as { tag?: string; props?: Record<string, any>; children?: any[] } | undefined;
}

describe('NgxRenderingEngine metadata caches', () => {
  let engine: NgxRenderingEngine;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [...provideTestEngine()],
    }).compileComponents();
    engine = NgxRenderingEngine.instance();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('caches @hideOn operation reads and invalidates after a metadata revision change', () => {
    const instance = new CacheRoot({ name: 'root', tags: [] });
    const warm = engine.getDecorators(instance, {});
    const warmName = childByNameOrOf(warm, 'name');
    expect(warmName?.props?.[NgxRenderingEngine.HIDDEN_ON_KEY]).toEqual([OperationKeys.UPDATE]);

    const hiddenKey = getUIAttributeKey('name', UIKeys.HIDDEN);
    const gatesKey = visibilityKey('name');
    const spy = vi.spyOn(Metadata, 'get');
    const cached = engine.getDecorators(instance, {});
    expect(uiMetadataReads(spy)).toHaveLength(0);
    expect(spy.mock.calls.filter(([, key]) => key === hiddenKey)).toHaveLength(0);
    expect(childByNameOrOf(cached, 'name')?.props?.[NgxRenderingEngine.HIDDEN_ON_KEY]).toEqual([
      OperationKeys.UPDATE,
    ]);

    const original = Metadata.get(CacheRoot, hiddenKey);
    const originalGates = Metadata.get(CacheRoot, gatesKey);
    try {
      // `@hideOn` writes both the HIDDEN metadata and a stored visibility gate; replace both so
      // the revision change is the only source of truth for the mutated visibility.
      Metadata.set(CacheRoot, hiddenKey, [OperationKeys.CREATE]);
      Metadata.set(CacheRoot, gatesKey, []);
      const changed = engine.getDecorators(instance, { operation: OperationKeys.CREATE });
      const changedName = childByNameOrOf(changed, 'name');
      expect(changedName?.props?.[NgxRenderingEngine.HIDDEN_ON_KEY]).toEqual([OperationKeys.CREATE]);
      expect((changedName?.props?.['visibility'] as { hidden?: boolean })?.hidden).toBe(true);
      const update = engine.getDecorators(instance, { operation: OperationKeys.UPDATE });
      const updateName = childByNameOrOf(update, 'name');
      expect(updateName?.props?.[NgxRenderingEngine.HIDDEN_ON_KEY]).toEqual([OperationKeys.CREATE]);
      expect((updateName?.props?.['visibility'] as { hidden?: boolean })?.hidden).toBe(false);
    } finally {
      Metadata.set(CacheRoot, hiddenKey, original);
      Metadata.set(CacheRoot, gatesKey, originalGates);
    }
  });

  it('replaces array-valued @uichild properties with the declared schema and preserves collection values', () => {
    const items = [new CacheLeaf({ name: 'first' }), new CacheLeaf({ name: 'second' })];
    const instance = new CacheRoot({
      name: 'root',
      items,
      scalarChild: new CacheLeaf({ name: 'scalar' }),
      tags: ['a', 'b'],
    });
    const definition = engine.getDecorators(instance, {});

    // The original model and its collection array are untouched.
    expect(instance.items).toBe(items);
    expect(instance.items.map((item) => item.name)).toEqual(['first', 'second']);

    const collectionChild = childByNameOrOf(definition, CacheLeaf.name, 'items');
    expect(collectionChild).toBeDefined();
    expect(collectionChild?.tag).toBe('cache-fieldset');
    expect(collectionChild?.children?.map((child) => child.props?.name)).toEqual(['name']);
    expect(
      (collectionChild?.children as Array<{ props?: Record<string, unknown> }> | undefined)?.[0]?.props?.['path']
    ).toBe('items.name');

    const scalarChild = childByNameOrOf(definition, CacheLeaf.name, 'scalarChild');
    expect(scalarChild).toBeDefined();
    expect((scalarChild?.children as Array<{ props?: Record<string, unknown> }> | undefined)?.[0]?.props).toMatchObject(
      { path: 'scalarChild.name', value: 'scalar' }
    );

    const tags = childByNameOrOf(definition, 'tags');
    expect(tags?.props?.['value']).toEqual(['a', 'b']);

    const again = engine.getDecorators(instance, {});
    expect(again.tag).toBe(definition.tag);
    expect(again.children?.map((child) => [child.tag, child.props?.['name'], child.props?.['childOf']])).toEqual(
      definition.children?.map((child) => [child.tag, child.props?.['name'], child.props?.['childOf']])
    );
    expect(instance.items).toBe(items);
  });

  it('returns defensive copies from cached metadata helpers so caller mutations cannot poison later renders', () => {
    const instance = new CacheRoot({ name: 'root', tags: [] });
    const helpers = NgxRenderingEngine as unknown as {
      hiddenOperationsFor(owner: typeof CacheRoot, name: string): string[] | undefined;
      childPropertiesFor(ctor: typeof CacheRoot): string[];
    };

    const operations = helpers.hiddenOperationsFor(CacheRoot, 'name');
    expect(operations).toEqual([OperationKeys.UPDATE]);
    operations?.push(OperationKeys.CREATE);
    expect(helpers.hiddenOperationsFor(CacheRoot, 'name')).toEqual([OperationKeys.UPDATE]);

    const childProperties = helpers.childPropertiesFor(CacheRoot);
    expect(childProperties).toEqual(expect.arrayContaining(['items', 'scalarChild']));
    const snapshot = [...childProperties];
    childProperties.length = 0;
    expect(helpers.childPropertiesFor(CacheRoot)).toEqual(snapshot);

    const definition = engine.getDecorators(instance, {});
    const nameProps = childByNameOrOf(definition, 'name')?.props as Record<string, unknown> | undefined;
    const hiddenOps = nameProps?.[NgxRenderingEngine.HIDDEN_ON_KEY] as string[] | undefined;
    expect(hiddenOps).toEqual([OperationKeys.UPDATE]);
    hiddenOps?.push(OperationKeys.CREATE);

    const again = engine.getDecorators(instance, {});
    expect(childByNameOrOf(again, 'name')?.props?.[NgxRenderingEngine.HIDDEN_ON_KEY]).toEqual([
      OperationKeys.UPDATE,
    ]);
  });

  it('invalidates cached child properties after an @uichild metadata change', () => {
    const helpers = NgxRenderingEngine as unknown as {
      childPropertiesFor(ctor: typeof CacheRoot): string[];
    };
    const propertyKey = Metadata.key(UIKeys.REFLECT, DecorationKeys.PROPERTIES, 'tags');
    const original = Metadata.get(CacheRoot, propertyKey);
    expect(helpers.childPropertiesFor(CacheRoot)).not.toContain('tags');
    try {
      Metadata.set(CacheRoot, propertyKey, {
        ...original,
        [UIKeys.CHILD]: { name: CacheLeaf.name, props: { name: 'tags' } },
      });
      expect(helpers.childPropertiesFor(CacheRoot)).toContain('tags');
    } finally {
      Metadata.set(CacheRoot, propertyKey, original);
    }
    expect(helpers.childPropertiesFor(CacheRoot)).not.toContain('tags');
  });
});
