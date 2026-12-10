import { CUSTOM_ELEMENTS_SCHEMA, Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { ForAngularCommonModule } from '../for-angular-common.module';
import { Dynamic } from './decorators';
import { NgxRenderingEngine } from './NgxRenderingEngine';

describe('decorators', () => {
  @Dynamic()
  @Component({
    selector: 'ngx-decaf-decorator-test-form-field-component',
    standalone: true,
    imports: [ForAngularCommonModule],
    schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
    template: '<div><input /></div>',
  })
  class DecoratorTestFormFieldComponent {}

  it('should populate from @Component Metadata', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-decorator-test-form-field-component');
    expect(entry.constructor).toBe(DecoratorTestFormFieldComponent);
  });
});
