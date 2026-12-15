import { OperationKeys, readonly as dbReadonly } from '@decaf-ts/db-decorators';
import { min, model, Model, required } from '@decaf-ts/decorator-validation';
import type { ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uimodel } from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { NgxFormService } from '../../services/NgxFormService/NgxFormService';

@uimodel('ngx-decaf-crud-form')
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

type FromProps = (props: Record<string, unknown>) => { value: unknown; valid: boolean };

describe('readonly decorator composition', () => {
  it('keeps typed model values and composed validators through rendering and form creation', () => {
    const engine = new NgxRenderingEngine();
    const fromProps = (NgxFormService as unknown as { fromProps: FromProps }).fromProps.bind(NgxFormService);
    const modelInstance = new ReadonlyCompositionModel({ count: 0, enabled: false, code: 'ABC' });
    const definition = engine.getDecorators(modelInstance, { operation: OperationKeys.UPDATE });
    const fields = Object.fromEntries(
      (definition.children || []).map((child) => [child.props.name, child.props])
    ) as Record<string, Record<string, unknown>>;

    expect(fields['count']['readonly']).toBe(true);
    expect(fields['count']['value']).toBe(0);
    expect(fields['count']['required']).toBe(true);
    expect(fields['count']['min']).toBe(0);
    const countControl = fromProps(fields['count']);
    expect(countControl.value).toBe(0);
    expect(countControl.valid).toBe(true);

    expect(fields['enabled']['readonly']).toBe(true);
    expect(fields['enabled']['value']).toBe(false);
    expect(fields['enabled']['required']).toBe(true);
    const enabledControl = fromProps(fields['enabled']);
    expect(enabledControl.value).toBe(false);
    expect(enabledControl.valid).toBe(true);

    expect(fields['code']['readonly']).toBe(true);
    expect(fields['code']['value']).toBe('ABC');
    expect(fields['code']['required']).toBe(true);
    const codeControl = fromProps(fields['code']);
    expect(codeControl.value).toBe('ABC');
    expect(codeControl.valid).toBe(true);
  });
});
