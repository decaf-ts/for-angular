/**
 * @module lib/shared/types
 * @description Shared type aliases and generic contracts used by the Angular integration.
 * @summary Defines UI value unions, repository adapters, form structures, event payloads and
 * provider-related types consumed across the library's components, services and rendering engine.
 */
import { EnvironmentProviders, Provider } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Adapter, Repository as CoreRepository } from '@decaf-ts/core';
import { Context, CrudOperations, PrimaryKeyType, RepositoryFlags } from '@decaf-ts/db-decorators';
import { Constructor } from '@decaf-ts/decoration';
import { ComparisonValidationKeys, Model } from '@decaf-ts/decorator-validation';
import {
  ActionRoles,
  DecafComponent,
  ElementPositions,
  ElementSizes,
  HTML5InputTypes,
  LayoutGridGaps,
  UIFunctionLike,
  WindowColorSchemes,
} from '@decaf-ts/ui-decorators';
import type { IonCheckbox, IonInput, IonSelect, IonTextarea } from '@ionic/angular';
import type { TextFieldTypes } from '@ionic/core';
import { AxiosInstance } from 'axios';
import type { DcfBaseDirective } from '../directives/base/base.directive';
import { FormLayoutGaps, ListItemPositions } from './constants';
import type {
  FormServiceControl,
  I18nResourceConfig,
  IBaseCustomEvent,
  ICrudFormEvent,
  IDcfMenuItem,
  IDcfRouteOptions,
  InputOption,
} from './interfaces';

export type {
  DecafSpinnerOptions,
  DecafToastOptions,
  DecafToastRole,
  IDecafSpinner,
  IDecafToast,
} from '@decaf-ts/ui-decorators';

export type { IDcfRouteOptions } from './interfaces';

/**
 * @description Size scale accepted by the input field.
 * @summary Selects the height and font size emitted by {@link inputFieldTheme} `size`.
 * @typeDef InputFieldSize
 * @memberOf module:lib/components/form-elements/input-field/theme
 */
export type InputFieldSize = 'small' | 'default' | 'large';

/**
 * @description Optional property bag for a component type.
 * @summary Maps each key of `C` to an optional unknown value for dynamic component input config.
 * @template C - Component shape whose property names are allowed.
 * @typeDef ComponentProp
 * @memberOf module:lib/shared/types
 */
export type ComponentProp<C> = {
  [K in keyof C]?: unknown;
};

/**
 * @description Semantic palette names accepted by library UI components.
 * @summary Restricts component colors to the shared Ionic/design-token palette, including the
 * library-specific `info` and `error` aliases.
 * @typeDef ElementColor
 * @memberOf module:lib/shared/types
 */
export type ElementColor =
  | 'transparent'
  | 'default'
  | 'primary'
  | 'secondary'
  | 'tertiary'
  | 'success'
  | 'warning'
  | 'info'
  | 'danger'
  | 'light'
  | 'medium'
  | 'dark'
  | 'error';
/**
 * @description Visual fill treatments supported by library controls.
 * @summary Selects a transparent, tinted (light), outlined or solid presentation for components
 * such as buttons, badges and icons.
 * @typeDef ElementFill
 * @memberOf module:lib/shared/types
 */
export type ElementFill = 'clear' | 'light' | 'outline' | 'solid';

/**
 * @description Elevation scale of a surface drop shadow.
 * @summary Selects how strong the box-shadow of a component is, from flat (`none`) to the most
 * pronounced (`large`). Each component maps the steps to its own theme classes; the card uses the
 * Tailwind scale (`shadow-theme-xs`, `shadow-theme-sm`, `shadow-md`, `shadow-lg`).
 * @typeDef ElementBoxShadow
 * @memberOf module:lib/shared/types
 */
export type ElementBoxShadow = 'none' | 'small' | 'default' | 'medium' | 'large';

/**
 * @description Semantic palette names accepted by the tooltip surface.
 * @summary Restricts the tooltip color input to the subset of {@link ElementColor} the tooltip
 * theme defines a light-tinted palette for, mirroring the badge `light` fill treatment; an
 * unsupported color is a compile error instead of an `undefined` class string.
 * @typeDef TooltipColor
 * @memberOf module:lib/shared/types
 */
export type TooltipColor = Extract<
  ElementColor,
  'primary' | 'success' | 'error' | 'warning' | 'info' | 'light' | 'dark'
