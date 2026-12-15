/**
 * @module lib/shared/interfaces
 * @description Shared interfaces for the Angular library.
 * @summary Exposes contracts for transaction contexts, component metadata, rendering outputs,
 * form events, and supporting types used across the engine and components.
 */
import { ElementRef, EnvironmentInjector, Injector, InputSignal, ModelSignal, Signal, Type } from '@angular/core';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { Route } from '@angular/router';
import { AllOperationKeys, ContextOf, ContextualArgs, EventIds, OrderDirection, Repo } from '@decaf-ts/core';
import { CrudOperations, PrimaryKeyType } from '@decaf-ts/db-decorators';
import { Constructor } from '@decaf-ts/decoration';
import { Model } from '@decaf-ts/decorator-validation';
import { CrudOperationKeys, FieldProperties, IPagedComponentProperties, UIFunctionLike } from '@decaf-ts/ui-decorators';
import type { ButtonExpand } from '../components/button/theme';
import type { DcfModelDirective } from '../directives/model/model.directive';
import { ActionRoles } from './constants';
import type {
  AngularFieldDefinition,
  DecafRepository,
  ElementColor,
  ElementFill,
  FieldUpdateMode,
  FormParent,
  KeyValue,
  MenuBuildHandler,
  MenuFilterHandler,
  MenuRefreshHandler,
  TooltipColor,
} from './types';

/**
 * @description Runtime context supplied to a model transaction handler.
 * @summary Gives the handler the directive plus the values needed for reads and transactions,
 * captured at the time the directive delegates the operation. `operation` supplies the resolved
 * route operation, and `modelName` lets wrapper resolution inspect the registered model metadata.
 * @interface IDcfTransactionContext
 * @template M - Model type submitted by the directive.
 * @memberOf module:lib/shared/interfaces
 */
export interface IDcfTransactionContext<M extends Model> {
  /** @description Model directive that owns the handler and public model identity signal. */
  instance: DcfModelDirective<M>;
  /** @description Optional repository override supplied by the directive caller. */
  repository?: DecafRepository<M>;
  /** @description Current data value held by the directive's `_data` signal. */
  current: M | M[] | KeyValue | KeyValue[] | undefined;
  /** @description Current model identifier held by the directive. */
  modelId: PrimaryKeyType;
  /** @description Current resolved operation used when a submit event has no explicit role. */
  operation: CrudOperations | '';
  /** @description Current primary-key property name held by the directive. */
  pk: string;
  /** @description Declared primary-key primitive type held by the directive. */
  pkType: string;
  /** @description Handler registry captured from the directive. */
  handlers: Record<string, UIFunctionLike>;
  /** @description Registered name of the directive's model, used to inspect wrapper properties. */
  modelName: string;
}

/**
 * @description Repository metadata for a wrapper model's first repository-backed property.
 * @summary Identifies the child property and carries its repository and key metadata for both
 * wrapper submits and wrapper reads.
 * @interface IDcfResolvedWrapperRepository
 * @memberOf module:lib/shared/interfaces
 */
export interface IDcfResolvedWrapperRepository {
  /** @description Wrapper property containing the repository-backed child model. */
  property: string;
  /** @description Repository that stores the child model. */
  repository: DecafRepository<Model>;
  /** @description Primary-key field of the child model. */
  pk: string;
  /** @description Primitive type of the child model's primary key. */
  pkType: string;
}

/**
 * @description Resolved repository and payload for a transaction.
 * @interface IDcfResolvedTransactionContext
 * @template M - Model type submitted by the directive.
 * @memberOf module:lib/shared/interfaces
 */
export interface IDcfResolvedTransactionContext<M extends Model> {
  /** @description Repository selected for this submit. */
  repository: DecafRepository<M>;
  /** @description Payload, optionally narrowed to a child model for wrapper submissions. */
  data: KeyValue | M | M[] | undefined;
}

/**
 * @description Transaction outcome and directive state passed to finalization.
 * @interface IDcfTransactionFinishContext
 * @template M - Model type submitted by the directive.
 * @memberOf module:lib/shared/interfaces
 */
export interface IDcfTransactionFinishContext<M extends Model> {
  /** @description Submit event. */
  event: ICrudFormEvent & { data: M };
  /** @description Whether success should navigate back. */
  redirect: boolean;
  /** @description Directive instance and optional repository override. */
  ctx: IDcfTransactionContext<M>;
  /** @description Resolved repository, absent if context resolution failed. */
  repository?: DecafRepository<M>;
  /** @description Selected operation, absent if resolution failed first. */
  operation?: CrudOperations;
  /** @description Persisted model or null for a before-hook abort. */
  result: M | M[] | null;
  /** @description Processing error, when one was thrown. */
  error?: unknown;
  /** @description Whether processing threw, including an undefined thrown value. */
  failed: boolean;
}

/**
 * @description Route menu configuration metadata.
 * @summary Defines the menu options assigned to a route, including visible label, icon name,
 * color variant, separator subheading flag, and prefix segments that trigger active highlighting.
 * @interface IDcfRouteOptionsMenu
 * @memberOf module:lib/shared/types
 */
export interface IDcfRouteOptionsMenu {
  /** @description Visible menu label or translation key. */
  label?: string;
  /** @description Icon identifier rendered for the menu item. */
  icon?: string;
  /** @description Optional color variant for the menu item. */
  color?: string;
  /** @description Whether the route renders as a section separator; defaults to true when it has menu children. */
  separator?: boolean;
  /** @description Route segment prefixes that trigger active state for this route. */
  activeWhen?: string[];
  /** @description Whether the item renders in the sticky footer area instead of the primary nav list. */
  footer?: boolean;
}

