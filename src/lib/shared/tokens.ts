/**
 * @module lib/shared/tokens
 * @description Shared Angular injection tokens.
 * @summary Cross-component DI tokens that must live outside any component file so both sides
 * can import the token without creating component import cycles.
 */
import { InjectionToken } from '@angular/core';

/**
 * @description Marks a component as hosted inside a `DcfCrudFieldComponent`.
 * @summary Crud-field provides itself under this token; a hosted field component reads it to
 * defer the error-message rendering to the crud-field (which owns the shared
 * `ngx-decaf-field-error` block) instead of rendering a duplicate message. Absent on
 * standalone usage, where the field renders its own error message.
 * @const DCF_CRUD_FIELD_HOST
 * @memberOf module:lib/shared/tokens
 */
export const DCF_CRUD_FIELD_HOST = new InjectionToken<unknown>('DCF_CRUD_FIELD_HOST');
