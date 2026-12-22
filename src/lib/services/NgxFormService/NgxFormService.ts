/**
 * @module lib/services/NgxFormService/NgxFormService
 * @description Utilities to create and manage Angular forms in Decaf components.
 * @summary Exposes helpers to build FormGroup/FormArray instances from component metadata or UI
 * model definitions, validate and extract form data, and create controls with appropriate
 * validators.
 */
import { AbstractControl, FormArray, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Metadata, type Constructor } from '@decaf-ts/decoration';
import { formatDate, Model, ModelKeys, parseDate, Primitives, Validation } from '@decaf-ts/decorator-validation';
import {
  FieldProperties,
  HTML5CheckTypes,
  HTML5InputTypes,
  IPagedComponentProperties,
  parseToNumber,
} from '@decaf-ts/ui-decorators';
import { ValidatorFactory } from '../../shared/ValidatorFactory';

import { BaseComponentProps } from '../../shared/constants';
import { asLength, cleanSpaces, dateFromString, isDefinitionVisibilityHidden, isValidDate } from '../../shared/helpers';
import type { IFormComponentProperties } from '../../shared/interfaces';
import type { FieldUpdateMode, FormParent, FormParentGroup, KeyValue } from '../../shared/types';

/**
 * @description Service for managing Angular forms and form controls.
 * @summary NgxFormService creates controls from component properties, validates fields, and extracts or resets form data.
 *
 * @class NgxFormService
 * @param {WeakMap<AbstractControl, FieldProperties>} controls - A WeakMap to store control properties.
 *
 * @example
 * // Adding a control to a registered form from component properties
 * const form = new FormGroup({});
 * NgxFormService.addControlFromProps(form, {
 *   name: 'username',
 *   type: 'text',
 *   path: 'username',
 *   required: true,
 * } as IFormComponentProperties);
 *
 * // Validating fields
 * NgxFormService.validateFields(form as FormGroup);
 *
 * // Getting form data
 * const formData = NgxFormService.getFormData(form as FormGroup);
 * @mermaid
 * sequenceDiagram
 *   participant C as Component
 *   participant NFS as NgxFormService
 *   participant AF as Angular Forms
 *   C->>NFS: addControlFromProps()
 *   NFS->>AF: new FormGroup()
 *   NFS->>NFS: addFormControl()
 *   NFS->>AF: addControl()
 *   NFS-->>C: Return FormGroup
 *   C->>NFS: validateFields()
 *   NFS->>AF: markAsTouched(), markAsDirty(), updateValueAndValidity()
 *   C->>NFS: getFormData()
 *   NFS->>AF: Get control values
 *   NFS-->>C: Return form data
 */
export class NgxFormService {
  /**
   * @description WeakMap that stores control properties for form controls.
   * @summary A WeakMap that associates AbstractControl instances with their corresponding FieldProperties.
   * This allows the service to track metadata for form controls without creating memory leaks.
   * @type {WeakMap<AbstractControl, FieldProperties>}
   * @private
   * @static
   */
  private static controls: WeakMap<AbstractControl, FieldProperties> = new WeakMap<AbstractControl, FieldProperties>();

  /**
   * @description Controls created for display elements (badge, card, chart...), which declare no `formControl` input.
   * @summary A marked control still exists, so a stored value can be loaded into it and shown, but it is left out of
   * the form data while its value is `null` or `undefined`. A field that shares the control removes the mark.
   * @type {WeakSet<AbstractControl>}
   * @private
   * @static
   */
  private static readonly displayOnly = new WeakSet<AbstractControl>();

  /**
   * @description Tells whether a control belongs to a display element and holds no value.
   * @summary Only `null` and `undefined` count as no value; `''`, `false` and `0` are values.
   * @param {AbstractControl} control - Control to inspect
   * @return {boolean} `true` when the control is marked as display and its value is `null` or `undefined`
   * @private
   * @static
   */
  private static isEmptyDisplay(control: AbstractControl): boolean {
    return this.displayOnly.has(control) && control.value == null;
  }

  /**
   * @description Tells whether a reset must leave the value of a control untouched.
   * @summary The user cannot edit a display element, so clearing the form keeps the stored value it shows. A disabled
   * control and a control inside a collection row are cleared: a cleared row must stay empty to be left out of the data.
   * @param {FormControl} control - Control being reset
   * @return {boolean} `true` for an enabled display control outside a collection
   * @private
   * @static
   */
  private static keepsValueOnReset(control: FormControl): boolean {
    if (!this.displayOnly.has(control) || control.disabled) return false;
    for (let parent = control.parent as KeyValue | null; parent; parent = parent['parent'])
      if (parent[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS]?.['isMultiple']) return false;
    return true;
  }

  /**
   * @description Marks a control as belonging to a field.
   * @summary Called by the engine when a component without a `formControl` input still receives the control through a
   * public property: it is a field, not a display element.
   * @param {AbstractControl} control - Control delivered to the component
   * @return {void}
   * @static
   */
  static markAsField(control: AbstractControl): void {
    this.displayOnly.delete(control);
  }

  /**
   * @description Tells whether a form group has an active display control with no value.
   * @summary Lets the form directive keep emitting `submitEvent` for a form made only of display elements, whose
   * data is empty because those keys are omitted. Hidden and disabled controls do not count.
   * @param {FormGroup} formGroup - Group to inspect
   * @return {boolean} `true` when at least one active, visible display control holds no value
   * @static
   */
  static hasEmptyDisplay(formGroup: FormGroup): boolean {
    return Object.values(formGroup.controls).some(
      (control) =>
        this.isEmptyDisplay(control) &&
        (control.enabled || formGroup.disabled) &&
        !this.resolvesHidden(this.getPropsFromControl(control as FormControl))
    );
  }

