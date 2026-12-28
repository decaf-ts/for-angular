/**
 * @module lib/shared/constants
 * @description Shared injection tokens, UI constants, enum values and default option objects.
 * @summary Exposes stable tokens and names used to configure adapters, model transaction
 * handlers, forms, navigation, components, validation and internationalization.
 */
import { InjectionToken } from '@angular/core';
import { CrudOperations, OperationKeys } from '@decaf-ts/db-decorators';
import type { Constructor } from '@decaf-ts/decoration';
import type { Model } from '@decaf-ts/decorator-validation';
import { DEFAULT_PATTERNS, VALIDATION_PARENT_KEY, ValidationKeys } from '@decaf-ts/decorator-validation';
import type { DecafSpinnerOptions, DecafToastOptions } from '@decaf-ts/ui-decorators';
import { LayoutGridGaps } from '@decaf-ts/ui-decorators';
import { ModalOptions } from '@ionic/angular';
import type { DecafEnvConfig } from '../engine/types';
import type { NgxTransactionHandler } from '../handlers/NgxTransactionHandler';
import type { I18nToken, ICrudFormButtons, IDecafMenuConfig, IListEmptyOptions } from './interfaces';
import type { DecafRepositoryAdapter } from './types';

export const ComponentKeys = {
  title: 'title',
};

/**
 * @description Maps breakpoint size names to their short suffixes.
 * @summary Provides the Tailwind-style suffix used when composing responsive class names from
 * the library's named breakpoint sizes.
 * @property {string} xsmall - Extra-small breakpoint suffix.
 * @property {string} small - Small breakpoint suffix.
 * @property {string} medium - Medium breakpoint suffix.
 * @property {string} large - Large breakpoint suffix.
 * @property {string} xlarge - Extra-large breakpoint suffix.
 * @const ShortBreakpointsSufix
 * @memberOf module:lib/shared/constants
 */
export const ShortBreakpointsSufix: Readonly<Record<string, string>> = {
  xsmall: 'xs',
  small: 'sm',
  medium: 'md',
  large: 'lg',
  xlarge: 'xl',
};

/**
 * @description Window key used to expose the active database-adapter flavour.
 * @summary Provides a small pre-bootstrap fallback for code that cannot resolve Angular's
 * database-adapter injection token yet.
 * @const DB_ADAPTER_FLAVOUR_TOKEN
 * @memberOf module:lib/shared/constants
 */
export const DB_ADAPTER_FLAVOUR_TOKEN = 'DbAdapterFlavour';

/**
 * @description Regular expressions used by built-in type validators.
 * @summary Maps password, email and URL validation keys to the Decaf validation patterns applied
 * when a form field resolves to one of those semantic types.
 * @property {RegExp} password - Password pattern requiring the configured character categories.
 * @property {RegExp} email - Standard email-address pattern supplied by Decaf validation.
 * @property {RegExp} url - Standard URL pattern supplied by Decaf validation.
 * @const patternValidators
 * @memberOf module:lib/shared/constants
 */
export const patternValidators: Record<string, RegExp> = {
  [ValidationKeys.PASSWORD]: DEFAULT_PATTERNS.PASSWORD.CHAR8_ONE_OF_EACH,
  [ValidationKeys.EMAIL]: DEFAULT_PATTERNS.EMAIL,
  [ValidationKeys.URL]: DEFAULT_PATTERNS.URL,
};

/**
 * @description Injection token for registering the database adapter provider.
 * @summary Used to inject the database adapter instance that implements DecafRepositoryAdapter.
 * This token allows the framework to locate and use the application's specific database implementation.
 * @const {InjectionToken<DecafRepositoryAdapter>}
 * @memberOf module:lib/shared/constants
 */
export const DB_ADAPTER_PROVIDER_TOKEN = new InjectionToken<DecafRepositoryAdapter>('DB_ADAPTER_PROVIDER_TOKEN');
/**
 * @description Injection token for the root path of locale translation files.
 * @summary Used to configure the base path where i18n translation files are located.
 * This allows the translation loader to locate JSON files for different languages.
 * @const {InjectionToken<string>}
 * @memberOf module:lib/shared/constants
 * @example
 * // Typical usage when providing the token
 * { provide: LOCALE_ROOT_TOKEN, useValue: './assets/i18n/' }
 */
