/**
 * @module app/pages/steps-form/steps-form.page.spec
 * @description Stepped form demo page contract.
 * @summary Proves the page renders `SteppedForm` through `ngx-decaf-renderer` into
 * `ngx-decaf-crud-wizard` (all 3 steps), and displays submitted data when `listenEvent` fires.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { ComponentEventNames, RenderingEngine } from '@decaf-ts/ui-decorators';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { DcfRendererComponent } from '../../../lib/components/renderer/renderer.component';
import { NgxRenderingEngine } from '../../../lib/engine/NgxRenderingEngine';
import { I18nFakeLoader } from '../../../lib/i18n';
import { STEPPED_FORM_SUBMITTED_EVENT, StepsFormHandler } from '../../handlers/StepsFormHandler';
import { StepsFormPage } from './steps-form.page';

describe('StepsFormPage', () => {
  let fixture: ComponentFixture<StepsFormPage>;
  let host: HTMLElement;

  beforeEach(async () => {
    StepsFormHandler.lastSubmitted = undefined;
    try {
      RenderingEngine.register(new NgxRenderingEngine());
    } catch {
      /* already registered */
    }

    await TestBed.configureTestingModule({
      imports: [
        StepsFormPage,
        TranslateModule.forRoot({ loader: { provide: TranslateLoader, useClass: I18nFakeLoader } }),
      ],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(StepsFormPage);
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture?.destroy();
  });

  it('creates and materializes SteppedForm through ngx-decaf-crud-wizard with 3 steps', async () => {
    expect(fixture.componentInstance).toBeTruthy();
    expect(host.querySelector('[data-testid="steps-form-page"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="steps-form-title"]')).not.toBeNull();

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(host.querySelector('ngx-decaf-crud-wizard')).not.toBeNull();
      expect(host.querySelectorAll('.dcf-crud-wizard-step')).toHaveLength(3);
    });
  });

  it('renders submitted data when the renderer emits a completion event', () => {
    expect(host.querySelector('[data-testid="steps-form-result"]')).toBeNull();

    const renderer = fixture.debugElement.query(By.css('ngx-decaf-renderer'))
      ?.componentInstance as DcfRendererComponent;
    expect(renderer).toBeTruthy();

    renderer.listenEvent.emit({
      name: STEPPED_FORM_SUBMITTED_EVENT,
      component: 'CrudWizardComponent',
      role: OperationKeys.CREATE,
      data: { name: 'Ada', email: 'ada@example.com' },
    } as never);
    fixture.detectChanges();

    const result = host.querySelector('[data-testid="steps-form-result"]');
    expect(result).not.toBeNull();
    expect(result?.textContent).toContain('Ada');
    expect(result?.textContent).toContain('ada@example.com');
  });

  it('wires SteppedForm metadata to ngx-decaf-crud-wizard and StepsFormHandler', () => {
    const def = NgxRenderingEngine.instance().getDecorators(fixture.componentInstance['model'], {
      operation: OperationKeys.CREATE,
    });
    expect(def.tag).toBe('ngx-decaf-crud-wizard');
    const handlers = def.props?.['handlers'] as Record<string, unknown> | undefined;
    expect(handlers?.[ComponentEventNames.Submit]).toBe(StepsFormHandler);
    expect(def.children?.length).toBeGreaterThanOrEqual(8);
  });
});
