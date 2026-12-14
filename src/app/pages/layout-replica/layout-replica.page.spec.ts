/**
 * @module app/pages/layout-replica/layout-replica.page.spec
 * @description Route and form proofs for the ProductLayout replica CRUD flow.
 */
import { TestBed } from '@angular/core/testing';
import { FormArray } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';
import { AIModel } from '../../models/alfred';
import { DcfCrudFormComponent } from '../../../lib/components/crud-form/crud-form.component';
import type { IDcfUiRouteConfig } from '../../../lib/engine/interfaces';
import { toAngularRoutes } from '../../../lib/engine/routes';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { LayoutReplicaPage } from './layout-replica.page';

describe('LayoutReplicaPage', () => {
  const routes: IDcfUiRouteConfig[] = [
    {
      path: 'Layouts',
      children: [
        {
          path: 'flex',
          model: AIModel,
          isCrud: true,
          loadComponent: () => import('./layout-replica.page').then((module) => module.LayoutReplicaPage),
        },
      ],
    },
  ];

  beforeEach(async () => {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true }), provideRouter(toAngularRoutes(routes, {}))],
    }).compileComponents();
  });

  // Five full route renders: CPU-bound, passes the 5 s default under the instrumented full `npm run coverage`
  // run (BUG-08-12-2026-06).
  it('C18 crud route renders list and layout per operation', { timeout: 15_000 }, async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/Layouts/flex', LayoutReplicaPage);
    expect(harness.routeNativeElement?.querySelector('[data-testid="layout-replica-list"]')).toBeTruthy();

    for (const operation of ['create', 'read', 'update', 'delete']) {
      const page = await harness.navigateByUrl(
        `/Layouts/flex/${operation}${operation === 'create' ? '' : '/model-id'}`,
        LayoutReplicaPage
      );
      await harness.fixture.whenStable();
      harness.detectChanges();
      expect(page.operation()).toBe(operation);
      expect(harness.routeNativeElement?.querySelector('[data-testid="layout-replica-form"]')).toBeTruthy();
      expect(harness.routeNativeElement?.querySelector('ngx-decaf-layout')).toBeTruthy();
      expect(harness.routeNativeElement?.querySelector('ngx-decaf-fieldset')).toBeTruthy();
    }
  });

  it('C19 invalid submit blocked with nested errors', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/Layouts/flex/create', LayoutReplicaPage);
    await harness.fixture.whenStable();
    harness.detectChanges();
    const routeDebugElement = harness.routeDebugElement;
    if (!routeDebugElement) throw new Error('Expected the CRUD page route to be active');
    const form = routeDebugElement.query(By.directive(DcfCrudFormComponent)).componentInstance as DcfCrudFormComponent;

    expect(form.resolvedFormGroup.valid).toBe(false);
    expect(await form.submit()).toBe(false);
    harness.detectChanges();

    expect(form.resolvedFormGroup.get('product.name')?.errors?.['required']).toBeTruthy();
    expect(form.resolvedFormGroup.get('product.contextWindow')?.errors?.['required']).toBeTruthy();
    expect(harness.routeNativeElement?.querySelectorAll('[aria-invalid="true"]').length).toBeGreaterThan(0);
    expect(harness.routeNativeElement?.querySelectorAll('[role="alert"]').length).toBeGreaterThan(0);
  });

  it('C20 valid submit emits layout-shaped payload', async () => {
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl('/Layouts/flex/create', LayoutReplicaPage);
    await harness.fixture.whenStable();
    harness.detectChanges();
    const routeDebugElement = harness.routeDebugElement;
    if (!routeDebugElement) throw new Error('Expected the CRUD page route to be active');
    const form = routeDebugElement.query(By.directive(DcfCrudFormComponent)).componentInstance as DcfCrudFormComponent;
    const group = form.resolvedFormGroup;
    group.get('product.id')?.setValue('model-1');
    group.get('product.active')?.setValue(true);
    group.get('product.createdAt')?.setValue(new Date('2026-01-01T00:00:00.000Z'));
    group.get('product.updatedAt')?.setValue(new Date('2026-01-01T00:00:00.000Z'));
    group.get('product.name')?.setValue('Model One');
    group.get('product.contextWindow')?.setValue(4096);
    group.get('product.focus')?.setValue('general');
    group.get('product.features')?.setValue(['text']);
    group.get('product.priceSubscription')?.setValue('10');
    group.get('product.pricePerTokenInput')?.setValue('1');
    group.get('product.pricePerTokenOutput')?.setValue('2');
    group.get('product.vendor')?.setValue('vendor-1');
    const strengths = group.get('additional.traits') as FormArray;
    strengths.at(0).get('name')?.setValue('Reasoning');
    strengths.at(0).get('level')?.setValue(75);
    strengths.at(0).get('description')?.setValue('Strong multi-step reasoning ability');
    const markets = group.get('additional.pricing') as FormArray;
    markets.at(0).get('tier')?.setValue('free');
    markets.at(0).get('currency')?.setValue('USD');
    markets.at(0).get('execution')?.setValue(0);
    harness.detectChanges();
    expect(group.valid, 'all rendered required values must validate before submit').toBe(true);
    const submitted: unknown[] = [];
    form.submitEvent.subscribe((event) => submitted.push(event.data));
    await form.submit();
    harness.detectChanges();

    expect(submitted).toHaveLength(1);
    expect(submitted[0]).toMatchObject({
      product: expect.objectContaining({ id: 'model-1', name: 'Model One', contextWindow: 4096 }),
      additional: expect.objectContaining({
        traits: [expect.objectContaining({ name: 'Reasoning', level: 75 })],
        pricing: [expect.objectContaining({ tier: 'free', currency: 'USD' })],
      }),
    });
    expect((submitted[0] as { product: unknown }).product).toBeTruthy();
  });
});
