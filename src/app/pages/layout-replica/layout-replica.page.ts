/**
 * @module app/pages/layout-replica/layout-replica.page
 * @description CRUD shell that lists AIModel records and renders the ProductLayout form.
 */
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { CrudOperations } from '@decaf-ts/db-decorators';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { CrudOperationRoles } from 'src/lib/shared/constants';
import { AIModel } from '../../models/alfred';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfCrudFieldComponent } from '../../../lib/components/crud-field/crud-field.component';
import { DcfCrudFormComponent } from '../../../lib/components/crud-form/crud-form.component';
import { DcfFieldsetComponent } from '../../../lib/components/fieldset/fieldset.component';
import { DcfCheckboxComponent } from '../../../lib/components/form-elements/checkbox/checkbox.component';
import { DcfInputFieldComponent } from '../../../lib/components/form-elements/input-field/input-field.component';
import { DcfSelectComponent } from '../../../lib/components/form-elements/select/select.component';
import { DcfTextAreaComponent } from '../../../lib/components/form-elements/text-area/text-area.component';
import { DcfLayoutComponent } from '../../../lib/components/layout/layout.component';
import { DcfListItemComponent } from '../../../lib/components/list/list-item/list-item.component';
import { DcfListComponent } from '../../../lib/components/list/list.component';
import { DcfRendererComponent } from '../../../lib/components/renderer/renderer.component';
import { DcfTabComponent } from '../../../lib/components/tab/tab.component';
import { AppSwitcherComponent } from '../../components/switcher/switcher.component';
import { ProductLayout } from '../../layouts/ProductLayout';

/** CRUD page for the ProductLayout replica. */
@Component({
  selector: 'app-layout-replica',
  templateUrl: './layout-replica.page.html',
  styleUrl: './layout-replica.page.scss',
  imports: [
    CommonModule,
    IonContent,
    TranslatePipe,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfListComponent,
    DcfRendererComponent,
  ],
  providers: [
    DcfCrudFormComponent,
    DcfRendererComponent,
    AppSwitcherComponent,
    DcfTabComponent,
    DcfCrudFieldComponent,
    DcfFieldsetComponent,
    DcfListItemComponent,
    DcfInputFieldComponent,
    DcfSelectComponent,
    DcfCheckboxComponent,
    DcfTextAreaComponent,
    DcfLayoutComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LayoutReplicaPage implements OnInit {
  get operations(): CrudOperations[] {
    return CrudOperationRoles;
  }
  readonly entityModel = new AIModel();
  readonly layoutModel = new ProductLayout();
  readonly operation = signal<CrudOperations | ''>('');
  readonly modelId = signal<string>('');
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const operation = params.get('operation') ?? '';
      this.operation.set(this.operations.includes(operation as CrudOperations) ? (operation as CrudOperations) : '');
      this.modelId.set(params.get('modelId') ?? '');
    });
  }
}