export const LOCALE_ROOT_TOKEN = new InjectionToken<string>('LOCALE_ROOT_TOKEN');

/* Generic token for injecting on class constructors */
/**
 * @description Generic injection token for providing arbitrary values to constructors.
 * @summary Used to inject classes, strings, or any other value into component or service constructors.
 * This is a flexible token that can be used to provide any type of dependency when more specific
 * tokens are not appropriate. The actual type and purpose of the injected value is determined by
 * the provider configuration.
 * @const {InjectionToken<unknown>}
 * @memberOf module:lib/shared/constants
 * @example
 * // Inject a string value
 * { provide: CPTKN, useValue: 'some-config-value' }
 *
 * // Inject a class
 * { provide: CPTKN, useClass: MyService }
 *
 * // Inject any arbitrary value
 * { provide: CPTKN, useValue: { key: 'value', data: [1, 2, 3] } }
 */
export const CPTKN = new InjectionToken<unknown>('CPTKN', {
  providedIn: 'root',
  factory: () => '',
});

/**
 * @description Injection token for i18n resource configuration.
 * @summary Used to provide configuration for internationalization resources, including
 * translation file locations and supported languages. This token configures how the
 * application loads and manages translation resources.
 * @const {InjectionToken<I18nToken>}
 * @memberOf module:lib/shared/constants
 */
export const I18N_CONFIG_TOKEN = new InjectionToken<I18nToken>('I18N_CONFIG_TOKEN');

/**
 * @description Local storage key under which the language toggle persists the active language.
 * @summary Read back by {@link provideDecafI18nConfig} at bootstrap to restore the last
 * selected language across reloads.
 * @const {string}
 * @memberOf module:lib/shared/constants
 */
export const DCF_LANG_STORAGE_KEY = 'dcf-lang';

/**
 * @description Default options for empty list state display.
 * @summary Provides default configuration for displaying empty state in list components
 * when no data is available. Includes default text for title and subtitle, icon name,
 * button text and visibility settings. These defaults can be overridden by individual
 * list component implementations to customize the empty state presentation.
 * @type {IListEmptyOptions}
 * @property {string} title - Default translation key for empty list title
 * @property {string} subtitle - Default translation key for empty list subtitle
 * @property {boolean} showButton - Whether to show action button in empty state
 * @property {string} icon - Default Ionic icon name for empty state
 * @property {string} buttonText - Default translation key for button text
 * @property {string} link - Default navigation link (empty string)
 * @const DefaultListEmptyOptions
 * @memberOf module:lib/shared/constants
 */
export const DefaultListEmptyOptions: IListEmptyOptions = {
  title: 'empty.title',
  subtitle: 'empty.subtitle',
  showButton: true,
  icon: 'ti-folder-open',
  buttonText: 'component.list.empty.create',
  link: '',
} as const;

/**
 * @description Default Ionic modal presentation options.
 * @summary Supplies the baseline behavior used when library components open a modal.
 * @property {string} component - Component identifier or selector for the modal content.
 * @property {boolean} showBackdrop - Whether the modal backdrop is visible.
 * @property {boolean} backdropDismiss - Whether backdrop interaction dismisses the modal.
 * @property {boolean} animated - Whether modal transitions are animated.
 * @property {boolean} canDismiss - Whether the modal can be dismissed.
 * @property {boolean} showBackdropTapClose - Whether backdrop taps close the modal.
 * @property {boolean} focusTrap - Whether focus remains trapped inside the modal.
 * @const DefaultModalOptions
 * @memberOf module:lib/shared/constants
 */
export const DefaultModalOptions = {
  component: '',
  showBackdrop: true,
  backdropDismiss: false,
  animated: true,
  canDismiss: true,
  showBackdropTapClose: true,
  focusTrap: true,
} as ModalOptions;

export { ActionRoles } from '../engine/uidecorators/constants';

/**
 * @description Runtime list of the supported CRUD operation roles.
 * @summary Mirrors the `CrudOperations` union (a type-only construct) so consumers can tell CRUD
 * operation keys from other role values such as `confirm` or `close`.
 * @const CrudOperationRoles
 * @memberOf module:lib/shared/constants
 */