/**
 * @description Angular route extended with Decaf menu metadata.
 * @summary Extends Angular's {@link Route} contract to attach menu configuration metadata and
 * recursive child routes typed as {@link IDcfRouteOptions}.
 * @interface IDcfRouteOptions
 * @memberOf module:lib/shared/types
 */
export interface IDcfRouteOptions extends Route {
  /** @description Menu metadata used by navigation components. */
  menu?: IDcfRouteOptionsMenu;
  /** @description Recursive child routes. */
  children?: IDcfRouteOptions[];
}

/**
 * @description Handler bundle for menu building, route filtering and refresh subscriptions.
 * @summary Groups optional build, filter and refresh handlers for `provideDecafMenu`.
 * @interface IDcfMenuHandlers
 * @memberOf module:lib/shared/types
 */
export interface IDcfMenuHandlers {
  /** @description Custom menu build handler. */
  build?: MenuBuildHandler;
  /** @description Custom route filter handler. */
  filter?: MenuFilterHandler;
  /** @description Custom refresh subscription handler. */
  refresh?: MenuRefreshHandler;
}

/**
 * @description Configuration object for the menu dependency injection token.
 * @summary Supplies application-wide menu handlers via {@link provideDecafMenu};
 * {@link DcfShellComponent} binds each handler to the matching menu input.
 * @interface IDecafMenuConfig
 * @memberOf module:lib/shared/types
 */
export interface IDecafMenuConfig {
  /** @description Global defaults resolved by {@link DcfShellComponent}. */
  handlers?: IDcfMenuHandlers;
  /** @description Optional component rendered inside the menu footer slot by {@link DcfShellComponent}. */
  footer?: Type<unknown>;
}

/**
 * @description Naming contract for standalone library components that do not extend {@link DcfBaseDirective}.
 * @summary Guarantees the shared property names (`className` input and the derived `elementClass`
 * class string) so every component presents the same styling API regardless of inheritance.
 * @interface IDecafComponent
 * @example
 * ```typescript
 * @Component({})
 * class ProductComponent implements IDecafComponent {}
 * ```
 */
export interface IDecafComponent {
  /**
   * @description Additional CSS class names supplied by the caller.
   * @summary Mirrors the {@link DcfBaseDirective.className} input so caller-provided classes keep the same name everywhere.
   */
  readonly baseClassName?: InputSignal<string>;

  /**
   * @description Additional CSS class names supplied by the caller.
   * @summary Mirrors the {@link DcfBaseDirective.className} input so caller-provided classes keep the same name everywhere.
   */
  readonly className?: InputSignal<string>;

  /**
   * @description Resolved composite CSS class string for the component's element.
   * @summary The single derived class property every component exposes; implemented as a getter or a computed returning `string`.
   */
  readonly elementClass?: string | Signal<string>;

  /**
   * @description Stable identifier for the component instance.
   * @summary Mirrors the {@link DcfBaseDirective.uid} input so generated ids keep the same name everywhere.
   */
  readonly uid?: InputSignal<string>;

  /**
   * @description Current locale identifier for the component.
   * @summary Mirrors the {@link DcfBaseDirective.locale} model so locale state keeps the same name everywhere.
   */
  readonly locale?: ModelSignal<string>;

  /**
   * @description Whether the component is refreshing its data.
   * @summary Mirrors the {@link DcfBaseDirective.refreshing} model so loading state keeps the same name everywhere.
   */
  readonly refreshing?: ModelSignal<boolean>;
}

/**
 * @description Represents the possible values of an action role.
 * @summary This type is derived from the ActionRoles constant, allowing only its defined values.
 * @typeDef ActionRoleValue
 * @memberOf module:lib/shared/interfaces
 */
export type ActionRoleValue = (typeof ActionRoles)[keyof typeof ActionRoles];

/**
 * @description Interface for models that can be rendered
 * @summary Defines the basic structure for models that can be rendered by the engine.
 * Contains an optional rendererId that uniquely identifies the rendered instance.
 * @interface IRenderedModel
 * @property {string} [rendererId] - Optional unique ID for the rendered model instance
 * @memberOf module:lib/shared/interfaces
 */
export interface IRenderedModel {
  /** @description Optional stable identifier for a rendered model instance. */
  rendererId?: string | InputSignal<string | undefined> | Signal<string | undefined>;
}

/**
 * @description Interface for components that hold an ElementRef
 * @summary Defines a component holder interface that provides access to the underlying DOM element through ElementRef
 * @interface IComponentHolder
 * @memberOf module:lib/shared/interfaces
 */
export interface IComponentHolder {
  /**
   * @description Reference to the component's DOM element
   * @property {ElementRef | Signal<ElementRef | undefined>} component - The ElementRef or Signal providing access to the native DOM element
   */
  viewComponent: ElementRef | Signal<ElementRef | undefined>;
}

/**
 * @description Interface for form components that hold both an ElementRef and a FormGroup
 * @summary Extends IComponentHolder to include a FormGroup for form handling capabilities
 * @interface IFormElement
 * @memberOf module:lib/shared/interfaces
 */
export interface IFormElement extends IComponentHolder {
  /**
   * @description The Angular FormGroup associated with this form element
   * @property {FormGroup|undefined} formGroup - The form group instance for managing form controls and validation
   */
  formGroup: FormParent | undefined;
}

/**
 * @description Interface for fieldset item representation in the UI.
 * @summary Defines the structure for items displayed in the reorderable list within the fieldset.
 * Each item represents a value added to the fieldset with display properties for the UI.
 * @memberOf module:lib/shared/interfaces
 */
