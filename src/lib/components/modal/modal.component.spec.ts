/**
 * @module lib/components/modal/modal.component.spec
 * @description Proof-backed unit tests for DcfModalComponent (checks C1-C17).
 * @summary Covers the overlay classes and lifecycle (C1-C12) and the content-source selection
 * through the unified renderer (C13-C17). Every test title carries its check id from
 * `workdocs/ai/specs/features/phase-3/modal/checks.md` so `--filter "C<n>:"` selects exactly it.
 */
import libEn from '../../i18n/data/en.json';
import libPt from '../../i18n/data/pt.json';
import {
  Component,
  ComponentRef,
  EnvironmentInjector,
  SecurityContext,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { SafeHtml } from '@angular/platform-browser';
import { By } from '@angular/platform-browser';
import { pk } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { CrudOperations } from '@decaf-ts/db-decorators';
import type { Constructor } from '@decaf-ts/decoration';
import { Metadata } from '@decaf-ts/decoration';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import {
  ComponentEventNames,
  type DecafComponent,
  uielement,
  uipageprop,
  uisteppedmodel,
  UIKeys,
  uimodel,
} from '@decaf-ts/ui-decorators';
import { IonModal } from '@ionic/angular';
import type { IBaseCustomEvent, KeyValue } from '../../shared';
import { ActionRoles } from '../../shared/constants';
import type { DcfModelDirective } from '../../directives/model/model.directive';
import type { CrudEvent, DecafRepository } from '../../shared/types';
import { getModelAndRepository } from '../../engine/helpers';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfCrudFormComponent } from '../crud-form/crud-form.component';
import { DcfCrudWizardComponent } from '../crud-wizard/crud-wizard.component';
import { DcfRendererComponent } from '../renderer/renderer.component';
import { FixtureModel } from '../renderer/testing/fixture-components';
import { DcfModalComponent } from './modal.component';
import { modalTheme } from './theme';
import { ModalTestProviders } from './testing/theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/**
 * @description Resolves on the next animation frame.
 * @return {Promise<void>} Resolved by `requestAnimationFrame`.
 */
function nextFrame(): Promise<void> {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

/** @description Repository-backed model used by modal submit integration checks. */
@model()
@uimodel('ngx-decaf-crud-form', { action: 'submit' })
class ModalSubmitRecord extends Model {
  /** @description Numeric primary key persisted by the modal integration repository. */
  @pk({ type: Number })
  id!: number;

  /** @description Required form field submitted through the modal renderer. */
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  name!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

/** @description Two-page wizard model used by the pageEvent modal regression check. */
@uisteppedmodel(
  'ngx-decaf-crud-wizard',
  [
    { title: 'Step 1', description: 'Name' },
    { title: 'Step 2', description: 'Email' },
  ],
  true
)
@model()
class ModalWizardRecord extends Model {
  /** @description First-page required field. */
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  @uipageprop(1)
  name!: string;

  /** @description Second-page required field. */
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'Email', type: 'text' })
  @uipageprop(2)
  email!: string;

  constructor(args: Record<string, unknown> = {}) {
    super(args);
  }
}