>;
/**
 * @description Corner-shape presets supported by library controls.
 * @summary Selects the Tailwind shape class used to render rounded, circular or unmodified corners.
 * @typeDef ElementShape
 * @memberOf module:lib/shared/types
 */
export type ElementShape = 'round' | 'circled' | 'rounded-full' | 'rounded-lg' | '';
/**
 * @description Width expansion presets for layout controls.
 * @summary Indicates whether a control keeps its intrinsic width or expands as a block or full-width element.
 * @typeDef ElementExpand
 * @memberOf module:lib/shared/types
 */
export type ElementExpand = 'block' | 'full' | undefined;
/**
 * @description Screen anchor positions accepted by toast overlays.
 * @summary Selects the viewport edge or center from which the toast enters.
 * @typeDef ToastPosition
 * @memberOf module:lib/shared/types
 */
export type ToastPosition = 'top' | 'bottom' | 'middle';
/**
 * @description Content arrangements supported by toast layouts.
 * @summary Selects the compact single-line row or the multi-row stacked arrangement.
 * @typeDef ToastLayout
 * @memberOf module:lib/shared/types
 */
export type ToastLayout = 'baseline' | 'stacked';
/**
 * @description Color accepted by the toast surface.
 * @summary Prefers the shared semantic palette — keeping editor autocomplete for it — while still accepting arbitrary strings.
 * @typedef {string} ToastColor
 * @memberOf module:lib/shared/types
 */
export type ToastColor = ElementColor | string;
/**
 * @description Action button rendered inside a toast.
 * @summary Models the overlay button with first-class `color`, `fill` and `className` properties consumed by the toast component.
 * @interface IToastButton
 * @memberOf module:lib/shared/types
 */
export interface IToastButton {
  /** @description Visible button label. */
  text?: string;
  /** @description Optional icon name rendered before the label. */
  icon?: string;
  /** @description Click handler; returning `false` keeps the toast open. */
  handler?: () => boolean | void | Promise<boolean | void>;
  /** @description Side of the toast where the button is rendered. */
  side?: 'start' | 'end';
  /** @description Semantic role; `cancel` renders with neutral styling. */
  role?: string;
  /** @description Extra HTML attributes applied to the button element. */
  htmlAttributes?: Record<string, unknown>;
  /** @description Semantic color override for the action button. */
  color?: ElementColor;
  /** @description Visual fill treatment for the action button. */
  fill?: ElementFill;
  /** @description Custom classes applied to the action button. */
  className?: string | string[];
}
/**
 * @description Payload emitted by toast lifecycle events.
 * @summary Carries optional event data and the role that caused the event.
 * @template T - Type of the optional event data.
 * @interface IToastEventDetail
 * @memberOf module:lib/shared/types
 */
export interface IToastEventDetail<T = unknown> {
  /** @description Optional data associated with the event. */
  data?: T;
  /** @description Role that caused the event (e.g. `cancel`, `timeout`). */
  role?: string;
}

/**
 * @description Partial toast options accepted by the public toast entry points.
 * @summary Every member is optional and merged over the toast defaults
 * ({@link DEFAULT_TOAST_OPTIONS}); the keys mirror the ones `NgxToast.create` forwards to
 * `DcfToastComponent`, plus the legacy `cssClass` alias mapped to `className`. Unlike the external
 * `DecafToastOptions`, `duration` accepts any number, so a caller overrides only what it needs. A
 * complete `DecafToastOptions` value stays assignable to it.
 * @typeDef ToastOptions
 * @memberOf module:lib/shared/types
 */
export type ToastOptions = Partial<{
  /** @description Visible toast message. */
  message: string;
  /** @description Optional toast header. */
  header: string;
  /** @description Semantic color driving the palette and default status icon. */
  color: ToastColor;
  /** @description Auto-dismiss duration in milliseconds; `0` keeps it on screen. */
  duration: number;
  /** @description Screen anchor from which the toast enters. */
  position: ToastPosition;
  /** @description Whether the enter/exit transitions run. */
  animated: boolean;
  /** @description Custom classes applied to the toast surface. */
  className: string;
  /** @description Legacy alias mapped to `className` by {@link NgxToast.create}. */
  cssClass: string | string[];
  /** @description Action buttons rendered inside the toast. */
  buttons: IToastButton[];
  /** @description Icon overriding the color-derived one. */
  icon: string;
  /** @description Content arrangement of the toast. */
  layout: ToastLayout;
  /** @description Whether the toast surface renders translucent. */
  translucent: boolean;
}>;
/**
 * @description Detail emitted by the loading overlay lifecycle events.
 * @summary Carries optional dismissal data and the role that caused it (`backdrop`, `timeout`,
 * or a caller-provided role), mirroring the Ionic loading dismiss payload.
 * @template T - Type of the optional event data.
 * @interface ILoadingEventDetail
 * @memberOf module:lib/shared/types
 */
