/**
 * @module lib/engine/uidecorators/constants.spec
 * @description Unit specs for the ui-decorators route constants and the local `ActionRoles` copy.
 * @summary Proves that the local `ActionRoles` carries the CRUD and form roles plus `close`, and
 * stays in sync with `@decaf-ts/ui-decorators`' `ActionRoles` for the roles both export.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import { ActionRoles as UiDecoratorsActionRoles } from '@decaf-ts/ui-decorators';
import { ActionRoles } from './constants';

describe('ui-decorators constants', () => {
  it('exposes the CRUD, form and close action roles', () => {
    expect(ActionRoles.cancel).toBe('cancel');
    expect(ActionRoles.confirm).toBe('confirm');
    expect(ActionRoles.submit).toBe('submit');
    expect(ActionRoles.clear).toBe('clear');
    expect(ActionRoles.close).toBe('close');
    expect(ActionRoles.back).toBe('back');
    expect(ActionRoles.create).toBe(OperationKeys.CREATE);
    expect(ActionRoles.read).toBe(OperationKeys.READ);
    expect(ActionRoles.update).toBe(OperationKeys.UPDATE);
    expect(ActionRoles.delete).toBe(OperationKeys.DELETE);
  });

  it('matches the ui-decorators ActionRoles keys and values', () => {
    const local = ActionRoles as Record<string, string>;
    for (const [key, value] of Object.entries(UiDecoratorsActionRoles)) {
      expect(Object.prototype.hasOwnProperty.call(local, key)).toBe(true);
      expect(local[key]).toBe(value);
    }
    expect(Object.keys(ActionRoles).sort()).toEqual([...Object.keys(UiDecoratorsActionRoles), 'close'].sort());
  });
});
