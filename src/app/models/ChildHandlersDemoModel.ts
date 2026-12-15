/**
 * @module app/models/ChildHandlersDemoModel
 * @description Root and child models for the `@uichild` handlers demonstration.
 */
import { Model, model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, uichild, uielement, uihandlers, uimodel } from '@decaf-ts/ui-decorators';
import {
  DeclaredChildRenderHandler,
  GrandchildRenderHandler,
  InheritedChildRenderHandler,
  LinkedOverriddenChildRenderHandler,
  NestedChildRenderHandler,
} from '../handlers/ChildHandlersDemoHandlers';

/** @description Linked model supplying the grandchild's render handler. */
@uimodel('', {})
@uihandlers({ [ComponentEventNames.Render]: GrandchildRenderHandler })
@model()
export class GrandchildChildModel extends Model {
  /** @description Text field in the grandchild. */
  @uielement('ngx-decaf-crud-field', { label: 'Grandchild text', type: 'text' })
  grandchildText!: string;

  /** @param {ModelArg<GrandchildChildModel>} [args] - Initial grandchild model values. */
  constructor(args: ModelArg<GrandchildChildModel> = {}) {
    super(args);
  }
}

/** @description Linked model supplying its own handler and nested grandchild. */
@uimodel('', {})
@uihandlers({ [ComponentEventNames.Render]: NestedChildRenderHandler })
@model()
export class NestedChildModel extends Model {
  /** @description Text field in the nested child. */
  @uielement('ngx-decaf-crud-field', { label: 'Nested child text', type: 'text' })
  nestedText!: string;

  /** @description Grandchild fieldset with its own linked-model render handler. */
  @uichild(GrandchildChildModel.name, 'ngx-decaf-fieldset', { required: true })
  grandchild!: GrandchildChildModel;

  /** @param {ModelArg<NestedChildModel>} [args] - Initial nested model values. */
  constructor(args: ModelArg<NestedChildModel> = {}) {
    super(args);
  }
}

/** @description Linked model supplying the inherited child's render handler. */
@uimodel('', {})
@uihandlers({ [ComponentEventNames.Render]: InheritedChildRenderHandler })
@model()
export class InheritedChildModel extends Model {
  /** @description Text field in the inherited child. */
  @uielement('ngx-decaf-crud-field', { label: 'Inherited child text', type: 'text' })
  inheritedText!: string;

  /** @param {ModelArg<InheritedChildModel>} [args] - Initial child model values. */
  constructor(args: ModelArg<InheritedChildModel> = {}) {
    super(args);
  }
}

/** @description Linked model whose render handler is replaced by the parent's child props. */
@uimodel('', {})
@uihandlers({ [ComponentEventNames.Render]: LinkedOverriddenChildRenderHandler })
@model()
export class DeclaredChildModel extends Model {
  /** @description Text field in the declared child. */
  @uielement('ngx-decaf-crud-field', { label: 'Declared child text', type: 'text' })
  declaredText!: string;

  /** @param {ModelArg<DeclaredChildModel>} [args] - Initial child model values. */
  constructor(args: ModelArg<DeclaredChildModel> = {}) {
    super(args);
  }
}

/**
 * @description Root form demonstrating linked-model handler inheritance on children.
 * @class ChildHandlersDemoModel
 * @extends {Model}
 */
@uimodel('ngx-decaf-crud-form', {})
@model()
export class ChildHandlersDemoModel extends Model {
  /** @description Root form title. */
  @uielement('ngx-decaf-crud-field', { label: 'Title', type: 'text' })
  title!: string;

  /** @description Child with handlers inherited from its linked model. */
  @uichild(InheritedChildModel.name, 'ngx-decaf-fieldset', { required: true })
  inherited!: InheritedChildModel;

  /** @description Child whose declared handler replaces linked-model handlers. */
  @uichild(DeclaredChildModel.name, 'ngx-decaf-fieldset', {
    required: true,
    handlers: { [ComponentEventNames.Render]: DeclaredChildRenderHandler },
  })
  declared!: DeclaredChildModel;

  /** @description Nested child model containing a grandchild fieldset. */
  @uichild(NestedChildModel.name, 'ngx-decaf-fieldset', { required: true })
  nested!: NestedChildModel;

  /** @param {ModelArg<ChildHandlersDemoModel>} [args] - Initial root model values. */
  constructor(args: ModelArg<ChildHandlersDemoModel> = {}) {
    super(args);
  }
}
