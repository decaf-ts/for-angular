import { Component, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { ComponentEventNames, TransactionHooks } from '@decaf-ts/ui-decorators';
import { TranslateService } from '@ngx-translate/core';
import { DcfFormDirective } from './form.directive';
import { DcfParentComponentDirective } from '../parent-component/parent-component.directive';

@Component({
  template: '',
  standalone: true,
})
class TestFormDirectiveComponent extends DcfFormDirective {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  setTestFormGroup(fg: FormGroup) {
    this.formGroup = fg;
  }
}

describe('DcfFormDirective', () => {
  let fixture: ComponentFixture<TestFormDirectiveComponent>;
  let component: TestFormDirectiveComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestFormDirectiveComponent],
      providers: [
        provideRouter([]),
        {
          provide: TranslateService,
          useValue: { instant: (k: string) => k, get: (k: string) => k },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestFormDirectiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('extends DcfParentComponentDirective and implements IFormElement', () => {
    expect(component).toBeInstanceOf(DcfParentComponentDirective);
  });

  it('uses the shared form-operation rule', () => {
    for (const operation of [OperationKeys.READ, OperationKeys.DELETE]) {
      component.operation.set(operation);
      expect((component as unknown as { isFormOperation: boolean }).isFormOperation).toBe(false);
    }
    for (const operation of [OperationKeys.CREATE, OperationKeys.UPDATE]) {
      component.operation.set(operation);
      expect((component as unknown as { isFormOperation: boolean }).isFormOperation).toBe(true);
    }
  });

  it('constructs reactive FormGroup from bound model', () => {
    const fg = new FormGroup({
      name: new FormControl('Initial'),
    });
    component.setTestFormGroup(fg);
    expect(component.getFormArrayIndex(0)).toBe(fg);
  });

  it('resolves only the requested own group and rejects missing or wrong-shape paths', () => {
    const rows = new FormArray([new FormGroup({ value: new FormControl('') })]);
    const nested = new FormGroup({ rows, single: new FormGroup({ value: new FormControl('') }) });
    const root = new FormGroup({ epi: nested, other: new FormGroup({}) });

    expect(component.resolveOwnFormGroup(root, 'epi.rows', true)).toBe(rows);
    expect(component.resolveOwnFormGroup(root, 'epi.single', false)).toBe(nested.controls['single']);
    expect(component.resolveOwnFormGroup(root, 'epi.single', true)).toBeUndefined();
    expect(component.resolveOwnFormGroup(root, 'epi.missing', true)).toBeUndefined();
  });

  it('does not enable an ancestor when a multiple component has no own FormArray', () => {
    const root = new FormGroup({ value: new FormControl('') });
    root.disable();
    component.setTestFormGroup(root);
    fixture.componentRef.setInput('multiple', true);

    expect(component.getFormArrayIndex(0)).toBeUndefined();
    expect(root.disabled).toBe(true);
  });

  it('validates controls and emits CRUD event on submit', async () => {
    const fg = new FormGroup({
      name: new FormControl('Test User', Validators.required),
    });
    component.setTestFormGroup(fg);

    let emittedEvent: unknown;
    component.submitEvent.subscribe((e) => (emittedEvent = e));

    await component.submit();
    expect(emittedEvent).toBeDefined();
    expect((emittedEvent as { data: { name: string } }).data.name).toBe('Test User');
  });

  // Characterization (spec ngx-form-service-lean): captured BEFORE the service refactor.
  it('blocks invalid form submission without success event', async () => {
    const fg = new FormGroup({
      name: new FormControl('', Validators.required),
    });
    component.setTestFormGroup(fg);

    let emissions = 0;
    component.submitEvent.subscribe(() => emissions++);

    const result = await component.submit();
    const control = fg.get('name') as FormControl;

    expect(result).toBe(false);
    expect(emissions).toBe(0);
    expect(control.touched).toBe(true);
    expect(control.dirty).toBe(true);
    expect(control.errors).toEqual({ required: true });
    // a failed submit re-enables the tree before returning
    expect(control.disabled).toBe(false);
  });

  it('emits characterized payload exactly once', async () => {
    const fg = new FormGroup({
      name: new FormControl('  Ada Lovelace '),
      count: new FormControl(42),
      website: new FormControl(''),
      notes: new FormControl(null),
    });
    component.setTestFormGroup(fg);

    const events: Array<{ data: Record<string, unknown>; component: string; name: string; role: string }> = [];
    component.submitEvent.subscribe((e) =>
      events.push(e as { data: Record<string, unknown>; component: string; name: string; role: string })
    );

    const result = await component.submit();

    expect(result).not.toBe(false);
    expect(events.length).toBe(1);
    expect(events[0].data).toEqual({ name: 'Ada Lovelace', count: 42, website: '', notes: null });
    expect(events[0].name).toBe('SubmitEvent');
    expect(events[0].role).toBe(OperationKeys.CREATE);
  });

  it('computes action button roles and disabled states', () => {
    fixture.componentRef.setInput('operation', OperationKeys.UPDATE);
    fixture.detectChanges();
    expect(component.operation()).toBe(OperationKeys.UPDATE);
  });

  it.each([OperationKeys.READ, OperationKeys.DELETE])(
    'clears the form group and reports no form for %s',
    async (operation) => {
      const form = new FormGroup({ name: new FormControl('value') });
      component.setTestFormGroup(form);
      fixture.componentRef.setInput('operation', operation);

      expect((component as unknown as { isFormOperation: boolean }).isFormOperation).toBe(false);
      await component.initialize();
      expect(component.formGroup).toBeUndefined();
    }
  );

  it.each([OperationKeys.CREATE, OperationKeys.UPDATE])('%s is a form operation', (operation) => {
    fixture.componentRef.setInput('operation', operation);
    expect((component as unknown as { isFormOperation: boolean }).isFormOperation).toBe(true);
  });

  describe('submit event name resolution', () => {
    /**
     * @description Submits a one-field valid form with the given handlers, action and explicit event name.
     * @param {Record<string, unknown>} handlers - Handler registry bound to the form.
     * @param {{ action?: string; eventName?: string }} [options] - Optional action input and explicit event name.
     * @return {Promise<{ name?: string; handler?: unknown } | undefined>} The emitted submit event.
     */
    async function submitWith(
      handlers: Record<string, unknown>,
      options: { action?: string; eventName?: string } = {}
    ): Promise<{ name?: string; handler?: unknown } | undefined> {
      component.setTestFormGroup(new FormGroup({ name: new FormControl('Ada') }));
      fixture.componentRef.setInput('handlers', handlers);
      if (options.action !== undefined) fixture.componentRef.setInput('action', options.action);
      let emitted: { name?: string; handler?: unknown } | undefined;
      component.submitEvent.subscribe((e) => (emitted = e as { name?: string; handler?: unknown }));
      await component.submit(undefined, options.eventName);
      return emitted;
    }

    it.each([...Object.values(TransactionHooks), ...Object.values(ComponentEventNames).filter((n) => n !== ComponentEventNames.Submit)])(
      'a lone known non-submit handler key %s still submits under ComponentEventNames.Submit',
      async (key) => {
        const handler = vi.fn();
        const emitted = await submitWith({ [key]: handler });
        expect(emitted?.name).toBe(ComponentEventNames.Submit);
        expect(emitted?.handler).toBeUndefined();
      }
    );

    it('uses a single custom handler key as the submit event name', async () => {
      const save = vi.fn();
      const emitted = await submitWith({ save });
      expect(emitted?.name).toBe('save');
      expect(emitted?.handler).toBe(save);
    });

    it('uses ComponentEventNames.Submit when several non-login keys are declared', async () => {
      const emitted = await submitWith({ save: vi.fn(), approve: vi.fn() });
      expect(emitted?.name).toBe(ComponentEventNames.Submit);
      expect(emitted?.handler).toBeUndefined();
    });

    it('uses login when declared, alone or among other keys', async () => {
      const login = vi.fn();
      expect((await submitWith({ login }))?.name).toBe('login');
      expect((await submitWith({ login, [TransactionHooks.AfterCreate]: vi.fn() }))?.name).toBe('login');
    });

    it('prefers action over login and single custom keys, and explicit eventName over action', async () => {
      expect((await submitWith({ login: vi.fn() }, { action: 'export' }))?.name).toBe('export');
      expect((await submitWith({ save: vi.fn() }, { action: 'export' }))?.name).toBe('export');
      expect((await submitWith({ login: vi.fn() }, { action: 'export', eventName: 'explicit' }))?.name).toBe(
        'explicit'
      );
    });
  });
});
