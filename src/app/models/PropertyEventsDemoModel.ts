/** @module app/models/PropertyEventsDemoModel */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uimodel, uionclick, uionrender } from '@decaf-ts/ui-decorators';
import { RenderProbeHandler } from '../handlers/RenderProbeHandler';

@uimodel('ngx-decaf-crud-form', {})
@model()
export class PropertyEventsDemoModel extends Model {
  @uielement('ngx-decaf-crud-field', { label: 'Fired on render', type: 'text' })
  @uionrender(() => RenderProbeHandler)
  syncHook!: string;

  @uielement('ngx-decaf-crud-field', { label: 'Fired on click', type: 'text' })
  @uionrender(async (c: unknown, n: unknown, v: unknown) => RenderProbeHandler.showToast(c, n, v))
  // @uionclick(async () => RenderProbeHandler)
  asyncHook!: string;

  @uielement('ngx-decaf-crud-field', { label: 'Plain field (fires: no)', type: 'text' })
  plain!: string;

  @uielement('ngx-decaf-button', {
    startIcon: '<span class="ti ti-click"></span> Click me (sync hook)',
  })
  @uionclick(() => RenderProbeHandler)
  syncButton!: string;

  @uielement('ngx-decaf-button', {
    startIcon: '<span class="ti ti-click"></span> Click me (async hook)',
  })
  @uionclick(async () => RenderProbeHandler)
  asyncButton!: string;

  constructor(args: ModelArg<PropertyEventsDemoModel> = {}) {
    super(args);
  }
}
