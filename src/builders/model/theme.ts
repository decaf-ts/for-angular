/**
 * @module builders/model/theme
 * @description Theme and type definitions for the model builder component.
 * @summary Holds the {@link IModelBuilderTheme} class-slot contract, the builder configuration
 * interfaces ({@link PropertyConfig}, {@link ModelConfig} and their nested shapes), the
 * component/input-type catalogs, the decorator-metadata cleanup helpers and the config factory
 * helpers used by {@link DcfModelBuilderComponent}.
 */

import { InjectionToken } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { apply, DecorationKeys, Metadata, metadata, propMetadata } from '@decaf-ts/decoration';
import type { Constructor } from '@decaf-ts/decoration';
import type { Model } from '@decaf-ts/decorator-validation';
import {
  hideOn,
  UIKeys,
  uichild,
  uielement,
  uilayout,
  uilayoutprop,
  uilistmodel,
  uilistprop,
  uiorder,
} from '@decaf-ts/ui-decorators';
import type { CrudOperationKeys, UIListItemPosition } from '@decaf-ts/ui-decorators';

/**
 * @description Primitive data types a builder property can carry.
 * @summary Maps onto the Decaf `ModelBuilder` attribute factories (`string`, `number`, `date`,
 * `instance` for booleans).
 *
 * @typedef PropType
 * @memberOf module:builders/model/theme
 */
export type PropType = 'string' | 'number' | 'date' | 'boolean' | 'model';

/**
 * @description Tags the builder can assign to a property's `@uielement` decorator.
 * @summary Library selectors resolve through the rendering engine; `custom` defers to
 * {@link UIElementConfig.customTag}.
 *
 * @typedef ComponentTag
 * @memberOf module:builders/model/theme
 */
export type ComponentTag =
  | 'ngx-decaf-crud-field'
  | 'ngx-decaf-file-upload'
  | 'ngx-decaf-searchbar'
  | 'ngx-decaf-table'
  | 'ngx-decaf-list'
  | 'ngx-decaf-fieldset'
  | 'app-select-field'
  | 'input'
  | 'textarea'
  | 'custom';

/**
 * @description Column span values accepted by the `uilayoutprop` decorator.
 * @summary `half` and `full` are resolved by the layout engine.
 *
 * @typedef LayoutCol
 * @memberOf module:builders/model/theme
 */
export type LayoutCol = 1 | 2 | 'half' | 'full';

/**
 * @description Symbolic order values accepted by the `uiorder` decorator.
 * @summary The empty string means "no explicit order".
 *
 * @typedef OrderValue
 * @memberOf module:builders/model/theme
 */
export type OrderValue = 'first' | 'last' | '';

/**
 * @description Validator configuration collected for one property.
 * @summary Mirrors the decorator-validation validators the builder applies before building.
 *
 * @interface ValidatorConfig
 * @memberOf module:builders/model/theme
 */
export interface ValidatorConfig {
  /**
   * @description Whether the property is mandatory.
   */
  required: boolean;

  /**
   * @description Inclusive numeric lower bound, or null when unset.
   */
  min: number | null;

  /**
   * @description Inclusive numeric upper bound, or null when unset.
   */
  max: number | null;

  /**
   * @description Minimum string length, or null when unset.
   */
  minlength: number | null;

  /**
   * @description Maximum string length, or null when unset.
   */
  maxlength: number | null;

  /**
   * @description Regular expression the value must match.
   */
  pattern: string;

  /**
   * @description Whether the value must be a valid e-mail address.
   */
  email: boolean;

  /**
   * @description Whether the value must be a valid URL.
   */
  url: boolean;
}

/**
 * @description `@uielement` configuration collected for one property.
 * @summary Holds the rendered tag plus the display props forwarded to the element.
 *
 * @interface UIElementConfig
 * @memberOf module:builders/model/theme
 */
export interface UIElementConfig {
  /**
   * @description Whether the property carries the `@uielement` decorator.
   * @summary Toggled in the advanced panel; switching it off clears the decorator metadata and
   * resets the hide-on operations. `undefined` reads as on (legacy configurations).
   */
  uielement?: boolean;

  /**
   * @description Selected component tag (see {@link ComponentTag}).
   */
  tag: string;

  /**
   * @description Free-form tag used when {@link UIElementConfig.tag} is `custom`.
   */
  customTag: string;

  /**
   * @description Display label forwarded to the rendered element.
   */
  label: string;

  /**
   * @description Placeholder forwarded to the rendered element.
   */
  placeholder: string;

  /**
   * @description HTML input type hint (`text`, `email`, `select`, ...).
   */
  type: string;

  /**
   * @description Whether the rendered element is read-only.
   */
  readonly: boolean;

  /**
   * @description Whether the value is translatable.
   */
  translatable: boolean;

  /**
   * @description Raw `value:label` option list for select/radio elements.
   */
  options: string;

