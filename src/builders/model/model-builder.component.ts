/**
 * @module builders/model/model-builder.component
 * @description Interactive Decaf model builder component module.
 * @summary Exposes {@link DcfModelBuilderComponent}, a panel that assembles a Decaf model at
 * runtime: model-level settings (name, description, `uimodel`/`uilayout`/`uilistmodel` tags) and a
 * property list where each entry configures validators, `@uielement`, `@uilayoutprop`, `@uiorder`,
 * `@hideOn`, the `pk()` primary-key decorator and `@uilistprop`. Building runs the decorated
 * `ModelBuilder` pipeline and can render the resulting model live through the unified renderer.
 *
 * @link {@link DcfModelBuilderComponent}
 */

import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  afterNextRender,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { pk } from '@decaf-ts/core';
import { DBKeys, OperationKeys } from '@decaf-ts/db-decorators';
import type { ModelConstructor } from '@decaf-ts/decorator-validation';
import { Model, ModelBuilder } from '@decaf-ts/decorator-validation';
import { DecorationKeys, Metadata, description, metadata, uses } from '@decaf-ts/decoration';
import type { Constructor } from '@decaf-ts/decoration';
import {
  hideOn,
  UIKeys,
  uichild,
  uielement,
  uilayout,
  uilayoutprop,
  uilistmodel,
  uilistprop,
  uimodel,
  uiorder,
} from '@decaf-ts/ui-decorators';
import { IonReorder, IonReorderGroup, ItemReorderEventDetail } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import {
  CPTKN,
  DcfAddPropertiesComponent,
  DcfBaseDirective,
  DcfButtonComponent,
  DcfCheckboxComponent,
  DcfCrudFieldComponent,
  DcfCrudFormComponent,
  DcfCrudWizardComponent,
  DcfFieldsetComponent,
  DcfFileUploadComponent,
  DcfIconComponent,
  DcfInputFieldComponent,
  DcfListComponent,
  DcfRendererComponent,
  DcfSearchbarComponent,
  DcfSelectComponent,
  DcfTableComponent,
  DcfTextAreaComponent,
  Dynamic,
  mergeTheme,
  provideDecafDynamicComponents,
} from '@decaf-ts/for-angular';
import type { SelectOption } from '@decaf-ts/for-angular';
import type { CrudOperationKeys, UIListItemPosition } from '@decaf-ts/ui-decorators';
import type {
  IModelBuilderTheme,
  ModelBuilderDefinitionState,
  ModelConfig,
  PropType,
  PropertyConfig,
  RenderComponentExtra,
  UIElementConfig,
  UILayoutConfig,
  ValidatorConfig,
} from './theme';
import {
  COMPONENT_TAGS,
  DEFAULT_MODEL_CONFIG,
  DEFAULT_UICHILD,
  DEFAULT_UI,
  DEFAULT_VALIDATORS,
  HIDE_ON_OPS,
  INPUT_TYPES,
  LIST_ITEM_PROPS,
  MAX_PROPERTIES,
  MODEL_BUILDER_PARENT,
  RENDER_COMPONENTS,
  clearMetadata,
  makeProperty,
  mergeModelMetadata,
  modelBuilderTheme,
  parseOptions,
  resolveInputType,
  resolveTag,
} from './theme';
import { ModelBuilderBlacklist } from './theme';
import type { InnerModelErrors, ModelBuilderBlacklistKey, UiChildConfig } from './theme';

