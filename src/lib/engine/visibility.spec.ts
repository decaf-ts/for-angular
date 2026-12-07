import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, ModelArg, required } from '@decaf-ts/decorator-validation';
import {
  hidden,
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

@uimodel('decaf-crud-form')
@model()
class FullyHiddenFieldModel extends Model {
  constructor(arg?: ModelArg<FullyHiddenFieldModel>) {
    super(arg);
  }

  @hidden()
  @uielement('ngx-decaf-crud-field', { label: 'Always hidden', type: 'text' })
  secret!: string;

  @uielement('ngx-decaf-crud-field', { label: 'Visible', type: 'text' })
  visible!: string;
}

@uimodel('decaf-crud-form')
@model()
class HideForFieldModel extends Model {
  constructor(arg?: ModelArg<HideForFieldModel>) {
    super(arg);
  }

  @required()
  @hideFor('tenant:beta')
  @uielement('ngx-decaf-crud-field', { label: 'Beta hidden', type: 'text' })
  betaHidden!: string;

  @uielement('ngx-decaf-crud-field', { label: 'Visible', type: 'text' })
  visible!: string;
}

@uimodel('decaf-crud-form')
@model()
@hidden()
class ClassHiddenModel extends Model {
  constructor(arg?: ModelArg<ClassHiddenModel>) {
    super(arg);
  }

  @uielement('ngx-decaf-crud-field', { label: 'Kept but hidden' })
  name!: string;
}

@uimodel('decaf-crud-form')
@model()
class ThrowingFieldGateModel extends Model {
  constructor(arg?: ModelArg<ThrowingFieldGateModel>) {
    super(arg);
  }

  @uielement('ngx-decaf-crud-field', { label: 'Throwing', type: 'text' })
  broken!: string;

  @uielement('ngx-decaf-crud-field', { label: 'Visible', type: 'text' })
  visible!: string;
}

const authoredHiddenMapper = jest.fn(
  (context: { operation?: string }) => context?.operation === OperationKeys.READ
);

@uimodel('decaf-crud-form')
@model()
class AuthoredHiddenModel extends Model {
  constructor(arg?: ModelArg<AuthoredHiddenModel>) {
    super(arg);
  }

  @uielement('ngx-decaf-crud-field', { label: 'True', hidden: true })
  authoredTrue!: string;

  @uielement('ngx-decaf-crud-field', { label: 'False', hidden: false })
  authoredFalse!: string;

  @uielement('ngx-decaf-crud-field', { label: 'String', hidden: OperationKeys.READ })
  authoredString!: string;

  @uielement('ngx-decaf-crud-field', { label: 'Mapper', hidden: authoredHiddenMapper })
  authoredMapper!: string;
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
      // Contract v2: authored operations array is preserved verbatim on
      // props.hidden (never coerced); the authoritative decision is the boolean
      // at props.visibility.hidden.
      expect(hiddenOnCreate?.props?.hidden).toEqual([OperationKeys.CREATE]);
      expect(Array.isArray(hiddenOnCreate?.props?.hidden)).toBe(true);
      expect(hiddenOnCreate?.props?.visibility?.hidden).toBe(true);
      // hideSatisfied is only the transitional mirror of !visibility.hidden.
      expect(hiddenOnCreate?.props?.hideSatisfied).toBe(
        hiddenOnCreate?.props?.visibility?.hidden !== true
      );
      expect(hiddenOnCreate?.hideSatisfied).toBe(
        hiddenOnCreate?.props?.visibility?.hidden !== true
      );
      expect(child(create, 'alphaOnly')?.props?.visibility?.hidden).toBe(false);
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

  describe('decorator contract shapes (contract v2)', () => {
    it('keeps the full operations array from @hidden() and resolves visibility.hidden', () => {
      const def = engine.getDecorators(new FullyHiddenFieldModel({ secret: 's', visible: 'v' }), {
        operation: OperationKeys.CREATE,
      });
      const secret = child(def, 'secret');
      expect(secret).toBeDefined();
      expect(Array.isArray(secret.props.hidden)).toBe(true);
      expect(secret.props.hidden).toEqual([
        OperationKeys.CREATE,
        OperationKeys.READ,
        OperationKeys.UPDATE,
        OperationKeys.DELETE,
      ]);
      expect(secret.props.visibility.hidden).toBe(true);
      expect(secret.props.hideSatisfied).toBe(!secret.props.visibility.hidden);
      expect(secret.hideSatisfied).toBe(!secret.props.visibility.hidden);

      const visible = child(def, 'visible');
      expect(visible).toBeDefined();
      expect(visible.props.hidden).toBeUndefined();
      expect(visible.props.visibility.hidden).toBe(false);
      expect(visible.props.hideSatisfied).toBe(!visible.props.visibility.hidden);
    });

    it('resolves a field-level @hideFor into visibility.hidden without touching authored hidden', () => {
      const hiddenDef = engine.getDecorators(new HideForFieldModel({ betaHidden: 'b', visible: 'v' }), {
        operation: OperationKeys.READ,
        namespace: 'tenant:beta',
      });
      const betaHidden = child(hiddenDef, 'betaHidden');
      expect(betaHidden).toBeDefined();
      expect(betaHidden.props.visibility.hidden).toBe(true);
      // @hideFor is a visibility gate, not authored `hidden`; the authored slot
      // stays empty rather than being coerced into a boolean.
      expect(betaHidden.props.hidden).toBeUndefined();
      expect(betaHidden.props.hideSatisfied).toBe(!betaHidden.props.visibility.hidden);

      const visibleDef = engine.getDecorators(new HideForFieldModel({ betaHidden: 'b', visible: 'v' }), {
        operation: OperationKeys.READ,
        namespace: 'tenant:alpha',
      });
      const visibleField = child(visibleDef, 'betaHidden');
      expect(visibleField).toBeDefined();
      expect(visibleField.props.visibility.hidden).toBe(false);
      expect(visibleField.props.hidden).toBeUndefined();
      expect(visibleField.props.hideSatisfied).toBe(!visibleField.props.visibility.hidden);
    });

    it('preserves authored boolean/string/mapper hidden verbatim and resolves the mapper once', () => {
      authoredHiddenMapper.mockClear();
      const def = engine.getDecorators(
        new AuthoredHiddenModel({
          authoredTrue: 't',
          authoredFalse: 'f',
          authoredString: 's',
          authoredMapper: 'm',
        }),
        { operation: OperationKeys.READ, namespace: 'tenant:alpha' }
      );

      const authoredTrue = child(def, 'authoredTrue');
      expect(authoredTrue.props.hidden).toBe(true);
      expect(authoredTrue.props.visibility.hidden).toBe(true);

      const authoredFalse = child(def, 'authoredFalse');
      expect(authoredFalse.props.hidden).toBe(false);
      expect(authoredFalse.props.visibility.hidden).toBe(false);

      const authoredString = child(def, 'authoredString');
      expect(authoredString.props.hidden).toBe(OperationKeys.READ);
      expect(authoredString.props.visibility.hidden).toBe(true);

      const authoredMapper = child(def, 'authoredMapper');
      // The authored function reference is kept verbatim, never replaced by its
      // boolean result.
      expect(authoredMapper.props.hidden).toBe(authoredHiddenMapper);
      expect(authoredMapper.props.visibility.hidden).toBe(true);
      // The engine resolves the authored mapper exactly once per render pass.
      expect(authoredHiddenMapper).toHaveBeenCalledTimes(1);
    });

    it('removes a field whose show predicate throws instead of aborting rendering', () => {
      visibleIf(
        () => {
          throw new Error('flag provider unavailable');
        },
        { id: 'field:throw', kind: 'show' }
      )(ThrowingFieldGateModel.prototype, 'broken');

      const def = engine.getDecorators(new ThrowingFieldGateModel({ broken: 'b', visible: 'v' }), {
        operation: OperationKeys.READ,
      });
      expect(child(def, 'broken')).toBeUndefined();
      expect(child(def, 'visible')).toBeDefined();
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
      // Authored slot stays empty; the resolved decision is a boolean.
      expect((def.props as Record<string, unknown>)['hidden']).toBeUndefined();
      expect((def.props as any)['visibility'].hidden).toBe(false);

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
      expect((def.props as any)['visibility'].hidden).toBe(true);
      expect(def.hideSatisfied).toBe(!(def.props as any)['visibility'].hidden);
      // @hideFor is a gate, not authored `hidden`.
      expect((def.props as Record<string, unknown>)['hidden']).toBeUndefined();
      expect(def.children?.map((c: any) => c.props?.name)).toEqual(['name']);
      // Child definitions always carry a boolean; the class hide is inherited
      // through the root definition, not duplicated onto children.
      expect(def.children?.every((c: any) => typeof c.props?.visibility?.hidden === 'boolean')).toBe(true);

      const visible = engine.getDecorators(model, {
        operation: OperationKeys.READ,
        namespace: 'tenant:alpha',
      });
      expect((visible.props as any)['visibility'].hidden).toBe(false);
      expect((visible.props as Record<string, unknown>)['hidden']).toBeUndefined();
    });

    it('hide-denies the whole class for class-level @hidden()', () => {
      const def = engine.getDecorators(new ClassHiddenModel({ name: 'x' }), {
        operation: OperationKeys.READ,
      });
      expect(def.renderSatisfied).toBe(true);
      expect(def.hideSatisfied).toBe(false);
      expect((def.props as any)['visibility'].hidden).toBe(true);
      expect(def.hideSatisfied).toBe(!(def.props as any)['visibility'].hidden);
      // Class @hidden() is a gate on visibility, never authored props.hidden.
      expect((def.props as Record<string, unknown>)['hidden']).toBeUndefined();
      expect(def.children?.map((c: any) => c.props?.name)).toEqual(['name']);
      expect(typeof (def.children?.[0] as any).props.visibility.hidden).toBe('boolean');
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

    it('keeps the @hideOn operations array and resolved hideSatisfied on a required field', () => {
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
      // Authoring @hideOn(CREATE) keeps the operations array on props.hidden.
      expect(field.props.hidden).toEqual([OperationKeys.CREATE]);
      expect(field.props.visibility.hidden).toBe(true);
      expect(field.props.hideSatisfied).toBe(!field.props.visibility.hidden);
      expect(field.hideSatisfied).toBe(!field.props.visibility.hidden);
      expect(field.props.required).toBe(true);
    });

    it('excludes a hide-denied (@hideOn) required control by default: no control, valid, no payload key', () => {
      const instance = new MandatoryHideModel({
        hiddenRequired: 'kept',
        always: 'a',
      });
      const def = engine.getDecorators(instance, {
        operation: OperationKeys.CREATE,
        namespace: 'tenant:beta',
      });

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
      expect(field.props.hidden).toEqual([OperationKeys.CREATE]);
      expect(field.props.hideSatisfied).toBe(false);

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

    it('excludes a boolean-hidden (@hideFor) required control and keeps visible controls', () => {
      const def = engine.getDecorators(
        new HideForFieldModel({ betaHidden: 'kept', visible: 'shown' }),
        { operation: OperationKeys.CREATE, namespace: 'tenant:beta' }
      );
      const hiddenField = child(def, 'betaHidden');
      expect(hiddenField.props.visibility.hidden).toBe(true);
      // @hideFor is a gate, not authored hidden.
      expect(hiddenField.props.hidden).toBeUndefined();
      expect(hiddenField.props.hideSatisfied).toBe(!hiddenField.props.visibility.hidden);

      const form = buildForm(def);
      expect(form.get('betaHidden')).toBeNull();
      expect(Object.keys(form.controls)).not.toContain('betaHidden');
      expect(form.get('visible')).toBeTruthy();
      expect(NgxFormService.validateFields(form)).toBe(true);

      const data = NgxFormService.getFormData(form);
      expect(data).not.toHaveProperty('betaHidden');
      expect(data['visible']).toBe('shown');
    });

    it('restores a boolean-hidden (@hideFor) control when includeHidden is set', () => {
      const def = engine.getDecorators(
        new HideForFieldModel({ betaHidden: '', visible: 'shown' }),
        { operation: OperationKeys.CREATE, namespace: 'tenant:beta', includeHidden: true }
      );
      const form = buildForm(def);
      const control = form.get('betaHidden');
      expect(control).toBeTruthy();
      control!.setValue('kept');
      expect(NgxFormService.validateFields(form)).toBe(true);
      expect(NgxFormService.getFormData(form)['betaHidden']).toBe('kept');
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
      expect((def.props as any)['visibility'].hidden).toBe(true);
      expect(def.hideSatisfied).toBe(!(def.props as any)['visibility'].hidden);
      expect((def.props as Record<string, unknown>)['hidden']).toBeUndefined();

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
      expect((def.props as any)['visibility'].hidden).toBe(true);
      expect((def.props as Record<string, unknown>)['hidden']).toBeUndefined();
      expect(def.children?.map((c: any) => c.props?.name)).toEqual(['hidden']);

      const form = buildForm(def);
      expect(form.get('hidden')).toBeNull();
      expect(form.get('renderGated')).toBeNull();
    });

    it('keeps the timestamp operations arrays and resolved hideSatisfied (PTP shape)', () => {
      const def = engine.getDecorators(
        new TimestampedModel({ name: 'product' }),
        { operation: OperationKeys.CREATE, namespace: 'tenant:alpha' }
      );
      const createdAt = child(def, 'createdAt');
      const updatedAt = child(def, 'updatedAt');
      // Contract v2: authored operations stay an array, never `true`; the
      // resolved decision lives only on visibility.hidden.
      expect(createdAt?.props?.hidden).toEqual([OperationKeys.CREATE, OperationKeys.UPDATE]);
      expect(updatedAt?.props?.hidden).toEqual([OperationKeys.CREATE, OperationKeys.UPDATE]);
      expect(createdAt?.props?.visibility.hidden).toBe(true);
      expect(updatedAt?.props?.visibility.hidden).toBe(true);
      expect(createdAt?.props?.hideSatisfied).toBe(!createdAt?.props?.visibility.hidden);
      expect(updatedAt?.props?.hideSatisfied).toBe(!updatedAt?.props?.visibility.hidden);
    });

    it('excludes hidden timestamp controls and payload keys for CREATE (PTP shape)', () => {
      const def = engine.getDecorators(
        new TimestampedModel({ name: 'product' }),
        { operation: OperationKeys.CREATE, namespace: 'tenant:alpha' }
      );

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
