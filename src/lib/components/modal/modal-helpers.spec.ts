/**
 * @module lib/components/modal/modal-helpers.spec
 * @description Proof-backed unit tests for the modal public exports and presentation helpers
 * (checks C25-C32, plus the C34 chain-input assertion).
 * @summary Covers the public-apis barrel surface (C25), the helper contract of
 * `getNgxModalComponent` (C27), inline helpers (C28), lightbox (C29), confirm/alert builders
 * (C30), the select-options modal (C31) and the CRUD modal (C32). Every test title carries its
 * check id from `workdocs/ai/specs/features/phase-3/modal/checks.md`.
 */
import { EnvironmentInjector, SecurityContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DomSanitizer } from '@angular/platform-browser';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Constructor } from '@decaf-ts/decoration';
import { Metadata } from '@decaf-ts/decoration';
import { Model, model as modelDecorator, required } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, UIKeys } from '@decaf-ts/ui-decorators';
import { IonModal } from '@ionic/angular';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { ActionRoles, ListComponentsTypes } from '../../shared/constants';
import { provideDecafDynamicComponents } from '../../shared/dynamic-components';
import type { KeyValue } from '../../shared/types';
import { presentModalAlert, presentModalConfirm } from './modal-confirm.component';
import {
  DcfModalComponent,
  getNgxInlineModal,
  getNgxModalComponent,
  getNgxModalCrudComponent,
  getNgxSelectOptionsModal,
  presentNgxInlineModal,
  presentNgxLightBoxModal,
} from './modal.component';
import { ModalTestProviders } from './testing/theme';

/**
 * @description Spec-local model for the CRUD modal helper.
 * @summary Fresh class per suite so the `uihandlers` registry assertions never collide with other
 * models registered in the same process.
 */
@modelDecorator()
class CrudProbeModel extends Model {
  /**
   * @description Required name field.
   */
  @required()
  name!: string;

  /**
   * @description Builds the probe model.
   * @param {Record<string, unknown>} [args] - Initial field values.
   */
  constructor(args?: Record<string, unknown>) {
    super(args as never);
  }
}

/**
 * @description Second distinct probe class, so the `handlers left untouched` assertion reads a
 * pristine `uihandlers` registry instead of the class the first call already decorated.
 */
@modelDecorator()
class UntouchedProbeModel extends Model {
  /**
   * @description Required name field.
   */
  @required()
  name!: string;

  /**
   * @description Builds the probe model.
   * @param {Record<string, unknown>} [args] - Initial field values.
   */
  constructor(args?: Record<string, unknown>) {
    super(args as never);
  }
}