export const CrudOperationRoles = [
  OperationKeys.CREATE,
  OperationKeys.READ,
  OperationKeys.UPDATE,
  OperationKeys.DELETE,
] as CrudOperations[];

export { WindowColorSchemes } from '@decaf-ts/ui-decorators';

/**
 * @description Standard list-item display positions.
 * @summary Names the model fields that list components can render in their item layout.
 * @property {string} uid - Unique identifier position.
 * @property {string} title - Title position.
 * @property {string} description - Description position.
 * @property {string} info - Main information position.
 * @property {string} subinfo - Secondary information position.
 * @const ListItemPositions
 * @memberOf module:lib/shared/constants
 */
export const ListItemPositions = {
  uid: 'uid',
  title: 'title',
  description: 'description',
  info: 'info',
  subinfo: 'subinfo',
} as const;

/**
 * @description Angular engine key constants.
 * @summary Contains key strings used by the Angular rendering engine for reflection,
 * dynamic component creation, and other engine operations. These constants provide
 * consistent naming for metadata keys, DOM attributes, and component identification
 * throughout the rendering system.
 * @typedef {Object} AngularEngineKeys
 * @property {string} REFLECT - Prefix for reflection metadata keys
 * @property {string} DYNAMIC - Key for dynamic component identification
 * @property {string} ANNOTATIONS - Key for component annotations
 * @property {string} ECMP - Key for embedded components
 * @property {string} NG_REFLECT - Prefix for Angular reflection attributes
 * @property {string} RENDERED - Prefix for rendered component markers
 * @property {string} MAPPER - Key for property mappers
 * @property {string} CHILDREN - Key for child components
 * @property {string} LISTABLE - Key for listable components
 * @property {string} RENDER - Key for renderable components
 * @property {string} RENDERED_ID - Template for rendered component IDs
 * @property {string} PARENT - Key for comparison decorators and validators
 * @property {string} VALIDATION_PARENT_KEY - Key for validation parent reference
 * @property {string} FLAVOUR - Identifier for the Angular engine flavor
 * @const AngularEngineKeys
 * @memberOf module:lib/shared/constants
 */
export const AngularEngineKeys = {
  REFLECT: `angular`,
  DYNAMIC: 'dynamic-component',
  ANNOTATIONS: '__annotations__',
  ECMP: 'ecmp',
  NG_REFLECT: 'ng-reflect-',
  RENDERED: 'rendered-as-',
  MAPPER: 'mapper',
  CHILDREN: 'children',
  ERRORS: 'errors',
  LISTABLE: 'listable',
  RENDER: 'render',
  RENDERED_ID: 'rendered-as-{0}',
  PARENT: '_parent',
  VALIDATION_PARENT_KEY: VALIDATION_PARENT_KEY,
  FLAVOUR: 'angular',
  LOADED: 'engineLoaded',
  DARK_PALETTE_CLASS: 'dcf-palette-dark',
} as const;

/**
 * @description Route direction constants.
 * @summary Defines the possible navigation directions in the application.
 * Used for controlling navigation flow and animation directions during route transitions.
 * These constants help maintain consistent navigation behavior throughout the app.
 * @enum {string}
 * @readonly
 * @property {string} BACK - Navigate back to the previous page
 * @property {string} FORWARD - Navigate forward to the next page
 * @property {string} ROOT - Navigate to the root/home page
 * @memberOf module:lib/shared/constants
 */
export enum RouteDirections {
  BACK = 'back',
  FORWARD = 'forward',
  ROOT = 'root',
}

/**
 * @description Component tag name constants.
 * @summary Defines the custom HTML tag names for specialized components used in the application.
 * These tag names are registered with Angular and used for component rendering and identification.
 * Each constant represents the selector for a specific custom component type.
 * @enum {string}
 * @readonly
 * @property {string} LIST - Tag name for the list container component
 * @property {string} LIST_ITEM - Tag name for list item component
 * @property {string} LIST_INFINITE - Tag name for infinite scrolling list component
 * @property {string} LIST_PAGINATED - Tag name for paginated list component
 * @property {string} CRUD_FIELD - Tag name for CRUD form field component
 * @property {string} LAYOUT_COMPONENT - Tag name for layout container component
 * @memberOf module:lib/shared/constants
 */