  /**
   * @description Whether the property carries the optional `@uilayoutprop` decorator.
   * @summary Toggled in the advanced panel; the column/row values keep living in
   * {@link UILayoutConfig}. Switching it off clears the decorator metadata.
   */
  uilayoutprop?: boolean;

  /**
   * @description Whether the property carries the optional `@uilistprop` decorator.
   * @summary The list item slot name comes from the {@link PropertyConfig.listProp} select;
   * extra props live in {@link UIElementConfig.uilistpropProps}. Switching it off clears the
   * decorator metadata.
   */
  uilistpropOn?: boolean;

  /**
   * @description Extra props forwarded to the `@uilistprop` decorator when enabled.
   */
  uilistpropProps?: Record<string, unknown>;
}

/**
 * @description `@uilayoutprop` / `@uiorder` / `@hideOn` configuration collected for one property.
 *
 * @interface UILayoutConfig
 * @memberOf module:builders/model/theme
 */
export interface UILayoutConfig {
  /**
   * @description Column span handed to `uilayoutprop`.
   */
  col: LayoutCol;

  /**
   * @description One-based row handed to `uilayoutprop`.
   */
  row: number;

  /**
   * @description Symbolic order handed to `uiorder`.
   */
  order: OrderValue;

  /**
   * @description Numeric order handed to `uiorder` when {@link UILayoutConfig.order} is empty.
   */
  orderNum: number | null;

  /**
   * @description Operations the property is hidden on.
   */
  hideOn: CrudOperationKeys[];
}

/**
 * @description Full editable configuration of one builder property.
 *
 * @interface PropertyConfig
 * @memberOf module:builders/model/theme
 */
export interface PropertyConfig {
  /**
   * @description Property name on the generated model.
   */
  name: string;

  /**
   * @description Primitive data type of the property.
   */
  type: PropType;

  /**
   * @description Whether the property is the model's single primary key.
   * @summary A model carries at most one primary key: selecting one property clears the flag
   * from every other (`deselectPrimaryKeys` semantics), and `canBuild` requires at least one.
   */
  primaryKey: boolean;

  /**
   * @description Optional default value assigned to every built instance.
   * @summary Kept raw (as the typed input provides it); the build step coerces and validates
   * it per {@link PropertyConfig.type} — invalid values fail the build.
   */
  defaultValue?: string | number | boolean;

  /**
   * @description Optional property description carried by the `description()` decorator.
   * @summary An empty description clears the decorator metadata at build time.
   */
  description?: string;

  /**
   * @description Constructor of a nested model property (`type === 'model'`).
   * @summary Read back from the design-type metadata by {@link DcfModelBuilderComponent.loadInputModel};
   * a built child constructor wins over it at build time.
   */
  modelType?: Constructor<Model>;

  /**
   * @description `@uichild` configuration of a nested model property.
   * @summary Set when {@link PropertyConfig.type} is `model`; the child constructor arrives
   * from the nested builder's build event.
   */
  uiChild?: UiChildConfig;

  /**
   * @description Validator configuration.
   */
  validators: ValidatorConfig;

  /**
   * @description UI element configuration.
   */
  ui: UIElementConfig;

  /**
   * @description Layout configuration.
   */
  layout: UILayoutConfig;

  /**
   * @description List item slot the property feeds through `uilistprop`.
   * @summary Optional (flagged parity decision): it feeds the `uilistprop` decorator name only
   * while the `uilistpropOn` toggle is set — nothing enforces a slot at build time anymore.
   */
  listProp?: UIListItemPosition;

  /**
   * @description Whether the advanced configuration panel is open.
   */
  expanded: boolean;
}

/**
 * @description `@uichild` configuration collected for a nested model property.
 *
 * @interface UiChildConfig
 * @memberOf module:builders/model/theme
 */
export interface UiChildConfig {
  /**
   * @description Registered name of the child model class.
   */
  modelName?: string;

  /**
   * @description Component tag the child renders through when nested.
   */
  tag?: string;

  /**
   * @description Extra props forwarded to the `uichild` decorator.
   */
  props?: Record<string, unknown>;

  /**
   * @description Whether the property holds an array of child models.
   */
  isArray?: boolean;

  /**
   * @description Whether the child serializes with the parent model.
   */
  serialize?: boolean;

  /**
   * @description Constructor produced by the nested builder for this child.
   */
  constructorFN?: Constructor<Model>;

  /**
   * @description Whether the child-properties editor panel is open.
   */
  uilistpropExpanded?: boolean;
}

/**
 * @description Internal DI token exposing a `DcfModelBuilderComponent` instance to its nested builders.
 * @summary A child builder injects it with `skipSelf` to detect nesting; the diagrams host wrapper
 * shares the `ngx-decaf-model-builder` tag, so an ancestor-tag walk misclassifies the
 * workflow-editor builder as a child.
 * @const MODEL_BUILDER_PARENT
 * @memberOf module:builders/model/theme
 */