export interface IFieldSetItem {
  /** @description Sequential index number for ordering items in the list */
  index: number;
  /** @description Primary display text for the item */
  title: string;
  /** @description Optional secondary text providing additional item details */
  description?: string;
}

/**
 * @description Interface for fieldset validation event data.
 * @summary Defines the structure of validation events emitted when form validation occurs.
 * Used for communication between form components and the fieldset container.
 * @memberOf module:lib/shared/interfaces
 */
export interface IFieldSetValidationEvent {
  /** @description The FormGroup containing the validated form controls */
  formGroup: FormArray | FormGroup;
  /** @description The current form value being validated */
  value: unknown;
  /** @description Whether the form validation passed or failed */
  isValid: boolean;
}

/**
 * @description Interface for individual filter query items
 * @summary Defines the structure of a single filter criterion in a filter query.
 * Each item represents one condition to be applied to the data, consisting of
 * an index (field name), a condition (comparison operator), and a value to compare against.
 * @interface IFilterQueryItem
 * @property {string} [index] - Optional field name or index to filter on
 * @property {string} [condition] - Optional comparison condition (e.g., 'Equal', 'Contains', 'Greater Than')
 * @property {string} [value] - Optional value to compare the field against
 * @memberOf module:lib/shared/interfaces
 */
export interface IFilterQueryItem {
  /** @description Optional model field used as the filter target. */
  index?: string;
  /** @description Optional comparison operator applied to the target field. */
  condition?: string;
  /** @description Optional comparison value; `null` and `undefined` represent empty values. */
  value?: string | null | undefined;
}

/**
 * @description Interface for sorting configuration objects
 * @summary Defines the structure for specifying sort criteria including the field
 * to sort by and the direction of the sort (ascending or descending).
 * @interface ISortObject
 * @property {string} value - The field name or property to sort by
 * @property {OrderDirection} direction - The sort direction (ASC or DSC)
 * @memberOf module:lib/shared/interfaces
 */
export interface ISortObject {
  /** @description Model field used to order the result set. */
  value: string;
  /** @description Direction applied when ordering by the selected field. */
  direction: OrderDirection;
}

/**
 * @description Interface for complete filter query configuration
 * @summary Defines the complete structure for filter and sort operations.
 * Combines multiple filter criteria with sorting configuration to provide
 * comprehensive data filtering and ordering capabilities.
 * @interface IFilterQuery
 * @property {IFilterQueryItem[] | undefined} query - Array of filter criteria or undefined for no filtering
 * @property {ISortObject} sort - Sorting configuration specifying field and direction
 * @memberOf module:lib/shared/interfaces
 */
export interface IFilterQuery {
  /** @description Filter criteria, or undefined when no filter is active. */
  query: IFilterQueryItem[] | undefined;
  /** @description Optional ordering applied to the filtered results. */
  sort?: ISortObject;
}

/**
 * @description Component input properties
 * @summary Extends FieldProperties with additional properties specific to Angular components.
 * Includes update mode for form controls and optional FormGroup and FormControl references.
 * @interface IComponentProperties
 * @property {FieldUpdateMode} [updateMode] - When the field value should be updated
 * @property {FormGroup} [formGroup] - Optional FormGroup reference
 * @property {FormControl} [formControl] - Optional FormControl reference
 * @memberOf module:lib/shared/interfaces
 */
export interface IComponentProperties extends FieldProperties, IPagedComponentProperties {
  /** @description Model class or model name associated with the component inputs. */
  model?: Model | string;
  /** @description Additional field properties merged into the component configuration. */
  props?: FieldProperties;
  /** @description Timing mode that determines when a field value updates. */
  updateMode?: FieldUpdateMode;
  /** @description Optional parent form group used to resolve the component controls. */
  formGroup?: FormGroup;
  /** @description Optional form control bound directly to the component. */
  formControl?: FormControl;
}

/**
 * @description Form-specific component input properties.
 * @summary Extends component properties with update timing, operation and Angular form-control
 * references used while rendering and validating a form field.
 * @interface IFormComponentProperties
 * @memberOf module:lib/shared/interfaces
 */
export interface IFormComponentProperties extends IComponentProperties {
  /** @description Event timing used to synchronize the field value with the model. */
  updateMode?: FieldUpdateMode;
  /** @description Parent form group containing the field control. */
  formGroup?: FormGroup;
  /** @description CRUD operation currently being performed by the form. */
  operation?: CrudOperationKeys | undefined;
  /** @description Angular control instance bound to the field. */
  formControl?: FormControl;
  /** @description Whether the field should merge its value into the parent form. */
  mergeInParent?: boolean;
}

/**
 * @description Component configuration structure
 * @summary Defines the configuration for dynamically creating Angular components.
 * Contains the component name, input properties, injector, and optional child components.
 * @interface IComponentConfig
 * @property {string} component - The name of the component to render
 * @property {IComponentProperties} inputs - The input properties for the component
 * @property {EnvironmentInjector | Injector} injector - The Angular injector for dependency injection
 * @property {IComponentConfig[]} [children] - Optional child component configurations
 * @memberOf module:lib/shared/interfaces
 */
export interface IComponentConfig {
  /** @description Component selector or registered name to create. */
  component: string;
  /** @description Input values assigned to the created component. */
  inputs: IComponentProperties;
  /** @description Injector used to resolve component dependencies. */
  injector: EnvironmentInjector | Injector;
  /** @description Optional nested component configurations. */
  children?: IComponentConfig[];
}