export enum ComponentsTagNames {
  LIST = 'ngx-decaf-list',
  LIST_ITEM = 'ngx-decaf-list-item',
  LIST_INFINITE = 'ngx-decaf-list-infinite',
  LIST_PAGINATED = 'ngx-decaf-list-paginated',
  CRUD_FIELD = 'ngx-decaf-crud-field',
  LAYOUT_COMPONENT = 'ngx-decaf-layout',
}

/**
 * @description Base component property name constants.
 * @summary Defines the standard property names used by base components throughout the application.
 * These constants ensure consistent property naming across components and facilitate
 * property access, validation, and data binding. Used primarily for component input
 * properties and change detection.
 * @enum {string}
 * @readonly
 * @property {string} MODEL - Property name for the component's data model
 * @property {string} LOCALE - Property name for localization settings
 * @property {string} LOCALE_ROOT - Property name for the locale root identifier
 * @property {string} PK - Property name for primary key
 * @property {string} ITEMS - Property name for collection items
 * @property {string} ROUTE - Property name for routing information
 * @property {string} OPERATIONS - Property name for available operations
 * @property {string} UID - Property name for unique identifier
 * @property {string} TRANSLATABLE - Property name for translation flag
 * @property {string} MAPPER - Property name for property mapper
 * @property {string} INITIALIZED - Property name for initialization state
 * @property {string} COMPONENT_NAME - Property name for component identifier
 * @property {string} PARENT_FORM - Property name for parent component reference
 * @property {string} FORM_GROUP_COMPONENT_PROPS - Property name for form group component properties
 * @memberOf module:lib/shared/constants
 */
export enum BaseComponentProps {
  MODEL_ID = 'modelId',
  MODEL = 'model',
  HANDLERS = 'handlers',
  LOCALE = 'locale',
  LOCALE_ROOT = 'locale_root',
  PK = 'pk',
  ITEMS = 'items',
  ROUTE = 'route',
  OPERATION = 'operation',
  OPERATIONS = 'operations',
  UID = 'uid',
  TRANSLATABLE = 'translatable',
  MAPPER = 'mapper',
  INITIALIZED = 'initialized',
  COMPONENT_NAME = 'componentName',
  PARENT_FORM = 'parentForm',
  FORM_GROUP_COMPONENT_PROPS = 'componentProps',
}

/**
 * @description List component type constants.
 * @summary Defines the available types for list components, determining their
 * pagination and scrolling behavior. Used to configure list rendering strategies.
 * @enum {string}
 * @readonly
 * @property {string} INFINITE - Infinite scroll list type
 * @property {string} PAGINATED - Paginated list type with page navigation
 * @memberOf module:lib/shared/constants
 */
export enum ListComponentsTypes {
  INFINITE = 'infinite',
  PAGINATED = 'paginated',
}

/**
 * @description CSS class name constants.
 * @summary Contains predefined CSS class names used for consistent styling
 * across components. These constants help maintain a unified visual language
 * and make it easier to apply standard styles.
 * @typedef {Object} CssClasses
 * @property {string} BUTTONS_CONTAINER - CSS class for button container elements
 * @const CssClasses
 * @memberOf module:lib/shared/constants
 */
export const CssClasses = {
  BUTTONS_CONTAINER: 'buttons-container',
};

/**
 * @description Default options for reactive CRUD forms.
 * @summary Provides default configuration for form buttons in CRUD operations.
 * Includes default text labels for submit and clear buttons, which can be
 * overridden by individual form implementations.
 * @type {ICrudFormButtons}
 * @property {Object} buttons - Configuration for form action buttons
 * @property {Object} buttons.submit - Submit button configuration
 * @property {string} buttons.submit.label - Default text for submit button
 * @property {Object} buttons.clear - Clear button configuration
 * @property {string} buttons.clear.text - Default text for clear button
 * @const DefaultFormButtonsOptions
 * @memberOf module:lib/shared/constants
 */
export const DefaultFormButtonsOptions: ICrudFormButtons = {
  submit: {
    label: 'Submit',
  },
  clear: {
    text: 'Clear',
  },
};

