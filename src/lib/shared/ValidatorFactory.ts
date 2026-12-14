/**
 * @module module:lib/shared/ValidatorFactory
 * @description Factory for generating Angular ValidatorFn from Decaf validation metadata.
 * @summary ValidatorFactory maps validation keys defined by the Decaf validation system
 * into Angular ValidatorFn instances. It supports type-based resolution and comparison
 * validators and provides helpers to create proxies for nested control validation.
 *
 * @link {@link ValidatorFactory}
 */
import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import {
  ComparisonValidationKeys,
  PathProxy,
  PathProxyEngine,
  Primitives,
  Validation,
  ValidationKeys,
  Validator,
} from '@decaf-ts/decorator-validation';
import { FieldProperties, HTML5InputTypes, UIFunctionLike, UIKeys } from '@decaf-ts/ui-decorators';
import { patternValidators } from './constants';
import { getLogger } from './helpers';

// TEMPORARY (BUG-14-12-2026-05): parseValueByType is a local copy with the month fix. Switch back to
// importing it from '@decaf-ts/ui-decorators' once this branch is merged into main and ui-decorators ships the updated function.
import { parseValueByType } from '../engine/uidecorators';
import { NgxRenderingEngine } from '../engine/NgxRenderingEngine';
import type { ComparisonValidationKey, KeyValue } from './types';

/**
 * @description Factory for Angular validators backed by Decaf validation metadata.
 * @summary Converts field definitions and validation keys into Angular `ValidatorFn` instances,
 * including typed values and parent-aware comparison validation through path proxies.
 * @class ValidatorFactory
 * @example
 * ```typescript
 * const validator = ValidatorFactory.spawn({ type: 'email' }, 'required');
 * ```
 */
export class ValidatorFactory {
  /**
   * @summary Extracts and parses the value from an Angular control.
   * @description Retrieves the control's value and converts it to the appropriate type based on field properties.
   * A cleared control holds no value: `undefined` and `null` never reach the parser, and a blank (whitespace-only)
   * string that the parser rejects is reported absent instead of throwing outside the validator's try/catch —
   * `parseValueByType` rejects blank dates, for instance. A blank string the parser accepts (text) keeps its value,
   * so length constraints such as `minlength` still apply. Presence belongs to the required validator.
   *
   * @param {AbstractControl} control - The Angular form control to extract the value from.
   * @param {string} fieldType - The declared type of the field.
   * @param {FieldProperties} fieldProps - The field properties containing type conversion metadata.
   * @return {unknown} The parsed value, or undefined when the control holds no value.
   */
  static getFieldValue(control: AbstractControl, fieldType: string, fieldProps: FieldProperties): unknown {
    const value = control.value;
    if (value === undefined || value === null) {
      return undefined;
    }
    try {
      return parseValueByType(fieldType, value, fieldProps);
    } catch (e) {
      // Blank values of types whose parser rejects them are absent, not invalid.
      if (typeof value === Primitives.STRING && value.trim() === '') {
        return undefined;
      }
      throw e;
    }
  }
  /**
   * @summary Resolves the effective field type from multiple possible type sources.
   * @description Determines the field's type by checking customTypes, subType, or type in order of priority.
   * For checkbox and array fields, converts the type to STRING for proper validation.
   *
   * @param {string} [type] - The primary field type.
   * @param {string | string[]} [customTypes] - Custom type definition with highest priority.
   * @param {unknown[]} [options] - Available options for the field (affects checkbox/array handling).
   * @param {string} [subType] - Secondary type definition.
   * @return {string} The resolved field type.
   */
  static getFieldType(
    type?: string,
    customTypes?: string | string[],
    options?: unknown[] | UIFunctionLike,
    subType?: string
  ): string {
    const fieldType = (customTypes || subType || type) as string;

    if (fieldType === HTML5InputTypes.CHECKBOX || fieldType === Array.name) {
      // Checkbox values reach validation as 'true'/'false' strings (the change event payload),
      // so the generic type validation must expect string — the literal 'checkbox' expected
      // type is unsatisfiable and would reject every value.
      return Primitives.STRING;
    }
    return fieldType;
  }