/**
 * @description Metadata structure for Angular components
 * @summary Defines the structure of metadata for Angular components, including
 * change detection strategy, selector, standalone status, imports, template, and styles.
 * This is used for reflection and dynamic component creation.
 * @interface ComponentMetadata
 * @property {number} changeDetection - The change detection strategy number
 * @property {string} selector - The CSS selector for the component
 * @property {boolean} standalone - Whether the component is standalone
 * @property imports - Array of imported modules/components
 * @property {string} template - The HTML template for the component
 * @property {string[]} styles - Array of CSS styles for the component
 * @memberOf module:lib/shared/interfaces
 */
export interface ComponentMetadata {
  /** @description Numeric Angular change detection strategy value. */
  changeDetection: number;
  /** @description Component selector used in templates and dynamic registration. */
  selector: string;
  /** @description Whether Angular treats the component as standalone. */
  standalone: boolean;
  /** @description Component or module types imported by the component. */
  imports: (new (...args: unknown[]) => unknown)[];
  /** @description Component template source. */
  template: string;
  /** @description Inline stylesheet sources associated with the component. */
  styles: string[];
}

/**
 * @description Output structure from the Angular rendering engine
 * @summary Defines the structure of the output produced by the NgxRenderingEngine
 * when rendering a component. Contains the component type, inputs, injector,
 * content nodes, and child components.
 * @typedef {Object} AngularDynamicOutput
 * @property {Type<unknown>} component - The Angular component type
 * @property {string} [rendererId] - Optional unique ID for the rendered component
 * @property {Record<string, unknown>} [inputs] - Optional input properties for the component
 * @property {Injector} [injector] - Optional Angular injector for dependency injection
 * @property {Node[][]} [content] - Optional content nodes for projection
 * @property {AngularDynamicOutput[]} [children] - Optional child components
 * @property {Type<unknown>} [instance] - Optional component instance
 * @property {FormGroup} [formGroup] - Optional component FormGroup
 * @property {FormControl} [formControl] - Optional component FormControl
 * @memberOf module:lib/shared/interfaces
 */
export interface AngularDynamicOutput {
  /** @description Angular component type created by the rendering engine. */
  component?: Type<unknown>;
  /** @description Optional identifier assigned to the rendered component instance. */
  rendererId?: string;
  /** @description Input values applied to the created component. */
  inputs?: Record<string, unknown>;
  /** @description Injector used to resolve dependencies for the created component. */
  injector?: Injector;
  /** @description Projected DOM nodes supplied to the component template. */
  content?: Node[][];
  /** @description Nested dynamic component outputs created below this component. */
  children?: AngularDynamicOutput[];
  /** @description Form group associated with the rendered component, when applicable. */
  formGroup?: FormGroup;
  /** @description Page number represented by the rendered output. */
  page?: number;
  /** @description Form control associated with the rendered component, when applicable. */
  formControl?: FormControl;
  /** @description Whether the output contains projectable content. */
  projectable?: boolean;
}

/**
 * @description Base option type for input components
 * @summary Defines the common structure for options used in select, radio, and checkbox inputs.
 * Contains properties for the display text, value, disabled state, CSS class, and icon.
 * @interface InputOption
 * @property {string} text - The display text for the option
 * @property {string|number} value - The value associated with the option
 * @property {boolean} [disabled] - Whether the option is disabled
 * @property {boolean} [checked] - Whether a checkbox-group option starts selected
 * @property {string} [className] - CSS class name for styling the option
 * @property {string} [icon] - Icon to display with the option
 * @memberOf module:lib/shared/interfaces
 */
export interface InputOption {
  /** @description Visible label presented for the option. */
  text: string;
  /** @description Primitive value submitted when the option is selected. */
  value: string | number;
  /** @description Whether the option cannot be selected. */
  disabled?: boolean;
  /** @description Whether a checkbox-group option starts selected. */
  checked?: boolean;
  /** @description Whether the option is omitted from the visible option list. */
  hidden?: boolean;
  /** @description Additional CSS class applied to the rendered option. */
  className?: string;
  /** @description Optional icon identifier displayed with the option label. */
  icon?: string;
}

/**
 * @description Interface for list component refresh events
 * @summary Defines the structure of a refresh event for list components.
 * Contains an array of key-value pairs representing the new data for the list.
 * @interface IListComponentRefreshEvent
 * @property {KeyValue[]} data - Array of key-value pairs representing the new data
 * @memberOf module:lib/shared/interfaces
 */
export interface IListComponentRefreshEvent {
  /** @description Replacement or refreshed records supplied to the list. */
  data: KeyValue[];
}

/**
 * @description Form service control structure
 * @summary Defines the structure for a form control managed by the form service.
 * Contains the FormGroup control and the associated field properties for rendering.
 * @interface FormServiceControl
 * @property {FormGroup} control - The Angular FormGroup for the control
 * @property {AngularFieldDefinition} props - The field properties for rendering the control
 * @memberOf module:lib/shared/interfaces
 */
export interface FormServiceControl {
  /** @description Form group managed by the form service. */
  control: FormGroup;
  /** @description Angular field definition used to render and configure the form group. */
  props: AngularFieldDefinition;
}

/**
 * @description Interface for list item custom events
 * @summary Defines the structure of custom events triggered by list items.
 * Extends IBaseCustomEvent with additional properties for the action and primary key.
 * @interface IListItemCustomEvent
 * @property {string} action - The action performed on the list item
 * @property {string} [pk] - Optional primary key of the affected item
 * @property {any} data - The data associated with the event (inherited from IBaseCustomEvent)
 * @property {HTMLElement} [target] - The target element (inherited from IBaseCustomEvent)
 * @property {string} [name] - The name of the event (inherited from IBaseCustomEvent)
 * @property {string} component - The component that triggered the event (inherited from IBaseCustomEvent)
 * @memberOf module:lib/shared/interfaces
 */