  /**
   * @description Resolves whether a field must be excluded from form participation.
   * @summary A field kept in the render tree with `props.visibility.hidden === true` (or an ancestor/class
   * hidden root) does not register a control, validate, or submit unless the explicit `includeHidden`
   * opt-in is set.
   * @param {Partial<IFormComponentProperties>} [props] - Field properties.
   * @param {Partial<IFormComponentProperties>} [parentProps] - Inherited parent properties.
   * @return {boolean} `true` when the field must be skipped by the form service.
   * @private
   * @static
   */
  private static resolvesHidden(
    props: Partial<IFormComponentProperties> = {},
    parentProps: Partial<IFormComponentProperties> = {}
  ): boolean {
    if (props?.['includeHidden'] === true || parentProps?.['includeHidden'] === true) return false;
    return (
      isDefinitionVisibilityHidden(props as Record<string, unknown>) ||
      isDefinitionVisibilityHidden(parentProps as Record<string, unknown>)
    );
  }

  /**
   * @description Resolves the parent group and control name from a path.
   * @summary Traverses the form group structure to find the parent group and control name for a given path.
   * Handles complex nested structures including arrays and sub-groups. Creates missing intermediate
   * groups as needed and properly configures FormArray controls for multiple value scenarios.
   * @param {FormGroup} formGroup - The root FormGroup to traverse
   * @param {string} path - The dot-separated path to the control (e.g., 'user.address.street')
   * @param {IFormComponentProperties} componentProps - Properties defining the component configuration
   * @param {KeyValue} parentProps - Properties from the parent component for context
   * @return {FormParentGroup} A tuple containing the parent FormGroup and the control name
   * @private
   * @mermaid
   * sequenceDiagram
   *   participant NFS as NgxFormService
   *   participant FG as FormGroup
   *   participant FA as FormArray
   *   NFS->>NFS: Split path into parts
   *   loop For each path part
   *     alt Control doesn't exist
   *       alt isMultiple and part is childOf
   *         NFS->>FA: new FormArray([new FormGroup({})])
   *       else
   *         NFS->>FG: new FormGroup({})
   *       end
   *       NFS->>FG: addControl(part, newControl)
   *     end
   *     NFS->>NFS: Navigate to next level
   *   end
   *   NFS-->>NFS: Return [parentGroup, controlName]
   * @static
   */
  private static resolveParentGroup(
    formGroup: FormGroup,
    path: string,
    componentProps: IFormComponentProperties,
    parentProps: Partial<IFormComponentProperties>
  ): FormParentGroup {
    const isMultiple = parentProps?.multiple || parentProps?.type === Array.name;
    const parts = path.split('.');
    const controlName = parts.pop() as string;

    const { childOf } = componentProps;
    let currentGroup = formGroup;
    /** @description Merges the current field metadata into a nested FormArray's model metadata.
     * @param {KeyValue} formGroupArray - FormArray carrying field metadata on its custom property.
     * @return {void} Adds the current control metadata when it is not already present.
     */
    function setArrayComponentProps(formGroupArray: KeyValue) {
      const props = formGroupArray?.[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] || {};
      if (!props[ModelKeys.MODEL][controlName])
        props[ModelKeys.MODEL] = Object.assign({}, props[ModelKeys.MODEL], {
          [controlName]: { ...componentProps },
        });
    }

    for (const part of parts) {
      if (!currentGroup.get(part)) {
        const partFormGroup =
          isMultiple && (part === childOf || childOf?.endsWith(`${part}`))
            ? new FormArray([new FormGroup({})])
            : new FormGroup({});
        const pk = componentProps?.pk || parentProps?.pk || '';
        (partFormGroup as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] = {
          childOf: childOf || '',
          isMultiple: isMultiple,
          required: parentProps?.required ?? false,
          name: part,
          pk,
          [ModelKeys.MODEL]: {},
        } as Partial<FieldProperties> & { model: KeyValue };

        if (currentGroup instanceof FormArray) {
          (currentGroup as FormArray).push(partFormGroup);
        } else {
          // deliberately diverges from upstream for-angular: the intermediate group is NOT
          // registered in the controls WeakMap with the leaf field's componentProps — only
          // real field controls get registered (see addFormControl). Components resolve the
          // group's metadata through FORM_GROUP_COMPONENT_PROPS, not the WeakMap.
          currentGroup.addControl(part, partFormGroup);
        }
      }
      if (childOf && currentGroup instanceof FormArray) setArrayComponentProps(currentGroup);
      currentGroup = currentGroup.get(part) as FormGroup;
    }
    return [currentGroup, controlName];
  }

  /**
   * @description Retrieves component properties from a FormGroup or FormArray.
   * @summary Extracts component properties stored in the form group metadata. If a FormGroup is provided
   * and groupArrayName is specified, it will look for the FormArray within the form structure.
   * @param {FormGroup | FormArray} formGroup - The form group or form array to extract properties from
   * @param {string} [key] - Optional key to retrieve a specific property
   * @param {string} [groupArrayName] - Optional name of the group array if formGroup is not a FormArray
   * @return {Partial<FieldProperties>} The component properties or a specific property if key is provided
   * @static
   */
  private static getComponentPropsFromGroupArray(
    formGroup: FormGroup | FormArray,
    key?: string,
    groupArrayName?: string | undefined
  ): Partial<FieldProperties> {
    if (!(formGroup instanceof FormArray) && typeof groupArrayName === Primitives.STRING)
      formGroup = (formGroup.root.get(groupArrayName as string) as FormArray) || {};
    const props = (formGroup as KeyValue)?.[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] || {};
    return (!key ? props : props?.[key]) || {};
  }

