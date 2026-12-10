/**
 * @module lib/engine/visibility.spec
 * @description End-to-end visibility contract tests for boolean `hidden`, `includeHidden`,
 * `renderSatisfied`, legacy array `hidden`, subtree inheritance, render hooks and `0`/`false` payloads.
 */
import { Component, EnvironmentInjector, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, type ModelArg, required } from '@decaf-ts/decorator-validation';
import {
  hideFor,
  hideOn,
  HTML5InputTypes,
  showFor,
  uichild,
  uielement,
  uihandlers,
  uilayout,
  uilayoutprop,
  uimodel,
  uion,
  uionrender,
} from '@decaf-ts/ui-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine, registerProductionRendererComponents } from '../../tests/TestEngine';
import { DcfCrudFieldComponent } from '../components/crud-field/crud-field.component';
import { DcfCrudFormComponent } from '../components/crud-form/crud-form.component';
import { DcfRendererComponent } from '../components/renderer/renderer.component';
import type { KeyValue } from '../shared/types';
import { NgxRenderingEngine } from './NgxRenderingEngine';
import type { RenderDefinition } from './types';

const hookCalls: Array<{ name: unknown; value: unknown }> = [];
const clickCalls: Array<{ prop: unknown }> = [];

class TrackedHooksHandler {
  render(_component: unknown, name: unknown, value: unknown): void {
    hookCalls.push({ name, value });
  }
}

class TrackedClickHandler {
  handleClick(_component: unknown, _event: unknown, prop: unknown): void {
    clickCalls.push({ prop });
  }
}

class RootSubmitHandler {
  handle(): void {}
}

@uilayout('ngx-decaf-crud-form', true, 1)
@uihandlers({ submit: RootSubmitHandler })
@model()
class VisibilityMatrixModel extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Visible', type: 'text' })
  @uion({ render: () => TrackedHooksHandler, handleClick: () => TrackedClickHandler })
  @uilayoutprop(1, 1)
  visibleField!: string;

  @required()
  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', { label: 'Hidden', type: 'text' })
  @uion({ render: () => TrackedHooksHandler, handleClick: () => TrackedClickHandler })
  @uilayoutprop(1, 1)
  hiddenField!: string;

  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', { label: 'Audit', type: 'text' })
  @uilayoutprop(2, 1)
  auditField!: string;

  constructor(args: ModelArg<VisibilityMatrixModel> = {}) {
    super(args);
  }
}

@uilayout('ngx-decaf-crud-form', true, 1)
@uihandlers({ submit: RootSubmitHandler })
@model()
class UpdateHiddenModel extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Visible', type: 'text' })
  @uilayoutprop(1, 1)
  visibleField!: string;

  @hideOn(OperationKeys.UPDATE)
  @uielement('ngx-decaf-crud-field', { label: 'Update Hidden', type: 'text' })
  @uilayoutprop(2, 1)
  updateHiddenField!: string;

  constructor(args: ModelArg<UpdateHiddenModel> = {}) {
    super(args);
  }
}

@uilayout('ngx-decaf-crud-form', true, 1)
@uihandlers({ submit: RootSubmitHandler })
@model()
class ReadonlyFalseHideOnModel extends Model {
  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', { label: 'Editable', type: HTML5InputTypes.NUMBER, readonly: false })
  @uilayoutprop(1, 1)
  editableField!: number;

  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', { label: 'Legacy', type: HTML5InputTypes.NUMBER })
  @uilayoutprop(2, 1)
  legacyField!: number;

  constructor(args: ModelArg<ReadonlyFalseHideOnModel> = {}) {
    super(args);
  }
}

@uimodel('ngx-decaf-crud-form', { cols: 2, rows: 1 })
@uihandlers({ submit: RootSubmitHandler })
@model()
class SingleFieldIncludeHiddenModel extends Model {
  @required()
  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', { label: 'Included Hidden', type: 'text', includeHidden: true })
  @uion({ render: () => TrackedHooksHandler, handleClick: () => TrackedClickHandler })
  @uilayoutprop(1, 1)
  includedField!: string;

  @required()
  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', { label: 'Omitted Hidden', type: 'text' })
  @uion({ render: () => TrackedHooksHandler })
  @uilayoutprop(2, 1)
  omittedField!: string;

  constructor(args: ModelArg<SingleFieldIncludeHiddenModel> = {}) {
    super(args);
  }
}

