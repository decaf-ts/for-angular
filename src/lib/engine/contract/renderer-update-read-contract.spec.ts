/**
 * @module lib/engine/contract/renderer-update-read-contract.spec
 * @description Prevents UPDATE transactions from rereading a record already loaded by the renderer.
 */
import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { pk } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model, model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import { uimodel } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfCrudFormComponent } from '../../components/crud-form/crud-form.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';
import type { IDcfRenderSession } from '../interfaces';
import { NgxRenderingEngine } from '../NgxRenderingEngine';
import type { DecafRepository } from '../../shared/types';

@model()
@uimodel('ngx-decaf-crud-form', {})
class RendererUpdateReadModel extends Model {
  @pk({ type: Number })
  id!: number;

  @required()
  name!: string;

  constructor(args: ModelArg<RendererUpdateReadModel> = {}) {
    super(args);
  }
}

@Component({
  template: `<ngx-decaf-renderer
    [model]="source()"
    [tag]="'ngx-decaf-crud-form'"
    [operation]="operation()"
    [modelId]="modelId()"
    [notification]="false"
  />`,
  imports: [DcfRendererComponent],
})
class RendererUpdateReadHost {
  readonly source = input<Model | string>();
  readonly operation = input<string>(OperationKeys.UPDATE);
  readonly modelId = input<string>('1');
}

describe('renderer UPDATE read contract', () => {
  let repository: DecafRepository<RendererUpdateReadModel>;

  beforeEach(async () => {
    registerProductionRendererComponents();
    NgxRenderingEngine.registerComponent('ngx-decaf-crud-form', DcfCrudFormComponent, true);
    await TestBed.configureTestingModule({
      imports: [RendererUpdateReadHost, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
  });

  it('loads once and skips the UPDATE existence read when submit has that record loaded', async () => {
    const fixture = TestBed.createComponent(RendererUpdateReadHost);
    const model = new RendererUpdateReadModel({ id: 1, name: 'before' });
    fixture.detectChanges();
    const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent))
      .componentInstance as DcfRendererComponent;
    renderer.modelName.set(RendererUpdateReadModel.name);
    repository = renderer.repository as DecafRepository<RendererUpdateReadModel>;
    await repository.create(model);
    const read = vi.spyOn(repository, 'read');
    const update = vi.spyOn(repository, 'update');

    fixture.componentRef.setInput('source', RendererUpdateReadModel.name);
    fixture.detectChanges();
    await vi.waitFor(() => expect(read).toHaveBeenCalledTimes(1));
    let form: DcfCrudFormComponent | undefined;
    await vi.waitFor(() => {
      fixture.detectChanges();
      const session = (renderer as unknown as { ownedSession?: IDcfRenderSession }).ownedSession;
      form = session?.componentRefs.find((ref) => ref.instance instanceof DcfCrudFormComponent)?.instance as
        | DcfCrudFormComponent
        | undefined;
      expect(form).toBeTruthy();
    });
    if (!form) throw new Error('Renderer did not materialize the CRUD form');
    form.formGroup = new FormGroup({ name: new FormControl('after') });

    await form.submit();
    await vi.waitFor(() => expect(update).toHaveBeenCalledTimes(1));
    await vi.waitFor(() => expect(renderer.modelId()).toBe(1));
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();

    // The update repository wrapper performs one read; the handler must not repeat its own
    // upsert check because the matching record is already in the renderer transaction context.
    expect(read).toHaveBeenCalledTimes(2);
  });
});
