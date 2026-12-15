/**
 * @module lib/engine/contract/crud-form-read-hook-contract.spec
 * @description Prevents duplicate child render hooks for non-form CRUD operations.
 */
import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Repository, Cascade, oneToMany, pk } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model, model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uielement, uimodel, uionrender } from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfFieldsetComponent } from '../../components/fieldset/fieldset.component';
import { DcfLayoutComponent } from '../../components/layout/layout.component';
import { DcfEmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';
import { NgxRenderingEngine } from '../NgxRenderingEngine';

const renderCalls: string[] = [];

class HookHandler {
  render(component: { operation: () => string }, _name: string, _value: unknown): void {
    renderCalls.push(component.operation());
  }
}

@uimodel('', {})
@model()
class HookContractChild extends Model {
  @pk({ type: Number })
  id!: number;

  @uielement('ngx-decaf-empty-state', { title: 'name' })
  name!: string;

  constructor(args: ModelArg<HookContractChild> = {}) {
    super(args);
  }
}

@uimodel('ngx-decaf-crud-form', {})
@model()
class HookContractParent extends Model {
  @pk({ type: Number })
  id!: number;

  @oneToMany(() => HookContractChild, { update: Cascade.CASCADE, delete: Cascade.CASCADE }, true)
  @uichild(HookContractChild.name, 'ngx-decaf-fieldset', { required: true }, true)
  @uionrender(() => HookHandler)
  category!: HookContractChild[];

  constructor(args: ModelArg<HookContractParent> = {}) {
    super(args);
  }
}

@Component({
  selector: 'ngx-decaf-crud-form-hook-contract-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" [operation]="operation()" [modelId]="modelId()" />`,
})
class HookContractHost {
  readonly source = input<Model>();
  readonly operation = input<string>('');
  readonly modelId = input<number>(891);
}

describe('CRUD form render hook contract', () => {
  beforeEach(async () => {
    renderCalls.length = 0;
    registerProductionRendererComponents();
    NgxRenderingEngine.registerComponent('ngx-decaf-fieldset', DcfFieldsetComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-layout', DcfLayoutComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-empty-state', DcfEmptyStateComponent, true);
    await TestBed.configureTestingModule({
      imports: [HookContractHost, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
  });

  it('QUIRK renders a @uichild fieldset once in READ and UPDATE', async () => {
    const fixture = TestBed.createComponent(HookContractHost);
    const repository = Repository.forModel(HookContractParent);
    await repository.create(
      new HookContractParent({
        id: 891,
        category: [new HookContractChild({ id: 1, name: 'one' }), new HookContractChild({ id: 2, name: 'two' })],
      })
    );
    const loaded = await repository.read(891);

    for (const operation of [OperationKeys.READ, OperationKeys.UPDATE]) {
      renderCalls.length = 0;
      fixture.componentRef.setInput('source', loaded);
      fixture.componentRef.setInput('operation', operation);
      fixture.componentRef.setInput('modelId', 891);
      fixture.detectChanges();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(renderCalls.length).toBeGreaterThan(0);
      });
      await fixture.whenStable();
      await new Promise((resolve) => setTimeout(resolve, 0));
      fixture.detectChanges();

      expect(renderCalls).toEqual([operation]);
    }
  });
});
