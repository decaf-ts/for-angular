/**
 * @module lib/engine/contract/read-delete-no-form-group-contract.spec
 * @description Proves READ and DELETE renders do not create form state.
 */
import { Component, EnvironmentInjector, ViewChild, ViewContainerRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfCrudFormComponent } from '../../components/crud-form/crud-form.component';
import { DcfEmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { NgxRenderingEngine } from '../NgxRenderingEngine';
import type { IDcfRenderResult } from '../interfaces';
import type { RenderDefinition } from '../types';

const childRenderCalls: string[] = [];

@Component({
  template: '<ng-template #host></ng-template>',
  standalone: true,
})
class RenderHost {
  @ViewChild('host', { read: ViewContainerRef }) vcr!: ViewContainerRef;
  readonly injector = TestBed.inject(EnvironmentInjector);
}

describe('READ/DELETE form group engine contract', () => {
  let host: RenderHost;
  let engine: NgxRenderingEngine;

  beforeEach(async () => {
    childRenderCalls.length = 0;
    registerProductionRendererComponents();
    NgxRenderingEngine.registerComponent('ngx-decaf-empty-state', DcfEmptyStateComponent, true);
    await TestBed.configureTestingModule({
      imports: [RenderHost, TranslateModule.forRoot()],
      providers: [...provideTestEngine()],
    }).compileComponents();
    const fixture = TestBed.createComponent(RenderHost);
    fixture.detectChanges();
    host = fixture.componentInstance;
    engine = NgxRenderingEngine.instance();
  });

  function render(operation: string, props: Record<string, unknown> = {}, parentForm?: FormGroup): IDcfRenderResult {
    return engine.renderRequest({
      source: {
        kind: 'component',
        component: DcfCrudFormComponent,
        props,
        children: [
          {
            tag: 'ngx-decaf-empty-state',
            props: {
              title: 'Rendered child',
              name: 'child',
              events: {
                render: (component?: { operation?: () => string }) => {
                  if (component) childRenderCalls.push(component.operation?.() ?? operation);
                },
              },
            },
          } as unknown as RenderDefinition,
        ],
      },
      operation,
      parentForm,
      vcr: host.vcr,
      injector: host.injector,
    });
  }

  it.each([OperationKeys.READ, OperationKeys.DELETE])(
    'keeps %s render without a created form group',
    async (operation) => {
      const result = render(operation);
      await vi.waitFor(() => expect(childRenderCalls).toEqual([operation]));

      expect(result.session.formGroup).toBeUndefined();
      expect(result.formGroup).toBeUndefined();
      expect((result.instance as DcfCrudFormComponent).formGroup).toBeUndefined();
      expect(result.children).toHaveLength(1);
      expect(childRenderCalls).toEqual([operation]);
    }
  );

  it.each([OperationKeys.CREATE, OperationKeys.UPDATE])('keeps %s FormGroup behavior', (operation) => {
    const result = render(operation);
    expect(result.session.formGroup).toBeInstanceOf(FormGroup);
    expect(result.formGroup).toBe(result.session.formGroup);
    expect((result.instance as DcfCrudFormComponent).formGroup).toBe(result.formGroup);
  });

  it.each([OperationKeys.CREATE, OperationKeys.UPDATE])(
    'keeps %s FormArray behavior for multiple/pages',
    (operation) => {
      expect(render(operation, { multiple: true }).formGroup).toBeInstanceOf(FormArray);
      expect(render(operation, { pages: [1] }).formGroup).toBeInstanceOf(FormArray);
    }
  );

  it.each([OperationKeys.READ, OperationKeys.DELETE])('respects an explicit parentForm for %s', (operation) => {
    const parentForm = new FormGroup({ existing: new FormControl('kept') });
    const result = render(operation, {}, parentForm);
    expect(result.session.formGroup).toBe(parentForm);
    expect(result.formGroup).toBe(parentForm);
    expect((result.instance as DcfCrudFormComponent).formGroup).toBe(parentForm);
  });

  it.each([OperationKeys.READ, OperationKeys.DELETE])('does not create a group in renderNode for %s', (operation) => {
    const result = engine.renderNode(
      {
        tag: 'ngx-decaf-crud-form',
        props: { operation },
        children: [{ tag: 'ngx-decaf-empty-state', props: { title: 'Child' } } as unknown as RenderDefinition],
      } as unknown as RenderDefinition,
      { injector: host.injector, operation }
    );
    expect(result.session.formGroup).toBeUndefined();
    expect(result.children).toHaveLength(1);
    result.session.destroy();
  });

  it.each([OperationKeys.CREATE, OperationKeys.UPDATE])('creates a group in renderNode for %s', (operation) => {
    const result = engine.renderNode(
      {
        tag: 'ngx-decaf-crud-form',
        props: { operation },
        children: [{ tag: 'ngx-decaf-empty-state', props: { title: 'Child' } } as unknown as RenderDefinition],
      } as unknown as RenderDefinition,
      { injector: host.injector, operation }
    );
    expect(result.session.formGroup).toBeInstanceOf(FormGroup);
    result.session.destroy();
  });
});
