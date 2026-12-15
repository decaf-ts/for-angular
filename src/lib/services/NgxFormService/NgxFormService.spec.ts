import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { FieldProperties, HTML5InputTypes } from '@decaf-ts/ui-decorators';
import { beforeEach, describe, expect, it } from 'vitest';
import { RenderingEngine } from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { AngularEngineKeys } from '../../shared/constants';
import { Model, ModelKeys, model, required } from '@decaf-ts/decorator-validation';
import { BaseComponentProps } from '../../shared/constants';
import { NgxFormService } from './NgxFormService';
import type { IFormComponentProperties } from '../../shared/interfaces';
import type { FormParent, KeyValue } from '../../shared/types';

const forms = new Map<string, FormParent>();

/**
 * @description Nested model fixture for a group inside the complex characterization model.
 * @class ComplexNestedModel
 */
@model()
class ComplexNestedModel extends Model {
  street!: string;
  @required()
  agree!: boolean;
  @required()
  legacy!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Complex characterization fixture: number, text, date, checkbox typed Boolean and
 * String, nested model group and a collection — every payload shape getFormData must preserve.
 * @class ComplexFormModel
 */
@model()
class ComplexFormModel extends Model {
  count!: number;
  name!: string;
  birthday!: Date;
  @required()
  agree!: boolean;
  @required()
  legacy!: string;
  address!: ComplexNestedModel;
  tags!: string[];

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * Builds a field through the same service entry the rendering engine uses.
 */
function addField(
  id: string,
  props: Record<string, unknown> | IFormComponentProperties,
  parentProps?: IFormComponentProperties
): FormGroup | FormArray {
  const existing = forms.get(id);
  const config = props as Record<string, unknown>;
  const parent: FormParent =
    existing ?? (config['pages'] || config['multiple'] ? new FormArray<FormGroup>([]) : new FormGroup({}));
  forms.set(id, parent);
  return NgxFormService.addControlFromProps(parent, props as IFormComponentProperties, parentProps) as
    FormGroup | FormArray;
}

function getForm(id: string): FormParent {
  const form = forms.get(id);
  if (!form) throw new Error(`No local form fixture for ${id}`);
  return form;
}

/** Builds a registered field through the public form-construction API. */
function controlFor(props: Record<string, unknown>): FormControl {
  const name = String(props['name'] ?? 'field');
  const path = String(props['path'] ?? name);
  const form = NgxFormService.addControlFromProps(new FormGroup({}), {
    ...props,
    name,
    path,
  } as unknown as IFormComponentProperties) as FormGroup;
  return form.get(name) as FormControl;
}

describe('NgxFormService', () => {
  beforeEach(() => {
    try {
      RenderingEngine.register(new NgxRenderingEngine());
    } catch {
      // 'angular' flavour already registered by another suite sharing this worker
    }
    forms.clear();
  });

  it('preserves raw markup and existing entities when extracting text', () => {
    const form = new FormGroup({ name: new FormControl('  <b>&amp;</b>  ') });
    expect(NgxFormService.getFormData(form)).toEqual({ name: '<b>&amp;</b>' });
  });

  describe('FormArray payload shape', () => {
    it('R1: keeps index-keyed objects for disabled arrays without the multiple marker', () => {
      const form = new FormGroup({
        items: new FormArray([
          new FormGroup({ name: new FormControl('A') }),
          new FormGroup({ name: new FormControl('B') }),
        ]),
      });
      const items = form.get('items') as unknown as FormArray;
      items.disable();

      const payload = NgxFormService.getFormData(form);

      expect(payload).toEqual({ items: { 0: { name: 'A' }, 1: { name: 'B' } } });
      expect(Array.isArray(payload['items'])).toBe(false);
    });

    it('R2: keeps the current numeric-key object for an enabled FormArray', () => {
      const form = new FormGroup({
        items: new FormArray([
          new FormGroup({ name: new FormControl('A') }),
          new FormGroup({ name: new FormControl('B') }),
        ]),
      });

      const payload = NgxFormService.getFormData(form);

      expect(payload).toEqual({ items: { 0: { name: 'A' }, 1: { name: 'B' } } });
      expect(Array.isArray(payload['items'])).toBe(false);
    });

    it('R3: filters empty groups and omits empty disabled arrays and groups', () => {
      const form = new FormGroup({
        secret: new FormGroup({ name: new FormControl('') }),
        items: new FormArray([
          new FormGroup({ name: new FormControl('A') }),
          new FormGroup({ name: new FormControl('') }),
        ]),
      });
      form.get('secret')?.disable();
      (form.get('items') as FormArray).disable();

      expect(NgxFormService.getFormData(form)).toEqual({ items: { 0: { name: 'A' } } });

      const emptyArrayForm = new FormGroup({
        items: new FormArray([new FormGroup({ name: new FormControl('') })]),
      });
      (emptyArrayForm.get('items') as FormArray).disable();
      expect(NgxFormService.getFormData(emptyArrayForm)).toEqual({});
    });

    it('coerces multiple-array item values and omits a trailing empty group', () => {
      const id = 'spec-enabled-multiple-array-coercion';
      const multiple = { multiple: true } as IFormComponentProperties;
      addField(
        id,
        { name: 'count', path: 'items.0.count', childOf: 'items', type: HTML5InputTypes.NUMBER, value: '42' },
        multiple
      );
      addField(
        id,
        {
          name: 'birthday',
          path: 'items.0.birthday',
          childOf: 'items',
          type: HTML5InputTypes.DATE,
          format: 'yyyy-MM-dd',
          value: '2026-01-15',
        },
        multiple
      );
      addField(
        id,
        { name: 'active', path: 'items.0.active', childOf: 'items', type: HTML5InputTypes.CHECKBOX, value: true },
        multiple
      );
      const form = getForm(id) as FormGroup;
      const items = form.get('items') as unknown as FormArray;
      items.push(
        new FormGroup({ count: new FormControl(''), birthday: new FormControl(''), active: new FormControl('') })
      );

      const payload = NgxFormService.getFormData(form);

      expect(payload).toEqual({
        items: [{ count: 42, birthday: new Date('2026-01-15T00:00:00'), active: true }],
      });
      expect(Array.isArray(payload['items'])).toBe(true);
      const [item] = payload['items'] as KeyValue[];
      expect((item as KeyValue)['count']).toBeTypeOf('number');
      expect((item as KeyValue)['birthday']).toBeInstanceOf(Date);
      expect((item as KeyValue)['active']).toBe(true);
    });

    it('filters nested untouched arrays by each level metadata and retains partial or persisted rows', () => {
      const form = new FormGroup({});
      const outerProps = { multiple: true, pk: 'id' } as IFormComponentProperties;
      for (const [name, type] of [
        ['id', HTML5InputTypes.TEXT],
        ['name', HTML5InputTypes.TEXT],
        ['outerMode', HTML5InputTypes.RADIO],
      ]) {
        NgxFormService.addControlFromProps(
          form,
          {
            name,
            path: `items.0.${name}`,
            childOf: 'items',
            type,
          } as IFormComponentProperties,
          outerProps
        );
      }

      const items = form.get('items') as unknown as FormArray;
      const outerItem = items.at(0) as FormGroup;
      const innerProps = { multiple: true, pk: 'id' } as IFormComponentProperties;
      for (const [name, type] of [
        ['id', HTML5InputTypes.TEXT],
        ['name', HTML5InputTypes.TEXT],
        ['notes', HTML5InputTypes.TEXT],
        ['innerMode', HTML5InputTypes.RADIO],
      ]) {
        NgxFormService.addControlFromProps(
          outerItem,
          {
            name,
            path: `children.0.${name}`,
            childOf: 'children',
            type,
          } as IFormComponentProperties,
          innerProps
        );
      }

      const children = outerItem.get('children') as unknown as FormArray;
      (outerItem.get('outerMode') as FormControl).setValue('outer-default');
      (children.at(0) as FormGroup).get('innerMode')?.setValue('inner-default');
      outerItem.markAsPristine();
      (children.at(0) as FormGroup).markAsPristine();

      expect(NgxFormService.getFormData(form)).toEqual({});

      outerItem.get('name')?.setValue('Parent');
      const filledOuter = NgxFormService.getFormData(form)['items'] as KeyValue[];
      expect(filledOuter).toEqual([{ id: undefined, name: 'Parent', outerMode: 'outer-default' }]);

      outerItem.get('name')?.setValue('');
      NgxFormService.addGroupToParent(children);
      const partialChild = children.at(1) as FormGroup;
      partialChild.get('notes')?.setValue('Draft');
      partialChild.get('notes')?.markAsDirty();
      partialChild.markAsDirty();
      const partialOuter = NgxFormService.getFormData(form)['items'] as KeyValue[];
      expect(partialOuter).toHaveLength(1);
      expect(partialOuter[0]['children']).toEqual([{ id: '', name: '', notes: 'Draft', innerMode: '' }]);

      outerItem.get('id')?.setValue('outer-saved');
      outerItem.get('id')?.markAsPristine();
      outerItem.markAsPristine();
      const savedChild = children.at(0) as FormGroup;
      savedChild.get('id')?.setValue('inner-saved');
      savedChild.markAsPristine();
      partialChild.reset({ id: '', name: '', notes: '', innerMode: 'inner-default' });
      partialChild.markAsPristine();
      const persisted = NgxFormService.getFormData(form)['items'] as KeyValue[];
      expect(persisted).toEqual([
        {
          id: 'outer-saved',
          name: '',
          outerMode: 'outer-default',
          children: [{ id: 'inner-saved', name: undefined, notes: undefined, innerMode: 'inner-default' }],
        },
      ]);
    });
  });

  describe('checkbox group payload shape', () => {
    it('converts scalar group values to arrays and preserves non-group booleans', () => {
      addField('spec-checkbox-group', {
        name: 'arrayOptions',
        path: 'arrayOptions',
        type: HTML5InputTypes.CHECKBOX,
        options: [{ text: 'One', value: 'one' }],
        value: 'one',
      });
      addField('spec-checkbox-group', {
        name: 'functionOptions',
        path: 'functionOptions',
        type: HTML5InputTypes.CHECKBOX,
        options: () => [{ text: 'Two', value: 'two' }],
        value: 'two',
      });
      addField('spec-checkbox-group', {
        name: 'singleCheckbox',
        path: 'singleCheckbox',
        type: HTML5InputTypes.CHECKBOX,
        value: true,
      });

      expect(NgxFormService.getFormData(getForm('spec-checkbox-group') as FormGroup)).toEqual({
        arrayOptions: ['one'],
        functionOptions: ['two'],
        singleCheckbox: true,
      });
    });
  });

  describe('date payload shape', () => {
    it('omits a cleared optional date and keeps a filled one as a valid Date', () => {
      addField('spec-blank-date', {
        name: 'due',
        path: 'due',
        type: HTML5InputTypes.DATE,
        format: 'yyyy-MM-dd',
        value: '2026-01-15',
      });
      // The user clears the date input: the native value is ''. setValue() would also run the
      // type validator, which throws for '' (ValidatorFactory, out of this change), so set the value raw.
      Object.assign(getForm('spec-blank-date').get('due') as FormControl, { value: '' });
      addField('spec-blank-date', {
        name: 'issued',
        path: 'issued',
        type: HTML5InputTypes.DATE,
        format: 'yyyy-MM-dd',
        value: '2026-01-15',
      });

      const payload = NgxFormService.getFormData(getForm('spec-blank-date') as FormGroup);
      expect(payload['due']).toBeUndefined();
      expect(payload['issued']).toBeInstanceOf(Date);
      expect(Number.isNaN((payload['issued'] as Date).getTime())).toBe(false);
    });
  });

  describe('week and time payload shape', () => {
    it('keeps week and time field values unchanged through getFormData', () => {
      addField('spec-week-time', {
        name: 'week',
        path: 'week',
        type: HTML5InputTypes.WEEK,
        value: '2026-W50',
      });
      addField('spec-week-time', {
        name: 'time',
        path: 'time',
        type: HTML5InputTypes.TIME,
        value: '10:30',
      });

      expect(NgxFormService.getFormData(getForm('spec-week-time') as FormGroup)).toEqual({
        week: '2026-W50',
        time: '10:30',
      });
    });
  });

  describe('date seed hardening (fromProps)', () => {
    it('does not throw for a DATE seed without format and still registers a FormControl', () => {
      const control = controlFor({
        name: 'due',
        type: HTML5InputTypes.DATE,
        value: '2026-12-07',
      });
      expect(control).toBeInstanceOf(FormControl);
      expect(control.value).toBe('2026-12-07');
    });

    it('seeds an invalid DATE format as empty instead of throwing', () => {
      const control = controlFor({
        name: 'due',
        type: HTML5InputTypes.DATE,
        format: 'DATE',
        value: 'DATE',
      });
      expect(control).toBeInstanceOf(FormControl);
      expect(control.value).toBeUndefined();
    });

    it('normalizes a Date seed without format to the local yyyy-MM-dd string', () => {
      const seed = new Date(2026, 11, 7, 15, 30);
      const control = controlFor({
        name: 'due',
        type: HTML5InputTypes.DATE,
        value: seed,
      });
      expect(control.value).toBe('2026-12-07');
    });

    it('normalizes a Date seed on DATETIME_LOCAL to the local yyyy-MM-ddTHH:mm string', () => {
      const seed = new Date(2026, 11, 7, 9, 5);
      const control = controlFor({
        name: 'at',
        type: HTML5InputTypes.DATETIME_LOCAL,
        value: seed,
      });
      expect(control.value).toBe('2026-12-07T09:05');
    });

    it('seeds an invalid Date as empty', () => {
      const control = controlFor({
        name: 'due',
        type: HTML5InputTypes.DATE,
        value: new Date('not-a-date'),
      });
      expect(control.value).toBeUndefined();
    });

    it('keeps an already normalized yyyy-MM-dd string unchanged with a matching format', () => {
      const control = controlFor({
        name: 'due',
        type: HTML5InputTypes.DATE,
        format: 'yyyy-MM-dd',
        value: '2026-12-07',
      });
      expect(control.value).toBe('2026-12-07');
    });
  });

  describe('falsy seed preservation (fromProps)', () => {
    it('preserves false for a scalar checkbox instead of turning it into undefined', () => {
      const control = controlFor({ name: 'agree', type: HTML5InputTypes.CHECKBOX, required: true, value: false });
      expect(control.value).toBe(false);
      expect(control.hasError('required')).toBe(false);
      expect(control.valid).toBe(true);
    });

    it('preserves 0 for numeric fields and keeps composed validators intact', () => {
      const control = controlFor({ name: 'count', type: HTML5InputTypes.NUMBER, required: true, min: 0, value: 0 });
      expect(control.value).toBe(0);
      expect(control.valid).toBe(true);
    });

    it('preserves empty strings instead of turning them into undefined', () => {
      const control = controlFor({ name: 'notes', type: HTML5InputTypes.TEXT, value: '' });
      expect(control.value).toBe('');
    });

    it('keeps checkbox groups as arrays', () => {
      const value = ['opt1', 'opt2'];
      const control = controlFor({
        name: 'features',
        type: HTML5InputTypes.CHECKBOX,
        options: [
          { value: 'opt1', text: 'One' },
          { value: 'opt2', text: 'Two' },
        ],
        value,
      });
      expect(control.value).toBe(value);
    });
  });

  describe('validators from component properties', () => {
    it('does not register a required validator for an explicit required: false', () => {
      const control = controlFor({
        name: 'n',
        type: 'text',
        required: false,
      });
      expect(control.valid).toBe(true);
    });

    it('registers the required validator for required: true', () => {
      const control = controlFor({
        name: 'n',
        type: 'text',
        required: true,
      });
      expect(control.valid).toBe(false);
    });

    it('ignores props that are not validation keys', () => {
      const control = controlFor({
        name: 'n',
        type: 'text',
        placeholder: 'x',
      });
      expect(control.valid).toBe(true);
    });
  });

  describe('addControlFromProps - formGroup prop policy', () => {
    it('does not attach a formGroup prop to scalar leaf inputs', () => {
      const props = { name: 'firstName', path: 'firstName', type: 'text' } as IFormComponentProperties;
      const form = NgxFormService.addControlFromProps(new FormGroup({}), props) as FormGroup;
      expect(form.get('firstName')).toBeInstanceOf(FormControl);
      expect((props as KeyValue)['formGroup']).toBeUndefined();
      expect(props.formControl).toBeInstanceOf(FormControl);
      expect(props.formControl).toBe(form.get('firstName'));
    });

    it('attaches formGroup for array/model inputs', () => {
      const props = { name: 'cat', path: 'cat', type: 'Array' } as IFormComponentProperties;
      const form = NgxFormService.addControlFromProps(new FormGroup({}), props) as FormGroup;
      expect((props as KeyValue)['formGroup']).toBe(form);
    });
  });

  describe('form parent', () => {
    it('adds controls to the caller supplied form parent', () => {
      const parent = new FormGroup({});
      const props = { name: 'name', path: 'name', type: HTML5InputTypes.TEXT } as IFormComponentProperties;
      expect(NgxFormService.addControlFromProps(parent, props)).toBe(parent);
      expect(parent.get('name')).toBe(props.formControl);
    });
  });

  describe('isUniqueOnGroup', () => {
    it('rejects a duplicated pk value across array groups', () => {
      const group = (v: string) => new FormGroup({ id: new FormControl(v) });
      const array = new FormArray([group('dup'), group('dup')]);
      (array as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] = {
        pk: 'id',
        [ModelKeys.MODEL]: { id: {} },
      };
      expect(NgxFormService.isUniqueOnGroup(array.controls[1], OperationKeys.CREATE, 1)).toBe(false);
    });
  });

  // Characterization suite: every literal below was captured from the implementation BEFORE the
  // lean refactor (spec ngx-form-service-lean). These values are the regression baseline — do not
  // update them from the refactored code; a deliberate behavior change must revise the spec first.
  describe('characterizes the baseline (ngx-form-service-lean)', () => {
    it('characterizes complex form construction', () => {
      const form = addField('spec-c2', {
        name: 'count',
        path: 'count',
        type: HTML5InputTypes.NUMBER,
        required: true,
        value: 7,
        updateMode: 'blur',
      }) as FormGroup;
      addField(
        'spec-c2-flat', // reuse a fresh id: the c2 id now holds a registered FormGroup
        {
          name: 'name',
          path: 'name',
          type: HTML5InputTypes.TEXT,
          required: true,
          minlength: 5,
        } as unknown as IFormComponentProperties
      );
      const flat = getForm('spec-c2-flat') as FormGroup;

      addField('spec-c2-nested', {
        name: 'street',
        path: 'address.street',
        childOf: 'address',
        type: HTML5InputTypes.TEXT,
      } as unknown as IFormComponentProperties);
      const nested = getForm('spec-c2-nested') as FormGroup;

      addField('spec-c2-locked', {
        name: 'secret',
        path: 'secret',
        type: HTML5InputTypes.TEXT,
        value: 'locked',
        disabled: true,
      } as unknown as IFormComponentProperties);
      const locked = getForm('spec-c2-locked') as FormGroup;

      const paged = addField('spec-c2-page', { pages: 2 }) as FormArray;
      addField('spec-c2-page', { name: 'first', path: 'first', type: HTML5InputTypes.TEXT, page: 1 }, {
        pages: 2,
      } as IFormComponentProperties);
      addField('spec-c2-page', { name: 'second', path: 'second', type: HTML5InputTypes.TEXT, page: 2 }, {
        pages: 2,
      } as IFormComponentProperties);

      // scalar control: type, initial value, update mode, literal required error
      const count = form.get('count') as FormControl;
      expect(count).toBeInstanceOf(FormControl);
      expect(count.value).toBe(7);
      expect(count.updateOn).toBe('blur');
      expect(count.errors).toBeNull();

      // change-mode control: literal required and minlength error shapes
      const name = flat.get('name') as FormControl;
      name.setValue('');
      expect(name.errors).toEqual({ required: true, minlength: true });
      name.setValue('abc');
      expect(name.errors).toEqual({ minlength: true });

      // nested path: intermediate group with its group metadata, leaf control inside
      const address = nested.get('address');
      expect(address).toBeInstanceOf(FormGroup);
      expect(address?.get('street')).toBeInstanceOf(FormControl);
      expect((address as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS]).toEqual({
        childOf: 'address',
        isMultiple: false,
        required: false,
        name: 'address',
        pk: '',
        [ModelKeys.MODEL]: {},
      });

      // disabled control keeps its initial value
      const secret = locked.get('secret') as FormControl;
      expect(secret).toBeInstanceOf(FormControl);
      expect(secret.disabled).toBe(true);
      expect(secret.value).toBe('locked');

      // paged form: FormArray root, one FormGroup per page in arrival order
      expect(paged).toBeInstanceOf(FormArray);
      expect(paged.length).toBe(2);
      expect(paged.at(0).get('first')).toBeInstanceOf(FormControl);
      expect(paged.at(1).get('second')).toBeInstanceOf(FormControl);

      // a paged child without page throws when childOf differs from the parent's
      expect(() =>
        addField('spec-c2-page', { name: 'orphan', path: 'orphan', type: HTML5InputTypes.TEXT, childOf: 'other' }, {
          pages: 2,
        } as IFormComponentProperties)
      ).toThrow("Property 'page' is required and greather than 0 on orphan");
    });

    it('submits complex local model with exact payload', () => {
      const model = new ComplexFormModel();
      model.address = new ComplexNestedModel();

      addField('spec-c5', { name: 'count', path: 'count', type: HTML5InputTypes.NUMBER, value: '42' });
      addField('spec-c5', { name: 'name', path: 'name', type: HTML5InputTypes.TEXT, value: '  Ada <b>L</b>  ' });
      addField('spec-c5', {
        name: 'birthday',
        path: 'birthday',
        type: HTML5InputTypes.DATE,
        format: 'yyyy-MM-dd',
        value: '2026-01-15',
      });
      addField('spec-c5', {
        name: 'moment',
        path: 'moment',
        type: HTML5InputTypes.DATETIME_LOCAL,
        value: '2026-01-15T10:30:00',
      });
      addField('spec-c5', { name: 'agree', path: 'agree', type: HTML5InputTypes.CHECKBOX, value: true });
      addField('spec-c5', { name: 'legacy', path: 'legacy', type: HTML5InputTypes.CHECKBOX, value: false });
      addField('spec-c5', {
        name: 'street',
        path: 'address.street',
        childOf: 'address',
        type: HTML5InputTypes.TEXT,
        value: 'Main St',
      });
      addField('spec-c5', {
        name: 'agree',
        path: 'address.agree',
        childOf: 'address',
        type: HTML5InputTypes.CHECKBOX,
        value: true,
      });
      addField('spec-c5', {
        name: 'legacy',
        path: 'address.legacy',
        childOf: 'address',
        type: HTML5InputTypes.CHECKBOX,
        value: false,
      });
      addField(
        'spec-c5',
        { name: 'tag', path: 'tags.0.tag', childOf: 'tags', type: HTML5InputTypes.TEXT, value: 'alpha' },
        { multiple: true } as IFormComponentProperties
      );
      const tagsArray = (getForm('spec-c5') as FormGroup).get('tags') as FormArray;
      NgxFormService.addGroupToParent(tagsArray); // second row: cloned structure, blank value
      (tagsArray.at(1).get('tag') as FormControl).setValue('beta');

      const form = getForm('spec-c5') as FormGroup;
      const data = NgxFormService.getFormData(form, model);

      expect(data).toEqual({
        count: 42,
        name: 'Ada <b>L</b>',
        birthday: new Date('2026-01-15T00:00:00'),
        moment: new Date('2026-01-15T10:30:00'),
        agree: true,
        legacy: 'false',
        address: { street: 'Main St', agree: true, legacy: 'false' },
        tags: [{ tag: 'alpha' }, { tag: 'beta' }],
      });
      expect(data['count']).toBeTypeOf('number');
      expect(data['birthday']).toBeInstanceOf(Date);
      expect(data['legacy']).toBeTypeOf('string');
      expect(data['tags']).toBeInstanceOf(Array);
    });

    it('preserves empty disabled and invalid collection cases', () => {
      const model = new ComplexFormModel();
      model.address = new ComplexNestedModel();

      // (a) disabled empty group is omitted from the payload
      addField('spec-c6a', { name: 'street', path: 'address.street', childOf: 'address', type: HTML5InputTypes.TEXT });
      const formA = getForm('spec-c6a') as FormGroup;
      (formA.get('address') as FormGroup).disable();
      expect(NgxFormService.getFormData(formA, model)).toEqual({});

      // (b) disabled group carrying a value is included; extraction re-enables the group tree
      addField('spec-c6b', {
        name: 'street',
        path: 'address.street',
        childOf: 'address',
        type: HTML5InputTypes.TEXT,
        value: 'Main St',
      });
      const formB = getForm('spec-c6b') as FormGroup;
      (formB.get('address') as FormGroup).disable();
      expect(formB.get('address.street')?.disabled).toBe(true);
      expect(NgxFormService.getFormData(formB, model)).toEqual({ address: { street: 'Main St' } });
      expect(formB.get('address')?.disabled).toBe(false);
      expect(formB.get('address.street')?.disabled).toBe(false);

      // (c) root-level disabled CONTROL is still submitted with its value (native form.value drops it)
      addField('spec-c6c', {
        name: 'secret',
        path: 'secret',
        type: HTML5InputTypes.TEXT,
        value: 'locked',
        disabled: true,
      });
      const formC = getForm('spec-c6c') as FormGroup;
      expect(NgxFormService.getFormData(formC, model)).toEqual({ secret: 'locked' });

      // (d) under a multiple parent: a valid child submits its raw value, an invalid child is
      //     reset (cleared, pristine, untouched) and omitted
      addField(
        'spec-c6e',
        { name: 'tag', path: 'tags.0.tag', childOf: 'tags', type: HTML5InputTypes.TEXT, value: 'a' },
        {
          multiple: true,
        } as IFormComponentProperties
      );
      const formE = getForm('spec-c6e') as FormGroup;
      const arrayE = formE.get('tags') as FormArray;
      NgxFormService.register(formE, { multiple: true } as FieldProperties);
      const item = arrayE.at(0) as FormGroup;
      item.setErrors({ invalid: true });
      expect(NgxFormService.getFormData(formE, model)).toEqual({});
      expect(item.value).toEqual({ tag: '' });
      expect(item.pristine).toBe(true);
      expect(item.untouched).toBe(true);

      // (e) same registration with a valid child submits the raw FormArray value
      addField(
        'spec-c6f',
        { name: 'tag', path: 'tags.0.tag', childOf: 'tags', type: HTML5InputTypes.TEXT, value: 'a' },
        {
          multiple: true,
        } as IFormComponentProperties
      );
      const formF = getForm('spec-c6f') as FormGroup;
      NgxFormService.register(formF, { multiple: true } as FieldProperties);
      expect(NgxFormService.getFormData(formF, model)).toEqual({ tags: [{ tag: 'a' }] });
    });

    it('preserves scalar and nested coercion edge cases', () => {
      const model = new ComplexFormModel();
      model.address = new ComplexNestedModel();

      addField('spec-c9', { name: 'numericText', path: 'numericText', type: HTML5InputTypes.TEXT, value: '12' });
      addField('spec-c9', { name: 'entities', path: 'entities', type: HTML5InputTypes.TEXT, value: `a&b<c>"d` });
      addField('spec-c9', { name: 'empty', path: 'empty', type: HTML5InputTypes.TEXT });
      (getForm('spec-c9') as FormGroup).get('empty')?.setValue('');
      addField('spec-c9', { name: 'nullable', path: 'nullable', type: HTML5InputTypes.TEXT });
      (getForm('spec-c9') as FormGroup).get('nullable')?.setValue(null);
      addField('spec-c9', { name: 'undefinedable', path: 'undefinedable', type: HTML5InputTypes.TEXT });
      (getForm('spec-c9') as FormGroup).get('undefinedable')?.setValue(undefined);
      addField('spec-c9', {
        name: 'attachment',
        path: 'attachment',
        type: HTML5InputTypes.FILE,
        value: 'data:image/png;base64,iSLgo=',
      });
      addField('spec-c9', {
        name: 'brokenDate',
        path: 'brokenDate',
        type: HTML5InputTypes.DATE,
        format: 'yyyy-MM-dd',
      });
      // a garbage string set at runtime (not at creation: initial control creation drops unparseable dates)
      (getForm('spec-c9') as FormGroup).get('brokenDate')?.setValue('not-a-date');
      addField('spec-c9', { name: 'rawBool', path: 'rawBool', type: HTML5InputTypes.CHECKBOX, value: true });
      addField('spec-c9', { name: 'rawText', path: 'rawText', type: HTML5InputTypes.CHECKBOX, value: 'yes' });
      addField('spec-c9', { name: 'rawNull', path: 'rawNull', type: HTML5InputTypes.CHECKBOX });
      (getForm('spec-c9') as FormGroup).get('rawNull')?.setValue(null);
      addField('spec-c9', {
        name: 'grouped',
        path: 'grouped',
        type: HTML5InputTypes.CHECKBOX,
        value: ['x', 'y'],
      });
      addField('spec-c9', {
        name: 'agree',
        path: 'address.agree',
        childOf: 'address',
        type: HTML5InputTypes.CHECKBOX,
        value: false,
      });

      const form = getForm('spec-c9') as FormGroup;
      // no model passed: checkbox falls to the untyped branch
      const untyped = NgxFormService.getFormData(form);

      expect(untyped['numericText']).toBe('12'); // numeric-looking string survives as string
      expect(untyped['entities']).toBe(`a&b<c>"d`); // raw text, trimmed
      expect(untyped['empty']).toBe('');
      expect(untyped['nullable']).toBeNull();
      expect(untyped['undefinedable']).toBeUndefined(); // undefined remains undefined
      expect(untyped['attachment']).toBe('data:image/png;base64,iSLgo=');
      expect((untyped['brokenDate'] as Date).toString()).toBe('Invalid Date');
      expect(untyped['rawBool']).toBe(true);
      expect(untyped['rawText']).toBe('yes');
      expect(untyped['rawNull']).toBe(false);
      expect(untyped['grouped']).toEqual(['x', 'y']); // checkbox arrays bypass coercion
      expect((untyped['address'] as KeyValue)['agree']).toBe(false);

      // with the model: declared design types drive the coercion, including inside the nested group
      const typed = NgxFormService.getFormData(form, model);
      expect(typed['rawBool']).toBe(true);
      expect((typed['address'] as KeyValue)['agree']).toBe(false);
    });
  });

  describe('disabled controls payload', () => {
    it('omits a disabled simple FormControl and keeps the enabled sibling', () => {
      const form = new FormGroup({
        street: new FormControl('Main St'),
        city: new FormControl('Lisbon'),
      });
      form.get('city')?.disable();

      expect(NgxFormService.getFormData(form)).toEqual({ street: 'Main St' });
    });

    it('keeps the existing disabled FormGroup and FormArray arms unchanged', () => {
      const form = new FormGroup({
        address: new FormGroup({ street: new FormControl('Main St') }),
        items: new FormArray([new FormGroup({ name: new FormControl('A') })]),
        empty: new FormGroup({ value: new FormControl('') }),
      });
      form.get('address')?.disable();
      (form.get('items') as FormArray).disable();
      form.get('empty')?.disable();

      expect(NgxFormService.getFormData(form)).toEqual({
        address: { street: 'Main St' },
        items: { 0: { name: 'A' } },
      });
    });
  });

  describe('resolved visibility.hidden and includeHidden guards', () => {
    it('excludes visibility.hidden === true controls from addControlFromProps, validateFields and getFormData unless includeHidden === true', () => {
      const form = new FormGroup<Record<string, FormControl>>({});
      NgxFormService.addControlFromProps(form, {
        name: 'visibleReq',
        path: 'visibleReq',
        type: HTML5InputTypes.TEXT,
        required: true,
        value: 'ok',
      } as IFormComponentProperties);
      NgxFormService.addControlFromProps(form, {
        name: 'hiddenReq',
        path: 'hiddenReq',
        type: HTML5InputTypes.TEXT,
        required: true,
        visibility: { hidden: true },
      } as unknown as IFormComponentProperties);
      NgxFormService.addControlFromProps(form, {
        name: 'ignoredLegacyHidden',
        path: 'ignoredLegacyHidden',
        type: HTML5InputTypes.TEXT,
        hidden: true,
        visibility: { hidden: false },
        value: 'still-visible',
      } as unknown as IFormComponentProperties);
      NgxFormService.addControlFromProps(
        form,
        {
          name: 'inheritedHidden',
          path: 'inheritedHidden',
          type: HTML5InputTypes.TEXT,
          required: true,
        } as IFormComponentProperties,
        { visibility: { hidden: true } } as unknown as IFormComponentProperties
      );

      expect(form.get('hiddenReq')).toBeNull();
      expect(form.get('inheritedHidden')).toBeNull();
      expect(form.get('ignoredLegacyHidden')).toBeTruthy();
      expect(NgxFormService.validateFields(form)).toBe(true);
      expect(NgxFormService.getFormData(form)).toEqual({
        visibleReq: 'ok',
        ignoredLegacyHidden: 'still-visible',
      });

      // Direct hidden control validation is skipped and getFormData omits registered hidden controls
      const manualHidden = new FormControl('', { nonNullable: false });
      manualHidden.setErrors({ required: true });
      NgxFormService.register(manualHidden, {
        name: 'manualHidden',
        path: 'manualHidden',
        type: HTML5InputTypes.TEXT,
        visibility: { hidden: true },
      } as unknown as FieldProperties);
      expect(NgxFormService.validateFields(manualHidden)).toBe(true);
      expect(manualHidden.touched).toBe(false);
      const hiddenGroup = new FormGroup({
        kept: new FormControl('v'),
        manualHidden,
      });
      NgxFormService.register(hiddenGroup.get('kept')!, {
        name: 'kept',
        path: 'kept',
        type: HTML5InputTypes.TEXT,
      } as FieldProperties);
      expect(NgxFormService.getFormData(hiddenGroup)).toEqual({ kept: 'v' });

      // includeHidden: true via parentProps restores registration, validation and submission
      NgxFormService.addControlFromProps(
        form,
        {
          name: 'optedIn',
          path: 'optedIn',
          type: HTML5InputTypes.TEXT,
          required: true,
          visibility: { hidden: true },
        } as unknown as IFormComponentProperties,
        { includeHidden: true } as IFormComponentProperties
      );
      expect(form.get('optedIn')).toBeTruthy();
      expect(NgxFormService.validateFields(form)).toBe(false);
      form.get('optedIn')?.setValue('kept');
      expect(NgxFormService.validateFields(form)).toBe(true);
      expect(NgxFormService.getFormData(form)).toEqual({
        visibleReq: 'ok',
        ignoredLegacyHidden: 'still-visible',
        optedIn: 'kept',
      });
    });

    it('preserves 0 and false initial values for visible and hidden + includeHidden controls', () => {
      const form = new FormGroup<Record<string, FormControl>>({});
      NgxFormService.addControlFromProps(form, {
        name: 'visibleZero',
        path: 'visibleZero',
        type: HTML5InputTypes.NUMBER,
        value: 0,
      } as unknown as IFormComponentProperties);
      NgxFormService.addControlFromProps(form, {
        name: 'visibleFalse',
        path: 'visibleFalse',
        type: HTML5InputTypes.CHECKBOX,
        value: false,
      } as unknown as IFormComponentProperties);
      NgxFormService.addControlFromProps(form, {
        name: 'hiddenZero',
        path: 'hiddenZero',
        type: HTML5InputTypes.NUMBER,
        visibility: { hidden: true },
        includeHidden: true,
        value: 0,
      } as unknown as IFormComponentProperties);
      NgxFormService.addControlFromProps(
        form,
        {
          name: 'hiddenFalse',
          path: 'hiddenFalse',
          type: HTML5InputTypes.CHECKBOX,
          visibility: { hidden: true },
          value: false,
        } as unknown as IFormComponentProperties,
        { includeHidden: true } as IFormComponentProperties
      );

      expect(form.get('visibleZero')?.value).toBe(0);
      expect(form.get('visibleFalse')?.value).toBe(false);
      expect(form.get('hiddenZero')?.value).toBe(0);
      expect(form.get('hiddenFalse')?.value).toBe(false);

      const data = NgxFormService.getFormData(form);
      expect(data['hiddenZero']).toBe(0);
      expect(data['hiddenFalse']).toBe(false);
    });
  });
});