export const MODEL_BUILDER_PARENT = new InjectionToken<unknown>('MODEL_BUILDER_PARENT');

/**
 * @description JSON-safe editor state carried beside `model` in a saved structured-output definition.
 * @summary Emitted while the builder runs in structured-output mode and read back by the
 * `definition` input, so a graph node reopened with a saved definition shows the authored model
 * settings and property list again. Constructor/function fields are dropped by serialization.
 * @interface ModelBuilderDefinitionState
 * @memberOf module:builders/model/theme
 */
export interface ModelBuilderDefinitionState {
  /**
   * @description Model-level settings of the authored model.
   */
  modelConfig: ModelConfig;

  /**
   * @description Property configurations of the authored model.
   */
  properties: PropertyConfig[];
}

/**
 * @description Errors reported by a nested child builder.
 *
 * @interface InnerModelErrors
 * @memberOf module:builders/model/theme
 */
export interface InnerModelErrors {
  /**
   * @description Localized error strings of the child build.
   */
  errors: string[];

  /**
   * @description Name of the child model that failed.
   */
  modelName: string;
}

/**
 * @description Default `@uichild` configuration of a new model property.
 *
 * @const DEFAULT_UICHILD
 * @type {Partial}
 * @memberOf module:builders/model/theme
 */
export const DEFAULT_UICHILD: Partial<UiChildConfig> = {
  tag: 'ngx-decaf-fieldset',
  isArray: false,
  serialize: false,
  uilistpropExpanded: false,
};

/**
 * @description Entry of the list item property catalog offered by the builder.
 *
 * @interface ListItemPropOption
 * @memberOf module:builders/model/theme
 */
export interface ListItemPropOption {
  /**
   * @description Slot value handed to `uilistprop`.
   */
  value: UIListItemPosition;

  /**
   * @description Translation key describing the slot in the selector.
   */
  label: string;
}

/**
 * @description List item property catalog offered to each property.
 * @summary Labels are translation keys under `component.model_builder.list_props`. Selecting a
 * slot is optional (flagged parity decision): it feeds the `uilistprop` decorator name while
 * the `uilistpropOn` toggle is set — the build never rejects a property without one.
 *
 * @const LIST_ITEM_PROPS
 * @type {ListItemPropOption[]}
 * @memberOf module:builders/model/theme
 */
export const LIST_ITEM_PROPS: ListItemPropOption[] = [
  { value: 'title', label: 'component.model_builder.list_props.title' },
  { value: 'description', label: 'component.model_builder.list_props.description' },
  { value: 'info', label: 'component.model_builder.list_props.info' },
  { value: 'subinfo', label: 'component.model_builder.list_props.subinfo' },
];

/**
 * @description Model-level configuration edited by the builder.
 *
 * @interface ModelConfig
 * @memberOf module:builders/model/theme
 */
/**
 * @description Sections of the builder that a host can hide through the `blacklist` input.
 * @summary Keys mirror the decorator names (`uielement.name`, ...) so a host passes the same
 * strings the metadata carries. Ported from the upstream `ModelBuilderBlacklist` numeric enum
 * as an `as const` object.
 *
 * @const ModelBuilderBlacklist
 * @type {Record}
 * @memberOf module:builders/model/theme
 */
export const ModelBuilderBlacklist = {
  UILAYOUT: uilayout.name,
  UILAYOUTPROP: uilayoutprop.name,
  HIDEON: hideOn.name,
  UIELEMENT: uielement.name,
  UILISTMODEL: uilistmodel.name,
  UILISTPROP: uilistprop.name,
  UIORDER: uiorder.name,
  UICHILD: uichild.name,
} as const;

/**
 * @description Blacklist key accepted by the `blacklist` input.
 *
 * @typedef ModelBuilderBlacklistKey
 * @memberOf module:builders/model/theme
 */
export type ModelBuilderBlacklistKey = (typeof ModelBuilderBlacklist)[keyof typeof ModelBuilderBlacklist];

/**
 * @description Model-level configuration edited by the builder.
 *
 * @interface ModelConfig
 * @memberOf module:builders/model/theme
 */
export interface ModelConfig {
  /**
   * @description Name of the generated model class.
   */
  name: string;

  /**
   * @description Optional model description.
   */
  description: string;

  /**
   * @description Tag handed to the class-level `uimodel` decorator.
   */
  renderTag: string;

  /**
   * @description Tag handed to the class-level `uilayout` decorator.
   * @summary Only applied while {@link ModelConfig.hasUilayout} is set; falls back to the
   * render tag when left empty.
   */
  layoutTag: string;

  /**
   * @description Whether the class-level `uilayout` decorator is applied.
   * @summary When off the build clears the `uilayout` metadata instead of decorating.
   */
  hasUilayout?: boolean;

