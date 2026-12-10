/**
 * @module app/handlers/StepsFormHandler.spec
 * @description Unit tests for `StepsFormHandler`.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import type { CrudEvent } from 'src/lib/shared/types';
import { STEPPED_FORM_SUBMITTED_EVENT, StepsFormHandler } from './StepsFormHandler';

describe('StepsFormHandler', () => {
  beforeEach(() => {
    StepsFormHandler.lastSubmitted = undefined;
  });

  describe('handle', () => {
    it('records the merged wizard submit payload and emits a handler-free notification event', async () => {
      const emit = vi.fn();
      const instance = { listenEvent: { emit } };
      const event = {
        name: ComponentEventNames.Submit,
        component: 'CrudWizardComponent',
        role: OperationKeys.CREATE,
        handler: StepsFormHandler.prototype.handle,
        data: { name: 'Ada', email: 'ada@example.com' },
      } as unknown as CrudEvent<never>;

      await StepsFormHandler.prototype.handle.call(instance, event, event.data, instance);

      expect(StepsFormHandler.lastSubmitted).toEqual({ name: 'Ada', email: 'ada@example.com' });
      expect(emit).toHaveBeenCalledTimes(1);
      expect(emit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: STEPPED_FORM_SUBMITTED_EVENT,
          handler: undefined,
          data: { name: 'Ada', email: 'ada@example.com' },
        })
      );
    });

    it('tolerates calls without a hosting listenEvent emitter', async () => {
      const event = {
        name: ComponentEventNames.Submit,
        component: 'CrudWizardComponent',
        role: OperationKeys.CREATE,
        data: { name: 'Grace' },
      } as unknown as CrudEvent<never>;

      await expect(StepsFormHandler.prototype.handle.call({}, event, event.data, {})).resolves.toBeUndefined();
      expect(StepsFormHandler.lastSubmitted).toEqual({ name: 'Grace' });
    });
  });
});
