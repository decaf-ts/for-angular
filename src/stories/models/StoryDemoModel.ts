/**
 * @module stories/models/StoryDemoModel
 * @description Showcase model of the stories.
 * @summary Copy of the demo application's `DemoModel`, every crud-field variant. A story outside `src/app` imports nothing of the demo application; it declares the same decorators and data, under its own registry and table name.
 */

import { oneToOne, pk } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import {
  date,
  email,
  list,
  max,
  min,
  minlength,
  Model,
  model,
  type ModelArg,
  password,
  required,
  url,
} from '@decaf-ts/decorator-validation';
import {
  hideOn,
  HTML5InputTypes,
  uichild,
  uielement,
  uilayoutprop,
  uilistmodel,
  uilistprop,
  uimodel,
} from '@decaf-ts/ui-decorators';
import { StoryCategoryModel } from './StoryCategoryModel';
import { StoryUserModel } from './StoryUserModel';

/**
 * @class StoryDemoModel
 * @extends Model
 * @description Demo showcase model ported from upstream for-angular.
 * @memberOf module:stories/models/StoryDemoModel
 */
@uilistmodel('ngx-decaf-list-item', { icon: 'ti-cup' })
@uimodel('ngx-decaf-crud-form', { cols: 2, rows: 1 })
@model()
export class StoryDemoModel extends Model {
  /**
   * @description Numeric primary key bounded 1–100.
   */
  @pk({ type: Number })
  @min(1)
  @max(100)
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.id.label',
    placeholder: 'demo.id.placeholder',
  })
  @uilayoutprop(1, 1)
  id!: number;

  /**
   * @description Required name with a minimum length of 5.
   */
  @required()
  @minlength(5)
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.name.label',
    placeholder: 'demo.name.placeholder',
  })
  @uilayoutprop(1, 1)
  @uilistprop('title')
  name!: string;

  /**
   * @description Required gender checkbox.
   */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.gender.label',
    type: HTML5InputTypes.RADIO,
    options: [
      { value: 'Male', text: 'demo.gender.options.male' },
      { value: 'Female', text: 'demo.gender.options.female' },
    ],
  })
  gender!: string;

  /**
   * @description Required contact-period select dropdown.
   */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.contact.label',
    type: HTML5InputTypes.SELECT,
    options: [
      { value: 'morning', text: 'demo.contact.options.morning' },
      { value: 'afternoon', text: 'demo.contact.options.afternoon' },
      { value: 'evening', text: 'demo.contact.options.evening' },
      { value: 'all', text: 'demo.contact.options.all' },
    ],
  })
  contact!: string;

  /**
   * @description Nested category group; rendered as a fieldset.
   */
  @oneToOne(StoryCategoryModel)
  @uichild(StoryCategoryModel.name, 'ngx-decaf-fieldset', { collapsable: false })
  category!: StoryCategoryModel;

  /**
   * @description Required birthdate in `yyyy-MM-dd` format.
   */
  @required()
  @date('yyyy-MM-dd')
  @uielement('ngx-decaf-crud-field', { label: 'demo.birthdate.label' })
  birthdate!: Date;

  /**
   * @description Required e-mail address.
   */
  @required()
  @email()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.email.label',
    placeholder: 'demo.email.placeholder',
  })
  @uilistprop('description')
  email!: string;

  /**
   * @description Optional favorite website URL.
   */
  @url()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.website.label',
    placeholder: 'demo.website.placeholder',
  })
  @uilistprop('info')
  website!: string;

  /**
   * @description Required password; must match the nested user's secret.
   * @summary The match is a form-level `equals` prop, not a model `@eq`: `user` is a
   * `@oneToOne` relation, so on create it is persisted first and replaced by its pk, and a
   * model-level `@eq('user.secret')` can no longer resolve the path.
   */
  @required()
  @password()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.password.label',
    placeholder: 'demo.password.placeholder',
    equals: 'user.secret',
  })
  password!: string;

  /**
   * @description Optional avatar images, stored as base64 data URLs.
   * @summary Multiple file selection routes through the crud-field dispatch
   * (`type: 'file'` + `multiple: true` -> `ngx-decaf-file-upload`); the component defaults
   * (base64 value type, `image/*` accept, 1MB max size) match the previous explicit props.
   */
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.avatar.label',
    placeholder: 'demo.avatar.placeholder',
    type: HTML5InputTypes.FILE,
    multiple: true,
  })
  avatar?: string;

  /**
   * @description Optional single document attachment, stored as a base64 data URL.
   * @summary Single file selection routes through the crud-field dispatch
   * (`type: 'file'` without `multiple` -> `ngx-decaf-file-input`).
   */
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.document.label',
    placeholder: 'demo.document.placeholder',
    type: HTML5InputTypes.FILE,
  })
  document?: string;

  /**
   * @description Optional set of tags, selected through the multi-select dropdown.
   * @summary `type: 'select'` + `multiple: true` routes through the crud-field dispatch
   * to `ngx-decaf-multi-select` instead of the single-value select.
   */
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.tags.label',
    type: HTML5InputTypes.SELECT,
    multiple: true,
    options: [
      { value: 'urgent', text: 'demo.tags.options.urgent' },
      { value: 'review', text: 'demo.tags.options.review' },
      { value: 'archived', text: 'demo.tags.options.archived' },
    ],
  })
  @list(String)
  tags?: string[];

  /**
   * @description Nested user group; rendered as a fieldset.
   */
  @oneToOne(StoryUserModel)
  @uichild(StoryUserModel.name, 'ngx-decaf-fieldset')
  user!: StoryUserModel;

  /**
   * @description Required terms acceptance; hidden outside CREATE.
   */
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'demo.agree.label',
    type: HTML5InputTypes.CHECKBOX,
  })
  @hideOn(OperationKeys.DELETE, OperationKeys.UPDATE, OperationKeys.READ)
  agree!: boolean;

  // eslint-disable-next-line @typescript-eslint/no-useless-constructor
  constructor(arg?: ModelArg<StoryDemoModel>) {
    super(arg);
  }
}

Model.register(StoryDemoModel, 'StoryDemoModel');
