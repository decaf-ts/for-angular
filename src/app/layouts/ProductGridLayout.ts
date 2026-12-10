/**
 * @module app/layouts/ProductGridLayout
 * @description Grid-mode product layout replica over the same Alfred models.
 */
import '@decaf-ts/for-angular';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uilayout, uilayoutprop, UIMediaBreakPoints } from '@decaf-ts/ui-decorators';
import { AIModel } from '../models/alfred';
import { AppSwitcherComponent } from '../components/switcher/switcher.component';
import { SideLayout } from './SideLayout';

/** @description Two-column grid rendering the same entity and epi child models. */
@uilayout('ngx-decaf-layout', 3, 1, {
  borders: true,
  breakpoint: UIMediaBreakPoints.XLARGE,
})
@model()
export class ProductGridLayout extends Model {
  /**
   * @description App component this model renders by tag (`app-switcher`). The rendering engine
   * does not read this property; the reference keeps the import alive, so evaluating this module
   * runs the component's `@Dynamic()` and registers its selector. Removing it lets TypeScript
   * drop the import, and the component never loads (`No Component registered under app-switcher`).
   */
  static ngxProviders = [AppSwitcherComponent];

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

  /** @description Epi switcher at grid column two. */
  @uichild(SideLayout.name, 'app-switcher', {
    type: 'column',
  })
  @uilayoutprop(1, 1)
  epi!: SideLayout;

  constructor(args?: ModelArg<ProductGridLayout>) {
    super(args);
  }
}
