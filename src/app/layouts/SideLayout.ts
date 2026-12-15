/**
 * @module app/layouts/EpiLayout
 * @description Product-side documents and collection layout.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import { list, model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uimodel } from '@decaf-ts/ui-decorators';
import { AIPersonalityTrait, Country, Pricing } from '../models/alfred';

/** @description Mirrors the product epi column without ew-specific handlers and filters. */
@uimodel('ngx-decaf-crud-form', {})
@model()
export class SideLayout extends Model {
  /** @description Read-only country list. */
  @uichild(Country.name, 'ngx-decaf-list', {
    showSearchbar: false,
    title: 'product.countries.title',
    operation: OperationKeys.READ,
    operations: [OperationKeys.READ],
    showRefresher: false,
    readonly: true,
    icon: 'ti-file-barcode',
  })
  country!: Country;

  /** @description Multiple strength traits. */
  @list(AIPersonalityTrait, 'Array')
  @uichild(
    AIPersonalityTrait.name,
    'ngx-decaf-fieldset',
    {
      title: 'product.traits.label',
      showTitle: false,
      borders: false,
      required: false,
      ordenable: false,
      editable: false,
      multiple: true,
    },
    true
  )
  traits!: AIPersonalityTrait;

  /** @description Multiple pricing entries. */
  @list(Pricing, 'Array')
  @uichild(
    Pricing.name,
    'ngx-decaf-fieldset',
    {
      title: 'product.pricing.label',
      showTitle: false,
      borders: false,
      required: false,
      ordenable: false,
      editable: false,
      multiple: true,
    },
    true
  )
  pricing!: Pricing;

  constructor(args?: ModelArg<SideLayout>) {
    super(args);
  }
}