  /**
   * @description Additional props for the selected render component.
   * @summary Keys come from {@link RenderComponentExtra.field}; values stay primitive here —
   * structured values (e.g. wizard page titles) are parsed at build time.
   */
  renderProps: Record<string, string | number | boolean>;

  /**
   * @description Column count handed to the class-level `uilayout` decorator.
   */
  layoutCols: number;

  /**
   * @description Row count handed to the class-level `uilayout` decorator.
   */
  layoutRows: number;

  /**
   * @description Optional tag handed to the class-level `uilistmodel` decorator.
   */
  listModelTag: string;
}

/**
 * @description Default validator configuration applied to new properties.
 *
 * @const DEFAULT_VALIDATORS
 * @type {ValidatorConfig}
 * @memberOf module:builders/model/theme
 */
export const DEFAULT_VALIDATORS: ValidatorConfig = {
  required: false,
  min: null,
  max: null,
  minlength: null,
  maxlength: null,
  pattern: '',
  email: false,
  url: false,
};

/**
 * @description Default UI element configuration applied to new properties.
 *
 * @const DEFAULT_UI
 * @type {UIElementConfig}
 * @memberOf module:builders/model/theme
 */
export const DEFAULT_UI: UIElementConfig = {
  uielement: true,
  tag: 'ngx-decaf-crud-field',
  customTag: '',
  label: '',
  placeholder: '',
  type: 'text',
  readonly: false,
  translatable: true,
  options: '',
};

/**
 * @description Default layout configuration applied to new properties.
 *
 * @const DEFAULT_LAYOUT
 * @type {UILayoutConfig}
 * @memberOf module:builders/model/theme
 */
export const DEFAULT_LAYOUT: UILayoutConfig = {
  col: 1,
  row: 1,
  order: '',
  orderNum: null,
  hideOn: [],
};

/**
 * @description Default model configuration used on reset.
 *
 * @const DEFAULT_MODEL_CONFIG
 * @type {ModelConfig}
 * @memberOf module:builders/model/theme
 */
export const DEFAULT_MODEL_CONFIG: ModelConfig = {
  name: '',
  description: '',
  renderTag: 'ngx-decaf-crud-form',
  renderProps: {},
  layoutTag: 'ngx-decaf-crud-form',
  layoutCols: 1,
  layoutRows: 1,
  listModelTag: '',
  hasUilayout: false,
};

/**
 * @description Control kind of a render component extra property.
 * @summary Drives which control the builder renders for the extra: a checkbox, a numeric
 * input, a plain text input or a comma-separated page-title list.
 *
 * @typedef RenderComponentExtraKind
 * @memberOf module:builders/model/theme
 */
export type RenderComponentExtraKind = 'boolean' | 'number' | 'text' | 'titles';

/**
 * @description Descriptor of one additional property of a render component.
 * @summary Declared data-driven in {@link RENDER_COMPONENTS} so new extras are a constant
 * edit away — no template or handler changes.
 *
 * @interface RenderComponentExtra
 * @memberOf module:builders/model/theme
 */
export interface RenderComponentExtra {
  /**
   * @description Key of the prop forwarded to the component (mirrors the component input name).
   */
  field: string;

  /**
   * @description Translation key of the control label.
   */
  label: string;

  /**
   * @description Control kind rendered by the builder.
   */
  kind: RenderComponentExtraKind;

  /**
   * @description Default value applied when the component gets selected.
   */
  default?: string | number | boolean;
}

/**
 * @description Descriptor of one render component offered by the builder.
 *
 * @interface RenderComponentOption
 * @memberOf module:builders/model/theme
 */
export interface RenderComponentOption {
  /**
   * @description Component tag (the `uimodel` value).
   */
  value: string;

  /**
   * @description Translation key of the component display name.
   */
  label: string;

  /**
   * @description Additional props applicable to this component.
   */
  extras: RenderComponentExtra[];
}

/**
 * @description Render components the builder can assign as the model's `uimodel` tag.
 * @summary One entry per supported form type: the classic CRUD form, the fieldset container
 * and the stepped CRUD wizard. Each entry declares the extra props the builder exposes for it —
 * add a new form type or prop by extending this constant.
 *
 * @const RENDER_COMPONENTS
 * @type {RenderComponentOption[]}
 * @memberOf module:builders/model/theme
 */
