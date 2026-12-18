/**
 * @module lib/components/crud-form/crud-form.component
 * @description Dynamic CRUD form container component.
 * @summary Provides {@link DcfCrudFormComponent} which extends {@link DcfFormDirective} and
 * coordinates reactive form group binding, nested layout rendering via {@link DcfLayoutComponent},
 * validation before submission, and `submitEvent` emission for dispatch by the inherited model
 * directive.
 */
import { CommonModule } from '@angular/common';
import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  OnChanges,
  OnInit,
  output,
  signal,
  SimpleChanges,
} from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CrudOperations, OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfFormDirective } from '../../directives/form/form.directive';
import { Dynamic } from '../../engine/decorators';
import type { RenderDefinition } from '../../engine/types';
import type { CrudFormFieldOptions, ICrudFormSecondaryContext } from '../../shared/interfaces';
import { isDefinitionVisibilityHidden, resolveFormLayoutGap } from '../../shared/helpers';
import { DcfButtonComponent } from '../button/button.component';
import { DcfCardComponent } from '../card/card.component';
import { DcfContainerComponent } from '../container/container.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfCrudFieldComponent } from '../crud-field/crud-field.component';
import { DcfLayoutComponent } from '../layout/layout.component';
import type { ICrudFormTheme } from './theme';
import { CrudFormComponentClass, crudFormTheme } from './theme';
import { FORM_LAYOUT_GRID_GAPS } from '../../shared/constants';
import type { ElementColor, ElementFill, FormLayoutGap, LayoutGridGap } from '../../shared/types';
import type { ButtonExpand } from '../button/theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Standalone CRUD form component managing dynamic form layout and submissions.
 * @summary Extends {@link DcfFormDirective} to bind reactive forms, render nested child definitions
 * using {@link DcfLayoutComponent}, and emit validated submit events for the inherited model
 * directive to dispatch.
 *
 * @class DcfCrudFormComponent
 * @extends {DcfFormDirective}
 * @implements {OnInit}
 * @memberOf module:lib/components/crud-form/crud-form.component
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-crud-form',
  templateUrl: './crud-form.component.html',
  styleUrl: './crud-form.component.scss',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslatePipe,
    DcfButtonComponent,
    DcfCardComponent,
    DcfContainerComponent,
    DcfIconComponent,
    DcfLayoutComponent,
  ],
  providers: [DcfCrudFieldComponent],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCrudFormComponent extends DcfFormDirective implements OnChanges, OnInit {
  /** @description Application reference used to trigger zoneless change detection after validation. */
  private readonly appRef = inject(ApplicationRef);
  /**
   * @description Template class slots of the crud form component.
   * @summary Carries the theme map consumed by the template (the per-branch button bar grid,
   * keyed by its horizontal alignment).
   *
   * @type {ICrudFormTheme}
   * @memberOf DcfCrudFormComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ICrudFormTheme>>}
   */
  readonly theme = input<Partial<ICrudFormTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ICrudFormTheme>}
   */
  protected readonly resolvedTheme = computed<ICrudFormTheme>(() => mergeTheme<ICrudFormTheme>(crudFormTheme, this.theme()));

  /**
   * @description Resolves the class list applied to the crud form root element.
   * @summary Combines the crud form base class with the caller's `className`. Deliberately a
   * getter: the `[class]` styling binding does not unwrap signal values. The root wraps every
   * rendering branch (card, fullscreen container, read and delete section), so `className` never
   * disappears.
   * @return {string} The classes applied to the always-rendered crud form root.
   */
  override get elementClass(): string {
    return `${CrudFormComponentClass} ${this.className()}`.trim();
  }

  /**
   * @description Spacing of this component's own layout grid.
   * @summary `default | small | medium | large | none` (`FormLayoutGaps`). Unset, the `gap` model
   * prop (`@uimodel`, `@uilayout`, `@uichild`) applies; values outside the vocabulary fall back to
   * `medium`. The preset sets the grid.scss gutter and the space between row grids, and the
   * `layoutRowGap` theme slot of the same value spaces wrapped fields. Nested grids keep their own.
   * @type {InputSignal<FormLayoutGap | undefined>}
   */
  readonly gap = input<FormLayoutGap | undefined>(undefined);

  /** @description Resolved form gap: the input, else the `gap` model prop, else `medium`. */
  protected readonly layoutGap = computed<FormLayoutGap>(() =>
    resolveFormLayoutGap(this.gap() ?? this.modelProps()['gap'])
  );

  /** @description Grid gap preset handed to the layout (`dcf-grid-<gap>`; empty for `default`). */
  protected readonly layoutGridGap = computed<LayoutGridGap>(() => FORM_LAYOUT_GRID_GAPS[this.layoutGap()]);

  /** @description Row-gap utility of the resolved gap, applied to the own layout grid only. */
  protected readonly layoutRowGap = computed<string>(() => this.resolvedTheme().layoutRowGap[this.layoutGap()]);

  /**
   * @description short handof for clearButton Whether the cancel / back button is displayed in the form button bar.
   */
  readonly showCancelButton = input<boolean | undefined>(undefined);

  /**
   * @description Locale root used to resolve translated labels.
   * @summary Prefixes CRUD button label keys and defaults to the bundled CRUD form catalog.
   * @type {ModelSignal<string>}
   * @default 'component.crud_form'
   */
  override locale = model<string>('component.crud_form');

  /**
   * @description Helper text rendered under the form content.
   * @summary Accepts a static string or a function of the bound model resolved to a string —
   * `(model) => string` — re-evaluated whenever the model changes. Static strings and returned
   * strings go through the translation pipe (unknown keys render as-is).
   */
  readonly helperText = input<string | ((model: Model | undefined) => string) | undefined>(undefined);

  /**
   * @description Resolved helper text of the form.
   * @summary Static strings pass through; functions are invoked with the current model.
   */
  readonly resolvedHelperText = computed<string | undefined>(() => {
    const helper = this.helperText();
    if (typeof helper === 'function') return helper(this.model() as Model);
    return helper;
  });

  /**
   * @description Whether this form is rendered as a child inside a modal dialog.
   */
  override readonly isModalChild = input<boolean>(false);

  /**
   * @description Emitted when a form submission attempt fails due to invalid field controls.
   */
  readonly submitInvalidEvent = output<void>();

  /**
   * @description Fallback form group instance used when no external parent form is provided.
   */
  private fallbackFormGroup?: FormGroup;

  /**
   * @description Resolves the applicable reactive FormGroup instance for the form element.
   * @summary Checks the bound formGroup, parent form and render session in order, then falls back
   * to a newly created empty FormGroup so template binding never receives null.
   * @return {FormGroup} The resolved active form group.
   */
  get resolvedFormGroup(): FormGroup {
    if (this.formGroup instanceof FormGroup) {
      return this.formGroup;
    }
    const inherited = this.parentForm();
    if (inherited instanceof FormGroup) {
      this.formGroup = inherited;
      return inherited;
    }
    const sessionForm = this.session()?.formGroup;
    if (sessionForm instanceof FormGroup) {
      this.formGroup = sessionForm;
      return sessionForm;
    }
    if (!this.fallbackFormGroup) {
      this.fallbackFormGroup = new FormGroup({});
    }
    this.formGroup = this.fallbackFormGroup;
    return this.fallbackFormGroup;
  }

  /**
   * @description Computes the visible label text for the primary submit action button.
   * @summary Derives the action label from an explicit action, a login handler, button configuration,
   * or the current CRUD operation. Non-action labels are translation keys under `locale`; a text
   * that already carries the `locale.` prefix is stripped before the key is composed.
   */
  readonly submitText = computed<string>(() => {
    const act = this.action();
    if (act) {
      return act;
    }
    const handlers = this.handlers() || {};
    const keys = Object.keys(handlers);
    if (keys.includes('login') || (keys.length === 1 && keys[0] === 'login')) {
      return 'login';
    }
    const btns = this.buttons();
    if (btns?.submit?.label) {
      const loc = this.locale();
      const label = btns.submit.label;
      // The template composes the translation key as `locale + '.' + label`; a label that
      // already carries the locale prefix would double it (login.login.button), miss the
      // catalog entry and render the raw label. Strip the prefix when it matches the declared
      // locale so `locale: 'login'` + `label: 'login.button'` resolves the `login.button` key.
      if (loc && label.startsWith(`${loc}.`)) {
        return label.slice(loc.length + 1);
      }
      return label;
    }
    const op = this.operation();
    if (op) {
      return op.toLowerCase();
    }
    return 'submit';
  });

  /**
   * @description Whether the clear / back button renders in the form button bar.
   * @summary Either `showCancelButton` or `buttons.clear` shows it on its own. It is hidden only
   * when one of them is `false` and the other does not ask for it. With neither set it renders.
   */
  readonly showClearButton = computed<boolean>(() => {
    const cancel = this.showCancelButton();
    const clear = this.buttons()?.clear;
    if (cancel || clear) return true;
    return cancel === undefined && clear === undefined;
  });

  /**
   * @description Resolved label of the clear / back button.
   * @summary Reads the custom label from `buttons.clear` when given as an object; a `false`
   * value hides the button and falls back to the default `common.back` key.
   */
  readonly clearButtonLabel = computed<string>(() => {
    const clear = this.buttons()?.clear;
    return typeof clear === 'object' && clear.text ? clear.text : 'common.back';
  });

  /**
   * @description Icon name of the submit button, from `buttons.submit.icon`.
   * @summary Undefined when no icon is configured; the template then renders no icon element.
   */
  readonly submitIcon = computed<string | undefined>(() => this.buttons()?.submit?.icon);

  /**
   * @description Whether the submit icon sits after the label (`buttons.submit.iconSlot: 'end'`).
   * @summary Any other value, or none, places the icon before the label.
   */
  readonly submitIconEnd = computed<boolean>(() => this.buttons()?.submit?.iconSlot === 'end');

  /**
   * @description Icon name of the clear / back button, from `buttons.clear.icon`.
   * @summary Only an object `buttons.clear` can carry an icon; `true`, `false` and absence yield undefined.
   */
  readonly clearIcon = computed<string | undefined>(() => {
    const clear = this.buttons()?.clear;
    return typeof clear === 'object' ? clear.icon : undefined;
  });

  /**
   * @description Whether the clear icon sits after the label (`buttons.clear.iconSlot: 'end'`).
   * @summary Any other value, or none, places the icon before the label.
   */
  readonly clearIconEnd = computed<boolean>(() => {
    const clear = this.buttons()?.clear;
    return typeof clear === 'object' && clear.iconSlot === 'end';
  });

  /** @description Resolved color of the submit button (`buttons.submit.color`, default `primary`). */
  readonly submitColor = computed<ElementColor>(() => this.buttons()?.submit?.color ?? 'primary');

  /** @description Resolved fill of the submit button (`buttons.submit.fill`, default `solid`). */
  readonly submitFill = computed<ElementFill>(() => this.buttons()?.submit?.fill ?? 'solid');

  /**
   * @description Resolved width expansion of the submit button.
   * @summary `buttons.submit.expand` overrides; absent, `block` when an `action` is set and
   * `default` otherwise — the template's previous behavior kept as the fallback.
   */
  readonly submitExpand = computed<ButtonExpand>(
    () => this.buttons()?.submit?.expand ?? (this.action() ? 'block' : 'default')
  );

  /** @description Resolved label of the delete button (`buttons.delete.text`, default `common.delete`). */
  readonly deleteButtonLabel = computed<string>(() => this.buttons()?.delete?.text ?? 'common.delete');

  /**
   * @description Icon name of the delete button.
   * @summary `buttons.delete.icon`, default `trash` so the destructive action carries its icon
   * with no configuration.
   */
  readonly deleteIcon = computed<string | undefined>(() => this.buttons()?.delete?.icon ?? 'trash');

  /** @description Whether the delete icon sits after the label (`buttons.delete.iconSlot: 'end'`). */
  readonly deleteIconEnd = computed<boolean>(() => this.buttons()?.delete?.iconSlot === 'end');

  /** @description Resolved color of the delete button (`buttons.delete.color`, default `danger`). */
  readonly deleteColor = computed<ElementColor>(() => this.buttons()?.delete?.color ?? 'danger');

  /** @description Resolved fill of the delete button (`buttons.delete.fill`, default `solid`). */
  readonly deleteFill = computed<ElementFill>(() => this.buttons()?.delete?.fill ?? 'solid');

  /** @description Resolved expansion of the delete button (`buttons.delete.expand`, default `default`). */
  readonly deleteExpand = computed<ButtonExpand>(() => this.buttons()?.delete?.expand ?? 'default');

  /** @description Resolved color of the clear / back button (`buttons.clear.color`, default `default`). */
  readonly clearColor = computed<ElementColor>(() => {
    const clear = this.buttons()?.clear;
    return typeof clear === 'object' && clear.color ? clear.color : 'default';
  });

  /** @description Resolved fill of the clear / back button (`buttons.clear.fill`, default `clear`). */
  readonly clearFill = computed<ElementFill>(() => {
    const clear = this.buttons()?.clear;
    return typeof clear === 'object' && clear.fill ? clear.fill : 'clear';
  });

  /** @description Resolved expansion of the clear / back button (`buttons.clear.expand`, default `default`). */
  readonly clearExpand = computed<ButtonExpand>(() => {
    const clear = this.buttons()?.clear;
    return typeof clear === 'object' && clear.expand ? clear.expand : 'default';
  });

  /**
   * @description Runtime disabled registry of the form's handler-gated actions.
   * @summary A model-route handler writes a boolean per action id (`submit`, `secondary`);
   * an omitted key or `undefined` releases the action. Both gated buttons resolve as
   * `runtime value ?? configured value ?? false`, so one registry gates both. Resets on
   * submit completion and on operation change; the handler re-writes at will.
   */
  readonly disabledRegistry = model<Partial<Record<'submit' | 'secondary', boolean>>>({});

  /** @description Whether the secondary action renders (a configured `buttons.secondary` object). */
  readonly showSecondaryButton = computed<boolean>(() => !!this.buttons()?.secondary);

  /**
   * @description Resolved label of the secondary action button.
   * @summary `buttons.secondary.text`, else its `event` key, else `secondary`; resolved through
   * the translation pipe like the clear label.
   */
  readonly secondaryButtonLabel = computed<string>(() => {
    const secondary = this.buttons()?.secondary;
    return secondary?.text ?? secondary?.event ?? 'secondary';
  });

  /** @description Resolved color of the secondary action button (default `primary`). */
  readonly secondaryColor = computed<ElementColor>(() => this.buttons()?.secondary?.color ?? 'primary');

  /** @description Resolved fill of the secondary action button (default `solid`). */
  readonly secondaryFill = computed<ElementFill>(() => this.buttons()?.secondary?.fill ?? 'solid');

  /** @description Resolved expansion of the secondary action button (default `default`). */
  readonly secondaryExpand = computed<ButtonExpand>(() => this.buttons()?.secondary?.expand ?? 'default');

  /** @description Icon name of the secondary action button; undefined renders no icon element. */
  readonly secondaryIcon = computed<string | undefined>(() => this.buttons()?.secondary?.icon);

  /** @description Whether the secondary icon sits after the label (`buttons.secondary.iconSlot: 'end'`). */
  readonly secondaryIconEnd = computed<boolean>(() => this.buttons()?.secondary?.iconSlot === 'end');

  /**
   * @description Render context handed to a configured `buttons.secondary.disabled` function.
   * @summary Built on each resolution with the current model, operation and, for form
   * operations, the active form group.
   */
  protected readonly secondaryContext = computed<ICrudFormSecondaryContext>(() => ({
    model: this.model() as Model | undefined,
    operation: (this.operation() ?? undefined) as CrudOperations | undefined,
    formGroup: this.isFormOperation ? this.resolvedFormGroup : undefined,
  }));

  /**
   * @description Resolved disabled state of the secondary action button.
   * @summary Runtime registry value, else the configured `disabled` (boolean or context
   * function), else `false`. The function form is only as reactive as the registry write:
   * a closure over a mutable external does not re-evaluate by itself.
   */
  readonly secondaryDisabled = computed<boolean>(() => {
    const runtime = this.disabledRegistry()['secondary'];
    if (runtime !== undefined) return runtime;
    const disabled = this.buttons()?.secondary?.disabled;
    if (disabled === undefined) return false;
    return typeof disabled === 'function' ? disabled(this.secondaryContext()) : disabled;
  });

  /**
   * @description Resolved disabled state of the submit button.
   * @summary Runtime registry value, else `false` — the same registry that gates the secondary
   * action, so the handler-controlled disabled applies to BOTH buttons (owner decision).
   * A disabled submit is a hard gate that never reaches {@link DcfCrudFormComponent.submit}.
   */
  readonly submitDisabled = computed<boolean>(() => this.disabledRegistry()['submit'] ?? false);

  /**
   * @description Handler-writable options registry for the form's fields.
   * @summary A model-route handler writes entries keyed by the field `name()`; a value is either
   * a ready options array or a `() => Promise<InputOption[]>` resolver the field re-invokes when
   * a new function reference arrives. The signal reference is published to the render session's
   * globals (`fieldOptionsRegistry`) — no new DI token — and every crud-field of the tree joins
   * by its own name. A form rendered without a session (plain template usage) publishes nothing,
   * so its fields keep their static options.
   */
  readonly fieldOptions = model<Record<string, CrudFormFieldOptions>>({});

  constructor() {
    super();
    // Publish the field-options registry signal reference to the render session globals; the
    // reference is stable, so registry writes never re-materialize the rendered tree. Re-runs
    // when a session arrives or changes.
    effect(() => {
      const session = this.session();
      if (session) {
        const globals = (session.globals ??= {});
        globals['fieldOptionsRegistry'] = this.fieldOptions;
      }
    });
  }

  /**
   * @description Children decorated with the resolved page form group.
   * @summary The renderer materializes definition props as component inputs, so injecting
   * `parentForm` here gives every crud-field the exact form group the form validates — without
   * it the fields mount disconnected control-less instances and error messages never render.
   * Cached in a `computed` so the renderer receives stable references between change detections
   * (fresh clones per cycle would loop re-materialization forever).
   */
  protected readonly decoratedChildren = signal<RenderDefinition[]>([]);

  /**
   * @description Publishes children decorated with the resolved form group.
   * @summary The renderer materializes definition props as component inputs, so injecting
   * `parentForm` here gives every crud-field the exact form group the form validates — without
   * it the fields mount disconnected control-less instances and error messages never render.
   * Published into a signal (once per children/form change): handing the renderer fresh clones
   * per change detection would loop re-materialization forever.
   * @return {void}
   */
  private publishDecoratedChildren(): void {
    const list = (this.children() || []) as RenderDefinition[];
    const parentHidden = this.visibility()?.hidden === true || isDefinitionVisibilityHidden(this.props());
    const parentIncludeHidden =
      this.includeHidden() ||
      this.props()?.['includeHidden'] === true ||
      this.session()?.globals?.['includeHidden'] === true;
    const extraProps: Record<string, unknown> = {
      ...(parentHidden ? { visibility: { hidden: true } } : {}),
      ...(parentIncludeHidden ? { includeHidden: true } : {}),
    };
    const hasExtra = Object.keys(extraProps).length > 0;
    if (!this.isFormOperation) {
      if (!hasExtra) {
        if (this.decoratedChildren() !== list) this.decoratedChildren.set(list);
        return;
      }
      this.decoratedChildren.set(
        list.map((child) => ({
          ...child,
          props: { ...(child.props ?? {}), ...extraProps },
        }))
      );
      return;
    }
    // Only a REAL provisioned group is injected: the session owns engine-rendered trees, and
    // template-mounted usage provides one through the inherited parentForm input. The empty
    // fallback must NEVER be injected — fields would bind to a control-less group and throw on materialization.
    const form =
      this.formGroup instanceof FormGroup
        ? this.formGroup
        : this.parentForm() instanceof FormGroup
          ? (this.parentForm() as FormGroup)
          : undefined;
    if (!(form instanceof FormGroup)) {
      if (!hasExtra) {
        if (this.decoratedChildren() !== list) this.decoratedChildren.set(list);
        return;
      }
      this.decoratedChildren.set(
        list.map((child) => ({
          ...child,
          props: { ...(child.props ?? {}), ...extraProps },
        }))
      );
      return;
    }
    const current = this.decoratedChildren();
    const sameEntries = (left: Record<string, unknown>, right: Record<string, unknown>): boolean =>
      Object.keys(left).length === Object.keys(right).length &&
      Object.keys(left).every(
        (key) => Object.prototype.hasOwnProperty.call(right, key) && Object.is(left[key], right[key])
      );
    // Stable definitions keep nested renderers from rebuilding fields on repeated form publication.
    const unchanged =
      current.length === list.length &&
      current.every((published, index) => {
        const child = list[index];
        const childRecord = child as unknown as Record<string, unknown>;
        const publishedRecord = published as unknown as Record<string, unknown>;
        const childKeys = Object.keys(child).filter((key) => key !== 'props');
        const publishedKeys = Object.keys(published).filter((key) => key !== 'props');
        const sameChild =
          childKeys.length === publishedKeys.length &&
          childKeys.every(
            (key) =>
              Object.prototype.hasOwnProperty.call(published, key) && Object.is(childRecord[key], publishedRecord[key])
          );
        const props: Record<string, unknown> = {
          ...(child.props ?? {}),
          ...extraProps,
          parentForm: form,
          fieldOptionsRegistry: this.fieldOptions,
        };
        if (this.operation()) props['operation'] = this.operation();
        return sameChild && sameEntries(props, published.props ?? {});
      });
    if (unchanged) return;
    this.decoratedChildren.set(
      list.map((child) => ({
        ...child,
        props: { ...(child.props ?? {}), ...extraProps, parentForm: form, fieldOptionsRegistry: this.fieldOptions },
      }))
    );
  }

  /**
   * @description Reacts to children/form input changes re-publishing the decorated children.
   * @param {SimpleChanges} changes - The input changes.
   * @return {void}
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['children'] || changes['parentForm']) this.publishDecoratedChildren();
    if (changes['operation']) this.disabledRegistry.set({});
  }

  /**
   * @description Lifecycle hook initializing the form directive and resolving initial form group state.
   * @return {Promise<void>} Resolves when initialization completes.
   */
  override async initialize(): Promise<void> {
    if (!this.formGroup && this.session()?.formGroup) this.formGroup = this.session()?.formGroup;
    await super.initialize();
  }

  /**
   * @description Angular OnInit lifecycle hook initializing the form state.
   * @return {void}
   */
  async ngOnInit(): Promise<void> {
    this.publishDecoratedChildren();
    await this.initialize();
    this.publishDecoratedChildren();
  }

  /**
   * @description Validates and submits the active reactive form.
   * @summary Evaluates form validity; on validation failure emits submitInvalidEvent and returns false;
   * on success emits submitEvent for the model directive to dispatch.
   * @param {SubmitEvent} [event] Optional native form submission event.
   * @param {string} [eventName] Optional event name override.
   * @param {string} [componentName] Optional component name override.
   * @return {Promise<boolean | void>} Resolution status of the submission.
   */
  override async submit(event?: SubmitEvent, eventName?: string, componentName?: string): Promise<boolean | void> {
    if (event) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    // Hard gate: a registry-disabled submit never reaches the validation path, keeping the
    // invalid-form (submitInvalidEvent) path untouched. The native event is still prevented.
    if (this.submitDisabled()) {
      return;
    }
    const fg = this.resolvedFormGroup;
    if (!this.formGroup) {
      this.formGroup = fg;
    }

    const handlerKeys = Object.keys(this.handlers() || {});
    const resolvedEventName =
      eventName ||
      this.action() ||
      (handlerKeys.includes('login')
        ? 'login'
        : handlerKeys.length === 1
          ? handlerKeys[0]
          : ComponentEventNames.Submit);

    const result = await super.submit(event, resolvedEventName, componentName || 'DcfCrudFormComponent');
    // Submit completed (valid or invalid): release the runtime disabled registry so the
    // handler re-gates with fresh state.
    this.disabledRegistry.set({});
    if (result === false) {
      // zoneless: markAsTouched alone never re-renders engine-materialized fields
      this.appRef.tick();
      this.submitInvalidEvent.emit();
      return false;
    }

    return result;
  }

  /**
   * @description Handles delete operations by emitting delete submit events.
   * @return {void}
   */
  handleDelete(): void {
    super.submitEventEmit(
      this.model(),
      'DcfCrudFormComponent',
      ComponentEventNames.Submit,
      this.handlers(),
      OperationKeys.DELETE
    );
  }

  /**
   * @description Handles the secondary action by emitting its own submit event.
   * @summary Dispatches through the same channel as {@link DcfCrudFormComponent.handleDelete}
   * with the configured `event` key (default `secondary`), so the handler resolution picks the
   * member named like the key (or its `handle` fallback). Never reuses `action()` or the
   * submit event name.
   * @return {void}
   */
  handleSecondary(): void {
    const secondary = this.buttons()?.secondary;
    super.submitEventEmit(this.model(), 'DcfCrudFormComponent', secondary?.event || 'secondary', this.handlers());
  }
}