export interface IListItemCustomEvent extends IBaseCustomEvent {
  /** @description Action performed on the list item. */
  action: string;
  /** @description Optional primary-key value of the affected item. */
  pk?: string;
}

/**
 * @description Base interface for custom events
 * @summary Defines the base structure for custom events in the application.
 * Contains properties for the event data, target element, name, and component.
 * @interface IBaseCustomEvent
 * @property {any} data - The data associated with the event
 * @property {HTMLElement} [target] - The target element that triggered the event
 * @property {string} [name] - The name of the event
 * @property {string} component - The component that triggered the event
 * @property {string} [role] - Optional semantic action role from ActionRoles.
 * @memberOf module:lib/shared/interfaces
 */
export interface IBaseCustomEvent {
  /** @description Event name used to select the registered handler. */
  name: string;
  /** @description Component name that emitted the event. */
  component?: string;
  /** @description Payload carried by the event. */
  data?: unknown;
  /**
   * @description Semantic action role associated with the event.
   * @type {string}
   */
  role?: ActionRoleValue;
  /** @description DOM element that originated the event. */
  target?: HTMLElement;
  /** @description Repository/model context associated with the event. */
  context?: Partial<IRepositoryModelProps<Model>>;
}

/**
 * @description Result payload emitted after a model component submits a form.
 * @summary Carries submission success, optional messaging and the model value produced by the
 * component, while retaining the base event context without a required event name.
 * @template M - Model type submitted by the component.
 * @interface IModelComponentSubmitEvent
 * @memberOf module:lib/shared/interfaces
 */
export interface IModelComponentSubmitEvent<M extends Model> extends Omit<IBaseCustomEvent, 'name'> {
  /** @description Whether the submission completed successfully. */
  success: boolean;
  /** @description Optional user-facing result message. */
  message?: string;
  /** @description Whether the submission was intentionally aborted. */
  aborted?: boolean;
  /** @description Model or models produced by the submission, or `null` when none was produced. */
  model: M | M[] | null;
}

/**
 * @description Configuration for internationalization (i18n) resource file paths
 * @summary Defines the structure for configuring i18n resource file paths with prefix and suffix.
 * Used by the translation system to locate and load language resource files.
 * @interface I18nResourceConfig
 * @property {string} prefix - The prefix to be used for the resource file path
 * @property {string} suffix - The suffix to be appended to the resource file path
 * @memberOf module:lib/shared/interfaces
 */
export interface I18nResourceConfig {
  /** @description Path prefix preceding the language resource name. */
  prefix: string;
  /** @description Path suffix appended to the language resource name. */
  suffix: string;
}

/**
 * @description Internationalization token configuration
 * @summary Defines the structure for i18n tokens, including resource configurations and versioned suffix flag.
 * @interface I18nToken
 * @property {I18nResourceConfig[]} resources - Array of i18n resource configurations
 * @property {boolean} versionedSuffix - Whether to use a versioned suffix for resources
 * @memberOf module:lib/shared/interfaces
 */
export interface I18nToken {
  /** @description Resource path definitions available to the translation loader. */
  resources: I18nResourceConfig[];
  /** @description Whether resource paths use version-specific suffixes. */
  versionedSuffix: boolean;
}

/**
 * @description CRUD form event type
 * @summary Extends IBaseCustomEvent to include optional handlers for CRUD form operations.
 * This event type is used for form-related actions like create, read, update, and delete operations.
 * @template M - Model payload carried by the event; defaults to `unknown` for compatibility.
 * @interface ICrudFormEvent
 * @property {Record<string, unknown>} [handlers] - Optional handlers for form operations
 * @property {string} name - The name of the event (inherited from IBaseCustomEvent)
 * @property {string} [component] - The component that triggered the event (inherited from IBaseCustomEvent)
 * @property {unknown} [data] - The data associated with the event (inherited from IBaseCustomEvent)
 * @property {HTMLElement} [target] - The target element (inherited from IBaseCustomEvent)
 * @property {string} role - CRUD action role matching an ActionRoles value and a CrudOperationKeys value.
 * @memberOf module:lib/shared/interfaces
 */
export interface ICrudFormEvent<M = unknown> extends Omit<IBaseCustomEvent, 'data'> {
  /** @description Model data carried by this CRUD form event. */
  data?: M | Partial<M>;
  /** @description Optional single handler for this form event. */
  handler?: UIFunctionLike;
  /** @description Whether the originating component is rendered inside a modal. */
  isModalChild?: boolean;
  /** @description Named handlers available for CRUD form actions. */
  handlers?: Record<string, UIFunctionLike>;
  /** @description Primary key of the model affected by the event. */
  modelId?: PrimaryKeyType;
  /**
   * @description CRUD role that identifies the requested form action.
   * @type {string}
   */
  role: ActionRoleValue & CrudOperationKeys;
}

/**
 * @description Pagination custom event
 * @summary Event emitted by pagination components to signal page navigation.
 * Extends IBaseCustomEvent and carries a payload with the target page number and navigation direction.
 * @interface IPaginationCustomEvent
 * @property {Object} data - The pagination data payload
 * @property {number} data.page - The target page number
 * @property {'next' | 'previous'} data.direction - The navigation direction
 * @memberOf module:lib/shared/interfaces
 */