  /**
   * @description Adds a new group to a parent FormArray.
   * @summary Creates and adds a new FormGroup to the specified parent FormArray based on the
   * component properties stored in the parent's metadata. This is used for dynamic form arrays
   * where new groups need to be added at runtime. Clones the control at the specified index
   * to maintain the same structure and validators.
   * @param {FormParent} parentForm - The FormArray or FormGroup containing the parent FormArray
   * @param {number} [index] - The index position to clone from; defaults to last index if length > 0, otherwise 0
   * @return {FormArray} The parent FormArray after adding the new group
   * @static
   */
  static addGroupToParent(parentForm: FormParent, index?: number): FormArray {
    if (parentForm instanceof FormGroup) parentForm = parentForm.parent as FormArray;
    index = index || (parentForm.length === 0 ? 0 : parentForm.length - 1);
    parentForm.push(this.cloneFormControl(parentForm.at(index)));
    return parentForm;
  }

  /**
   * @description Clones a form control with its validators.
   * @summary Creates a deep copy of a FormControl, FormGroup, or FormArray, preserving
   * validators but resetting values and state. This is useful for creating new instances
   * of form controls with the same validation rules, particularly in dynamic FormArrays
   * where new groups need to be added with identical structure. A control marked as display clones
   * to a marked control holding `undefined` (not `null`, which the row filter counts as content), so an
   * untouched cloned row is never emitted.
   * @param {AbstractControl} control - The control to clone (FormControl, FormGroup, or FormArray)
   * @return {AbstractControl} A new instance of the control with the same validators
   * @throws {Error} If the control type is not supported
   * @static
   */
  private static cloneFormControl(control: AbstractControl): AbstractControl {
    const syncValidators = control.validator ? [control.validator] : [];
    const asyncValidators = control.asyncValidator ?? null;
    const validators = {
      validators: syncValidators,
      asyncValidators,
    };
    if (control instanceof FormControl) {
      const meta = this.controls.get(control);
      const display = this.displayOnly.has(control);
      const cloned = new FormControl({ value: display ? undefined : '', disabled: false }, validators);
      if (display) this.displayOnly.add(cloned);
      if (meta && (isDefinitionVisibilityHidden(meta as KeyValue) || (meta as KeyValue)['includeHidden'] === true)) {
        this.register(cloned, meta);
      }
      return cloned;
    }

    if (control instanceof FormGroup) {
      const groupControls: Record<string, AbstractControl> = {};
      for (const key in control.controls) {
        groupControls[key] = this.cloneFormControl(control.controls[key]);
      }
      return new FormGroup(groupControls, validators);
    }

    if (control instanceof FormArray) {
      const arrayControls = control.controls.map((child) => this.cloneFormControl(child));
      return new FormArray(arrayControls, validators);
    }

    throw new Error('Unsupported control type');
  }

  /**
   * @description Checks if a value is unique within a FormArray group.
   * @summary Validates that the primary key value in a FormGroup is unique among all groups
   * in the parent FormArray. For both CREATE and UPDATE operations, it checks that no other group
   * in the array has the same primary key value.
   * @param {FormGroup} formGroup - The FormGroup to check for uniqueness
   * @param {OperationKeys} [_operation=OperationKeys.CREATE] - The type of operation being performed
   * @param {number} [index] - The index of the current group within the FormArray
   * @return {boolean} True if the value is unique, false otherwise
   * @static
   */
  static isUniqueOnGroup(
    formGroup: FormGroup,
    _operation: OperationKeys = OperationKeys.CREATE,
    index?: number
  ): boolean {
    const formArray = formGroup.parent as FormArray;
    if (index === undefined || index === null) index = formArray.length - 1;
    const pk = this.getComponentPropsFromGroupArray(formArray, BaseComponentProps.PK as string) as string;
    const controlName = Object.keys(formGroup.controls)[0];

    if (controlName !== pk || !pk) return true;
    const controlValue = cleanSpaces(`${formGroup.get(pk)?.value}`, true);
    // CREATE and UPDATE share the same uniqueness rule: no other group in the
    // array may hold the same primary key value
    return !formArray.controls.some((group, i) => {
      const value = cleanSpaces(`${group.get(pk)?.value}`, true);
      return i !== index && value === controlValue;
    });
  }

  /**
   * @description Enables all controls within a FormGroup or FormArray.
   * @summary Recursively enables all form controls within the provided FormGroup or FormArray.
   * This is useful for making all controls interactive after they have been disabled.
   * @param {FormArray | FormGroup} formGroup - The FormGroup or FormArray to enable all controls for
   * @return {void}
   * @static
   */
  static enableAllGroupControls(formGroup: FormArray | FormGroup): void {
    Object.values(formGroup.controls).forEach((control) => {
      if (control instanceof FormArray) {
        control.controls.forEach((child) => {
          if (child instanceof FormGroup) {
            child.enable({ emitEvent: false });
            child.updateValueAndValidity({ emitEvent: true });
          }
        });
      }

      if (control instanceof FormGroup) {
        control.enable({ emitEvent: false });
        control.updateValueAndValidity({ emitEvent: true });
      }
    });
  }