export interface ILoadingEventDetail<T = unknown> {
  /** @description Optional data associated with the event. */
  data?: T;
  /** @description Role that caused the dismissal (e.g. `backdrop`, `timeout`). */
  role?: string;
}

/**
 * @description Result returned by a model transaction.
 * @summary Allows a transaction to return one model, multiple models, a primary key, or no value.
 * @template M - Model type returned by the transaction.
 * @typeDef TransactionResponse
 * @memberOf module:lib/shared/types
 */
export type TransactionResponse<M extends Model> = M | M[] | PrimaryKeyType | PrimaryKeyType[] | undefined;

/**
 * @description A direct list mapper entry or an ordered, optionally parsed column.
 * @summary String entries retain legacy property-path mapping; object entries can select a
 * property and carry table ordering or a list value parser.
 * @typedef MapperEntry
 * @memberOf module:lib/shared/types
 */
export type MapperEntry = string | { property?: string; sequence?: number | string; valueParserFn?: UIFunctionLike };

/**
 * @description Supported mapping configuration shapes.
 * @summary Represents direct property maps, mapping functions, or nested mapping objects.
 * @typeDef MapperLike
 * @memberOf module:lib/shared/types
 */
export type MapperLike =
  | Record<string, MapperEntry>
  | UIFunctionLike
  | Record<string, UIFunctionLike>
  | Record<string, Record<string, unknown>>;

/**
 * @description General-purpose function-like type.
 * @summary Re-exports {@link UIFunctionLike} from `@decaf-ts/ui-decorators` for engine and repository utilities.
 * @typedef FunctionLike
 * @memberOf module:lib/shared/types
 */
export type FunctionLike = UIFunctionLike;

/**
 * @description Handler supplied through a route or UI decorator.
 * @summary Accepts an inline function or a class resolved by the rendering engine.
 * @typedef HandlerLike
 * @memberOf module:lib/shared/types
 */
export type HandlerLike = FunctionLike | Constructor<unknown>;

/**
 * Represents a validation key used for comparison-based validations.
 * Extracted from the ComparisonValidationKeys object to ensure type safety.
 */
/**
 * @description Validation keys that compare a field with another form value.
 * @summary Restricts comparison validation configuration to the keys exposed by {@link ComparisonValidationKeys}.
 * @typeDef ComparisonValidationKey
 * @memberOf module:lib/shared/types
 */
export type ComparisonValidationKey = (typeof ComparisonValidationKeys)[keyof typeof ComparisonValidationKeys];

/**
 * @description Query description used by a Decaf repository adapter.
 * @summary Captures the model constructor, selected fields, predicate, ordering and pagination
 * values that an adapter needs to execute a typed in-memory or remote query.
 * @template M - Model type queried by the repository.
 * @interface RawQuery
 * @memberOf module:lib/shared/types
 */
export interface RawQuery<M extends Model> {
  /** @description Fields returned by the query, or `undefined` to select the complete model. */
  select: undefined | (keyof M)[];
  /** @description Model constructor that identifies the queried repository table. */
  from: Constructor<M>;
  /** @description Predicate applied to each model candidate. */
  where: (el: M) => boolean;
  /** @description Optional comparator used to order matching models. */
  sort?: (el: M, el2: M) => number;
  /** @description Optional maximum number of matching models to return. */
  limit?: number;
  /** @description Optional number of matching models to skip before returning results. */
  skip?: number;
}

/**
 * @description Adapter contract used by Decaf repositories in Angular.
 * @summary Combines the core adapter API with an Axios client for remote operations.
 * @template F - Repository feature flags.
 * @template C - Adapter context type.
 * @typeDef DecafRepositoryAdapter
 * @memberOf module:lib/shared/types
 */
export type DecafRepositoryAdapter<
  F extends RepositoryFlags = RepositoryFlags,
  C extends Context<F> = Context<F>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
> = Adapter<any, C, RawQuery<any>, any> & {
  client: AxiosInstance;
};

