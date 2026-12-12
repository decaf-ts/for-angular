/**
 * @module app/forms/FormElementsUnwrappedForm
 * @description Form model rendering every form element UNWRAPPED, by its own tag.
 * @summary Each property declares its element tag directly (`ngx-decaf-input`,
 * `ngx-decaf-select`, ...) instead of the `ngx-decaf-crud-field` wrapper, so label, hint and
 * error surface come from the element itself: a required element in error draws the shared
 * `ngx-decaf-field-error` below its control and points `aria-describedby` at it.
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
 * @description Form holding one direct-tag instance of every form element.
 * @summary Renders as an `ngx-decaf-crud-form` (form group + submit button) whose fields are
 * the bare elements; the submit is owned by {@link FormElementsSubmitHandler}.
 * @class FormElementsUnwrappedForm
 * @extends {Model}
 * @memberOf module:app/forms/FormElementsUnwrappedForm
 */
@uimodel('ngx-decaf-crud-form', { buttons: { clear: false } })
@uihandlers({ [ComponentEventNames.Submit]: FormElementsSubmitHandler })
@model()
export class FormElementsUnwrappedForm extends Model {
  /**
   * @description Required text input.
   */
  @required()
  @minlength(3)
  @uielement('ngx-decaf-input', {
    label: 'formElementsPage.text_label',
    placeholder: 'formElementsPage.text_placeholder',
    hint: 'formElementsPage.text_hint',
    type: HTML5InputTypes.TEXT,
  })
  text?: string;

  /**
   * @description Required number input bounded 0–10.
   */
  @required()
  @min(0)
  @max(10)
  @uielement('ngx-decaf-input', {
    label: 'formElementsPage.number_label',
    placeholder: 'formElementsPage.number_placeholder',
    hint: 'formElementsPage.number_hint',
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
  @uielement('ngx-decaf-input', {
    label: 'formElementsPage.email_label',
    placeholder: 'formElementsPage.email_placeholder',
    hint: 'formElementsPage.email_hint',
    type: HTML5InputTypes.EMAIL,
  })
  email?: string;

  /**
   * @description Required password input with the visibility toggle.
   */
  @required()
  @password()
  @uielement('ngx-decaf-password-field', {
    label: 'formElementsPage.password_label',
    placeholder: 'formElementsPage.password_placeholder',
    hint: 'formElementsPage.password_hint',
    type: HTML5InputTypes.PASSWORD,
  })
  password?: string;

  /**
   * @description Required multi-line text, minimum length 5.
   */
  @required()
  @minlength(5)
  @uielement('ngx-decaf-text-area', {
    label: 'formElementsPage.textarea_label',
    placeholder: 'formElementsPage.textarea_placeholder',
    hint: 'formElementsPage.textarea_hint',
    rows: 4,
  })
  textarea?: string;

  /**
   * @description Required single-choice select.
   */
  @required()
  @uielement('ngx-decaf-select', {
    label: 'formElementsPage.select_label',
    hint: 'formElementsPage.select_hint',
    type: HTML5InputTypes.SELECT,
    options: CHOICES,
    placeholder: 'formElementsPage.select_placeholder',
  })
  select?: string;

  /**
   * @description Optional multi-choice select.
   */
  @list(String)
  @uielement('ngx-decaf-multi-select', {
    label: 'formElementsPage.multiSelect_label',
    hint: 'formElementsPage.multiSelect_hint',
    options: MULTI_SELECT_CHOICES,
    placeholder: 'formElementsPage.multiSelect_placeholder',
  })
  multiSelect?: string[];

  /**
   * @description Required checkbox.
   */
  @required()
  @uielement('ngx-decaf-checkbox', {
    label: 'formElementsPage.checkbox_label',
    hint: 'formElementsPage.checkbox_hint',
    type: HTML5InputTypes.CHECKBOX,
  })
  checkbox?: boolean;

  /**
   * @description Required radio options group.
   */
  @required()
  @uielement('ngx-decaf-radio', {
    label: 'formElementsPage.radio_label',
    hint: 'formElementsPage.radio_hint',
    type: HTML5InputTypes.RADIO,
    options: CHOICES,
  })
  radio?: string;

  /**
   * @description Optional numeric slider bounded 0–100.
   */
  @min(0)
  @max(100)
  @uielement('ngx-decaf-range', {
    label: 'formElementsPage.range_label',
    hint: 'formElementsPage.range_hint',
    min: 0,
    max: 100,
    step: 5,
    showValue: true,
  })
  range?: number;

  /**
   * @description Required date picker (ISO `Y-m-d` value).
   */
  @required()
  @uielement('ngx-decaf-date-picker', {
    label: 'formElementsPage.date_label',
    placeholder: 'formElementsPage.date_placeholder',
    hint: 'formElementsPage.date_hint',
  })
  date?: string;

  /**
   * @description Required time picker (`H:i` value).
   */
  @required()
  @uielement('ngx-decaf-time-picker', {
    label: 'formElementsPage.time_label',
    placeholder: 'formElementsPage.time_placeholder',
    hint: 'formElementsPage.time_hint',
  })
  time?: string;

  /**
   * @description Optional single-file input (base64 data URL).
   */
  @uielement('ngx-decaf-file-input', {
    label: 'formElementsPage.file_label',
    hint: 'formElementsPage.file_hint',
  })
  file?: string;

  /**
   * @description Optional repeatable single-value input list, capped at 5 rows.
   */
  @list(String)
  @uielement('ngx-decaf-multi-input', {
    label: 'formElementsPage.multiInput_label',
    placeholder: 'formElementsPage.multiInput_placeholder',
    hint: 'formElementsPage.multiInput_hint',
    type: 'text',
    maxItems: 5,
  })
  multiInput?: string[];

  /**
   * @description Instantiates the form with defaults.
   * @param {ModelArg<FormElementsUnwrappedForm>} [args={}] Optional constructor arguments.
   */
  constructor(args: ModelArg<FormElementsUnwrappedForm> = {}) {
    super(args);
  }
}
