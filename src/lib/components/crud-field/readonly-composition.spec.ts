import { OperationKeys, readonly as dbReadonly } from '@decaf-ts/db-decorators';
import { min, model, Model, ModelArg, required } from '@decaf-ts/decorator-validation';
import { uielement, uimodel } from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { NgxFormService } from '../../services/NgxFormService';

@uimodel('decaf-crud-form')
@model()
class ReadonlyCompositionModel extends Model {
  constructor(arg: ModelArg<ReadonlyCompositionModel> = {}) {
    super(arg);
  }

  @dbReadonly()
  @required()
  @min(0)
  @uielement('ngx-decaf-crud-field', { label: 'Count', type: 'number', readonly: true })
  count!: number;

  @dbReadonly()
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Enabled', readonly: true })
  enabled!: boolean;

  @dbReadonly()
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Code', type: 'text', readonly: true })
  code!: string;
}

describe('readonly decorator composition', () => {
  it('keeps typed model values and composed validators through rendering and form creation', () => {
    const engine = new NgxRenderingEngine();
    const modelInstance = new ReadonlyCompositionModel({
      count: 0,
      enabled: false,
      code: 'ABC',
    });
    const definition = engine.getDecorators(modelInstance, {
      operation: OperationKeys.UPDATE,
    });
    const fields = Object.fromEntries(
      (definition.children || []).map((child) => [child.props.name, child.props])
    ) as Record<string, Record<string, unknown>>;

    expect(fields['count']['readonly']).toBe(true);
    expect(fields['count']['value']).toBe(0);
    expect(fields['count']['required']).toBe(true);
    expect(fields['count']['min']).toBe(0);
    const countControl = NgxFormService.fromProps(fields['count'] as any);
    expect(countControl['value']).toBe(0);
    expect(countControl.valid).toBe(true);

    expect(fields['enabled']['readonly']).toBe(true);
    expect(fields['enabled']['value']).toBe(false);
    expect(fields['enabled']['required']).toBe(true);
    const enabledControl = NgxFormService.fromProps(fields['enabled'] as any);
    expect(enabledControl['value']).toBe(false);
    expect(enabledControl.valid).toBe(true);

    expect(fields['code']['readonly']).toBe(true);
    expect(fields['code']['value']).toBe('ABC');
    expect(fields['code']['required']).toBe(true);
    const codeControl = NgxFormService.fromProps(fields['code'] as any);
    expect(codeControl['value']).toBe('ABC');
    expect(codeControl.valid).toBe(true);
  });
});