/**
 * @description Repository contract backed by the Angular Decaf adapter.
 * @summary Specializes the core repository with the shared Angular adapter type.
 * @template M - Model managed by the repository.
 * @typeDef DecafRepository
 * @memberOf module:lib/shared/types
 */
export type DecafRepository<M extends Model> = CoreRepository<M, DecafRepositoryAdapter<RepositoryFlags, Context>>;

/**
 * @description Generic key-value pair type
 * @summary Represents a generic object with string keys and any type of values.
 * This is commonly used for dynamic data structures where the properties are not known at compile time.
 * @typedef {Record<string, any>} KeyValue
 * @memberOf module:lib/shared/types
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type KeyValue = Record<string, any>;

/**
 * @description Element size options for UI components
 * @summary Defines the possible size values that can be applied to UI elements.
 * These sizes control the dimensions and layout behavior of components.
 * @typedef ElementSize
 * @memberOf module:lib/shared/types
 */
export type ElementSize = (typeof ElementSizes)[keyof typeof ElementSizes];

/**
 * @description Basic position options for UI elements
 * @summary Defines the possible position values that can be applied to UI elements.
 * These positions control the alignment and placement of components.
 * @typedef {('left'|'center'|'right'|'top'|'bottom')} ElementPosition
 * @memberOf module:lib/shared/types
 */
export type ElementPosition = (typeof ElementPositions)[keyof typeof ElementPositions];

/**
 * @description Extended position options for flex layouts
 * @summary Extends the basic ElementPosition with additional flex-specific position values.
 * These positions are used for controlling alignment and distribution in flex containers.
 * @typedef {(ElementPosition |'stretch'|'middle'|'around'|'between')} FlexPosition
 * @memberOf module:lib/shared/types
 */
export type FlexPosition = ElementPosition | 'stretch' | 'middle' | 'around' | 'between';

/**
 * @description Update mode options for form fields
 * @summary Defines when form field values should be updated in the model.
 * - 'change': Update on every change event
 * - 'blur': Update when the field loses focus
 * - 'submit': Update only when the form is submitted
 * @typedef {('change'|'blur'|'submit')} FieldUpdateMode
 * @memberOf module:lib/shared/types
 */
export type FieldUpdateMode = 'change' | 'blur' | 'submit';

/**
 * @description Supported native HTML input type values.
 * @summary Restricts form field configuration to the HTML input types exposed by the shared
 * `HTML5InputTypes` constant.
 * @typeDef HTML5InputType
 * @memberOf module:lib/shared/types
 */
export type HTML5InputType = (typeof HTML5InputTypes)[keyof typeof HTML5InputTypes];

/**
 * @description Possible input types for form fields
 * @summary Defines the possible input types that can be used in form fields.
 * Includes standard HTML input types like checkbox, radio, and select,
 * as well as Ionic's TextFieldTypes and textarea.
 * @typedef {TextFieldTypes | HTML5InputType} PossibleInputTypes
 * @memberOf module:lib/shared/types
 */
export type PossibleInputTypes = TextFieldTypes | HTML5InputType;

/**
 * @description Field definition for Angular components
 * @summary A comprehensive type that combines properties from various Ionic components
 * to define the structure of a field in an Angular form. It omits certain properties
 * from IonInput, picks specific properties from IonSelect, IonTextarea, and IonCheckbox,
 * and adds custom properties like type and className.
 * @typedef {Object} AngularFieldDefinition
 * @property {PossibleInputTypes} type - The type of input field
 * @property {string|string[]} className - CSS class name(s) for the field
 * @property {string} [cancelText] - Text for the cancel button (from IonSelect)
 * @property {string} [interface] - Interface style for select (from IonSelect)
 * @property {string} [selectedText] - Text for selected option (from IonSelect)
 * @property {Object} [interfaceOptions] - Options for the interface (from IonSelect)
 * @property {number} [rows] - Number of rows for textarea (from IonTextarea)
 * @property {number} [cols] - Number of columns for textarea (from IonTextarea)
 * @property {string} [alignment] - Alignment of checkbox (from IonCheckbox)
 * @property {string} [justify] - Justification of checkbox (from IonCheckbox)
 * @property {boolean} [checked] - Whether checkbox is checked (from IonCheckbox)
 * @memberOf module:lib/shared/types
 */
export type AngularFieldDefinition = Omit<
  IonInput,
  'ionInput' | 'ionFocus' | 'ionChange' | 'ionBlur' | 'getInputElement' | 'setFocus' | 'label' | 'el' | 'z' | 'type'
