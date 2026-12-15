/**
 * @module app/layouts/ProductLayout
 * @description Product layout replica over existing Alfred models.
 */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uilayout, uilayoutprop, UIMediaBreakPoints } from '@decaf-ts/ui-decorators';
import { AIModel } from '../models/alfred';
import { SideLayout } from './SideLayout';

/**
 * @description Classes for the side column (Countries, traits, pricing) rendered by `ngx-decaf-layout`.
 * Applied to the row grid host; the arbitrary variants keep the spacing of the former switcher column
 * and draw a divider above each child from the third (traits, pricing), not under the title.
 */
export const SIDE_COLUMN_CLASS =
  'divide-y-0 [&>*:nth-child(n+3)]:border-t [&>*:nth-child(n+3)]:border-gray-200 dark:[&>*:nth-child(n+3)]:border-gray-700 [&>*:nth-child(n+3)]:pt-2 [&>*:nth-child(n+2):not(:last-child)]:pb-2';

/** @description Reproduces the ew ProductLayout row and its weighted columns. */
@uilayout('ngx-decaf-crud-form', true, 1, {
  borders: true,
  breakpoint: UIMediaBreakPoints.XLARGE,
})
@model()
export class ProductLayout extends Model {
  /** @description Entity fieldset at flex weight two. */
  @uichild(AIModel.name, 'ngx-decaf-fieldset', {
    borders: false,
    required: true,
    breakpoint: UIMediaBreakPoints.XLARGE,
    ordenable: false,
    pk: 'id',
  })
  @uilayoutprop(2)
  product!: AIModel;

  /** @description Epi column at flex weight one. */
  @uichild(SideLayout.name, 'ngx-decaf-layout', {
    cols: 1,
    rows: ['product.countries.title'],
    className: SIDE_COLUMN_CLASS,
  })
  @uilayoutprop(1)
  additional!: SideLayout;

  constructor(args?: ModelArg<ProductLayout>) {
    super(args);
  }
}