export interface IPaginationCustomEvent extends IBaseCustomEvent {
  /** @description Target page and direction requested by the pagination control. */
  data: {
    /** @description One-based page selected by the user. */
    page: number;
    /** @description Navigation direction relative to the current page. */
    direction: 'next' | 'previous';
  };
}

/**
 * @description Menu item definition
 * @summary Represents a single item in a navigation or contextual menu.
 * Includes the visible label and optional metadata such as accessibility title, target URL, icon, color,
 * child items, separator flag, active-route matching rules, and expanded state.
 * @interface IDcfMenuItem
 * @property {string} label - The visible text label for the menu item
 * @property {string} [title] - Optional accessibility title or tooltip text
 * @property {string} [url] - Optional target URL for navigation
 * @property {string} [icon] - Optional icon identifier to display with the menu item
 * @property {string} [color] - Optional color theme for the menu item
 * @property {IDcfMenuItem[]} [children] - Optional nested child menu items
 * @property {boolean} [separator] - Whether this item represents a separator or section subheading
 * @property {string[]} [activeWhen] - Optional route segment prefixes that mark this item active
 * @property {boolean} [expanded] - Whether child items are currently expanded in the UI
 * @property {boolean} [footer] - Whether this item renders in the menu footer area instead of the main list
 * @memberOf module:lib/shared/interfaces
 */
export interface IDcfMenuItem {
  /** @description Visible text or translation key for the menu item. */
  label: string;
  /** @description Optional accessible title or tooltip text. */
  title?: string;
  /** @description Optional navigation URL opened by the menu item. */
  url?: string;
  /** @description Optional icon identifier displayed beside the label. */
  icon?: string;
  /** @description Optional semantic color assigned to the item. */
  color?: string;
  /** @description Optional nested menu entries. */
  children?: IDcfMenuItem[];
  /** @description Whether the item is rendered as a section separator. */
  separator?: boolean;
  /** @description Route segment prefixes that mark the item active. */
  activeWhen?: string[];
  /** @description Whether nested menu entries are currently expanded. */
  expanded?: boolean;
  /** @description Whether the item renders inside the menu footer area. */
  footer?: boolean;
}

/**
 * @description CRUD form options configuration
 * @summary Defines the configuration options for CRUD form buttons including submit, clear,
 * delete and secondary buttons. Each button can be customized with text, icon and icon position,
 * plus the `expand`, `color` and `fill` presentation props `ngx-decaf-button` accepts. When a
 * prop is absent the button renders its owner default (submit `primary`/`solid`, clear
 * `default`/`clear`, delete `danger`/`solid` with the `common.delete` label and `trash` icon).
 * @interface ICrudFormButtons
 * @property {Object} buttons - Configuration for form action buttons
 * @property {Object} buttons.submit - Submit button configuration
 * @property {string} [buttons.submit.icon] - Optional icon for the submit button
 * @property {'start' | 'end'} [buttons.submit.iconSlot] - Position of the icon relative to text
 * @property {string} [buttons.submit.label] - Text label for the submit button
 * @property {ButtonExpand} [buttons.submit.expand] - Optional width expansion override
 * @property {ElementColor} [buttons.submit.color] - Optional color override
 * @property {ElementFill} [buttons.submit.fill] - Optional fill override
 * @property {Object} [buttons.clear] - Optional clear button configuration
 * @property {string} [buttons.clear.icon] - Optional icon for the clear button
 * @property {'start' | 'end'} [buttons.clear.iconSlot] - Position of the icon relative to text
 * @property {string} [buttons.clear.text] - Text label for the clear button
 * @property {ButtonExpand} [buttons.clear.expand] - Optional width expansion override
 * @property {ElementColor} [buttons.clear.color] - Optional color override
 * @property {ElementFill} [buttons.clear.fill] - Optional fill override
 * @property {Object} [buttons.delete] - Optional delete button configuration
 * @property {string} [buttons.delete.text] - Text label for the delete button
 * @property {string} [buttons.delete.icon] - Optional icon for the delete button
 * @property {'start' | 'end'} [buttons.delete.iconSlot] - Position of the icon relative to text
 * @property {ButtonExpand} [buttons.delete.expand] - Optional width expansion override
 * @property {ElementColor} [buttons.delete.color] - Optional color override
 * @property {ElementFill} [buttons.delete.fill] - Optional fill override
 * @property {Object} [buttons.secondary] - Optional secondary action rendered beside submit on CREATE/UPDATE
 * @property {string} [buttons.secondary.text] - Text label for the secondary action button
 * @property {string} [buttons.secondary.icon] - Optional icon for the secondary action button
 * @property {'start' | 'end'} [buttons.secondary.iconSlot] - Position of the icon relative to text
 * @property {ButtonExpand} [buttons.secondary.expand] - Optional width expansion override
 * @property {ElementColor} [buttons.secondary.color] - Optional color override
 * @property {ElementFill} [buttons.secondary.fill] - Optional fill override
 * @property {string} [buttons.secondary.event] - Event key naming the dispatched event; defaults to 'secondary'
 * @property {boolean | ((ctx: ICrudFormSecondaryContext) => boolean)} [buttons.secondary.disabled] - Static or model-dependent disable state
 * @memberOf module:lib/shared/interfaces
 */
