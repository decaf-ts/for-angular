/**
 * @module app/pages/alfred/category.page
 * @description Categories page pinned to the Category model.
 * @summary Extends the library page directive ({@link DcfPageDirective}) with this page's
 * identity only: locale root, pinned model and base route. All the CRUD page behavior — list/form
 * view switching, renderer event routing, submit persistence and the notification toast — is
 * inherited from the directive chain; nothing else is page-local.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, model, OnInit } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { DcfPageDirective } from 'src/lib/directives/page/page.directive';
import {
  DcfCardComponent,
  DcfContainerComponent,
  DcfCrudFormComponent,
  DcfListComponent,
  DcfRendererComponent,
} from '../../../lib/components';
import { provideDecafDynamicComponents } from '../../../lib/engine';
import { CPTKN } from '../../../lib/shared/constants';
import { CategoryModel } from '../../models/CategoryModel';

/**
 * @description Categories CRUD and list page for the Category model.
 * @summary Declarative page: `modelName` pins the Category model (the list derives the item
 * renderer and mapper from the CategoryModel decorators), `locale` roots the title catalog
 * (`Category.title` / `Category.<operation>`) and `basePath` drives the create/back navigations.
 * All the CRUD page behavior — list/form view switching, renderer event routing, submit
 * persistence and the notification toast — is inherited from the directive chain; nothing else is
 * page-local.
 * @class CategoryPage
 * @extends {DcfPageDirective<CategoryModel>}
 */
@Component({
  selector: 'app-category',
  templateUrl: './category.page.html',
  styleUrl: './category.page.scss',
  imports: [CommonModule, IonContent, DcfCardComponent, DcfContainerComponent, DcfRendererComponent],
  // The single renderer materializes the list on empty operation and, on CRUD operations, the
  // CategoryModel's @uimodel (ngx-decaf-crud-form) — both selectors must be registered here
  // (page declares what it hosts).
  providers: [
    {
      provide: CPTKN,
      useValue: provideDecafDynamicComponents(DcfListComponent, DcfCrudFormComponent),
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryPage implements OnInit {
  readonly locale = model('Category');
  readonly modelName = model<string>('CategoryModel');
  readonly route = model<string>('/Categories');
  readonly model: any = model();
  operation = input<string>('');
  readonly modelId = input<string>();

  /**
   * @description Seeds the page with a CategoryModel instance before the base bootstrap.
   * @summary Assigning the instance to the inherited `model` input is what pins the repository
   * resolution to this page's model — the class itself is registered by its `@model()` decorator
   * at import time, so no manual `Model.register` lives in the model file.
   * @return {Promise<void>} Resolves once the base initialization completed.
   */
  async ngOnInit(): Promise<void> {
    this.model.set(new CategoryModel());
  }
}
