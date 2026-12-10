/**
 * @module app/models/alfred/Pricing
 * @description Ported Alfred pricing definition.
 * @summary Upstream model describing subscription and token pricing per tier and currency,
 * rendered as a multiple-entry CRUD form.
 *
 * MIGRATION NOTES (upstream: src/alfred/usables/Pricing.ts, moved 2026-12-09 so `src/app`
 * self-contains every model it imports; `Tiers` now resolves from the app constants).
 */

import { BaseModel } from './BaseModel';
import { min, minlength, model, type ModelArg, option, required, step, type } from '@decaf-ts/decorator-validation';
import { description } from '@decaf-ts/decoration';
import { column, pk } from '@decaf-ts/core';
import { uielement, uilayoutprop, uilistprop, uimodel } from '@decaf-ts/ui-decorators';

import { Tiers } from './constants';

@description('Represents a pricing model')
@uimodel('ngx-decaf-crud-form', { multiple: true })
@model()
export class Pricing extends BaseModel {
  @pk()
  id!: number;

  @column()
  @required()
  @option(Tiers)
  @type(String)
  @uielement('ngx-decaf-crud-field', {
    label: 'pricing.tier.label',
    type: 'select',
    options: Object.values(Tiers).map((value) => ({ text: value, value })),
  })
  @uilayoutprop(1)
  @uilistprop('title')
  tier!: Tiers;

  @description('Currency')
  @column()
  @required()
  @minlength(3)
  @uielement('ngx-decaf-crud-field', { label: 'pricing.currency.label' })
  @uilayoutprop(1)
  @uilistprop('description')
  currency: string = 'EUR';

  @description('Monthly rate')
  @column()
  @min(0)
  @step(0.01)
  @uielement('ngx-decaf-crud-field', { label: 'pricing.monthlyRate.label', type: 'number' })
  @uilayoutprop(1)
  monthlyRate?: number;

  @description('price per thousand executions')
  @column()
  @min(0)
  @step(0.01)
  @uielement('ngx-decaf-crud-field', { label: 'pricing.execution.label', type: 'number' })
  @uilayoutprop(1)
  execution!: number;

  @description('price per million input tokens')
  @column()
  @min(0)
  @step(0.01)
  @uielement('ngx-decaf-crud-field', { label: 'pricing.inputTokenRate.label', type: 'number' })
  @uilayoutprop(1)
  inputTokenRate?: number;

  @description('price per million output tokens')
  @column()
  @min(0)
  @step(0.01)
  @uielement('ngx-decaf-crud-field', { label: 'pricing.outputTokenRate.label', type: 'number' })
  @uilayoutprop(1)
  outputTokenRate?: number;

  @description('price per million tokens (undifferentiated input/output)')
  @column()
  @min(0)
  @step(0.01)
  @uielement('ngx-decaf-crud-field', { label: 'pricing.tokenRate.label', type: 'number' })
  @uilayoutprop(1)
  tokenRate?: number;

  constructor(arg?: ModelArg<Pricing>) {
    super(arg);
  }
}