> &
  Pick<IonSelect, 'cancelText' | 'interface' | 'selectedText' | 'interfaceOptions'> &
  Pick<IonTextarea, 'rows' | 'cols'> &
  Pick<IonCheckbox, 'alignment' | 'justify' | 'checked'> & {
    type: PossibleInputTypes;
    className: string | string[];
  } & Record<string, unknown>;

/**
 * @description String or boolean representation of a boolean value
 * @summary Represents a value that can be either a boolean or a string representation of a boolean.
 * This is useful for handling attribute values that can be specified as either strings or booleans.
 * @typedef {('true'|'false'|boolean)} StringOrBoolean
 * @memberOf module:lib/shared/types
 */
export type StringOrBoolean = 'true' | 'false' | boolean;

/**
 * @description Option type for CRUD field inputs
 * @summary Represents a union type that can be either a SelectOption or RadioOption.
 * This is used for defining options in form fields that support both select and radio input types.
 * @typedef {(SelectOption|RadioOption)} CrudFieldOption
 * @memberOf module:lib/shared/types
 */
export type CrudFieldOption = SelectOption | RadioOption;

/**
 * @description Option type for select inputs
 * @summary Extends the InputOption interface with a selected property to indicate
 * whether the option is selected by default.
 * @memberOf module:lib/shared/types
 */
export type SelectOption = InputOption & { selected?: boolean };

/**
 * @description Option type for radio inputs
 * @summary Extends the InputOption interface with a checked property to indicate
 * whether the option is checked by default.
 * @memberOf module:lib/shared/types
 */
export type RadioOption = InputOption & { checked?: boolean };

/**
 * @description Option type for checkbox inputs
 * @summary Alias for RadioOption, as checkbox options have the same structure as radio options.
 * @typedef {RadioOption} CheckboxOption
 * @memberOf module:lib/shared/types
 */
export type CheckboxOption = RadioOption;

/**
 * @description Target options for HTML forms
 * @summary Defines the possible target values for HTML forms, including standard targets
 * like '_blank', '_self', '_parent', and '_top', as well as custom string values.
 * @typedef {('_blank'|'_self'|'_parent'|'_top'|string)} HTMLFormTarget
 * @memberOf module:lib/shared/types
 */
export type HTMLFormTarget = '_blank' | '_self' | '_parent' | '_top' | string;

/**
 * @description Type for form service controls
 * @summary Defines the structure of form controls managed by the form service.
 * It's a nested record where the outer key is the form group name, the inner key
 * is the control name, and the value contains the form group and field properties.
 * @typedef {Record<string, Record<string, { control: FormGroup; props: AngularFieldDefinition }>>} FormServiceControls
 * @memberOf module:lib/shared/types
 */
export type FormServiceControls = Record<string, Record<string, FormServiceControl>>;

/**
 * @description Parent control accepted by form helpers.
 * @summary Represents either a group or array that can contain nested form controls.
 * @typeDef FormParent
 * @memberOf module:lib/shared/types
 */
export type FormParent = FormGroup | FormArray;

/**
 * @description Form parent group tuple
 * @summary Represents a tuple containing a FormGroup and its associated string identifier.
 * This is used for managing hierarchical form structures and parent-child relationships.
 * @typedef {[FormParent, string]} FormParentGroup
 * @memberOf module:lib/shared/types
 */
export type FormParentGroup = [FormParent, string];

/**
 * @description Represents the configuration for internationalization resources.
 * @summary This type can either be a single `I18nResourceConfig` object or an array of such objects.
 * @typedef {I18nResourceConfig | I18nResourceConfig[]} I18nResourceConfigType
 * @memberOf module:lib/shared/types
 */
export type I18nResourceConfigType = I18nResourceConfig | I18nResourceConfig[];

/**
 * @description Represents the possible color schemes for a window.
 * @summary This type is derived from the `WindowColorSchemes` constant, allowing only its defined keys as values.
 * @typedef {string} WindowColorScheme
 * @memberOf module:lib/shared/types
 */
export type WindowColorScheme = (typeof WindowColorSchemes)[keyof typeof WindowColorSchemes];

/**
 * @description Represents the possible roles for an action.
 * @summary This type is derived from the `ActionRoles` constant, allowing only its defined keys as values.
 * @typedef {string} ActionRole
 * @memberOf module:lib/shared/types
 */
export type ActionRole = (typeof ActionRoles)[keyof typeof ActionRoles];

