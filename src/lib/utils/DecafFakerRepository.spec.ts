import { createdAt, pk } from '@decaf-ts/core';
import { date, model, Model, required, type ModelArg } from '@decaf-ts/decorator-validation';
import { isValidDate } from '../shared/helpers';
import { DecafFakerRepository } from './DecafFakerRepository';

/**
 * @description Minimal model with generated and plain date fields for faker generation specs.
 * @summary Uses the same `@createdAt` timestamp and `@date` formats as the demo models so the
 * generated values travel through the real model date setters.
 * @class FakerDateFixtureModel
 */
@model()
class FakerDateFixtureModel extends Model {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description Required display name.
   */
  @required()
  name!: string;

  /**
   * @description Generated timestamp.
   */
  @createdAt()
  createdAt!: Date;

  /**
   * @description Plain date field.
   */
  @date('yyyy-MM-dd')
  referenceDate?: Date;

  constructor(args: ModelArg<FakerDateFixtureModel> = {}) {
    super(args);
  }
}

describe('DecafFakerRepository', () => {
  it('generates valid date values under a day-first locale (pt-BR)', () => {
    const navigator = window.navigator as Navigator & { language: string };
    const original = Object.getOwnPropertyDescriptor(navigator, 'language');
    Object.defineProperty(navigator, 'language', { value: 'pt-BR', configurable: true });
    try {
      const [record] = DecafFakerRepository.generateData(FakerDateFixtureModel, 1);

      expect(isValidDate(record.createdAt)).toBe(true);
      expect(record.createdAt.getFullYear()).toBeGreaterThan(2000);
      expect(isValidDate(record.referenceDate as Date)).toBe(true);
    } finally {
      if (original) Object.defineProperty(navigator, 'language', original);
      else Reflect.deleteProperty(navigator, 'language');
    }
  });
});