/**
 * @description Gap values accepted by the `gap` input of the form components.
 * @summary Extends the ui-decorators `LayoutGridGaps` (`small`, `medium`, `large`) with the form
 * vocabulary: `default` is the base grid gutter with no modifier class and `none` collapses the
 * grid (no gutter, no row gap). Used by the crud form, the fieldset edit layout and the crud
 * wizard; settable as an input or through model props (`@uimodel`, `@uilayout`, `@uichild`).
 * @property {string} default - Base `dcf-grid` gutter (grid.scss default, with its xl step).
 * @property {string} small - `dcf-grid-small`.
 * @property {string} medium - `dcf-grid-medium` (the default of the form components).
 * @property {string} large - `dcf-grid-large`.
 * @property {string} none - `dcf-grid-collapse`: no spacing at all.
 * @const FormLayoutGaps
 * @memberOf module:lib/shared/constants
 */
export const FormLayoutGaps = {
  default: 'default',
  small: LayoutGridGaps.small,
  medium: LayoutGridGaps.medium,
  large: LayoutGridGaps.large,
  none: 'none',
} as const;

/**
 * @description Gap a form component uses when its `gap` input and model props declare none.
 * @const FORM_LAYOUT_GAP
 * @memberOf module:lib/shared/constants
 */
export const FORM_LAYOUT_GAP = FormLayoutGaps.medium;

/**
 * @description Grid gap preset (`dcf-grid-<gap>`, grid.scss) handed to the layout per form gap.
 * @summary `default` maps to `LayoutGridGaps.none` (empty: no modifier, base gutter) and `none`
 * to `collapse`. The row gap between wrapped fields of the same grid is the component's
 * `layoutRowGap` theme slot keyed by the same value.
 * @const FORM_LAYOUT_GRID_GAPS
 * @memberOf module:lib/shared/constants
 */
export const FORM_LAYOUT_GRID_GAPS = {
  default: LayoutGridGaps.none,
  small: LayoutGridGaps.small,
  medium: LayoutGridGaps.medium,
  large: LayoutGridGaps.large,
  none: LayoutGridGaps.collapse,
} as const;

/**
 * @description Mapping of select field interface types used in Ionic components.
 * @summary Provides a set of supported select interface types for Ionic select fields,
 * mapping human-readable keys to their corresponding `SelectInterface` string values.
 * This allows for consistent usage and reference of select interface types throughout the application.
 * @property {string} PopOver - Represents the 'popover' select interface.
 * @property {string} Alert - Represents the 'alert' select interface.
 * @property {string} ActionSheet - Represents the 'action-sheet' select interface.
 * @property {string} modal - Represents the 'modal' select interface.
 * @const SelectFieldInterfaces
 * @memberOf module:lib/shared/constants
 */
export const SelectFieldInterfaces = {
  POPOVER: 'popover',
  ALERT: 'alert',
  ACTION_SHEET: 'action-sheet',
  MODAL: 'modal',
} as const;

/**
 * @description Maps HTTP status codes to translation keys.
 * @summary Provides the i18n lookup key for each supported error code so the UI can render localized
 * error messages consistently across the application.
 * @const ErrorCodesTranslationKeys
 * @memberOf module:lib/shared/constants
 */
export const ErrorCodesTranslationKeys: Record<string, string> = {
  '400': 'errors.bad_request',
  '401': 'errors.unauthorized',
  '403': 'errors.forbidden',
  '404': 'errors.not_found',
  '405': 'errors.method_not_allowed',
  '408': 'errors.request_timeout',
  '409': 'errors.conflict',
  '410': 'errors.gone',
  '413': 'errors.payload_too_large',
  '429': 'errors.too_many_requests',
  '500': 'errors.internal_server_error',
  '501': 'errors.not_implemented',
  '502': 'errors.bad_gateway',
  '503': 'errors.service_unavailable',
  '504': 'errors.gateway_timeout',
  '505': 'errors.http_version_not_supported',
} as const;

/**
 * @description Standardized validation error identifiers for input components.
 * @summary Defines the internal error keys used by input controls when reporting validation failures.
 * @const InputComponentErrors
 * @memberOf module:lib/shared/constants
 */
export const InputComponentErrors = {
  notAllowed: 'not_allowed',
  maxSize: 'max_size',
} as const;

