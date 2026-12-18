import { Component, Injector, ViewChild, inject, ViewContainerRef } from '@angular/core';
import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OperationKeys, ValidationError } from '@decaf-ts/db-decorators';
import { ComponentEventNames, RenderingEngine } from '@decaf-ts/ui-decorators';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { uielement, uimodel } from '@decaf-ts/ui-decorators';
import { ModalTestProviders } from '../modal/testing/theme';
import { NgxFormService } from '../../services/NgxFormService/NgxFormService';
import { DcfCrudWizardComponent } from './crud-wizard.component';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { registerProductionRendererComponents } from '../../../tests/TestEngine';
import { crudWizardTheme } from './theme';
import { FORM_LAYOUT_GRID_GAPS, FormLayoutGaps } from '../../shared/constants';

const metadata = (page: number) => ({ tag: 'input', props: { name: `field${page}`, page } }) as never;

@Component({ standalone: true, imports: [DcfCrudWizardComponent], template: '<ngx-decaf-crud-wizard />' })
class WizardHost {}

@model()
@uimodel('ngx-decaf-crud-wizard', { pages: 2 })
class WizardSpecModel extends Model {
  @required()
  @uielement('ngx-decaf-crud-field', { page: 1 })
  first!: string;

  @uielement('ngx-decaf-crud-field', { page: 2 })
  second!: string;

  constructor() {
    super({});
  }
}

@Component({ standalone: true, template: '<ng-template #host></ng-template>' })
class WizardEngineHost {
  @ViewChild('host', { read: ViewContainerRef }) vcr!: ViewContainerRef;
  readonly injector = inject(Injector);
}

