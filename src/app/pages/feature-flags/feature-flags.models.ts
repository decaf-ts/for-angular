/**
 * @module app/pages/feature-flags/feature-flags.models
 * @description Demo models exercised by the feature-flags page and model route.
 */
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model, type ModelArg, model, required } from '@decaf-ts/decorator-validation';
import { featureFlag, featureHide, featureRender } from '@decaf-ts/integrations/feature-flags';
import { hideFor, hideOn, renderIf, uielement, uimodel } from '@decaf-ts/ui-decorators';

/** Class-level feature-flag gate: toggling `demo.class` off removes the whole UI. */
@uimodel('ngx-decaf-crud-form')
@model()
@featureFlag('demo.class')
export class FeatureFlagsClassDemoModel extends Model {
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.classField' })
  classField: string = 'Class rendered by @featureFlag("demo.class")';

  constructor(arg?: ModelArg<FeatureFlagsClassDemoModel>) {
    super(arg);
    Object.assign(this, arg ?? {});
  }
}

/** Field-level feature-flag gates (default, render, hide alias). */
@uimodel('ngx-decaf-crud-form')
@model()
export class FeatureFlagsFieldDemoModel extends Model {
  @featureFlag('demo.field')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.flagField' })
  flagField: string = 'Visible while demo.field is on';

  @featureRender('demo.render')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.renderField' })
  renderField: string = 'Visible while demo.render is on';

  @featureHide('demo.hideAlias')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.hideAliasField' })
  hideAliasField: string = 'Visible while demo.hideAlias is on';

  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.alwaysField' })
  alwaysField: string = 'Always visible';

  constructor(arg?: ModelArg<FeatureFlagsFieldDemoModel>) {
    super(arg);
    Object.assign(this, arg ?? {});
  }
}

/** Two decorators on one property, declared in both orders. */
@uimodel('ngx-decaf-crud-form')
@model()
export class FeatureFlagsStackedDemoModel extends Model {
  @featureFlag('demo.stack.a')
  @featureFlag('demo.stack.b')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.forwardStack' })
  forwardStack: string = 'a then b';

  @featureFlag('demo.stack.b')
  @featureFlag('demo.stack.a')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.reverseStack' })
  reverseStack: string = 'b then a';

  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.alwaysField' })
  alwaysField: string = 'Always visible';

  constructor(arg?: ModelArg<FeatureFlagsStackedDemoModel>) {
    super(arg);
    Object.assign(this, arg ?? {});
  }
}

/** `match: "any"` vs `match: "all"` over the same two flags. */
@uimodel('ngx-decaf-crud-form')
@model()
export class FeatureFlagsCompositionDemoModel extends Model {
  @featureFlag({ match: 'any' }, 'demo.compose.a', 'demo.compose.b')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.anyField' })
  anyField: string = 'a OR b';

  @featureFlag({ match: 'all' }, 'demo.compose.a', 'demo.compose.b')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.allField' })
  allField: string = 'a AND b';

  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.alwaysField' })
  alwaysField: string = 'Always visible';

  constructor(arg?: ModelArg<FeatureFlagsCompositionDemoModel>) {
    super(arg);
    Object.assign(this, arg ?? {});
  }
}

/**
 * Form-participation model contrasting `@hideFor` (boolean `props.hidden` unless `includeHidden`),
 * `@renderIf` (definition omitted), and `@featureFlag` (always a render gate).
 */
@uimodel('ngx-decaf-crud-form')
@model()
export class FeatureFlagsFormDemoModel extends Model {
  @required()
  @hideFor('feature-demo:hide')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.hiddenRequired' })
  hiddenRequired: string = 'kept-hidden-value';

  @required()
  @renderIf('feature-demo:render')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.renderRequired' })
  renderRequired: string = 'render-removed-value';

  @required()
  @featureFlag('demo.form.flag')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.flagRequired' })
  flagRequired: string = 'flagged-value';

  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.formAlways' })
  alwaysField: string = 'always-value';

  constructor(arg?: ModelArg<FeatureFlagsFormDemoModel>) {
    super(arg);
    Object.assign(this, arg ?? {});
  }
}

/** Minimal baseline model used by the dedicated hide-vs-render card. */
@uimodel('ngx-decaf-crud-form')
@model()
export class FeatureFlagsBaselineDemoModel extends Model {
  @required()
  @hideFor('feature-demo:hide')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.hiddenRequired' })
  hiddenRequired: string = 'kept-hidden-value';

  @required()
  @renderIf('feature-demo:render')
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.renderRequired' })
  renderRequired: string = 'render-removed-value';

  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.alwaysField' })
  alwaysField: string = 'always-value';

  constructor(arg?: ModelArg<FeatureFlagsBaselineDemoModel>) {
    super(arg);
    Object.assign(this, arg ?? {});
  }
}

/** Decorator demonstration that triggers boolean `props.hidden` during DELETE only. */
@uimodel('ngx-decaf-crud-form')
@model()
export class FeatureFlagsOperationDemoModel extends Model {
  @hideOn(OperationKeys.DELETE)
  @uielement('ngx-decaf-crud-field', { label: 'featureFlags.fields.operationField' })
  operationField: string = 'Hidden only on DELETE (@hideOn)';

  constructor(arg?: ModelArg<FeatureFlagsOperationDemoModel>) {
    super(arg);
    Object.assign(this, arg ?? {});
  }
}