  /**
   * @summary Creates a ValidatorFn for a specific validation key.
   * @description Generates an Angular ValidatorFn that applies Decaf validation logic to a form control.
   * Resolves the appropriate validator based on field type, parses the control value, constructs validation properties,
   * and handles comparison validators through proxy access to parent/child form values.
   *
   * A string `validationMessage` rides the validator's `message` option only when it belongs to the
   * field's OWN type validation: either a `subType` custom validator is declared (the message names
   * that validator's failure), or the key is TYPE with no `subType` and the message customizes the
   * validator resolved from the declared type (email/url/password pattern validators, the generic
   * TypeValidator, customTypes). It never leaks into required/min/max/minlength/maxlength/pattern
   * or comparison validators, which keep their own messages, and a non-string message is ignored on
   * the own-type path.
   *
   * @param {FieldProperties} fieldProps - The field properties containing type and validation metadata.
   * @param {string} key - The validation key to create a validator for.
   * @return {ValidatorFn} A validator function that returns ValidationErrors or null.
   * @throws {Error} If the validation key is not supported.
   */
  static spawn(fieldProps: FieldProperties, key: string): ValidatorFn {
    if (!Validation.keys().includes(key)) {
      throw new Error('Unsupported custom validation');
    }
    const validatorFn: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
      const { type, customTypes, options, subType } = fieldProps || {};
      const declaredType = ValidatorFactory.getFieldType(type, customTypes, options, subType);
      // A single checkbox/switcher holds a boolean (loaded on UPDATE or toggled); only the
      // 'true'/'false' string payload and the options group are validated as string.
      const fieldType =
        declaredType === Primitives.STRING && type === HTML5InputTypes.CHECKBOX && typeof control.value === 'boolean'
          ? Primitives.BOOLEAN
          : declaredType;
      const customValidator = key === UIKeys.TYPE && subType;
      const validationMessage = fieldProps?.validationMessage;
      // A string validationMessage with no subType customizes the field's OWN type validation
      // (the validator resolved from the declared type); other validators keep their own messages.
      const ownType = key === UIKeys.TYPE && !subType && typeof validationMessage === 'string';
      const { validatorKey, props } = this.resolveValidatorKeyProps(
        key,
        fieldType,
        fieldProps,
        customValidator ? (subType as string) : undefined
      );
      const validator = Validation.get(validatorKey) as Validator;
      // parseValueByType stringifies objects (JSON/CSV), corrupting @type(Model) values: the
      // customTypes path validates the raw control value instead. An empty control is null (not
      // undefined): normalize so the TypeValidator skips it - presence belongs to required.
      const value =
        key === ValidationKeys.TYPE && customTypes !== undefined
          ? (control.value ?? undefined)
          : ValidatorFactory.getFieldValue(control, fieldType, fieldProps);
      // Create a proxy to enable access to parent and child values
      const proxy = ValidatorFactory.getValidatorProxy(control, key as ComparisonValidationKey);
      let errs: string | undefined;
      try {
        if (validationMessage && (customValidator || ownType)) {
          Object.assign(props, { message: validationMessage });
        }
        errs = validator.hasErrors(value, props, proxy);
      } catch (e: unknown) {
        errs = `${key} validator failed to validate: ${e}`;
        getLogger(ValidatorFactory).error(errs);
      }
      return errs ? { [validatorKey]: props?.['message'] ? errs : true } : null;
    };

    Object.defineProperty(validatorFn, 'name', {
      value: `${key}Validator`,
    });

