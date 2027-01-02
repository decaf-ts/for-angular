/**
 * @module lib/directives/DcfFormDirective
 * @description Fundamental directive for reactive forms and CRUD operations in Decaf applications.
 * @summary Defines {@link DcfFormDirective}, extending {@link DcfParentComponentDirective} to manage
 * FormGroup/FormArray initialization, validation, action buttons, and event submissions.
 */
import { Location } from '@angular/common';
import { AfterViewInit, computed, Directive, inject, input, OnDestroy, output } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { CrudOperations, OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import {
  ComponentEventNames,
  FieldDefinition,
  TransactionHooks,
  UIFunctionLike,
  UIModelMetadata,
} from '@decaf-ts/ui-decorators';
import { timer } from 'rxjs';
import type { CardSize } from '../../components/card/theme';
import { NgxFormService } from '../../services/NgxFormService/NgxFormService';
import { isFormOperation } from '../../shared/helpers';
import { ActionRoles } from '../../shared/constants';
import { ICrudFormButtons, ICrudFormEvent, IFormElement, IRenderedModel } from '../../shared/interfaces';
import { FieldUpdateMode, FormParent, HTMLFormTarget, KeyValue } from '../../shared/types';
import { DcfParentComponentDirective } from '../parent-component/parent-component.directive';

/**
 * @description Event keys never used as an implicit submit event name.
 * @summary Every `ComponentEventNames` and `TransactionHooks` value except
 * `ComponentEventNames.Submit`, derived from the ui-decorators constants so new ones stay covered.
 */
const NON_SUBMIT_EVENT_NAMES: ReadonlySet<string> = new Set<string>(
  [...Object.values(ComponentEventNames), ...Object.values(TransactionHooks)].filter(
    (name) => name !== ComponentEventNames.Submit
  )
);

/**
 * @description Abstract base directive for reactive CRUD and multi-step forms.
 * @summary Coordinates reactive form instances with {@link NgxFormService}, validates submits
 * before emitting `submitEvent`, and binds form action buttons. Model directives dispatch the
 * resulting event and own default persistence.
 * @class DcfFormDirective
 * @extends {DcfParentComponentDirective}
 * @implements {AfterViewInit}
 * @implements {IFormElement}
 * @implements {OnDestroy}
 * @implements {IRenderedModel}
 */
@Directive()
export abstract class DcfFormDirective
  extends DcfParentComponentDirective
  implements AfterViewInit, IFormElement, OnDestroy, IRenderedModel
{
  /**
   * @description Injected platform Location service for navigation back actions.
   */
  override location: Location = inject(Location);

  /** @description Card size preset of the card wrapping the form; `blank` (no surface) by default. */
  readonly card = input<CardSize, CardSize | undefined>('blank', {
    transform: (value) => value ?? 'blank',
  });

  /**
   * @description Whether the form fills the viewport height.
   * @summary When true the card renders inside a fullscreen `ngx-decaf-container`; when false (default)
   * no container is added.
   * @type {boolean}
   */
  readonly fullscreen = input(false, { transform: (value: boolean | undefined) => value ?? false });

  /**
   * @description Whether the layout rendered by this form uses the flex row mode.
   * @summary Unset, the `flexMode` model prop applies (`@uimodel`, `@uilayout` or `@uichild`
   * props); an explicit value wins. A `@uichild` therefore overrides the linked model's own
   * layout exactly like every other declared prop this directive exposes as an input.
   * @type {InputSignal<boolean | undefined>}
   */
  readonly flexMode = input<boolean | undefined>(undefined);

  /**
   * @description Effective layout mode handed to `ngx-decaf-layout`: the `flexMode` input, else
   * the model's `flexMode` prop, else grid (`false`).
   * @type {Signal<boolean>}
   */
  protected readonly layoutFlexMode = computed<boolean>(
    () => this.flexMode() ?? (this.modelProps()['flexMode'] as boolean | undefined) ?? false
  );

  /**
   * @description Bound FormGroup or FormArray instance managed by this directive.
   */
  formGroup: FormParent | undefined = undefined;

  /**
   * @description Whether form data should deep merge with existing models.
   */
  readonly deepMerge = input<boolean>(false);

  /**
   * @description Form path in nested model graphs.
   */
  readonly path = input<string>('');

  /**
   * @description Whether multiple records are edited as a FormArray.
   */
  readonly multiple = input<boolean>(false);

  /**
   * @description Update trigger mode for validation ('change' | 'blur' | 'submit').
   */
  readonly updateOn = input<FieldUpdateMode>('change');

  /**
   * @description HTML target destination for standard form submissions.
   */
  readonly target = input<HTMLFormTarget>('_self');

  /**
   * @description Submission mode or HTTP method.
   */
  readonly method = input<'get' | 'post' | 'event'>('event');

  /**
   * @description Action buttons configuration.
   */
  readonly buttons = input<ICrudFormButtons | undefined>(undefined);

  /**
   * @description Custom action identifier sent with submit event.
   */
  readonly action = input<string | undefined>(undefined);

  /**
   * @description Unique renderer identifier.
   */
  readonly rendererId = input<string | undefined>(undefined);

  /**
   * @description Whether clear/reset actions are permitted.
   */
  readonly allowClear = input<boolean>(false);

  /**
   * @description Output event emitted on form submission.
   */
  readonly submitEvent = output<ICrudFormEvent>();

  /** @description Zero-based index of the active group when the form is backed by a FormArray. */
  protected activeFormGroupIndex: number = 0;

  /** @description Whether the current CRUD operation uses reactive form state. */
  protected get isFormOperation(): boolean {
    return isFormOperation(this.operation());
  }

  /** @description Active group resolved from the current form array index. */
  get activeFormGroup(): FormParent {
    return this.getFormArrayIndex(this.activeFormGroupIndex) as FormParent;
  }

  /** @description Initializes the form directive and removes form state for read-only operations.
   * @summary Delegates base model setup, then clears the form group for READ and DELETE operations.
   * @return {Promise<void>} Resolves when inherited initialization completes.
   */
  override async initialize(): Promise<void> {
    await super.initialize();

    if (!this.isFormOperation) {
      this.formGroup = undefined;
    }
  }

  /** @description Runs a change-detection pass after the form view initializes.
   * @return {Promise<void>} Resolves after the change detector runs.
   */
  async ngAfterViewInit(): Promise<void> {
    this.changeDetectorRef.detectChanges();
  }

  /** @description Releases inherited resources and unregisters the active form group.
   * @return {Promise<void>} Resolves after inherited teardown and registry cleanup.
   */
  override async ngOnDestroy(): Promise<void> {
    await super.ngOnDestroy();
    if (this.formGroup) {
      NgxFormService.unregister(this.formGroup);
    }
  }

  /**
   * @description Resolves the FormGroup or FormArray at the given index.
   * @param {number} index - Index in form array or zero.
   * @return {FormParent | undefined} Resolved form group.
   */
  getFormArrayIndex(index: number): FormParent | undefined {
    if (this.multiple() && !(this.formGroup instanceof FormArray)) {
      return undefined;
    }

    if (!(this.formGroup instanceof FormArray) && this.formGroup) {
      if (this.formGroup.disabled) {
        (this.formGroup as FormParent).enable();
      }
      return this.formGroup;
    }

    if (!this.formGroup) {
      return undefined;
    }

    const formGroup = (this.formGroup as FormArray).at(index) as FormGroup;
    if (formGroup?.disabled) {
      (formGroup as FormParent).enable();
    }
    if (formGroup) {
      const currentChildren = (this.children() || []) as unknown[];
      if (currentChildren.length) {
        this.changeDetectorRef.detectChanges();
      }
    }
    return formGroup || undefined;
  }

  /** @description Resolves this component's form group without falling back to an ancestor.
   * @param {FormParent | undefined} parentForm - Parent form tree.
   * @param {string | undefined} childOf - Dotted control path owned by this component.
   * @param {boolean} [multiple] - Whether this component requires a FormArray.
   * @return {FormParent | undefined} The control at the path, if it has the required shape.
   */
  resolveOwnFormGroup(
    parentForm: FormParent | undefined,
    childOf: string | undefined,
    multiple: boolean = this.multiple()
  ): FormParent | undefined {
    if (parentForm instanceof FormArray) return parentForm;
    if (!(parentForm instanceof FormGroup) || !childOf) return undefined;

    const control = parentForm.get(childOf);
    if (multiple) return control instanceof FormArray ? control : undefined;
    return control instanceof FormGroup || control instanceof FormArray ? control : undefined;
  }

  /**
   * @description Handles form reset or cancellation.
   */
  handleReset(): void {
    const compName = (this as KeyValue)['componentName'] || this.constructor.name;
    if (this.isModalChild()) {
      return this.submitEventEmit(null, compName, ActionRoles.cancel);
    }
    if (![OperationKeys.DELETE, OperationKeys.READ].includes(this.operation() as OperationKeys) && this.allowClear()) {
      if (this.formGroup instanceof FormGroup) {
        return NgxFormService.reset(this.formGroup);
      }
    }
    this.location.back();
  }

  /**
   * @description Validates and submits the active reactive form.
   * @param {SubmitEvent} [event] - Optional DOM form submit event.
   * @param {string} [eventName] - Optional override event name.
   * @param {string} [componentName] - Optional override component name.
   * @return {Promise<boolean | void>} Resolution status of the submission.
   * @summary Emits the submit event when the form data is not empty, or when it is empty only because display
   * elements without a value were omitted (`NgxFormService.hasEmptyDisplay`).
   */
  override async submit(event?: SubmitEvent, eventName?: string, componentName?: string): Promise<boolean | void> {
    if (event) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    const formGroup = this.formGroup as FormGroup;
    if (!formGroup) {
      return;
    }

    const isValid = NgxFormService.validateFields(formGroup);

    /** @description Collects validation errors from the form group's direct controls.
     * @return {KeyValue} Map from control name to its current error object.
     */
    function getFormErrors(): KeyValue {
      const errors = {} as KeyValue;
      Object.keys(formGroup.controls).forEach((key) => {
        const control = formGroup.get(key);
        if (control && control.errors) {
          errors[key] = control.errors;
        }
      });
      return errors;
    }

    if (!isValid) {
      this.log
        .for(this.submit)
        .warn(`Form is invalid. Please correct the errors and try again. ${JSON.stringify(getFormErrors())}`);
      this.changeDetectorRef.detectChanges();
      NgxFormService.enableAllGroupControls(formGroup);
      return false;
    }

    this.changeDetectorRef.detectChanges();
    const data = NgxFormService.getFormData(formGroup, this.model() as Model);
    if (Object.keys(data).length > 0 || NgxFormService.hasEmptyDisplay(formGroup)) {
      return this.submitEventEmit(data, componentName, this.resolveSubmitEventName(eventName), this.handlers());
    }
  }

  /**
   * @description Resolves the event name a form submit dispatches under.
   * @summary Explicit event name first, then `action()`, then a declared `login` handler, then the
   * only declared handler key when it is not a known non-submit event (`ComponentEventNames` and
   * `TransactionHooks` values except `ComponentEventNames.Submit`), else `ComponentEventNames.Submit`.
   * @param {string} [eventName] - Explicit event name override.
   * @return {string} Resolved submit event name.
   */
  protected resolveSubmitEventName(eventName?: string): string {
    if (eventName) return eventName;
    if (this.action()) return this.action() as string;
    const handlerKeys = Object.keys(this.handlers() || {});
    if (handlerKeys.includes('login')) return 'login';
    if (handlerKeys.length === 1 && !NON_SUBMIT_EVENT_NAMES.has(handlerKeys[0])) return handlerKeys[0];
    return ComponentEventNames.Submit;
  }

  /** @description Emits a normalized CRUD form event with the selected handler and role.
   * @param {unknown} data - Submitted data or validation/cancellation payload.
   * @param {string} [componentName] - Optional component name overriding the host name.
   * @param {string} [eventName] - Optional event name overriding the configured action.
   * @param {Record<string, UIFunctionLike>} [handlers] - Optional named handlers for dispatch.
   * @param {CrudOperations} [role] - Optional CRUD role overriding the active operation.
   * @return {void} Emits the normalized event through `submitEvent`.
   */
  protected submitEventEmit(
    data: unknown,
    componentName?: string,
    eventName?: string,
    handlers?: Record<string, UIFunctionLike>,
    role?: CrudOperations
  ): void {
    const name = this.resolveSubmitEventName(eventName);
    const currentHandlers = handlers || this.handlers() || {};
    const handler = currentHandlers[name] || undefined;
    const compName = componentName || (this as KeyValue)['componentName'] || this.constructor.name;
    const resolvedRole = (role || this.operation() || OperationKeys.CREATE) as unknown as ICrudFormEvent['role'];
    this.submitEvent.emit({
      data,
      component: compName,
      name,
      role: resolvedRole,
      handler: handler,
      handlers: currentHandlers,
      ...(this.operation() !== OperationKeys.CREATE ? { modelId: this.modelId() } : {}),
    });
  }

  /** @description Selects the form group and child metadata for a one-based page index.
   * @param {number} page - One-based page whose group and fields should become active.
   * @return {UIModelMetadata | UIModelMetadata[] | FieldDefinition | undefined} Matching page content when immediately available.
   */
  override getActivePage(page: number): UIModelMetadata | UIModelMetadata[] | FieldDefinition | undefined {
    if (!(this.formGroup instanceof FormArray)) {
      this.formGroup = this.formGroup?.parent as FormArray;
    }
    if (this.formGroup instanceof FormArray) {
      this.formGroup = (this.formGroup as FormArray).at(page - 1) as FormGroup;
    }
    this.activePage = undefined;
    const childrenList = (this.children() || []) as UIModelMetadata[];
    this.timerSubscription = timer(10).subscribe(() => {
      this.activePage = childrenList.filter((c) => c.props?.['page'] === page);
      // plain-property write from a timer outside Angular's scheduler: without an explicit CD
      // pass, OnPush/zoneless hosts never re-render the newly resolved page
      this.changeDetectorRef.detectChanges();
    });
    if (this.activePage) {
      return this.activePage;
    }
    return undefined;
  }
}