describe('DcfModalComponent (modal checks)', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: DcfModalComponent;
  let modalRef: ComponentRef<DcfModalComponent>;

  /**
   * @description Standalone host whose view container creates the modal under test, so the spec
   * holds the child {@link ComponentRef} for input setting.
   */
  @Component({
    standalone: true,
    imports: [DcfModalComponent],
    template: `<ng-container #host><ngx-decaf-modal /></ng-container>`,
  })
  class TestHostComponent {
    @ViewChild('host', { read: ViewContainerRef }) vcr!: ViewContainerRef;

    callerClass = '';
  }

  /**
   * @description Renders the host, resolves the modal component and mounts the projected overlay
   * body by dispatching the Ionic `ionMount` lifecycle event (jsdom never reaches the Ionic
   * presentation step that fires it natively).
   */
  async function createModal(callerClass = ''): Promise<void> {
    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    modalRef = fixture.componentInstance.vcr.createComponent(DcfModalComponent);
    modalRef.setInput('className', callerClass);
    component = modalRef.instance;
    fixture.detectChanges();
  }

  async function renderAndMountBody(callerClass = ''): Promise<void> {
    await createModal(callerClass);
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();
  }

  /**
   * @description Returns the rendered `ion-modal` element of the modal under test.
   */
  function getIonModalElement(): HTMLElement | null {
    return (modalRef.location.nativeElement as HTMLElement).querySelector('ion-modal');
  }

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfModalComponent],
      providers: [...ModalTestProviders, ...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    registerProductionRendererComponents();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  it('C1: renders one ion-modal carrying dcf-modal-component plus the caller className, shows the loading spinner with no content source, and starts with isOpen false', async () => {
    await renderAndMountBody('caller-class');
    const ionModals = (modalRef.location.nativeElement as HTMLElement).querySelectorAll('ion-modal');
    expect(ionModals.length).toBe(1);
    const el = getIonModalElement();
    expect(el?.classList.contains('dcf-modal-component')).toBe(true);
    expect(el?.classList.contains('caller-class')).toBe(true);
    expect(el?.querySelector('.dcf-loading-container ngx-decaf-spinner')).toBeTruthy();
    expect(component.isOpen()).toBe(false);
  });

  it('C2: translates the title into the panel title heading through the component.modal catalog, and with no title renders no heading and adds dcf-modal-no-title', async () => {
    await createModal();
    modalRef.setInput('title', 'component.modal.test.title');
    fixture.detectChanges();
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();
    const title = getIonModalElement()?.querySelector('h3');
    expect(title?.textContent?.trim()).toBe('Translated Modal Title');
    expect(getIonModalElement()?.classList.contains('dcf-modal-no-title')).toBe(false);

    modalRef.setInput('title', undefined);
    fixture.detectChanges();
    expect(getIonModalElement()?.querySelector('h3')).toBeNull();
    expect(getIonModalElement()?.classList.contains('dcf-modal-no-title')).toBe(true);
  });

  it('C3: showHeader false adds dcf-modal-no-header and renders no header; the close control is one ngx-decaf-button (no ion-buttons) that runs cancel; showCloseButton false renders none', async () => {
    await createModal();
    modalRef.setInput('title', 'component.modal.test.title');
    fixture.detectChanges();
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();

    const host = modalRef.location.nativeElement as HTMLElement;
    expect(host.querySelector('.dcf-modal-panel-header')).toBeTruthy();
    expect(getIonModalElement()?.classList.contains('dcf-modal-no-header')).toBe(false);
    const closeButtons = host.querySelectorAll('ngx-decaf-button.dcf-button-close');
    expect(closeButtons.length).toBe(1);
    expect(host.querySelectorAll('ion-buttons').length).toBe(0);

    const cancelSpy = vi.spyOn(component, 'cancel').mockResolvedValue();
    const closeButton = host.querySelector('ngx-decaf-button.dcf-button-close') as HTMLElement;
    closeButton.querySelector('button')?.click();
    expect(cancelSpy).toHaveBeenCalledTimes(1);

    modalRef.setInput('showCloseButton', false);
    fixture.detectChanges();
    expect(host.querySelectorAll('.dcf-button-close').length).toBe(0);

    modalRef.setInput('showHeader', false);
    fixture.detectChanges();
    expect(getIonModalElement()?.classList.contains('dcf-modal-no-header')).toBe(true);
    expect(host.querySelector('.dcf-modal-panel-header')).toBeNull();
    expect(host.querySelector('h3')).toBeNull();
    expect(host.querySelector('.dcf-button-close')).toBeNull();
    expect(host.querySelector('.dcf-button-expand')).toBeNull();

    modalRef.setInput('showHeader', true);
    fixture.detectChanges();
    expect(host.querySelector('.dcf-modal-panel-header')).toBeTruthy();
  });

  it('C4: present() sets isOpen true, blurs the active element through removeFocusTrap, and keeps a raw string inlineContent for the sanitizer to clean at the binding', async () => {
    await renderAndMountBody();
    modalRef.setInput('inlineContent', '<b>inline</b>');
    fixture.detectChanges();

    const focused = document.createElement('input');
    document.body.appendChild(focused);
    focused.focus();
    const blurSpy = vi.spyOn(focused, 'blur');

    expect(component.isOpen()).toBe(false);
    await component.present();

    expect(component.isOpen()).toBe(true);
    expect(blurSpy).toHaveBeenCalled();
    expect(component.inlineContent()).toBe('<b>inline</b>');
    expect(component.domSanitizer.sanitize(SecurityContext.HTML, component.inlineContent() as SafeHtml)).toBe(
      '<b>inline</b>'
    );
    expect(getIonModalElement()?.querySelector('.dcf-modal-content')?.innerHTML).toContain('<b>inline</b>');

    focused.remove();
  });

  it('C4a: a raw string carrying an event-handler payload renders sanitized, with no onerror attribute in the DOM (review: XSS)', async () => {
    await renderAndMountBody();
    modalRef.setInput('inlineContent', '<img src=x onerror="window.__pwned=true">');
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    const rendered = getIonModalElement()?.querySelector('.dcf-modal-content')?.innerHTML ?? '';
    expect(rendered).not.toContain('onerror');
  });

  it('C4b: caller-trusted SafeHtml content is kept verbatim while raw strings are sanitized (review: XSS)', async () => {
    await renderAndMountBody();
    modalRef.setInput(
      'inlineContent',
      component.domSanitizer.bypassSecurityTrustHtml('<span onclick="void 0">trusted</span>')
    );
    fixture.detectChanges();
    await component.present();
    fixture.detectChanges();

    const rendered = getIonModalElement()?.querySelector('.dcf-modal-content')?.innerHTML ?? '';
    expect(rendered).toContain('onclick');
  });

  it('C4c: HTMLElement inlineContent is rebuilt images-only (svg becomes inert img, non-image content fails closed)', async () => {
    await renderAndMountBody();
    const wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<svg width="280" height="140" viewBox="0 0 280 140"><rect width="280" height="140" fill="#fff"></rect></svg>' +
      '<p onclick="void(0)">not an image</p>';

    modalRef.setInput('inlineContent', wrapper);
    await component.present();
    fixture.detectChanges();

    expect(component.inlineContentIsElement).toBe(true);
    const contentEl = getIonModalElement()?.querySelector('.dcf-modal-content');
    expect(contentEl).toBeTruthy();
    const img = contentEl?.querySelector('img');
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toMatch(/^data:image\/svg\+xml;base64,/);
    expect(img?.width).toBe(280);
    expect(img?.height).toBe(140);
    expect(contentEl?.contains(wrapper)).toBe(false);
    expect(contentEl?.querySelector('p')).toBeNull();
    expect(contentEl?.querySelector('svg')).toBeNull();
    expect(contentEl?.querySelectorAll('img').length).toBe(1);
  });

  it('C4d: HTMLElement img inlineContent drops handlers/styles and non-image HTMLElement attaches nothing', async () => {
    await renderAndMountBody();
    const wrapper = document.createElement('div');
    wrapper.innerHTML =
      '<img id="hostile" src="https://example.com/photo.png" alt="photo" onerror="void(0)" onclick="void(0)" style="position: fixed; inset: 0">';

    modalRef.setInput('inlineContent', wrapper);
    await component.present();
    fixture.detectChanges();

    const contentEl = getIonModalElement()?.querySelector('.dcf-modal-content');
    const img = contentEl?.querySelector('img');
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe('https://example.com/photo.png');
    expect(img?.getAttribute('alt')).toBe('photo');
    expect(img?.hasAttribute('onerror')).toBe(false);
    expect(img?.hasAttribute('onclick')).toBe(false);
    expect(img?.getAttribute('style')).toBeNull();
    expect(contentEl?.querySelector('#hostile')).toBeNull();

    const span = document.createElement('span');
    span.className = 'text-content';
    span.textContent = 'just text';
    modalRef.setInput('inlineContent', span);
    fixture.detectChanges();
    expect(contentEl?.querySelector('.text-content')).toBeNull();
    expect(contentEl?.querySelectorAll('img').length).toBe(0);
  });

  it('C5: cancel() closes through the isOpen model and confirm(event) carries event.data; controller fallback untouched when never presented', async () => {
    await renderAndMountBody();
    component.isOpen.set(true);
    await component.cancel();
    expect(component.isOpen()).toBe(false);

    component.isOpen.set(true);
    const event = { name: 'confirm', data: { accepted: true } } as IBaseCustomEvent;
    await component.confirm(event);
    expect(component.isOpen()).toBe(false);
  });

  it('C6: handleEvent routes an event carrying data to confirm and an event without data to cancel', async () => {
    await renderAndMountBody();
    const confirmSpy = vi.spyOn(component, 'confirm').mockResolvedValue();
    const cancelSpy = vi.spyOn(component, 'cancel').mockResolvedValue();

    await component.handleEvent({ name: 'evt', data: { value: 1 } } as unknown as CustomEvent & IBaseCustomEvent);
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(cancelSpy).not.toHaveBeenCalled();

    await component.handleEvent({ name: 'evt' } as unknown as CustomEvent & IBaseCustomEvent);
    expect(cancelSpy).toHaveBeenCalledTimes(1);
  });

  it('C6b: data-less field focus, blur, input, change, click and codeChange events bubbling from the renderer neither confirm nor cancel', async () => {
    await renderAndMountBody();
    const confirmSpy = vi.spyOn(component, 'confirm').mockResolvedValue();
    const cancelSpy = vi.spyOn(component, 'cancel').mockResolvedValue();

    await component.handleEvent({ name: 'focusEvent' } as unknown as CustomEvent & IBaseCustomEvent);
    for (const name of ['blurEvent', 'inputEvent', 'changeEvent', 'clickEvent', 'codeChangeEvent']) {
      await component.handleEvent({ name, value: 'x' } as unknown as CustomEvent & IBaseCustomEvent);
    }
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(cancelSpy).not.toHaveBeenCalled();
  });

  it('C6c: field events are routed by name first, so even a payload carrying data neither confirms nor cancels', async () => {
    await renderAndMountBody();
    const confirmSpy = vi.spyOn(component, 'confirm').mockResolvedValue();
    const cancelSpy = vi.spyOn(component, 'cancel').mockResolvedValue();

    await component.handleEvent({ name: 'inputEvent', data: '1' } as unknown as CustomEvent & IBaseCustomEvent);
    await component.handleEvent({ name: 'codeChangeEvent', data: '1234' } as unknown as CustomEvent & IBaseCustomEvent);
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(cancelSpy).not.toHaveBeenCalled();
  });

  it('C6d: a wizard pageEvent carrying page data neither confirms nor cancels the modal (BUG-01-01-2027-01)', async () => {
    await renderAndMountBody();
    const confirmSpy = vi.spyOn(component, 'confirm').mockResolvedValue();
    const cancelSpy = vi.spyOn(component, 'cancel').mockResolvedValue();

    await component.handleEvent({
      name: 'pageEvent',
      data: { name: 'Ada Lovelace' },
      page: 1,
      total: 2,
      completed: true,
      direction: 'next',
    } as unknown as CustomEvent & IBaseCustomEvent);
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(cancelSpy).not.toHaveBeenCalled();
  });

  it('C6e: a modal-hosted wizard Next emits pageEvent and advances instead of confirming the modal (BUG-01-01-2027-01)', async () => {
    await renderAndMountBody();
    modalRef.setInput('model', new ModalWizardRecord({ name: 'Ada Lovelace' }));
    await component.prepare();
    fixture.detectChanges();
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();

    const wizard = fixture.debugElement.query(By.directive(DcfCrudWizardComponent))
      ?.componentInstance as DcfCrudWizardComponent | undefined;
    expect(wizard).toBeTruthy();
    const confirmSpy = vi.spyOn(component, 'confirm').mockResolvedValue();
    const cancelSpy = vi.spyOn(component, 'cancel').mockResolvedValue();

    wizard!.handleNext(false);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(confirmSpy).not.toHaveBeenCalled();
    expect(cancelSpy).not.toHaveBeenCalled();
    const activeStep = (modalRef.location.nativeElement as HTMLElement).querySelector('[aria-current="step"]');
    expect(activeStep?.textContent?.trim()).toBe('2');
  });

  it('C7: handleWillDismiss emits willDismissEvent once with detail.data when present, otherwise with the event itself', async () => {
    await renderAndMountBody();
    const emissions: unknown[] = [];
    component.willDismissEvent.subscribe((detail) => emissions.push(detail));

    await component.handleWillDismiss({ detail: { data: 'payload' } } as unknown as CustomEvent<KeyValue>);
    expect(emissions.length).toBe(1);
    expect(emissions[0]).toBe('payload');

    const event = { detail: {} } as CustomEvent<KeyValue>;
    await component.handleWillDismiss(event);
    expect(emissions.length).toBe(2);
    expect(emissions[1]).toBe(event);

    // dismissal resets isOpen, so two-way bound callers can reopen the modal
    await component.present();
    expect(component.isOpen()).toBe(true);
    await component.handleWillDismiss(event);
    expect(component.isOpen()).toBe(false);
  });

  it('C8: expandable without fullscreen renders the expand toggle button, adds dcf-modal-expand and flips expanded on activation; fullscreen adds dcf-modal-fullscreen and renders no toggle', async () => {
    await renderAndMountBody();
    modalRef.setInput('expandable', true);
    fixture.detectChanges();
    const host = modalRef.location.nativeElement as HTMLElement;
    expect(getIonModalElement()?.classList.contains('dcf-modal-expand')).toBe(true);
    expect(host.querySelectorAll('ngx-decaf-button.dcf-button-expand').length).toBe(1);

    const toggle = (host.querySelector('ngx-decaf-button.dcf-button-expand') as HTMLElement).querySelector('button')!;
    for (const catalog of [libEn, libPt]) {
      expect(typeof catalog.component.modal.buttons.collapse).toBe('string');
      expect(catalog.component.modal.buttons.collapse.trim()).not.toBe('');
    }
    expect(toggle.getAttribute('aria-label')).toBe('Toggle Fullscreen');
    toggle.click();
    fixture.detectChanges();
    expect(component.expanded).toBe(true);
    expect(toggle.getAttribute('aria-label')).toBe('Collapse');

    modalRef.setInput('fullscreen', true);
    fixture.detectChanges();
    expect(getIonModalElement()?.classList.contains('dcf-modal-fullscreen')).toBe(true);
    expect(host.querySelectorAll('ngx-decaf-button.dcf-button-expand').length).toBe(0);
  });

  it('C9: prepare() merges DefaultModalOptions under instance options under its argument, flags isModalChild and binds non-empty handlers onto the model class through uihandlers', async () => {
    await renderAndMountBody();
    const handler = (): void => undefined;
    modalRef.setInput('options', { backdropDismiss: true });
    modalRef.setInput('handlers', { submit: handler });
    const model = new FixtureModel({ name: 'm1' });
    component.model.set(model);
    fixture.detectChanges();

    await component.prepare({ animated: false });

    expect(component.options()).toEqual({
      component: '',
      showBackdrop: true,
      backdropDismiss: true,
      animated: false,
      canDismiss: true,
      showBackdropTapClose: true,
      focusTrap: true,
    });
    expect((component.globals() as KeyValue)['isModalChild']).toBe(true);

    const registry = Metadata.get(
      model.constructor as unknown as Constructor<FixtureModel>,
      Metadata.key(UIKeys.REFLECT, UIKeys.HANDLERS)
    ) as { handlers?: Record<string, unknown> } | undefined;
    expect(registry?.handlers?.['submit']).toBe(handler);
  });

  it('C10: dark header backgrounds set iconColor to light; transparent and light keep it dark', async () => {
    await renderAndMountBody();
    for (const background of ['primary', 'secondary', 'tertiary', 'danger', 'medium', 'dark'] as const) {
      component.iconColor = 'dark';
      modalRef.setInput('headerBackground', background);
      await component.prepare();
      expect(component.iconColor).toBe('light');
    }
    for (const background of ['transparent', 'light'] as const) {
      component.iconColor = 'dark';
      modalRef.setInput('headerBackground', background);
      await component.prepare();
      expect(component.iconColor).toBe('dark');
    }
  });

  it('C11: create() runs prepare then present in order, and a browser popstate event cancels the modal', async () => {
    await renderAndMountBody();
    const invocationOrder: string[] = [];
    const prepareSpy = vi.spyOn(component, 'prepare').mockImplementation(async () => {
      invocationOrder.push('prepare');
    });
    const presentSpy = vi.spyOn(component, 'present').mockImplementation(async () => {
      invocationOrder.push('present');
    });
    const cancelSpy = vi.spyOn(component, 'cancel').mockResolvedValue();

    await component.create({ title: 'created' });
    expect(prepareSpy).toHaveBeenCalledWith({ title: 'created' });
    expect(invocationOrder).toEqual(['prepare', 'present']);

    // a second create() must not stack a duplicate popstate cancel listener
    await component.create({ title: 'recreated' });
    window.dispatchEvent(new PopStateEvent('popstate'));
    await fixture.whenStable();
    expect(cancelSpy).toHaveBeenCalledTimes(1);
  });

  it('C12: lightBox, headerTransparent and borders=false add their classes, and inlineContent renders before (top) or after (bottom) the main content', async () => {
    await createModal();
    modalRef.setInput('inlineContent', '<span>inline</span>');
    modalRef.setInput('model', new FixtureModel({ name: 'm2' }));
    modalRef.setInput('globals', { operation: 'read' });

    modalRef.setInput('lightBox', true);
    modalRef.setInput('headerTransparent', true);
    modalRef.setInput('borders', false);
    fixture.detectChanges();

    const el = getIonModalElement();
    expect(el?.classList.contains('dcf-modal-lightbox')).toBe(true);
    expect(el?.classList.contains('dcf-modal-header-transparent')).toBe(true);
    expect(el?.classList.contains('dcf-modal-no-borders')).toBe(true);

    modalRef.setInput('inlineContentPosition', 'top');
    fixture.detectChanges();
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();
    const body = el?.querySelector('.dcf-modal-body');
    expect(body?.querySelectorAll('.dcf-modal-content').length).toBe(1);
    expect(body?.firstElementChild?.classList.contains('dcf-modal-content')).toBe(true);

    modalRef.setInput('inlineContentPosition', 'bottom');
    fixture.detectChanges();
    expect(body?.firstElementChild?.classList.contains('dcf-modal-content')).toBe(false);
    expect(body?.querySelector('.dcf-modal-content')).toBeTruthy();
  });

  it('C12b: blank drops the panel surface, padding and body background and keeps the close button inside the viewport', async () => {
    await renderAndMountBody();
    modalRef.setInput('lightBox', true);
    modalRef.setInput('fullscreen', true);
    modalRef.setInput('blank', true);
    modalRef.setInput('inlineContent', '<img src="assets/icons/icon-512.webp" alt="" />');
    fixture.detectChanges();
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();

    const el = getIonModalElement();
    expect(el?.classList.contains('dcf-modal-blank')).toBe(true);
    const panel = el?.querySelector('section[role="dialog"]') as HTMLElement;
    expect(panel.classList.contains('bg-white')).toBe(false);
    expect(panel.classList.contains('shadow-lg')).toBe(false);
    expect(panel.classList.contains('rounded-lg')).toBe(false);
    expect(panel.classList.contains('border')).toBe(false);
    expect(panel.classList.contains('max-h-[85vh]')).toBe(false);
    expect(panel.classList.contains('dcf-modal-panel-transparent')).toBe(false);
    const center = panel.parentElement as HTMLElement;
    expect(center.classList.contains('p-4')).toBe(false);
    const panelBody = panel.querySelector('.dcf-modal-panel-body') as HTMLElement;
    expect(panelBody.classList.contains('p-6')).toBe(false);
    const header = panel.querySelector('.dcf-modal-panel-header') as HTMLElement;
    expect(header.classList.contains('top-2')).toBe(true);
    expect(header.classList.contains('right-2')).toBe(true);
    expect(header.classList.contains('-top-[21px]')).toBe(false);
    const close = header.querySelector('ngx-decaf-button.dcf-button-close button') as HTMLButtonElement | null;
    expect(close).toBeTruthy();
    expect(close?.classList.contains('bg-gray-200!')).toBe(true);
    const body = panel.querySelector('.dcf-modal-body') as HTMLElement;
    expect(body.classList.contains('dcf-modal-body-center')).toBe(true);
    // in fullscreen the body fills the panel body so the centered content sits vertically centered
    expect(panelBody.classList.contains('flex')).toBe(true);
    expect(body.classList.contains('flex-1')).toBe(true);
  });

  it('C12c: blank false keeps the standard panel surface and the lightbox header placement', async () => {
    await renderAndMountBody();
    modalRef.setInput('lightBox', true);
    fixture.detectChanges();
    const el = getIonModalElement();
    expect(el?.classList.contains('dcf-modal-blank')).toBe(false);
    const panel = el?.querySelector('section[role="dialog"]') as HTMLElement;
    expect(panel.classList.contains('bg-white')).toBe(true);
    expect(panel.classList.contains('rounded-lg')).toBe(true);
    expect(panel.classList.contains('dcf-modal-panel-transparent')).toBe(true);
    const header = panel.querySelector('.dcf-modal-panel-header') as HTMLElement;
    expect(header.classList.contains('-top-[21px]')).toBe(true);
    const body = panel.querySelector('.dcf-modal-body') as HTMLElement;
    expect(body.classList.contains('flex-1')).toBe(false);
  });

  it('C10: sizes the lightbox close button from --dcf-control-height instead of fixed pins', async () => {
    await renderAndMountBody();
    modalRef.setInput('lightBox', true);
    fixture.detectChanges();
    const close = getIonModalElement()?.querySelector('ngx-decaf-button.dcf-button-close button') as HTMLButtonElement | null;
    expect(close).toBeTruthy();
    const tokens = Array.from(close!.classList);
    expect(tokens).toContain('h-(--dcf-control-height)!');
    expect(tokens).toContain('w-(--dcf-control-height)!');
    expect(tokens).not.toContain('h-9!');
    expect(tokens).not.toContain('w-9!');
  });

  it('C13: with only model set, one ngx-decaf-renderer receives the model and globals and forwards its listenEvent to handleEvent', async () => {
    await renderAndMountBody();
    const model = new FixtureModel({ name: 'm3' });
    const globals = { operation: 'read' };
    modalRef.setInput('model', model);
    modalRef.setInput('globals', globals);
    fixture.detectChanges();
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();

    const renderers = fixture.debugElement.queryAll(By.directive(DcfRendererComponent));
    expect(renderers.length).toBe(1);
    const renderer = renderers[0].injector.get(DcfRendererComponent);
    expect(renderer.model()).toBe(model);
    expect(renderer.globals()).toEqual(globals);
    expect(renderer.tag()).toBeUndefined();

    const handleEventSpy = vi.spyOn(component, 'handleEvent').mockResolvedValue();
    renderer.listenEvent.emit({ name: 'child', data: 1 });
    expect(handleEventSpy).toHaveBeenCalledTimes(1);
  });

  it('C14: with tag and globals set (no model), one ngx-decaf-renderer receives component=tag and props=globals and forwards its listenEvent to handleEvent', async () => {
    await renderAndMountBody();
    const globals = { operation: 'read', title: 'Fixture' };
    modalRef.setInput('tag', 'ngx-decaf-fixture-plain');
    modalRef.setInput('globals', globals);
    fixture.detectChanges();
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();

    const renderers = fixture.debugElement.queryAll(By.directive(DcfRendererComponent));
    expect(renderers.length).toBe(1);
    const renderer = renderers[0].injector.get(DcfRendererComponent);
    expect(renderer.tag()).toBe('ngx-decaf-fixture-plain');
    expect(renderer.props()).toEqual(globals);
    expect(renderer.model()).toBeUndefined();

    const handleEventSpy = vi.spyOn(component, 'handleEvent').mockResolvedValue();
    renderer.listenEvent.emit({ name: 'child' });
    expect(handleEventSpy).toHaveBeenCalledTimes(1);
  });

  it('C15: with both model and tag set, exactly one renderer renders and it is the model hop', async () => {
    await renderAndMountBody();
    const model = new FixtureModel({ name: 'm4' });
    modalRef.setInput('model', model);
    modalRef.setInput('tag', 'ngx-decaf-fixture-plain');
    modalRef.setInput('globals', {});
    fixture.detectChanges();
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();

    const renderers = fixture.debugElement.queryAll(By.directive(DcfRendererComponent));
    expect(renderers.length).toBe(1);
    const renderer = renderers[0].injector.get(DcfRendererComponent);
    expect(renderer.model()).toBe(model);
    expect(renderer.tag()).toBeUndefined();
  });

  it('C16: a child emission carrying data confirms the modal with that payload; an empty emission cancels it', async () => {
    await renderAndMountBody();
    modalRef.setInput('model', new FixtureModel({ name: 'm5' }));
    fixture.detectChanges();
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();

    const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent)).injector.get(DcfRendererComponent);
    const confirmSpy = vi.spyOn(component, 'confirm').mockResolvedValue();
    const cancelSpy = vi.spyOn(component, 'cancel').mockResolvedValue();

    renderer.listenEvent.emit({ name: 'child', data: { answer: 42 } });
    expect(confirmSpy).toHaveBeenCalledWith({ name: 'child', data: { answer: 42 } });

    renderer.listenEvent.emit({ name: 'child' });
    expect(cancelSpy).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['success', true, ActionRoles.confirm],
    ['repository failure', false, ActionRoles.cancel],
  ])(
    'C16a: a modal form submit handler persists through this.submit and dismisses on %s',
    async (_case, succeeds, role) => {
      await renderAndMountBody();
      const model = new ModalSubmitRecord({ name: 'modal record' });
      const handler = {
        async submit(this: DcfModelDirective<ModalSubmitRecord>, event: CrudEvent<ModalSubmitRecord>): Promise<void> {
          await this.submit(event);
        },
      };
      modalRef.setInput('model', model);
      modalRef.setInput('handlers', { [ComponentEventNames.Submit]: handler.submit });
      await component.prepare();
      fixture.detectChanges();
      getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
      await fixture.whenStable();
      fixture.detectChanges();

      expect(fixture.debugElement.query(By.directive(DcfCrudFormComponent))).toBeTruthy();
      const renderer = fixture.debugElement.query(By.directive(DcfRendererComponent))
        .componentInstance as unknown as DcfModelDirective<ModalSubmitRecord>;
      const ionModal = getIonModalElement() as (HTMLElement & IonModal) | null;
      expect(ionModal).toBeTruthy();
      const dismiss = vi.spyOn(ionModal!, 'dismiss').mockResolvedValue(true);
      const modalEvent = vi.spyOn(component, 'handleEvent');
      const repository = getModelAndRepository(ModalSubmitRecord.name)!
        .repository as DecafRepository<ModalSubmitRecord>;
      const submitted: CrudEvent<ModalSubmitRecord> = {
        name: ComponentEventNames.Submit,
        component: 'modal.component.spec',
        data: { name: 'modal record' } as ModalSubmitRecord,
        role: OperationKeys.CREATE as CrudOperations,
        // RenderableComponentDirective's session sink adds this modal flag before dispatch.
        isModalChild: true,
      } as CrudEvent<ModalSubmitRecord>;
      if (!succeeds) {
        renderer.repository = {
          ...repository,
          create: async () => {
            throw new Error('modal persistence failed');
          },
        } as unknown as DecafRepository<ModalSubmitRecord>;
      }

      await renderer.handleEvent({ ...submitted, handler: handler.submit } as never);

      expect(modalEvent).toHaveBeenCalledOnce();
      expect(dismiss).toHaveBeenCalledOnce();
      expect(dismiss.mock.calls[0]?.[1]).toBe(role);
      if (succeeds) {
        const saved = (await repository.select().execute())[0];
        expect(dismiss.mock.calls[0]?.[0]).toEqual(saved);
        expect(saved?.name).toBe('modal record');
      } else {
        expect(dismiss.mock.calls[0]?.[0]).toBeUndefined();
      }
    }
  );

  it('C17: with no content source set, no renderer renders and the spinner container is present', async () => {
    await renderAndMountBody();
    getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
    await fixture.whenStable();
    fixture.detectChanges();

    const host = modalRef.location.nativeElement as HTMLElement;
    expect(host.querySelector('ngx-decaf-renderer')).toBeNull();
    expect(host.querySelector('.dcf-loading-container')).toBeTruthy();
  });

  /**
   * @description Selector of a modal overlay attached to the document root.
   * @summary Ionic attaches a presented overlay to the `ion-app` when the page has one, and to the
   * body otherwise.
   * @type {string}
   */
  const ATTACHED_MODAL = 'body > ion-modal, ion-app > ion-modal';

  /**
   * @description Waits until Ionic attaches an overlay to the document root.
   * @summary Ionic attaches a presented overlay on an animation frame and completes the
   * presentation on a later one; the teardown contract is checked once the overlay is attached.
   * @param {HTMLElement} overlay - Overlay element of the modal under test.
   * @return {Promise<void>} Resolves once the overlay is attached to the document root.
   */
  async function waitForOverlayAttachment(overlay: HTMLElement): Promise<void> {
    for (let frames = 0; !overlay.matches(ATTACHED_MODAL) && frames < 30; frames++) {
      await nextFrame();
    }
    expect(overlay.matches(ATTACHED_MODAL)).toBe(true);
  }

  /**
   * @description Asserts that the document root holds no modal overlay and that focus is free.
   * @summary A leftover overlay keeps an active focus trap: focus on a fresh element must not be
   * pulled away.
   * @return {void} Does not return a value.
   */
  function expectNoOverlayAndFreeFocus(): void {
    expect(document.querySelector(ATTACHED_MODAL)).toBeNull();
    const focusTarget = document.createElement('button');
    document.body.appendChild(focusTarget);
    focusTarget.focus();
    expect(document.activeElement).toBe(focusTarget);
    focusTarget.remove();
  }

  it('C23: destroying the component while the modal is presented removes the overlay and releases its focus trap (BUG-24-11-2026-01)', async () => {
    await renderAndMountBody();
    await component.present();
    fixture.detectChanges();
    const overlay = getIonModalElement() as HTMLElement;
    await waitForOverlayAttachment(overlay);

    modalRef.destroy();
    await nextFrame();
    await nextFrame();

    expectNoOverlayAndFreeFocus();
  });

  it('C24: detaching the host of a presented engine-created modal through handleDidDismiss leaves no overlay behind (BUG-24-11-2026-01)', async () => {
    const ionApp = document.createElement('ion-app');
    document.body.appendChild(ionApp);
    try {
      const hostsBefore = new Set(Array.from(document.body.querySelectorAll('ion-app > div')));
      const modal = (await NgxRenderingEngine.instance().getModal(
        { title: 'teardown' } as Partial<DecafComponent<Model>>,
        {},
        TestBed.inject(EnvironmentInjector)
      )) as unknown as DcfModalComponent;
      const host = Array.from(document.body.querySelectorAll('ion-app > div')).find((el) => !hostsBefore.has(el));
      expect(modal.isOpen()).toBe(true);
      await waitForOverlayAttachment(host?.querySelector('ion-modal') as HTMLElement);

      modal.handleDidDismiss();
      await nextFrame();
      await nextFrame();

      expect(host?.isConnected).toBe(false);
      expectNoOverlayAndFreeFocus();
    } finally {
      ionApp.remove();
    }
  });

  describe('modalTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the mounted modal subtree for an element whose class list contains all
     * tokens of the given class string, proving the slot renders token-complete through the DOM.
     * @param {string} classes - The theme slot class string.
     * @return {HTMLElement | null} The matching element, or null when absent.
     */
    function elementWithClasses(classes: string): HTMLElement | null {
      const tokens = classes.split(' ');
      const all = Array.from((modalRef.location.nativeElement as HTMLElement).querySelectorAll('*')) as HTMLElement[];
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

    it('renders the overlay host, body section and loading container slots', async () => {
      await renderAndMountBody();
      expectSlotRendered(modalTheme.host);
      expectSlotRendered(modalTheme.body);
      expectSlotRendered(modalTheme.loadingContainer);
    });

    it('renders the header close and expand button slots', async () => {
      await createModal();
      modalRef.setInput('expandable', true);
      fixture.detectChanges();
      getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
      await fixture.whenStable();
      fixture.detectChanges();
      expectSlotRendered(modalTheme.expandButton);
      expectSlotRendered(modalTheme.closeButton);
    });

    it('renders the inline content slot', async () => {
      await createModal();
      modalRef.setInput('inlineContent', '<p>Inline content</p>');
      fixture.detectChanges();
      getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
      await fixture.whenStable();
      fixture.detectChanges();
      expectSlotRendered(modalTheme.content);
    });

    it('renders the blank panel slots when blank is true', async () => {
      await createModal();
      modalRef.setInput('blank', true);
      fixture.detectChanges();
      getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
      await fixture.whenStable();
      fixture.detectChanges();
      expectSlotRendered(modalTheme.centerBlank);
      expectSlotRendered(modalTheme.panelBlank);
      expectSlotRendered(modalTheme.panelBodyBlank);
    });

    it('renders the Flowbite panel slots: panel, header row, title, actions and scrollable body', async () => {
      await createModal();
      modalRef.setInput('title', 'component.modal.test.title');
      fixture.detectChanges();
      getIonModalElement()?.dispatchEvent(new CustomEvent('ionMount'));
      await fixture.whenStable();
      fixture.detectChanges();
      expectSlotRendered(modalTheme.panel);
      expectSlotRendered(modalTheme.panelHeader);
      expectSlotRendered(modalTheme.panelTitle);
      expectSlotRendered(modalTheme.panelActions);
      expectSlotRendered(modalTheme.panelBody);
    });
  });

  it('DcfModalComponent theme input overrides every theme slot', async () => {
    await createModal();
    expectThemeOverrideRendered(modalRef);
  });
});