  /**
   * @description Adds a form control to a form group based on component properties.
   * @summary Creates and configures a FormControl within the specified FormGroup using the provided
   * component properties. Handles nested paths, multiple controls (FormArrays), and control registration.
   * This method supports complex form structures with nested groups and arrays. It also manages
   * page-based forms and FormArray indexing.
   * @param {FormParent} formGroup - The form group or form array to add the control to
   * @param {IFormComponentProperties} componentProps - The component properties defining the control configuration
   * @param {Partial<IFormComponentProperties>} [parentProps={}] - Properties from the parent component for context
   * @param {number} [index=0] - The index for multiple controls in FormArrays
   * @param {boolean} [displayOnly=false] - Marks the created control as a display element's; a field that shares
   * an already marked control removes the mark, in either order
   * @return {FormParent} The updated form parent (FormGroup or FormArray)
   * @private
   * @static
   */
  private static addFormControl(
    formGroup: FormParent,
    componentProps: IFormComponentProperties,
    parentProps: Partial<IFormComponentProperties> = {},
    index: number = 0,
    displayOnly: boolean = false
  ): FormParent {
    if (this.resolvesHidden(componentProps, parentProps)) return formGroup;
    const isIncludedHidden =
      (isDefinitionVisibilityHidden(componentProps as KeyValue) ||
        isDefinitionVisibilityHidden(parentProps as KeyValue)) &&
      (componentProps?.['includeHidden'] === true || parentProps?.['includeHidden'] === true);
    const registeredProps: IFormComponentProperties = isIncludedHidden
      ? ({ ...componentProps, visibility: { hidden: true }, includeHidden: true } as IFormComponentProperties)
      : componentProps;
    const isMultiple = parentProps?.['multiple'] || parentProps?.['type'] === 'Array';
    const { name, childOf } = componentProps;
    if (isMultiple) componentProps['pk'] = componentProps['pk'] || parentProps?.['pk'] || '';
    const fullPath = childOf ? (isMultiple ? `${childOf}.${index}.${name}` : `${childOf}.${name}`) : name;
    const [parentGroup, controlName] = this.resolveParentGroup(
      formGroup as FormGroup,
      fullPath,
      componentProps,
      parentProps
    );

    if (!parentGroup.get(controlName)) {
      const control = NgxFormService.fromProps(registeredProps, componentProps.updateMode || 'change');
      NgxFormService.register(control, registeredProps);
      if (displayOnly) this.displayOnly.add(control);
      if (parentGroup instanceof FormGroup) {
        parentGroup.addControl(controlName, control);
      }
      if (parentGroup instanceof FormArray) {
        const root = parentGroup.controls[(componentProps as KeyValue)?.['page'] - 1] as FormGroup;
        if (root) {
          root.addControl(controlName, control);
        } else {
          parentGroup.push({ [controlName]: control });
        }
      }
    }
    let rootGroup = parentGroup;
    if (rootGroup instanceof FormArray)
      rootGroup = (parentGroup as FormArray).controls[(componentProps as KeyValue)?.['page'] - 1] as FormParent;

    // only complex inputs (arrays/collections or nested models) carry a formGroup prop;
    // scalar leaf inputs get only a formControl and reach the parent via formControl.parent
    const isNested =
      componentProps.multiple === true ||
      (componentProps as KeyValue)?.['type'] === 'Array' ||
      (componentProps as KeyValue)?.['isModel'] === true;
    if (isNested) componentProps['formGroup'] = rootGroup as FormGroup;
    else delete (componentProps as KeyValue)['formGroup'];
    componentProps['formControl'] = parentGroup.get(controlName) as FormControl;
    if (!displayOnly && componentProps['formControl']) this.displayOnly.delete(componentProps['formControl'] as FormControl);
    return parentGroup as FormParent;
  }

  /**
   * @description Adds a control to a form based on component properties.
   * @summary Creates and adds a form control to a form (existing or new) based on the provided component properties.
   * Handles multi-page forms by managing FormArray structures and proper indexing. This method supports
   * complex form scenarios including nested controls and page-based form organization. It automatically
   * creates FormArrays for forms with multiple pages and manages page indexing.
   * @param {FormParent} form - Existing root form group or form array
   * @param {ComponentProperties} props - The properties of the component to create the control from
   * @param {props} [parentProps] - Optional parent properties for context and configuration
   * @return {FormParent} The form or created control (FormGroup or FormArray)
   * @throws {Error} If page property is required but not provided or is invalid
   * @mermaid
   * sequenceDiagram
   *   participant C as Component
   *   participant NFS as NgxFormService
   *   participant F as Form
   *   C->>NFS: addControlFromProps(form, props, parentProps?)
   *   alt Multi-page form (parentProps.pages > 0)
   *     NFS->>NFS: Calculate page index
   *     alt Group doesn't exist at index
   *       NFS->>F: Create new FormGroup at index
   *     end
   *     NFS->>NFS: Set form to page FormGroup
   *   end
   *   alt props has path
   *     NFS->>NFS: addFormControl(form, props, parentProps)
   *   end
   *   NFS-->>C: Return form/control
   * @param {FormParent} form - Form or array to add the control to
   * @param {IFormComponentProperties} props - Component properties defining the control
   * @param {IFormComponentProperties} [parentProps] - Properties of the parent component
   * @param {boolean} [displayOnly=false] - `true` when the child is a display element (no `formControl` input); the
   * control is still created, but its key is omitted from `getFormData` while the value is `null` or `undefined`.
   * Direct callers keep the default and get a field.
   * @static
   */
  static addControlFromProps(
    form: FormParent,
    props: IFormComponentProperties,
    parentProps?: IFormComponentProperties,
    displayOnly: boolean = false
  ): FormParent {
    const parentPages = asLength(parentProps?.pages as number | IPagedComponentProperties[] | undefined);

    if (parentPages && parentPages > 0) {
      const childOf = props.childOf || '';
      const parentChildOf = parentProps?.childOf || '';
      const index = props.page || parentProps?.page;
      // dont check page in nested childs with same childOf
      if ((!(typeof index === 'number') || index === 0) && childOf.length && childOf !== parentChildOf)
        throw Error(`Property 'page' is required and greather than 0 on ${props.name}`);
      let group = (form as FormArray).controls[(index as number) - 1];
      if (!group) {
        group = new FormGroup({});
        (form as FormArray).insert(index as number, group);
      }
      form = group as FormGroup;
    }
    if (props.path) form = this.addFormControl(form, props, parentProps, 0, displayOnly);
    return form;
  }

