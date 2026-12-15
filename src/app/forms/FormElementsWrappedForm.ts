/**
 * @module app/forms/FormElementsWrappedForm
 * @description Form model rendering every crud-field-dispatchable form element WRAPPED.
 * @summary Every property renders through `ngx-decaf-crud-field` (the normal `@uielement`
 * path), so labels, helper text and the error message come from the wrapper. Element variants
 * the crud-field dispatch cannot reach today (date-picker, time-picker, range, multi-input)
 * are deliberately absent here; they render unwrapped in {@link FormElementsUnwrappedForm}.
 */
import {
  email,
  list,
  max,
  min,
  minlength,
  model,
  Model,
  type ModelArg,
  password,
  required,
} from '@decaf-ts/decorator-validation';
import { ComponentEventNames, HTML5InputTypes, uielement, uihandlers, uimodel } from '@decaf-ts/ui-decorators';
import { FormElementsSubmitHandler } from '../handlers/FormElementsSubmitHandler';

/** @description Shared choice options for select and radio. */
const CHOICES = [
  { value: 'red', text: 'formElementsPage.options.red' },
  { value: 'green', text: 'formElementsPage.options.green' },
  { value: 'blue', text: 'formElementsPage.options.blue' },
];

/**
 * @description Choice options of the multi-select field.
 * @summary Eight options so the multi-select search box renders on the page (it appears above
 * `SELECT_SEARCH_THRESHOLD` = 6 options); the select and radio keep the smaller `CHOICES`.
 */
const MULTI_SELECT_CHOICES = [
  { value: 'red', text: 'formElementsPage.options.red' },
  { value: 'green', text: 'formElementsPage.options.green' },
  { value: 'blue', text: 'formElementsPage.options.blue' },
  { value: 'yellow', text: 'formElementsPage.options.yellow' },
  { value: 'orange', text: 'formElementsPage.options.orange' },
  { value: 'purple', text: 'formElementsPage.options.purple' },
  { value: 'pink', text: 'formElementsPage.options.pink' },
  { value: 'black', text: 'formElementsPage.options.black' },
];

/**
 * @description Form holding one wrapped instance of each crud-field-dispatchable element.
 * @summary Renders as an `ngx-decaf-crud-form` whose submit is owned by
 * {@link FormElementsSubmitHandler} (validation only, no persistence).
 * @class FormElementsWrappedForm
 * @extends {Model}
 * @memberOf module:app/forms/FormElementsWrappedForm
 */
@uimodel('ngx-decaf-crud-form', { buttons: { clear: false } })
@uihandlers({ [ComponentEventNames.Submit]: FormElementsSubmitHandler })
@model()
export class FormElementsWrappedForm extends Model {
  /**
   * @description Required text input, minimum length 3.
   */
  @required()
  @minlength(3)
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.text_label',
    placeholder: 'formElementsPage.text_placeholder',
    helperText: 'formElementsPage.text_hint',
    type: HTML5InputTypes.TEXT,
  })
  text?: string;

  /**
   * @description Required number input bounded 0–10.
   */
  @required()
  @min(0)
  @max(10)
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.number_label',
    placeholder: 'formElementsPage.number_placeholder',
    helperText: 'formElementsPage.number_hint',
    type: HTML5InputTypes.NUMBER,
    min: 0,
    max: 10,
  })
  number?: number;

  /**
   * @description Required e-mail input.
   */
  @required()
  @email()
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.email_label',
    placeholder: 'formElementsPage.email_placeholder',
    helperText: 'formElementsPage.email_hint',
    type: HTML5InputTypes.EMAIL,
  })
  email?: string;

  /**
   * @description Required password input with the visibility toggle.
   */
  @required()
  @password()
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.password_label',
    placeholder: 'formElementsPage.password_placeholder',
    helperText: 'formElementsPage.password_hint',
    type: HTML5InputTypes.PASSWORD,
  })
  password?: string;

  /**
   * @description Required multi-line text, minimum length 5.
   */
  @required()
  @minlength(5)
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.textarea_label',
    placeholder: 'formElementsPage.textarea_placeholder',
    helperText: 'formElementsPage.textarea_hint',
    type: HTML5InputTypes.TEXTAREA,
    rows: 4,
  })
  textarea?: string;

  /**
   * @description Required single-choice select.
   */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.select_label',
    helperText: 'formElementsPage.select_hint',
    type: HTML5InputTypes.SELECT,
    options: CHOICES,
    placeholder: 'formElementsPage.select_placeholder',
  })
  select?: string;

  /**
   * @description Optional multi-choice select (`multiple` dispatches to the multi-select).
   */
  @list(String)
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.multiSelect_label',
    helperText: 'formElementsPage.multiSelect_hint',
    type: HTML5InputTypes.SELECT,
    multiple: true,
    options: MULTI_SELECT_CHOICES,
    placeholder: 'formElementsPage.multiSelect_placeholder',
  })
  multiSelect?: string[];

  /**
   * @description Required checkbox.
   */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.checkbox_label',
    helperText: 'formElementsPage.checkbox_hint',
    type: HTML5InputTypes.CHECKBOX,
  })
  checkbox?: boolean;

  /**
   * @description Required radio options group.
   */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.radio_label',
    helperText: 'formElementsPage.radio_hint',
    type: HTML5InputTypes.RADIO,
    options: CHOICES,
  })
  radio?: string;

  /**
   * @description Optional single-file input (base64 data URL).
   */
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.file_label',
    helperText: 'formElementsPage.file_hint',
    type: HTML5InputTypes.FILE,
  })
  file?: string;

  /**
   * @description Optional multiple-file upload (`multiple` dispatches to the file-upload).
   */
  @list(String)
  @uielement('ngx-decaf-crud-field', {
    label: 'formElementsPage.files_label',
    helperText: 'formElementsPage.files_hint',
    type: HTML5InputTypes.FILE,
    multiple: true,
  })
  files?: string[];

  /**
   * @description Instantiates the form with defaults.
   * @param {ModelArg<FormElementsWrappedForm>} [args={}] Optional constructor arguments.
   */
  constructor(args: ModelArg<FormElementsWrappedForm> = {}) {
    super(args);
  }
}