export const RENDER_COMPONENTS: RenderComponentOption[] = [
  {
    value: 'ngx-decaf-crud-form',
    label: 'component.model_builder.render_components.crud_form',
    extras: [
      {
        field: 'showCancelButton',
        label: 'component.model_builder.extras.show_cancel_button',
        kind: 'boolean',
        default: true,
      },
    ],
  },
  {
    value: 'ngx-decaf-fieldset',
    label: 'component.model_builder.render_components.fieldset',
    // `multiple` is deliberately NOT forwarded: the engine's isArray heuristic reads the root
    // props and would create a FormArray tree the builder children cannot register into. The
    // fieldset component keeps its own multiple=true default internally.
    extras: [
      { field: 'title', label: 'component.model_builder.extras.title', kind: 'text' },
      { field: 'description', label: 'component.model_builder.extras.description', kind: 'text' },
      { field: 'borders', label: 'component.model_builder.extras.borders', kind: 'boolean', default: true },
      { field: 'max', label: 'component.model_builder.extras.max', kind: 'number' },
      { field: 'required', label: 'component.model_builder.extras.required', kind: 'boolean', default: false },
      { field: 'ordenable', label: 'component.model_builder.extras.ordenable', kind: 'boolean', default: true },
      { field: 'editable', label: 'component.model_builder.extras.editable', kind: 'boolean', default: true },
    ],
  },
  {
    value: 'ngx-decaf-crud-wizard',
    label: 'component.model_builder.render_components.crud_wizard',
    extras: [
      { field: 'pages', label: 'component.model_builder.extras.pages', kind: 'number', default: 1 },
      { field: 'paginated', label: 'component.model_builder.extras.paginated', kind: 'boolean', default: true },
      { field: 'pageTitles', label: 'component.model_builder.extras.page_titles', kind: 'titles' },
      { field: 'startPage', label: 'component.model_builder.extras.start_page', kind: 'number', default: 1 },
      {
        field: 'notifyOnInvalidSubmit',
        label: 'component.model_builder.extras.notify_on_invalid_submit',
        kind: 'boolean',
        default: false,
      },
    ],
  },
];

/**
 * @description Maximum number of properties a single model may declare.
 *
 * @const MAX_PROPERTIES
 * @type {number}
 * @memberOf module:builders/model/theme
 */
export const MAX_PROPERTIES = 30;

/**
 * @description Entry of the component tag catalog offered by the builder.
 *
 * @interface ComponentTagOption
 * @memberOf module:builders/model/theme
 */
export interface ComponentTagOption {
  /**
   * @description Tag value handed to `uielement`.
   */
  value: ComponentTag;

  /**
   * @description Translation key describing the tag in the selector.
   */
  label: string;
}

/**
 * @description Component tag catalog offered to each property.
 * @summary Labels are translation keys under `component.model_builder.tags`.
 *
 * @const COMPONENT_TAGS
 * @type {ComponentTagOption[]}
 * @memberOf module:builders/model/theme
 */
export const COMPONENT_TAGS: ComponentTagOption[] = [
  { value: 'ngx-decaf-crud-field', label: 'component.model_builder.tags.crud_field' },
  { value: 'ngx-decaf-file-upload', label: 'component.model_builder.tags.file_upload' },
  { value: 'ngx-decaf-searchbar', label: 'component.model_builder.tags.searchbar' },
  { value: 'ngx-decaf-table', label: 'component.model_builder.tags.table' },
  { value: 'ngx-decaf-list', label: 'component.model_builder.tags.list' },
  { value: 'ngx-decaf-fieldset', label: 'component.model_builder.tags.fieldset' },
  { value: 'app-select-field', label: 'component.model_builder.tags.select_field' },
  { value: 'input', label: 'component.model_builder.tags.raw_input' },
  { value: 'textarea', label: 'component.model_builder.tags.raw_textarea' },
  { value: 'custom', label: 'component.model_builder.tags.custom' },
];

/**
 * @description HTML input types offered as the property's UI element type hint.
 *
 * @const INPUT_TYPES
 * @type {string[]}
 * @memberOf module:builders/model/theme
 */
export const INPUT_TYPES = [
  'text',
  'number',
  'date',
  'checkbox',
  'select',
  'textarea',
  'radio',
  'email',
  'password',
  'url',
  'tel',
  'search',
  'color',
  'range',
  'time',
  'week',
  'month',
  'datetime-local',
  'file',
];

/**
 * @description CRUD operations offered by the "Hide On" checkbox row.
 *
 * @const HIDE_ON_OPS
 * @type {CrudOperationKeys[]}
 * @memberOf module:builders/model/theme
 */
export const HIDE_ON_OPS: CrudOperationKeys[] = [
  OperationKeys.CREATE,
  OperationKeys.READ,
  OperationKeys.UPDATE,
  OperationKeys.DELETE,
];

/**
 * @description Creates an empty property configuration.
 * @summary Auto-capitalizes the label from the property name, mirroring the upstream behaviour.
 *
 * @function makeProperty
 * @memberOf module:builders/model/theme
 * @param {string} [name] - Property name (empty by default).
 * @param {PropType} [type] - Property data type (string by default).
 * @param {boolean} [primaryKey] - Whether the property is the model primary key (false by default).
 * @return {PropertyConfig} The fresh property configuration.
 */
export function makeProperty(name = '', type: PropType = 'string', primaryKey = false): PropertyConfig {
  return {
    name,
    type,
    primaryKey,
    validators: { ...DEFAULT_VALIDATORS },
    ui: { ...DEFAULT_UI, label: name.charAt(0).toUpperCase() + name.slice(1) },
    layout: { ...DEFAULT_LAYOUT },
    expanded: false,
  };
}