    return validatorFn;
  }

  /**
   * @description Retrieves the value used to configure a validator.
   * @summary Uses the declared checkbox type when a type validation would otherwise read a conflicting field property.
   * @param {string} key - Validation key being resolved.
   * @param {string} type - Field type declared by the component.
   * @param {FieldProperties} fieldProps - Field properties containing validation values.
   * @return {unknown} Value passed to the validator configuration.
   */
  static getValidatorValue(key: string, type: string, fieldProps: FieldProperties): unknown {
    return key === ValidationKeys.TYPE && HTML5InputTypes.CHECKBOX && fieldProps[key as keyof FieldProperties] !== type
      ? type
      : fieldProps[key as keyof FieldProperties];
  }

  /**
   * @description Determines whether validation should be resolved from the field type.
   * @summary Selects type-based resolution for custom types and built-in pattern-backed HTML input types.
   * @param {string} key - Validation key to evaluate.
   * @param {string} type - Field type declared by the component.
   * @param {string | undefined} customTypes - Optional custom type definition.
   * @return {boolean} `true` when type-based validation should be used.
   */
  static isTypeBasedValidation(key: string, type: string, customTypes: string | undefined): boolean {
    return (
      key === ValidationKeys.TYPE &&
      ((typeof customTypes === Primitives.STRING && HTML5InputTypes.TEXT !== customTypes) ||
        Object.keys(patternValidators).includes(type))
    );
  }

  /**
   * @summary Creates or retrieves a proxy for validator access to parent/child form values.
   * @description Returns a PathProxy configured for the given validation key.
   * For comparison validators, creates a proxy rooted at the parent FormGroup to enable cross-field validation.
   * For other validators, returns an empty proxy for type safety.
   *
   * @param {AbstractControl | FormGroup} control - The form control to create a proxy for.
   * @param {ComparisonValidationKey} key - The validation key determining proxy scope.
   * @return {PathProxy<unknown>} A proxy object for form value access.
   */
  static getValidatorProxy(control: AbstractControl | FormGroup, key: ComparisonValidationKey): PathProxy<unknown> {
    const proxy = ValidatorFactory.createProxy({} as AbstractControl);
    if (Object.values(ComparisonValidationKeys).includes(key)) {
      return ValidatorFactory.createProxy((control instanceof FormGroup ? control : control.parent) as FormGroup);
    }
    return proxy;
  }

  /**
   * @summary Creates a proxy wrapper for an Angular AbstractControl to assist with custom validation logic.
   * @description Returns a structured proxy object that simulates a hierarchical tree of form values.
   * Enables Validators handling method to access parent and child properties using consistent dot-notation in Angular forms.
   *
   * @param {AbstractControl} control - The control to wrap in a proxy.
   * @return {PathProxy<unknown>} A proxy object exposing form values and enabling recursive parent access.
   */
  static createProxy(control: AbstractControl | FormGroup): PathProxy<unknown> {
    return PathProxyEngine.create(control, {
      getValue(target: AbstractControl, prop: string): unknown {
        if (target instanceof FormControl) return target.value;

        if (target instanceof FormGroup) {
          const control = target.controls[prop];
          return control instanceof FormControl ? control.value : control;
        }

        return (target as KeyValue)?.[prop];
      },
      getParent: function (target: AbstractControl) {
        return target?.['_parent'];
      },
      ignoreUndefined: true,
      ignoreNull: true,
    });
  }

  /**
   * @description Resolves the correct validator key and its associated properties from the input key and type.
   * @summary Converts generic type validation into a concrete validator key and prepares its value and pattern properties.
   *
   * When the validation key is TYPE, it's necessary to resolve the actual validator based on the
   * field's type (e.g., 'password', 'email', 'url') instead of using the generic getValidator("type") logic.
   * This allows directly invoking specific validators like getValidator('password'), ensuring the correct
   * behavior for type-based validation.
   *
   * @param {string} key - Validation key, such as `type` or `required`.
   * @param {string} type - Field type declared by the component.
   * @param {FieldProperties} fieldProps - Field properties used to resolve the validator value.
   * @param {string} [customTypes] - Optional custom type definition.
   * @return {Object} Resolved validator key and properties.
   * @property {string} validatorKey - Concrete validator key selected for the field.
   * @property {KeyValue} props - Properties passed to the selected validator.
   */
  static resolveValidatorKeyProps = (
    key: string,
    type: string,
    fieldProps: FieldProperties,
    customTypes: string | undefined = undefined
  ): { validatorKey: string; props: KeyValue } => {
    const isTypeBased = this.isTypeBasedValidation(key, type, customTypes);
    const validatorKey = isTypeBased ? type : key;
    const value = this.getValidatorValue(key, type, fieldProps);
    // customTypes (@type(Model) metadata) ride straight through to the TypeValidator, which
    // prefers options.customTypes over options.type: keep the raw html type under props.type and
    // skip getValidatorProps so its engine translate() call never runs on this path.
    if (key === ValidationKeys.TYPE && fieldProps?.['customTypes'] !== undefined) {
      return { validatorKey, props: { [ValidationKeys.TYPE]: value, customTypes: fieldProps['customTypes'] } };
    }
    const props = this.getValidatorProps(validatorKey, type, isTypeBased, value);
    return { validatorKey, props };
  };

  /**
   * @description Constructs the properties object passed to a validator.
   * @summary Translates generic type values and attaches the matching pattern when validation is type based.
   * @param {string} validatorKey - Resolved validator key.
   * @param {string} type - Field type used for pattern lookup.
   * @param {boolean} isTypeBased - Whether the validation came from a field type.
   * @param {unknown} value - Value used to configure the validator.
   * @return {KeyValue} Validator properties.
   */
  static getValidatorProps(validatorKey: string, type: string, isTypeBased: boolean, value: unknown): KeyValue {
    return {
      [validatorKey]:
        !isTypeBased && validatorKey === ValidationKeys.TYPE
          ? NgxRenderingEngine.get().translate(value as string, false)
          : value,
      // Email, Password, and URL are validated using the "pattern" key
      ...(isTypeBased && { [ValidationKeys.PATTERN]: patternValidators[type] }),
    };
  }
}