export interface ICrudFormButtons {
  /** @description Configuration for the form's primary submit action. */
  submit: {
    /** @description Optional icon displayed in the submit button. */
    icon?: string;
    /** @description Side of the label where the icon is rendered. */
    iconSlot?: 'start' | 'end';
    /** @description Optional visible submit button label. */
    label?: string;
    /** @description Optional width expansion override; absent keeps `action() ? 'block' : 'default'`. */
    expand?: ButtonExpand;
    /** @description Optional color override; default `primary`. */
    color?: ElementColor;
    /** @description Optional fill override; default `solid`. */
    fill?: ElementFill;
  };
  /**
   * @description Optional configuration for the form's clear action.
   * @summary `true` or an object shows the clear / back button. `false` removes it, unless
   * `showCancelButton` is `true`.
   */
  // prettier-ignore
  clear?: {
    /** @description Optional icon displayed in the clear button. */
    icon?: string;
    /** @description Side of the label where the icon is rendered. */
    iconSlot?: 'start' | 'end';
    /** @description Optional visible clear button label. */
    text?: string;
    /** @description Optional width expansion override; default `default`. */
    expand?: ButtonExpand;
    /** @description Optional color override; default `default`. */
    color?: ElementColor;
    /** @description Optional fill override; default `clear`. */
    fill?: ElementFill;
  } | boolean;
  /**
   * @description Optional configuration for the delete action (READ/DELETE branch).
   * @summary Absent, the delete button renders `danger`/`solid` with the `common.delete`
   * label and the `trash` icon.
   */
  delete?: {
    /** @description Optional visible delete button label; default the `common.delete` key. */
    text?: string;
    /** @description Optional icon displayed in the delete button; default `trash`. */
    icon?: string;
    /** @description Side of the label where the icon is rendered. */
    iconSlot?: 'start' | 'end';
    /** @description Optional width expansion override; default `default`. */
    expand?: ButtonExpand;
    /** @description Optional color override; default `danger`. */
    color?: ElementColor;
    /** @description Optional fill override; default `solid`. */
    fill?: ElementFill;
  };
  /**
   * @description Optional secondary action rendered beside submit on CREATE/UPDATE.
   * @summary Clicking it dispatches a submit event named by `event` (default `secondary`)
   * through the same channel as the delete action, so an `NgxEventHandler` resolves it by key.
   * Its disabled state resolves as the runtime registry value, else `disabled` (boolean or
   * context function), else `false` — the same registry gates the submit button.
   */
  secondary?: {
    /** @description Optional visible secondary action label (a translation key or raw text). */
    text?: string;
    /** @description Optional icon displayed in the secondary action button. */
    icon?: string;
    /** @description Side of the label where the icon is rendered. */
    iconSlot?: 'start' | 'end';
    /** @description Optional width expansion override; default `default`. */
    expand?: ButtonExpand;
    /** @description Optional color override; default `primary`. */
    color?: ElementColor;
    /** @description Optional fill override; default `solid`. */
    fill?: ElementFill;
    /** @description Event key naming the dispatched submit event; default `secondary`. */
    event?: string;
    /**
     * @description Config-time disable state of the secondary action.
     * @summary `boolean` gates statically; the function form receives the current render
     * context on each evaluation. Reactivity caveat: a closure reading a mutable external
     * variable does not re-evaluate by itself — write the runtime disabled registry to
     * trigger recomputation.
     */
    disabled?: boolean | ((ctx: ICrudFormSecondaryContext) => boolean);
  };
}

/**
 * @description Render context handed to a `buttons.secondary.disabled` function.
 * @summary Carries the values the form resolves when the disable state is evaluated.
 * @interface ICrudFormSecondaryContext
 * @property {Model | undefined} model - Current model bound to the form.
 * @property {CrudOperations | undefined} operation - Current CRUD operation.
 * @property {FormGroup | undefined} formGroup - Active reactive form group (form operations only).
 * @memberOf module:lib/shared/interfaces
 */
export interface ICrudFormSecondaryContext {
  /** @description Current model bound to the form. */
  model: Model | undefined;
  /** @description Current CRUD operation of the form. */
  operation: CrudOperations | undefined;
  /** @description Active reactive form group; `undefined` for READ/DELETE operations. */
  formGroup: FormGroup | undefined;
}

/**
 * @description Options entry for a crud-form field, also accepted by `ngx-decaf-crud-field`'s `options` input.
 * @summary A ready options array, a sync or async resolver the field invokes on init and
 * re-invokes whenever a new function reference becomes its source, or a resolver whose RESULT is
 * a registered model class — the field resolves it through the model's repository
 * (`select().orderBy(updatedAt | createdAt | pk, DSC)`), defaulting the option rows to
 * `{ value: pk, text: pk }` unless an `optionsMapper` maps them. Joined by the field's `name()`
 * through the field-options registry a crud-form publishes to its render session, which takes
 * precedence over the options declared on the field itself. The same value shape is accepted
 * directly by `ngx-decaf-crud-field`'s `options` input, from a decorated model `@uielement` prop
 * (`options: () => CategoryModel`) or a template binding, with no crud-form required.
 * @typeDef CrudFormFieldOptions
 * @memberOf module:lib/shared/interfaces
 */
export type CrudFormFieldOptions =
  | InputOption[]
  | (() => InputOption[] | Promise<InputOption[]> | (new (...args: never[]) => Model));

/**
 * @description Empty list display options
 * @summary Defines the configuration for displaying an empty state in list components
 * when no data is available. Includes text, button, icon, and link settings.
 * @interface IListEmptyOptions
 * @property {string} title - Title text or translation key for empty state
 * @property {string} subtitle - Subtitle text or translation key for empty state
 * @property {boolean} showButton - Whether to show an action button in empty state
 * @property {string} buttonText - Button text or translation key
 * @property {string} link - Navigation link for the button
 * @property {string} icon - Icon identifier for the empty state
 * @memberOf module:lib/shared/interfaces
 */
