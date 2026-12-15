/**
 * @module lib/engine/contract/model-support-contract.spec
 * @description Contract for form and list support derived from model decorations.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model, model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uilistmodel, uimodel } from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../NgxRenderingEngine';
import { toAngularRoutes } from '../routes';

@model()
@uimodel('app-support-form')
class SupportFormModel extends Model {
  constructor(args: ModelArg<SupportFormModel> = {}) {
    super(args);
  }
}

@model()
@uimodel('app-support-form')
@uilistmodel('app-support-row')
class SupportFormListModel extends Model {
  constructor(args: ModelArg<SupportFormListModel> = {}) {
    super(args);
  }
}

@model()
@uilistmodel('app-support-row')
class SupportListOnlyModel extends Model {
  constructor(args: ModelArg<SupportListOnlyModel> = {}) {
    super(args);
  }
}

@model()
class SupportBareModel extends Model {
  constructor(args: ModelArg<SupportBareModel> = {}) {
    super(args);
  }
}

describe('model support contract', () => {
  it('reports form and list decorations independently', () => {
    expect(NgxRenderingEngine.modelSupport(SupportFormModel)).toEqual({ form: true, list: false });
    expect(NgxRenderingEngine.modelSupport(SupportFormListModel)).toEqual({ form: true, list: true });
    expect(NgxRenderingEngine.modelSupport(SupportListOnlyModel)).toEqual({ form: false, list: true });
    expect(NgxRenderingEngine.modelSupport(SupportBareModel)).toEqual({ form: false, list: false });
    expect(NgxRenderingEngine.modelSupport('NoSuchSupportModel')).toBeUndefined();
  });

  it('keeps operation defaults for form-only and list models', () => {
    expect(NgxRenderingEngine.resolveOperation(SupportFormModel)).toBe(OperationKeys.CREATE);
    expect(NgxRenderingEngine.resolveOperation(SupportListOnlyModel)).toBeUndefined();
  });

  it('selects the CRUD fallback for list-only operations and the list container without one', () => {
    expect(NgxRenderingEngine.resolveModelComponent(SupportListOnlyModel, { operation: OperationKeys.READ })).toBe(
      'ngx-decaf-crud-form'
    );
    expect(NgxRenderingEngine.resolveModelComponent(SupportListOnlyModel)).toBe(NgxRenderingEngine.LIST_CONTAINER_TAG);
    expect(NgxRenderingEngine.resolveModelComponent(SupportBareModel)).toBeUndefined();
  });

  it('expands list-only models to CRUD routes', () => {
    const routes = toAngularRoutes([{ path: 'list-only', model: SupportListOnlyModel }], {
      pageComponent: async () => class {},
    });
    expect(routes[0].children?.map((route) => route.path)).toEqual(['', ':operation', ':operation/:modelId']);
  });
});
