/**
 * @module lib/engine/contract/operation-visibility-contract.spec
 * @description Characterization of how the operation shapes the rendered fields.
 * @summary Observed by rendering one decorated model under each CRUD operation through
 * `ngx-decaf-renderer`: `@hideOn` removes a field for the listed operations; a field hidden on CREATE becomes a
 * read-only text field on every other operation (`materializeDefinition`); READ and DELETE make every field
 * read-only (`prepareChildren`); each field receives the operation but does not inherit root handlers.
 */
import { Component, input } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { hideOn, uielement, uihandlers, uilayout, uilayoutprop } from '@decaf-ts/ui-decorators';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfCrudFieldComponent } from '../../components/crud-field/crud-field.component';
import { DcfLayoutComponent } from '../../components/layout/layout.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';
import { NgxRenderingEngine } from '../NgxRenderingEngine';

/** @description Marker handler for the root-only handler proof. */
class VisibilityHandler {}

/** @description Flex model with one normal, one audit-like and one create-only field. */
@uilayout('ngx-decaf-layout', true, 1)
@uihandlers({ submit: VisibilityHandler })
@model()
class VisibilityRules extends Model {
  /** @description Always visible. */
  @uielement('ngx-decaf-crud-field', { label: 'name', type: 'text' })
  @uilayoutprop(1)
  name!: string;

  /** @description Hidden on CREATE (audit-like). */
  @uielement('ngx-decaf-crud-field', { label: 'audit', type: 'text' })
  @hideOn(OperationKeys.CREATE)
  @uilayoutprop(1)
  audit!: string;

  /** @description Hidden on UPDATE and READ. */
  @uielement('ngx-decaf-crud-field', { label: 'only-create', type: 'text' })
  @hideOn(OperationKeys.UPDATE, OperationKeys.READ)
  @uilayoutprop(1)
  onlyCreate!: string;

  constructor(args: ModelArg<VisibilityRules> = {}) {
    super(args);
  }
}

/** @description Host binding a model and an operation. */
@Component({
  selector: 'ngx-decaf-visibility-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" [operation]="op()" />`,
})
class VisibilityHostComponent {
  /** @description Rendered model. */
  readonly source = input<Model>();
  /** @description Explicit operation. */
  readonly op = input<string>('');
}

/** @description What a rendered field reports. */
type FieldState = { name: string; readonly: boolean; type: unknown; operation: string };

describe('operation visibility contract — what each operation renders', () => {
  beforeEach(async () => {
    registerProductionRendererComponents();
    NgxRenderingEngine.registerComponent('ngx-decaf-layout', DcfLayoutComponent, true);
    NgxRenderingEngine.registerComponent('ngx-decaf-crud-field', DcfCrudFieldComponent, true);
    await TestBed.configureTestingModule({
      imports: [VisibilityHostComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
  });

  /**
   * @description Renders the model under an operation and reads the state of each field.
   * @param {string} operation - CRUD operation.
   * @return {Promise<{ fields: FieldState[]; handlers: string[][]; rootHandlers: string[] }>} Field and root handler keys.
   */
  async function renderUnder(
    operation: string
  ): Promise<{ fields: FieldState[]; handlers: string[][]; rootHandlers: string[] }> {
    const fixture = TestBed.createComponent(VisibilityHostComponent);
    fixture.componentRef.setInput('source', new VisibilityRules());
    fixture.componentRef.setInput('op', operation);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    const instances = fixture.debugElement
      .queryAll(By.css('ngx-decaf-crud-field'))
      .map((debug) => debug.componentInstance as DcfCrudFieldComponent);
    return {
      fields: instances.map((c) => ({
        name: c.name(),
        readonly: c.readonly(),
        type: c.type(),
        operation: c.operation(),
      })),
      handlers: instances.map((c) => Object.keys(c.handlers())),
      rootHandlers: Object.keys(fixture.debugElement.query(By.css('ngx-decaf-layout')).componentInstance.handlers()),
    };
  }

  it('CREATE: the audit field is absent; the rest are editable', async () => {
    const { fields } = await renderUnder(OperationKeys.CREATE);
    expect(fields.map((f) => f.name)).toEqual(['name', 'onlyCreate']);
    expect(fields.every((f) => !f.readonly)).toBe(true);
  });

  it('UPDATE: a field hidden on CREATE becomes a READ-ONLY text field (AD-024); hideOn(UPDATE) fields are gone', async () => {
    const { fields } = await renderUnder(OperationKeys.UPDATE);
    expect(fields.map((f) => f.name)).toEqual(['name', 'audit']);
    expect(fields.find((f) => f.name === 'name')!.readonly).toBe(false);
    expect(fields.find((f) => f.name === 'audit')).toMatchObject({ readonly: true, type: 'text' });
  });

  it('READ: every visible field is read-only and hideOn(READ) fields are gone', async () => {
    const { fields } = await renderUnder(OperationKeys.READ);
    expect(fields.map((f) => f.name)).toEqual(['name', 'audit']);
    expect(fields.every((f) => f.readonly)).toBe(true);
  });

  it('DELETE: every field is shown (nothing hides on DELETE here) and read-only', async () => {
    const { fields } = await renderUnder(OperationKeys.DELETE);
    expect(fields.map((f) => f.name)).toEqual(['name', 'audit', 'onlyCreate']);
    expect(fields.every((f) => f.readonly)).toBe(true);
  });

  it('every field receives the operation it was rendered under', async () => {
    for (const operation of [OperationKeys.CREATE, OperationKeys.UPDATE, OperationKeys.READ, OperationKeys.DELETE]) {
      const { fields } = await renderUnder(operation);
      expect(fields.every((f) => f.operation === operation)).toBe(true);
    }
  });

  it('fields do not inherit the root @uihandlers', async () => {
    const { handlers, rootHandlers } = await renderUnder(OperationKeys.UPDATE);
    expect(handlers).toEqual([[], []]);
    expect(rootHandlers).toContain('submit');
  });
});
