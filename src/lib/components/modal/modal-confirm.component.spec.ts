/**
 * @module lib/components/modal/modal-confirm.component.spec
 * @description Proof-backed unit tests for DcfModalConfirmComponent (checks C18-C22).
 * @summary Covers message resolution (C18), alert layout (C19), the typed confirmation code gate
 * (C20), action payloads (C21) and role-driven button styling (C22). Every test title carries its
 * check id from `workdocs/ai/specs/features/phase-3/modal/checks.md`.
 */
import { Component, ComponentRef, ViewChild, ViewContainerRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import type { CrudOperations } from '@decaf-ts/db-decorators';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { KeyValue } from '../../shared';
import { DcfButtonComponent } from '../button/button.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfModalConfirmComponent } from './modal-confirm.component';
import { modalConfirmTheme } from './theme';
import { ModalTestProviders, TestModalCatalog } from './testing/theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

describe('DcfModalConfirmComponent (modal checks)', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: DcfModalConfirmComponent;
  let modalRef: ComponentRef<DcfModalConfirmComponent>;

  /**
   * @description Standalone host whose view container creates the confirm dialog under test, so
   * the spec holds the child {@link ComponentRef} for input setting.
   */
  @Component({
    standalone: true,
    imports: [DcfModalConfirmComponent],
    template: `<ng-container #host><ngx-decaf-modal-confirm [alert]="true" /></ng-container>`,
  })
  class TestHostComponent {
    @ViewChild('host', { read: ViewContainerRef }) vcr!: ViewContainerRef;
  }

  beforeEach(async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfModalConfirmComponent],
      providers: [...ModalTestProviders],
    }).compileComponents();
    fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    modalRef = fixture.componentInstance.vcr.createComponent(DcfModalConfirmComponent);
    modalRef.setInput('data', { uid: 'uid-42', item: 'User', pk: 'id-7' });
    component = modalRef.instance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.restoreAllMocks();
  });

  /**
   * @description Returns the exact English catalog message for the delete operation interpolated
   * with the host's data, mirroring what ngx-translate would produce.
   */
  function expectedDeleteMessage(): string {
    const message = ((TestModalCatalog['component'] as KeyValue)['modal'] as KeyValue)['confirm'] as KeyValue;
    const template = ((message['operations'] as KeyValue)['delete'] as KeyValue)['message'] as string;
    const { uid, item, pk } = component.data() as KeyValue;
    return template.replace('{0}', String(uid)).replace('{1}', String(item)).replace('{2}', String(pk));
  }

  it('C18: initializing without message resolves the translated delete-operation message with the data interpolated; a caller message bypasses translation; a non-CRUD role falls back to the delete key', async () => {
    expect(component.role()).toBeUndefined();
    await component.ngOnInit();
    expect(component.message()).toBe(expectedDeleteMessage());
    expect(component.resolvedRole()).toBe(OperationKeys.DELETE);

    modalRef.setInput('message', 'Custom message');
    modalRef.setInput('role', OperationKeys.UPDATE);
    const messageBefore = 'Custom message';
    await component.ngOnInit();
    expect(component.message()).toBe(messageBefore);

    // a dismiss action role such as `confirm` has no operations.<role>.message catalog entry:
    // it must fall back to the delete operation instead of rendering the raw key
    modalRef.setInput('message', undefined);
    modalRef.setInput('role', 'confirm' as unknown as OperationKeys);
    await component.ngOnInit();
    expect(component.message()).toBe(expectedDeleteMessage());
    expect(component.message()).not.toContain('component.modal.confirm.operations');
    expect(component.resolvedRole()).toBe(OperationKeys.DELETE);
  });

  it('C19: alert true renders the danger title container, adds dcf-modal-alert and renders a single primary OK button; alert false renders the cancel/confirm pair', async () => {
    await component.ngOnInit();
    fixture.detectChanges();
    const host = modalRef.location.nativeElement as HTMLElement;
    expect(host.querySelector('.dcf-buttons-grid')).toBeTruthy();
    expect(host.querySelectorAll('.dcf-buttons-grid ngx-decaf-button').length).toBe(2);

    modalRef.setInput('alert', true);
    fixture.detectChanges();
    const titleContainer = host.querySelector('.dcf-title-container');
    expect(titleContainer).toBeTruthy();
    // toast-stacked look: the contextual icon lives in the tinted circle badge above the title
    const badge = host.querySelector('.dcf-icon-badge');
    expect(badge).toBeTruthy();
    const badgeIcon = badge?.querySelector('ngx-decaf-icon');
    expect(badgeIcon).toBeTruthy();
    expect(fixture.debugElement.query(By.directive(DcfIconComponent)).injector.get(DcfIconComponent).name()).toBe(
      'ti-alert-square-rounded'
    );
    expect(host.querySelector('.dcf-modal-confirm-body')?.classList.contains('dcf-modal-alert')).toBe(true);
    // user-directed API (MIGRATION NOTES 3): alert renders ONE button, default primary
    const alertButtons = host.querySelectorAll('.dcf-buttons-grid ngx-decaf-button');
    expect(alertButtons.length).toBe(1);
    const alertButton = fixture.debugElement
      .queryAll(By.directive(DcfButtonComponent))
      .filter((debug) => host.contains(debug.nativeElement))
      .map((debug) => debug.injector.get(DcfButtonComponent))
      .find((button) => button.fill && button.fill() !== 'clear');
    expect(alertButton?.color()).toBe('primary');
    // the badge tint follows the action button color (alert default = primary)
    expect(host.querySelector('.dcf-icon-badge')?.className).toContain('bg-primary-tint');
    // a caller-provided icon name overrides the contextual default
    modalRef.setInput('icon', 'ti-settings');
    fixture.detectChanges();
    const badgeIconComponent = fixture.debugElement
      .queryAll(By.directive(DcfIconComponent))
      .find((debug) => badge!.contains(debug.nativeElement))
      ?.injector.get(DcfIconComponent);
    expect(badgeIconComponent?.name()).toBe('ti-settings');
  });

  it('C20: requireConfirmCode starts locked with a 6-character lowercase code shown in the message and enables submit only on a matching typed value; off it starts allowSubmit true', async () => {
    modalRef.setInput('requireConfirmCode', true);
    await component.ngOnInit();
    fixture.detectChanges();

    expect(component.confirmCode).toMatch(/^[a-z0-9]{6}$/);
    expect(component.allowSubmit).toBe(false);

    const host = modalRef.location.nativeElement as HTMLElement;
    const codeContainer = host.querySelector('.dcf-confirm-code-container');
    expect(codeContainer).toBeTruthy();
    expect(codeContainer?.querySelector('input')).toBeTruthy();
    const codeMessage = codeContainer?.querySelector('.dcf-message')?.innerHTML ?? '';
    expect(codeMessage).toContain(component.confirmCode);

    const input = codeContainer?.querySelector('input') as HTMLInputElement;
    input.value = `${component.confirmCode}x`;
    input.dispatchEvent(new Event('input'));
    expect(component.allowSubmit).toBe(false);

    input.value = component.confirmCode;
    input.dispatchEvent(new Event('input'));
    expect(component.allowSubmit).toBe(true);

    // default flow: without the code gate, submission is enabled from the start
    const allowSubmitAfterMatch = component.allowSubmit;
    expect(allowSubmitAfterMatch).toBe(true);
    modalRef.setInput('requireConfirmCode', false);
    await component.ngOnInit();
    expect(component.allowSubmit).toBe(true);
  });

  it('C21: handleAction(confirm) confirms with the ModalConfirmComponent payload; handleAction(cancel) cancels', async () => {
    await component.ngOnInit();
    const confirmSpy = vi.spyOn(component, 'confirm').mockResolvedValue();
    const cancelSpy = vi.spyOn(component, 'cancel').mockResolvedValue();

    await component.handleAction('confirm');
    expect(confirmSpy).toHaveBeenCalledWith({
      name: 'ModalConfirmComponent',
      data: { role: 'confirm', data: { uid: 'uid-42', item: 'User', pk: 'id-7' } },
    });
    expect(cancelSpy).not.toHaveBeenCalled();

    await component.handleAction('cancel');
    expect(cancelSpy).toHaveBeenCalledTimes(1);
  });

  it('C22: the confirm button defaults to danger regardless of role and yields to buttonColor; showCancelButton/showConfirmButton hide their buttons when false', async () => {
    // role unset resolves to DELETE: the destructive action still renders the danger color
    await component.ngOnInit();
    fixture.detectChanges();
    const host = modalRef.location.nativeElement as HTMLElement;
    const buttons = host.querySelectorAll('ngx-decaf-button');
    expect(buttons.length).toBe(2);
    const confirmButton = fixture.debugElement
      .queryAll(By.directive(DcfButtonComponent))
      .filter((debug) => host.contains(debug.nativeElement))
      .map((debug) => debug.injector.get(DcfButtonComponent))
      .find((button) => !button.fill || button.fill() !== 'clear');
    expect(component.resolvedRole()).toBe(OperationKeys.DELETE);
    expect(confirmButton?.color()).toBe('danger');
    // the badge tint follows the action button color (confirm default = danger)
    expect(host.querySelector('.dcf-icon-badge')?.className).toContain('bg-danger-tint');
    modalRef.setInput('role', 'confirm' as unknown as CrudOperations);
    await component.ngOnInit();
    fixture.detectChanges();
    expect(component.resolvedRole()).toBe(OperationKeys.DELETE);
    expect(confirmButton?.color()).toBe('danger');

    // non-delete roles keep the danger default; buttonColor overrides it
    modalRef.setInput('role', OperationKeys.CREATE);
    await component.ngOnInit();
    fixture.detectChanges();
    expect(component.resolvedRole()).toBe(OperationKeys.CREATE);
    expect(confirmButton?.color()).toBe('danger');

    modalRef.setInput('buttonColor', 'primary');
    await component.ngOnInit();
    fixture.detectChanges();
    expect(confirmButton?.color()).toBe('primary');
    modalRef.setInput('buttonColor', undefined);

    modalRef.setInput('role', OperationKeys.DELETE);
    modalRef.setInput('showCancelButton', false);
    modalRef.setInput('showConfirmButton', false);
    await component.ngOnInit();
    fixture.detectChanges();
    expect(host.querySelectorAll('ngx-decaf-button').length).toBe(0);
  });

  describe('modalConfirmTheme contract', () => {
    /**
     * @description Finds the rendered element carrying every class token of a theme slot.
     * @summary Scans the mounted dialog subtree for an element whose class list contains all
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

    it('renders the plain layout slots: body, title, content and buttons grid', async () => {
      await component.ngOnInit();
      fixture.detectChanges();
      expectSlotRendered(modalConfirmTheme.body);
      expectSlotRendered(modalConfirmTheme.title);
      expectSlotRendered(modalConfirmTheme.content);
      expectSlotRendered(modalConfirmTheme.buttonsGrid);
    });

    it('renders the alert layout slots: body variant and title container', async () => {
      modalRef.setInput('alert', true);
      await component.ngOnInit();
      fixture.detectChanges();
      expectSlotRendered(modalConfirmTheme.body);
      expectSlotRendered(modalConfirmTheme.titleContainer);
    });

    it('renders the confirmation code gate slots', async () => {
      modalRef.setInput('requireConfirmCode', true);
      await component.ngOnInit();
      fixture.detectChanges();
      expectSlotRendered(modalConfirmTheme.confirmCodeContainer);
      expectSlotRendered(modalConfirmTheme.message);
    });
  });

  it('associates the code message with the input and confirm button only while required', async () => {
    modalRef.setInput('requireConfirmCode', true);
    await component.ngOnInit();
    fixture.detectChanges();
    await fixture.whenStable();
    const host = modalRef.location.nativeElement as HTMLElement;
    const message = host.querySelector('.dcf-confirm-code-container .dcf-message')!;
    const input = host.querySelector('.dcf-confirm-code-container input')!;
    const buttons = host.querySelectorAll('.dcf-buttons-grid button');
    expect(message.id).toBeTruthy();
    expect(input.getAttribute('aria-describedby')).toBe(message.id);
    expect(buttons[1].getAttribute('aria-describedby')).toBe(message.id);
    const codeInputTokens = modalConfirmTheme.codeInput.split(/\s+/).filter(Boolean);
    for (const token of codeInputTokens) {
      expect(input.classList.contains(token)).toBe(true);
      expect(token).not.toMatch(/(?:^|:)outline-(?:none|hidden)!?$/);
      if (token.startsWith('focus-visible:outline-')) expect(token.endsWith('!')).toBe(true);
    }
    expect(input.className).toContain('focus-visible:outline-2!');
    expect(input.className).toContain('focus-visible:outline-solid!');
    expect(input.className).toContain('focus-visible:outline-[var(--dcf-color-primary)]!');
    expect(input.className).toContain('focus-visible:outline-offset-2!');
    modalRef.setInput('requireConfirmCode', false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.querySelectorAll('.dcf-buttons-grid button')[1].hasAttribute('aria-describedby')).toBe(false);
  });

  it('code input named: the confirm code field carries a label and one-time-code autocomplete (C28)', async () => {
    modalRef.setInput('requireConfirmCode', true);
    await component.ngOnInit();
    fixture.detectChanges();

    const host = modalRef.location.nativeElement as HTMLElement;
    const codeContainer = host.querySelector('.dcf-confirm-code-container');
    const input = codeContainer?.querySelector('input') as HTMLInputElement;
    expect(input).toBeTruthy();
    const label = codeContainer?.querySelector('label');
    const named = (label?.textContent ?? '').trim().length > 0 || (input.getAttribute('aria-label') ?? '').length > 0;
    expect(named).toBe(true);
    expect(input.getAttribute('autocomplete')).toBe('one-time-code');
  });

  it('DcfModalConfirmComponent theme input overrides every theme slot', () => {
    fixture.detectChanges();
    expectThemeOverrideRendered(modalRef);
  });
});
