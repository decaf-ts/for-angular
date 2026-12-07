import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, ModelArg, required } from '@decaf-ts/decorator-validation';
import {
  hideFor,
  hideOn,
  showFor,
  uielement,
  uimodel,
  visibleIf,
} from '@decaf-ts/ui-decorators';
import { FormGroup } from '@angular/forms';
import { NgxRenderingEngine } from './NgxRenderingEngine';
import { NgxFormService } from '../services/NgxFormService';

@uimodel('decaf-crud-form')
@model()
class AngularFieldGateModel extends Model {
  constructor(arg?: ModelArg<AngularFieldGateModel>) {
    super(arg);
  }

  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', { label: 'Hidden on create' })
  hiddenOnCreate!: string;

  @showFor('tenant:alpha')
  @uielement('ngx-decaf-crud-field', { label: 'Alpha only' })
  alphaOnly!: string;

  @uielement('ngx-decaf-crud-field', { label: 'Always' })
  always!: string;
}

@uimodel('decaf-crud-form')
@model()
@showFor('tenant:alpha')
class AngularClassRenderGateModel extends Model {
  constructor(arg?: ModelArg<AngularClassRenderGateModel>) {
    super(arg);
  }

  @uielement('ngx-decaf-crud-field', { label: 'Class gated' })
  name!: string;
}

@uimodel('decaf-crud-form')
@model()
@hideFor('tenant:blocked')
class AngularClassHideGateModel extends Model {
  constructor(arg?: ModelArg<AngularClassHideGateModel>) {
    super(arg);
  }

  @uielement('ngx-decaf-crud-field', { label: 'Kept but hidden' })
  name!: string;
}

@uimodel('decaf-crud-form')
@model()
class MandatoryHideModel extends Model {
  constructor(arg?: ModelArg<MandatoryHideModel>) {
    super(arg);
  }

  @required()
  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', {
    label: 'Hidden required',
    type: 'text',
  })
  hiddenRequired!: string;

  @uielement('ngx-decaf-crud-field', { label: 'Always', type: 'text' })
  always!: string;
}

@uimodel('decaf-crud-form')
@model()
class MandatoryRenderModel extends Model {
  constructor(arg?: ModelArg<MandatoryRenderModel>) {
    super(arg);
  }

  @required()
  @showFor('tenant:alpha')
  @uielement('ngx-decaf-crud-field', {
    label: 'Alpha required',
    type: 'text',
  })
  renderRequired!: string;

  @uielement('ngx-decaf-crud-field', { label: 'Always', type: 'text' })
  always!: string;
}

@uimodel('decaf-crud-form')
@model()
@hideFor('tenant:blocked')
class ClassHideRequiredModel extends Model {
  constructor(arg?: ModelArg<ClassHideRequiredModel>) {
    super(arg);
  }

  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'Class hidden required',
    type: 'text',
  })
  name!: string;
}

@uimodel('decaf-crud-form')
@model()
@showFor('tenant:alpha')
class ClassRenderRequiredModel extends Model {
  constructor(arg?: ModelArg<ClassRenderRequiredModel>) {
    super(arg);
  }

  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'Class rendered required',
    type: 'text',
  })
  name!: string;
}

@uimodel('decaf-crud-form')
@model()
@hideFor('tenant:blocked')
class ClassHideFieldRenderModel extends Model {
  constructor(arg?: ModelArg<ClassHideFieldRenderModel>) {
    super(arg);
  }

  @required()
  @hideOn(OperationKeys.CREATE)
  @uielement('ngx-decaf-crud-field', {
    label: 'Hidden required',
    type: 'text',
  })
  hidden!: string;

  @required()
  @showFor('tenant:alpha')
  @uielement('ngx-decaf-crud-field', {
    label: 'Render required',
    type: 'text',
  })
  renderGated!: string;
}

@uimodel('decaf-crud-form')
@model()
class TimestampedModel extends Model {
  constructor(arg?: ModelArg<TimestampedModel>) {
    super(arg);
  }

  @uielement('ngx-decaf-crud-field', { label: 'Name' })
  name!: string;

