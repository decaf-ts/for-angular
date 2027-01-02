/**
 * @module lib/components/crud-form/crud-form.component.spec
 * @description Unit tests for DcfCrudFormComponent.
 */
import { Component, Injector } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model, model, required, type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uimodel } from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import type { IDcfRenderSession } from '../../engine/interfaces';
import { NgxFormService } from '../../services/NgxFormService/NgxFormService';
import type { RenderDefinition } from '../../engine/types';
import type { ICrudFormSecondaryContext } from '../../shared/interfaces';
import { DcfCrudFormComponent } from './crud-form.component';
import { CrudFormComponentClass, crudFormTheme } from './theme';
import { FORM_LAYOUT_GRID_GAPS, FormLayoutGaps } from '../../shared/constants';
import type { ElementColor, ElementFill, FormLayoutGap } from '../../shared/types';
import { buttonTheme } from '../button/theme';
import { DcfLayoutComponent } from '../layout/layout.component';
import { DcfCardComponent } from '../card/card.component';
import { DcfContainerComponent } from '../container/container.component';
import { vi } from 'vitest';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/** @description Local fixture declaring the form gap through its `@uimodel` props. */
@uimodel('ngx-decaf-crud-form', { gap: 'large' })
@model()
class GapPropsFixture extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'name' })
  name!: string;

  constructor(args: ModelArg<GapPropsFixture> = {}) {
    super(args);
  }
}

/** @description Local fixture declaring the layout flex mode through its `@uimodel` props. */
@uimodel('ngx-decaf-crud-form', { flexMode: true })
@model()
class FlexModePropsFixture extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { label: 'name' })
  name!: string;

  constructor(args: ModelArg<FlexModePropsFixture> = {}) {
    super(args);
  }
}

/** @description Host projecting content into a template-mounted crud form. */
@Component({
  imports: [DcfCrudFormComponent],
  template: `<ngx-decaf-crud-form [fullscreen]="fullscreen"><input data-testid="projected" /></ngx-decaf-crud-form>`,
})
class ProjectionHostFixture {
  fullscreen = false;
}