describe('DcfCrudWizardComponent', () => {
  let fixture: ComponentFixture<DcfCrudWizardComponent>;
  let component: DcfCrudWizardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfCrudWizardComponent, WizardEngineHost],
      providers: ModalTestProviders,
    }).compileComponents();
    fixture = TestBed.createComponent(DcfCrudWizardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('C1: renders active, passed and upcoming step tokens', () => {
    fixture.componentRef.setInput('pages', [
      { title: 'One', description: '' },
      { title: 'Two', description: '' },
      { title: 'Three', description: '' },
    ]);
    component['resolvedTitles'].set([
      { title: 'One', description: '' },
      { title: 'Two', description: '' },
      { title: 'Three', description: '' },
    ]);
    component['currentPage'].set(2);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.bg-primary-500')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.bg-primary-100')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.bg-gray-100')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[aria-current="step"]')?.textContent?.trim()).toBe('2');
  });

  it('C1b: translates step titles and descriptions in the step list and the current step heading (BUG-08-12-2026-02)', () => {
    const titles = [{ title: 'component.modal.test.title', description: 'component.modal.test.title' }];
    fixture.componentRef.setInput('pages', titles);
    component['resolvedTitles'].set(titles);
    component['currentPage'].set(1);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Translated Modal Title');
    expect(text).not.toContain('component.modal.test.title');
  });

  it('C1c: disables Previous on page 1 and enables it on page 2', () => {
    const titles = [
      { title: 'One', description: '' },
      { title: 'Two', description: '' },
    ];
    fixture.componentRef.setInput('pages', titles);
    component['resolvedTitles'].set(titles);
    const back = () => fixture.nativeElement.querySelector('.dcf-crud-wizard-back button') as HTMLButtonElement;
    component['currentPage'].set(1);
    fixture.detectChanges();
    expect(back().disabled).toBe(true);
    expect(back().classList.contains('cursor-not-allowed')).toBe(true);
    component['currentPage'].set(2);
    fixture.detectChanges();
    expect(back().disabled).toBe(false);
    expect(back().classList.contains('cursor-not-allowed')).toBe(false);
  });

  it('C2: advances only when the current group is valid', () => {
    const active = vi.spyOn(component, 'getActivePage');
    vi.spyOn(NgxFormService, 'validateFields').mockReturnValueOnce(false).mockReturnValueOnce(true);
    component['currentPage'].set(1);
    component.handleNext(false);
    expect(active).not.toHaveBeenCalled();
    component.handleNext(false);
    expect(active).toHaveBeenCalledWith(2);
  });

  it('C3: valid final page emits form data', () => {
    vi.spyOn(NgxFormService, 'validateFields').mockReturnValue(true);
    vi.spyOn(NgxFormService, 'getFormData').mockReturnValue({ value: 'ok' });
    const emit = vi.spyOn(component['submitEvent'], 'emit');
    component.handleNext(true);
    expect(emit).toHaveBeenCalledWith(
      expect.objectContaining({ data: { value: 'ok' }, name: ComponentEventNames.Submit })
    );
  });

  it('C4: invalid modal submit optionally emits ValidationError', () => {
    vi.spyOn(NgxFormService, 'validateFields').mockReturnValue(false);
    const emit = vi.spyOn(component['submitEvent'], 'emit');
    fixture.componentRef.setInput('isModalChild', true);
    fixture.componentRef.setInput('notifyOnInvalidSubmit', true);
    component.handleNext(true);
    expect(emit).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.any(ValidationError), name: ComponentEventNames.ValidationError })
    );
    emit.mockClear();
    fixture.componentRef.setInput('notifyOnInvalidSubmit', false);
    component.handleNext(true);
    expect(emit).not.toHaveBeenCalled();
  });

  // Characterization (spec ngx-form-service-lean): captured BEFORE the service refactor.
  // No mocks over NgxFormService: the real validateFields/getFormData run on a real FormArray.
  it('preserves wizard submission contract', async () => {
    // the C2-C4 tests above arm spies over NgxFormService without restoring them; this test
    // needs the REAL methods, so drop every mock before exercising the flow
    vi.restoreAllMocks();

    const root = new FormArray([
      new FormGroup({ a: new FormControl('', Validators.required) }),
      new FormGroup({ b: new FormControl('') }),
    ]);
    component.formGroup = root;
    fixture.componentRef.setInput('pages', [
      { title: 'One', description: '' },
      { title: 'Two', description: '' },
    ]);
    fixture.componentRef.setInput('children', [
      { tag: 'input', props: { name: 'a', page: 1 } },
      { tag: 'input', props: { name: 'b', page: 2 } },
    ] as never);
    await component.ngOnInit();
    fixture.detectChanges();

    const events: Array<Record<string, unknown>> = [];
    component.submitEvent.subscribe((e) => events.push(e as unknown as Record<string, unknown>));

    // getActivePage repoints formGroup at the current page's FormGroup; the empty required
    // control on page 1 blocks the advance
    component.handleNext(false);
    fixture.detectChanges();
    expect(component['currentPage']()).toBe(1);
    expect(root.at(0).disabled).toBe(false);

    (root.at(0) as FormGroup).get('a')?.setValue('ok');
    component.handleNext(false);
    fixture.detectChanges();
    expect(component['currentPage']()).toBe(2);

    (root.at(1) as FormGroup).get('b')?.setValue('done');
    component.handleNext(true);
    fixture.detectChanges();

    expect(events.length).toBe(1);
    expect(events[0]['data']).toEqual({ a: 'ok', b: 'done' });
  });

  it('engine-rendered wizard keeps page validation and payload', async () => {
    vi.restoreAllMocks();
    try {
      RenderingEngine.register(new NgxRenderingEngine());
    } catch {
      /* already registered */
    }
    registerProductionRendererComponents();
    const hostFixture = TestBed.createComponent(WizardEngineHost);
    hostFixture.detectChanges();
    const result = NgxRenderingEngine.instance().renderRequest({
      source: { kind: 'model', model: new WizardSpecModel() },
      operation: OperationKeys.CREATE,
      globals: { operation: OperationKeys.CREATE },
      injector: hostFixture.componentInstance.injector,
      vcr: hostFixture.componentInstance.vcr,
    });
    for (let i = 0; i < 6; i++) {
      hostFixture.detectChanges();
      await hostFixture.whenStable();
    }
    const wizard = result.instance as DcfCrudWizardComponent;
    const root = result.formGroup as FormArray;
    const events: Array<Record<string, unknown>> = [];
    wizard.submitEvent.subscribe((event) => events.push(event as unknown as Record<string, unknown>));
    wizard.handleNext(false);
    expect(wizard['currentPage']()).toBe(1);
    (root.at(0) as FormGroup).get('first')?.setValue('ready');
    wizard.handleNext(false);
    expect(wizard['currentPage']()).toBe(2);
    (root.at(1) as FormGroup).get('second')?.setValue('done');
    wizard.handleNext(true);
    expect(events[0]?.['data']).toEqual({ first: 'ready', second: 'done' });
  });

  it('merges non-paginated section groups into a flat submit payload (BUG-08-12-2026-01)', async () => {
    vi.restoreAllMocks();
    const root = new FormArray([
      new FormGroup({ first: new FormControl('alpha') }),
      new FormGroup({ second: new FormControl('beta') }),
    ]);
    component.formGroup = root;
    fixture.componentRef.setInput('paginated', false);
    fixture.componentRef.setInput('pages', [
      { title: 'One', description: '' },
      { title: 'Two', description: '' },
    ]);
    fixture.componentRef.setInput('children', [
      { tag: 'input', props: { name: 'first', page: 1 } },
      { tag: 'input', props: { name: 'second', page: 2 } },
    ] as never);
    await component.ngOnInit();
    fixture.detectChanges();

    const events: Array<Record<string, unknown>> = [];
    component.submitEvent.subscribe((event) => events.push(event as unknown as Record<string, unknown>));
    component.handleNext(true);
    expect(events).toHaveLength(1);
    expect(events[0]['data']).toEqual({ first: 'alpha', second: 'beta' });
  });

  it('nested wizard resolves its own FormArray instead of the root group', async () => {
    const strength = new FormArray([new FormGroup({ amount: new FormControl('ready') })]);
    const product = new FormGroup({ code: new FormControl('enabled') });
    const root = new FormGroup({ product, epi: new FormGroup({ strengths: strength }) });
    fixture.componentRef.setInput('parentForm', root);
    fixture.componentRef.setInput('childOf', 'epi.strengths');
    fixture.componentRef.setInput('children', [metadata(1)]);
    fixture.componentRef.setInput('pages', [{ title: 'Strengths', description: '' }]);

    await component.ngOnInit();

    expect(component.formGroup).toBe(strength.at(0));
    expect(product.enabled).toBe(true);
    expect(product.get('code')?.enabled).toBe(true);
  });

  it('C5: non-paginated mode renders sections and back delegates reset', async () => {
    fixture.componentRef.setInput('paginated', false);
    fixture.componentRef.setInput('children', [metadata(1), metadata(2)]);
    fixture.componentRef.setInput('pages', [
      { title: 'A', description: 'a' },
      { title: 'B', description: 'b' },
    ]);
    await component.ngOnInit();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('form > section')).toHaveLength(2);
    const reset = vi.spyOn(component, 'handleReset');
    component.handleBack();
    expect(reset).toHaveBeenCalled();
  });

  it('C6: resolves page arrays, synthesizes numeric pages, and clamps metadata', async () => {
    fixture.componentRef.setInput('children', [metadata(9)]);
    fixture.componentRef.setInput('pages', 2);
    await component.ngOnInit();
    expect(((component.children() ?? [])[0] as never as { props: { page: number } }).props.page).toBe(2);
    fixture.componentRef.setInput('pages', [{ title: 'A', description: '' }]);
    await component.ngOnInit();
    expect(component['resolvedTitles']()).toHaveLength(1);
  });

  it('C7: startPage selects the initial page', async () => {
    fixture.componentRef.setInput('pages', 3);
    fixture.componentRef.setInput('startPage', 2);
    const active = vi.spyOn(component, 'getActivePage');
    await component.ngOnInit();
    expect(component['currentPage']()).toBe(2);
    expect(active).toHaveBeenCalledWith(2);
  });

  describe('C8: theme contract', () => {
    it('renders every slot token across the loading, paginated and sectioned states', async () => {
      const states: HTMLElement[][] = [];

      // state 1: uninitialized renders the loading container
      component.initialized.set(false);
      fixture.detectChanges();
      states.push([...fixture.nativeElement.querySelectorAll('*')]);

      // state 2: initialized paginated renders steps, current step, fields and buttons
      fixture.componentRef.setInput('pages', [
        { title: 'A', description: 'B' },
        { title: 'C', description: 'D' },
        { title: 'E', description: 'F' },
      ]);
      await component.ngOnInit();
      component.initialized.set(true);
      component['currentPage'].set(2);
      fixture.detectChanges();
      states.push([...fixture.nativeElement.querySelectorAll('*')]);

      // state 3: non-paginated renders sectioned cards with cancel/submit; one field per section
      // so the layout grid (layoutGrid slot) renders
      fixture.componentRef.setInput('paginated', false);
      fixture.componentRef.setInput('children', [{ tag: 'input', props: { name: 'field', page: 1 } }] as never);
      await component.ngOnInit();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('ngx-decaf-grid')).toBeTruthy();
      });
      states.push([...fixture.nativeElement.querySelectorAll('*')]);

      const elements = states.flat();
      for (const [slot, value] of Object.entries(crudWizardTheme)) {
        // keyed slots (layoutRowGap) render the entry of the default gap
        const classes = typeof value === 'string' ? value : value[FormLayoutGaps.medium];
        const tokens = classes.split(/\s+/).filter(Boolean);
        expect(
          elements.some((element) => tokens.every((token) => element.classList.contains(token))),
          slot
        ).toBe(true);
      }
    });
  });

  it('omits hidden: true and renderSatisfied: false children in layouts unless includeHidden is set', async () => {
    fixture.componentRef.setInput('paginated', false);
    fixture.componentRef.setInput('pages', [{ title: 'Step', description: '' }]);
    fixture.componentRef.setInput('children', [
      { tag: 'input', props: { name: 'hiddenField', page: 1, visibility: { hidden: true } } },
      { tag: 'input', renderSatisfied: false, props: { name: 'deniedField', page: 1 } },
      { tag: 'input', props: { name: 'visibleField', page: 1 } },
    ] as never);
    await component.ngOnInit();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-col')).toHaveLength(1);
    });

    fixture.componentRef.setInput('includeHidden', true);
    await component.ngOnInit();
    await vi.waitFor(() => {
      fixture.detectChanges();
      const cols = fixture.nativeElement.querySelectorAll('ngx-decaf-col');
      expect(cols).toHaveLength(2);
      expect(cols[0].classList.contains('dcf-hidden')).toBe(true);
      expect(cols[1].classList.contains('dcf-hidden')).toBe(false);
    });
  });

  it.each(
    [true, false].flatMap((paginated) =>
      [undefined, ...Object.values(FormLayoutGaps)].map((gap) => [paginated, gap] as const)
    )
  )('renders the gap preset and row gap on its own grids (paginated: %s, gap: %s)', async (paginated, gap) => {
    fixture.componentRef.setInput('paginated', paginated);
    fixture.componentRef.setInput('pages', [{ title: 'Step', description: '' }]);
    if (gap) fixture.componentRef.setInput('gap', gap);
    fixture.componentRef.setInput('children', [
      { tag: 'input', props: { name: 'first', page: 1 } },
      { tag: 'input', props: { name: 'second', page: 1 } },
    ] as never);
    await component.ngOnInit();
    component.initialized.set(true);
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('ngx-decaf-grid').length).toBeGreaterThan(0);
    });
    const resolved = gap ?? FormLayoutGaps.medium;
    const preset = FORM_LAYOUT_GRID_GAPS[resolved];
    const rowGap = crudWizardTheme.layoutRowGap[resolved].split(' ').filter(Boolean);
    for (const grid of Array.from(fixture.nativeElement.querySelectorAll('ngx-decaf-grid')) as HTMLElement[]) {
      const presets = Array.from(grid.classList).filter((c) => /^dcf-grid-(small|medium|large|collapse)$/.test(c));
      expect(presets).toEqual(preset ? [`dcf-grid-${preset}`] : []);
      for (const token of rowGap) expect(grid.classList.contains(token), token).toBe(true);
      if (!rowGap.length) expect(Array.from(grid.classList).some((c) => c.includes('gap-y-'))).toBe(false);
    }
  });

  it('DcfCrudWizardComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
    const leaves: string[][] = [];
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        leaves.push(path);
        return;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
      }
    };
    walk(defaults, []);
    expect(leaves.length).toBeGreaterThan(0);
    const valueAt = (source: unknown, path: string[]): unknown =>
      path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