  @required()
  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  @uielement('ngx-decaf-crud-field', { label: 'Created at', type: 'date' })
  createdAt!: Date;

  @required()
  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  @uielement('ngx-decaf-crud-field', { label: 'Updated at', type: 'date' })
  updatedAt!: Date;
}

function child(def: any, name: string): any {
  return def.children?.find((c: any) => c.props?.name === name);
}

describe('NgxRenderingEngine visibility gates', () => {
  let engine: NgxRenderingEngine;

  beforeAll(async () => {
    engine = new NgxRenderingEngine();
    await engine.initialize();
  });

  describe('property gates', () => {
    it('render-denies a show-gated property by removing its definition', () => {
      const model = new AngularFieldGateModel({
        hiddenOnCreate: 'a',
        alphaOnly: 'b',
        always: 'c',
      });
      const beta = engine.getDecorators(model, {
        operation: OperationKeys.READ,
        namespace: 'tenant:beta',
      });
      expect(child(beta, 'alphaOnly')).toBeUndefined();
      expect(child(beta, 'always')).toBeDefined();
    });

    it('hide-denies a hide-gated property but keeps it with a hidden marker', () => {
      const model = new AngularFieldGateModel({
        hiddenOnCreate: 'a',
        alphaOnly: 'b',
        always: 'c',
      });
      const create = engine.getDecorators(model, {
        operation: OperationKeys.CREATE,
        namespace: 'tenant:alpha',
      });
      const hiddenOnCreate = child(create, 'hiddenOnCreate');
      expect(hiddenOnCreate).toBeDefined();
      expect(hiddenOnCreate?.props?.hidden).toBe(true);
      expect(child(create, 'alphaOnly')?.props?.hidden).not.toBe(true);
    });

    it('is order independent for stacked property gates', () => {
      @uimodel('decaf-crud-form')
      @model()
      class OrderedModel extends Model {
        @uielement('ngx-decaf-crud-field', { label: 'Forward' })
        forward!: string;

        @uielement('ngx-decaf-crud-field', { label: 'Reverse' })
        reverse!: string;

        constructor(arg?: ModelArg<OrderedModel>) {
          super(arg);
        }
      }

      visibleIf(({ namespaces }) => namespaces.has('tenant:x'), {
        id: 'alpha',
        kind: 'show',
      })(OrderedModel.prototype, 'forward');
      visibleIf(({ operation }) => operation === OperationKeys.READ, {
        id: 'op',
        kind: 'show',
      })(OrderedModel.prototype, 'forward');

      visibleIf(({ operation }) => operation === OperationKeys.READ, {
        id: 'op',
        kind: 'show',
      })(OrderedModel.prototype, 'reverse');
      visibleIf(({ namespaces }) => namespaces.has('tenant:x'), {
        id: 'alpha',
        kind: 'show',
      })(OrderedModel.prototype, 'reverse');

      const instance = new OrderedModel({ forward: 'f', reverse: 'r' });
      const allowed = engine.getDecorators(instance, {
        operation: OperationKeys.READ,
        namespace: 'tenant:x',
      });
      expect(child(allowed, 'forward')).toBeDefined();
      expect(child(allowed, 'reverse')).toBeDefined();

      const denied = engine.getDecorators(instance, {
        operation: OperationKeys.UPDATE,
        namespace: 'tenant:x',
      });
      expect(child(denied, 'forward')).toBeUndefined();
      expect(child(denied, 'reverse')).toBeUndefined();
    });
  });

  describe('class gates', () => {
    it('render-denies the whole class with no component and no children', () => {
      const model = new AngularClassRenderGateModel({ name: 'x' });
      const def = engine.getDecorators(model, {
        operation: OperationKeys.READ,
        namespace: 'tenant:beta',
      });
      expect(def.renderSatisfied).toBe(false);
      expect(def.children).toBeUndefined();
      expect((def.props as Record<string, unknown>)['hidden']).toBeUndefined();

      const output = (engine as any).fromFieldDefinition(
        def,
        undefined,
        undefined,
        undefined,
        'visibility-render-denied',
        false
      );
      expect(output.component).toBeUndefined();
    });

    it('hide-denies the whole class but keeps the full definition with a hidden root', () => {
      const model = new AngularClassHideGateModel({ name: 'x' });
      const def = engine.getDecorators(model, {
        operation: OperationKeys.READ,
        namespace: 'tenant:blocked',
      });
      expect(def.renderSatisfied).toBe(true);
      expect(def.hideSatisfied).toBe(false);
      expect((def.props as Record<string, unknown>)['hidden']).toBe(true);
      expect(def.children?.map((c: any) => c.props?.name)).toEqual(['name']);

      const visible = engine.getDecorators(model, {
        operation: OperationKeys.READ,
        namespace: 'tenant:alpha',
      });
      expect((visible.props as Record<string, unknown>)['hidden']).toBeUndefined();
    });

    it('render-denies the class when a show predicate throws', () => {
      @uimodel('decaf-crud-form')
      @model()
      class ThrowingModel extends Model {
        @uielement('ngx-decaf-crud-field', { label: 'Name' })
        name!: string;

        constructor(arg?: ModelArg<ThrowingModel>) {
          super(arg);
        }
      }

      visibleIf(
        () => {
          throw new Error('flag provider unavailable');
        },
        { id: 'feature:throw', kind: 'show' }
      )(ThrowingModel);

      const def = engine.getDecorators(new ThrowingModel({ name: 'x' }), {
        operation: OperationKeys.READ,
      });
      expect(def.renderSatisfied).toBe(false);
      expect(def.children).toBeUndefined();
    });
  });

  describe('form validation gates (NgxFormService)', () => {
    let formSeq = 0;

    function buildForm(def: any): FormGroup {
      return NgxFormService.createFormFromChildren(
        `visibility-form-${formSeq++}`,
        false,
        def.children as any,
        def.props as any
      );
    }

    it('excludes a hide-denied required control by default: no control, valid, no payload key', () => {
      const instance = new MandatoryHideModel({
        hiddenRequired: 'kept',
        always: 'a',
      });
      const def = engine.getDecorators(instance, {
        operation: OperationKeys.CREATE,
        namespace: 'tenant:beta',
      });
      const field = child(def, 'hiddenRequired');
      expect(field).toBeDefined();
      expect(field.props.hidden).toBe(true);
      expect(field.props.required).toBe(true);

      const form = buildForm(def);
      expect(form.get('hiddenRequired')).toBeNull();
      expect(Object.keys(form.controls)).not.toContain('hiddenRequired');
      expect(NgxFormService.validateFields(form)).toBe(true);
      const data = NgxFormService.getFormData(form);
      expect(data).not.toHaveProperty('hiddenRequired');
      expect(data['always']).toBe('a');
    });

    it('restores a hide-denied required control when includeHidden is set', () => {
      const def = engine.getDecorators(
        new MandatoryHideModel({ hiddenRequired: '', always: 'a' }),
        {
          operation: OperationKeys.CREATE,
          namespace: 'tenant:beta',
          includeHidden: true,
        }
      );
      const field = child(def, 'hiddenRequired');
      expect(field.props.hidden).toBe(true);

      const form = buildForm(def);
      const control = form.get('hiddenRequired');
      expect(control).toBeTruthy();
      control!.setValue('');
      expect(control!.hasError('required')).toBe(true);
      expect(NgxFormService.validateFields(form)).toBe(false);
      control!.setValue('kept');
      expect(NgxFormService.validateFields(form)).toBe(true);
      expect(NgxFormService.getFormData(form)['hiddenRequired']).toBe('kept');
    });

    it('removes a render-denied required control: the form stays valid without it', () => {
      const def = engine.getDecorators(
        new MandatoryRenderModel({ renderRequired: 'gone', always: 'a' }),
        { operation: OperationKeys.READ, namespace: 'tenant:beta' }
      );
      expect(child(def, 'renderRequired')).toBeUndefined();

      const form = buildForm(def);
      expect(form.get('renderRequired')).toBeNull();
      expect(Object.keys(form.controls)).not.toContain('renderRequired');
      expect(NgxFormService.validateFields(form)).toBe(true);

      const data = NgxFormService.getFormData(form);
      expect(data).not.toHaveProperty('renderRequired');
      expect(data['always']).toBe('a');
    });

    it('registers the render-gated required control once its gate allows', () => {
      const def = engine.getDecorators(new MandatoryRenderModel({}), {
        operation: OperationKeys.READ,
        namespace: 'tenant:alpha',
      });
      const form = buildForm(def);
      const control = form.get('renderRequired');
      expect(control).toBeTruthy();
      expect(control!.hasError('required')).toBe(true);
    });

    it('excludes the whole subtree of a hide-denied class by default', () => {
      const def = engine.getDecorators(new ClassHideRequiredModel({ name: '' }), {
        operation: OperationKeys.READ,
        namespace: 'tenant:blocked',
      });
      expect(def.hideSatisfied).toBe(false);
      expect((def.props as Record<string, unknown>)['hidden']).toBe(true);

      const form = buildForm(def);
      expect(form.get('name')).toBeNull();
      expect(Object.keys(form.controls)).not.toContain('name');
      expect(NgxFormService.validateFields(form)).toBe(true);
      expect(NgxFormService.getFormData(form)).not.toHaveProperty('name');
    });

    it('restores a hide-denied class subtree when includeHidden is set', () => {
      const def = engine.getDecorators(new ClassHideRequiredModel({ name: '' }), {
        operation: OperationKeys.READ,
        namespace: 'tenant:blocked',
        includeHidden: true,
      });
      expect(def.hideSatisfied).toBe(false);

      const form = buildForm(def);
      const control = form.get('name');
      expect(control).toBeTruthy();
      control!.setValue('');
      expect(control!.hasError('required')).toBe(true);
      expect(NgxFormService.validateFields(form)).toBe(false);
      control!.setValue('ok');
      expect(NgxFormService.validateFields(form)).toBe(true);
    });

    it('contributes no controls or validators for a render-denied class', () => {
      const def = engine.getDecorators(
        new ClassRenderRequiredModel({ name: '' }),
        { operation: OperationKeys.READ, namespace: 'tenant:beta' }
      );
      expect(def.renderSatisfied).toBe(false);
      expect(def.children).toBeUndefined();

      const form = buildForm(def);
      expect(Object.keys(form.controls)).toHaveLength(0);
      expect(NgxFormService.validateFields(form)).toBe(true);
      expect(NgxFormService.getFormData(form)).toEqual({});

      const output = (engine as any).fromFieldDefinition(
        def,
        undefined,
        undefined,
        undefined,
        'visibility-render-denied-required',
        false
      );
      expect(output.component).toBeUndefined();
    });

    it('combines a class hide gate with a field render gate', () => {
      const def = engine.getDecorators(
        new ClassHideFieldRenderModel({ hidden: 'h', renderGated: 'r' }),
        { operation: OperationKeys.CREATE, namespace: 'tenant:blocked' }
      );
      expect(def.hideSatisfied).toBe(false);
      expect((def.props as Record<string, unknown>)['hidden']).toBe(true);
      expect(def.children?.map((c: any) => c.props?.name)).toEqual(['hidden']);

      const form = buildForm(def);
      expect(form.get('hidden')).toBeNull();
      expect(form.get('renderGated')).toBeNull();
    });

    it('keeps CREATE valid with no hidden timestamp controls or payload keys (PTP shape)', () => {
      const def = engine.getDecorators(
        new TimestampedModel({ name: 'product' }),
        { operation: OperationKeys.CREATE, namespace: 'tenant:alpha' }
      );
      const createdAt = child(def, 'createdAt');
      const updatedAt = child(def, 'updatedAt');
      expect(createdAt?.props?.hidden).toBe(true);
      expect(updatedAt?.props?.hidden).toBe(true);

      const form = buildForm(def);
      expect(form.get('createdAt')).toBeNull();
      expect(form.get('updatedAt')).toBeNull();
      expect(NgxFormService.validateFields(form)).toBe(true);

      const data = NgxFormService.getFormData(form);
      expect(data).toEqual({ name: 'product' });
      expect(data).not.toHaveProperty('createdAt');
      expect(data).not.toHaveProperty('updatedAt');
    });
  });
});