describe('DcfCrudFormComponent', () => {
  let component: DcfCrudFormComponent;
  let fixture: ComponentFixture<DcfCrudFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfCrudFormComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DcfCrudFormComponent);
    component = fixture.componentInstance;
  });

  it('is registered under the selector ngx-decaf-crud-form in NgxRenderingEngine', () => {
    const entry = NgxRenderingEngine.components('ngx-decaf-crud-form');
    expect(entry).toBeDefined();
    expect(entry.constructor).toBe(DcfCrudFormComponent);
  });

  it('wraps the form in a blank card by default and forwards the card size', () => {
    fixture.detectChanges();
    const card = fixture.debugElement.query(By.directive(DcfCardComponent));
    expect(card.componentInstance.size()).toBe('blank');
    expect(card.nativeElement.querySelector('[data-testid="crud-form"]')).toBeTruthy();

    fixture.componentRef.setInput('card', 'small');
    fixture.detectChanges();
    expect(card.componentInstance.size()).toBe('small');

    fixture.componentRef.setInput('card', undefined);
    fixture.detectChanges();
    expect(card.componentInstance.size()).toBe('blank');
  });

  it('adds no container by default and wraps the card in a fullscreen container when fullscreen', () => {
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.directive(DcfContainerComponent))).toBeNull();

    fixture.componentRef.setInput('fullscreen', true);
    fixture.detectChanges();

    const container = fixture.debugElement.query(By.directive(DcfContainerComponent));
    expect(container.componentInstance.fullscreen()).toBe(true);
    const card = container.query(By.directive(DcfCardComponent));
    expect(card.nativeElement.querySelector('form [data-testid="submit-btn"]')).toBeTruthy();
  });

  it.each([false, true])('keeps projected content and the submit button in one form (fullscreen %s)', (full) => {
    const host = TestBed.createComponent(ProjectionHostFixture);
    host.componentInstance.fullscreen = full;
    host.detectChanges();

    const forms = host.nativeElement.querySelectorAll('form');
    expect(forms).toHaveLength(1);
    expect(forms[0].querySelector('[data-testid="projected"]')).toBeTruthy();
    expect(forms[0].querySelector('[data-testid="submit-btn"]')).toBeTruthy();
  });

  it('binds to a reactive FormGroup and renders the crud-form element', async () => {
    const fg = new FormGroup({
      username: new FormControl('TestUser'),
    });
    component.formGroup = fg;
    fixture.detectChanges();
    await fixture.whenStable();

    const formEl = fixture.nativeElement.querySelector('form[data-testid="crud-form"]');
    expect(formEl).toBeTruthy();
    expect(component.resolvedFormGroup).toBe(fg);
  });

  it('keeps equivalent decorated child definitions stable and republishes changed children', async () => {
    const form = new FormGroup({ name: new FormControl('') });
    const definition = { tag: 'ngx-decaf-crud-field', props: { name: 'name' } };
    const child = {
      tag: 'ngx-decaf-layout',
      props: { className: 'layout' },
      definition,
    } as unknown as RenderDefinition;
    component.formGroup = form;
    fixture.componentRef.setInput('children', [child]);
    fixture.detectChanges();
    await fixture.whenStable();

    const access = component as unknown as {
      decoratedChildren: () => Array<RenderDefinition & { definition?: unknown }>;
      publishDecoratedChildren: () => void;
    };
    const first = access.decoratedChildren();
    access.publishDecoratedChildren();
    access.publishDecoratedChildren();
    expect(access.decoratedChildren()).toBe(first);
    expect(access.decoratedChildren()[0]['definition']).toBe(definition);

    const nextDefinition = { tag: 'ngx-decaf-crud-field', props: { name: 'other' } };
    fixture.componentRef.setInput('children', [{ ...child, definition: nextDefinition } as RenderDefinition]);
    fixture.detectChanges();
    expect(access.decoratedChildren()).not.toBe(first);
    expect(access.decoratedChildren()[0]['definition']).toBe(nextDefinition);
    expect(access.decoratedChildren()[0].props['parentForm']).toBe(form);
    expect(access.decoratedChildren()[0].props['fieldOptionsRegistry']).toBe(component.fieldOptions);
  });

  it.each([OperationKeys.READ, OperationKeys.DELETE])(
    'keeps raw children stable without a form group for %s',
    async (operation) => {
      const children = [{ tag: 'ngx-decaf-fieldset', props: { name: 'details' } }] as unknown as RenderDefinition[];
      component.formGroup = new FormGroup({ name: new FormControl('') });
      fixture.componentRef.setInput('operation', operation);
      fixture.componentRef.setInput('children', children);
      fixture.detectChanges();
      await fixture.whenStable();

      const access = component as unknown as {
        decoratedChildren: () => RenderDefinition[];
        publishDecoratedChildren: () => void;
      };
      expect(access.decoratedChildren()).toBe(children);
      expect(access.decoratedChildren()[0].props['parentForm']).toBeUndefined();

      await component.initialize();
      access.publishDecoratedChildren();
      fixture.detectChanges();
      expect(access.decoratedChildren()).toBe(children);
      expect(access.decoratedChildren()[0].props['parentForm']).toBeUndefined();
      expect(component.formGroup).toBeUndefined();
      const layout = fixture.debugElement.query(By.css('ngx-decaf-layout'));
      expect((layout.componentInstance as DcfLayoutComponent).parentForm()).toBeUndefined();
    }
  );

  it.each([OperationKeys.READ, OperationKeys.DELETE])(
    'does not wrap %s children in interactive list items',
    async (operation) => {
      fixture.componentRef.setInput('operation', operation);
      fixture.componentRef.setInput('children', [{ tag: 'ngx-decaf-fieldset', props: { name: 'details' } }]);
      fixture.detectChanges();
      await component.initialize();
      fixture.detectChanges();
      await fixture.whenStable();

      const layout = fixture.debugElement.query(By.css('ngx-decaf-layout'));
      expect((layout.componentInstance as DcfLayoutComponent).wrapItems()).toBe(false);
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-list-item')).toHaveLength(0);
    }
  );

  it.each([OperationKeys.CREATE, OperationKeys.UPDATE])(
    'continues decorating children with the form group for %s',
    async (operation) => {
      const form = new FormGroup({ name: new FormControl('') });
      fixture.componentRef.setInput('operation', operation);
      fixture.componentRef.setInput('children', [{ tag: 'ngx-decaf-fieldset', props: { name: 'details' } }]);
      component.formGroup = form;
      fixture.detectChanges();
      await fixture.whenStable();

      const access = component as unknown as { decoratedChildren: () => RenderDefinition[] };
      expect(access.decoratedChildren()[0].props['parentForm']).toBe(form);
      expect(component.resolvedFormGroup).toBe(form);
    }
  );

  it('keeps the login submit label as a translation key when handler key is login', async () => {
    class FakeLoginHandler {
      async handle(): Promise<void> {}
    }

    fixture.componentRef.setInput('handlers', { login: FakeLoginHandler });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.submitText()).toBe('login');
    const submitBtn = fixture.nativeElement.querySelector('[data-testid="submit-btn"]');
    expect(submitBtn?.textContent?.trim()).toBe('login');
  });

  it('translates submit labels, falls back to raw text, and preserves explicit action casing', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      component: { crud_form: { create: 'Create localized', save: 'Save localized', GoNow: 'Translated action' } },
    });
    translate.setDefaultLang('en');
    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    fixture.detectChanges();
    await fixture.whenStable();

    const submitBtn = fixture.nativeElement.querySelector('[data-testid="submit-btn"]');
    expect(submitBtn?.textContent?.trim()).toBe('Create localized');

    fixture.componentRef.setInput('buttons', { submit: { label: 'Save Draft' } });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(submitBtn?.textContent?.trim()).toBe('Save Draft');

    fixture.componentRef.setInput('buttons', { submit: { label: 'save' } });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(submitBtn?.textContent?.trim()).toBe('Save localized');

    fixture.componentRef.setInput('action', 'GoNow');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(submitBtn?.textContent?.trim()).toBe('GoNow');
  });

  it('strips a locale-prefixed submit text before composing the translation key', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { login: { button: 'Sign in localized' } });
    translate.setDefaultLang('en');
    fixture.componentRef.setInput('locale', 'login');
    fixture.componentRef.setInput('buttons', { submit: { label: 'login.button' } });
    fixture.detectChanges();
    await fixture.whenStable();

    expect(component.submitText()).toBe('button');
    const submitBtn = fixture.nativeElement.querySelector('[data-testid="submit-btn"]');
    expect(submitBtn?.textContent?.trim()).toBe('Sign in localized');
  });

  it('blocks submit and emits submitInvalidEvent when form controls are invalid', async () => {
    const fg = new FormGroup({
      username: new FormControl('', Validators.required),
    });
    component.formGroup = fg;

    let invalidEmitted = false;
    component.submitInvalidEvent.subscribe(() => {
      invalidEmitted = true;
    });

    let submitEmitted = false;
    component.submitEvent.subscribe(() => {
      submitEmitted = true;
    });

    fixture.detectChanges();
    await fixture.whenStable();

    const result = await component.submit();
    expect(result).toBe(false);
    expect(invalidEmitted).toBe(true);
    expect(submitEmitted).toBe(false);
  });

  it('emits submitEvent once with its handler and leaves handler execution to the model directive', async () => {
    const handler = vi.fn();
    const fg = new FormGroup({
      username: new FormControl('User', Validators.required),
      password: new FormControl('Passd-123', Validators.required),
    });
    component.formGroup = fg;
    fixture.componentRef.setInput('handlers', { submit: handler });

    const emittedEvents: Array<Record<string, unknown>> = [];
    component.submitEvent.subscribe((e) => emittedEvents.push(e as unknown as Record<string, unknown>));

    fixture.detectChanges();
    await fixture.whenStable();

    const result = await component.submit();
    expect(result).not.toBe(false);
    expect(emittedEvents).toHaveLength(1);
    expect(emittedEvents[0]['name']).toBe('submit');
    expect(emittedEvents[0]['component']).toBe('DcfCrudFormComponent');
    expect(emittedEvents[0]['handler']).toBe(handler);
    expect(emittedEvents[0]['handlers']).toEqual({ submit: handler });
    expect(emittedEvents[0]['role']).toBe(OperationKeys.CREATE);
    expect(handler).not.toHaveBeenCalled();
  });

  describe('submit event name resolution', () => {
    /**
     * @description Submits the form with the given handlers and optional action input.
     * @param {Record<string, unknown>} handlers - Handler registry bound to the form.
     * @param {string} [action] - Optional action input.
     * @return {Promise<Record<string, unknown>>} The emitted submit event.
     */
    async function submitWith(handlers: Record<string, unknown>, action?: string): Promise<Record<string, unknown>> {
      component.formGroup = new FormGroup({ username: new FormControl('User', Validators.required) });
      fixture.componentRef.setInput('handlers', handlers);
      fixture.componentRef.setInput('action', action);
      const events: Array<Record<string, unknown>> = [];
      component.submitEvent.subscribe((e) => events.push(e as unknown as Record<string, unknown>));
      fixture.detectChanges();
      await fixture.whenStable();
      await component.submit();
      expect(events).toHaveLength(1);
      return events[0];
    }

    it('does not use a lone beforeCreate hook as the submit event name', async () => {
      const emitted = await submitWith({ beforeCreate: vi.fn() });
      expect(emitted['name']).toBe('SubmitEvent');
      expect(emitted['handler']).toBeUndefined();
    });

    it('does not use a lone render handler as the submit event name', async () => {
      const emitted = await submitWith({ render: vi.fn() });
      expect(emitted['name']).toBe('SubmitEvent');
      expect(emitted['handler']).toBeUndefined();
    });

    it('keeps a lone custom handler key as the submit event name', async () => {
      const save = vi.fn();
      const emitted = await submitWith({ save });
      expect(emitted['name']).toBe('save');
      expect(emitted['handler']).toBe(save);
    });

    it('uses action and login ahead of a lone custom key', async () => {
      const login = vi.fn();
      expect((await submitWith({ save: vi.fn() }, 'export'))['name']).toBe('export');
      expect((await submitWith({ login }))['name']).toBe('login');
    });
  });

  it('calls a matching handler with the component as this and does not re-emit the handled event', async () => {
    const data = { id: 7 };
    const role = OperationKeys.UPDATE;
    let context: unknown;
    const handler = vi.fn(function (this: unknown, ..._args: unknown[]): void {
      context = this;
    });
    fixture.componentRef.setInput('handlers', { save: handler });
    const emitted: unknown[] = [];
    component.listenEvent.subscribe((event) => emitted.push(event));
    fixture.detectChanges();

    const event = { name: 'save', data, role };
    await component.handleEvent(event);

    expect(handler).toHaveBeenCalledWith(event, data, role);
    expect(context).toBe(component);
    expect(emitted).toEqual([]);
  });

  it('emits an event once when no handler matches', async () => {
    const event = { name: 'unhandled', data: { value: 1 } };
    const emitted: unknown[] = [];
    component.listenEvent.subscribe((value) => emitted.push(value));

    await component.handleEvent(event);

    expect(emitted).toEqual([event]);
  });

  it('uses a handler supplied on the event', async () => {
    const data = { value: 2 };
    const role = OperationKeys.CREATE;
    let context: unknown;
    const handler = vi.fn(function (this: unknown): void {
      context = this;
    });
    const emitted: unknown[] = [];
    component.listenEvent.subscribe((event) => emitted.push(event));

    const event = { name: 'event-handler', data, role, handler };
    await component.handleEvent(event);

    expect(handler).toHaveBeenCalledWith(event, data, role);
    expect(context).toBe(component);
    expect(emitted).toEqual([]);
  });

  it('logs a throwing handler and emits the event once', async () => {
    const failure = new Error('handler failed');
    fixture.componentRef.setInput('handlers', {
      broken: (): never => {
        throw failure;
      },
    });
    const emitted: unknown[] = [];
    component.listenEvent.subscribe((event) => emitted.push(event));
    const consoleError = vi.spyOn(console, 'error');
    const event = { name: 'broken', data: { value: 3 } };

    await component.handleEvent(event);

    expect(consoleError).toHaveBeenCalled();
    expect(emitted).toEqual([event]);
    consoleError.mockRestore();
  });

  // Characterization (spec ngx-form-service-lean): captured BEFORE the service refactor.
  it('preserves form submission contract', async () => {
    let handledData: unknown = null;
    class FakeHandler {
      async handle(_evt: unknown, data?: unknown): Promise<void> {
        handledData = data;
      }
    }

    const fg = new FormGroup({
      username: new FormControl('  Ada  '),
      attempts: new FormControl(3),
      nickname: new FormControl(null),
    });
    component.formGroup = fg;
    fixture.componentRef.setInput('handlers', { submit: FakeHandler.prototype.handle });

    const events: Array<Record<string, unknown>> = [];
    component.submitEvent.subscribe((e) => events.push(e as unknown as Record<string, unknown>));

    fixture.detectChanges();
    await fixture.whenStable();

    // invalid phase: required-empty control blocks the success path
    fg.get('nickname')?.setValidators(Validators.required);
    fg.get('nickname')?.updateValueAndValidity();
    expect(await component.submit()).toBe(false);
    expect(events.length).toBe(0);
    expect(fg.get('nickname')?.touched).toBe(true);

    // valid phase: exactly one event, literal payload, handler receives the same object
    fg.get('nickname')?.removeValidators(Validators.required);
    fg.get('nickname')?.updateValueAndValidity();
    const result = await component.submit();

    expect(result).not.toBe(false);
    expect(events.length).toBe(1);
    expect(events[0]['data']).toEqual({ username: 'Ada', attempts: 3, nickname: null });
    expect(events[0]['component']).toBe('DcfCrudFormComponent');
    expect(events[0]['name']).toBe('submit');
    expect(events[0]['handler']).toBe(FakeHandler.prototype.handle);
    expect(events[0]['handlers']).toEqual({ submit: FakeHandler.prototype.handle });
    expect(handledData).toBeNull();
  });

  it('handles reset / back action', () => {
    let emittedEvent: unknown = null;
    component.submitEvent.subscribe((e) => {
      emittedEvent = e;
    });

    fixture.componentRef.setInput('isModalChild', true);
    fixture.detectChanges();

    component.handleReset();
    expect(emittedEvent).toBeTruthy();
  });

  describe('buttons customization contract', () => {
    /**
     * @description Sets the buttons input and renders the component.
     * @summary Uses `setInput` so the signal inputs update through the binding path the engine
     * materialization uses, then runs change detection.
     * @param {unknown} buttons - Value bound to the `buttons` input.
     * @return {void}
     */
    function renderWithButtons(buttons: unknown): void {
      fixture.componentRef.setInput('buttons', buttons);
      fixture.detectChanges();
    }

    it('renders the back button by default', async () => {
      renderWithButtons(undefined);
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelectorAll('[data-testid="back-btn"]').length).toBe(1);
    });

    it('removes the back button when buttons.clear is false', async () => {
      renderWithButtons({ submit: { label: 'Go' }, clear: false });
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('[data-testid="back-btn"]')).toBeNull();
    });

    it('keeps the back button when buttons.clear carries a custom label', async () => {
      renderWithButtons({ submit: { label: 'Go' }, clear: { text: 'cancel_key' } });
      fixture.detectChanges();
      const back = fixture.nativeElement.querySelector('[data-testid="back-btn"]');
      expect(back).toBeTruthy();
      expect(back.textContent.trim()).toContain('cancel_key');
    });

    it.each([
      { showCancelButton: true, clear: false, rendered: true },
      { showCancelButton: false, clear: true, rendered: true },
      { showCancelButton: false, clear: undefined, rendered: false },
    ])(
      'with showCancelButton $showCancelButton and buttons.clear $clear renders the back button: $rendered',
      async ({ showCancelButton, clear, rendered }) => {
        fixture.componentRef.setInput('showCancelButton', showCancelButton);
        renderWithButtons({ submit: { label: 'Go' }, clear });
        await fixture.whenStable();
        expect(!!fixture.nativeElement.querySelector('[data-testid="back-btn"]')).toBe(rendered);
      }
    );

    /**
     * @description Returns the icon element rendered inside a button, if any.
     * @param {string} testId - The data-testid of the button.
     * @return {HTMLElement | null} The `ngx-decaf-icon` element, or null when absent.
     */
    function iconIn(testId: string): HTMLElement | null {
      return fixture.nativeElement.querySelector(`[data-testid="${testId}"] ngx-decaf-icon`);
    }

    /**
     * @description Tells whether a non-empty text node of the button precedes the icon in DOM order.
     * @param {string} testId - The data-testid of the button.
     * @param {HTMLElement} icon - The icon element inside the button.
     * @return {boolean} True when the label text comes before the icon.
     */
    function labelPrecedesIcon(testId: string, icon: HTMLElement): boolean {
      const button = fixture.nativeElement.querySelector(`[data-testid="${testId}"]`) as HTMLElement;
      const walker = document.createTreeWalker(button, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        if (node.textContent?.trim() && icon.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING) {
          return true;
        }
        node = walker.nextNode();
      }
      return false;
    }

    /**
     * @description Returns the native button rendered inside a crud-form button host.
     * @param {string} testId - The data-testid of the `ngx-decaf-button` host.
     * @return {HTMLButtonElement | null} The inner native button element.
     */
    function innerButton(testId: string): HTMLButtonElement | null {
      return fixture.nativeElement.querySelector(`[data-testid="${testId}"] button`);
    }

    /**
     * @description Asserts an element carries every class token of a theme class string.
     * @summary Reads the visual contract through the DOM (the classes the button theme maps
     * for the resolved color/fill/expand), never through the component's inputs.
     * @param {HTMLButtonElement | null} element - The rendered native button.
     * @param {string} classes - The theme slot class string (multi-token strings are split).
     * @return {void}
     */
    function expectCarries(element: HTMLButtonElement | null, classes: string): void {
      expect(element, 'native button rendered').toBeTruthy();
      const tokens = classes.split(/\s+/).filter(Boolean);
      for (const token of tokens) {
        expect((element as HTMLButtonElement).classList.contains(token), token).toBe(true);
      }
    }

    it('renders buttons.submit.icon before the submit label by default', async () => {
      renderWithButtons({ submit: { label: 'Go', icon: 'ti-file-text' } });
      await fixture.whenStable();
      const icon = iconIn('submit-btn');
      expect(icon).toBeTruthy();
      expect(icon?.querySelector('use')?.getAttribute('href')).toMatch(/#tabler-file-text$/);
      expect(labelPrecedesIcon('submit-btn', icon as HTMLElement)).toBe(false);
    });

    it('renders buttons.submit.icon after the submit label when iconSlot is end', async () => {
      renderWithButtons({ submit: { label: 'Go', icon: 'ti-file-text', iconSlot: 'end' } });
      await fixture.whenStable();
      const icon = iconIn('submit-btn');
      expect(icon).toBeTruthy();
      expect(labelPrecedesIcon('submit-btn', icon as HTMLElement)).toBe(true);
    });

    it('renders buttons.clear.icon on the back button in the editable branch', async () => {
      renderWithButtons({ submit: { label: 'Go' }, clear: { text: 'cancel_key', icon: 'ti-arrow-left' } });
      await fixture.whenStable();
      const icon = iconIn('back-btn');
      expect(icon?.querySelector('use')?.getAttribute('href')).toMatch(/#tabler-arrow-left$/);
    });

    it('renders buttons.clear.icon on the back button in the read branch', async () => {
      fixture.componentRef.setInput('operation', 'read');
      renderWithButtons({ submit: { label: 'Go' }, clear: { text: 'cancel_key', icon: 'ti-arrow-left' } });
      await fixture.whenStable();
      const icon = iconIn('back-btn');
      expect(icon?.querySelector('use')?.getAttribute('href')).toMatch(/#tabler-arrow-left$/);
    });

    it('renders no icon element when no button icon is configured', async () => {
      renderWithButtons({ submit: { label: 'Go' }, clear: { text: 'cancel_key' } });
      await fixture.whenStable();
      expect(iconIn('submit-btn')).toBeNull();
      expect(iconIn('back-btn')).toBeNull();
    });

    it('keeps every owner default when no buttons prop is configured', async () => {
      renderWithButtons(undefined);
      await fixture.whenStable();
      expectCarries(innerButton('submit-btn'), buttonTheme.color['primary']['solid']);
      expectCarries(innerButton('back-btn'), buttonTheme.color['default']['clear']);

      fixture.componentRef.setInput('operation', 'delete');
      fixture.componentRef.setInput('modelId', 'model-1');
      renderWithButtons(undefined);
      await fixture.whenStable();
      expectCarries(innerButton('delete-btn'), buttonTheme.color['danger']['solid']);
      expect(innerButton('delete-btn')?.textContent?.trim()).toContain('common.delete');
      const icon = iconIn('delete-btn');
      expect(icon?.querySelector('use')?.getAttribute('href')).toMatch(/#tabler-trash$/);
    });

    it('resolves the submit expansion from action when buttons.submit.expand is absent', async () => {
      renderWithButtons(undefined);
      await fixture.whenStable();
      expectCarries(innerButton('submit-btn'), buttonTheme.expand['default']);
      fixture.componentRef.setInput('action', 'login');
      await fixture.whenStable();
      expectCarries(innerButton('submit-btn'), buttonTheme.expand['block']);
    });

    it('renders buttons.delete.text and buttons.delete.icon overriding the defaults', async () => {
      fixture.componentRef.setInput('operation', 'delete');
      fixture.componentRef.setInput('modelId', 'model-1');
      renderWithButtons({
        submit: { label: 'Go' },
        delete: { text: 'remove_key', icon: 'ti-trash-off', iconSlot: 'end' },
      });
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('[data-testid="delete-btn"]')?.textContent?.trim()).toContain(
        'remove_key'
      );
      const icon = iconIn('delete-btn');
      expect(icon?.querySelector('use')?.getAttribute('href')).toMatch(/#tabler-trash-off$/);
      expect(labelPrecedesIcon('delete-btn', icon as HTMLElement)).toBe(true);
    });

    it.each([
      { btn: 'submit-btn', key: 'submit', prop: 'color', value: 'secondary' },
      { btn: 'submit-btn', key: 'submit', prop: 'fill', value: 'outline' },
      { btn: 'submit-btn', key: 'submit', prop: 'expand', value: 'full' },
      { btn: 'back-btn', key: 'clear', prop: 'color', value: 'primary' },
      { btn: 'back-btn', key: 'clear', prop: 'fill', value: 'light' },
      { btn: 'back-btn', key: 'clear', prop: 'expand', value: 'block' },
      { btn: 'delete-btn', key: 'delete', prop: 'color', value: 'warning' },
      { btn: 'delete-btn', key: 'delete', prop: 'fill', value: 'outline' },
      { btn: 'delete-btn', key: 'delete', prop: 'expand', value: 'full' },
    ])('overrides the $key default $prop with $value', async ({ btn, key, prop, value }) => {
      const defaultColor = key === 'submit' ? 'primary' : key === 'clear' ? 'default' : 'danger';
      const defaultFill = key === 'clear' ? 'clear' : 'solid';
      const expected =
        prop === 'expand'
          ? buttonTheme.expand[value as 'block' | 'full']
          : prop === 'color'
            ? buttonTheme.color[value as ElementColor][defaultFill as ElementFill]
            : buttonTheme.color[defaultColor as ElementColor][value as ElementFill];
      if (key === 'delete') {
        fixture.componentRef.setInput('operation', 'delete');
        fixture.componentRef.setInput('modelId', 'model-1');
      }
      const config: Record<string, Record<string, string>> = { submit: {}, clear: {}, delete: {} };
      config[key][prop] = value;
      renderWithButtons(config);
      await fixture.whenStable();
      expectCarries(innerButton(btn), expected);
    });
  });

  describe('secondary action and handler-controlled disabled contract', () => {
    /**
     * @description Returns the native button rendered inside the secondary action host.
     * @return {HTMLButtonElement | null} The inner native button element.
     */
    function secondaryButton(): HTMLButtonElement | null {
      return fixture.nativeElement.querySelector('[data-testid="secondary-btn"] button');
    }

    /**
     * @description Returns the native button rendered inside the submit button host.
     * @return {HTMLButtonElement | null} The inner native button element.
     */
    function submitButton(): HTMLButtonElement | null {
      return fixture.nativeElement.querySelector('[data-testid="submit-btn"] button');
    }

    it('renders no secondary button when buttons.secondary is absent', async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('[data-testid="secondary-btn"]')).toBeNull();
    });

    it('renders the secondary action beside submit and dispatches its own event key', async () => {
      let emitted: { name?: string; role?: string } | undefined;
      component.submitEvent.subscribe((e) => (emitted = e));
      fixture.componentRef.setInput('buttons', {
        submit: { label: 'Go' },
        secondary: { text: 'draft_key', event: 'saveDraft', icon: 'ti-device-floppy' },
      });
      await fixture.whenStable();
      const secondary = fixture.nativeElement.querySelector('[data-testid="secondary-btn"]');
      expect(secondary).toBeTruthy();
      expect(secondary.textContent.trim()).toContain('draft_key');
      (secondary.querySelector('button') as HTMLButtonElement).click();
      expect(emitted?.name).toBe('saveDraft');
      expect(emitted?.role).toBe(OperationKeys.CREATE);
    });

    it('dispatches the secondary event key when buttons.secondary carries no event', async () => {
      let emitted: { name?: string } | undefined;
      component.submitEvent.subscribe((e) => (emitted = e));
      fixture.componentRef.setInput('buttons', { submit: { label: 'Go' }, secondary: { text: 'draft_key' } });
      await fixture.whenStable();
      (fixture.nativeElement.querySelector('[data-testid="secondary-btn"] button') as HTMLButtonElement).click();
      expect(emitted?.name).toBe('secondary');
    });

    it('runtime-disables both buttons through the registry and re-enables on reset', async () => {
      fixture.componentRef.setInput('buttons', { submit: { label: 'Go' }, secondary: { text: 'draft_key' } });
      component.disabledRegistry.set({ submit: true, secondary: true });
      await fixture.whenStable();
      expect(submitButton()?.disabled).toBe(true);
      expect(secondaryButton()?.disabled).toBe(true);

      let submitEmitted = false;
      component.submitEvent.subscribe(() => (submitEmitted = true));
      (submitButton() as HTMLButtonElement).click();
      expect(submitEmitted).toBe(false);

      component.disabledRegistry.set({});
      await fixture.whenStable();
      expect(submitButton()?.disabled).toBe(false);
      expect(secondaryButton()?.disabled).toBe(false);
    });

    it('hard-gates submit() while the registry disables it, without emitting submitInvalidEvent', async () => {
      let submitEmitted = false;
      let invalidEmitted = false;
      component.submitEvent.subscribe(() => (submitEmitted = true));
      component.submitInvalidEvent.subscribe(() => (invalidEmitted = true));
      component.formGroup = new FormGroup({ username: new FormControl('user') });
      component.disabledRegistry.set({ submit: true });
      fixture.detectChanges();
      await component.submit();
      expect(submitEmitted).toBe(false);
      expect(invalidEmitted).toBe(false);
    });

    it('resets the runtime registry after submit completes', async () => {
      component.formGroup = new FormGroup({ username: new FormControl('user') });
      fixture.detectChanges();
      await fixture.whenStable();
      // gates the secondary action only, so the submit itself completes
      component.disabledRegistry.set({ secondary: true });
      await component.submit();
      expect(component.disabledRegistry()).toEqual({});
    });

    it('resets the runtime registry on operation change', async () => {
      component.disabledRegistry.set({ submit: true });
      await fixture.whenStable();
      fixture.componentRef.setInput('operation', 'read');
      await fixture.whenStable();
      expect(component.disabledRegistry()).toEqual({});
    });

    it('resolves the configured disabled forms and lets the runtime registry win', async () => {
      fixture.componentRef.setInput('buttons', {
        submit: { label: 'Go' },
        secondary: { text: 'draft_key', disabled: true },
      });
      fixture.componentRef.setInput('operation', 'create');
      await fixture.whenStable();
      expect(secondaryButton()?.disabled).toBe(true);

      fixture.componentRef.setInput('buttons', {
        submit: { label: 'Go' },
        secondary: {
          text: 'draft_key',
          disabled: (ctx: ICrudFormSecondaryContext) => ctx.operation === 'update',
        },
      });
      await fixture.whenStable();
      expect(secondaryButton()?.disabled).toBe(false);

      fixture.componentRef.setInput('operation', 'update');
      await fixture.whenStable();
      expect(secondaryButton()?.disabled).toBe(true);

      component.disabledRegistry.set({ secondary: false });
      await fixture.whenStable();
      expect(secondaryButton()?.disabled).toBe(false);
    });
  });

  it('publishes the fieldOptions registry signal reference to the render session globals', async () => {
    const session = { injector: TestBed.inject(Injector), globals: {} } as unknown as IDcfRenderSession;
    fixture.componentRef.setInput('session', session);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(session.globals?.['fieldOptionsRegistry']).toBe(component.fieldOptions);
    component.fieldOptions.set({ period: [] });
    expect(session.globals?.['fieldOptionsRegistry']).toBe(component.fieldOptions);
  });

  describe('crudFormTheme contract', () => {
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

    it('renders the right-aligned button grid slot in the editable form branch', () => {
      fixture.detectChanges();
      expectSlotRendered(crudFormTheme.buttonsGrid);
    });

    it('renders the same right-aligned button grid slot in the read-only branch', () => {
      fixture.componentRef.setInput('operation', 'read');
      fixture.detectChanges();
      expectSlotRendered(crudFormTheme.buttonsGrid);
    });

    /**
     * @description Asserts the rendered grid classes of one resolved form gap.
     * @param {FormLayoutGap} gap - The resolved form gap.
     * @return {void} Throws when the grid misses the preset, the row gap or carries another preset.
     */
    function expectGridGap(gap: FormLayoutGap): void {
      const grid = fixture.nativeElement.querySelector('ngx-decaf-grid') as HTMLElement;
      const preset = FORM_LAYOUT_GRID_GAPS[gap];
      const presets = Array.from(grid.classList).filter((c) => /^dcf-grid-(small|medium|large|collapse)$/.test(c));
      expect(presets, gap).toEqual(preset ? [`dcf-grid-${preset}`] : []);
      expectSlotRendered(`dcf-grid ${crudFormTheme.layoutGrid}`);
      const rowGap = crudFormTheme.layoutRowGap[gap].split(' ').filter(Boolean);
      for (const token of rowGap) expect(grid.classList.contains(token), `${gap}: ${token}`).toBe(true);
      if (!rowGap.length)
        expect(
          Array.from(grid.classList).some((c) => c.includes('gap-y-')),
          gap
        ).toBe(false);
    }

    /**
     * @description Renders the form with one field and waits for its layout grid.
     * @param {Record<string, unknown>} inputs - Inputs set before rendering.
     * @return {Promise<void>} Resolves once the grid is in the DOM.
     */
    async function renderWithField(inputs: Record<string, unknown>): Promise<void> {
      component.formGroup = new FormGroup({ name: new FormControl('') });
      fixture.componentRef.setInput('children', [
        { tag: 'ngx-decaf-crud-field', props: { name: 'name' } },
      ] as unknown as RenderDefinition[]);
      for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
      fixture.detectChanges();
      await fixture.whenStable();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('ngx-decaf-grid')).toBeTruthy();
      });
    }

    it.each(Object.values(FormLayoutGaps))('renders the %s gap preset and row gap on its own grid', async (gap) => {
      await renderWithField({ gap });
      expectGridGap(gap);
    });

    it('keeps medium when the gap is unset or outside the vocabulary, in the edit and read branches', async () => {
      await renderWithField({});
      expectGridGap(FormLayoutGaps.medium);
      fixture.componentRef.setInput('operation', OperationKeys.READ);
      fixture.componentRef.setInput('gap', 'xlarge' as never);
      await vi.waitFor(() => {
        fixture.detectChanges();
        expectGridGap(FormLayoutGaps.medium);
      });
    });

    it('takes the gap from the model decoration props when the input is unset, the input wins when set', async () => {
      await renderWithField({ model: new GapPropsFixture() });
      await vi.waitFor(() => {
        fixture.detectChanges();
        expectGridGap(FormLayoutGaps.large);
      });
      fixture.componentRef.setInput('gap', FormLayoutGaps.none);
      await vi.waitFor(() => {
        fixture.detectChanges();
        expectGridGap(FormLayoutGaps.none);
      });
    });

    it('renders helper text from a static string or a model function', () => {
      fixture.componentRef.setInput('helperText', 'common.back');
      fixture.detectChanges();
      let helper = fixture.nativeElement.querySelector('p');
      expect(helper?.textContent).toContain('common.back');

      fixture.componentRef.setInput(
        'helperText',
        (model: { name?: string } | undefined) => `Bound: ${model?.name ?? 'none'}`
      );
      fixture.detectChanges();
      helper = fixture.nativeElement.querySelector('p');
      expect(helper?.textContent).toContain('Bound: none');
    });
  });

  it('takes flexMode from the model decoration when the input is unset and lets the input win', async () => {
    component.formGroup = new FormGroup({ name: new FormControl('') });
    fixture.componentRef.setInput('children', [
      { tag: 'ngx-decaf-crud-field', props: { name: 'name' } },
    ] as unknown as RenderDefinition[]);
    fixture.componentRef.setInput('model', new FlexModePropsFixture());
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.debugElement.query(By.directive(DcfLayoutComponent))).toBeTruthy();
    });
    const layout = () =>
      fixture.debugElement.query(By.directive(DcfLayoutComponent)).componentInstance as DcfLayoutComponent;
    expect(layout().flexMode()).toBe(true);
    fixture.componentRef.setInput('flexMode', false);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(layout().flexMode()).toBe(false);
    });
  });

  describe('elementClass / className root contract', () => {
    /**
     * @description Queries the always-rendered crud form root element.
     * @summary Fails when the root is missing or when more than one element carries the slot class.
     * @return {HTMLElement} The single `.dcf-crud-form-component` element.
     */
    function rootEl(): HTMLElement {
      const roots = fixture.nativeElement.querySelectorAll('.dcf-crud-form-component');
      expect(roots.length, 'expected exactly one .dcf-crud-form-component element (the always-rendered root)').toBe(1);
      return roots[0] as HTMLElement;
    }

    it('publishes the root slot', () => {
      expect(CrudFormComponentClass).toBe('dcf-crud-form-component');
    });

    it('renders exactly one root element in the default card branch', () => {
      fixture.detectChanges();
      rootEl();
    });

    it('applies the caller className on the root next to the base slot', () => {
      fixture.componentRef.setInput('className', 'custom-form');
      fixture.detectChanges();
      expect(component.elementClass).toBe(`${CrudFormComponentClass} custom-form`);
      expect(Array.from(rootEl().classList).sort()).toEqual(['custom-form', CrudFormComponentClass].sort());
    });

    it('keeps both classes on the root with fullscreen', () => {
      fixture.componentRef.setInput('className', 'custom-form');
      fixture.componentRef.setInput('fullscreen', true);
      fixture.detectChanges();
      expect(Array.from(rootEl().classList).sort()).toEqual(['custom-form', CrudFormComponentClass].sort());
    });

    it('keeps both classes on the root in the read branch', () => {
      fixture.componentRef.setInput('className', 'custom-form');
      fixture.componentRef.setInput('operation', 'read');
      fixture.detectChanges();
      expect(Array.from(rootEl().classList).sort()).toEqual(['custom-form', CrudFormComponentClass].sort());
    });
  });

  it('DcfCrudFormComponent theme input overrides every theme slot', () => {
    expectThemeOverrideRendered(fixture);
  });
})
