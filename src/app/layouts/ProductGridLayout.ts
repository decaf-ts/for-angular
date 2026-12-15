/**
 * @module app/layouts/ProductGridLayout
 * @description Grid-mode product layout replica over the same Alfred models.
 */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uilayout, uilayoutprop, UIMediaBreakPoints } from '@decaf-ts/ui-decorators';
import { AIModel } from '../models/alfred';
import { SideLayout } from './SideLayout';
import { SIDE_COLUMN_CLASS } from './ProductLayout';

/** @description Two-column grid rendering the same entity and epi child models. */
@uilayout('ngx-decaf-layout', 3, 1, {
  borders: true,
  breakpoint: UIMediaBreakPoints.XLARGE,
})
@model()
export class ProductGridLayout extends Model {
  /** @description Entity fieldset at grid column one. */
  @uichild(AIModel.name, 'ngx-decaf-fieldset', {
    borders: false,
    required: true,
    breakpoint: UIMediaBreakPoints.XLARGE,
    ordenable: false,
    pk: 'id',
  })
  @uilayoutprop(2, 1)
  product!: AIModel;

  /** @description Epi column at grid column two, rendered by the library layout. */
  @uichild(SideLayout.name, 'ngx-decaf-layout', {
    cols: 1,
    rows: ['product.countries.title'],
    className: SIDE_COLUMN_CLASS,
  })
  @uilayoutprop(1, 1)
  epi!: SideLayout;

  constructor(args?: ModelArg<ProductGridLayout>) {
    super(args);
  }
}