/**
 * @description Represents the possible grid gap values for a layout.
 * @summary This type is derived from the `LayoutGridGaps` constant, allowing only its defined keys as values.
 * @typedef {string} LayoutGridGap
 * @memberOf module:lib/shared/types
 */
export type LayoutGridGap = (typeof LayoutGridGaps)[keyof typeof LayoutGridGaps];

/**
 * @description Gap value accepted by the form components' `gap` input.
 * @summary Derived from `FormLayoutGaps`: `default | small | medium | large | none`.
 * @typedef {string} FormLayoutGap
 * @memberOf module:lib/shared/types
 */
export type FormLayoutGap = (typeof FormLayoutGaps)[keyof typeof FormLayoutGaps];

/**
 * @description Represents the possible positions for a list item.
 * @summary This type is derived from the `ListItemPositions` constant, allowing only its defined keys as values.
 * @typedef {string} ListItemPosition
 * @memberOf module:lib/shared/types
 */
export type ListItemPosition = (typeof ListItemPositions)[keyof typeof ListItemPositions];

/**
 * @description Represents an Angular dependency injection provider.
 * @summary This type is a union of Angular's `EnvironmentProviders` and `Provider` types, allowing for flexible DI configuration.
 * @typedef {EnvironmentProviders | Provider} AngularProvider
 * @memberOf module:lib/shared/types
 */
export type AngularProvider = EnvironmentProviders | Provider;

/**
 * @description Maps component property names to async mapper functions.
 * @summary Each key in the component directive is mapped to a function that receives the component instance
 * and returns a UI function-like value.
 * @template T - Component directive type used as the mapper source.
 * @typedef {Record<string, function(T, ...unknown[]): Promise<UIFunctionLike>>} PropsMapperFn
 * @memberOf module:lib/shared/types
 */
export type PropsMapperFn<T extends DcfBaseDirective> = Record<
  keyof T,
  (instance: T, ...args: unknown[]) => Promise<UIFunctionLike>
>;

/**
 * @description Constructor signature for Decaf Angular components.
 * @summary Represents a component class that conforms to the Decaf component contract for model-backed views.
 * @typedef {DecafComponent<Model>} DecafComponentConstructor
 * @memberOf module:lib/shared/types
 */
export type DecafComponentConstructor = DecafComponent<Model>;

/**
 * @description Custom CRUD event emitted by Decaf form components.
 * @summary Extends the base custom and CRUD form events with the selected model data and optional operation role.
 * @template M - Model payload carried by the event.
 * @memberOf module:lib/shared/types
 */
export type CrudEvent<M extends Model> = IBaseCustomEvent &
  ICrudFormEvent &
  CustomEvent & { data: M; role?: CrudOperations };

/**
 * @description Supported filter comparison operators.
 * @summary Defines the built-in filter conditions accepted by the engine when building query predicates.
 * @typedef {'Equal' | 'Contains' | 'Not Contains' | 'Greater Than' | 'Less Than' | 'Not Equal'} FilterCondition
 * @memberOf module:lib/shared/types
 */
export type FilterCondition = 'Equal' | 'Contains' | 'Not Contains' | 'Greater Than' | 'Less Than' | 'Not Equal';

/**
 * @description Route filter predicate function.
 * @summary Evaluates whether a route should be included in the navigation menu.
 * Returns boolean or a Promise resolving to boolean. Filtering a route excludes its whole subtree.
 * @typedef {function(IDcfRouteOptions): (boolean | Promise<boolean>)} MenuFilterHandler
 * @memberOf module:lib/shared/types
 */
export type MenuFilterHandler = (route: IDcfRouteOptions) => boolean | Promise<boolean>;

/**
 * @description Custom menu builder function.
 * @summary Transforms an already-filtered route table into an {@link IDcfMenuItem} tree.
 * @typedef {function(IDcfRouteOptions[]): (IDcfMenuItem[] | Promise<IDcfMenuItem[]>)} MenuBuildHandler
 * @memberOf module:lib/shared/types
 */
export type MenuBuildHandler = (routes: IDcfRouteOptions[]) => IDcfMenuItem[] | Promise<IDcfMenuItem[]>;

/**
 * @description Custom menu refresh subscription handler.
 * @summary Accepts a refresh callback and optionally returns a teardown cleanup function called on destroy.
 * @typedef {UIFunctionLike} MenuRefreshHandler
 * @memberOf module:lib/shared/types
 */
export type MenuRefreshHandler = UIFunctionLike;
