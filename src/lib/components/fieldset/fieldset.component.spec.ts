/**
 * @module lib/components/fieldset/fieldset.component.spec
 * @description Proof-backed unit tests for DcfFieldsetComponent (checks C1-C20).
 * @summary Covers form-context resolution and the edit/read render branches (C1-C5), the
 * add/duplicate/max/update/reorder/clear item lifecycle (C6-C11), the modal-confirmed removal
 * gate and the guarded DELETE event contract (C12-C15), read-mode data binding (C16-C18), the
 * `@Dynamic()` registry plus public-apis export (C19) and an in-suite mount/unmount smoke for
 * the end-of-task validation slice (C20 — the chain itself is executed and recorded per
 * command in the builder's report). Every test title carries its check id from
 * `workdocs/ai/specs/features/phase-3/fieldset/checks.md`.
 *
 * C12-C14 drive the REAL `presentModalConfirm` helper end to end (the modal feature is
 * landed). The Angular vitest builder forbids module mocking, so the overlay boundary is
 * spied instead: `IonModal.prototype.present` resolves immediately and
 * `IonModal.prototype.onDidDismiss` settles with the role each scenario needs — the helper,
 * the engine creation and the confirm component all stay real, and the payload is asserted
 * on the created `DcfModalConfirmComponent` instance.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Injector, provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model, model as modelDecorator, required, type ModelArg } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, HTML5InputTypes } from '@decaf-ts/ui-decorators';
import { IonModal, provideIonicAngular } from '@ionic/angular';
import type { ItemReorderEventDetail } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { of, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { NgxFormService } from '../../services/NgxFormService/NgxFormService';
import type { IDcfRenderSession } from '../../engine/interfaces';
import { DcfEmptyStateComponent } from '../empty-state/empty-state.component';
import libEn from '../../i18n/data/en.json';
import * as api from '../../public-apis';
import { ActionRoles, BaseComponentProps, FORM_LAYOUT_GRID_GAPS, FormLayoutGaps } from '../../shared/constants';
import type { IFormComponentProperties } from '../../shared/interfaces';
import type { DecafRepository, KeyValue } from '../../shared/types';
import { DcfCardComponent } from '../card/card.component';
import { cardTheme } from '../card/theme';
import { DcfLayoutComponent } from '../layout/layout.component';
import { DcfListItemComponent } from '../list/list-item/list-item.component';
import type { DcfModalConfirmComponent } from '../modal/modal-confirm.component';
import { DcfFieldsetComponent } from './fieldset.component';
import { DcfRadioComponent } from '../form-elements/radio/radio.component';
import { fieldsetTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/** @description Child fixture used to prove nested validation of fieldset submit rows. */
@modelDecorator()
class FieldsetSubmitChild extends Model {
  /** @description Required item name. */
  @required()
  name!: string;

  /** @description Required radio selection with a default. */
  @required()
  sets!: string;

  /** @description Optional partial-entry text. */
  notes?: string;

  constructor(args: ModelArg<FieldsetSubmitChild> = {}) {
    super(args);
  }
}

/**
 * @description Repository stand-in for the door-2/door-4 guards.
 * @summary The fieldset only tests truthiness of the binding and carries it into the event
 * context; no repository call is ever made by the component (door 4 — removal is local).
 * @type {DecafRepository<Model>}
 */
const FAKE_REPOSITORY = { adapter: 'fake' } as unknown as DecafRepository<Model>;

/**
 * @description The `component.fieldset` section of the bundled en catalog.
 * @return {KeyValue} The catalog section.
 */
function catalogFieldset(): KeyValue {
  return (libEn['component'] as KeyValue)['fieldset'] as KeyValue;
}

/**
 * @description Resolves a dotted key against the bundled en catalog.
 * @summary Interpolates positional `{0}`-style placeholders like ngx-translate's parser,
 * falling back to the key itself when missing.
 * @param {string} key - Dotted catalog key.
 * @param {KeyValue} [params] - Interpolation parameters.
 * @return {string} The resolved value or the key.
 */
function resolveTranslation(key: string, params?: KeyValue): string {
  const resolved = key
    .split('.')
    .reduce<unknown>((acc, part) => (acc && typeof acc === 'object' ? (acc as KeyValue)[part] : undefined), libEn);
  const text = typeof resolved === 'string' ? resolved : key;
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match: string, name: string) =>
    params[name] !== undefined ? String(params[name]) : match
  );
}

/**
 * @description Builds the synchronous TranslateService mock used by the fieldset TestBed.
 * @summary `instant` and `get` return observables: `NgxTranslateService.translate` wraps
 * `instant` with `firstValueFrom`, and the `translate` pipe subscribes to `get`.
 * @return {TranslateService} Mocked service.
 */
function createTranslateServiceMock(): TranslateService {
  const resolve = (key: string | string[], params?: KeyValue): string =>
    Array.isArray(key) ? key.map((k) => resolveTranslation(k, params)).join(',') : resolveTranslation(key, params);
  return {
    onTranslationChange: new Subject(),
    onLangChange: new Subject(),
    onFallbackLangChange: new Subject(),
    getCurrentLang: (): string => 'en',
    getFallbackLang: (): string => 'en',
    instant: (key: string | string[], params?: KeyValue) => of(resolve(key, params)),
    get: (key: string | string[], params?: KeyValue) => of(resolve(key, params)),
  } as unknown as TranslateService;
}

/**
 * @description Builds a FormArray of plain FormGroup scaffolds.
 * @summary Each group carries one empty FormControl per key, the minimal structure the
 * engine-created fieldset groups have.
 * @param {number} groups - Number of child groups.
 * @param {string[]} keys - Control names per group.
 * @return {FormArray} The fixture array.
 */
function buildFormArray(groups: number, keys: string[]): FormArray {
  return new FormArray(
    Array.from({ length: groups }, () => new FormGroup(Object.fromEntries(keys.map((k) => [k, new FormControl('')]))))
  );
}

/**
 * @description Builds one layout child definition resolved by the engine.
 * @summary `ngx-decaf-empty-state` is the cheap registered tag the layout spec also uses;
 * `props.name` is what the read-mode value mapping reads from each data entry.
 * @param {string} name - Data key this child renders.
 * @param {KeyValue} [props] - Extra child-declared props merged over the defaults.
 * @return {KeyValue} The child definition.
 */
function child(name: string, props: KeyValue = {}): KeyValue {
  return { tag: 'ngx-decaf-empty-state', props: { name, row: 1, title: name, ...props } };
}

/**
 * @description Builds the reorder event the ion-reorder-group contract delivers.
 * @param {number} from - Source index.
 * @param {number} to - Target index.
 * @return {CustomEvent<ItemReorderEventDetail>} The event, with a spied `complete`.
 */
function reorderEvent(from: number, to: number): CustomEvent<ItemReorderEventDetail> {
  return {
    detail: { from, to, complete: vi.fn(), items: [] },
  } as unknown as CustomEvent<ItemReorderEventDetail>;
}