  /**
   * @description Retrieves form data from a FormGroup.
   * @summary Extracts and processes a FormGroup, handling input types and nested groups with
   * model-aware coercion. Multiple FormArrays emit ordered arrays; untouched rows are omitted
   * recursively, while partial and persisted rows remain available for validation or update.
   * A disabled simple FormControl is omitted from the payload (runtime-disabled fields are not
   * submitted), while a disabled FormGroup recurses unchanged; a disabled FormArray keeps its own
   * arm. Build-time-hidden
   * controls registered as hidden are omitted unless `includeHidden` is set.
   * Automatically enables all group controls after data extraction.
   * @param {FormGroup} formGroup - The FormGroup to extract data from
   * @param {Model} [model] - Model instance the form renders; its declared property types drive the
   * checkbox coercion (`String` -> string, `Boolean` -> boolean). Nested groups receive the nested model.
   * @return {Record<string, unknown>} An object containing the processed form data with proper type conversions;
   * a cleared `date` / `datetime-local` control (blank string) maps to `undefined`, never an Invalid Date
   * @mermaid
   * sequenceDiagram
   *   participant C as Component
   *   participant NFS as NgxFormService
   *   participant FG as FormGroup
   *   participant FC as FormControl
   *   C->>NFS: getFormData(formGroup)
   *   loop For each control in formGroup
   *     alt Control is FormControl
   *       alt Disabled simple FormControl
   *         NFS->>NFS: Omit from payload
   *       end
   *       NFS->>FC: Get control value
   *       NFS->>NFS: Apply type conversion based on props.type
   *       alt HTML5CheckTypes
   *         NFS->>NFS: Keep checkbox value
   *       else NUMBER or DATE/DATETIME
   *         NFS->>NFS: Coerce to declared input type
   *       else Other types
   *         NFS->>NFS: trim string value
   *       end
   *     else Nested control
   *       alt Disabled FormGroup
   *         NFS->>NFS: Omit when empty; otherwise recurse
   *       else Disabled FormArray
   *         NFS->>NFS: Collect non-empty child values
   *         alt Multiple array
   *           NFS->>NFS: Return ordered array
   *         else Other array
   *           NFS->>NFS: Return compacted index-keyed object
   *         end
   *       else Enabled multiple FormArray
   *         alt Parent is multiple and array is invalid
   *           NFS->>NFS: reset(control)
   *         else
   *           NFS->>NFS: Keep dirty, persisted, or non-radio-valued rows
   *           NFS->>NFS: Recurse; omit empty result
   *         end
   *       else Other nested control
   *         NFS->>NFS: Recurse using its model metadata
   *       end
   *     end
   *   end
   *   NFS->>NFS: enableAllGroupControls(formGroup)
   *   NFS-->>C: Return processed data object
   * Controls marked as display elements are skipped while their value is `null` or `undefined`, also inside
   * collection rows and disabled arrays; typed values, `''`, `false` and `0` are still emitted.
   * @static
   */
  static getFormData(formGroup: FormGroup, model?: Model): Record<string, unknown> {
    const data: Record<string, unknown> = {};
    const parentProps = NgxFormService.getPropsFromControl(formGroup as FormGroup | FormArray);
    for (const key in formGroup.controls) {
      const control = formGroup.controls[key];
      const props = NgxFormService.getPropsFromControl(control as FormControl | FormArray);
      if (NgxFormService.resolvesHidden(props) || NgxFormService.isEmptyDisplay(control)) continue;
      if (!(control instanceof FormControl)) {
        if (control.disabled) {
          if (control instanceof FormGroup) {
            const hasValue = this.controlHasValue(control);
            if (!hasValue) {
              continue;
            }
            data[key] = NgxFormService.getFormData(control as FormGroup, NgxFormService.nestedModel(model, key));
            continue;
          }
          if (control instanceof FormArray) {
            // Empty arrays are omitted; non-multiple arrays keep their compacted object shape.
            const value = this.getFormArrayControlsValue(control as FormArray) as unknown[];
            const isMultiple = ((control as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] as KeyValue)?.[
              'isMultiple'
            ];
            // Multiple fieldsets are collections, so list properties need arrays; if this breaks consumers, the fieldset can emit the array.
            if (value.length > 0) data[key] = isMultiple ? value : { ...value };
            continue;
          }
          continue;
        }
        const isMultipleArray =
          control instanceof FormArray &&
          ((control as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] as KeyValue)?.['isMultiple'];
        if (isMultipleArray) {
          if (parentProps?.multiple && !control.valid) {
            this.reset(control as unknown as FormGroup);
            continue;
          }
          const arrayProps = ((control as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] as KeyValue) || {};
          const hasSubmittedItem = (item: AbstractControl, metadata: KeyValue): boolean => {
            const itemValue = item.getRawValue() as KeyValue;
            const pk = metadata['pk'] as string | undefined;
            const pkValue = pk ? itemValue[pk] : undefined;
            const isPersisted = pkValue !== null && pkValue !== undefined && String(pkValue).trim() !== '';
            const itemProps = (metadata[ModelKeys.MODEL] as KeyValue) || {};
            const hasNonRadioValue = Object.entries(itemValue).some(([field, fieldValue]) => {
              const nested = item.get(field);
              if (nested instanceof FormArray) {
                const nestedProps =
                  ((nested as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] as KeyValue) || {};
                if (nestedProps['isMultiple']) {
                  return nested.controls.some((nestedItem) => hasSubmittedItem(nestedItem, nestedProps));
                }
              }
              return (
                fieldValue !== undefined &&
                String(fieldValue).trim() !== '' &&
                itemProps[field]?.['type'] !== HTML5InputTypes.RADIO
              );
            });
            // A required radio can select its first option without user input; that default alone is not an item.
            return this.controlHasValue(item) && (item.dirty || isPersisted || hasNonRadioValue);
          };
          const value = control.controls
            .filter((item) => hasSubmittedItem(item, arrayProps))
            .map((item) => NgxFormService.getFormData(item as FormGroup));
          if (value.length > 0) data[key] = value;
          continue;
        }
        const value = control.value;
        const isValid = control.valid;
        if (parentProps?.multiple) {
          if (isValid) {
            data[key] = value;
          } else {
            this.reset(control as FormControl);
          }
          continue;
        }
        data[key] = NgxFormService.getFormData(control as FormGroup, NgxFormService.nestedModel(model, key));
        continue;
      }

      // A disabled simple FormControl is neither validated (Angular) nor submitted: a handler that
      // hides a field disables its control so its value is omitted from the payload. Inside a
      // disabled FormGroup the children inherit disabled from the group; that arm keeps today's
      // behavior (the group recurses into its values).
      if (control.disabled && !formGroup.disabled) continue;

      let value = control.value;
      if (!HTML5CheckTypes.includes(props['type'])) {
        switch (props['type']) {
          case HTML5InputTypes.NUMBER:
            value = parseToNumber(value);
            break;
          case HTML5InputTypes.DATE:
          case HTML5InputTypes.DATETIME_LOCAL:
            // A cleared optional date is '' or blank: send no value instead of an Invalid Date.
            if (typeof value === Primitives.STRING) value = value.trim() ? dateFromString(value) : undefined;
            break;
          default:
            value = typeof value === 'string' ? value.trim() : value;
        }
      } else {
        if (props['type'] === HTML5InputTypes.CHECKBOX) {
          const isCheckboxGroup = Array.isArray(props['options']) || typeof props['options'] === 'function';
          if (isCheckboxGroup) {
            value = Array.isArray(value) ? value : typeof value === Primitives.STRING ? [value] : [];
          } else if (!Array.isArray(value)) {
            const designType = model ? Metadata.type(model.constructor as Constructor<Model>, key)?.name : undefined;
            if (designType === 'String') value = String(value ?? false);
            else if (designType === 'Boolean') value = value === true || value === 'true';
            else value = typeof value === Primitives.STRING ? value : (value ?? false);
          }
        }
      }
      data[key] = value;
    }
    NgxFormService.enableAllGroupControls(formGroup as FormGroup);
    return data;
  }