@uimodel('ngx-decaf-crud-form', {})
@model()
class FalsyHiddenModel extends Model {
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  name!: string;

  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', { label: 'Hidden Zero', type: HTML5InputTypes.NUMBER })
  hiddenZero!: number;

  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', { label: 'Hidden False', type: HTML5InputTypes.CHECKBOX })
  hiddenFalse!: boolean;

  @uielement('ngx-decaf-crud-field', { label: 'Visible Zero', type: HTML5InputTypes.NUMBER })
  visibleZero!: number;

  @uielement('ngx-decaf-crud-field', { label: 'Visible False', type: HTML5InputTypes.CHECKBOX })
  visibleFalse!: boolean;

  constructor(args: ModelArg<FalsyHiddenModel> = {}) {
    super(args);
  }
}

@uimodel('', {})
@uihandlers({ render: TrackedHooksHandler })
@model()
class HiddenSubtreeChildModel extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Sub Required', type: 'text' })
  @uion({ render: () => TrackedHooksHandler, handleClick: () => TrackedClickHandler })
  subRequired!: string;

  @uielement('ngx-decaf-crud-field', { label: 'Sub Zero', type: HTML5InputTypes.NUMBER })
  subZero!: number;

  constructor(args: ModelArg<HiddenSubtreeChildModel> = {}) {
    super(args);
  }
}

@uimodel('ngx-decaf-crud-form', { cols: 2, rows: 1 })
@model()
class HiddenFieldsetParentModel extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Title', type: 'text' })
  title!: string;

  @hideFor('tenant:secret')
  @uichild(HiddenSubtreeChildModel.name, 'ngx-decaf-fieldset', { multiple: false, required: true })
  details!: HiddenSubtreeChildModel;

  constructor(args: ModelArg<HiddenFieldsetParentModel> = {}) {
    super(args);
  }
}

@uimodel('ngx-decaf-crud-form', { cols: 2, rows: 1 })
@model()
class IncludedFieldsetParentModel extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Title', type: 'text' })
  title!: string;

  @hideFor('tenant:secret')
  @uichild(HiddenSubtreeChildModel.name, 'ngx-decaf-fieldset', {
    multiple: false,
    required: true,
    includeHidden: true,
  })
  details!: HiddenSubtreeChildModel;

  constructor(args: ModelArg<IncludedFieldsetParentModel> = {}) {
    super(args);
  }
}

@showFor('tenant:alpha')
@uimodel('ngx-decaf-crud-form', {})
@model()
class ShowDeniedClassModel extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Secret', type: 'text' })
  @uionrender(() => TrackedHooksHandler)
  secret!: string;

  constructor(args: ModelArg<ShowDeniedClassModel> = {}) {
    super(args);
  }
}

@hideFor('tenant:blocked')
@uimodel('ngx-decaf-crud-form', {})
@uihandlers({ render: TrackedHooksHandler })
@model()
class HideDeniedClassModel extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Blocked', type: 'text' })
  blocked!: string;

  constructor(args: ModelArg<HideDeniedClassModel> = {}) {
    super(args);
  }
}

@Component({
  selector: 'ngx-decaf-visibility-test-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" [operation]="operation()" [globals]="globals()" />`,
})
class VisibilityTestHostComponent {
  readonly source = input<Model>();
  readonly operation = input<string>(OperationKeys.CREATE);
  readonly globals = input<Record<string, unknown>>({});
}

