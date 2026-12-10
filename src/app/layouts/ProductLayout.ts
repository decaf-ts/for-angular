/**
 * @module app/layouts/ProductLayout
 * @description Product layout replica over existing Alfred models.
 */
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uilayout, uilayoutprop, UIMediaBreakPoints } from '@decaf-ts/ui-decorators';
import { AIModel } from '../models/alfred';
import { SideLayout } from './SideLayout';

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
  @uichild(SideLayout.name, 'app-switcher', {
    type: 'column',
  })
  @uilayoutprop(1)
  additional!: SideLayout;

  constructor(args?: ModelArg<ProductLayout>) {
    super(args);
  }
}