/**
 * @description Interactive builder that assembles a Decaf model from editable settings.
 * @summary Mirrors the upstream for-angular model builder: model-level settings drive the
 * class-level decorators, each property configures its validators and UI decorators, and the
 * build step runs the `ModelBuilder` pipeline to produce a live model instance. With the
 * `preview` input enabled, the built model renders through the unified renderer in CREATE mode.
 * @class DcfModelBuilderComponent
 * @extends {DcfBaseDirective}
 * @memberOf module:builders/model/model-builder.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-model-builder',
  standalone: true,
  imports: [
    NgClass,
    TranslatePipe,
    IonReorder,
    IonReorderGroup,
    DcfAddPropertiesComponent,
    DcfModelBuilderComponent,
    DcfButtonComponent,
    DcfIconComponent,
    DcfInputFieldComponent,
    DcfSelectComponent,
    DcfCheckboxComponent,
    DcfTextAreaComponent,
    DcfRendererComponent,
  ],
  templateUrl: './model-builder.component.html',
  styleUrl: './model-builder.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      // Nested builders resolve their parent builder through DI (skipSelf); an ancestor-tag walk
      // would misclassify the builder rendered inside the diagrams host wrapper.
      provide: MODEL_BUILDER_PARENT,
      useExisting: forwardRef(() => DcfModelBuilderComponent),
    },
    {
      // Every built-in tag the builder can render (model renderTag plus the property
      // component catalog) must be registered with the rendering engine before the
      // built model reaches the preview renderer.
      provide: CPTKN,
      useValue: provideDecafDynamicComponents(
        DcfCrudFormComponent,
        DcfCrudFieldComponent,
        DcfCrudWizardComponent,
        DcfFileUploadComponent,
        DcfSearchbarComponent,
        DcfTableComponent,
        DcfListComponent,
        DcfFieldsetComponent
      ),
    },
  ],
})
export class DcfModelBuilderComponent extends DcfBaseDirective {
  /**
   * @description Template class slots of the model builder component.
   * @summary Carries the theme map consumed by the template.
   *
   * @type {IModelBuilderTheme}
   * @memberOf DcfModelBuilderComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IModelBuilderTheme>>}
   */
  readonly theme = input<Partial<IModelBuilderTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IModelBuilderTheme>}
   */
  protected readonly resolvedTheme = computed<IModelBuilderTheme>(() =>
    mergeTheme<IModelBuilderTheme>(modelBuilderTheme, this.theme())
  );

  /**
   * @description Whether the live preview panel is rendered beside the builder.
   * @summary When enabled, the built model instance renders through the unified renderer.
   * Exposed as the `preview` input through its alias; the member is named `previewEnabled`
   * because the `DecafComponent` base declares a `preview()` method.
   */
  // eslint-disable-next-line @angular-eslint/no-input-rename -- `preview` is the documented template binding and predates the `DecafComponent.preview()` method.
  readonly previewEnabled = input<boolean>(true, { alias: 'preview' });

  /**
   * @description Flavour registered on the built model class through `uses()`.
   * @summary Empty by default (no flavour decoration); when set, the built class joins that
   * adapter flavour's registry.
   */
  readonly flavour = input<string>('');

  /**
   * @description Builder sections the host hides.
   * @summary Keys come from {@link ModelBuilderBlacklist} (the decorator names); a hidden
   * section stays in the DOM (`hidden` attribute) with its translated labels intact.
   */
  readonly blacklist = input<ModelBuilderBlacklistKey[]>([]);

  /**
   * @description External model class the editor loads its configuration from.
   * @summary When set, the builder populates the model settings and every property from the
   * class metadata; the constructor takes priority over {@link DcfModelBuilderComponent.inputModel}.
   */
  readonly inputModelConstructor = input<Constructor<Model> | undefined>(undefined);

  /**
   * @description External model instance the editor loads its configuration from.
   * @summary Used when no {@link DcfModelBuilderComponent.inputModelConstructor} is set; the
   * same instance is not re-loaded (user edits survive), a NEW instance replaces the editor.
   */
  readonly inputModel = input<Model | null>(null);

  /**
   * @description Whether the builder edits the structured-output definition consumed by the graph editor.
   * @summary Off by default, keeping the builder outside the workflow editor unchanged. When on,
   * a successful build emits the authored model settings and properties beside `model`, so a
   * graph node reopened with the emitted value shows the same definition again.
   */
  readonly structuredOutputMode = input<boolean>(false);

  /**
   * @description Persisted structured-output definition to preload into the editor.
   * @summary Accepts an object or its JSON string carrying a non-empty string `model`. The
   * `modelConfig` and `properties` fields restore the authored definition, while any other
   * definition fields (e.g. `instructions`) are kept on the next build. Invalid or empty values
   * are ignored, and loading a definition never emits `structuredOutputChangeEvent`.
   */
  readonly definition = input<unknown>(null);

  /**
   * @description Emits the structured-output definition after a successful build.
   * @summary Always carries the trimmed model name as `model`. While
   * {@link DcfModelBuilderComponent.structuredOutputMode} is on, the payload also carries the
   * authored `modelConfig` and `properties` and keeps the extra fields of the loaded definition
   * so the saved definition can be shown again on reopen; off, the payload is `{ model }` only.
   */
  readonly structuredOutputChangeEvent = output<Record<string, unknown>>();

  /**
   * @description Emits the built model instance (or class) after every successful build.
   * @summary The parent builder listens to it when this instance is a nested child builder.
   */
  readonly modelBuildEvent = output<Model | Constructor<Model>>();

  /**
   * @description Emits this builder's validation errors to a parent builder.
   * @summary Emitted while `getErrors` recomputes on a child builder; the parent joins the
   * errors into its own build gate through {@link DcfModelBuilderComponent.setInnerBuildErrors}.
   */
  readonly childErrorsEvent = output<InnerModelErrors>();

  /**
   * @description Whether this instance is a nested child builder.
   * @summary Detected through the DI `MODEL_BUILDER_PARENT` token (`skipSelf`); a child
   * builder hides its build button and builds itself on every change.
   */
  isChildBuilder = false;

  /**
   * @description Error strings reported by nested child builders.
   * @summary Non-empty when a child cannot build; joins `canBuild` and the button error list.
   */
  readonly innerModelErrors = signal<string[] | null>([]);

  /**
   * @description Pending auto-build timer of a child builder.
   */
  private buildDebounce: ReturnType<typeof setTimeout> | undefined;

  /**
   * @description Parent model builder instance, when this builder is nested inside another one.
   * @summary Resolved through DI (`skipSelf`) instead of a DOM ancestor walk: the diagrams host
   * wrapper shares the `ngx-decaf-model-builder` tag, so the tag walk misclassified the
   * workflow-editor builder as a nested child builder.
   */
  private readonly parentBuilder = inject(MODEL_BUILDER_PARENT, { optional: true, skipSelf: true });

  /**
   * @description Extra structured-output definition fields loaded from the `definition` input.
   * @summary Fields the builder does not own (e.g. `instructions`) are forwarded on the next build.
   */
  private definitionExtras: Record<string, unknown> = {};

  /**
   * @description JSON fingerprint of the last definition applied to or emitted by the builder.
   * @summary Skips the builder's own emitted echo and repeated applications of the same value.
   */
  private lastDefinitionJson: string | undefined;

  /**
   * @description Definition keys owned by the builder (`model` plus the editor state).
   */
  private static readonly DEFINITION_STATE_KEYS = ['model', 'modelConfig', 'properties'] as const;

  constructor() {
    super();
    // Load-on-input: the external constructor wins over the instance; the instance is only
    // loaded when its identity changes so restoring the SAME model object never wipes the
    // user's edits (upstream effect guard).
    effect(() => {
      const ctor = this.inputModelConstructor();
      if (ctor) {
        this.loadInputModel(ctor);
        return;
      }
      const model = this.inputModel();
      if (model === untracked(() => this.builtModel())) return;
      this.builtModel.set(model ?? null);
      if (model) this.loadInputModel(model);
    });
    // load a saved structured-output definition into the editor (the fingerprint skips echoes)
    effect(() => {
      this.loadDefinitionInput(this.definition());
    });
    // a child builder builds itself on every configuration change (500 ms debounce)
    effect(() => {
      if (!this.isChildBuilder) return;
      this.modelConfig();
      this.properties();
      this.buildOnDebounce();
    });
    // resolve the DI-based child-builder flag after the first render
    afterNextRender(() => this.detectChildBuilder());
  }

  /**
   * @description Detects whether this builder is nested inside another builder.
   * @summary Uses the `parentBuilder` DI resolution instead of an ancestor tag walk: the
   * diagrams host wrapper uses the same `ngx-decaf-model-builder` tag, so the walk treated the
   * workflow-editor builder as a nested child.
   * @return {void}
   */
  protected detectChildBuilder(): void {
    if (this.isChildBuilder) return;
    this.isChildBuilder = !!this.parentBuilder;
  }

  /**
   * @description Schedules a debounced auto-build for a child builder.
   * @summary Resets the pending timer and rebuilds after 500 ms of inactivity.
   * @return {void}
   */
  buildOnDebounce(): void {
    clearTimeout(this.buildDebounce);
    this.buildDebounce = setTimeout(() => this.buildModel(), 500);
  }

  /**
   * @description Records the build errors reported by a nested child builder.
   * @summary Empty errors reset the inner list; otherwise one joined line names the child
   * model and its errors, feeding `canBuild` and the button error list.
   * @param {InnerModelErrors} errorsObject - The child builder's `childErrorsEvent` payload.
   * @return {void}
   */
  setInnerBuildErrors(errorsObject: InnerModelErrors): void {
    const { errors, modelName } = errorsObject;
    this.innerModelErrors.set([]);
    if (!errors.length) return;
    this.innerModelErrors.set([`Child ${modelName || ''}: [ ${errors.join(', ')} ] `]);
  }

  /**
   * @description Stores the constructor a nested builder produced for a model property.
   * @summary The nested builder's `modelBuildEvent` payload updates the property's `uiChild` with
   * the child model class and its registered name.
   * @param {number} propIndex - Index of the model property receiving the child.
   * @param {Model} childModel - The child model instance the nested builder built.
   * @return {void}
   */
  updatedChild(propIndex: number, childModel: Model): void {
    this.properties.update((props) =>
      props.map((prop, i) => {
        if (i !== propIndex) return prop;
        const uiChild: UiChildConfig = { ...(prop.uiChild ?? DEFAULT_UICHILD) };
        uiChild.constructorFN = childModel.constructor as Constructor<Model>;
        uiChild.modelName = childModel.constructor.name;
        return { ...prop, uiChild };
      })
    );
  }

  /**
   * @description Model-level configuration currently edited by the builder.
   */
  readonly modelConfig = signal<ModelConfig>({ ...DEFAULT_MODEL_CONFIG });

  /**
   * @description Property configurations currently edited by the builder.
   */
  readonly properties = signal<PropertyConfig[]>([]);

  /**
   * @description Model instance produced by the last successful build.
   */
  readonly builtModel = signal<Model | null>(null);

  /**
   * @description Error message of the last failed build.
   */
  readonly buildError = signal<string | null>(null);

  /**
   * @description Build summary of the last successful build.
   * @summary Holds the model name, the applied property count and the property name list.
   */
  readonly buildInfo = signal<{ name: string; count: number; props: string } | null>(null);

  /**
   * @description Property names that existed before a rename.
   * @summary The build step sweeps every stale name out of the model metadata (both the
   * `properties` design bucket and the UI reflect bucket) and clears the list afterwards.
   */
  previousPropertyNames: string[] = [];

  /**
   * @description Component tag catalog offered to each property.
   */
  readonly componentTags = COMPONENT_TAGS;

  /**
   * @description HTML input types offered as the property UI type hint.
   */
  readonly inputTypes = INPUT_TYPES;

  /**
   * @description CRUD operations offered by the "Hide On" checkbox row.
   */
  readonly hideOnOps = HIDE_ON_OPS;

  /**
   * @description Maximum number of properties a model may declare.
   */
  readonly maxProperties = MAX_PROPERTIES;

  /**
   * @description Operation bound to the live preview renderer.
   */
  readonly previewOperation = OperationKeys.CREATE;

  /**
   * @description Whether at least one property is configured.
   */
  readonly hasProperties = computed<boolean>(() => this.properties().length > 0);

  /**
   * @description Whether the current configuration is buildable.
   * @summary Requires a non-empty model name, every property to be named, at least one
   * primary key and no pending child build errors. The list item slot is optional (parity
   * with the upstream `uilistprop` toggle).
   */
  readonly canBuild = computed<boolean>(
    () =>
      this.modelConfig().name.trim().length > 0 &&
      this.properties().every((p) => p.name.trim().length > 0) &&
      this.properties().some((p) => p.primaryKey) &&
      (this.innerModelErrors()?.length ?? 0) === 0
  );

  /**
   * @description Blacklist keys exposed to the template's section hiding.
   */
  readonly blacklistItems = ModelBuilderBlacklist;

  /**
   * @description Localized list of the reasons the model is not buildable.
   * @summary Rendered as the build button label while `canBuild` is false; an empty list means
   * the standard label shows.
   * @return {string} Comma-joined translated errors, or an empty string.
   */
  getErrors = computed<string>(() => {
    const errors: string[] = [];
    if (this.modelConfig().name.trim().length <= 0)
      errors.push(this.translateService.instant('component.model_builder.errors.missing_name'));
    if (!this.properties().every((p) => p.name.trim().length > 0))
      errors.push(this.translateService.instant('component.model_builder.errors.unnamed_properties'));
    if (!this.properties().some((p) => p.primaryKey))
      errors.push(this.translateService.instant('component.model_builder.errors.missing_primary_key'));
    // a child builder reports its own gate to the parent while the errors recompute
    if (this.isChildBuilder) this.childErrorsEvent.emit({ errors, modelName: this.modelConfig().name });
    const inner = this.innerModelErrors();
    if (inner?.length) return [...errors, ...inner].join(', ');
    return errors.join(', ');
  });

  /**
   * @description Toggles the primary key flag of a property, keeping a single primary key.
   * @summary Mirrors the upstream `deselectPrimaryKeys` semantics: a model declares at most one
   * primary key, so checking one property clears the flag from every other; unchecking leaves
   * the rest untouched.
   * @param {number} index - Index of the property whose primary key checkbox changed.
   * @param {unknown} value - Checkbox change value (`true`, `'true'` or their falsy counterparts).
   * @return {void}
   */
  handlePrimaryKeyChange(index: number, value: unknown): void {
    const checked = value === true || value === 'true';
    this.properties.update((props) =>
      props.map((prop, i) => {
        if (i === index) return { ...prop, primaryKey: checked };
        return checked && prop.primaryKey ? { ...prop, primaryKey: false } : prop;
      })
    );
  }

  /**
   * @description Toggles the `@uielement` decorator of a property.
   * @summary Switching it off also resets the hide-on operations to none (upstream semantics:
   * a property without a UI element has nothing to hide per operation).
   * @param {number} index - Index of the property being edited.
   * @param {unknown} value - Checkbox change value.
   * @return {void}
   */
  handleUiElementToggle(index: number, value: unknown): void {
    const checked = value === true || value === 'true';
    this.properties.update((props) =>
      props.map((prop, i) =>
        i === index
          ? {
              ...prop,
              ui: { ...prop.ui, uielement: checked },
              layout: { ...prop.layout, hideOn: checked ? prop.layout.hideOn : [] },
            }
          : prop
      )
    );
  }

  /**
   * @description Toggles the optional `@uilayoutprop` decorator of a property.
   * @summary The column/row values keep living in `layout`; the flag only decides whether the
   * decorator is applied or its metadata cleared at build time.
   * @param {number} index - Index of the property being edited.
   * @param {unknown} value - Checkbox change value.
   * @return {void}
   */
  handleUiLayoutPropToggle(index: number, value: unknown): void {
    const checked = value === true || value === 'true';
    this.handlePropertyField(index, 'ui', 'uilayoutprop', checked);
  }

  /**
   * @description Toggles the optional `@uilistprop` decorator of a property.
   * @summary When enabled, the list item slot name comes from the `listProp` select and the
   * extra props from {@link DcfModelBuilderComponent.handleUiListPropProps}.
   * @param {number} index - Index of the property being edited.
   * @param {unknown} value - Checkbox change value.
   * @return {void}
   */
  handleUiListPropToggle(index: number, value: unknown): void {
    const checked = value === true || value === 'true';
    this.handlePropertyField(index, 'ui', 'uilistpropOn', checked);
  }

  /**
   * @description Replaces the extra props forwarded to the `@uilistprop` decorator.
   * @summary Receives the object emitted by the embedded `ngx-decaf-add-properties`.
   * @param {number} index - Index of the property being edited.
   * @param {Record} object - The new props object.
   * @return {void}
   */
  handleUiListPropProps(index: number, object: Record<string, unknown>): void {
    this.handlePropertyField(index, 'ui', 'uilistpropProps', { ...object });
  }

  /**
   * @description Resolved composite CSS classes for the component host content.
   * @summary Joins the root slot (switching to the split layout when the preview is enabled)
   * with the caller-supplied classes.
   * @return {string} Composite CSS class string.
   */
  override get elementClass(): string {
    const root = this.previewEnabled() ? this.resolvedTheme().rootWithPreview : this.resolvedTheme().root;
    return `${root} ${this.className()}`.trim();
  }

  /**
   * @description Data type options of the property type selector.
   * @return {SelectOption[]} Localized data type options.
   */
  get dataTypeOptions(): SelectOption[] {
    return (['string', 'number', 'date', 'boolean', 'model'] as PropType[]).map((type) => ({
      text: `component.model_builder.data_types.${type}`,
      value: type,
    }));
  }

  /**
   * @description Component tag options of the `uielement` tag selector.
   * @return {SelectOption[]} Localized component tag options.
   */
  get componentTagOptions(): SelectOption[] {
    return this.componentTags.map((tag) => ({ text: tag.label, value: tag.value }));
  }

  /**
   * @description Input type options of the UI element type selector.
   * @return {SelectOption[]} Raw HTML input type options.
   */
  get inputTypeOptions(): SelectOption[] {
    return this.inputTypes.map((type) => ({ text: type, value: type }));
  }

  /**
   * @description Column span options of the layout selector.
   * @return {SelectOption[]} Localized column span options.
   */
  get columnOptions(): SelectOption[] {
    return [
      { text: 'component.model_builder.col_span.default', value: 1 },
      { text: 'component.model_builder.col_span.two', value: 2 },
      { text: 'component.model_builder.col_span.half', value: 'half' },
      { text: 'component.model_builder.col_span.full', value: 'full' },
    ];
  }

  /**
   * @description Order options of the `uiorder` selector.
   * @return {SelectOption[]} Localized order options.
   */
  get orderOptions(): SelectOption[] {
    return [
      { text: 'component.model_builder.order.none', value: '' },
      { text: 'component.model_builder.order.first', value: 'first' },
      { text: 'component.model_builder.order.last', value: 'last' },
    ];
  }

  /**
   * @description List item property options of the per-property selector.
   * @summary Option text keys are translated by the select itself.
   * @return {SelectOption[]} List item slot options.
   */
  get listItemPropOptions(): SelectOption[] {
    return LIST_ITEM_PROPS.map((option) => ({ text: option.label, value: option.value }));
  }

  /**
   * @description Default value options of a boolean property selector.
   * @summary The empty string means "no default"; the stored value converts to a real boolean
   * in {@link DcfModelBuilderComponent.handleDefaultValue}.
   * @return {SelectOption[]} Localized boolean default options.
   */
  get booleanDefaultOptions(): SelectOption[] {
    return [
      { text: 'component.model_builder.default_value.no_default', value: '' },
      { text: 'component.model_builder.default_value.true', value: 'true' },
      { text: 'component.model_builder.default_value.false', value: 'false' },
    ];
  }

  /**
   * @description Render component options of the model settings selector.
   * @summary Display text composes the translated name with the tag (read-only) since the tag
   * is the actual value carried by the `uimodel` decorator; bound with `translatable=false`.
   * @return {SelectOption[]} Render component options.
   */
  get renderComponentOptions(): SelectOption[] {
    return RENDER_COMPONENTS.map((option) => ({
      text: `${this.translateService.instant(option.label)} — ${option.value}`,
      value: option.value,
    }));
  }

  /**
   * @description Extra property descriptors of the currently selected render component.
   * @return {RenderComponentExtra[]} The applicable extras, or an empty list.
   */
  get selectedRenderExtras(): RenderComponentExtra[] {
    return RENDER_COMPONENTS.find((option) => option.value === this.modelConfig().renderTag)?.extras ?? [];
  }

  /**
   * @description Input-type extras (text, number, titles) of the selected render component.
   * @summary Rendered as one uniform labeled grid so every row keeps the same height.
   * @return {RenderComponentExtra[]} The non-boolean extras.
   */
  get selectedInputExtras(): RenderComponentExtra[] {
    return this.selectedRenderExtras.filter((extra) => extra.kind !== 'boolean');
  }

  /**
   * @description Boolean extras of the selected render component.
   * @summary Rendered as one compact centered row so the checkboxes align with each other
   * instead of mixing with the taller labeled inputs.
   * @return {RenderComponentExtra[]} The boolean extras.
   */
  get selectedBooleanExtras(): RenderComponentExtra[] {
    return this.selectedRenderExtras.filter((extra) => extra.kind === 'boolean');
  }

  /**
   * @description Updates a string field of the model configuration.
   * @param {string} field - Field name on the model configuration.
   * @param {unknown} value - New field value.
   * @return {void}
   */
  handleModelConfigField(field: keyof ModelConfig, value: unknown): void {
    this.modelConfig.update((cfg) => ({ ...cfg, [field]: (value ?? '') as string }));
  }

  /**
   * @description Updates a boolean flag of the model configuration.
   * @summary The checkbox contract speaks in `'true'`/`'false'` strings; the flag stores a
   * real boolean.
   * @param {'hasUilayout'} field - Boolean field name on the model configuration.
   * @param {unknown} value - Checkbox change value.
   * @return {void}
   */
  handleModelConfigToggle(field: 'hasUilayout', value: unknown): void {
    const checked = value === true || value === 'true';
    this.modelConfig.update((cfg) => ({ ...cfg, [field]: checked }));
  }

  /**
   * @description Updates a numeric field of the model configuration.
   * @summary Empty input falls back to `1`, mirroring the upstream coercion.
   * @param {'layoutCols' | 'layoutRows'} field - Numeric field name on the model configuration.
   * @param {unknown} value - New field value.
   * @return {void}
   */
  handleModelConfigNumber(field: 'layoutCols' | 'layoutRows', value: unknown): void {
    this.modelConfig.update((cfg) => ({ ...cfg, [field]: Number(value) || 1 }));
  }

  /**
   * @description Adds an empty property to the builder.
   * @return {void}
   */
  addProperty(): void {
    this.properties.update((props) => [...props, makeProperty()]);
  }

  /**
   * @description Removes the property at the given index.
   * @param {number} index - Index of the property to remove.
   * @return {void}
   */
  removeProperty(index: number): void {
    this.properties.update((props) => props.filter((_, i) => i !== index));
  }

  /**
   * @description Moves the property at the given index by one position.
   * @param {number} index - Index of the property to move.
   * @param {number} direction - Move direction: up (-1) or down (1).
   * @return {void}
   */
  moveProperty(index: number, direction: -1 | 1): void {
    const props = [...this.properties()];
    const target = index + direction;
    if (target < 0 || target >= props.length) return;
    [props[index], props[target]] = [props[target], props[index]];
    this.properties.set(this.syncOrderNums(props));
  }

  /**
   * @description Reorders the property list through the Ionic reorder gesture.
   * @summary Mirrors the fieldset reorder contract: the signal array is rebuilt in the dropped
   * order and the custom order numbers are re-synced so `layout.orderNum` always reflects the
   * position each property actually occupies in the list (and therefore the `@uiorder` the built
   * model receives).
   * @param {CustomEvent<ItemReorderEventDetail>} event - Ionic reorder event with source/target indices.
   * @return {void}
   */
  /**
   * @description Moves a property through the keyboard path of the reorder handle.
   * @summary ArrowUp/ArrowDown handler (S5/A8): delegates to {@link moveProperty} and moves
   * focus to the handle slot where the pressed property landed, so keyboard reordering follows
   * the item. Pointer drag is untouched.
   * @param {Event} event - The originating keyboard event, prevented from scrolling.
   * @param {number} index - Current slot of the property being moved.
   * @param {number} direction - `-1` to move up, `1` to move down.
   * @return {void}
   */
  handleKeyReorder(event: Event, index: number, direction: -1 | 1): void {
    event.preventDefault();
    const target = index + direction;
    if (target < 0 || target >= this.properties().length) return;
    this.moveProperty(index, direction);
    const group = (event.currentTarget as HTMLElement).closest('ion-reorder-group');
    const handles = group?.querySelectorAll<HTMLButtonElement>('[data-prop-handle] button');
    handles?.[target]?.focus();
  }

  handleReorderProperties(event: CustomEvent<ItemReorderEventDetail>): void {
    const { from, to } = event.detail;
    if (from !== to) {
      const props = [...this.properties()];
      const [moved] = props.splice(from, 1);
      props.splice(to, 0, moved);
      this.properties.set(this.syncOrderNums(props));
    }
    event.detail.complete();
  }

  /**
   * @description Renumbers every property's custom order to its current list position.
   * @summary Keeps the `orderNum` field truthful: after any reorder the first listed property
   * carries order `1`, the second `2`, and so on, so the explicit `@uiorder` decorators match
   * the visual order.
   * @param {PropertyConfig[]} props - Properties in their new order.
   * @return {PropertyConfig[]} The same properties with renumbered `layout.orderNum`.
   */
  private syncOrderNums(props: PropertyConfig[]): PropertyConfig[] {
    return props.map((prop, index) => ({ ...prop, layout: { ...prop.layout, orderNum: index + 1 } }));
  }

  /**
   * @description Toggles the advanced configuration panel of a property.
   * @param {number} index - Index of the property to expand or collapse.
   * @return {void}
   */
  toggleExpanded(index: number): void {
    this.properties.update((props) =>
      props.map((prop, i) => (i === index ? { ...prop, expanded: !prop.expanded } : prop))
    );
  }

  /**
   * @description Updates the property name, keeping the auto-generated label in sync.
   * @summary The display label follows the name capitalization while it still mirrors the
   * auto-generated one; an explicit user label is preserved. The previous name is queued in
   * {@link DcfModelBuilderComponent.previousPropertyNames} so the build sweeps its stale
   * metadata out of the generated model.
   * @param {number} index - Index of the property being renamed.
   * @param {unknown} value - New property name.
   * @return {void}
   */
  handlePropertyName(index: number, value: unknown): void {
    const name = String(value ?? '');
    this.properties.update((props) => {
      const current = props[index];
      if (current && current.name && current.name !== name) this.previousPropertyNames.push(current.name);
      return props.map((prop, i) => {
        if (i !== index) return prop;
        const autoLabel = name.charAt(0).toUpperCase() + name.slice(1);
        const previousAutoLabel = prop.name.charAt(0).toUpperCase() + prop.name.slice(1);
        const ui = !prop.ui.label || prop.ui.label === previousAutoLabel ? { ...prop.ui, label: autoLabel } : prop.ui;
        return { ...prop, name, ui };
      });
    });
  }

  /**
   * @description Updates the data type of a property.
   * @summary Switching to (or from) `model` resets the default value and model type and wires
   * or clears the `uiChild` configuration; a model property renders through its nested builder
   * instead of a UI element.
   * @param {number} index - Index of the property being edited.
   * @param {unknown} value - New data type.
   * @return {void}
   */
  handlePropertyType(index: number, value: unknown): void {
    const type = value as PropType;
    this.properties.update((props) =>
      props.map((prop, i) =>
        i === index
          ? {
              ...prop,
              type,
              defaultValue: undefined,
              modelType: undefined,
              uiChild: type === 'model' ? { ...DEFAULT_UICHILD } : undefined,
              ui: type === 'model' ? { ...prop.ui, uielement: false } : prop.ui,
            }
          : prop
      )
    );
  }

  /**
   * @description Updates the optional list item slot of a property configuration.
   * @summary The slot feeds the `uilistprop` decorator name while the `uilistpropOn` toggle is
   * set; the build never requires one.
   * @param {number} index - Index of the property being edited.
   * @param {unknown} value - Selected list item slot.
   * @return {void}
   */
  handleListPropChange(index: number, value: unknown): void {
    this.properties.update((props) =>
      props.map((prop, i) => (i === index ? { ...prop, listProp: value as UIListItemPosition } : prop))
    );
  }

  /**
   * @description Updates the default value of a property configuration.
   * @summary The boolean select speaks in `'true'`/`'false'`/`''` strings and stores a real
   * boolean (or `undefined` for "no default"); every other type keeps the raw typed input.
   * @param {number} index - Index of the property being edited.
   * @param {unknown} value - Raw select/input value.
   * @return {void}
   */
  handleDefaultValue(index: number, value: unknown): void {
    this.properties.update((props) =>
      props.map((prop, i) => {
        if (i !== index) return prop;
        if (prop.type === 'boolean') {
          const raw =
            value === undefined || value === null || value === '' ? undefined : value === 'true' || value === true;
          return { ...prop, defaultValue: raw };
        }
        return { ...prop, defaultValue: value === '' || value === undefined ? undefined : (value as string | number) };
      })
    );
  }

  /**
   * @description Updates the description of a property configuration.
   * @summary An empty description clears the `description()` decorator metadata at build time.
   * @param {number} index - Index of the property being edited.
   * @param {unknown} value - New description text.
   * @return {void}
   */
  handlePropertyDescription(index: number, value: unknown): void {
    this.properties.update((props) =>
      props.map((prop, i) => (i === index ? { ...prop, description: String(value ?? '') } : prop))
    );
  }

  /**
   * @description Updates a field of a property's `uiChild` configuration.
   * @summary Booleans arrive as checkbox strings and store as real booleans.
   * @param {number} index - Index of the model property being edited.
   * @param {'tag' | 'isArray' | 'serialize'} field - The `uiChild` field.
   * @param {unknown} value - New field value.
   * @return {void}
   */
  handleUiChildField(index: number, field: 'tag' | 'isArray' | 'serialize', value: unknown): void {
    this.properties.update((props) =>
      props.map((prop, i) => {
        if (i !== index) return prop;
        const uiChild: UiChildConfig = { ...(prop.uiChild ?? DEFAULT_UICHILD) };
        if (field === 'tag') uiChild.tag = String(value ?? '');
        else uiChild[field] = value === true || value === 'true';
        return { ...prop, uiChild };
      })
    );
  }

  /**
   * @description Replaces the extra props forwarded to the `uichild` decorator.
   * @summary Receives the object emitted by the embedded `ngx-decaf-add-properties`.
   * @param {number} index - Index of the model property being edited.
   * @param {Record} object - The new props object.
   * @return {void}
   */
  updateUiChildProperties(index: number, object: Record<string, unknown>): void {
    this.properties.update((props) =>
      props.map((prop, i) => {
        if (i !== index) return prop;
        const uiChild: UiChildConfig = { ...(prop.uiChild ?? DEFAULT_UICHILD) };
        uiChild.props = { ...object };
        return { ...prop, uiChild };
      })
    );
  }

  /**
   * @description Toggles the child-properties editor panel of a model property.
   * @param {number} index - Index of the model property being edited.
   * @return {void}
   */
  toggleUiChildExpanded(index: number): void {
    this.properties.update((props) =>
      props.map((prop, i) => {
        if (i !== index) return prop;
        const uiChild: UiChildConfig = { ...(prop.uiChild ?? DEFAULT_UICHILD) };
        uiChild.uilistpropExpanded = !uiChild.uilistpropExpanded;
        return { ...prop, uiChild };
      })
    );
  }

  /**
   * @description Updates a field of a property configuration group.
   * @param {number} index - Index of the property being edited.
   * @param {'ui' | 'layout' | 'validators'} group - Configuration group holding the field.
   * @param {string} field - Field name inside the group.
   * @param {unknown} value - New field value.
   * @return {void}
   */
  handlePropertyField(index: number, group: 'ui' | 'layout' | 'validators', field: string, value: unknown): void {
    this.properties.update((props) =>
      props.map((prop, i) => (i === index ? { ...prop, [group]: { ...prop[group], [field]: value } } : prop))
    );
  }

  /**
   * @description Updates the row number of a property layout.
   * @summary Empty input falls back to `1`, mirroring the upstream coercion.
   * @param {number} index - Index of the property being edited.
   * @param {unknown} value - New row number.
   * @return {void}
   */
  handleLayoutRow(index: number, value: unknown): void {
    this.handlePropertyField(index, 'layout', 'row', Number(value) || 1);
  }

  /**
   * @description Updates the numeric order of a property layout.
   * @summary Empty input clears the numeric order, mirroring the upstream coercion.
   * @param {number} index - Index of the property being edited.
   * @param {unknown} value - New numeric order.
   * @return {void}
   */
  handleOrderNum(index: number, value: unknown): void {
    this.handlePropertyField(index, 'layout', 'orderNum', value ? Number(value) : null);
  }

  /**
   * @description Updates a numeric validator bound of a property.
   * @summary Empty input clears the bound, mirroring the upstream coercion.
   * @param {number} index - Index of the property being edited.
   * @param {'min' | 'max' | 'minlength' | 'maxlength'} field - Validator field name.
   * @param {unknown} value - New bound value.
   * @return {void}
   */
  handleValidatorNumber(index: number, field: 'min' | 'max' | 'minlength' | 'maxlength', value: unknown): void {
    this.handlePropertyField(index, 'validators', field, value ? Number(value) : null);
  }

  /**
   * @description Toggles a CRUD operation in the "Hide On" list of a property.
   * @param {number} index - Index of the property being edited.
   * @param {CrudOperationKeys} op - Operation to toggle.
   * @return {void}
   */
  toggleHideOn(index: number, op: CrudOperationKeys): void {
    this.properties.update((props) =>
      props.map((prop, i) => {
        if (i !== index) return prop;
        const current = prop.layout.hideOn;
        const hideOn = current.includes(op) ? current.filter((o) => o !== op) : [...current, op];
        return { ...prop, layout: { ...prop.layout, hideOn } };
      })
    );
  }

  /**
   * @description Extracts the selected value from a select change event.
   * @summary The select change contract carries the value either under `detail.value` or
   * directly under `value` depending on the emitting branch.
   * @param {unknown} event - Raw change event.
   * @return {unknown} The selected value, or undefined.
   */
  handleSelectValue(event: unknown): unknown {
    const e = event as { detail?: { value?: unknown }; value?: unknown };
    return e?.detail?.value ?? e?.value;
  }

  /**
   * @description Selects the render component and seeds its extra properties with defaults.
   * @param {unknown} value - The selected component tag.
   * @return {void}
   */
  handleRenderComponentChange(value: unknown): void {
    const tag = String(value ?? '');
    const option = RENDER_COMPONENTS.find((o) => o.value === tag);
    const renderProps: Record<string, string | number | boolean> = {};
    for (const extra of option?.extras ?? []) {
      renderProps[extra.field] = extra.default ?? (extra.kind === 'boolean' ? false : '');
    }
    this.modelConfig.update((cfg) => ({ ...cfg, renderTag: tag, renderProps }));
  }

  /**
   * @description Updates one extra property of the selected render component.
   * @param {string} field - Extra field key.
   * @param {unknown} value - New field value.
   * @return {void}
   */
  handleRenderExtra(field: string, value: unknown): void {
    this.modelConfig.update((cfg) => ({
      ...cfg,
      renderProps: { ...cfg.renderProps, [field]: (value ?? '') as string | number | boolean },
    }));
  }

  /**
   * @description Resolves the extra props forwarded to the selected render component.
   * @summary Keeps only meaningful values: booleans always carry, numbers fall back to the
   * declared default, texts must be non-empty, and page titles parse from the comma-separated
   * raw string into section objects.
   * @param {ModelConfig} cfg - Current model configuration.
   * @return {Record<string, unknown>} The resolved extra props.
   */
  private resolveRenderProps(cfg: ModelConfig): Record<string, unknown> {
    const props: Record<string, unknown> = {};
    for (const extra of this.selectedRenderExtras) {
      const raw = cfg.renderProps[extra.field];
      switch (extra.kind) {
        case 'boolean':
          props[extra.field] =
            raw === undefined || raw === '' ? Boolean(extra.default) : raw === true || raw === 'true';
          break;
        case 'number': {
          const parsed = raw === undefined || raw === null || raw === '' ? NaN : Number(raw);
          if (!Number.isNaN(parsed)) props[extra.field] = parsed;
          else if (typeof extra.default === 'number') props[extra.field] = extra.default;
          break;
        }
        case 'titles': {
          if (typeof raw === 'string' && raw.trim()) {
            const sections = raw
              .split(',')
              .map((title) => ({ title: title.trim(), description: '' }))
              .filter((section) => section.title.length > 0);
            if (sections.length) props[extra.field] = sections;
          }
          break;
        }
        default:
          if (typeof raw === 'string' && raw.trim()) props[extra.field] = raw.trim();
          break;
      }
    }
    return props;
  }

  /**
   * @description Builds the Decaf model from the current configuration.
   * @summary Applies the class-level decorators and, for every property, the validator and UI
   * decorators, then instantiates the generated class. Failures populate the error signal and
   * clear the built model; successes populate the build summary.
   * @return {void}
   */
  buildModel(): void {
    this.buildError.set(null);
    this.buildInfo.set(null);
    try {
      const cfg = this.modelConfig();
      const name = cfg.name.trim();
      if (!name) throw new Error(this.translateService.instant('component.model_builder.errors.missing_name'));
      if (!this.properties().some((p) => p.primaryKey))
        throw new Error(this.translateService.instant('component.model_builder.errors.missing_primary_key'));

      const builder = ModelBuilder.builder<Model & Record<string, unknown>>();
      builder.setName(name);

      // Engine merge semantics (toFieldDefinition): class decorators are shallow-merged and the
      // uilayout props object wins over the uimodel one, so the extra render props ride on the
      // uilayout call — putting them on uimodel would drop them whenever a uilayout is present.
      builder.decorateClass(uimodel(cfg.renderTag, {}));
      if (cfg.hasUilayout) {
        builder.decorateClass(
          uilayout(cfg.layoutTag || cfg.renderTag, cfg.layoutCols, cfg.layoutRows, this.resolveRenderProps(cfg))
        );
      } else {
        builder.decorateClass(clearMetadata(uilayout.name));
      }
      if (cfg.listModelTag) {
        builder.decorateClass(uilistmodel(cfg.listModelTag, {}));
      }
      if (cfg.description) {
        builder.description(cfg.description);
      } else {
        builder.decorateClass(metadata(DecorationKeys.DESCRIPTION, undefined));
      }
      if (this.flavour()) {
        builder.decorateClass(uses(this.flavour()));
      }

      const appliedProps: string[] = [];

      for (let i = 0; i < this.properties().length; i++) {
        const prop = this.properties()[i];
        const propName = prop.name.trim();
        if (!propName)
          throw new Error(
            this.translateService.instant('component.model_builder.errors.missing_property_name', {
              index: i + 1,
            })
          );

        let attr;
        switch (prop.type) {
          case 'number':
            attr = builder.number(propName as never);
            break;
          case 'date':
            attr = builder.date(propName as never);
            break;
          case 'boolean':
            attr = builder.instance(Boolean as never, propName as never);
            break;
          case 'model': {
            const childConstructor =
              typeof prop.uiChild?.constructorFN === 'function' ? prop.uiChild.constructorFN : prop.modelType;
            if (!childConstructor)
              throw new Error(
                this.translateService.instant('component.model_builder.errors.missing_child_model', { name: propName })
              );
            attr = builder.instance(childConstructor as never, propName as never);
            break;
          }
          default:
            attr = builder.string(propName as never);
            break;
        }

        const v: ValidatorConfig = prop.validators;
        if (v.required) attr.required();
        if (v.min !== null) attr.min(v.min);
        if (v.max !== null) attr.max(v.max);
        if (v.minlength !== null) attr.minlength(v.minlength);
        if (v.maxlength !== null) attr.maxlength(v.maxlength);
        if (v.pattern) attr.pattern(v.pattern);
        if (v.email) attr.email();
        if (v.url) attr.url();

        const tag = resolveTag(prop.ui);
        const inputType = resolveInputType(prop.type, prop.ui.type);

        const elementProps: Record<string, unknown> = {
          label: prop.ui.label || propName,
          type: inputType,
        };
        if (prop.ui.placeholder) elementProps['placeholder'] = prop.ui.placeholder;
        if (prop.ui.readonly) elementProps['readonly'] = true;
        if (prop.ui.translatable !== undefined) elementProps['translatable'] = prop.ui.translatable;

        const options = parseOptions(prop.ui.options);
        if (options.length) elementProps['options'] = options;

        type DecoratorFn = (target: unknown, key?: string | symbol) => unknown;
        // each optional decorator either applies or clears its metadata when switched off
        const decorators: DecoratorFn[] = [];
        if (prop.uiChild) {
          decorators.push(
            uichild(
              prop.uiChild.modelName ?? '',
              prop.uiChild.tag ?? '',
              prop.uiChild.props,
              prop.uiChild.isArray,
              prop.uiChild.serialize
            ) as DecoratorFn
          );
        } else {
          decorators.push(clearMetadata(uichild.name) as unknown as DecoratorFn);
        }
        if (prop.description?.length) {
          decorators.push(description(prop.description) as DecoratorFn);
        } else {
          decorators.push(
            metadata(Metadata.key(DecorationKeys.DESCRIPTION, propName), undefined) as unknown as DecoratorFn
          );
        }
        if (prop.ui.uielement !== false) {
          decorators.push(uielement(tag, elementProps) as DecoratorFn);
        } else {
          decorators.push(clearMetadata(uielement.name) as unknown as DecoratorFn);
        }
        if (prop.ui.uilayoutprop) {
          decorators.push(uilayoutprop(prop.layout.col as number, prop.layout.row) as DecoratorFn);
        } else {
          decorators.push(clearMetadata(uilayoutprop.name) as unknown as DecoratorFn);
        }

        if (prop.layout.order === 'first') {
          decorators.push(uiorder('first' as never) as DecoratorFn);
        } else if (prop.layout.order === 'last') {
          decorators.push(uiorder('last' as never) as DecoratorFn);
        } else if (prop.layout.orderNum !== null) {
          decorators.push(uiorder(prop.layout.orderNum as never) as DecoratorFn);
        }

        if (prop.layout.hideOn.length) {
          const ops = prop.layout.hideOn.map((o) => {
            switch (o) {
              case 'create':
                return OperationKeys.CREATE;
              case 'read':
                return OperationKeys.READ;
              case 'update':
                return OperationKeys.UPDATE;
              case 'delete':
                return OperationKeys.DELETE;
              default:
                return o;
            }
          });
          decorators.push(hideOn(...(ops as never[])) as DecoratorFn);
        }

        // the pk decorator lands before uilistprop: the list mapping is pushed last so it sits
        // on the final decorated attribute (README "do not regress")
        if (prop.primaryKey) decorators.push(pk() as DecoratorFn);

        if (prop.ui.uilistpropOn) {
          decorators.push(uilistprop(prop.listProp, prop.ui.uilistpropProps) as DecoratorFn);
        } else {
          decorators.push(clearMetadata(uilistprop.name) as unknown as DecoratorFn);
        }

        attr.decorate(...(decorators as never[]));
        appliedProps.push(propName);
      }

      // remove metadata for properties whose names changed since the last build
      for (const property of this.previousPropertyNames) {
        builder.decorateClass(clearMetadata(property, DecorationKeys.PROPERTIES));
        builder.decorateClass(clearMetadata(property, Metadata.key(UIKeys.REFLECT, DecorationKeys.PROPERTIES)));
      }
      this.previousPropertyNames = [];

      const ModelClass = builder.build();

      // merge the rebuilt metadata into the source model class when the names match, so the
      // registered class (and its repositories) absorb the builder's fresh configuration
      const inputCtor = this.inputModelConstructor();
      const inputInstance = untracked(() => this.inputModel());
      if (inputCtor && inputCtor.name === (ModelClass as Constructor).name) {
        mergeModelMetadata(ModelClass as unknown as Constructor, inputCtor);
      } else if (inputInstance && inputInstance.constructor.name === (ModelClass as Constructor).name) {
        mergeModelMetadata(ModelClass as unknown as Constructor, inputInstance.constructor as Constructor);
      }

      const instance = this.instantiateWithDefaults(
        ModelClass as unknown as Constructor<Model>,
        this.resolveDefaultValues(),
        name
      );
      this.builtModel.set(instance);
      this.modelBuildEvent.emit(instance);
      this.buildInfo.set({
        name,
        count: appliedProps.length,
        props: appliedProps.join(', '),
      });
      if (this.structuredOutputMode()) {
        const definition: Record<string, unknown> = {
          model: name,
          ...this.definitionExtras,
          ...this.builderDefinitionState(),
        };
        this.lastDefinitionJson = JSON.stringify(definition);
        this.structuredOutputChangeEvent.emit(definition);
      } else {
        this.structuredOutputChangeEvent.emit({ model: name });
      }
    } catch (e: unknown) {
      this.buildError.set(e instanceof Error ? e.message : String(e));
      this.builtModel.set(null);
    }
  }

  /**
   * @description Resolves the primary key property name of a model class.
   * @summary The installed decorator set has no `Model.pk` reader, so the pk is the first
   * attribute carrying the `DBKeys.ID` property metadata written by the `pk()` decorator.
   * @param {Constructor} modelClass - The model class to inspect.
   * @return {string|undefined} The primary key property name, or undefined when none.
   */
  private resolvePkName(modelClass: Constructor<Model>): string | undefined {
    for (const prop of Model.getAttributes(modelClass)) {
      if (Metadata.get(modelClass, Metadata.key(DBKeys.ID, prop))) return prop;
    }
    return undefined;
  }

  /**
   * @description Loads a model class's metadata back into the editor.
   * @summary Reads the model-level `uimodel`/`uilayout`/`uilistmodel` tags and, per property,
   * the `uielement`/`uilistprop`/`uilayoutprop`/`hidden`/`order`/description/validation/
   * design-type metadata, mapping everything back onto the editable configuration shape. The
   * list item slot name feeds the `listProp` select only when it matches a known slot.
   * @param {Model | Constructor} model - The model instance or class to read.
   * @param {string[]} skipProperties - Property names left out of the editor.
   * @return {void}
   */
  protected loadInputModel(model: Model | Constructor<Model>, ...skipProperties: string[]): void {
    const modelClass = (model instanceof Model ? model.constructor : model) as Constructor<Model>;
    const constructorDefaults = new (modelClass as ModelConstructor<Model>)() as Model & Record<string, unknown>;
    const pkName = this.resolvePkName(modelClass);
    const uiModel = Metadata.get(modelClass, Metadata.key(UIKeys.REFLECT, 'uimodel')) as { tag?: string } | undefined;
    const layout = Metadata.get(modelClass, Metadata.key(UIKeys.REFLECT, 'uilayout')) as
      { cols?: number; rows?: number | unknown[]; tag?: string } | undefined;
    const listModel = Metadata.get(modelClass, Metadata.key(UIKeys.REFLECT, 'uilistmodel')) as
      { item?: { tag?: string } } | undefined;
    const propertyNames = Model.getAttributes(this.inputModelConstructor() || modelClass)?.filter(
      (t) => !skipProperties.includes(t)
    );

    this.modelConfig.set({
      name: Metadata.modelName(modelClass),
      description: Metadata.description(modelClass) ?? '',
      renderTag: uiModel?.tag ?? 'ngx-decaf-crud-form',
      renderProps: {},
      layoutTag: layout?.tag ?? 'ngx-decaf-crud-form',
      layoutCols: typeof layout?.cols === 'number' ? layout.cols : 1,
      layoutRows: typeof layout?.rows === 'number' ? layout.rows : Array.isArray(layout?.rows) ? layout.rows.length : 1,
      listModelTag: listModel?.item?.tag ?? '',
      hasUilayout: layout ? true : false,
    });

    this.properties.set(
      (propertyNames ?? []).map((name) => {
        const getUiPropertyMetadata = (key: string): unknown =>
          Metadata.get(modelClass, Metadata.key(UIKeys.REFLECT, DecorationKeys.PROPERTIES, name, key));
        const uielement = getUiPropertyMetadata('uielement') as
          { tag?: string; props?: Record<string, unknown> } | undefined;
        const elementProps = uielement?.props ?? {};
        const layoutProp = getUiPropertyMetadata('uilayoutprop');
        const uilistprop = getUiPropertyMetadata('uilistprop') as
          { name?: string; props?: Record<string, unknown> } | undefined;
        const validation = Metadata.validationFor(modelClass, name as never) as
          Record<string, Record<string, unknown>> | undefined;
        const designType = Metadata.getPropDesignTypes(modelClass, name as never).designType;
        const description = Metadata.description(modelClass, name as never);
        const uiChildMetadata = getUiPropertyMetadata('uichild') as
          { tag?: string; serialize?: boolean; props?: Record<string, unknown> } | undefined;
        const uiChildConstructor = Metadata.get(modelClass, Metadata.key(DecorationKeys.PROPERTIES, name)) as
          Constructor<Model> | undefined;
        const uiChildModelName = uiChildMetadata?.props?.['name'];
        const modelType =
          typeof designType === 'function' && (designType as Constructor<Model>).prototype instanceof Model
            ? (designType as Constructor<Model>)
            : undefined;
        const hiddenMetadata = getUiPropertyMetadata('hidden');
        const hiddenOperations = Array.isArray(hiddenMetadata)
          ? hiddenMetadata.filter(
              (operation): operation is CrudOperationKeys =>
                typeof operation === 'string' && (HIDE_ON_OPS as string[]).includes(operation)
            )
          : [];
        const order = getUiPropertyMetadata('order');

        const inputType = designType?.name?.toLowerCase();
        const type: PropType = uiChildMetadata
          ? 'model'
          : inputType === 'number'
            ? 'number'
            : inputType === 'date'
              ? 'date'
              : inputType === 'boolean'
                ? 'boolean'
                : 'string';
        const defaultProp = makeProperty(name, type);
        const options = elementProps['options'];
        const validationValue = (key: string): unknown => validation?.[key]?.[key];

        return {
          ...defaultProp,
          defaultValue: constructorDefaults[name] as PropertyConfig['defaultValue'],
          description,
          modelType,
          uiChild:
            typeof uiChildModelName === 'string' && uiChildMetadata?.tag
              ? {
                  modelName: uiChildModelName,
                  tag: uiChildMetadata.tag,
                  props: uiChildMetadata.props ?? {},
                  isArray:
                    Array.isArray(uiChildMetadata.props?.['customTypes']) &&
                    (uiChildMetadata.props['customTypes'] as unknown[]).includes(Array.name),
                  serialize: !!uiChildMetadata.serialize,
                  constructorFN: uiChildConstructor,
                }
              : undefined,
          primaryKey: name === pkName,
          listProp: LIST_ITEM_PROPS.some((option) => option.value === uilistprop?.name)
            ? (uilistprop?.name as UIListItemPosition)
            : undefined,
          validators: {
            required: !!validation?.['required'],
            min: typeof validationValue('min') === 'number' ? (validationValue('min') as number) : null,
            max: typeof validationValue('max') === 'number' ? (validationValue('max') as number) : null,
            minlength:
              typeof validationValue('minlength') === 'number' ? (validationValue('minlength') as number) : null,
            maxlength:
              typeof validationValue('maxlength') === 'number' ? (validationValue('maxlength') as number) : null,
            pattern:
              validationValue('pattern') instanceof RegExp
                ? (validationValue('pattern') as RegExp).source
                : typeof validationValue('pattern') === 'string'
                  ? (validationValue('pattern') as string)
                  : '',
            email: !!validation?.['email'],
            url: !!validation?.['url'],
          },
          ui: {
            ...defaultProp.ui,
            uielement: !!uielement,
            uilayoutprop: !!layoutProp,
            uilistpropOn: !!uilistprop,
            uilistpropProps: uilistprop?.props ?? {},
            tag: uielement?.tag || defaultProp.ui.tag,
            label: typeof elementProps['label'] === 'string' ? (elementProps['label'] as string) : defaultProp.ui.label,
            placeholder: typeof elementProps['placeholder'] === 'string' ? (elementProps['placeholder'] as string) : '',
            type: typeof elementProps['type'] === 'string' ? (elementProps['type'] as string) : defaultProp.ui.type,
            readonly: !!elementProps['readonly'],
            translatable:
              typeof elementProps['translatable'] === 'boolean' ? (elementProps['translatable'] as boolean) : true,
            options: Array.isArray(options)
              ? options
                  .map((option: { value?: unknown; label?: unknown }) =>
                    typeof option.value === 'string' ? `${option.value}:${String(option.label ?? option.value)}` : ''
                  )
                  .filter(Boolean)
                  .join(',')
              : typeof options === 'string'
                ? options
                : '',
          },
          layout: {
            ...defaultProp.layout,
            order: order === 'first' || order === 'last' ? order : '',
            orderNum: typeof order === 'number' ? order : null,
            hideOn: hiddenOperations,
          },
        };
      })
    );
  }

  /**
   * @description Applies the `definition` input to the editor when it is a valid definition.
   * @summary Skips the value the builder itself emitted and any definition already applied (same
   * JSON fingerprint), so loading never loops and user edits survive an echoed value.
   * @param {unknown} value - Incoming definition object or JSON string.
   * @return {void}
   */
  private loadDefinitionInput(value: unknown): void {
    const definition = this.parseStructuredDefinition(value);
    if (!definition) return;
    let serialized = '';
    try {
      serialized = JSON.stringify(definition);
    } catch {
      // non-serializable caller input: apply it without fingerprinting
    }
    if (serialized && serialized === this.lastDefinitionJson) return;
    this.lastDefinitionJson = serialized || undefined;
    this.applyStructuredDefinition(definition);
  }

  /**
   * @description Parses a persisted definition into a record carrying a non-empty `model` name.
   * @param {unknown} value - Object or JSON string to parse.
   * @return {Record<string, unknown> | null} The definition, or `null` when invalid or empty.
   */
  private parseStructuredDefinition(value: unknown): Record<string, unknown> | null {
    let candidate = value;
    if (typeof candidate === 'string') {
      try {
        candidate = JSON.parse(candidate);
      } catch {
        return null;
      }
    }
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return null;
    const record = candidate as Record<string, unknown>;
    if (typeof record['model'] !== 'string' || !record['model'].trim()) return null;
    return record;
  }

  /**
   * @description Loads a parsed definition into the builder state without building or emitting.
   * @param {Record<string, unknown>} definition - Valid definition carrying a `model` name.
   * @return {void}
   */
  private applyStructuredDefinition(definition: Record<string, unknown>): void {
    const name = String(definition['model']).trim();
    const rawConfig = definition['modelConfig'];
    const config: Partial<ModelConfig> =
      rawConfig && typeof rawConfig === 'object' && !Array.isArray(rawConfig)
        ? (rawConfig as Partial<ModelConfig>)
        : {};
    const renderProps =
      config.renderProps && typeof config.renderProps === 'object' && !Array.isArray(config.renderProps)
        ? { ...config.renderProps }
        : {};
    this.modelConfig.set({
      ...DEFAULT_MODEL_CONFIG,
      ...config,
      name,
      renderProps,
      layoutCols: typeof config.layoutCols === 'number' && config.layoutCols > 0 ? config.layoutCols : 1,
      layoutRows: typeof config.layoutRows === 'number' && config.layoutRows > 0 ? config.layoutRows : 1,
    });
    const rawProperties = definition['properties'];
    this.properties.set(
      Array.isArray(rawProperties)
        ? rawProperties
            .map((property) => this.propertyFromDefinition(property))
            .filter((property): property is PropertyConfig => property !== null)
        : []
    );
    this.definitionExtras = Object.fromEntries(
      Object.entries(definition).filter(
        ([key]) => !(DcfModelBuilderComponent.DEFINITION_STATE_KEYS as readonly string[]).includes(key)
      )
    );
    this.previousPropertyNames = [];
    this.builtModel.set(null);
    this.buildError.set(null);
    this.buildInfo.set(null);
    this.innerModelErrors.set([]);
  }

  /**
   * @description Rebuilds one property configuration from a saved definition entry.
   * @summary Missing groups and fields fall back to {@link makeProperty} defaults; constructors
   * cannot be serialized, so child model properties keep only their saved metadata.
   * @param {unknown} value - Saved property entry.
   * @return {PropertyConfig | null} The normalized property, or `null` for a non-object entry.
   */
  private propertyFromDefinition(value: unknown): PropertyConfig | null {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
    const saved = value as Partial<PropertyConfig>;
    const propTypes: PropType[] = ['string', 'number', 'date', 'boolean', 'model'];
    const type = propTypes.includes(saved.type as PropType) ? (saved.type as PropType) : 'string';
    const base = makeProperty(typeof saved.name === 'string' ? saved.name : '', type, saved.primaryKey === true);
    const validators: Partial<ValidatorConfig> =
      saved.validators && typeof saved.validators === 'object' ? saved.validators : {};
    const ui: Partial<UIElementConfig> = saved.ui && typeof saved.ui === 'object' ? saved.ui : {};
    const layout: Partial<UILayoutConfig> = saved.layout && typeof saved.layout === 'object' ? saved.layout : {};
    const hideOn = Array.isArray(layout.hideOn) ? layout.hideOn : base.layout.hideOn;
    return {
      ...base,
      ...saved,
      name: base.name,
      type: base.type,
      primaryKey: base.primaryKey,
      validators: { ...base.validators, ...validators },
      ui: { ...base.ui, ...ui },
      layout: { ...base.layout, ...layout, hideOn },
      uiChild: saved.uiChild ? { ...DEFAULT_UICHILD, ...saved.uiChild } : undefined,
      expanded: saved.expanded === true,
    };
  }

  /**
   * @description Serializes the current editor state into the JSON-safe part of a definition.
   * @return {ModelBuilderDefinitionState} The JSON round-tripped model settings and properties
   * (constructor and function fields are dropped by JSON serialization).
   */
  private builderDefinitionState(): ModelBuilderDefinitionState {
    return JSON.parse(JSON.stringify({ modelConfig: this.modelConfig(), properties: this.properties() }));
  }

  /**
   * @description Coerces and validates the configured default values per property type.
   * @summary Mirrors the upstream build-time coercion: empty strings mean "no default";
   * numbers must resolve to a finite value; dates parse from a string or number and must be
   * valid; booleans must be actual booleans; every other type stringifies the value.
   * @return {Record} The property-name to coerced default value map (dates become `Date`).
   * @throws {Error} With a localized message when a default value is invalid for its type.
   */
  private resolveDefaultValues(): Record<string, unknown> {
    const defaults: Record<string, unknown> = {};
    for (const prop of this.properties()) {
      const propName = prop.name.trim();
      const defaultValue = prop.defaultValue;
      if (defaultValue === undefined || defaultValue === null) continue;
      switch (prop.type) {
        case 'number': {
          if (defaultValue === '') continue;
          const value = typeof defaultValue === 'number' ? defaultValue : Number(defaultValue);
          if (!Number.isFinite(value))
            throw new Error(
              this.translateService.instant('component.model_builder.errors.invalid_number_default', {
                name: propName,
              })
            );
          defaults[propName] = value;
          break;
        }
        case 'date': {
          if (defaultValue === '') continue;
          if (typeof defaultValue !== 'string' && typeof defaultValue !== 'number')
            throw new Error(
              this.translateService.instant('component.model_builder.errors.invalid_date_default', {
                name: propName,
              })
            );
          const value = new Date(defaultValue as string | number);
          if (Number.isNaN(value.getTime()))
            throw new Error(
              this.translateService.instant('component.model_builder.errors.invalid_date_default', {
                name: propName,
              })
            );
          defaults[propName] = value;
          break;
        }
        case 'boolean':
          if (typeof defaultValue !== 'boolean')
            throw new Error(
              this.translateService.instant('component.model_builder.errors.invalid_boolean_default', {
                name: propName,
              })
            );
          defaults[propName] = defaultValue;
          break;
        default:
          defaults[propName] = String(defaultValue);
          break;
      }
    }
    return defaults;
  }

  /**
   * @description Instantiates the built model class with its default values applied.
   * @summary Generates a `ModelWithDefaults` subclass whose constructor re-assigns every
   * default per instance (so a shared `Date` default is copied, never shared) and keeps the
   * generated class name — the built class and the preview read the same name.
   * @param {Constructor} base - The class produced by the `ModelBuilder` pipeline.
   * @param {Record} defaults - Coerced default values keyed by property name.
   * @param {string} name - Trimmed model name the generated class keeps.
   * @return {Model} The fresh instance carrying the defaults.
   */
  private instantiateWithDefaults(base: Constructor<Model>, defaults: Record<string, unknown>, name: string): Model {
    type ModelCtor = Constructor<Model>;
    const ModelWithDefaults = class extends (base as ModelCtor) {
      constructor(...args: ConstructorParameters<ModelCtor>) {
        super(...args);
        const propDefaults: Record<string, unknown> = {};
        for (const [propName, defaultValue] of Object.entries(defaults)) {
          propDefaults[propName] = defaultValue instanceof Date ? new Date(defaultValue.getTime()) : defaultValue;
        }
        Object.assign(this, propDefaults);
      }
    };
    Object.defineProperty(ModelWithDefaults, 'name', { value: name });
    return new (ModelWithDefaults as unknown as ModelCtor)();
  }

  /**
   * @description Resets the builder to its initial state.
   * @return {void}
   */
  reset(): void {
    this.modelConfig.set({ ...DEFAULT_MODEL_CONFIG });
    this.properties.set([]);
    this.builtModel.set(null);
    this.buildError.set(null);
    this.buildInfo.set(null);
    this.innerModelErrors.set([]);
  }

  /**
   * @description Loads a sample "User" model configuration.
   * @summary Seeds the builder with the upstream example: validators, select options, a file
   * upload property and a read-only audit timestamp hidden on CREATE.
   * @return {void}
   */
  loadExample(): void {
    this.modelConfig.set({
      name: 'User',
      description: 'A user account model with profile fields',
      renderTag: 'ngx-decaf-crud-form',
      renderProps: { showCancelButton: true },
      layoutTag: 'ngx-decaf-crud-form',
      layoutCols: 2,
      layoutRows: 1,
      listModelTag: '',
      hasUilayout: true,
    });
    this.properties.set([
      {
        name: 'id',
        listProp: 'title',
        type: 'number',
        primaryKey: true,
        validators: { ...DEFAULT_VALIDATORS, required: true },
        ui: {
          ...DEFAULT_UI,
          tag: 'ngx-decaf-crud-field',
          label: 'Id',
          placeholder: 'Enter id',
          type: 'number',
          uielement: true,
          uilayoutprop: true,
          uilistpropOn: true,
          uilistpropProps: {},
        },
        layout: { col: 1, row: 1, order: '', orderNum: 1, hideOn: [] },
        expanded: false,
      },
      {
        name: 'username',
        listProp: 'title',
        type: 'string',
        primaryKey: false,
        validators: { ...DEFAULT_VALIDATORS, required: true, minlength: 3, maxlength: 20 },
        ui: {
          ...DEFAULT_UI,
          tag: 'ngx-decaf-crud-field',
          label: 'Username',
          placeholder: 'Enter username',
          type: 'text',
          uielement: true,
          uilayoutprop: true,
          uilistpropOn: true,
          uilistpropProps: {},
        },
        layout: { col: 1, row: 1, order: '', orderNum: null, hideOn: [] },
        expanded: false,
      },
      {
        name: 'email',
        listProp: 'subinfo',
        type: 'string',
        primaryKey: false,
        validators: { ...DEFAULT_VALIDATORS, required: true, email: true },
        ui: {
          ...DEFAULT_UI,
          tag: 'ngx-decaf-crud-field',
          label: 'Email Address',
          placeholder: 'user@example.com',
          type: 'email',
          uielement: true,
          uilayoutprop: true,
          uilistpropOn: true,
          uilistpropProps: {},
        },
        layout: { col: 1, row: 1, order: '', orderNum: null, hideOn: [] },
        expanded: false,
      },
      {
        name: 'age',
        listProp: 'info',
        type: 'number',
        primaryKey: false,
        validators: { ...DEFAULT_VALIDATORS, min: 0, max: 150 },
        ui: {
          ...DEFAULT_UI,
          tag: 'ngx-decaf-crud-field',
          label: 'Age',
          type: 'number',
          uielement: true,
          uilayoutprop: true,
          uilistpropOn: true,
          uilistpropProps: {},
        },
        layout: { col: 'half', row: 1, order: '', orderNum: null, hideOn: [] },
        expanded: false,
      },
      {
        name: 'role',
        listProp: 'description',
        type: 'string',
        primaryKey: false,
        validators: { ...DEFAULT_VALIDATORS, required: true },
        ui: {
          ...DEFAULT_UI,
          tag: 'ngx-decaf-crud-field',
          label: 'Role',
          type: 'select',
          options: 'admin:Administrator, user:Regular User, guest:Guest',
          uielement: true,
          uilayoutprop: true,
          uilistpropOn: true,
          uilistpropProps: {},
        },
        layout: { col: 'half', row: 1, order: '', orderNum: null, hideOn: [] },
        expanded: false,
      },
      {
        name: 'bio',
        listProp: 'description',
        type: 'string',
        primaryKey: false,
        validators: { ...DEFAULT_VALIDATORS, maxlength: 500 },
        ui: {
          ...DEFAULT_UI,
          tag: 'ngx-decaf-crud-field',
          label: 'Biography',
          placeholder: 'Tell us about yourself',
          type: 'textarea',
          uielement: true,
          uilayoutprop: true,
          uilistpropOn: true,
          uilistpropProps: {},
        },
        layout: { col: 'full', row: 1, order: '', orderNum: null, hideOn: [] },
        expanded: false,
      },
      {
        name: 'avatar',
        listProp: 'subinfo',
        type: 'string',
        primaryKey: false,
        validators: { ...DEFAULT_VALIDATORS },
        ui: {
          ...DEFAULT_UI,
          tag: 'ngx-decaf-file-upload',
          label: 'Avatar',
          type: 'file',
          uielement: true,
          uilayoutprop: true,
          uilistpropOn: true,
          uilistpropProps: {},
        },
        layout: { col: 'full', row: 1, order: '', orderNum: null, hideOn: [] },
        expanded: false,
      },
      {
        name: 'createdAt',
        listProp: 'info',
        type: 'date',
        primaryKey: false,
        validators: { ...DEFAULT_VALIDATORS },
        ui: {
          ...DEFAULT_UI,
          tag: 'ngx-decaf-crud-field',
          label: 'Created At',
          type: 'date',
          readonly: true,
          translatable: false,
          uielement: true,
          uilayoutprop: true,
          uilistpropOn: true,
          uilistpropProps: {},
        },
        layout: { col: 'half', row: 1, order: '', orderNum: null, hideOn: [OperationKeys.CREATE] },
        expanded: false,
      },
    ]);
  }
}
