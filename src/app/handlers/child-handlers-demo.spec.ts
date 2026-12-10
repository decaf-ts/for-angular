/**
 * @module app/handlers/child-handlers-demo.spec
 * @description Route-level proofs for child render-handler inheritance and replacement.
 */
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslateModule } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '../../assets/i18n/en.json';
import pt from '../../assets/i18n/pt.json';
import { DcfPageComponent } from '../../lib/components/page/page.component';
import { provideDecafRoutes } from '../../lib/shared/providers';
import { provideTestEngine, registerProductionRendererComponents, spyTestToast } from '../../tests/TestEngine';
import { AppRoutes } from '../AppRoutes';

describe('child handlers demo', () => {
  let harness: RouterTestingHarness;
  let toastCreate: ReturnType<typeof spyTestToast>['create'];

  beforeEach(async () => {
    vi.restoreAllMocks();
    registerProductionRendererComponents();
    toastCreate = spyTestToast().create;
    await TestBed.configureTestingModule({
      imports: [DcfPageComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true }), provideDecafRoutes(AppRoutes)],
    }).compileComponents();
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => vi.restoreAllMocks());

  it('renders the three children and the grandchild', async () => {
    const consoleError = vi.spyOn(console, 'error');
    const page = await navigate();

    expect(page.querySelector('ngx-decaf-crud-form')).toBeTruthy();
    expect(page.querySelectorAll('ngx-decaf-fieldset')).toHaveLength(4);
    expect(page.textContent).toContain('Inherited child text');
    expect(page.textContent).toContain('Declared child text');
    expect(page.textContent).toContain('Nested child text');
    expect(page.textContent).toContain('Grandchild text');
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('inherited child runs the linked model handler once', async () => {
    await navigate();

    expect(count('Child render [inherited]')).toBe(1);
  });

  it('declared handlers replace the linked model handlers', async () => {
    await navigate();

    expect(count('Child render [declared]')).toBe(1);
    expect(count('Child render [linked-overridden]')).toBe(0);
  });

  it('grandchild render hook fires once when parent fieldset activates', async () => {
    await navigate();

    expect(count('Child render [nested]')).toBe(1);
    expect(count('Child render [grandchild]')).toBe(1);
  });

  it('root has no hook and total is four render toasts', async () => {
    await navigate();

    expect(messages()).toHaveLength(4);
    expect(messages().sort()).toEqual(
      [
        'Child render [inherited]',
        'Child render [declared]',
        'Child render [grandchild]',
        'Child render [nested]',
      ].sort()
    );
  });

  it('menu label key is translated in en and pt', () => {
    expect(en.menu.handlers.children).toBe('Children (@uichild)');
    expect(pt.menu.handlers.children).toBe('Filhos (@uichild)');
  });

  /** @description Navigates to the actual application route and waits for nested fieldsets. */
  async function navigate(): Promise<HTMLElement> {
    await harness.navigateByUrl('/handlers/children', DcfPageComponent);
    const page = harness.routeNativeElement as HTMLElement;
    await vi.waitFor(() => {
      harness.fixture.detectChanges();
      expect(page.querySelector('ngx-decaf-crud-form')).toBeTruthy();
      expect(page.querySelectorAll('ngx-decaf-fieldset')).toHaveLength(4);
      expect(page.textContent).toContain('Grandchild text');
      expect(messages().length).toBeGreaterThanOrEqual(4);
    });
    await harness.fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));
    harness.fixture.detectChanges();
    return page;
  }

  /** @description Reads the toast messages emitted by render hooks. */
  function messages(): string[] {
    const calls = toastCreate.mock.calls as unknown as Array<[{ message: string }]>;
    return calls.map(([options]) => options.message);
  }

  /** @description Counts a message without depending on render-hook order. */
  function count(message: string): number {
    return messages().filter((entry) => entry === message).length;
  }
});
