/**
 * @module app/models/alfred/AIModel
 * @description Ported Alfred AI model definition.
 * @summary Upstream model describing an AI model with its vendor relation, focus, feature list and
 * pricing fields, carrying list and layout decorators for the rendering engine.
 *
 * MIGRATION NOTES (upstream: src/alfred/AI/AIModel.ts, moved 2026-12-09 so `src/app` self-contains
 * every model it imports):
 * - The createdAt/updatedAt audit re-declarations are kept so rendering is unchanged (audit labels
 *   and the list timestamp `subinfo` slot come from them).
 * - `features` is a plain column, not `@manyToMany`: the demo RAM adapter cannot run that relation
 *   on create (owner decision 2026-12-10).
 */

import { min, model, type ModelArg, required, type } from '@decaf-ts/decorator-validation';
import { Cascade, column, manyToOne, pk } from '@decaf-ts/core';
import { AIFeature } from './AIFeature';
import { AIVendor } from './AIVendor';
import { ActivatableModel } from './ActivatableModel';
import { description } from '@decaf-ts/decoration';
import {
  hideOn,
  uielement,
  uilayout,
  uilayoutprop,
  uilistmodel,
  uilistprop,
  UIKeys,
  uiorder,
} from '@decaf-ts/ui-decorators';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { AIFeatures, AIFocus } from './constants';

@uilayout('ngx-decaf-crud-form', true, 1)
@uilistmodel('ngx-decaf-list-item', {
  icon: 'globe-outline',
  className: 'testing',
})
@model()
export class AIModel extends ActivatableModel {
  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  @uielement('ngx-decaf-crud-field', {
    label: 'audit.createdAt.label',
    placeholder: 'audit.createdAt.placeholder',
    type: 'textarea',
    readonly: true,
  })
  declare createdAt: Date;

  @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  @uielement('ngx-decaf-crud-field', {
    label: 'audit.updatedAt.label',
    placeholder: 'audit.updatedAt.placeholder',
    type: 'textarea',
    readonly: true,
  })
  @uilistprop('subinfo')
  declare updatedAt: Date;

  // @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  // @uielement('ngx-decaf-crud-field', {
  // label: 'audit.createdBy.label',
  // placeholder: 'audit.createdBy.placeholder',
  // readonly: true,
  // })
  // override createdBy!: string;

  // @hideOn(OperationKeys.CREATE, OperationKeys.UPDATE)
  // @uielement('ngx-decaf-crud-field', {
  // label: 'audit.updatedBy.label',
  // placeholder: 'audit.updatedBy.placeholder',
  // readonly: true,
  // })
  // override updatedBy!: string;

  @pk()
  @uielement('ngx-decaf-crud-field', {
    label: 'tier.id.label',
    placeholder: 'tier.id.placeholder',
  })
  @uilayoutprop(1)
  @uilistprop('title')
  id!: string;

  @column()
  @required()
  @uielement('ngx-decaf-crud-field', {
    label: 'tier.name.label',
    placeholder: 'tier.name.placeholder',
  })
  @uilayoutprop(2)
  @uilistprop('title')
  name!: string;

  @column('context_window')
  @required()
  @min(1)
  @uielement('ngx-decaf-crud-field', {
    label: 'tier.contextWindow.label',
    placeholder: 'tier.contextWindow.placeholder',
    type: 'number',
  })
  @uilayoutprop(2)
  contextWindow!: number;

  @uielement('ngx-decaf-crud-field', {
    label: 'aimodel.features.label',
    placeholder: 'aimodel.features.placeholder',
    type: 'checkbox',
    options: Object.values(AIFeatures).map((item) => ({
      text: item,
      value: item,
    })),
  })
  @uilistprop('description')
  @column('focus')
  @required()
  focus!: AIFocus;

  @uielement('ngx-decaf-crud-field', {
    label: 'aimodel.features.label',
    placeholder: 'aimodel.features.placeholder',
    type: 'checkbox',
    options: Object.values(AIFeatures).map((item) => ({
      text: item,
      value: item,
    })),
  })
  @uilayoutprop(1)
  @uilistprop('description')
  @uiorder(UIKeys.LAST)
  @column('features')
  @required()
  features!: AIFeature[];

  @uielement('ngx-decaf-crud-field', {
    label: 'tier.priceSubscription.label',
    placeholder: 'tier.priceSubscription.placeholder',
    type: 'text',
  })
  @uilayoutprop(1)
  @column('price_subscription')
  @required()
  // TODO: currency mask/conversion is pending in the library (user decision 2026-10-06)
  priceSubscription!: string;

  @uielement('ngx-decaf-crud-field', {
    label: 'tier.pricePerTokenInput.label',
    placeholder: 'tier.pricePerTokenInput.placeholder',
    type: 'text',
  })
  @uilayoutprop(1)
  @description('Price per token input (per Million Tokens)')
  @column('price_per_token_input')
  @required()
  // TODO: currency mask/conversion is pending in the library (user decision 2026-10-06)
  pricePerTokenInput!: string;

  @description('Price per token output (per Million Tokens)')
  @column('price_per_token_output')
  @required()
  pricePerTokenOutput!: number;

  @uielement('ngx-decaf-crud-field', {
    label: 'aimodel.vendor.label',
    placeholder: 'aimodel.vendor.placeholder',
  })
  @required()
  @manyToOne(
    () => AIVendor,
    {
      update: Cascade.NONE,
      delete: Cascade.NONE,
    },
    false
  )
  // TODO: relation type validation on the frontend is deferred; the backend validates it (user decision 2026-10-06)
  // @type([() => AIVendor, String])
  vendor!: string;

  constructor(arg?: ModelArg<AIModel>) {
    super(arg);
  }

  override toString(): string {
    return `${this.name} model`;
  }
}