/**
 * @description Creates a metadata clearer that removes one decorator key from a model or property.
 * @summary Ported from the upstream model builder: reads the metadata object at the given
 * location (the UI reflect bucket for the property when no location is given), deletes the
 * decorator key and rewrites the bucket. Applied through {@link clearMetadata} so it can ride
 * the `ModelBuilder` decorator pipeline.
 *
 * @function clearUiMetadata
 * @memberOf module:builders/model/theme
 * @param {string} decoratorKey - Metadata key to delete (e.g. `uielement.name`).
 * @param {string} [metadataLocation] - Explicit metadata location; defaults to the UI reflect
 * bucket of the property.
 * @return {Function} The clearer function `(model, prop?) => void`.
 */
export function clearUiMetadata(decoratorKey: string, metadataLocation?: string) {
  return function clearMetadata(model: unknown, prop?: unknown): void {
    const targetModel =
      typeof model === 'function' ? model : ((model as { constructor?: Constructor }).constructor ?? model);

    let location = metadataLocation;
    if (!location) {
      location = Metadata.key(UIKeys.REFLECT);
      if (prop) location = Metadata.key(location, DecorationKeys.PROPERTIES, String(prop));
    }
    const uiMetadata = Metadata.get(targetModel as Constructor, location);
    if (!uiMetadata || !(decoratorKey in uiMetadata)) return;
    delete uiMetadata[decoratorKey];
    if (prop) propMetadata(location, uiMetadata)(targetModel, prop);
    else metadata(location, uiMetadata)(targetModel);
  };
}

/**
 * @description Wraps {@link clearUiMetadata} as an applicable decorator.
 * @summary The `ModelBuilder.decorateClass` / `attr.decorate` pipelines expect decorators, so
 * the clearer goes through `apply`.
 *
 * @function clearMetadata
 * @memberOf module:builders/model/theme
 * @param {string} decoratorKey - Metadata key to delete.
 * @param {string} [metadataKey] - Explicit metadata location (see {@link clearUiMetadata}).
 * @return {Function} The applicable decorator.
 */
export function clearMetadata(decoratorKey: string, metadataKey?: string) {
  return apply(clearUiMetadata(decoratorKey, metadataKey));
}

/**
 * @description Deep-merges the source metadata into the target constructor.
 * @summary Ported from the upstream model builder: after a rebuild whose generated class name
 * matches the input model class, the builder's fresh `properties`, `validation` and `ui`
 * buckets merge into the registered source class, which keeps the registered model (and its
 * repository/database decorators) while absorbing the rebuilt attributes, validation and UI
 * configuration.
 *
 * @function mergeModelMetadata
 * @memberOf module:builders/model/theme
 * @param {Constructor} source - The updated (generated) constructor.
 * @param {Constructor} target - The initial (input) constructor receiving the merge.
 * @return {void}
 */
export function mergeModelMetadata(source: Constructor, target: Constructor): void {
  const merge = (current: unknown, next: unknown): unknown => {
    if (
      !current ||
      !next ||
      typeof current !== 'object' ||
      typeof next !== 'object' ||
      Array.isArray(current) ||
      Array.isArray(next)
    ) {
      return Array.isArray(next) ? [...next] : next;
    }

    const result = { ...(current as Record<string, unknown>) };
    for (const [key, value] of Object.entries(next as Record<string, unknown>)) {
      result[key] =
        value && typeof value === 'object' && !Array.isArray(value)
          ? merge(result[key], value)
          : Array.isArray(value)
            ? [...value]
            : value;
    }
    return result;
  };

  // Keep the registered model class (and its repository/database decorators),
  // while bringing across the builder's attributes, validation, and UI config.
  for (const key of ['properties', 'validation', 'ui']) {
    const sourceValue = Metadata.get(source, key);
    if (sourceValue === undefined) continue;
    Metadata.set(target, key, merge(Metadata.get(target, key), sourceValue));
  }
}

/**
 * @description Resolves the effective `uielement` tag of a property.
 * @summary The `custom` entry defers to the free-form tag, falling back to a raw input.
 *
 * @function resolveTag
 * @memberOf module:builders/model/theme
 * @param {UIElementConfig} ui - The property UI configuration.
 * @return {string} The resolved tag.
 */
export function resolveTag(ui: UIElementConfig): string {
  return ui.tag === 'custom' ? ui.customTag || 'input' : ui.tag;
}

/**
 * @description Resolves the effective HTML input type of a property.
 * @summary The explicit UI type wins unless it is the `text` default; otherwise the primitive
 * data type maps onto its natural input type.
 *
 * @function resolveInputType
 * @memberOf module:builders/model/theme
 * @param {PropType} propType - The property data type.
 * @param {string} uiType - The explicit UI type hint.
 * @return {string} The resolved HTML input type.
 */