describe('DcfFieldsetComponent (fieldset checks)', () => {
  let fixture: ComponentFixture<DcfFieldsetComponent>;
  let component: DcfFieldsetComponent;

  /**
   * @description Spies the overlay boundary so the real confirm helper settles in jsdom.
   * @summary `present` resolves immediately and `onDidDismiss` settles once with the given
   * role; the helper, engine creation and confirm component stay real.
   * @param {string} resolvedRole - Role the next dismissal resolves with.
   * @return {{ present: ReturnType<typeof vi.fn>; dismiss: ReturnType<typeof vi.fn> }} The boundary spies.
   */
  function spyModalBoundary(resolvedRole: string) {
    const present = vi
      .spyOn(IonModal.prototype as unknown as { present: () => Promise<boolean> }, 'present')
      .mockResolvedValue(true);
    const dismiss = vi.spyOn(IonModal.prototype, 'onDidDismiss').mockResolvedValueOnce({ role: resolvedRole } as never);
    return { present, dismiss };
  }

  /**
   * @description Resolves the last component instance the engine created.
   * @summary The modal helpers create through `NgxRenderingEngine.createComponent`; the last
   * result since the create spy was armed is the created confirm modal.
   * @param {ReturnType<typeof vi.fn>} createSpy - The spy over `NgxRenderingEngine.createComponent`.
   * @return {DcfModalConfirmComponent} The created confirm component.
   */
  function createdConfirm(createSpy: ReturnType<typeof vi.fn>): DcfModalConfirmComponent {
    const result = createSpy.mock.results[createSpy.mock.results.length - 1]?.value;
    return result as DcfModalConfirmComponent;
  }

  beforeEach(async () => {
    TestBed.resetTestingModule();
    NgxRenderingEngine.registerComponent('ngx-decaf-empty-state', DcfEmptyStateComponent, true);
    await TestBed.configureTestingModule({
      imports: [DcfFieldsetComponent, DcfRadioComponent],
      providers: [
        ...provideTestEngine(),
        // The app runs zone-based change detection (app.config) and the committed plain-field
        // state (plan door 1) relies on the full-view refresh that provides; the TestBed
        // defaults to zoneless, which only refreshes signal-dirtied views.
        provideZoneChangeDetection({ eventCoalescing: true }),
        // The embedded ion-list/ion-item/ion-reorder primitives resolve Ionic's asset paths at
        // custom-element setup; without the Ionic bootstrap (as in app.config) the jsdom
        // loader throws mid-change-detection and aborts rendering.
        provideIonicAngular(),
        provideRouter([]),
        { provide: TranslateService, useValue: createTranslateServiceMock() },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  /**
   * @description Creates the fieldset fixture with the given inputs and settled initialization.
   * @summary Inputs are applied before `ngOnInit` runs so form resolution and the operation
   * branch see the final configuration; the awaited promise settles after `initialize` (hence
   * `refresh`) completed and the first change detection rendered the view.
   * @param {KeyValue} [inputs] - Inputs applied through `setInput`.
   * @return {Promise<ComponentFixture<DcfFieldsetComponent>>} The created fixture.
   */
  async function createFieldset(inputs: KeyValue = {}): Promise<ComponentFixture<DcfFieldsetComponent>> {
    fixture = TestBed.createComponent(DcfFieldsetComponent);
    component = fixture.componentInstance;
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    await component.ngOnInit();
    fixture.detectChanges();
    return fixture;
  }

  /**
   * @description Casts the component instance to a loose record for protected-member access.
   * @param {DcfFieldsetComponent} instance - The component instance.
   * @return {KeyValue} The loose view of the instance.
   */
  function asInstance(instance: DcfFieldsetComponent): KeyValue {
    return instance as unknown as KeyValue;
  }

  it('LRM-C8: renders collection items from object entries without running their parser', async () => {
    const valueParserFn = vi.fn((): string => 'formatted');
    await createFieldset({
      mapper: { title: { property: 'createdAt', valueParserFn } },
      pk: 'id',
      multiple: true,
      operation: 'create',
    });

    asInstance(component)['getItems']([{ id: 3, createdAt: '2026-10-14' }]);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('1. 2026-10-14');
    expect(valueParserFn).not.toHaveBeenCalled();
  });

  /**
   * @description Queries the edit-branch root element.
   * @return {HTMLElement} The `.dcf-fieldset-component` root.
   */
  function editRoot(): HTMLElement {
    const el = fixture.nativeElement.querySelector('.dcf-fieldset-component');
    if (!el) {
      throw new Error('.dcf-fieldset-component is not rendered');
    }
    return el;
  }

  /**
   * @description Collects the rendered `ngx-decaf-layout` component instances.
   * @return {DcfLayoutComponent[]} The layout instances in render order.
   */
  function layouts(): DcfLayoutComponent[] {
    return fixture.debugElement
      .queryAll(By.directive(DcfLayoutComponent))
      .map((el) => el.componentInstance as DcfLayoutComponent);
  }

  /** @description Tracks child component instances materialized by the fieldset's inner layout. */
  function watchEmptyStateInstances(): Set<DcfEmptyStateComponent> {
    const instances = new Set<DcfEmptyStateComponent>();
    const ngOnInit = DcfEmptyStateComponent.prototype.ngOnInit;
    vi.spyOn(DcfEmptyStateComponent.prototype, 'ngOnInit').mockImplementation(function (this: DcfEmptyStateComponent) {
      instances.add(this);
      return ngOnInit.call(this);
    });
    return instances;
  }

  /** @description Reads child definitions from currently rendered layout instances. */
  function renderedChildren(): KeyValue[] {
    return layouts().flatMap((layout) => (layout.children() ?? []) as KeyValue[]);
  }

  /** @description Completes initialization for nested layouts before asserting dynamic children. */
  async function initializeLayouts(): Promise<void> {
    await Promise.all(layouts().map((layout) => layout.initialize()));
    fixture.detectChanges();
  }

  /** @description Builds a lightweight render session for nested dynamic components. */
  function renderSession(): IDcfRenderSession {
    return {
      operation: OperationKeys.CREATE,
      injector: TestBed.inject(Injector),
      componentRefs: [],
      subscriptions: [],
      destroyed: false,
      track: (): void => undefined,
      untrack: (): void => undefined,
      addSubscription: (): void => undefined,
      addTeardown: (): void => undefined,
      destroy: (): void => undefined,
    } as IDcfRenderSession;
  }

  /**
   * @description Collects the rendered `ngx-decaf-button` texts.
   * @return {string[]} Trimmed button texts in render order.
   */
  function buttonLabels(): string[] {
    return Array.from(fixture.nativeElement.querySelectorAll('ngx-decaf-button') as NodeListOf<HTMLElement>).map((el) =>
      (el.textContent || '').replace(/\s+/g, ' ').trim()
    );
  }

  /**
   * @description Reads the fieldset value with its KeyValue[] contract shape.
   * @summary The inherited `value` model is `unknown`-typed (Angular `ModelSignal` variance
   * prevents narrowing an inherited model's type parameter); the component keeps the
   * `KeyValue[]` semantics internally.
   * @return {KeyValue[]} The current value array.
   */
  function componentValue(): KeyValue[] {
    return (component.value() as KeyValue[]) || [];
  }

  it('C1: resolves formGroup by walking the dotted childOf path to the contacts FormArray and takes a FormArray parentForm directly', async () => {
    const root = new FormGroup({ contacts: buildFormArray(1, ['id', 'name']) });
    await createFieldset({ operation: OperationKeys.CREATE, parentForm: root, childOf: 'contacts' });
    expect(component.formGroup).toBe(root.controls['contacts']);

    const direct = buildFormArray(2, ['id', 'name']);
    await createFieldset({ operation: OperationKeys.CREATE, parentForm: direct });
    expect(component.formGroup).toBe(direct);
  });

  it('C2: max = 1 forces multiple to false, and multiple false forces ordenable to false', async () => {
    await createFieldset({ operation: OperationKeys.CREATE, parentForm: buildFormArray(1, ['name']), max: 1 });
    expect(component.multiple()).toBe(false);
    expect(component.ordenable()).toBe(false);

    await createFieldset({ operation: OperationKeys.CREATE, parentForm: buildFormArray(1, ['name']), multiple: false });
    expect(component.ordenable()).toBe(false);
  });

  it('C3: CREATE renders the edit branch (root class with the operation, translated legend, action buttons); READ with multiple renders the read branch; single mode renders edit', async () => {
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: buildFormArray(1, ['name']),
      title: 'component.fieldset.add',
    });
    expect(editRoot().classList.contains('dcf-fieldset-component')).toBe(true);
    expect(editRoot().classList.contains('create')).toBe(true);
    const cardTitle = editRoot().querySelector('ngx-decaf-card-title');
    expect(cardTitle?.textContent?.trim()).toBe(catalogFieldset()['add']);
    expect(editRoot().querySelector('.dcf-buttons-container')).toBeTruthy();

    await createFieldset({ operation: OperationKeys.READ, parentForm: buildFormArray(1, ['name']), title: 'Contacts' });
    expect(fixture.nativeElement.querySelector('.dcf-fieldset-component')).toBeNull();
    expect(fixture.nativeElement.querySelector('ngx-decaf-card-title')?.textContent?.trim()).toBe('Contacts');

    await createFieldset({ operation: OperationKeys.READ, parentForm: buildFormArray(1, ['name']), multiple: false });
    expect(editRoot().classList.contains('read')).toBe(true);
  });

  it('C4: first activation renders one layout with the active children, FormArray and operation', async () => {
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: buildFormArray(1, ['name']),
      multiple: false,
      children: [child('name'), child('email', { multiple: true })],
    });

    const rendered = layouts();
    expect(rendered.length).toBe(1);
    const layout = rendered[0];
    const layoutChildren = (layout?.children() ?? []) as KeyValue[];
    expect(layoutChildren.length).toBe(2);
    expect(layout?.parentForm()).toBe(component.formGroup);
    expect(layout?.operation()).toBe(OperationKeys.CREATE);
    expect(layoutChildren[0]?.['props']?.['activeFormGroupIndex']).toBe(0);
    expect(layoutChildren[0]?.['props']?.['arrayItem']).toBe(false);
    expect(layoutChildren[0]?.['props']).not.toHaveProperty('multiple');
    expect(layoutChildren[1]?.['props']?.['arrayItem']).toBe(false);
    expect(layoutChildren[1]?.['props']?.['multiple']).toBe(true);
  });

  it('C4b: multiple mode passes arrayItem and preserves declared child multiple', async () => {
    const formArray = buildFormArray(2, ['name']);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      multiple: true,
      required: true,
      session: renderSession(),
      children: [child('name'), child('email', { multiple: true })],
    });

    await fixture.whenStable();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderedChildren()[0]?.['props']?.['formGroup']).toBe(formArray.at(0));
    });
    const children = renderedChildren();
    expect(children[0]?.['props']?.['arrayItem']).toBe(true);
    expect(children[0]?.['props']).not.toHaveProperty('multiple');
    expect(children[1]?.['props']?.['arrayItem']).toBe(true);
    expect(children[1]?.['props']?.['multiple']).toBe(true);
  });

  it('rapid re-activation renders once with the latest active group and one child-list assignment', async () => {
    const formArray = buildFormArray(2, ['name']);
    const instances = watchEmptyStateInstances();
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      multiple: true,
      childOf: 'items',
      children: [child('name')],
    });
    component.handleUpdateItem(0);
    component.handleUpdateItem(1);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderedChildren()[0]?.['props']?.['activeFormGroupIndex']).toBe(1);
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-empty-state')).toHaveLength(1);
    });
    await fixture.whenStable();
    fixture.detectChanges();

    const children = renderedChildren();
    expect(children[0]?.['props']?.['formGroup']).toBe(formArray.at(1));
    expect(children[0]?.['props']?.['formControl']).toBe((formArray.at(1) as FormGroup).get('name'));
    expect(children[0]?.['props']?.['activeFormGroupIndex']).toBe(1);
    expect(instances.size).toBe(1);
  });

  it('creates a single-mode child once on first activation, including after later change detection', async () => {
    const instances = watchEmptyStateInstances();
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: buildFormArray(1, ['name']),
      multiple: false,
      required: true,
      session: renderSession(),
      children: [child('name')],
    });
    await fixture.whenStable();
    await initializeLayouts();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-empty-state')).toHaveLength(1);
    });
    await fixture.whenStable();
    fixture.detectChanges();

    expect(instances.size).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-empty-state')).toHaveLength(1);
  });

  it('first multiple CREATE render already carries the active group and keeps its child-list reference', async () => {
    const formArray = buildFormArray(2, ['name']);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      multiple: true,
      required: true,
      session: renderSession(),
      children: [child('name')],
    });

    await fixture.whenStable();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderedChildren()[0]?.['props']?.['formGroup']).toBe(formArray.at(0));
    });
    const firstChildren = renderedChildren();
    const firstReference = layouts()[0]?.children();
    expect(firstChildren[0]?.['props']?.['formGroup']).toBe(formArray.at(0));
    expect(firstChildren[0]?.['props']?.['formControl']).toBe((formArray.at(0) as FormGroup).get('name'));
    expect(firstChildren[0]?.['props']?.['activeFormGroupIndex']).toBe(0);

    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
    expect(layouts()[0]?.children()).toBe(firstReference);
  });

  it('handleCreateItem re-activates once and binds the newly appended group index', async () => {
    const formArray = buildFormArray(1, ['name']);
    const instances = watchEmptyStateInstances();
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      multiple: true,
      required: false,
      session: renderSession(),
      children: [child('name')],
    });

    await component.handleCreateItem();
    fixture.detectChanges();
    await initializeLayouts();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(instances.size).toBeGreaterThanOrEqual(1);
      expect(renderedChildren()[0]?.['props']?.['activeFormGroupIndex']).toBe(0);
    });
    expect(instances.size).toBe(1);
    expect(renderedChildren()[0]?.['props']?.['activeFormGroupIndex']).toBe(0);

    (formArray.at(0) as FormGroup).get('name')?.setValue('first');
    await component.handleCreateItem();
    fixture.detectChanges();
    await initializeLayouts();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(instances.size).toBeGreaterThanOrEqual(2);
      expect(renderedChildren()[0]?.['props']?.['activeFormGroupIndex']).toBe(1);
    });
    expect(instances.size).toBe(2);
    expect(renderedChildren()[0]?.['props']?.['formGroup']).toBe(formArray.at(1));
    expect(renderedChildren()[0]?.['props']?.['activeFormGroupIndex']).toBe(1);
  });

  it('update-in-place re-points children once to the trailing active group', async () => {
    const formArray = buildFormArray(2, ['name']);
    (formArray.at(0) as FormGroup).get('name')?.setValue('first');
    const instances = watchEmptyStateInstances();
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      multiple: true,
      required: false,
      _data: [{ name: 'first' }],
      session: renderSession(),
      children: [child('name')],
    });

    component.handleUpdateItem(0);
    fixture.detectChanges();
    await initializeLayouts();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(instances.size).toBeGreaterThanOrEqual(1);
    });
    expect(instances.size).toBe(1);
    await component.handleCreateItem();
    fixture.detectChanges();
    await initializeLayouts();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(instances.size).toBeGreaterThanOrEqual(2);
      expect(renderedChildren()[0]?.['props']?.['activeFormGroupIndex']).toBe(1);
    });

    expect(instances.size).toBe(2);
    expect(renderedChildren()[0]?.['props']?.['formGroup']).toBe(formArray.at(1));
    expect(renderedChildren()[0]?.['props']?.['activeFormGroupIndex']).toBe(1);
  });

  it('handleClear then reopen materializes one fresh child without a stale duplicate', async () => {
    const instances = watchEmptyStateInstances();
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: buildFormArray(1, ['name']),
      multiple: false,
      required: true,
      session: renderSession(),
      children: [child('name')],
    });
    await initializeLayouts();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(instances.size).toBeGreaterThanOrEqual(1);
    });
    expect(instances.size).toBe(1);

    component.handleClear();
    fixture.detectChanges();
    await component.handleCreateItem();
    fixture.detectChanges();
    await initializeLayouts();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(instances.size).toBeGreaterThanOrEqual(2);
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-empty-state')).toHaveLength(1);
    });

    expect(instances.size).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-empty-state')).toHaveLength(1);
  });

  it('C22: the edit layout receives the owning session and form parent, so nested fieldsets register their controls in the same form (BUG-22-09-2026-11)', async () => {
    const session = {
      operation: OperationKeys.CREATE,
      injector: TestBed.inject(Injector),
      componentRefs: [],
      subscriptions: [],
      destroyed: false,
      track: (): void => undefined,
      untrack: (): void => undefined,
      addSubscription: (): void => undefined,
      addTeardown: (): void => undefined,
      destroy: (): void => undefined,
    } as IDcfRenderSession;
    const parentForm = buildFormArray(1, ['name']);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm,
      multiple: false,
      children: [child('name')],
      session,
    });
    await fixture.whenStable();
    fixture.detectChanges();

    const layout = layouts()[0];
    expect(layout?.session()).toBe(session);
    expect(layout?.parentForm()).toBe(parentForm);
  });

  it('C5: in the read branch with refreshing true, the loading container renders and no item block does', async () => {
    await createFieldset({
      operation: OperationKeys.READ,
      parentForm: buildFormArray(1, ['name']),
      refreshing: true,
      children: [child('name')],
    });
    expect(fixture.nativeElement.querySelector('.dcf-loading-container')).toBeTruthy();
    const status = fixture.nativeElement.querySelector('[role="status"][aria-busy="true"]') as HTMLElement;
    expect(status).not.toBeNull();
    expect(status.getAttribute('aria-label')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.dcf-fieldset-read-item')).toBeNull();
  });

  it('C6: handleCreateItem adds two items and rebinds the active fields to each fresh group', async () => {
    const formArray = buildFormArray(1, ['name', 'email']);
    await createFieldset({ operation: OperationKeys.CREATE, parentForm: formArray, max: 2, children: [child('name')] });

    await component.handleCreateItem();
    await fixture.whenStable();
    fixture.detectChanges();

    (formArray.at(0) as FormGroup).get('name')?.setValue('John Doe');
    (formArray.at(0) as FormGroup).get('email')?.setValue('john@doe.dev');
    await component.handleCreateItem();
    fixture.detectChanges();

    expect(componentValue().length).toBe(1);
    expect(componentValue()[0]).toEqual({ name: 'John Doe', email: 'john@doe.dev' });
    expect(formArray.length).toBe(2);
    expect(component.items.length).toBe(1);
    expect(component.items[0].title).toBe('John Doe');
    expect(component.items[0].description).toBe('john@doe.dev');
    expect(component.items[0].index).toBe(1);

    await fixture.whenStable();
    fixture.detectChanges();
    let activeField = ((component.activePage as KeyValue[])?.[0]?.['props'] || {}) as KeyValue;
    expect(activeField['activeFormGroupIndex']).toBe(1);
    expect(activeField['formGroup']).toBe(formArray.at(1));
    expect(activeField['formControl']).toBe((formArray.at(1) as FormGroup).get('name'));
    expect(activeField['value']).toBe('');
    expect((layouts()[0]?.children() as KeyValue[])?.[0]?.['props']?.['formControl']).toBe(
      (formArray.at(1) as FormGroup).get('name')
    );

    (formArray.at(1) as FormGroup).get('name')?.setValue('Jane Doe');
    (formArray.at(1) as FormGroup).get('email')?.setValue('jane@doe.dev');
    await component.handleCreateItem();
    fixture.detectChanges();

    expect(componentValue()).toEqual([
      { name: 'John Doe', email: 'john@doe.dev' },
      { name: 'Jane Doe', email: 'jane@doe.dev' },
    ]);
    expect(component.items.map((item) => item.title)).toEqual(['John Doe', 'Jane Doe']);
    expect(buttonLabels().some((label) => label.includes(catalogFieldset()['add']))).toBe(false);
  });

  it('C7: an invalid group adds nothing; a duplicate sets isUniqueError to the duplicated value, renders not_unique with it and adds nothing', async () => {
    const formArray = buildFormArray(1, ['id', 'name']);
    // metadata the uniqueness service reads from the array
    (formArray as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] = { pk: 'id' };

    await createFieldset({ operation: OperationKeys.CREATE, parentForm: formArray, pk: 'id' });

    await component.handleCreateItem();
    await fixture.whenStable();
    fixture.detectChanges();

    // invalid group: a control with a failing required validator blocks the add
    const nameControl = (formArray.at(0) as FormGroup).get('name');
    nameControl?.addValidators((control) => (control.value ? null : { required: true }));
    (formArray.at(0) as FormGroup).get('id')?.setValue('u1');
    await component.handleCreateItem();
    expect(componentValue().length).toBe(0);
    expect(component.items.length).toBe(0);

    nameControl?.removeValidators((control) => (control.value ? null : { required: true }));
    nameControl?.setValue('Ann');
    await component.handleCreateItem();
    expect(componentValue().length).toBe(1);
    expect(formArray.length).toBe(2);

    // duplicate the pk value on the active (second) group
    await fixture.whenStable();
    (formArray.at(1) as FormGroup).get('id')?.setValue('u1');
    (formArray.at(1) as FormGroup).get('name')?.setValue('Bob');
    await component.handleCreateItem();
    fixture.detectChanges();

    expect(asInstance(component)['isUniqueError']).toBe('u1');
    expect(componentValue().length).toBe(1);
    expect(component.items.length).toBe(1);
    const text = fixture.nativeElement.textContent || '';
    expect(text).toContain(resolveTranslation('component.fieldset.not_unique', { 0: 'u1' }));
  });

  it('C8: with max 2, below the limit the max_items hint renders with 2 and the add button shows; at the limit the add button disappears and max_items_reached renders', async () => {
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: buildFormArray(1, ['name']),
      max: 2,
      _data: [{ name: 'Ann' }],
    });
    expect(buttonLabels()).toContain(catalogFieldset()['add']);
    expect(fixture.nativeElement.textContent).toContain(resolveTranslation('component.fieldset.max_items', { 0: 2 }));

    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: buildFormArray(1, ['name']),
      max: 2,
      _data: [{ name: 'Ann' }, { name: 'Bob' }],
    });
    expect(buttonLabels()).not.toContain(catalogFieldset()['add']);
    expect(fixture.nativeElement.textContent).toContain(
      resolveTranslation('component.fieldset.max_items_reached', { 0: 2 })
    );
    expect(fixture.nativeElement.textContent).not.toContain(
      resolveTranslation('component.fieldset.max_items', { 0: 2 })
    );
  });

  it('C9: handleUpdateItem loads the entry and swaps the buttons; handleCreateItem updates in place; handleCancelUpdateItem reverts the edits and restores the add button', async () => {
    const formArray = buildFormArray(1, ['name', 'email']);
    (formArray.at(0) as FormGroup).get('name')?.addValidators(Validators.required);
    await createFieldset({ operation: OperationKeys.CREATE, parentForm: formArray });

    await component.handleCreateItem();
    await fixture.whenStable();
    fixture.detectChanges();
    (formArray.at(0) as FormGroup).get('name')?.setValue('Ann');
    (formArray.at(0) as FormGroup).get('email')?.setValue('ann@x.dev');
    await component.handleCreateItem();
    fixture.detectChanges();
    expect(buttonLabels()).toContain(catalogFieldset()['add']);

    component.handleUpdateItem(0);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(asInstance(component)['updatingItem']).toBeDefined();
    expect(buttonLabels()).toContain(catalogFieldset()['cancel']);
    expect(buttonLabels()).toContain(catalogFieldset()['update_item']);
    expect(buttonLabels()).not.toContain(catalogFieldset()['add']);

    await component.handleCreateItem();
    // update-in-place: the value keeps one entry and the FormArray keeps its shape — no
    // extra empty group is appended, so item indices stay aligned with array indices (AC 9)
    expect(componentValue().length).toBe(1);
    expect(component.items.map((item) => item.title)).toEqual(['Ann']);
    expect(formArray.length).toBe(2);
    expect(asInstance(component)['activeFormGroupIndex']).toBe(1);

    // cancelling reverts the edits made while updating (snapshot from handleUpdateItem)
    component.handleUpdateItem(0);
    (formArray.at(0) as FormGroup).get('name')?.setValue('Ann edited');
    (formArray.at(0) as FormGroup).get('email')?.setValue('edited@x.dev');
    component.handleCancelUpdateItem();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(asInstance(component)['updatingItem']).toBeUndefined();
    expect(buttonLabels()).toContain(catalogFieldset()['add']);
    expect(buttonLabels()).not.toContain(catalogFieldset()['update_item']);
    expect((formArray.at(0) as FormGroup).get('name')?.value).toBe('Ann');
    expect((formArray.at(0) as FormGroup).get('email')?.value).toBe('ann@x.dev');

    // an item added after an update lands on the trailing empty group and is removable at
    // its real array index (no drift from phantom empty groups)
    (formArray.at(1) as FormGroup).get('name')?.setValue('Cal');
    await component.handleCreateItem();
    fixture.detectChanges();
    expect(formArray.length).toBe(3);
    expect(componentValue().map((v) => v['name'])).toEqual(['Ann', 'Cal']);
    expect(component.items.map((item) => item.title)).toEqual(['Ann', 'Cal']);

    await component.handleRemoveItem(1);
    fixture.detectChanges();
    expect(formArray.length).toBe(2);
    expect(componentValue().map((v) => v['name'])).toEqual(['Ann']);
    expect(component.items.map((item) => item.title)).toEqual(['Ann']);
  });

  it('C10: drag and keyboard reorder keep displayed items and FormArray controls aligned', async () => {
    const formArray = buildFormArray(1, ['name']);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      _data: [{ name: 'Ann' }, { name: 'Bob' }, { name: 'Cal' }],
    });
    expect(component.items.map((item) => item.title)).toEqual(['Ann', 'Bob', 'Cal']);

    const event = reorderEvent(0, 2);
    component.handleReorderItems(event);
    fixture.detectChanges();

    expect(component.items.map((item) => item.title)).toEqual(['Bob', 'Cal', 'Ann']);
    expect(component.items.map((item) => item.index)).toEqual([1, 2, 3]);
    expect((formArray.at(0) as FormGroup).get('name')?.value).toBe('Bob');
    expect((formArray.at(1) as FormGroup).get('name')?.value).toBe('Cal');
    expect((formArray.at(2) as FormGroup).get('name')?.value).toBe('Ann');
    // the value model follows the new control order (AC 10)
    expect(componentValue().map((v) => v['name'])).toEqual(['Bob', 'Cal', 'Ann']);
    expect(event.detail.complete).toHaveBeenCalledTimes(1);

    const handles = [{ focus: vi.fn() }, { focus: vi.fn() }, { focus: vi.fn() }];
    const group = { querySelectorAll: vi.fn(() => handles) };
    const keyboardEvent = {
      preventDefault: vi.fn(),
      currentTarget: { closest: vi.fn(() => group) },
    } as unknown as Event;
    component.handleKeyReorder(keyboardEvent, 0, 1);
    fixture.detectChanges();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(component.items.map((item) => item.title)).toEqual(['Cal', 'Bob', 'Ann']);
    expect(componentValue().map((v) => v['name'])).toEqual(['Cal', 'Bob', 'Ann']);
    expect(handles[1].focus).toHaveBeenCalledOnce();

    const same = reorderEvent(1, 1);
    component.handleReorderItems(same);
    expect(component.items.map((item) => item.title)).toEqual(['Cal', 'Bob', 'Ann']);
    expect(componentValue().map((v) => v['name'])).toEqual(['Cal', 'Bob', 'Ann']);
    expect(same.detail.complete).toHaveBeenCalledTimes(1);
  });

  it('C23: removing the first item preserves the second, then removing the only item clears the fieldset', async () => {
    const formArray = buildFormArray(2, ['name']);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      _data: [{ name: 'Ann' }, { name: 'Bob' }],
    });

    await component.handleRemoveItem(0);
    fixture.detectChanges();
    expect(component.items.map((item) => item.title)).toEqual(['Bob']);
    expect((formArray.at(0) as FormGroup).get('name')?.value).toBe('Bob');
    expect(componentValue()).toEqual([{ name: 'Bob' }]);

    await component.handleRemoveItem(0);
    fixture.detectChanges();
    expect(component.items).toEqual([]);
    expect(componentValue()).toEqual([]);
    expect(asInstance(component)['activePage']).toBeUndefined();
    expect(asInstance(component)['isOpen']).toBe(false);
  });

  it('C24: setValue keeps valid and persisted groups while dropping only a defaulted invalid trailing group', async () => {
    const formArray = buildFormArray(3, ['id', 'name', 'sets']);
    await createFieldset({ operation: OperationKeys.CREATE, parentForm: formArray, pk: 'id', max: 2 });

    const valid = formArray.at(0) as FormGroup;
    valid.get('id')?.setValue('valid-1');
    valid.get('name')?.addValidators(Validators.required);
    valid.get('name')?.setValue('Valid item');
    valid.get('sets')?.setValue('all');

    const persisted = formArray.at(1) as FormGroup;
    persisted.get('id')?.setValue('saved-2');
    persisted.get('name')?.setValue('Saved item');
    persisted.get('sets')?.setValue('all');
    persisted.disable();

    const trailing = formArray.at(2) as FormGroup;
    trailing.enable();
    trailing.get('name')?.setValidators(Validators.required);
    trailing.get('name')?.updateValueAndValidity();
    trailing.updateValueAndValidity();
    trailing.get('sets')?.setValue('all');
    expect(trailing.invalid).toBe(true);

    (asInstance(component)['setValue'] as () => void).call(component);
    fixture.detectChanges();

    expect(componentValue().map((item) => item['name'])).toEqual(['Valid item', 'Saved item']);
    expect(component.items).toHaveLength(2);
  });

  it('C25: a real Actions-button click opens the nested list-item popover', async () => {
    const formArray = buildFormArray(1, ['name']);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      max: 2,
      _data: [{ name: 'Ann' }, { name: 'Bob' }],
    });

    const trigger = fixture.nativeElement.querySelector(
      'ngx-decaf-list-item .dcf-actions ngx-decaf-button button'
    ) as HTMLButtonElement;
    expect(trigger).toBeTruthy();
    trigger.click();
    await fixture.whenStable();
    fixture.detectChanges();
    const listItem = fixture.debugElement.query(By.directive(DcfListItemComponent)).componentInstance;
    expect(listItem.actionMenuOpen()).toBe(true);
    const popover = fixture.nativeElement.querySelector('ngx-decaf-list-item ion-popover') as HTMLElement & {
      isOpen: boolean;
      dismiss: () => Promise<boolean>;
    };
    expect(popover.isOpen).toBe(true);
    await popover.dismiss();
  });

  it('C26: removing at max opens a fresh trailing group; adding again preserves order and numbering', async () => {
    const formArray = buildFormArray(1, ['name', 'index']);
    (formArray.at(0) as FormGroup).get('name')?.addValidators(Validators.required);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      children: [child('name')],
      max: 2,
    });

    await component.handleCreateItem();
    await fixture.whenStable();
    (formArray.at(0) as FormGroup).patchValue({ name: 'Item A', index: 1 });
    await component.handleCreateItem();
    await fixture.whenStable();
    (formArray.at(1) as FormGroup).patchValue({ name: 'Item B', index: 2 });
    await component.handleCreateItem();
    expect(component.items.map((item) => item.title)).toEqual(['Item A', 'Item B']);

    await component.handleRemoveItem(0);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.items.map((item) => item.title)).toEqual(['Item B']);
    expect(component.items.map((item) => item.index)).toEqual([1]);
    expect(formArray.length).toBe(2);
    expect((formArray.at(0) as FormGroup).get('name')?.value).toBe('Item B');
    expect((formArray.at(1) as FormGroup).get('name')?.value).toBe('');
    expect(asInstance(component)['activeFormGroupIndex']).toBe(1);
    expect(((component.activePage as KeyValue[])[0]?.['props'] as KeyValue)?.['formGroup']).toBe(formArray.at(1));

    (formArray.at(1) as FormGroup).patchValue({ name: 'Item C', index: 2 });
    await component.handleCreateItem();
    fixture.detectChanges();
    expect(component.items.map((item) => item.title)).toEqual(['Item B', 'Item C']);
    expect(component.items.map((item) => item.index)).toEqual([1, 2]);
    expect(componentValue().map((item) => item['name'])).toEqual(['Item B', 'Item C']);
  });

  it('C27: real enabled multiple fieldset submit extraction returns an ordered array', async () => {
    const rootForm = new FormGroup({}) as FormGroup;
    NgxFormService.addControlFromProps(
      rootForm,
      {
        name: 'name',
        path: 'items.0.name',
        childOf: 'items',
        type: HTML5InputTypes.TEXT,
      } as IFormComponentProperties,
      { multiple: true } as IFormComponentProperties
    );
    const formArray = rootForm.controls['items'] as FormArray;
    (formArray.at(0) as FormGroup).get('name')?.addValidators(Validators.required);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: rootForm,
      multiple: true,
      childOf: 'items',
      children: [child('name')],
      max: 2,
    });

    await component.handleCreateItem();
    await fixture.whenStable();
    (formArray.at(0) as FormGroup).get('name')?.setValue('One');
    await component.handleCreateItem();
    await fixture.whenStable();
    (formArray.at(1) as FormGroup).get('name')?.setValue('Two');
    await component.handleCreateItem();

    expect(formArray.length).toBe(2);
    expect(formArray.disabled).toBe(false);
    expect((formArray as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS]).toMatchObject({ isMultiple: true });
    fixture.detectChanges();
    const payload = NgxFormService.getFormData(rootForm);
    expect(payload).toEqual({ items: [{ name: 'One' }, { name: 'Two' }] });
    expect(Array.isArray(payload['items'])).toBe(true);
  });

  it('C32: real radio + fieldset flow keeps filled and partial rows but omits a fresh untouched row', async () => {
    const rootForm = new FormGroup({}) as FormGroup;
    const multiple = { multiple: true, pk: 'id' } as IFormComponentProperties;
    NgxFormService.addControlFromProps(
      rootForm,
      { name: 'id', path: 'items.0.id', childOf: 'items', type: HTML5InputTypes.TEXT } as IFormComponentProperties,
      multiple
    );
    NgxFormService.addControlFromProps(
      rootForm,
      { name: 'name', path: 'items.0.name', childOf: 'items', type: HTML5InputTypes.TEXT } as IFormComponentProperties,
      multiple
    );
    NgxFormService.addControlFromProps(
      rootForm,
      {
        name: 'notes',
        path: 'items.0.notes',
        childOf: 'items',
        type: HTML5InputTypes.TEXT,
      } as IFormComponentProperties,
      multiple
    );
    NgxFormService.addControlFromProps(
      rootForm,
      {
        name: 'sets',
        path: 'items.0.sets',
        childOf: 'items',
        type: HTML5InputTypes.RADIO,
        required: true,
        options: [{ text: 'All', value: 'all' }],
      } as unknown as IFormComponentProperties,
      multiple
    );
    const formArray = rootForm.controls['items'] as FormArray;
    const first = formArray.at(0) as FormGroup;
    first.get('name')?.addValidators(Validators.required);
    first.get('sets')?.addValidators(Validators.required);
    first.patchValue({ name: 'One', sets: 'all' });
    first.get('name')?.markAsDirty();

    expect(NgxFormService.getFormData(rootForm)['items']).toEqual([
      { id: undefined, name: 'One', notes: undefined, sets: 'all' },
    ]);

    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: rootForm,
      multiple: true,
      childOf: 'items',
      children: [child('name'), child('notes'), child('sets')],
      max: 2,
      required: true,
    });
    await component.handleCreateItem();
    await fixture.whenStable();

    const trailing = formArray.at(1) as FormGroup;
    trailing.get('name')?.addValidators(Validators.required);
    trailing.get('sets')?.addValidators(Validators.required);
    trailing.markAsPristine();

    const radioFixture = TestBed.createComponent(DcfRadioComponent);
    radioFixture.componentRef.setInput('name', 'sets');
    radioFixture.componentRef.setInput('operation', OperationKeys.CREATE);
    radioFixture.componentRef.setInput('required', true);
    radioFixture.componentRef.setInput('options', [{ text: 'All', value: 'all' }]);
    radioFixture.componentRef.setInput('formGroup', trailing);
    radioFixture.componentRef.setInput('formControl', trailing.get('sets'));
    radioFixture.detectChanges();
    await radioFixture.whenStable();

    expect(formArray.disabled).toBe(false);
    expect(trailing.getRawValue()).toEqual({ id: '', name: '', notes: '', sets: 'all' });
    expect(trailing.pristine).toBe(true);
    expect(trailing.get('sets')?.pristine).toBe(true);

    // The active first group is editable in the real rendered flow; the test helper invokes
    // ngOnInit directly, so restore that active group's enabled state after the added row.
    first.enable({ emitEvent: false });
    expect(NgxFormService.validateFields(rootForm)).toBe(true);
    const payload = NgxFormService.getFormData(rootForm);
    const submittedItems = payload['items'] as KeyValue[];
    expect(submittedItems.slice(1).map((item) => Model.build(item, FieldsetSubmitChild.name).hasErrors())).toEqual([]);
    expect(submittedItems).toEqual([{ id: undefined, name: 'One', notes: undefined, sets: 'all' }]);
    expect(Model.build(submittedItems[0], FieldsetSubmitChild.name).hasErrors()).toBe(undefined);

    trailing.enable({ emitEvent: false });
    trailing.get('notes')?.setValue('Draft');
    trailing.get('notes')?.markAsDirty();
    NgxFormService.validateFields(rootForm);
    const partialPayload = NgxFormService.getFormData(rootForm);
    expect(partialPayload['items']).toHaveLength(2);
    expect(Model.build((partialPayload['items'] as KeyValue[])[1], FieldsetSubmitChild.name).hasErrors()).toMatchObject(
      { name: expect.anything() }
    );
    radioFixture.destroy();
  });

  it('C30: UPDATE hydration and edit extraction keep persisted ids inside each item', async () => {
    const rootForm = new FormGroup({}) as FormGroup;
    const multiple = { multiple: true, pk: 'id' } as IFormComponentProperties;
    for (const name of ['id', 'name']) {
      NgxFormService.addControlFromProps(
        rootForm,
        { name, path: `items.0.${name}`, childOf: 'items', type: HTML5InputTypes.TEXT } as IFormComponentProperties,
        multiple
      );
    }
    const formArray = rootForm.controls['items'] as FormArray;
    await createFieldset({
      operation: OperationKeys.UPDATE,
      parentForm: rootForm,
      childOf: 'items',
      pk: 'id',
      max: 2,
      children: [child('name')],
      _data: [
        { id: 'saved-a', name: 'Item A' },
        { id: 'saved-b', name: 'Item B' },
      ],
    });

    component.handleUpdateItem(0);
    (formArray.at(0) as FormGroup).get('name')?.setValue('Edited A');
    await component.handleCreateItem();
    const payload = NgxFormService.getFormData(rootForm);

    expect(payload).toEqual({
      items: [
        { id: 'saved-a', name: 'Edited A' },
        { id: 'saved-b', name: 'Item B' },
      ],
    });
    expect(Array.isArray(payload['items'])).toBe(true);

    component.handleUpdateItem(0);
    (formArray.at(0) as FormGroup).get('name')?.setValue('');
    (formArray.at(0) as FormGroup).get('name')?.markAsDirty();
    const clearedPayload = NgxFormService.getFormData(rootForm);
    expect(clearedPayload['items']).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: 'saved-a', name: '' })])
    );
  });

  it('C31: max=1 fieldset keeps its single nested FormGroup payload', async () => {
    const rootForm = new FormGroup({ single: new FormGroup({ name: new FormControl('') }) });
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: rootForm,
      childOf: 'single',
      max: 1,
      children: [child('name')],
    });
    rootForm.get('single.name')?.setValue('One');

    expect(component.multiple()).toBe(false);
    expect(NgxFormService.getFormData(rootForm)).toEqual({ single: { name: 'One' } });
  });

  it('C28: UPDATE hydration preserves disabled persisted groups through add, remove and reorder', async () => {
    const rootForm = new FormGroup({ items: buildFormArray(1, ['id', 'name']) });
    const formArray = rootForm.controls['items'] as FormArray;
    (formArray as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] = { pk: 'id', isMultiple: true };
    await createFieldset({
      operation: OperationKeys.UPDATE,
      parentForm: rootForm,
      childOf: 'items',
      pk: 'id',
      max: 3,
      _data: [
        { id: 'saved-a', name: 'Item A' },
        { id: 'saved-b', name: 'Item B' },
      ],
    });
    expect(component.items.map((item) => item.title)).toEqual(['saved-a', 'saved-b']);
    expect(component.items.map((item) => item.index)).toEqual([1, 2]);

    const persistedA = formArray.at(0) as FormGroup;
    const persistedB = formArray.at(1) as FormGroup;
    persistedA.disable();
    persistedB.disable();
    (asInstance(component)['setValue'] as () => void).call(component);
    expect(component.items.map((item) => item.title)).toEqual(['saved-a', 'saved-b']);

    NgxFormService.addGroupToParent(formArray);
    asInstance(component)['activeFormGroupIndex'] = 2;
    asInstance(component)['activePage'] = (asInstance(component)['activatePage'] as () => unknown).call(component);
    await fixture.whenStable();
    (formArray.at(2) as FormGroup).patchValue({ id: 'new-c', name: 'Item C' });
    await component.handleCreateItem();
    expect(component.items.map((item) => item.title)).toEqual(['saved-a', 'saved-b', 'new-c']);
    expect(persistedA.disabled).toBe(true);
    expect(persistedB.disabled).toBe(true);

    await component.handleRemoveItem(0);
    await fixture.whenStable();
    expect(component.items.map((item) => item.title)).toEqual(['saved-b', 'new-c']);
    expect(asInstance(component)['activeFormGroupIndex']).toBe(2);
    component.handleReorderItems(reorderEvent(1, 0));
    expect(component.items.map((item) => item.title)).toEqual(['new-c', 'saved-b']);
    expect(component.items.map((item) => item.index)).toEqual([1, 2]);
    expect((formArray.at(0) as FormGroup).get('id')?.value).toBe('new-c');
    expect((formArray.at(1) as FormGroup).get('id')?.value).toBe('saved-b');
    expect(persistedB.disabled).toBe(true);
  });

  it('C29: DELETE renders both read-only entries in their source order', async () => {
    await createFieldset({
      operation: OperationKeys.DELETE,
      parentForm: buildFormArray(1, ['name']),
      children: [child('name')],
      _data: [{ name: 'Item A' }, { name: 'Item B' }],
    });
    expect(fixture.nativeElement.querySelectorAll('.dcf-fieldset-read-item').length).toBe(2);
    expect(layouts().map((layout) => ((layout.children() as KeyValue[])[0]?.['props'] as KeyValue)?.['value'])).toEqual(
      ['Item A', 'Item B']
    );
  });

  it('C11: handleClear disables the form group and resets items, value, activePage and isOpen', async () => {
    const formArray = buildFormArray(1, ['name']);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      _data: [{ name: 'Ann' }],
    });
    expect(component.items.length).toBe(1);

    component.handleClear();
    fixture.detectChanges();

    expect(formArray.disabled).toBe(true);
    expect(component.items).toEqual([]);
    expect(componentValue()).toEqual([]);
    expect(asInstance(component)['activePage']).toBeUndefined();
    expect(asInstance(component)['isOpen']).toBe(false);
  });

  it('C12: removing a pk-backed item with a repository opens the confirm helper with item/pk/uid and the delete role; cancel keeps the item, confirm removes it', async () => {
    const formArray = buildFormArray(1, ['id', 'name']);
    const inputs: KeyValue = {
      operation: OperationKeys.UPDATE,
      parentForm: formArray,
      pk: 'id',
      repository: FAKE_REPOSITORY,
      title: 'Contacts',
      _data: [
        { id: 'u1', name: 'Ann' },
        { id: 'u2', name: 'Bob' },
      ],
    };

    await createFieldset(inputs);
    const createSpy = vi.spyOn(NgxRenderingEngine, 'createComponent');
    const { present, dismiss } = spyModalBoundary(ActionRoles.cancel);
    await component.handleRemoveItem(0);

    expect(present).toHaveBeenCalledTimes(1);
    expect(dismiss).toHaveBeenCalledTimes(1);
    const created = createdConfirm(createSpy);
    expect((created.globals() as KeyValue)['role']).toBe(ActionRoles.delete);
    expect((created.globals() as KeyValue)['data']).toEqual({ item: 'Contacts', pk: 'id', uid: 'u1' });
    expect(component.items.length).toBe(2);
    expect(formArray.length).toBe(2);

    dismiss.mockResolvedValueOnce({ role: ActionRoles.confirm } as never);
    await component.handleRemoveItem(0);
    expect(present).toHaveBeenCalledTimes(2);
    expect(component.items.length).toBe(1);
    expect(formArray.length).toBe(2);
    expect(component.items[0]?.title).toBe('u2');
    expect((formArray.at(1) as FormGroup).get('name')?.value).toBe('');
  });

  it('C13: an item without pk (or without a repository) is removed immediately with no dialog; an unsaved row added in UPDATE removes with no dialog and no DELETE event', async () => {
    // no repository bound
    const withoutRepository = buildFormArray(1, ['id', 'name']);
    await createFieldset({
      operation: OperationKeys.UPDATE,
      parentForm: withoutRepository,
      pk: 'id',
      _data: [{ id: 'u1', name: 'Ann' }],
    });
    const createSpyA = vi.spyOn(NgxRenderingEngine, 'createComponent');
    const boundaryA = spyModalBoundary(ActionRoles.confirm);
    await component.handleRemoveItem(0);
    expect(createSpyA).not.toHaveBeenCalled();
    expect(boundaryA.present).not.toHaveBeenCalled();
    expect(boundaryA.dismiss).not.toHaveBeenCalled();
    expect(component.items.length).toBe(0);

    // repository bound but the item carries no pk value
    const pkLess = buildFormArray(1, ['name']);
    await createFieldset({
      operation: OperationKeys.UPDATE,
      parentForm: pkLess,
      pk: 'id',
      repository: FAKE_REPOSITORY,
      _data: [{ name: 'Ann' }],
    });
    const createSpyB = vi.spyOn(NgxRenderingEngine, 'createComponent');
    const boundaryB = spyModalBoundary(ActionRoles.confirm);
    await component.handleRemoveItem(0);
    expect(createSpyB).not.toHaveBeenCalled();
    expect(boundaryB.present).not.toHaveBeenCalled();
    expect(boundaryB.dismiss).not.toHaveBeenCalled();
    expect(component.items.length).toBe(0);

    // a row added in UPDATE carries the pk control reset to '' by cloneFormControl — it is
    // unsaved, so its removal asks no dialog and emits no DELETE event
    const unsaved = buildFormArray(1, ['id', 'name']);
    await createFieldset({
      operation: OperationKeys.UPDATE,
      parentForm: unsaved,
      pk: 'id',
      repository: FAKE_REPOSITORY,
    });
    const createSpyC = vi.spyOn(NgxRenderingEngine, 'createComponent');
    const boundaryC = spyModalBoundary(ActionRoles.confirm);
    const emissions: KeyValue[] = [];
    component.listenEvent.subscribe((event) => emissions.push(event as KeyValue));
    await component.handleCreateItem(); // first call opens the form area
    await fixture.whenStable();
    (unsaved.at(0) as FormGroup).get('name')?.setValue('New'); // the pk control stays ''
    await component.handleCreateItem(); // appends the row and a fresh trailing group
    fixture.detectChanges();
    expect(unsaved.length).toBe(2);
    expect(component.items.length).toBe(1);

    await component.handleRemoveItem(0);
    fixture.detectChanges();
    expect(createSpyC).not.toHaveBeenCalled();
    expect(boundaryC.present).not.toHaveBeenCalled();
    expect(emissions.length).toBe(0);
    expect(component.items.length).toBe(0);
    expect(unsaved.length).toBe(1);
  });

  it('C14: a repository-backed removal in UPDATE emits the Submit DELETE event once with the item value and repository context; the guards emit nothing', async () => {
    const formArray = buildFormArray(1, ['id', 'name']);
    await createFieldset({
      operation: OperationKeys.UPDATE,
      parentForm: formArray,
      pk: 'id',
      repository: FAKE_REPOSITORY,
      name: 'FieldsetComponent',
      _data: [
        { id: 'u1', name: 'Ann' },
        { id: 'u2', name: 'Bob' },
      ],
    });
    const emissions: KeyValue[] = [];
    component.listenEvent.subscribe((event) => emissions.push(event as KeyValue));
    spyModalBoundary(ActionRoles.confirm);
    await component.handleRemoveItem(0);

    expect(emissions.length).toBe(1);
    expect(emissions[0]).toEqual({
      name: ComponentEventNames.Submit,
      role: OperationKeys.DELETE,
      component: 'FieldsetComponent',
      handler: undefined,
      data: { id: 'u1', name: 'Ann' },
      context: { repository: FAKE_REPOSITORY, modelName: 'FieldsetComponent' },
    });

    // guard: no repository
    const noRepository = buildFormArray(1, ['id', 'name']);
    await createFieldset({
      operation: OperationKeys.UPDATE,
      parentForm: noRepository,
      pk: 'id',
      _data: [{ id: 'u1', name: 'Ann' }],
    });
    const noneA: KeyValue[] = [];
    component.listenEvent.subscribe((event) => noneA.push(event as KeyValue));
    await component.handleRemoveItem(0);
    expect(noneA.length).toBe(0);

    // guard: CREATE operation with repository and pk — the confirm still runs (door 2 gates
    // on persistence, not operation), but nothing is emitted (door 4 gates on UPDATE)
    const create = buildFormArray(1, ['id', 'name']);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: create,
      pk: 'id',
      repository: FAKE_REPOSITORY,
      _data: [{ id: 'u1', name: 'Ann' }],
    });
    const noneB: KeyValue[] = [];
    component.listenEvent.subscribe((event) => noneB.push(event as KeyValue));
    spyModalBoundary(ActionRoles.confirm);
    await component.handleRemoveItem(0);
    expect(noneB.length).toBe(0);

    // guard: pk-less item with repository in UPDATE
    const pkLess = buildFormArray(1, ['name']);
    await createFieldset({
      operation: OperationKeys.UPDATE,
      parentForm: pkLess,
      pk: 'id',
      repository: FAKE_REPOSITORY,
      _data: [{ name: 'Ann' }],
    });
    const noneC: KeyValue[] = [];
    component.listenEvent.subscribe((event) => noneC.push(event as KeyValue));
    await component.handleRemoveItem(0);
    expect(noneC.length).toBe(0);
  });

  it('C15: removing a remaining item opens the empty trailing group; removing the last item runs handleClear', async () => {
    const formArray = buildFormArray(1, ['name']);
    await createFieldset({
      operation: OperationKeys.UPDATE,
      parentForm: formArray,
      _data: [{ name: 'Ann' }, { name: 'Bob' }],
    });
    expect(asInstance(component)['activeFormGroupIndex']).toBe(1);

    await component.handleRemoveItem(1);
    expect(asInstance(component)['activeFormGroupIndex']).toBe(1);
    expect(component.items.length).toBe(1);
    expect(formArray.length).toBe(2);
    expect((formArray.at(0) as FormGroup).get('name')?.value).toBe('Ann');
    expect((formArray.at(1) as FormGroup).get('name')?.value).toBe('');

    await component.handleRemoveItem(0);
    expect(component.items).toEqual([]);
    expect(asInstance(component)['isOpen']).toBe(false);
  });

  it('C16: refresh under READ renders one read block per entry, each wrapping a layout with that entry values; a non-array _data normalizes to one block', async () => {
    await createFieldset({
      operation: OperationKeys.READ,
      parentForm: buildFormArray(1, ['name']),
      children: [child('name'), child('email')],
      _data: [
        { name: 'Ann', email: 'ann@x.dev' },
        { name: 'Bob', email: 'bob@x.dev' },
      ],
    });
    const blocks = fixture.nativeElement.querySelectorAll('.dcf-fieldset-read-item');
    expect(blocks.length).toBe(2);
    const rendered = layouts();
    expect(rendered.length).toBe(2);
    const firstChildren = rendered[0].children() as unknown as KeyValue[];
    expect(firstChildren.length).toBe(2);
    expect(firstChildren[0]['props']['value']).toBe('Ann');
    expect(firstChildren[1]['props']['value']).toBe('ann@x.dev');
    // door 3: the removed accordion is never passed — the layout instance carries no such state
    expect((rendered[0] as unknown as KeyValue)['accordion']).toBeUndefined();
    expect(rendered[0].gap()).toBe('collapse');

    await createFieldset({
      operation: OperationKeys.READ,
      parentForm: buildFormArray(1, ['name']),
      children: [child('name')],
      childOf: 'contacts',
      _data: { contacts: { name: 'Solo' } },
    });
    expect(fixture.nativeElement.querySelectorAll('.dcf-fieldset-read-item').length).toBe(1);
    expect(layouts().length).toBe(1);
  });

  it.each([undefined, ...Object.values(FormLayoutGaps)])(
    'C17 edit layout renders the %s gap preset and row gap on its own grid',
    async (gap) => {
      await createFieldset({
        operation: OperationKeys.CREATE,
        parentForm: buildFormArray(1, ['name']),
        multiple: false,
        children: [child('name')],
        ...(gap ? { gap } : {}),
      });
      const resolved = gap ?? FormLayoutGaps.medium;
      const preset = FORM_LAYOUT_GRID_GAPS[resolved];
      const rowGap = fieldsetTheme.layoutRowGap[resolved].split(' ').filter(Boolean);
      await vi.waitFor(() => {
        fixture.detectChanges();
        const grid = fixture.nativeElement.querySelector('ngx-decaf-grid') as HTMLElement | null;
        expect(grid).toBeTruthy();
        const classes = Array.from(grid!.classList);
        expect(classes.filter((c) => /^dcf-grid-(small|medium|large|collapse)$/.test(c))).toEqual(
          preset ? [`dcf-grid-${preset}`] : []
        );
        for (const token of rowGap) expect(classes, token).toContain(token);
        if (!rowGap.length) expect(classes.some((c) => c.includes('gap-y-'))).toBe(false);
      });
    }
  );

  it('C17 read layout keeps collapse whatever the gap input', async () => {
    await createFieldset({
      operation: OperationKeys.READ,
      parentForm: buildFormArray(1, ['name']),
      children: [child('name')],
      _data: [{ name: 'Read value' }],
      gap: FormLayoutGaps.large,
    });
    expect(layouts()[0].gap()).toBe('collapse');
  });

  it('C17: refresh under CREATE fills the FormArray groups (adding when data exceeds them) and derives items', async () => {
    const formArray = buildFormArray(1, ['id', 'name']);
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: formArray,
      _data: [
        { id: 'u1', name: 'Ann' },
        { id: 'u2', name: 'Bob' },
      ],
    });
    expect(formArray.length).toBe(2);
    expect((formArray.at(0) as FormGroup).get('id')?.value).toBe('u1');
    expect((formArray.at(0) as FormGroup).get('name')?.value).toBe('Ann');
    expect((formArray.at(1) as FormGroup).get('id')?.value).toBe('u2');
    expect((formArray.at(1) as FormGroup).get('name')?.value).toBe('Bob');
    expect(componentValue().length).toBe(2);
    expect(component.items.length).toBe(2);
  });

  it('C18: with pk set the mapper gains the pk mapping and item titles resolve through it', async () => {
    const formArray = buildFormArray(1, ['id', 'name']);
    await createFieldset({
      operation: OperationKeys.UPDATE,
      parentForm: formArray,
      pk: 'id',
      _data: [{ id: 'u1', name: 'Ann' }],
    });
    expect((component.mapper() as KeyValue)['id']).toBe('id');
    expect(component.items.length).toBe(1);
    expect(component.items[0].title).toBe('u1');
  });

  it('C19: NgxRenderingEngine resolves ngx-decaf-fieldset through @Dynamic and the public-apis barrel exposes DcfFieldsetComponent', async () => {
    expect(NgxRenderingEngine.components('ngx-decaf-fieldset')).toBeTruthy();
    expect(api.DcfFieldsetComponent).toBe(DcfFieldsetComponent);
  });

  it('C20: in-suite mount/unmount smoke — the end-of-task chain (tsc spec, tsc lib, lint lib, full suite; docs excluded per orchestrator directive) is executed and recorded per command in the builder report', async () => {
    await createFieldset({ operation: OperationKeys.CREATE, parentForm: buildFormArray(1, ['name']) });
    expect(fixture.nativeElement.querySelector('.dcf-fieldset-component')).toBeTruthy();
    fixture.destroy();
  });

  it('C21: a field-style name (as the engine passes it) never leaks into the locale namespace — labels resolve from component.fieldset', async () => {
    await createFieldset({ operation: OperationKeys.CREATE, parentForm: buildFormArray(1, ['name']), name: 'user' });
    expect(component.locale()).toBe('component.fieldset');
    const text = fixture.nativeElement.textContent ?? '';
    // the collapsed form renders the translated show/hide label, never the raw field-scoped key
    expect(text).toContain(catalogFieldset()['show_form']);
    expect(text).not.toContain('user.show_form');
    expect(text).not.toContain('user.hidden_form');
    expect(text).not.toContain('user.add');
  });

  /**
   * @description Queries the card title's rendered heading element in the current fixture.
   * @return {HTMLElement | null} The element carrying `role="heading"`, or null when absent.
   */
  function renderedHeading(): HTMLElement | null {
    return fixture.nativeElement.querySelector('ngx-decaf-card-title [role="heading"]') as HTMLElement | null;
  }

  /**
   * @description Queries the card body wrapper that carries the size padding of the card.
   * @summary The card renders `theme.bodyWrap(size())` on the wrapper of `theme.bodyContent`.
   * @return {HTMLElement | null} The body wrapper, or null when the card is absent.
   */
  function cardBodyWrap(): HTMLElement | null {
    const content = fixture.nativeElement.querySelector('ngx-decaf-card .space-y-6');
    return (content?.parentElement as HTMLElement | null) ?? null;
  }

  it('C33: the card title renders role="heading" with aria-level 3, and never role="3", in both branches', async () => {
    await createFieldset({
      operation: OperationKeys.CREATE,
      parentForm: buildFormArray(1, ['name']),
      multiple: false,
    });
    expect(renderedHeading()?.getAttribute('aria-level')).toBe('3');
    expect(fixture.nativeElement.querySelector('[role="3"]')).toBeNull();

    await createFieldset({
      operation: OperationKeys.READ,
      parentForm: buildFormArray(1, ['name']),
      _data: [{ name: 'Ann' }],
    });
    expect(renderedHeading()?.getAttribute('aria-level')).toBe('3');
    expect(fixture.nativeElement.querySelector('[role="3"]')).toBeNull();
  });

  it('card title heading keeps no horizontal margin in both branches', async () => {
    for (const operation of [OperationKeys.CREATE, OperationKeys.READ]) {
      await createFieldset({
        operation,
        parentForm: buildFormArray(1, ['name']),
        ...(operation === OperationKeys.CREATE ? { multiple: false } : { _data: [{ name: 'Ann' }] }),
      });
      const heading = renderedHeading();
      expect(heading).toBeTruthy();
      expect(heading?.classList.contains('m-2')).toBe(false);
      expect(heading?.classList.contains('mb-2')).toBe(true);
    }
  });

  it('C34: the card gets size small (p-3 body padding) with borders and stays blank (no padding) without, in both branches', async () => {
    for (const operation of [OperationKeys.CREATE, OperationKeys.READ]) {
      await createFieldset({
        operation,
        parentForm: buildFormArray(1, ['name']),
        ...(operation === OperationKeys.CREATE ? { multiple: false } : { _data: [{ name: 'Ann' }] }),
        borders: true,
      });
      const card = fixture.debugElement.query(By.directive(DcfCardComponent)).componentInstance as DcfCardComponent;
      expect(card.size()).toBe('small');
      expect(cardBodyWrap()?.classList.contains('p-3')).toBe(true);
      // the size change must not change the elevation: the fieldset card stays flat
      const cardRoot = (fixture.nativeElement.querySelector('ngx-decaf-card') as HTMLElement | null)
        ?.firstElementChild as HTMLElement | null;
      expect(cardRoot?.classList.contains('shadow-none')).toBe(true);
      expect(cardRoot?.classList.contains(cardTheme.shadow.default)).toBe(false);

      await createFieldset({
        operation,
        parentForm: buildFormArray(1, ['name']),
        ...(operation === OperationKeys.CREATE ? { multiple: false } : { _data: [{ name: 'Ann' }] }),
        borders: false,
      });
      const blankCard = fixture.debugElement.query(By.directive(DcfCardComponent))
        .componentInstance as DcfCardComponent;
      expect(blankCard.size()).toBe('blank');
      expect(cardBodyWrap()?.classList.contains('p-3')).toBe(false);
    }
  });

  describe('fieldsetTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the fixture subtree for an element whose class list contains all tokens
     * of the given class string, proving the slot renders token-complete through the DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ');
      const all = Array.from(fixture.nativeElement.querySelectorAll('*')) as HTMLElement[];
      return all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
    }

    /**
     * @description Asserts a theme slot renders token-complete on a single element.
     * @param {string} classes - The theme slot class string.
     * @return {void} Throws when no element carries every token.
     */
    function expectSlotRendered(classes: string): void {
      const el = elementWithClasses(classes);
      expect(el, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of classes.split(' ')) {
        expect(el?.classList.contains(token)).toBe(true);
      }
    }

    it('renders the edit-branch shell slots: component, content, header and buttons rows', async () => {
      await createFieldset({ operation: OperationKeys.CREATE, parentForm: buildFormArray(1, ['name']) });
      expectSlotRendered(fieldsetTheme.component);
      expectSlotRendered(fieldsetTheme.content);
      expectSlotRendered(fieldsetTheme.headerRow);
      expectSlotRendered(fieldsetTheme.titleColumn);
      expectSlotRendered(fieldsetTheme.buttonsRow);
      expectSlotRendered(fieldsetTheme.addButton);
    });

    it('renders the form area and the reorderable item list slots', async () => {
      await createFieldset({
        operation: OperationKeys.CREATE,
        parentForm: buildFormArray(1, ['name']),
        multiple: false,
        children: [child('name')],
      });
      expectSlotRendered(fieldsetTheme.formArea);

      await createFieldset({
        operation: OperationKeys.CREATE,
        parentForm: buildFormArray(1, ['name']),
        _data: [{ name: 'Ann' }],
      });
      expectSlotRendered(fieldsetTheme.fieldsList);
      expectSlotRendered(fieldsetTheme.itemCard);
      expectSlotRendered(fieldsetTheme.itemWrap);
      expectSlotRendered(fieldsetTheme.dragHandle);
    });

    it('formArea slot is pt-2 and carries no animate-slide-top, in the theme and in the rendered DOM', async () => {
      expect(fieldsetTheme.formArea).toBe('pt-2');
      expect(fieldsetTheme.formArea.split(' ')).not.toContain('animate-slide-top');

      await createFieldset({
        operation: OperationKeys.CREATE,
        parentForm: buildFormArray(1, ['name']),
        multiple: false,
        children: [child('name')],
      });
      const area = elementWithClasses(fieldsetTheme.formArea);
      expect(area, `slot not rendered: "${fieldsetTheme.formArea}"`).toBeTruthy();
      expect(area?.classList.contains('pt-2')).toBe(true);
      expect(area?.classList.contains('animate-slide-top')).toBe(false);
    });

    it('renders the not-unique alert slots when a duplicate is flagged', async () => {
      await createFieldset({ operation: OperationKeys.CREATE, parentForm: buildFormArray(1, ['name']) });
      component.isUniqueError = 'u1';
      fixture.detectChanges();
      expectSlotRendered(fieldsetTheme.notUniqueContainer);
      expectSlotRendered(fieldsetTheme.notUniqueIcon);
      expectSlotRendered(fieldsetTheme.notUniqueText);
    });

    it('renders the max message slots in the pending and reached states', async () => {
      await createFieldset({
        operation: OperationKeys.CREATE,
        parentForm: buildFormArray(1, ['name']),
        max: 2,
        _data: [{ name: 'Ann' }],
      });
      expectSlotRendered(fieldsetTheme.maxMessageContainer);
      expectSlotRendered(fieldsetTheme.maxMessageText);
      expectSlotRendered(fieldsetTheme.maxMessage.pending);

      await createFieldset({
        operation: OperationKeys.CREATE,
        parentForm: buildFormArray(1, ['name']),
        max: 2,
        _data: [{ name: 'Ann' }, { name: 'Bob' }],
      });
      expectSlotRendered(fieldsetTheme.maxMessage.reached);
    });

    it('renders the read-branch loading and item block slots', async () => {
      await createFieldset({
        operation: OperationKeys.READ,
        parentForm: buildFormArray(1, ['name']),
        refreshing: true,
        children: [child('name')],
      });
      expectSlotRendered(fieldsetTheme.loadingContainer);
      expect(fixture.nativeElement.querySelector('[role="status"][aria-busy="true"]')).not.toBeNull();

      await createFieldset({
        operation: OperationKeys.READ,
        parentForm: buildFormArray(1, ['name']),
        children: [child('name')],
        _data: [{ name: 'Ann' }],
      });
      expectSlotRendered(fieldsetTheme.readItem);
    });
  });

  // Characterization (spec ngx-form-service-lean): captured BEFORE the service refactor.
  it('C23: preserves repeatable fieldset contract — add, pk uniqueness, clear and collection extraction', async () => {
    const rootForm = new FormGroup({ contacts: buildFormArray(1, ['id', 'name']) });
    const formArray = rootForm.controls['contacts'];
    // metadata the uniqueness check reads from the array
    (formArray as KeyValue)[BaseComponentProps.FORM_GROUP_COMPONENT_PROPS] = { pk: 'id', isMultiple: true };

    await createFieldset({ operation: OperationKeys.CREATE, parentForm: rootForm, childOf: 'contacts', pk: 'id' });

    // open the form area, fill the active group and add the row
    await component.handleCreateItem();
    await fixture.whenStable();
    fixture.detectChanges();
    (formArray.at(0) as FormGroup).get('id')?.setValue('u1');
    (formArray.at(0) as FormGroup).get('name')?.setValue('Ann');
    await component.handleCreateItem();
    fixture.detectChanges();

    expect(formArray.length).toBe(2);
    expect(componentValue()).toEqual([{ id: 'u1', name: 'Ann' }]);

    // a duplicated pk is rejected and adds nothing
    await fixture.whenStable();
    (formArray.at(1) as FormGroup).get('id')?.setValue('u1');
    (formArray.at(1) as FormGroup).get('name')?.setValue('Dup');
    await component.handleCreateItem();
    fixture.detectChanges();
    expect(asInstance(component)['isUniqueError']).toBe('u1');
    expect(formArray.length).toBe(2);

    // clearing resets the collection STATE but keeps the pending group's raw control values
    component.handleClear();
    fixture.detectChanges();
    expect(formArray.disabled).toBe(true);
    expect(componentValue()).toEqual([]);

    // extraction over the whole collection through the real service
    formArray.enable();
    (formArray.at(0) as FormGroup).get('id')?.setValue('u2');
    (formArray.at(0) as FormGroup).get('name')?.setValue('Bob');
    const data = NgxFormService.getFormData(rootForm);
    expect(data).toEqual({
      contacts: [
        { id: 'u2', name: 'Bob' },
        { id: 'u1', name: 'Dup' },
      ],
    });
    expect(Array.isArray(data['contacts'])).toBe(true);
  });

  describe('boolean hidden and includeHidden without materializeDefinition', () => {
    it('omits hidden: true and renderSatisfied: false children in edit and read modes unless includeHidden is set', async () => {
      const hiddenChild = {
        tag: 'ngx-decaf-empty-state',
        props: { name: 'secret', row: 1, title: 'secret', visibility: { hidden: true } },
      };
      const deniedChild = {
        tag: 'ngx-decaf-empty-state',
        renderSatisfied: false,
        props: { name: 'denied', row: 1, title: 'denied' },
      };
      const visibleChild = child('name');

      await createFieldset({
        operation: OperationKeys.CREATE,
        multiple: false,
        children: [hiddenChild, deniedChild, visibleChild],
      });
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(layouts().length).toBe(1);
        expect(fixture.nativeElement.querySelectorAll('ngx-decaf-col')).toHaveLength(1);
      });

      await createFieldset({
        operation: OperationKeys.CREATE,
        multiple: false,
        includeHidden: true,
        children: [hiddenChild, deniedChild, visibleChild],
      });
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(layouts().length).toBe(1);
        const cols = fixture.nativeElement.querySelectorAll('ngx-decaf-col');
        expect(cols).toHaveLength(2);
        expect(cols[0].classList.contains('dcf-hidden')).toBe(true);
        expect(cols[1].classList.contains('dcf-hidden')).toBe(false);
      });

      await createFieldset({
        operation: OperationKeys.READ,
        multiple: false,
        children: [hiddenChild, deniedChild, visibleChild],
        _data: [{ name: 'Ann', secret: 'hidden-val' }],
      });
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('ngx-decaf-col')).toHaveLength(1);
      });
    });
  });

  describe('DcfFieldsetComponent — reorder keyboard path (A8/C21 family)', () => {
    beforeEach(async () => {
      await TestBed.configureTestingModule({
        imports: [DcfFieldsetComponent],
        providers: [provideRouter([])],
      }).compileComponents();
    });

    it('ArrowUp/ArrowDown on a focused handle moves the item and focus follows', async () => {
      const fixture = TestBed.createComponent(DcfFieldsetComponent);
      const component = fixture.componentInstance;
      fixture.componentRef.setInput('parentForm', buildFormArray(3, ['name']));
      fixture.componentRef.setInput('multiple', true);
      fixture.componentRef.setInput('operation', OperationKeys.UPDATE);
      // The keyboard path is the surface under test: seed the rendered items directly
      // (same shape the edit-mode value mapping produces) instead of driving _data().
      component.items = [
        { index: 1, title: 'one' },
        { index: 2, title: 'two' },
        { index: 3, title: 'three' },
      ];
      fixture.detectChanges();

      const handles = () =>
        Array.from(fixture.nativeElement.querySelectorAll('[data-fieldset-handle] button')) as HTMLButtonElement[];
      expect(handles().length).toBe(3);
      const titlesBefore = component.items.map((item) => item.title);

      handles()[1].focus();
      handles()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
      fixture.detectChanges();
      expect(component.items.map((item) => item.title)[0]).toBe(titlesBefore[1]);
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(document.activeElement).toBe(handles()[0]);

      handles()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      fixture.detectChanges();
      expect(component.items.map((item) => item.title)).toEqual(titlesBefore);
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(document.activeElement).toBe(handles()[1]);
    });
  });

  it('DcfFieldsetComponent theme input overrides every theme slot', async () => {
    const fixture = await createFieldset();
    expectThemeOverrideRendered(fixture);
  });
})