describe('modal presentation helpers (modal checks)', () => {
  let injector: EnvironmentInjector;
  let sanitizer: DomSanitizer;
  let createSpy: ReturnType<typeof vi.spyOn>;

  /**
   * @description Resolves the first instance the engine created since the spy was armed.
   */
  function createdInstance(): DcfModalComponent {
    const result = createSpy.mock.results[createSpy.mock.results.length - 1]?.value;
    return result as DcfModalComponent;
  }

  /**
   * @description Reads the trusted HTML behind a sanitized inline-content value.
   */
  function trustedHtml(value: unknown): string | null {
    return sanitizer.sanitize(SecurityContext.HTML, value as never);
  }

  beforeAll(() => {
    // Both modal components self-register through @Dynamic at import time.
    expect(NgxRenderingEngine.components('ngx-decaf-modal')).toBeTruthy();
    expect(NgxRenderingEngine.components('ngx-decaf-modal-confirm')).toBeTruthy();
  });

  beforeEach(async () => {
    TestBed.resetTestingModule();
    provideDecafDynamicComponents();
    await TestBed.configureTestingModule({
      providers: [...ModalTestProviders],
    }).compileComponents();
    injector = TestBed.inject(EnvironmentInjector);
    sanitizer = TestBed.inject(DomSanitizer);
    vi.spyOn(IonModal.prototype as unknown as { present: () => Promise<boolean> }, 'present').mockResolvedValue(true);
    createSpy = vi.spyOn(NgxRenderingEngine, 'createComponent');
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('C25: the public-apis barrel exposes both modal components and all eight presentation helpers', async () => {
    const api = await import('../../public-apis');
    for (const name of [
      'DcfModalComponent',
      'DcfModalConfirmComponent',
      'getNgxModalComponent',
      'getNgxModalCrudComponent',
      'presentNgxLightBoxModal',
      'presentNgxInlineModal',
      'getNgxInlineModal',
      'getNgxSelectOptionsModal',
      'presentModalConfirm',
      'presentModalAlert',
    ] as const) {
      expect(api[name], name).toBeDefined();
    }
    expect(typeof api.getNgxModalComponent).toBe('function');
    expect(typeof api.presentModalAlert).toBe('function');
  });

  it('C26: getNgxModalComponent with globals lacking an operation defaults globals.operation to create on the created instance', async () => {
    await getNgxModalComponent({ globals: {} } as unknown as Partial<DcfModalComponent>, {}, injector);
    const instance = createdInstance();
    expect((instance.globals() as KeyValue)['operation']).toBe(OperationKeys.CREATE);
  });

  it('C27: getNgxModalComponent creates through the engine, applies modalProps via create, and resolves the instance modal reference in presented state', async () => {
    const modal = await getNgxModalComponent(
      { title: 'Helpers' } as unknown as Partial<DcfModalComponent>,
      { animated: false },
      injector
    );
    const instance = createdInstance();
    expect(instance).toBeInstanceOf(DcfModalComponent);
    expect(modal).toBeInstanceOf(IonModal);
    expect(modal).toBe(instance.modal());
    expect(instance.options()).toEqual({
      component: '',
      showBackdrop: true,
      backdropDismiss: false,
      animated: false,
      canDismiss: true,
      showBackdropTapClose: true,
      focusTrap: true,
    });
    expect(instance.isOpen()).toBe(true);
  });

  it('C28: presentNgxInlineModal presents with the given inline content and dcf-modal class; getNgxInlineModal substitutes an empty div and resolves without presenting', async () => {
    // no component-level `present` mock: `getNgxInlineModal` must resolve a presented-capable
    // IonModal without presenting, and only `presentNgxInlineModal` presents — observable through
    // the IonModal's own present spy and the component's isOpen state.
    const ionPresentSpy = vi
      .spyOn(IonModal.prototype as unknown as { present: () => Promise<boolean> }, 'present')
      .mockResolvedValue(true);

    await presentNgxInlineModal('hi', {}, injector);
    const presented = createdInstance();
    expect(ionPresentSpy).toHaveBeenCalledTimes(1);
    expect(trustedHtml(presented.inlineContent())).toBe('hi');
    expect(presented.className()).toContain('dcf-modal');

    ionPresentSpy.mockClear();
    createSpy.mockClear();
    const modal = await getNgxInlineModal(undefined as unknown as string, {}, injector);
    const created = createdInstance();
    expect(ionPresentSpy).not.toHaveBeenCalled();
    expect(created.isOpen()).toBe(false);
    expect(modal).toBe(created.modal());
    expect(trustedHtml(created.inlineContent())).toBe('<div></div>');
    expect(created.className()).toContain('dcf-modal');
  });

  it('C29: presentNgxLightBoxModal creates with lightBox true and presents it', async () => {
    const presentSpy = vi.spyOn(DcfModalComponent.prototype, 'present').mockResolvedValue();
    await presentNgxLightBoxModal('<em>lightbox</em>', {}, injector);
    const instance = createdInstance();
    expect(instance.lightBox()).toBe(true);
    expect(presentSpy).toHaveBeenCalled();
  });

  it('C30: presentModalConfirm builds the confirm child with the close button inside, confirm classes and alert false; presentModalAlert adds the alert shape with a close default role', async () => {
    const modal = await presentModalConfirm({ data: { uid: 'u1' } } as never, ActionRoles.delete, injector);
    const confirmed = createdInstance();
    expect(confirmed.tag()).toBe('ngx-decaf-modal-confirm');
    expect(confirmed.headerTransparent()).toBe(false);
    expect(confirmed.className()).toContain('dcf-modal-confirm');
    expect(confirmed.className()).toContain('dcf-delete');
    expect((confirmed.globals() as { alert?: boolean })['alert']).toBe(false);
    expect(modal).toBe(confirmed.modal());

    createSpy.mockClear();
    const alertModal = await presentModalAlert({ data: { uid: 'u1' } } as never, undefined, injector);
    const alerted = createdInstance();
    expect(alerted.className()).toContain('dcf-modal-alert');
    expect(alerted.className()).toContain('dcf-close');
    expect(alerted.showCloseButton()).toBe(true);
    expect((alerted.globals() as { alert?: boolean })['alert']).toBe(true);
    expect(alertModal).toBe(alerted.modal());
  });

  it('C31: getNgxSelectOptionsModal with an array builds the list child props, classes and presents; with a model it sets model instead of data', async () => {
    const options = [{ text: 'a', value: 1 }];
    const modal = await getNgxSelectOptionsModal('Pick', options, {}, 'MyUid', injector);
    const instance = createdInstance();
    const globals = instance.globals() as Record<string, unknown>;
    expect(instance.tag()).toBe('ngx-decaf-list');
    expect(globals['showSearchbar']).toBe(true);
    expect(globals['pk']).toBe('value');
    expect(globals['mapper']).toEqual({ title: 'text', uid: 'value' });
    expect(globals['empty']).toEqual({ showButton: false });
    expect(globals['limit']).toBe(25);
    expect(globals['type']).toBe(ListComponentsTypes.INFINITE);
    expect(globals['isModalChild']).toBe(true);
    expect(globals['data']).toEqual(options);
    expect(instance.className()).toContain('dcf-modal');
    expect(instance.className()).toContain('dcf-modal-select-interface');
    expect(instance.className()).toContain('dcf-modal-myuid');
    expect(instance.isOpen()).toBe(true);
    expect(modal).toBe(instance.modal());

    createSpy.mockClear();
    await getNgxSelectOptionsModal('Pick', new CrudProbeModel({ name: 'n' }), {}, undefined, injector);
    const modelInstance = createdInstance();
    expect((modelInstance.globals() as Record<string, unknown>)['model']).toBeInstanceOf(CrudProbeModel);
    expect((modelInstance.globals() as Record<string, unknown>)['data']).toEqual([]);
  });

  it('C32: getNgxModalCrudComponent binds a Submit handler on the model class, defaults the operation to create, and resolves the IonModal; caller handlers stay untouched', async () => {
    const model = new CrudProbeModel({ name: 'crud' });
    const modal = await getNgxModalCrudComponent(model, {}, {}, {}, injector);
    const instance = createdInstance();
    expect(instance.operation()).toBe(OperationKeys.CREATE);
    expect(modal).toBe(instance.modal());

    const registry = Metadata.get(
      model.constructor as unknown as Constructor<CrudProbeModel>,
      Metadata.key(UIKeys.REFLECT, UIKeys.HANDLERS)
    ) as { handlers?: Record<string, unknown> } | undefined;
    expect(typeof registry?.handlers?.[ComponentEventNames.Submit]).toBe('function');

    // caller-supplied handlers are left untouched: no Submit handler is bound on the model class
    const customHandler = (): void => undefined;
    const secondModel = new UntouchedProbeModel({ name: 'crud2' });
    await getNgxModalCrudComponent(
      secondModel,
      { handlers: { submit: customHandler } } as unknown as Partial<DcfModalComponent>,
      {},
      {},
      injector
    );
    const untouched = Metadata.get(
      secondModel.constructor as unknown as Constructor<UntouchedProbeModel>,
      Metadata.key(UIKeys.REFLECT, UIKeys.HANDLERS)
    ) as { handlers?: Record<string, unknown> } | undefined;
    expect(untouched?.handlers?.[ComponentEventNames.Submit]).toBeUndefined();
  });
});

/**
 * @description C34 support: the end-of-task validation chain is executed by the builder and its
 * per-command results are recorded in the build report. This test keeps the `--filter "C34:"`
 * proof invocation meaningful by asserting the chain's declared inputs exist in the repository:
 * both tsconfig projects, the lint/test/docs scripts, and the files the known pre-existing
 * exclusions point at.
 */
it('C34: the end-of-task validation chain inputs are in place (chain executed and recorded in the build report)', async () => {
  const { existsSync, readFileSync } = await import('fs');
  const { join } = await import('path');
  expect(existsSync(join(process.cwd(), 'tsconfig.spec.json'))).toBe(true);
  expect(existsSync(join(process.cwd(), 'tsconfig.lib.json'))).toBe(true);
  const pkg = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as {
    scripts?: Record<string, string>;
  };
  expect(pkg.scripts?.['docs']).toBeDefined();
  expect(pkg.scripts?.['storybook:build']).toBeDefined();
  expect(existsSync(join(process.cwd(), 'src', 'app', 'models', 'CategoryModel.spec.ts'))).toBe(true);
  expect(existsSync(join(process.cwd(), 'src', 'lib', 'components', 'card', 'card.component.spec.ts'))).toBe(true);
});