export function resolveInputType(propType: PropType, uiType: string): string {
  if (uiType && uiType !== 'text') return uiType;
  switch (propType) {
    case 'number':
      return 'number';
    case 'date':
      return 'date';
    case 'boolean':
      return 'checkbox';
    default:
      return 'text';
  }
}

/**
 * @description Parses the raw `value:label` options string into select options.
 * @summary A part without a `:` separator uses its value as the label.
 *
 * @function parseOptions
 * @memberOf module:builders/model/theme
 * @param {string} optionsStr - Raw comma-separated options string.
 * @return {Array} Parsed option list.
 */
export function parseOptions(optionsStr: string): { value: string; label: string }[] {
  if (!optionsStr.trim()) return [];
  return optionsStr.split(',').map((s) => {
    const trimmed = s.trim();
    const parts = trimmed.split(':');
    return { value: parts[0].trim(), label: (parts[1] || parts[0]).trim() };
  });
}

/**
 * @description Theme contract for the {@link DcfModelBuilderComponent} template class slots.
 * @summary Declares every Tailwind class string the builder template consumes: the builder
 * panel, the property cards, the configuration groups, the footer feedback blocks and the live
 * preview panel. All strings are plain Tailwind utilities so both palettes are covered by their
 * `dark:` counterparts.
 *
 * @interface IModelBuilderTheme
 * @memberOf module:builders/model/theme
 */
export interface IModelBuilderTheme {
  /**
   * @description Root wrapper classes.
   * @summary Single column by default; gains a second preview column when `preview` is set.
   */
  root: string;

  /**
   * @description Root classes with the preview panel enabled.
   * @summary Applied instead of {@link IModelBuilderTheme.root} when the preview input is true.
   */
  rootWithPreview: string;

  /**
   * @description Builder panel classes.
   * @summary Card surface hosting every builder section.
   */
  panel: string;

  /**
   * @description Header row classes.
   */
  header: string;

  /**
   * @description Header title classes.
   */
  title: string;

  /**
   * @description Header action buttons container classes.
   */
  actions: string;

  /**
   * @description Collapsible settings section classes.
   * @summary Applied to the native `details` element.
   */
  settings: string;

  /**
   * @description Collapsible settings summary classes.
   */
  settingsSummary: string;

  /**
   * @description Settings section content classes.
   */
  settingsContent: string;

  /**
   * @description Render component extras section classes.
   * @summary Separated from the model settings grid by a top border.
   */
  extrasSection: string;

  /**
   * @description Two-column settings grid classes.
   */
  grid2: string;

  /**
   * @description Section wrapper classes.
   */
  section: string;

  /**
   * @description Section header row classes.
   */
  sectionHeader: string;

  /**
   * @description Section subtitle classes.
   */
  subtitle: string;

  /**
   * @description Property list container classes.
   */
  properties: string;

  /**
   * @description Property card classes.
   */
  property: string;

  /**
   * @description Expanded property card classes.
   * @summary Applied on top of {@link IModelBuilderTheme.property} when the card is expanded.
   */
  propertyExpanded: string;

  /**
   * @description Property header row classes.
   */
  propertyHeader: string;

  /**
   * @description Property index badge classes.
   */
  propertyIndex: string;

  /**
   * @description Property name classes.
   */
  propertyName: string;

  /**
   * @description Property type badge classes.
   */
  propertyType: string;

  /**
   * @description Primary key badge classes.
   * @summary Rendered in the property header while {@link PropertyConfig.primaryKey} is set.
   */
  propertyPrimaryKey: string;

  /**
   * @description Property component tag classes.
   */
  propertyComponent: string;

  /**
   * @description Property action buttons container classes.
   */
  propertyActions: string;

  /**
   * @description Ion-reorder wrapper classes of one property card.
   */
  propertyReorder: string;

  /**
   * @description Drag handle icon classes of one property card.
   */
  propertyDrag: string;

  /**
   * @description Property basic fields grid classes.
   */
  propertyBasic: string;

  /**
   * @description Property advanced panel classes.
   */
  propertyAdvanced: string;

  /**
   * @description Configuration group wrapper classes.
   */
  group: string;

  /**
   * @description Configuration group title classes.
   */
  groupTitle: string;

  /**
   * @description Configuration sub-group wrapper classes.
   */
  groupSub: string;

  /**
   * @description Configuration sub-group label classes.
   */
  groupLabel: string;

  /**
   * @description Three-column configuration grid classes.
   */
  grid3: string;

  /**
   * @description Four-column configuration grid classes.
   */
  grid4: string;

  /**
   * @description Checkbox row classes.
   */
  checkboxRow: string;

  /**
   * @description Wide grid item classes.
   * @summary Lets the pattern input span its row.
   */
  itemWide: string;

  /**
   * @description Empty state container classes.
   */
  empty: string;