  /**
   * @description Resolves the nested model instance backing a nested form group.
   * @param {Model} [model] - Parent model instance.
   * @param {string} key - Property holding the nested model.
   * @return {Model | undefined} The nested model, or `undefined` when the property is not a model.
   * @static
   */
  private static nestedModel(model: Model | undefined, key: string): Model | undefined {
    const nested = (model as KeyValue | undefined)?.[key];
    return nested instanceof Model ? nested : undefined;
  }

  /** @description Returns values from non-empty controls in a form array.
   * Empty display controls are dropped from each row group.
   * @param {FormArray} formArray - Array whose control values should be collected.
   * @return {unknown} Array of values excluding controls with no value.
   */
  private static getFormArrayControlsValue(formArray: FormArray): unknown {
    return formArray.controls
      .map((c) => {
        if (!this.controlHasValue(c)) return undefined;
        if (!(c instanceof FormGroup)) return c.value;
        return Object.fromEntries(Object.entries(c.value).filter(([key]) => !this.isEmptyDisplay(c.controls[key])));
      })
      .filter((v) => v !== undefined);
  }

  /** @description Checks whether any property in an object-valued control is non-empty.
   * @param {AbstractControl} control - Control whose current value should be inspected.
   * @return {boolean} `true` when a value is defined and non-blank.
   */
  private static controlHasValue(control: AbstractControl): boolean {
    return Object.values(control.value).some((p) => p !== undefined && String(p).trim() !== '');
  }

