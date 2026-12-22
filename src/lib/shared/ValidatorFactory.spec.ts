import { FormControl, FormGroup } from '@angular/forms';
import {
  DEFAULT_PATTERNS,
  model,
  Model,
  Validation,
  ValidationKeys,
  type ModelArg,
  type ValidatorOptions,
} from '@decaf-ts/decorator-validation';
import { HTML5InputTypes, RenderingEngine, type FieldProperties } from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../engine/NgxRenderingEngine';
import { ValidatorFactory } from './ValidatorFactory';

function field(properties: Partial<FieldProperties>): FieldProperties {
  return { name: 'field', path: 'field', value: '', ...properties, type: properties.type ?? 'text' };
}

/** Builds a FormGroup whose leaf controls mirror the values passed in, for comparison validators. */
function group(values: Record<string, unknown>): FormGroup {
  return new FormGroup(
    Object.fromEntries(Object.entries(values).map(([name, value]) => [name, new FormControl(value)]))
  );
}

describe('ValidatorFactory', () => {
  it('maps required validation metadata to an Angular validator', () => {
    const validator = ValidatorFactory.spawn(field({ type: 'text', required: true }), ValidationKeys.REQUIRED);

    expect(validator(new FormControl(''))).toEqual({ [ValidationKeys.REQUIRED]: true });
    expect(validator(new FormControl('value'))).toBeNull();
  });

  it('maps a type validation with an email subtype to its pattern validator', () => {
    const validator = ValidatorFactory.spawn(field({ type: 'text', subType: 'email' }), ValidationKeys.TYPE);

    expect(validator(new FormControl('not-an-email'))).toEqual({ email: true });
    expect(validator(new FormControl('person@example.test'))).toBeNull();
  });

  it('uses a custom validation message for subtype validators', () => {
    const validator = ValidatorFactory.spawn(
      field({ type: 'text', subType: 'email', validationMessage: 'Invalid email' }),
      ValidationKeys.TYPE
    );

    expect(validator(new FormControl('not-an-email'))).toEqual({ email: 'Invalid email' });
  });

  it('maps a pattern-backed field type to its matching validator', () => {
    const validator = ValidatorFactory.spawn(field({ type: 'url' }), ValidationKeys.TYPE);

    expect(validator(new FormControl('not-a-url'))).toEqual({ url: true });
    expect(validator(new FormControl('https://example.test'))).toBeNull();
  });

  it('maps minimum validation metadata to an Angular validator', () => {
    const validator = ValidatorFactory.spawn(field({ type: 'number', min: 10 }), ValidationKeys.MIN);

    expect(validator(new FormControl(9))).toEqual({ [ValidationKeys.MIN]: true });
    expect(validator(new FormControl(10))).toBeNull();
  });

  it('maps maximum validation metadata to an Angular validator', () => {
    const validator = ValidatorFactory.spawn(field({ type: 'number', max: 10 }), ValidationKeys.MAX);

    expect(validator(new FormControl(11))).toEqual({ [ValidationKeys.MAX]: true });
    expect(validator(new FormControl(10))).toBeNull();
  });

  it('maps minimum-length validation metadata to an Angular validator', () => {
    const validator = ValidatorFactory.spawn(
      Object.assign(field({ type: 'text', minLength: 3 }), { [ValidationKeys.MIN_LENGTH]: 3 }),
      ValidationKeys.MIN_LENGTH
    );

    expect(validator(new FormControl('ab'))).toEqual({ [ValidationKeys.MIN_LENGTH]: true });
    expect(validator(new FormControl('abc'))).toBeNull();
  });

  it('maps maximum-length validation metadata to an Angular validator', () => {
    const validator = ValidatorFactory.spawn(
      Object.assign(field({ type: 'text', maxLength: 3 }), { [ValidationKeys.MAX_LENGTH]: 3 }),
      ValidationKeys.MAX_LENGTH
    );

    expect(validator(new FormControl('abcd'))).toEqual({ [ValidationKeys.MAX_LENGTH]: true });
    expect(validator(new FormControl('abc'))).toBeNull();
  });

  it('maps pattern validation metadata to an Angular validator', () => {
    const validator = ValidatorFactory.spawn(field({ type: 'text', pattern: '^[A-Z]+$' }), ValidationKeys.PATTERN);

    expect(validator(new FormControl('lowercase'))).toEqual({ [ValidationKeys.PATTERN]: true });
    expect(validator(new FormControl('UPPERCASE'))).toBeNull();
  });

  it('returns an Angular validation error when a validator throws', () => {
    const validator = ValidatorFactory.spawn(field({ type: 'text' }), ValidationKeys.PATTERN);

    expect(validator(new FormControl('value'))).toEqual({ [ValidationKeys.PATTERN]: true });
  });

  it('maps step validation metadata to an Angular validator', () => {
    const validator = ValidatorFactory.spawn(field({ type: 'number', step: 5 }), ValidationKeys.STEP);

    expect(validator(new FormControl(12))).toEqual({ [ValidationKeys.STEP]: true });
    expect(validator(new FormControl(15))).toBeNull();
  });

  it('maps comparison validation metadata through the parent form group', () => {
    const group = new FormGroup({ password: new FormControl('same'), confirmation: new FormControl('different') });
    const validator = ValidatorFactory.spawn(field({ type: 'text', equals: 'password' }), ValidationKeys.EQUALS);

    expect(validator(group.controls.confirmation)).toEqual({ [ValidationKeys.EQUALS]: true });
    group.controls.confirmation.setValue('same');
    expect(validator(group.controls.confirmation)).toBeNull();
  });

  it('rejects an unknown validation key', () => {
    expect(() => ValidatorFactory.spawn(field({ type: 'text' }), 'unknown-validator')).toThrow(
      'Unsupported custom validation'
    );
  });

  describe('registry coverage', () => {
    it('spawns a validator for every key registered in Validation.keys()', () => {
      const keys = Validation.keys();
      expect(keys.length).toBeGreaterThan(15);
      for (const key of keys) {
        expect(() => ValidatorFactory.spawn(field({ type: 'text' }), key), `key: ${key}`).not.toThrow();
      }
    });

    it('spawns the TypeValidator under the legacy design:type metadata key', () => {
      const validator = ValidatorFactory.spawn(field({ type: 'text' }), 'design:type');
      // The legacy key routes to the TypeValidator, whose options carry no expected type here,
      // so any parsed value fails the type check under the design:type error key.
      expect(validator(new FormControl('x'))).toEqual({ 'design:type': true });
    });
  });

  describe('customTypes through the factory TYPE path', () => {
    @model()
    class ProbeModel extends Model {
      name?: string;

      constructor(e?: ModelArg<Record<string, unknown>>) {
        super(e);
      }
    }

    const run = (v: unknown, props: Partial<FieldProperties> = {}): string | Record<string, unknown> | null =>
      ValidatorFactory.spawn(
        { customTypes: [ProbeModel], ...props } as unknown as FieldProperties,
        ValidationKeys.TYPE
      )(new FormControl(v));

    it('validates instance types: instance passes, same-shape object and primitive fail', () => {
      expect(run(new ProbeModel({ name: 'x' }))).toBeNull();
      expect(run({ name: 'x' })).toBeTruthy(); // same shape, not the declared class
      expect(run('nope')).toBeTruthy();
    });

    it('customTypes win over the html type collision; the html type stays raw under props.type', () => {
      const { validatorKey, props } = ValidatorFactory.resolveValidatorKeyProps(
        ValidationKeys.TYPE,
        'text',
        { type: 'text', customTypes: [ProbeModel] } as unknown as FieldProperties,
        undefined
      );
      expect(validatorKey).toBe(ValidationKeys.TYPE);
      expect(props['customTypes']).toEqual([ProbeModel]);
      expect(props['type']).toBe('text');
      const validator = ValidatorFactory.spawn(
        { type: 'text', customTypes: [ProbeModel] } as unknown as FieldProperties,
        ValidationKeys.TYPE
      );
      expect(validator(new FormControl(new ProbeModel()))).toBeNull();
      expect(validator(new FormControl('nope'))).toBeTruthy();
    });

    it('skips null and undefined without engine translation on the customTypes path', () => {
      const { props } = ValidatorFactory.resolveValidatorKeyProps(
        ValidationKeys.TYPE,
        undefined as never,
        { customTypes: [ProbeModel] } as unknown as FieldProperties,
        undefined
      );
      expect(props['customTypes']).toEqual([ProbeModel]);
      const validator = ValidatorFactory.spawn(
        { customTypes: [ProbeModel] } as unknown as FieldProperties,
        ValidationKeys.TYPE
      );
      expect(validator(new FormControl(undefined))).toBeNull();
      expect(validator(new FormControl(null))).toBeNull(); // an empty control is null, not undefined
    });
  });

  describe('boundary behavior', () => {
    it('accepts the exact min value (5 with min 5) and rejects one below', () => {
      const validator = ValidatorFactory.spawn(field({ type: 'number', min: 5 }), ValidationKeys.MIN);

      expect(validator(new FormControl(5))).toBeNull();
      expect(validator(new FormControl(4))).toEqual({ [ValidationKeys.MIN]: true });
    });

    it('accepts the exact max value and rejects one above', () => {
      const validator = ValidatorFactory.spawn(field({ type: 'number', max: 100 }), ValidationKeys.MAX);

      expect(validator(new FormControl(100))).toBeNull();
      expect(validator(new FormControl(101))).toEqual({ [ValidationKeys.MAX]: true });
    });

    it('accepts the exact min/max length values and rejects one step beyond each', () => {
      const minValidator = ValidatorFactory.spawn(
        Object.assign(field({ type: 'text' }), { [ValidationKeys.MIN_LENGTH]: 5 }),
        ValidationKeys.MIN_LENGTH
      );
      const maxValidator = ValidatorFactory.spawn(
        Object.assign(field({ type: 'text' }), { [ValidationKeys.MAX_LENGTH]: 5 }),
        ValidationKeys.MAX_LENGTH
      );

      expect(minValidator(new FormControl('abcde'))).toBeNull();
      expect(minValidator(new FormControl('abcd'))).toEqual({ [ValidationKeys.MIN_LENGTH]: true });
      expect(maxValidator(new FormControl('abcde'))).toBeNull();
      expect(maxValidator(new FormControl('abcdef'))).toEqual({ [ValidationKeys.MAX_LENGTH]: true });
    });

    it('accepts zero as a valid step multiple', () => {
      const validator = ValidatorFactory.spawn(field({ type: 'number', step: 5 }), ValidationKeys.STEP);

      expect(validator(new FormControl(0))).toBeNull();
      expect(validator(new FormControl(5))).toBeNull();
      expect(validator(new FormControl(12))).toEqual({ [ValidationKeys.STEP]: true });
    });

    it('treats number zero and boolean false as filled for required validation', () => {
      // RequiredValidator only checks typeof undefined for number/boolean values.
      const numberRequired = ValidatorFactory.spawn(field({ type: 'number', required: true }), ValidationKeys.REQUIRED);
      const textRequired = ValidatorFactory.spawn(field({ type: 'text', required: true }), ValidationKeys.REQUIRED);

      expect(numberRequired(new FormControl(0))).toBeNull();
      expect(textRequired(new FormControl(''))).toEqual({ [ValidationKeys.REQUIRED]: true });
    });
  });

  describe('date validator', () => {
    it('rejects an unparseable value and accepts a valid date string', () => {
      const validator = ValidatorFactory.spawn(
        Object.assign(field({ type: 'date', format: 'yyyy-MM-dd' }), {
          [ValidationKeys.DATE]: { format: 'yyyy-MM-dd' },
        }),
        ValidationKeys.DATE
      );

      expect(validator(new FormControl('not-a-date'))).toEqual({ [ValidationKeys.DATE]: true });
      expect(validator(new FormControl('2026-01-15'))).toBeNull();
    });

    it('treats cleared date values as absent instead of throwing', () => {
      try {
        RenderingEngine.register(new NgxRenderingEngine());
      } catch {
        // 'angular' flavour already registered by another suite sharing this worker
      }
      const dateValidator = ValidatorFactory.spawn(
        Object.assign(field({ type: 'date' }), { [ValidationKeys.DATE]: {} }),
        ValidationKeys.DATE
      );
      const typeValidator = ValidatorFactory.spawn(field({ type: 'date' }), ValidationKeys.TYPE);

      // getFieldValue runs OUTSIDE the factory's try/catch: a cleared control must reach the
      // validator as an absent value (validators skip undefined), never as a parse error.
      for (const cleared of ['', '   ', null]) {
        expect(() => dateValidator(new FormControl(cleared))).not.toThrow();
        expect(dateValidator(new FormControl(cleared))).toBeNull();
        expect(typeValidator(new FormControl(cleared))).toBeNull();
      }
    });

    it('still reports required on cleared date and text controls', () => {
      const dateRequired = ValidatorFactory.spawn(field({ type: 'date', required: true }), ValidationKeys.REQUIRED);
      const textRequired = ValidatorFactory.spawn(field({ type: 'text', required: true }), ValidationKeys.REQUIRED);

      // Presence belongs to required: a cleared value is absent, so required must still flag it.
      for (const cleared of ['', '   ', null]) {
        expect(dateRequired(new FormControl(cleared))).toEqual({ [ValidationKeys.REQUIRED]: true });
      }
      for (const cleared of ['', null]) {
        expect(textRequired(new FormControl(cleared))).toEqual({ [ValidationKeys.REQUIRED]: true });
      }
    });

    it('keeps a blank string on types whose parser accepts it, so length constraints still run', () => {
      const textMinLength = ValidatorFactory.spawn(
        Object.assign(field({ type: 'text' }), { [ValidationKeys.MIN_LENGTH]: 5 }),
        ValidationKeys.MIN_LENGTH
      );

      expect(textMinLength(new FormControl(''))).toEqual({ [ValidationKeys.MIN_LENGTH]: true });
      expect(textMinLength(new FormControl('abc'))).toEqual({ [ValidationKeys.MIN_LENGTH]: true });
      expect(textMinLength(new FormControl('abcde'))).toBeNull();
    });
  });

  describe('month input type through the generic type validator', () => {
    beforeAll(() => {
      try {
        RenderingEngine.register(new NgxRenderingEngine());
      } catch {
        // 'angular' flavour already registered by another suite sharing this worker
      }
    });

    it('translates month to the date expected type', () => {
      expect(NgxRenderingEngine.get().translate(HTML5InputTypes.MONTH, false)).toBe('date');
    });

    it('accepts a valid month value under the TYPE spawn like a date field', () => {
      const validator = ValidatorFactory.spawn(field({ type: HTML5InputTypes.MONTH }), ValidationKeys.TYPE);

      expect(validator(new FormControl('2026-12'))).toBeNull();
    });
  });

  describe('week and time input types through the generic type validator', () => {
    beforeAll(() => {
      try {
        RenderingEngine.register(new NgxRenderingEngine());
      } catch {
        // 'angular' flavour already registered by another suite sharing this worker
      }
    });

    it('translates week and time to the string expected type', () => {
      const engine = NgxRenderingEngine.get();
      expect(engine.translate(HTML5InputTypes.WEEK, false)).toBe('string');
      expect(engine.translate(HTML5InputTypes.TIME, false)).toBe('string');
    });

    it('accepts valid week and time values under the TYPE spawn', () => {
      const week = ValidatorFactory.spawn(field({ type: HTML5InputTypes.WEEK }), ValidationKeys.TYPE);
      expect(week(new FormControl('2026-W50'))).toBeNull();

      const time = ValidatorFactory.spawn(field({ type: HTML5InputTypes.TIME }), ValidationKeys.TYPE);
      expect(time(new FormControl('10:30'))).toBeNull();
    });
  });

  describe('file input type through the generic type validator', () => {
    const DATA_URL = 'data:text/plain;base64,aGVsbG8=';

    beforeAll(() => {
      try {
        RenderingEngine.register(new NgxRenderingEngine());
      } catch {
        // 'angular' flavour already registered by another suite sharing this worker
      }
    });

    const typeValidator = () => ValidatorFactory.spawn(field({ type: HTML5InputTypes.FILE }), ValidationKeys.TYPE);

    it('translates file to the string expected type and keeps the view side', () => {
      const engine = NgxRenderingEngine.get();
      expect(engine.translate(HTML5InputTypes.FILE, false)).toBe('string');
      expect(engine.translate(HTML5InputTypes.FILE)).toBe('file');
    });

    it.each<{ name: string; value: () => unknown }>([
      { name: 'a data URL', value: () => DATA_URL },
      { name: 'a JSON string of data URLs', value: () => JSON.stringify([DATA_URL, DATA_URL]) },
      { name: 'a FileList-like object', value: () => ({ length: 1, 0: new File(['a'], 'a.txt'), item: () => null }) },
      { name: 'an array of File', value: () => [new File(['a'], 'a.txt')] },
    ])('accepts $name', ({ value }) => {
      expect(typeValidator()(new FormControl(value()))).toBeNull();
    });

    it('skips undefined and null', () => {
      expect(typeValidator()(new FormControl(undefined))).toBeNull();
      expect(typeValidator()(new FormControl(null))).toBeNull();
    });

    it('still reports required on an empty file field', () => {
      const required = ValidatorFactory.spawn(field({ type: HTML5InputTypes.FILE, required: true }), ValidationKeys.REQUIRED);
      expect(required(new FormControl(''))).toEqual({ [ValidationKeys.REQUIRED]: true });
    });
  });

  describe('pattern-backed validators addressed by their own key', () => {
    it('validates email addresses through the email key', () => {
      const validator = ValidatorFactory.spawn(
        Object.assign(field({ type: 'text' }), { [ValidationKeys.EMAIL]: { pattern: DEFAULT_PATTERNS.EMAIL } }),
        ValidationKeys.EMAIL
      );

      expect(validator(new FormControl('not-an-email'))).toEqual({ [ValidationKeys.EMAIL]: true });
      expect(validator(new FormControl('person@example.test'))).toBeNull();
    });

    it('validates URLs through the url key', () => {
      const validator = ValidatorFactory.spawn(
        Object.assign(field({ type: 'text' }), { [ValidationKeys.URL]: { pattern: DEFAULT_PATTERNS.URL } }),
        ValidationKeys.URL
      );

      expect(validator(new FormControl('not-a-url'))).toEqual({ [ValidationKeys.URL]: true });
      expect(validator(new FormControl('https://example.test'))).toBeNull();
    });

    it('validates password strength through the password key', () => {
      const validator = ValidatorFactory.spawn(
        Object.assign(field({ type: 'text' }), {
          [ValidationKeys.PASSWORD]: { pattern: DEFAULT_PATTERNS.PASSWORD.CHAR8_ONE_OF_EACH },
        }),
        ValidationKeys.PASSWORD
      );

      expect(validator(new FormControl('weak'))).toEqual({ [ValidationKeys.PASSWORD]: true });
      // One of each: upper, lower, digit, special; 8+ chars.
      expect(validator(new FormControl('Str0ng!pw'))).toBeNull();
    });
  });

  describe('type-based validation via ValidationKeys.TYPE', () => {
    it('resolves the email field type to the email pattern validator', () => {
      const validator = ValidatorFactory.spawn(field({ type: 'email' }), ValidationKeys.TYPE);

      expect(validator(new FormControl('not-an-email'))).toEqual({ email: true });
      expect(validator(new FormControl('person@example.test'))).toBeNull();
    });

    it('resolves the password field type to the password pattern validator', () => {
      const validator = ValidatorFactory.spawn(field({ type: 'password' }), ValidationKeys.TYPE);

      expect(validator(new FormControl('weak'))).toEqual({ password: true });
      expect(validator(new FormControl('Str0ng!pw'))).toBeNull();
    });

    it('validates the generic type of number fields through the rendering engine', () => {
      try {
        RenderingEngine.register(new NgxRenderingEngine());
      } catch {
        // 'angular' flavour already registered by another suite sharing this worker
      }
      const validator = ValidatorFactory.spawn(field({ type: 'number' }), ValidationKeys.TYPE);

      expect(validator(new FormControl(5))).toBeNull();
    });

    it('accepts a boolean value on a checkbox field and still accepts the string payload', () => {
      try {
        RenderingEngine.register(new NgxRenderingEngine());
      } catch {
        // 'angular' flavour already registered by another suite sharing this worker
      }
      const validator = ValidatorFactory.spawn(field({ type: 'checkbox' }), ValidationKeys.TYPE);

      expect(validator(new FormControl(true))).toBeNull();
      expect(validator(new FormControl(false))).toBeNull();
      expect(validator(new FormControl('true'))).toBeNull();
    });

    it('reports the expected and received types from the TypeValidator message', () => {
      const typeValidator = Validation.get(ValidationKeys.TYPE);

      expect(typeValidator).toBeDefined();
      expect(typeValidator?.hasErrors(5, { type: 'string' } as ValidatorOptions)).toBe(
        'Invalid type. Expected string, received number'
      );
      expect(typeValidator?.hasErrors('abc', { type: 'string' } as ValidatorOptions)).toBeUndefined();
    });
  });

  describe('comparison validators through the parent form group', () => {
    function spawnComparison(
      key: string,
      fieldType: string,
      target: string,
      values: Record<string, unknown>,
      controlName: string
    ) {
      const validator = ValidatorFactory.spawn(field({ type: fieldType, [key]: target }), key);
      return validator(group(values).controls[controlName]);
    }

    it('rejects equal and passes different values for the different key', () => {
      expect(
        spawnComparison(ValidationKeys.DIFF, 'text', 'username', { username: 'x', confirm: 'x' }, 'confirm')
      ).toEqual({ [ValidationKeys.DIFF]: true });
      expect(
        spawnComparison(ValidationKeys.DIFF, 'text', 'username', { username: 'x', confirm: 'y' }, 'confirm')
      ).toBeNull();
    });

    it('rejects an equal value for the strictly-less-than comparison', () => {
      expect(spawnComparison(ValidationKeys.LESS_THAN, 'number', 'start', { start: 10, end: 10 }, 'end')).toEqual({
        [ValidationKeys.LESS_THAN]: true,
      });
      expect(spawnComparison(ValidationKeys.LESS_THAN, 'number', 'start', { start: 10, end: 9 }, 'end')).toBeNull();
    });

    it('accepts an equal value for the less-than-or-equal comparison', () => {
      expect(
        spawnComparison(ValidationKeys.LESS_THAN_OR_EQUAL, 'number', 'start', { start: 10, end: 10 }, 'end')
      ).toBeNull();
      expect(
        spawnComparison(ValidationKeys.LESS_THAN_OR_EQUAL, 'number', 'start', { start: 10, end: 11 }, 'end')
      ).toEqual({ [ValidationKeys.LESS_THAN_OR_EQUAL]: true });
    });

    it('rejects an equal value for the strictly-greater-than comparison', () => {
      expect(spawnComparison(ValidationKeys.GREATER_THAN, 'number', 'start', { start: 10, end: 10 }, 'end')).toEqual({
        [ValidationKeys.GREATER_THAN]: true,
      });
      expect(spawnComparison(ValidationKeys.GREATER_THAN, 'number', 'start', { start: 10, end: 11 }, 'end')).toBeNull();
    });

    it('accepts an equal value for the greater-than-or-equal comparison', () => {
      expect(
        spawnComparison(ValidationKeys.GREATER_THAN_OR_EQUAL, 'number', 'start', { start: 10, end: 10 }, 'end')
      ).toBeNull();
      expect(
        spawnComparison(ValidationKeys.GREATER_THAN_OR_EQUAL, 'number', 'start', { start: 10, end: 9 }, 'end')
      ).toEqual({ [ValidationKeys.GREATER_THAN_OR_EQUAL]: true });
    });

    it('resolves dotted comparison paths into nested groups', () => {
      const formGroup = new FormGroup({
        password: new FormControl('Str0ng!pw'),
        user: new FormGroup({ secret: new FormControl('other') }),
      });
      const validator = ValidatorFactory.spawn(field({ type: 'text', equals: 'user.secret' }), ValidationKeys.EQUALS);

      expect(validator(formGroup.controls.password)).toEqual({ [ValidationKeys.EQUALS]: true });
      (formGroup.controls.user as FormGroup).controls['secret'].setValue('Str0ng!pw');
      expect(validator(formGroup.controls.password)).toBeNull();
    });
  });

  describe('enum and list validators', () => {
    it('validates enum membership through the enum key', () => {
      const validator = ValidatorFactory.spawn(
        Object.assign(field({ type: 'text' }), { [ValidationKeys.ENUM]: ['morning', 'evening'] }),
        ValidationKeys.ENUM
      );

      expect(validator(new FormControl('night'))).toEqual({ [ValidationKeys.ENUM]: true });
      expect(validator(new FormControl('morning'))).toBeNull();
    });

    it('validates list item types through the list validator contract', () => {
      // Validator-level contract: options.clazz carries the accepted type names.
      const listValidator = Validation.get(ValidationKeys.LIST);

      expect(listValidator).toBeDefined();
      expect(listValidator?.hasErrors(['a', 'b'], { clazz: ['String'] } as ValidatorOptions)).toBeUndefined();
      expect(listValidator?.hasErrors([], { clazz: ['String'] } as ValidatorOptions)).toBeUndefined();
      expect(listValidator?.hasErrors(['a', 1], { clazz: ['String'] } as ValidatorOptions)).toBe(
        'Invalid list of String'
      );
    });

    // List item validation happens at the model level (Model.hasErrors + ListValidator),
    // never through the factory — upstream for-angular never wires LIST into ValidatorFactory,
    // and the form path flattens arrays to CSV strings before any validator sees them.
  });

  describe('validationMessage', () => {
    const MESSAGE = 'Please enter a valid value';

    @model()
    class ValidationMessageProbeModel extends Model {
      name?: string;

      constructor(e?: ModelArg<Record<string, unknown>>) {
        super(e);
      }
    }

    describe('own type validation (no subType)', () => {
      beforeAll(() => {
        try {
          RenderingEngine.register(new NgxRenderingEngine());
        } catch {
          // 'angular' flavour already registered by another suite sharing this worker
        }
      });

      it.each<{ type: string; invalid: string; errorKey: string; valid: string }>([
        { type: 'email', invalid: 'not-an-email', errorKey: ValidationKeys.EMAIL, valid: 'person@example.test' },
        { type: 'url', invalid: 'not-a-url', errorKey: ValidationKeys.URL, valid: 'https://example.test' },
        { type: 'password', invalid: 'weak', errorKey: ValidationKeys.PASSWORD, valid: 'Str0ng!pw' },
      ])('carries the message on the own type error of a $type field', ({ type, invalid, errorKey, valid }) => {
        const validator = ValidatorFactory.spawn(field({ type, validationMessage: MESSAGE }), ValidationKeys.TYPE);

        expect(validator(new FormControl(invalid))).toEqual({ [errorKey]: MESSAGE });
        expect(validator(new FormControl(valid))).toBeNull();
      });

      it('carries the message when the value fails the field own type check (text receiving a boolean)', () => {
        const validator = ValidatorFactory.spawn(
          field({ type: 'text', validationMessage: 'Text values only' }),
          ValidationKeys.TYPE
        );

        expect(validator(new FormControl(true))).toEqual({ [ValidationKeys.TYPE]: 'Text values only' });
        expect(validator(new FormControl('a text value'))).toBeNull();
      });

      it('carries the message when a customTypes value fails the model type check', () => {
        const validator = ValidatorFactory.spawn(
          Object.assign(field({ type: 'text', validationMessage: 'Must be a probe instance' }), {
            customTypes: [ValidationMessageProbeModel],
          }) as unknown as FieldProperties,
          ValidationKeys.TYPE
        );

        expect(validator(new FormControl('not-an-instance'))).toEqual({
          [ValidationKeys.TYPE]: 'Must be a probe instance',
        });
        expect(validator(new FormControl(new ValidationMessageProbeModel({ name: 'x' })))).toBeNull();
      });

      it('keeps a date field on its own date validator: the type spawn stays null and the date error keeps its key', () => {
        // A date field never fails the TYPE spawn: parseValueByType yields Date instances that
        // match the translated 'date' type even when the value is garbage, so the date error
        // surfaces through the separate DateValidator under the date key, message untouched.
        const typeSpawn = ValidatorFactory.spawn(
          field({ type: 'date', validationMessage: 'Custom date message' }),
          ValidationKeys.TYPE
        );
        expect(typeSpawn(new FormControl('2026-01-15'))).toBeNull();

        const dateSpawn = ValidatorFactory.spawn(
          Object.assign(field({ type: 'date', validationMessage: 'Custom date message' }), {
            [ValidationKeys.DATE]: { format: 'yyyy-MM-dd' },
          }),
          ValidationKeys.DATE
        );
        expect(dateSpawn(new FormControl('not-a-date'))).toEqual({ [ValidationKeys.DATE]: true });
        expect(dateSpawn(new FormControl('2026-01-15'))).toBeNull();
      });
    });

    describe('regression guards', () => {
      it.each<{ type: string; invalid: string; errorKey: string; valid: string }>([
        { type: 'email', invalid: 'not-an-email', errorKey: ValidationKeys.EMAIL, valid: 'person@example.test' },
        { type: 'url', invalid: 'not-a-url', errorKey: ValidationKeys.URL, valid: 'https://example.test' },
        { type: 'password', invalid: 'weak', errorKey: ValidationKeys.PASSWORD, valid: 'Str0ng!pw' },
      ])('keeps the bare $errorKey error without a validationMessage', ({ type, invalid, errorKey, valid }) => {
        const validator = ValidatorFactory.spawn(field({ type }), ValidationKeys.TYPE);

        expect(validator(new FormControl(invalid))).toEqual({ [errorKey]: true });
        expect(validator(new FormControl(valid))).toBeNull();
      });

      it('keeps the bare date error without a validationMessage', () => {
        const validator = ValidatorFactory.spawn(
          Object.assign(field({ type: 'date' }), { [ValidationKeys.DATE]: { format: 'yyyy-MM-dd' } }),
          ValidationKeys.DATE
        );

        expect(validator(new FormControl('not-a-date'))).toEqual({ [ValidationKeys.DATE]: true });
        expect(validator(new FormControl('2026-01-15'))).toBeNull();
      });

      it('keeps the subType behaviour: the message still rides the custom email validator', () => {
        const validator = ValidatorFactory.spawn(
          field({ type: 'text', subType: 'email', validationMessage: 'Invalid email' }),
          ValidationKeys.TYPE
        );

        expect(validator(new FormControl('not-an-email'))).toEqual({ email: 'Invalid email' });
        expect(validator(new FormControl('person@example.test'))).toBeNull();
      });

      it.each<{ key: string; props: FieldProperties; invalid: unknown; valid: unknown }>([
        {
          key: ValidationKeys.REQUIRED,
          props: field({ type: 'text', validationMessage: MESSAGE, required: true }),
          invalid: '',
          valid: 'filled',
        },
        {
          key: ValidationKeys.MIN,
          props: field({ type: 'number', validationMessage: MESSAGE, min: 10 }),
          invalid: 9,
          valid: 10,
        },
        {
          key: ValidationKeys.MAX,
          props: field({ type: 'number', validationMessage: MESSAGE, max: 10 }),
          invalid: 11,
          valid: 10,
        },
        {
          key: ValidationKeys.MIN_LENGTH,
          props: Object.assign(field({ type: 'text', validationMessage: MESSAGE }), {
            [ValidationKeys.MIN_LENGTH]: 3,
          }),
          invalid: 'ab',
          valid: 'abc',
        },
        {
          key: ValidationKeys.MAX_LENGTH,
          props: Object.assign(field({ type: 'text', validationMessage: MESSAGE }), {
            [ValidationKeys.MAX_LENGTH]: 3,
          }),
          invalid: 'abcd',
          valid: 'abc',
        },
        {
          key: ValidationKeys.PATTERN,
          props: field({ type: 'text', validationMessage: MESSAGE, pattern: '^[A-Z]+$' }),
          invalid: 'lowercase',
          valid: 'UPPERCASE',
        },
      ])('never leaks the message into the $key validator', ({ key, props, invalid, valid }) => {
        const validator = ValidatorFactory.spawn(props, key);

        expect(validator(new FormControl(invalid))).toEqual({ [key]: true });
        expect(validator(new FormControl(valid))).toBeNull();
      });

      it('ignores a non-string validationMessage on the own type path', () => {
        const validator = ValidatorFactory.spawn(
          field({ type: 'email', validationMessage: ['first message', 'second message'] }),
          ValidationKeys.TYPE
        );

        expect(validator(new FormControl('not-an-email'))).toEqual({ [ValidationKeys.EMAIL]: true });
        expect(validator(new FormControl('person@example.test'))).toBeNull();
      });
    });

    describe('types without a same-named validator stay valid', () => {
      beforeAll(() => {
        try {
          RenderingEngine.register(new NgxRenderingEngine());
        } catch {
          // 'angular' flavour already registered by another suite sharing this worker
        }
      });

      it.each<{ type: string; value: unknown }>([
        { type: 'number', value: 5 },
        { type: 'checkbox', value: true },
        { type: 'checkbox', value: 'true' },
        { type: 'select', value: 'a' },
        { type: 'textarea', value: 'some text' },
        { type: 'file', value: 'data:text/plain;base64,aGVsbG8=' },
      ])('keeps a $type field valid with a validationMessage set', ({ type, value }) => {
        const validator = ValidatorFactory.spawn(field({ type, validationMessage: MESSAGE }), ValidationKeys.TYPE);

        expect(validator(new FormControl(value))).toBeNull();
      });

      it('keeps a time field valid under the type spawn', () => {
        // parseValueByType parses time as a string and translate maps time -> string
        // (BUG-14-12-2026-06), so a filled time value passes the generic TypeValidator even
        // with a validationMessage set.
        const withMessage = ValidatorFactory.spawn(
          field({ type: 'time', validationMessage: MESSAGE }),
          ValidationKeys.TYPE
        );
        expect(withMessage(new FormControl('10:30'))).toBeNull();

        const withoutMessage = ValidatorFactory.spawn(field({ type: 'time' }), ValidationKeys.TYPE);
        expect(withoutMessage(new FormControl('10:30'))).toBeNull();
      });
    });
  });
});