  /**
   * @description Empty state text classes.
   */
  emptyText: string;

  /**
   * @description Footer container classes.
   */
  footer: string;

  /**
   * @description Error feedback block classes.
   */
  error: string;

  /**
   * @description Success feedback block classes.
   */
  success: string;

  /**
   * @description Live preview panel classes.
   */
  preview: string;

  /**
   * @description Live preview header row classes.
   */
  previewHeader: string;

  /**
   * @description Live preview model name badge classes.
   */
  previewModelName: string;

  /**
   * @description Live preview body classes.
   */
  previewBody: string;
}

/**
 * @description Tailwind class slots of the model builder template.
 * @summary Consumed by {@link DcfModelBuilderComponent}; both palettes are covered by `dark:`
 * variants inside the strings.
 *
 * @const modelBuilderTheme
 * @type {IModelBuilderTheme}
 * @memberOf module:builders/model/theme
 */
export const modelBuilderTheme = {
  root: 'flex flex-col gap-6',
  rootWithPreview: 'flex flex-col gap-6 xl:flex-row xl:items-start',
  panel:
    'flex flex-1 flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4 shadow-theme-sm dark:border-gray-700 dark:bg-gray-800',
  header: 'flex items-center justify-between gap-2',
  title: 'text-lg font-semibold text-gray-900 dark:text-white',
  actions: 'flex items-center gap-2',
  settings: 'rounded-lg border border-gray-200 dark:border-gray-700',
  settingsSummary:
    'flex cursor-pointer m-2 list-none items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-gray-900 select-none hover:bg-gray-50 dark:text-white dark:hover:bg-gray-700/50 [&::-webkit-details-marker]:hidden',
  settingsContent: 'flex flex-col gap-4 px-3 pb-3',
  extrasSection: 'flex flex-col gap-3 border-t border-gray-200 pt-3 dark:border-gray-700',
  grid2: 'grid grid-cols-1 gap-4 p-2 md:grid-cols-2',
  section: 'flex flex-col gap-3',
  sectionHeader: 'flex items-center justify-between gap-2',
  subtitle: 'text-sm font-semibold text-gray-900 dark:text-white',
  properties: 'flex flex-col gap-3',
  property:
    'flex flex-col gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-700/30',
  propertyExpanded: 'border-primary-300 dark:border-primary-500/40',
  propertyHeader: 'flex flex-wrap items-center gap-2',
  propertyIndex:
    'flex size-6 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xs font-semibold bg-primary-50 text-primary-500 dark:bg-primary-500/15 dark:text-primary-400',
  propertyName: 'min-w-0 truncate text-sm font-medium text-gray-900 dark:text-white',
  propertyType: 'rounded bg-gray-200 px-1.5 py-0.5 text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  propertyPrimaryKey:
    'rounded bg-primary-500/15 px-1.5 py-0.5 text-xs font-semibold text-primary-500 dark:bg-primary-500/25 dark:text-primary-400',
  propertyComponent:
    'truncate rounded bg-primary-100 px-1.5 py-0.5 text-xs text-primary-700 dark:bg-primary-500/20 dark:text-primary-300',
  propertyActions: 'ml-auto flex items-center gap-1',
  propertyReorder: 'dcf-model-builder-property-reorder block mb-4',
  propertyDrag:
    'dcf-model-builder-property-drag text-gray-400 transition-colors hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300',
  propertyBasic: 'grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4',
  propertyAdvanced: 'flex flex-col gap-4 border-t border-gray-200 pt-3 dark:border-gray-700',
  group: 'flex flex-col gap-3',
  groupTitle: 'text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400',
  groupSub: 'flex flex-col gap-2',
  groupLabel: 'text-xs font-medium text-gray-700 dark:text-gray-300',
  grid3: 'grid grid-cols-1 gap-3 md:grid-cols-3 block',
  grid4: 'grid grid-cols-1 gap-3 md:grid-cols-4',
  checkboxRow: 'flex flex-wrap items-center gap-x-4 gap-y-2',
  itemWide: 'md:col-span-2',
  empty:
    'flex flex-col items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center dark:border-gray-600',
  emptyText: 'max-w-sm text-sm text-gray-500 dark:text-gray-400',
  footer: 'flex flex-col gap-2',
  error:
    'flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/40 dark:bg-red-500/10 dark:text-red-300',
  success:
    'flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-700 dark:border-green-500/40 dark:bg-green-500/10 dark:text-green-300',
  preview:
    'flex w-full flex-col gap-3 rounded-lg border border-gray-200 bg-white p-4 shadow-theme-sm dark:border-gray-700 dark:bg-gray-800 xl:sticky xl:top-4 xl:w-96',
  previewHeader: 'flex items-center justify-between gap-2',
  previewModelName:
    'rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  previewBody: 'min-h-24',
} as const satisfies IModelBuilderTheme;
