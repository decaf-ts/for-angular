import { Metadata } from '@decaf-ts/decoration';
import { Model, ValidationKeys } from '@decaf-ts/decorator-validation';
import { UIKeys } from '@decaf-ts/ui-decorators';
import { AIModel, AIPersonalityTrait, Country, Pricing } from '../models/alfred';
import appEn from '../../assets/i18n/en.json';
import appPt from '../../assets/i18n/pt.json';
import { NgxRenderingEngine } from '../../lib/engine/NgxRenderingEngine';
import { uiDecorationOf, uiListModelOf, uiModelOf } from '../../lib/engine/uidecorators/readers';
import libEn from '../../lib/i18n/data/en.json';
import libPt from '../../lib/i18n/data/pt.json';
import { ProductGridLayout } from './ProductGridLayout';
import { ProductLayout } from './ProductLayout';
import { SideLayout } from './SideLayout';

/** @description Resolves a registered app model by its runtime class name. */
function registeredModel(name: string) {
  const resolved = Model.get(name);
  if (!resolved) throw new Error(`Model ${name} is not registered`);
  return resolved;
}

describe('product layout replica contracts', () => {
  it('translation keys exist in all four catalogs', () => {
    const catalogs = [appEn, appPt, libEn, libPt];
    const keys = [
      'personalityTrait.name.label',
      'personalityTrait.level.label',
      'personalityTrait.description.label',
      'pricing.tier.label',
      'pricing.currency.label',
      'pricing.monthlyRate.label',
      'pricing.execution.label',
      'pricing.inputTokenRate.label',
      'pricing.outputTokenRate.label',
      'pricing.tokenRate.label',
      'product.strengths.label',
      'product.markets.label',
      'product.documents.title',
    ];
    const valueAt = (catalog: object, key: string): unknown =>
      key.split('.').reduce<unknown>((value, segment) => {
        if (!value || typeof value !== 'object') return undefined;
        return (value as Record<string, unknown>)[segment];
      }, catalog);

    for (const key of keys) {
      const values = catalogs.map((catalog) => valueAt(catalog, key));
      expect(
        values.every((value) => typeof value === 'string' && value.trim().length > 0),
        key
      ).toBe(true);
      expect(valueAt(appEn, key), key).not.toBe(valueAt(appPt, key));
      expect(valueAt(libEn, key), key).not.toBe(valueAt(libPt, key));
    }

    for (const key of [
      'created.label',
      'employee.id.label',
      'employee.id.placeholder',
      'employee.name.label',
      'employee.name.placeholder',
      'employee.occupation.label',
      'employee.occupation.placeholder',
      'product.countries.title',
      'product.traits.label',
      'product.pricing.label',
    ]) {
      for (const catalog of [appEn, appPt]) {
        const value = valueAt(catalog, key);
        expect(typeof value === 'string' && value.trim().length > 0, key).toBe(true);
      }
    }
  });

  it('C13 matches the ProductLayout contract', () => {
    const definition = NgxRenderingEngine.instance().getDecorators(new ProductLayout(), {});
    expect(definition.tag).toBe('ngx-decaf-crud-form');
    expect(definition.props).toMatchObject({ flexMode: true, cols: 1, borders: true, breakpoint: 'xlarge' });
    const [entity, epi] = definition.children ?? [];
    expect(entity?.tag).toBe('ngx-decaf-fieldset');
    expect(entity?.props).toMatchObject({
      col: 2,
      row: 1,
      borders: false,
      required: true,
      breakpoint: 'xlarge',
      ordenable: false,
      pk: 'id',
    });
    expect((entity?.props?.['model'] as Model).constructor.name).toBe(AIModel.name);
    expect(epi?.tag).toBe('ngx-decaf-layout');
    expect(epi?.props).toMatchObject({ col: 1, row: 1, cols: 1, rows: ['product.countries.title'] });
    expect(String(epi?.props?.['className'])).toContain('[&>*:nth-child(n+3)]:border-t');
    expect((epi?.props?.['model'] as Model).constructor.name).toBe(SideLayout.name);
  });

  it('C14 matches the SideLayout contract', () => {
    const definition = NgxRenderingEngine.instance().getDecorators(new SideLayout(), {});
    expect(definition.tag).toBe('ngx-decaf-crud-form');
    expect(uiModelOf(SideLayout)?.tag).toBe('ngx-decaf-crud-form');
    const [country, traits, pricing] = definition.children ?? [];
    expect(country?.tag).toBe('ngx-decaf-list');
    expect(country?.props).toMatchObject({
      showSearchbar: false,
      title: 'product.countries.title',
      operation: 'read',
      operations: ['read'],
      showRefresher: false,
      readonly: true,
      icon: 'ti-file-barcode',
    });
    expect((country?.props?.['model'] as Model).constructor.name).toBe(Country.name);
    for (const [child, modelName, title] of [
      [traits, AIPersonalityTrait.name, 'product.traits.label'],
      [pricing, Pricing.name, 'product.pricing.label'],
    ] as const) {
      expect(child?.tag).toBe('ngx-decaf-fieldset');
      expect(child?.props).toMatchObject({
        title,
        showTitle: false,
        borders: false,
        required: false,
        ordenable: false,
        editable: false,
        multiple: true,
      });
      expect((child?.props?.['model'] as Model).constructor.name).toBe(modelName);
      const property = child === traits ? 'traits' : 'pricing';
      expect(
        Metadata.get(SideLayout, Metadata.key(ValidationKeys.REFLECT, property, ValidationKeys.LIST))
      ).toMatchObject({ type: 'Array' });
    }
  });

  it('C15 alfred models carry the ew weights', () => {
    const entityDefinition = NgxRenderingEngine.instance().getDecorators(new AIModel(), {});
    expect(entityDefinition.tag).toBe('ngx-decaf-crud-form');
    expect(entityDefinition.props).toMatchObject({ flexMode: true, cols: 1 });

    const entity = registeredModel(AIModel.name);
    const strength = registeredModel(AIPersonalityTrait.name);
    const market = registeredModel(Pricing.name);
    const document = registeredModel(Country.name);
    expect(entity).toBe(AIModel);
    expect(strength).toBe(AIPersonalityTrait);
    expect(market).toBe(Pricing);
    expect(document).toBe(Country);

    const weightedFields: [string, [string, number][]][] = [
      [
        AIModel.name,
        [
          ['id', 1],
          ['name', 2],
          ['contextWindow', 2],
          ['priceSubscription', 1],
          ['pricePerTokenInput', 1],
          ['features', 1],
        ],
      ],
      [
        AIPersonalityTrait.name,
        [
          ['name', 1],
          ['level', 1],
          ['description', 1],
        ],
      ],
      [
        Pricing.name,
        [
          ['tier', 1],
          ['currency', 1],
          ['monthlyRate', 1],
          ['execution', 1],
          ['inputTokenRate', 1],
          ['outputTokenRate', 1],
          ['tokenRate', 1],
        ],
      ],
    ];
    for (const [modelName, fields] of weightedFields) {
      const resolved = registeredModel(modelName);
      for (const [field, weight] of fields) {
        const layout = uiDecorationOf(resolved, field)[UIKeys.UILAYOUTPROP] as
          { props?: Record<string, unknown> } | undefined;
        expect(layout?.props?.['col']).toBe(weight);
      }
    }
    expect(uiDecorationOf(entity, 'features')[UIKeys.ORDER]).toBe(UIKeys.LAST);
    expect(uiModelOf(strength)).toMatchObject({ tag: 'ngx-decaf-crud-form', props: { multiple: true } });
    expect(uiModelOf(market)).toMatchObject({ tag: 'ngx-decaf-crud-form', props: { multiple: true } });
    expect(uiListModelOf(document)?.item?.tag).toBe('ngx-decaf-list-item');
  });

  it('C16 grid variant uses the new models', () => {
    const definition = NgxRenderingEngine.instance().getDecorators(new ProductGridLayout(), {});
    expect(definition.tag).toBe('ngx-decaf-layout');
    expect(definition.props).toMatchObject({ flexMode: false, cols: 3, rows: 1 });
    const children = definition.children ?? [];
    expect(children.map((child) => (child.props?.['model'] as Model).constructor.name)).toEqual([
      AIModel.name,
      SideLayout.name,
    ]);
    expect(children.map((child) => child.tag)).toEqual(['ngx-decaf-fieldset', 'ngx-decaf-layout']);
    expect(Model.get('ReplicaLayout')).toBeUndefined();
    expect(Model.get('ReplicaGridLayout')).toBeUndefined();
    expect(Model.get('ReplicaSideLayout')).toBeUndefined();
    expect(Model.get('ReplicaItem')).toBeUndefined();
    expect(Model.get('ReplicaVariant')).toBeUndefined();
    expect(Model.get('ReplicaRegion')).toBeUndefined();
    expect(Model.get('ReplicaDocument')).toBeUndefined();
  });
});