export interface IListEmptyOptions {
  /** @description Heading or translation key displayed for an empty list. */
  title: string;
  /** @description Supporting text or translation key displayed beneath the heading. */
  subtitle: string;
  /** @description Whether the empty state includes its action button. */
  showButton: boolean;
  /** @description Visible action button label or translation key. */
  buttonText: string;
  /** @description Navigation target associated with the action button. */
  link: string;
  /** @description Icon identifier displayed in the empty state. */
  icon: string;
}

/**
 * @description Event emitted when the viewport/window size changes.
 * @summary Provides the new width and height in pixels for responsive handlers.
 *
 * Typical usage: subscribed by UI layout services or components to react to
 * window resizing and adjust layouts or trigger reflows.
 *
 * @example
 * const e: IWindowResizeEvent = { width: window.innerWidth, height: window.innerHeight };
 */
export interface IWindowResizeEvent {
  /** @description The new width of the window (`innerWidth`) in pixels. */
  width: number;
  /** @description The new height of the window (`innerHeight`) in pixels. */
  height: number;
}

/**
 * @description Error information associated with a failed file upload.
 * @summary Identifies the file and preserves its optional size together with the failure message.
 * @interface IFileUploadError
 * @memberOf module:lib/shared/interfaces
 */
export interface IFileUploadError {
  /** @description File name associated with the failed upload. */
  name: string;
  /** @description File size in bytes, when available. */
  size?: number;
  /** @description Human-readable upload failure message. */
  error: string;
}

/**
 * @description Navigation tab item configuration.
 * @summary Defines optional display, navigation and value metadata used to render a tab.
 * @interface ITabItem
 * @memberOf module:lib/shared/interfaces
 */
export interface ITabItem {
  /** @description Visible tab title. */
  title?: string;
  /** @description Optional supporting text for the tab. */
  description?: string;
  /** @description Optional navigation URL associated with the tab. */
  url?: string;
  /** @description Optional application value represented by the tab. */
  value?: string;
  /** @description Optional icon identifier shown with the tab title. */
  icon?: string;
}

/**
 * @description Resolved repository and model metadata.
 * @summary Groups the repository, model identity and primary-key information returned by model resolution helpers.
 * @template M - Model type represented by the repository.
 * @interface IRepositoryModelProps
 * @memberOf module:lib/shared/interfaces
 */
export interface IRepositoryModelProps<M extends Model> {
  /** @description Repository used to access the model records. */
  repository: DecafRepository<M>;
  /** @description Resolved model instance. */
  model: M;
  /** @description Registered model name, when available. */
  modelName?: string;
  /** @description Primary-key field name. */
  pk: string;
  /** @description Primitive type name used by the primary key. */
  pkType: string;
}

/**
 * @description Repository context for a layout and its child models.
 * @summary Holds the active model context plus the resolved model collection used by layout components.
 * @interface ILayoutModelContext
 * @memberOf module:lib/shared/interfaces
 */
export interface ILayoutModelContext {
  /** @description Active repository context and layout data. */
  context: IRepositoryModelProps<Model> & { data: KeyValue };
  /** @description Resolved model metadata for child components. */
  models: IRepositoryModelProps<Model>[];
}

/**
 * @description Configuration object for the {@link DcfTooltipDirective} directive.
 * @summary Defines the shape of the options accepted by the `[ngx-decaf-tooltip]` attribute
 * selector. Controls the tooltip text content, whether visible text should be truncated,
 * the character limit for truncation, and the trailing string appended after a cut.
 * @property {string} text - The full text to display inside the tooltip and, when truncated,
 * the source for the truncated visible content.
 * @property {boolean} [truncate] - When `true`, the host element's inner text is replaced with
 * a truncated version. Defaults to `false`.
 * @property {number} [limit] - Maximum number of characters before truncation occurs.
 * Defaults to `30`.
 * @property {string} [trail] - String appended at the end of the truncated text.
 * Defaults to `'...'`.
 * @property {TooltipColor} [color] - Semantic palette applied to the tooltip surface, following
 * the badge `light` fill treatment. Defaults to `'dark'`.
 * @interface TooltipConfig
 * @memberOf module:DcfTooltipDirective
 */
export interface ITooltipConfig {
  /** @description Text displayed by the tooltip and used as the truncation source. */
  text: string;
  /** @description Whether visible host text is truncated to the configured limit. */
  truncate?: boolean;
  /** @description Maximum visible character count before truncation. */
  limit?: number;
  /** @description Trailing text appended to a truncated value. */
  trail?: string;
  /** @description Tooltip placement relative to the host element. */
  position?: 'top' | 'bottom' | 'over';
  /** @description Semantic surface color used by the tooltip. */
  color?: TooltipColor;
}

/**
 * @description Payload emitted for repository observable notifications.
 * @summary Describes the model source, operation type, identifier values, and context arguments
 * associated with a repository event.
 * @property {Constructor<Model> | string} table - Model constructor or table name tied to the event.
 * @property {AllOperationKeys} event - Operation that triggered the notification.
 * @property {EventIds} id - Identifier values for the affected record(s).
 * @property {ContextualArgs<ContextOf<Repo<Model>>>} args - Repository context arguments captured
 * when the event was raised.
 * @interface ObservableEvent
 */
export interface IObservableEvent {
  /** @description Model constructor or table identifier associated with the notification. */
  table: Constructor<Model> | string;
  /** @description Repository operation that raised the notification. */
  event: AllOperationKeys;
  /** @description Identifier value or values for the affected record. */
  id: EventIds;
  /** @description Repository context arguments captured when the event was emitted. */
  args: ContextualArgs<ContextOf<Repo<Model>>>;
}