  /**
   * @description Validates fields in a form control or form group.
   * @summary Recursively validates all fields in a form control or form group, marking them as touched and dirty.
   * Performs comprehensive validation including uniqueness checks for primary keys in FormArray scenarios.
   * This method ensures all validation rules are applied and form state is properly updated.
   * @param {AbstractControl} control - The control or form group to validate
   * @param {string} [pk] - Optional primary key field name for uniqueness validation
   * @param {string} [path] - The path to the control within the form for error reporting
   * @return {boolean} True if all fields are valid, false otherwise
   * @throws {Error} If no control is found at the specified path or if the control type is unknown
   * @mermaid
   * sequenceDiagram
   *   participant C as Component
   *   participant NFS as NgxFormService
   *   participant FC as FormControl
   *   participant FG as FormGroup
   *   participant FA as FormArray
   *   C->>NFS: validateFields(control, pk?, path?)
   *   alt Control is FormControl
   *     NFS->>FC: markAsTouched()
   *     NFS->>FC: markAsDirty()
   *     NFS->>FC: updateValueAndValidity()
   *     alt Is in FormArray group
   *       NFS->>NFS: Check uniqueness in group
   *       alt Not unique
   *         NFS->>FC: setErrors({notUnique: true})
   *       end
   *     end
   *     NFS-->>C: Return control.valid
   *   else Control is FormGroup
   *     loop For each child control
   *       NFS->>NFS: Recursive validateFields(child)
   *     end
   *     NFS-->>C: Return allValid
   *   else Control is FormArray
   *     loop For each array control
   *       NFS->>NFS: Recursive validateFields(child)
   *     end
   *     NFS-->>C: Return allValid
   *   else Unknown control type
   *     NFS-->>C: Throw Error
   *   end
   * @static
   */
  static validateFields(control: AbstractControl, pk?: string, path?: string): boolean {
    control = path ? (control.get(path) as AbstractControl) : control;
    if (!control) throw new Error(`No control found at path: ${path || 'root'}.`);

    const isAllowed = [FormArray, FormGroup, FormControl].some((type) => control instanceof type);
    if (!isAllowed) throw new Error(`Unknown control type at: ${path || 'root'}`);

    const controlProps = NgxFormService.getPropsFromControl(control as FormControl | FormArray | FormGroup);
    if (NgxFormService.resolvesHidden(controlProps)) return true;

    control.markAsTouched();
    control.markAsDirty();
    control.updateValueAndValidity({ emitEvent: true });

    if (control instanceof FormGroup) {
      Object.values(control.controls).forEach((childControl) => {
        this.validateFields(childControl);
      });
    }

    if (control instanceof FormArray) {
      const totalGroups = control.length;
      const hasValid = control.controls.some((control) => control.valid);
      const parentProps = (control as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] || {};
      const childControl = control.at(0);
      if (totalGroups === 1) {
        const parent = childControl.parent as FormGroup;
        if (!parentProps.required) {
          parent.setErrors(null);
          parent.updateValueAndValidity({ emitEvent: true });
          const hasValue =
            parentProps.isMultiple &&
            Object.keys(childControl.value).some(
              (key) =>
                childControl.value[key] !== null &&
                childControl.value[key] !== undefined &&
                childControl.value[key] !== ''
            );
          if (!hasValue) {
            childControl.disable();
          }
        } else {
          this.validateFields(childControl);
        }
      } else if (totalGroups > 1 && hasValid) {
        for (let i = control.length - 1; i >= 0; i--) {
          const childControl = control.at(i);
          // disable no valid groups on array
          if (!childControl.valid) {
            const parent = childControl.parent as FormGroup;
            parent.setErrors(null);
            parent.updateValueAndValidity({ emitEvent: true });
            childControl.disable();
          } else {
            this.validateFields(childControl);
          }
        }
      } else {
        Object.values(control.controls).forEach((childControl) => {
          this.validateFields(childControl);
        });
      }
    }

    // a disabled root validates as true (baseline semantics: disabled subtrees pass;
    // the optional-collection branches above already disabled what must be skipped)
    return control.disabled ? true : control.valid;
  }

  /**
   * @description Generates validators from component properties.
   * @summary Creates an array of ValidatorFn based on the supported validation keys in the component properties.
   * Maps each validation property to its corresponding Angular validator function using the ValidatorFactory.
   * Only processes properties that are recognized as validation keys by the Validation utility.
   * @param {KeyValue} props - The component properties containing validation rules
   * @return {ValidatorFn[]} An array of validator functions
   * @private
   * @static
   */
  private static validatorsFromProps(props: KeyValue): ValidatorFn[] {
    const supportedValidationKeys = Validation.keys();
    return (
      Object.keys(props)
        .filter((k: string) => supportedValidationKeys.includes(k))
        // a validation key present with a "disabled" value must not register a
        // validator: RequiredValidator ignores the prop value (it only checks
        // emptiness), so an explicit `required: false` would become mandatory
        .filter((k: string) => props[k] !== false && props[k] != null)
        .map((k: string) => {
          return ValidatorFactory.spawn(props as FieldProperties, k);
        })
    );
  }

  /**
   * @description Creates a FormControl from component properties.
   * @summary Generates a FormControl with validators and initial configuration based on the provided
   * component properties. Handles different input types, sets initial values, and configures
   * validation rules and update modes.
   * Date seeds (DATE and DATETIME_LOCAL) are normalized by {@link NgxFormService.seedDate}: a
   * format-less or unparseable seed never throws (the form still renders), an invalid seed becomes
   * `undefined` (empty control), and a valid Date is written in local time. Other values pass through.
   * @param {FieldProperties} props - The component properties defining the control configuration
   * @param {FieldUpdateMode} [updateMode='change'] - The update mode for the control ('change', 'blur', 'submit')
   * @return {FormControl} The created FormControl with proper configuration and validators
   * @mermaid
   * sequenceDiagram
   *   participant C as Component
   *   participant NFS as NgxFormService
   *   participant VF as ValidatorFactory
   *   participant AF as Angular Forms
   *   C->>NFS: fromProps(props, updateMode?)
   *   NFS->>NFS: validatorsFromProps(props)
   *   NFS->>VF: Create validators from props
   *   VF-->>NFS: Return validator array
   *   NFS->>NFS: Compose validators
   *   alt props.value exists and not checkbox
   *     alt props.type is DATE
   *       NFS->>NFS: Validate date format
   *     end
   *     NFS->>NFS: Set initial value
   *   end
   *   NFS->>AF: new FormControl(config)
   *   AF-->>NFS: Return FormControl
   *   NFS-->>C: Return configured FormControl
   * @static
   */
  private static fromProps(props: FieldProperties, updateMode: FieldUpdateMode = 'change'): FormControl {
    const validators = this.validatorsFromProps(props);
    const composed = validators.length ? Validators.compose(validators) : null;
    // Never use truthiness: `false`, `0` and `''` are valid model values. Coercing them to
    // `undefined` changes the model type and makes typed validators fail or skip.
    const rawValue: unknown = props.value;
    let value: unknown = undefined;
    if (rawValue !== undefined && rawValue !== null) {
      if (props.type === HTML5InputTypes.CHECKBOX) {
        // kept as is: a scalar checkbox stays boolean; a group seeded with a scalar is turned into an array by getFormData
        value = rawValue;
      } else if (props.type === HTML5InputTypes.DATE || props.type === HTML5InputTypes.DATETIME_LOCAL) {
        value = this.seedDate(props);
      } else {
        value = rawValue as KeyValue;
      }
    }
    return new FormControl(
      {
        value,
        disabled: props.disabled,
      },
      {
        validators: composed,
        updateOn: updateMode,
      }
    );
  }