describe('Boolean hidden / includeHidden visibility contract', () => {
  beforeEach(async () => {
    hookCalls.length = 0;
    clickCalls.length = 0;
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [VisibilityTestHostComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
  });

  async function renderModel(
    source: Model,
    operation: string = OperationKeys.CREATE,
    globals: Record<string, unknown> = {}
  ): Promise<ComponentFixture<VisibilityTestHostComponent>> {
    const fixture = TestBed.createComponent(VisibilityTestHostComponent);
    fixture.componentRef.setInput('source', source);
    fixture.componentRef.setInput('operation', operation);
    fixture.componentRef.setInput('globals', { operation, ...globals });
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
    return fixture;
  }

  function crudFormOf(fixture: ComponentFixture<VisibilityTestHostComponent>): DcfCrudFormComponent {
    return fixture.debugElement.query(By.css('ngx-decaf-crud-form')).componentInstance as DcfCrudFormComponent;
  }

  function fieldOf(
    fixture: ComponentFixture<VisibilityTestHostComponent>,
    name: string
  ): DcfCrudFieldComponent | undefined {
    const de = fixture.debugElement
      .queryAll(By.css('ngx-decaf-crud-field'))
      .find((entry) => (entry.componentInstance as DcfCrudFieldComponent).name() === name);
    return de?.componentInstance as DcfCrudFieldComponent | undefined;
  }

  it('visible row: creates component, validates/submits control, and runs render hook', async () => {
    const fixture = await renderModel(new VisibilityMatrixModel({ visibleField: 'ok' }), OperationKeys.CREATE);
    const form = crudFormOf(fixture);
    const formGroup = form.formGroup as FormGroup;

    const visibleEl = fixture.nativeElement.querySelector('[data-name="visibleField"]') as HTMLElement;
    expect(visibleEl).toBeTruthy();
    expect(visibleEl.closest('ngx-decaf-col')?.classList.contains('dcf-hidden')).toBe(false);
    expect(formGroup.get('visibleField')).toBeTruthy();
    expect(hookCalls.map((call) => call.name)).toContain('visibleField');

    formGroup.get('visibleField')?.setValue('');
    expect(await form.submit()).toBe(false);

    const emitted: KeyValue[] = [];
    form.submitEvent.subscribe((e) => emitted.push(e as unknown as KeyValue));
    formGroup.get('visibleField')?.setValue('hello');
    await form.submit();
    expect(emitted).toHaveLength(1);
    expect(emitted[0]['data']).toEqual({ visibleField: 'hello' });
  });

  it('hidden === true (no includeHidden): creates NO component, NO layout col gap, NO control, NO render hook', async () => {
    const fixture = await renderModel(
      new VisibilityMatrixModel({ visibleField: 'ok', hiddenField: 'secret' }),
      OperationKeys.CREATE
    );
    const form = crudFormOf(fixture);
    const formGroup = form.formGroup as FormGroup;

    expect(fixture.nativeElement.querySelector('[data-name="hiddenField"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-name="auditField"]')).toBeNull();
    // Only 1 col rendered (no empty columns or extra row for row 2's hidden auditField)
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-grid')).toHaveLength(1);
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-col')).toHaveLength(1);
    expect(formGroup.get('hiddenField')).toBeNull();
    expect(formGroup.get('auditField')).toBeNull();
    expect(hookCalls.map((call) => call.name)).toEqual(['visibleField']);

    const emitted: KeyValue[] = [];
    form.submitEvent.subscribe((e) => emitted.push(e as unknown as KeyValue));
    await form.submit();
    expect(emitted).toHaveLength(1);
    expect(emitted[0]['data']).toEqual({ visibleField: 'ok' });
    expect(emitted[0]['data']).not.toHaveProperty('hiddenField');
  });

  it('hidden === true + includeHidden === true: creates visually hidden component + col, validates/submits control, skips ONLY render hook', async () => {
    const fixture = await renderModel(
      new VisibilityMatrixModel({ visibleField: 'ok', hiddenField: '', auditField: 'a1' }),
      OperationKeys.CREATE,
      { includeHidden: true }
    );
    const form = crudFormOf(fixture);
    const formGroup = form.formGroup as FormGroup;

    const hiddenHost = fixture.nativeElement.querySelector('ngx-decaf-crud-field[hidden]') as HTMLElement;
    expect(hiddenHost).toBeTruthy();
    expect(hiddenHost.classList.contains('dcf-hidden')).toBe(true);
    expect(hiddenHost.closest('ngx-decaf-col')?.classList.contains('dcf-hidden')).toBe(true);

    // Control exists and @required() is enforced
    expect(formGroup.get('hiddenField')).toBeTruthy();
    expect(await form.submit()).toBe(false);

    // Only visibleField ran render hook; hiddenField skipped render hook
    expect(hookCalls.map((call) => call.name)).toEqual(['visibleField']);

    // Other handler/event wiring (handleClick) stays active on the hidden field
    const hiddenCmp = fieldOf(fixture, 'hiddenField')!;
    await hiddenCmp.handleClick(new MouseEvent('click'));
    expect(clickCalls).toEqual([{ prop: 'hiddenField' }]);

    const emitted: KeyValue[] = [];
    form.submitEvent.subscribe((e) => emitted.push(e as unknown as KeyValue));
    formGroup.get('hiddenField')?.setValue('included');
    await form.submit();
    expect(emitted).toHaveLength(1);
    expect(emitted[0]['data']).toEqual({ visibleField: 'ok', hiddenField: 'included', auditField: 'a1' });
  });

  it('subtree inheritance: hidden fieldset without includeHidden creates no fieldset, no grandchild controls, no hooks', async () => {
    const fixture = await renderModel(new HiddenFieldsetParentModel({ title: 'Parent' }), OperationKeys.CREATE, {
      namespaces: ['tenant:secret'],
    });
    const form = crudFormOf(fixture);
    const formGroup = form.formGroup as FormGroup;

    expect(fixture.nativeElement.querySelector('ngx-decaf-fieldset')).toBeNull();
    expect(fixture.nativeElement.querySelector('[data-name="subRequired"]')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-col')).toHaveLength(1);
    expect(formGroup.get('details')).toBeNull();
    expect(hookCalls).toEqual([]);

    const emitted: KeyValue[] = [];
    form.submitEvent.subscribe((e) => emitted.push(e as unknown as KeyValue));
    await form.submit();
    expect(emitted).toHaveLength(1);
    expect(emitted[0]['data']).toEqual({ title: 'Parent' });
  });

  it('subtree inheritance: hidden fieldset with includeHidden inherits hidden + includeHidden to grandchildren and skips render hooks', async () => {
    const fixture = await renderModel(
      new IncludedFieldsetParentModel({
        title: 'Parent',
        details: new HiddenSubtreeChildModel({ subRequired: '', subZero: 0 }),
      }),
      OperationKeys.CREATE,
      { namespaces: ['tenant:secret'] }
    );
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('ngx-decaf-fieldset')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('[data-name="subRequired"]')).toBeTruthy();
    });

    const fieldsetHost = fixture.nativeElement.querySelector('ngx-decaf-fieldset') as HTMLElement;
    expect(fieldsetHost.hidden).toBe(true);
    expect(fieldsetHost.classList.contains('dcf-hidden')).toBe(true);
    expect(fieldsetHost.closest('ngx-decaf-col')?.classList.contains('dcf-hidden')).toBe(true);

    const subField = fieldOf(fixture, 'subRequired')!;
    expect(subField.isHidden).toBe(true);
    expect(subField.visibility()?.hidden).toBe(true);
    const subHost = fixture.nativeElement
      .querySelector('[data-name="subRequired"]')
      ?.closest('ngx-decaf-crud-field') as HTMLElement;
    expect(subHost.hidden).toBe(true);
    expect(subHost.classList.contains('dcf-hidden')).toBe(true);
    expect(subHost.closest('ngx-decaf-col')?.classList.contains('dcf-hidden')).toBe(true);

    // Render hooks on fieldset AND grandchild are skipped; handleClick on grandchild stays wired
    expect(hookCalls).toEqual([]);
    await subField.handleClick(new MouseEvent('click'));
    expect(clickCalls).toEqual([{ prop: 'subRequired' }]);

    const form = crudFormOf(fixture);
    const formGroup = form.formGroup as FormGroup;
    expect(formGroup.get('details.subRequired')).toBeTruthy();
    expect(await form.submit()).toBe(false);

    const emitted: KeyValue[] = [];
    form.submitEvent.subscribe((e) => emitted.push(e as unknown as KeyValue));
    formGroup.get('details.subRequired')?.setValue('filled');
    await form.submit();
    expect(emitted).toHaveLength(1);
    expect(emitted[0]['data']).toEqual({
      title: 'Parent',
      details: { subRequired: 'filled', subZero: 0 },
    });
  });

  it('preserves 0 and false payloads for hidden + includeHidden controls while leaving visible fields unchanged', async () => {
    const fixture = await renderModel(
      new FalsyHiddenModel({
        name: 'item',
        hiddenZero: 0,
        hiddenFalse: false,
        visibleZero: 0,
        visibleFalse: false,
      }),
      OperationKeys.CREATE,
      { includeHidden: true }
    );
    const form = crudFormOf(fixture);
    const formGroup = form.formGroup as FormGroup;

    expect(formGroup.get('hiddenZero')?.value).toBe(0);
    expect(formGroup.get('hiddenFalse')?.value).toBe(false);
    expect(formGroup.get('visibleZero')?.value).toBeUndefined();
    expect(formGroup.get('visibleFalse')?.value).toBeUndefined();

    const emitted: KeyValue[] = [];
    form.submitEvent.subscribe((e) => emitted.push(e as unknown as KeyValue));
    await form.submit();
    expect(emitted).toHaveLength(1);
    expect(emitted[0]['data']).toMatchObject({
      name: 'item',
      hiddenZero: 0,
      hiddenFalse: false,
    });
  });

  it('renderSatisfied === false: creates nothing, no form group, no controls, no render hook', async () => {
    const fixture = await renderModel(new ShowDeniedClassModel({ secret: 'top' }), OperationKeys.CREATE, {
      namespace: 'tenant:beta',
    });

    expect(fixture.nativeElement.querySelector('ngx-decaf-crud-form')).toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-crud-field')).toBeNull();
    expect(hookCalls).toEqual([]);

    const engine = NgxRenderingEngine.instance();
    const res = engine.renderRequest({
      source: { kind: 'model', model: new ShowDeniedClassModel({ secret: 'top' }) },
      operation: OperationKeys.CREATE,
      globals: { operation: OperationKeys.CREATE, namespace: 'tenant:beta' },
      injector: fixture.componentRef.injector,
    });
    expect(res.componentType).toBeUndefined();
    expect(res.instance).toBeUndefined();
    expect(res.formGroup).toBeUndefined();
    res.session.destroy();
  });

  it('class-level hide gate without includeHidden creates nothing; with includeHidden creates hidden and skips render hook', async () => {
    const hiddenFixture = await renderModel(new HideDeniedClassModel({ blocked: '' }), OperationKeys.CREATE, {
      namespace: 'tenant:blocked',
    });
    expect(hiddenFixture.nativeElement.querySelector('ngx-decaf-crud-form')).toBeNull();
    expect(hookCalls).toEqual([]);

    const includedFixture = await renderModel(new HideDeniedClassModel({ blocked: '' }), OperationKeys.CREATE, {
      namespace: 'tenant:blocked',
      includeHidden: true,
    });
    const formHost = includedFixture.nativeElement.querySelector('ngx-decaf-crud-form') as HTMLElement;
    expect(formHost).toBeTruthy();
    expect(formHost.hidden).toBe(true);
    expect(formHost.classList.contains('dcf-hidden')).toBe(true);
    expect(hookCalls).toEqual([]);
    const form = crudFormOf(includedFixture);
    expect((form.formGroup as FormGroup).get('blocked')).toBeTruthy();
    expect(await form.submit()).toBe(false);
  });

  it('C12 (AD-024): @hideOn(CREATE) on UPDATE is created as read-only text, not an editable control; @hideOn(UPDATE) on UPDATE creates nothing', async () => {
    const createFixture = await renderModel(
      new VisibilityMatrixModel({ visibleField: 'v', hiddenField: 'secret', auditField: 'a' }),
      OperationKeys.CREATE
    );
    const createForm = crudFormOf(createFixture);
    const createGroup = createForm.formGroup as FormGroup;
    expect(createFixture.nativeElement.querySelector('[data-name="hiddenField"]')).toBeNull();
    expect(createGroup.get('hiddenField')).toBeNull();
    const createEmitted: KeyValue[] = [];
    createForm.submitEvent.subscribe((e) => createEmitted.push(e as unknown as KeyValue));
    await createForm.submit();
    expect(createEmitted[0]['data']).toEqual({ visibleField: 'v' });

    hookCalls.length = 0;
    const updateFixture = await renderModel(
      new VisibilityMatrixModel({ visibleField: 'v', hiddenField: 'h', auditField: 'a' }),
      OperationKeys.UPDATE
    );
    expect(updateFixture.nativeElement.querySelector('[data-name="hiddenField"]')).toBeTruthy();
    expect(updateFixture.nativeElement.querySelector('[data-name="auditField"]')).toBeTruthy();
    expect(fieldOf(updateFixture, 'hiddenField')?.readonly()).toBe(true);
    expect(fieldOf(updateFixture, 'hiddenField')?.type()).toBe(HTML5InputTypes.TEXT);
    expect(fieldOf(updateFixture, 'auditField')?.readonly()).toBe(true);
    const hiddenOnUpdate = await renderModel(
      new UpdateHiddenModel({ visibleField: 'v', updateHiddenField: 'u' }),
      OperationKeys.UPDATE
    );
    expect(hiddenOnUpdate.nativeElement.querySelector('[data-name="visibleField"]')).toBeTruthy();
    expect(hiddenOnUpdate.nativeElement.querySelector('[data-name="updateHiddenField"]')).toBeNull();
    expect((crudFormOf(hiddenOnUpdate).formGroup as FormGroup).get('updateHiddenField')).toBeNull();
  });

  it('C13: hidden field with includeHidden: true is created with dcf-hidden, registered, validated and submitted (0 and false included), and skips render hook', async () => {
    const fixture = await renderModel(
      new FalsyHiddenModel({ name: 'ok', hiddenZero: 0, hiddenFalse: false }),
      OperationKeys.CREATE,
      { includeHidden: true }
    );
    const form = crudFormOf(fixture);
    const formGroup = form.formGroup as FormGroup;

    const zeroHost = fixture.nativeElement
      .querySelector('[data-name="hiddenZero"]')
      ?.closest('ngx-decaf-crud-field') as HTMLElement;
    const falseHost = fixture.nativeElement
      .querySelector('[data-name="hiddenFalse"]')
      ?.closest('ngx-decaf-crud-field') as HTMLElement;
    expect(zeroHost).toBeTruthy();
    expect(falseHost).toBeTruthy();
    expect(zeroHost.classList.contains('dcf-hidden')).toBe(true);
    expect(falseHost.classList.contains('dcf-hidden')).toBe(true);
    expect(formGroup.get('hiddenZero')?.value).toBe(0);
    expect(formGroup.get('hiddenFalse')?.value).toBe(false);
    expect(hookCalls).toEqual([]);

    const emitted: KeyValue[] = [];
    form.submitEvent.subscribe((e) => emitted.push(e as unknown as KeyValue));
    await form.submit();
    expect(emitted).toHaveLength(1);
    expect(emitted[0]['data']).toMatchObject({ name: 'ok', hiddenZero: 0, hiddenFalse: false });

    const includedFixture = await renderModel(
      new SingleFieldIncludeHiddenModel({ includedField: '' }),
      OperationKeys.CREATE
    );
    expect(await crudFormOf(includedFixture).submit()).toBe(false);
    expect(hookCalls).toEqual([]);
  });

  it('C12 (AD-024): readonly: false in @uielement wins over @hideOn(CREATE) on UPDATE; absent readonly still forces read-only text', async () => {
    const fixture = await renderModel(
      new ReadonlyFalseHideOnModel({ editableField: 7, legacyField: 8 }),
      OperationKeys.UPDATE
    );
    const editable = fieldOf(fixture, 'editableField');
    const legacy = fieldOf(fixture, 'legacyField');
    expect(editable).toBeTruthy();
    expect(editable?.readonly()).toBeFalsy();
    expect(editable?.type()).toBe(HTML5InputTypes.NUMBER);
    expect(legacy?.readonly()).toBe(true);
    expect(legacy?.type()).toBe(HTML5InputTypes.TEXT);

    const create = await renderModel(new ReadonlyFalseHideOnModel({}), OperationKeys.CREATE);
    expect(create.nativeElement.querySelector('[data-name="editableField"]')).toBeNull();
    expect(create.nativeElement.querySelector('[data-name="legacyField"]')).toBeNull();
  });

  it('C12 (AD-024): both engine spots honour readonly: false and force read-only by default', () => {
    const engine = NgxRenderingEngine.instance();
    const key = NgxRenderingEngine.HIDDEN_ON_KEY;
    const injector = TestBed.inject(EnvironmentInjector);
    const field = (name: string, extra: Record<string, unknown> = {}) => ({
      tag: 'ngx-decaf-crud-field',
      props: { name, label: name, type: HTML5InputTypes.EMAIL, [key]: [OperationKeys.CREATE], ...extra },
    });

    // Spot 1: child preparation (form registration and readonly propagation).
    const parent = engine.renderNode(
      {
        tag: 'ngx-decaf-crud-field',
        props: { name: 'parent', label: 'parent', type: 'text' },
        children: [field('legacyChild'), field('editableChild', { readonly: false })],
      } as unknown as RenderDefinition,
      { injector, operation: OperationKeys.UPDATE }
    );
    // Spot 2: node materialization (readonly + forced text type).
    const legacy = engine.renderNode(field('legacy') as unknown as RenderDefinition, {
      injector,
      operation: OperationKeys.UPDATE,
    });
    const editable = engine.renderNode(field('editable', { readonly: false }) as unknown as RenderDefinition, {
      injector,
      operation: OperationKeys.UPDATE,
    });
    try {
      const [legacyChild, editableChild] = parent.children as RenderDefinition[];
      expect(legacyChild.props['readonly']).toBe(true);
      expect(editableChild.props['readonly']).toBe(false);

      expect(legacy.inputs['readonly']).toBe(true);
      expect(legacy.inputs['type']).toBe(HTML5InputTypes.TEXT);
      expect(legacy.inputs[key]).toBeUndefined();
      expect(editable.inputs['readonly']).toBe(false);
      expect(editable.inputs['type']).toBe(HTML5InputTypes.EMAIL);

      expect(NgxRenderingEngine.isLegacyReadonly({ [key]: [OperationKeys.CREATE] }, OperationKeys.CREATE)).toBe(false);
      expect(NgxRenderingEngine.isLegacyReadonly({ [key]: [OperationKeys.CREATE] }, OperationKeys.READ)).toBe(true);
      expect(NgxRenderingEngine.isLegacyReadonly({ hidden: [OperationKeys.CREATE] }, OperationKeys.UPDATE)).toBe(false);
    } finally {
      for (const r of [parent, legacy, editable]) r.componentRef?.destroy();
    }
  });

  it('C14: props.hidden === true with props.visibility.hidden === false renders the field as visible', () => {
    const engine = NgxRenderingEngine.instance();
    const def = {
      tag: 'ngx-decaf-crud-field',
      props: {
        name: 'plain',
        label: 'Plain',
        hidden: true,
        visibility: { hidden: false },
      },
    } as unknown as RenderDefinition;
    const result = engine.renderNode(def, {
      injector: TestBed.inject(EnvironmentInjector),
      operation: OperationKeys.CREATE,
    });
    try {
      expect(result.componentType).toBe(DcfCrudFieldComponent);
      const cmp = result.instance as DcfCrudFieldComponent;
      expect(cmp).toBeTruthy();
      expect(cmp.isHidden).toBe(false);
      result.componentRef?.changeDetectorRef.detectChanges();
      const host = result.componentRef?.location.nativeElement as HTMLElement;
      expect(host.classList.contains('dcf-hidden')).toBe(false);
    } finally {
      result.session.destroy();
    }
  });

  it('per-field includeHidden: true creates visually hidden field, validates/submits it, skips render hook, while sibling @hideOn without it stays omitted (no globals)', async () => {
    const fixture = await renderModel(new SingleFieldIncludeHiddenModel({ includedField: '' }), OperationKeys.CREATE);
    const form = crudFormOf(fixture);
    const formGroup = form.formGroup as FormGroup;

    const includedInput = fixture.nativeElement.querySelector('[data-name="includedField"]') as HTMLElement;
    expect(includedInput).toBeTruthy();
    const includedHost = includedInput.closest('ngx-decaf-crud-field') as HTMLElement;
    expect(includedHost.hidden).toBe(true);
    expect(includedHost.classList.contains('dcf-hidden')).toBe(true);
    expect(includedHost.closest('ngx-decaf-col')?.classList.contains('dcf-hidden')).toBe(true);

    expect(fixture.nativeElement.querySelector('[data-name="omittedField"]')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-col')).toHaveLength(1);
    expect(formGroup.get('omittedField')).toBeNull();

    expect(formGroup.get('includedField')).toBeTruthy();
    expect(await form.submit()).toBe(false);
    expect(hookCalls).toEqual([]);

    await fieldOf(fixture, 'includedField')!.handleClick(new MouseEvent('click'));
    expect(clickCalls).toEqual([{ prop: 'includedField' }]);

    const emitted: KeyValue[] = [];
    form.submitEvent.subscribe((e) => emitted.push(e as unknown as KeyValue));
    formGroup.get('includedField')?.setValue('kept');
    await form.submit();
    expect(emitted).toHaveLength(1);
    expect(emitted[0]['data']).toEqual({ includedField: 'kept' });
    expect(emitted[0]['data']).not.toHaveProperty('omittedField');
  });
});