/**
 * @description HTTP method constants.
 * @summary Provides the HTTP verbs supported by library request helpers.
 * @property {string} GET - Read resource method.
 * @property {string} POST - Create resource method.
 * @property {string} PUT - Replace resource method.
 * @property {string} PATCH - Partially update resource method.
 * @property {string} DELETE - Delete resource method.
 * @const HTTPMethods
 * @memberOf module:lib/shared/constants
 */
export const HTTPMethods = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
} as const;

/**
 * @description Injection token for default menu configuration.
 * @summary Used to provide global menu handlers (build, filter, refresh) to {@link DcfShellComponent}.
 * @const {InjectionToken<MenuConfig>} DECAF_MENU_CONFIG
 * @memberOf module:lib/shared/constants
 */
export const DECAF_MENU_CONFIG = new InjectionToken<IDecafMenuConfig>('DECAF_MENU_CONFIG');

/**
 * @description Injection token for the application environment.
 * @summary Provided by {@link provideDecafEnvironment} with the very object it receives, so
 * library components read the configuration by injection instead of from `window.ENV`.
 * Inject it as optional: an application, test or story may not provide it.
 * @const {InjectionToken<DecafEnvConfig>} DECAF_ENVIRONMENT
 * @memberOf module:lib/shared/constants
 */
export const DECAF_ENVIRONMENT = new InjectionToken<DecafEnvConfig>('DECAF_ENVIRONMENT');

/**
 * @description Injection token for the application-wide model transaction handler class.
 * @summary Holds an application-provided class extending `NgxTransactionHandler`; each model
 * directive constructs its own handler instance with itself as host.
 * @const {InjectionToken<Constructor<NgxTransactionHandler<Model>>>}
 * @memberOf module:lib/shared/constants
 */
export const DECAF_MODEL_TRANSACTION_HANDLER = new InjectionToken<Constructor<NgxTransactionHandler<Model>>>(
  'DECAF_MODEL_TRANSACTION_HANDLER'
);

/**
 * @description Baseline loading overlay settings merged before any caller override.
 * @summary Defines the default message, spinner design, classes and backdrop behavior for the
 * shared loading overlay.
 * @const DEFAULT_SPINNER_OPTIONS
 * @type {DecafSpinnerOptions}
 * @memberOf module:lib/shared/constants
 */
export const DEFAULT_SPINNER_OPTIONS: DecafSpinnerOptions = {
  cssClass: 'decaf-loading',
  duration: undefined,
  message: 'Loading...',
  spinner: 'crescent',
  backdropDismiss: false,
  showBackdrop: true,
  animated: true,
};

/**
 * @description Baseline toast settings merged before any caller override.
 * @summary Defines the default duration, position and animation behavior for created toasts.
 * @const DEFAULT_TOAST_OPTIONS
 * @type {Partial<DecafToastOptions>}
 * @memberOf module:lib/shared/constants
 */
export const DEFAULT_TOAST_OPTIONS: Partial<DecafToastOptions> = {
  duration: 3000,
  position: 'top',
  animated: true,
};

/**
 * @description Text color classes shared by every disabled form control.
 * @summary Uses `gray-600` in light and `gray-400` in dark, the pair that reaches 4.5:1 over the
 * disabled surface (`gray-100` light, `gray-800` dark) and over the page surface. The `!`
 * suffix is intentional: the field base classes carry `dark:text-white/90` and
 * `placeholder:text-gray-500`, and the disabled text must win over them.
 * @const DISABLED_TEXT_CLASSES
 * @type {string}
 * @memberOf module:lib/shared/constants
 */
export const DISABLED_TEXT_CLASSES =
  'text-gray-600! placeholder:text-gray-600! dark:text-gray-400! dark:placeholder:text-gray-400!';

/**
 * @description Surface, border, cursor and text classes of a disabled form field.
 * @summary Replaces the previous whole-field opacity so disabled values keep 4.5:1 contrast:
 * `gray-100` surface and `gray-300` border in light, `gray-800` surface and `gray-700` border in
 * dark, plus {@link DISABLED_TEXT_CLASSES}.
 * @const DISABLED_FIELD_CLASSES
 * @type {string}
 * @memberOf module:lib/shared/constants
 */
export const DISABLED_FIELD_CLASSES = `cursor-not-allowed bg-gray-100 border-gray-300 dark:bg-gray-800 dark:border-gray-700 ${DISABLED_TEXT_CLASSES}`;