  /**
   * @description Normalizes a DATE or DATETIME_LOCAL seed into the control's native string.
   * @summary A Date value is formatted with local getters ('yyyy-MM-dd' for DATE,
   * 'yyyy-MM-ddTHH:mm' for DATETIME_LOCAL). A string seed without a format is returned verbatim
   * (no parse is attempted). A string seed with a format is parsed inside a try/catch; a thrown
   * parse or an invalid result yields `undefined`. Valid results are formatted like a Date.
   * Does not correct the one-day shift that ui-decorators applies before this point
   * (BUG-14-12-2026-01).
   * @param {FieldProperties} props - The field properties carrying type, format and value
   * @return {unknown} The normalized seed, the verbatim string, or undefined when invalid
   * @static
   */
  private static seedDate(props: FieldProperties): unknown {
    const raw: unknown = props.value;
    const pattern = props.type === HTML5InputTypes.DATE ? 'yyyy-MM-dd' : 'yyyy-MM-ddTHH:mm';
    let date: Date | undefined;
    if (raw instanceof Date) {
      date = raw;
    } else if (typeof props.format === 'string' && props.format) {
      try {
        // Follow-up (owner-confirmed): after ui-decorators BUG-14-12-2026-01 ships, replace this parseDate with its conversion and drop the import.
        date = parseDate(props.format, raw as string);
      } catch {
        return undefined;
      }
    } else {
      return raw;
    }
    // BUG-14-12-2026-04: the package isValidDate accepts an Invalid Date (!Number.isNaN(date)),
    // so validate with the repository's own helper at this boundary.
    if (!date || !isValidDate(date)) return undefined;
    return formatDate(date, pattern);
  }

  /**
   * @description Retrieves properties from a FormControl, FormArray, or FormGroup.
   * @summary Gets the FieldProperties associated with a form control from the internal WeakMap.
   * This method provides access to the original component properties that were used to create
   * the control, enabling validation, rendering, and behavior configuration.
   * @param {FormControl | FormArray | FormGroup} control - The form control to get properties for
   * @return {FieldProperties} The properties associated with the control, or empty object if not found
   * @static
   */
  private static getPropsFromControl(control: FormControl | FormArray | FormGroup): FieldProperties {
    return this.controls.get(control) || ({} as FieldProperties);
  }

  /**
   * @description Registers a control with its properties in the internal WeakMap.
   * @summary Associates a form control with its component properties for later retrieval.
   * This enables the service to maintain metadata about controls without creating memory leaks,
   * as WeakMap automatically cleans up references when controls are garbage collected.
   * @param {AbstractControl} control - The control to register (FormControl, FormGroup, or FormArray)
   * @param {FieldProperties} props - The properties to associate with the control
   * @return {void}
   * @static
   */
  static register(control: AbstractControl, props: FieldProperties): void {
    this.controls.set(control, props);
  }

  /**
   * @description Unregisters a control from the internal WeakMap.
   * @summary Removes a control and its associated properties from the internal WeakMap.
   * This cleans up the metadata tracking for the control and frees up memory. Returns
   * true if the control was found and removed, false if it was not in the registry.
   * @param {AbstractControl} control - The control to unregister (FormControl, FormGroup, or FormArray)
   * @return {boolean} True if the control was successfully unregistered, false otherwise
   * @static
   */
  static unregister(control: AbstractControl): boolean {
    return this.controls.delete(control);
  }

  /**
   * @description Resets a form group or form control.
   * @summary Recursively resets all controls in a form group or a single form control, clearing values,
   * errors, and marking them as pristine and untouched. For FormControls, it sets the value to empty
   * string (except for checkbox types) and clears validation errors. An enabled display control
   * outside a collection row keeps its value, because the user cannot edit it and clearing it would overwrite the
   * stored model value on the next submit. A display control in a collection row, or a disabled one, is cleared:
   * it is reset to `undefined`, so it stays out of the form data. Every control is still marked pristine and
   * untouched, its errors are cleared and its validity updated. For FormGroups, it recursively resets all child controls.
   * @param {FormGroup | FormControl} formGroup - The form group or form control to reset
   * @return {void}
   * @static
   */
  static reset(formGroup: FormGroup | FormControl): void {
    if (formGroup instanceof FormControl) {
      const control = formGroup as FormControl;
      const { type } = NgxFormService.getPropsFromControl(control);
      if (!HTML5CheckTypes.includes(type) && !this.keepsValueOnReset(control))
        control.setValue(this.isEmptyDisplay(control) ? undefined : '');
      control.markAsPristine();
      control.markAsUntouched();
      control.setErrors(null);
      control.updateValueAndValidity();
    } else {
      Object.values(formGroup.controls).forEach((control) => this.reset(control as FormControl));
    }
  }
}
