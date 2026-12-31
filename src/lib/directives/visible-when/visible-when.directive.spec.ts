/**
 * @module lib/directives/visible-when.directive.spec
 * @description Unit specs for `*visibleWhen`, `ACCESS_RULES` and `provideDecafAccessRules`.
 * @summary Proves the rendered DOM for each rule outcome (sync, Promise, Observable), the else
 * template, Observable toggling without recreation, rule resolution (default, unknown, no
 * provider), the rule context built from inputs and from the real route, the hierarchical merge
 * by name across app / route / component levels, and unsubscription on destroy.
 */
import { Component, signal, type Type } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { getLogger } from '../../shared/helpers';
import {
  DcfVisibleWhenDirective,
  ACCESS_RULES,
  provideDecafAccessRules,
  type AccessRules,
  type IAccessContext,
} from './visible-when.directive';

@Component({
  selector: 'ngx-decaf-visible-when-default-host',
  standalone: true,
  imports: [DcfVisibleWhenDirective],
  template: `
    <section *visibleWhen="requires(); else denied">
      <span data-testid="allowed">{{ label() }}</span>
    </section>
    <ng-template #denied
      ><span data-testid="denied">{{ deniedLabel() }}</span></ng-template
    >
  `,
})
class DefaultHostComponent {
  readonly requires = signal<unknown>('items.read');
  readonly label = signal('Allowed content');
  readonly deniedLabel = signal('Access denied');
}

@Component({
  selector: 'ngx-decaf-visible-when-named-host',
  standalone: true,
  imports: [DcfVisibleWhenDirective],
  template: `<p *visibleWhen="'x'; rule: ruleName()">
    <span data-testid="allowed">{{ label() }}</span>
  </p>`,
})
class NamedRuleHostComponent {
  readonly ruleName = signal<string | undefined>(undefined);
  readonly label = signal('Named rule content');
}

@Component({
  selector: 'ngx-decaf-visible-when-context-host',
  standalone: true,
  imports: [DcfVisibleWhenDirective],
  template: `
    <p *visibleWhen="'explicit.req'; operation: 'delete'; data: extra">
      <span data-testid="explicit">{{ label }}</span>
    </p>
    <p *visibleWhen>
      <span data-testid="from-route">{{ label }}</span>
    </p>
  `,
})
class ContextHostComponent {
  readonly extra = { scope: 'row' };
  readonly label = 'Context content';
}

@Component({
  selector: 'ngx-decaf-visible-when-levels-host',
  standalone: true,
  imports: [DcfVisibleWhenDirective],
  providers: [provideDecafAccessRules({ component: () => true, shared: () => true })],
  template: `
    @for (name of names; track name) {
      <i *visibleWhen="name; rule: name" [attr.data-testid]="'rule-' + name">{{ name }} visible</i>
    }
  `,
})
class LevelsHostComponent {
  readonly names = ['app', 'route', 'component', 'shared', 'routeOverride'];
}

@Component({
  selector: 'ngx-decaf-visible-when-operation-host',
  standalone: true,
  imports: [DcfVisibleWhenDirective],
  template: `<p *visibleWhen="'items.manage'">
    <span data-testid="op-allowed">{{ label }}</span>
  </p>`,
})
class OperationHostComponent {
  readonly label = 'Update allowed';
}

const text = (root: HTMLElement, testId: string): string | null =>
  root.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ?? null;

async function render<T>(component: Type<T>, rules?: AccessRules): Promise<ComponentFixture<T>> {
  TestBed.configureTestingModule({
    imports: [component],
    providers: rules ? [provideDecafAccessRules(rules)] : [],
  });
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}

describe('DcfVisibleWhenDirective', () => {
  it.each([
    ['sync', (): boolean => true],
    ['Promise', (): Promise<boolean> => Promise.resolve(true)],
    ['Observable', (): Observable<boolean> => of(true)],
  ])('renders when rule allows (%s)', async (_kind, rule) => {
    const fixture = await render(DefaultHostComponent, { default: rule });
    const root = fixture.nativeElement as HTMLElement;
    expect(text(root, 'allowed')).toBe('Allowed content');
    expect(text(root, 'denied')).toBeNull();
  });

  it.each([
    ['sync', (): boolean => false],
    ['Promise', (): Promise<boolean> => Promise.resolve(false)],
    ['Observable', (): Observable<boolean> => of(false)],
  ])('hides and renders else when rule denies (%s)', async (_kind, rule) => {
    const fixture = await render(DefaultHostComponent, { default: rule });
    const root = fixture.nativeElement as HTMLElement;
    expect(text(root, 'allowed')).toBeNull();
    expect(root.querySelector('section')).toBeNull();
    expect(text(root, 'denied')).toBe('Access denied');
  });

  it('hides and renders else when rule denies (no else template renders nothing)', async () => {
    const fixture = await render(NamedRuleHostComponent, { default: () => false });
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('p')).toBeNull();
    expect(root.textContent?.trim()).toBe('');
  });

  it('reacts to observable rule: toggles per value and never recreates the view on equal values', async () => {
    const access$ = new BehaviorSubject<boolean>(false);
    const fixture = await render(DefaultHostComponent, { default: () => access$ });
    const root = fixture.nativeElement as HTMLElement;
    expect(text(root, 'allowed')).toBeNull();
    expect(text(root, 'denied')).toBe('Access denied');

    access$.next(true);
    fixture.detectChanges();
    expect(text(root, 'allowed')).toBe('Allowed content');
    expect(text(root, 'denied')).toBeNull();
    const firstView = root.querySelector('section');

    access$.next(true);
    fixture.detectChanges();
    expect(root.querySelector('section')).toBe(firstView);
    fixture.componentInstance.label.set('Still the same view');
    fixture.detectChanges();
    expect(text(root, 'allowed')).toBe('Still the same view');

    access$.next(false);
    fixture.detectChanges();
    expect(text(root, 'allowed')).toBeNull();
    expect(text(root, 'denied')).toBe('Access denied');
  });

  it('default and unknown rule: omitted rule uses default; unknown name hides and warns', async () => {
    const warn = vi
      .spyOn(Object.getPrototypeOf(getLogger(DcfVisibleWhenDirective)), 'warn')
      .mockImplementation(() => undefined);
    const other = vi.fn(() => false);
    const fixture = await render(NamedRuleHostComponent, { default: () => true, other });
    const root = fixture.nativeElement as HTMLElement;
    expect(text(root, 'allowed')).toBe('Named rule content');
    expect(other).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();

    fixture.componentInstance.ruleName.set('missing');
    fixture.detectChanges();
    expect(text(root, 'allowed')).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("'missing'"));

    fixture.componentInstance.ruleName.set('other');
    fixture.detectChanges();
    expect(other).toHaveBeenCalledTimes(1);
    expect(text(root, 'allowed')).toBeNull();
    warn.mockRestore();
  });

  it('renders without rules provider (open by default)', async () => {
    const fixture = await render(DefaultHostComponent);
    const root = fixture.nativeElement as HTMLElement;
    expect(TestBed.inject(ACCESS_RULES, null)).toBeNull();
    expect(text(root, 'allowed')).toBe('Allowed content');
    expect(text(root, 'denied')).toBeNull();
  });

  it('rule context from inputs and route: explicit inputs win; omitted ones come from the route', async () => {
    const seen: IAccessContext[] = [];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'items/:operation', component: ContextHostComponent, requires: 'items.manage' } as never,
        ]),
        provideDecafAccessRules({ default: (ctx) => (seen.push(ctx), true) }),
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/items/update');
    harness.detectChanges();
    const root = harness.routeNativeElement as HTMLElement;

    expect(text(root, 'explicit')).toBe('Context content');
    expect(text(root, 'from-route')).toBe('Context content');
    const [explicit, fromRoute] = seen;
    expect(explicit.requires).toBe('explicit.req');
    expect(explicit.operation).toBe('delete');
    expect(explicit.data).toEqual({ scope: 'row' });
    expect(explicit.route.paramMap.get('operation')).toBe('update');
    expect(fromRoute.requires).toBe('items.manage');
    expect(fromRoute.operation).toBe('update');
    expect(fromRoute.data).toBeUndefined();
    expect(fromRoute.route.routeConfig?.path).toBe('items/:operation');
  });

  it('reevaluates when route params change on a reused component, without input changes', async () => {
    const operations: (string | undefined)[] = [];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'items/:operation', component: OperationHostComponent }]),
        provideDecafAccessRules({ default: ({ operation }) => (operations.push(operation), operation === 'update') }),
      ],
    });
    const harness = await RouterTestingHarness.create();
    const first = await harness.navigateByUrl('/items/create', OperationHostComponent);
    harness.detectChanges();
    const root = (): HTMLElement => harness.routeNativeElement as HTMLElement;
    expect(text(root(), 'op-allowed')).toBeNull();

    const second = await harness.navigateByUrl('/items/update', OperationHostComponent);
    harness.detectChanges();
    expect(second).toBe(first);
    expect(text(root(), 'op-allowed')).toBe('Update allowed');
    const view = root().querySelector('[data-testid="op-allowed"]');

    await harness.navigateByUrl('/items/update?x=1', OperationHostComponent);
    harness.detectChanges();
    expect(root().querySelector('[data-testid="op-allowed"]')).toBe(view);

    await harness.navigateByUrl('/items/read', OperationHostComponent);
    harness.detectChanges();
    expect(text(root(), 'op-allowed')).toBeNull();
    expect(operations).toEqual(['create', 'update', 'read']);
  });

  it('hierarchical rules merge by name: app, route and component levels, nearest wins per key', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideDecafAccessRules({ app: () => true, shared: () => false, routeOverride: () => false }),
        provideRouter([
          {
            path: 'levels',
            component: LevelsHostComponent,
            providers: [provideDecafAccessRules({ route: () => true, routeOverride: () => true, shared: () => false })],
          },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/levels');
    harness.detectChanges();
    const root = harness.routeNativeElement as HTMLElement;

    expect(text(root, 'rule-app')).toBe('app visible');
    expect(text(root, 'rule-route')).toBe('route visible');
    expect(text(root, 'rule-component')).toBe('component visible');
    expect(text(root, 'rule-shared')).toBe('shared visible');
    expect(text(root, 'rule-routeOverride')).toBe('routeOverride visible');
    expect(Object.keys(TestBed.inject(ACCESS_RULES)).sort()).toEqual(['app', 'routeOverride', 'shared']);
  });

  it('unsubscribes on destroy from a pending Observable rule', async () => {
    let subscribers = 0;
    let unsubscribed = 0;
    const pending = new Observable<boolean>(() => {
      subscribers++;
      return () => unsubscribed++;
    });
    const fixture = await render(DefaultHostComponent, { default: () => pending });
    const root = fixture.nativeElement as HTMLElement;
    expect(subscribers).toBe(1);
    expect(text(root, 'allowed')).toBeNull();
    expect(unsubscribed).toBe(0);

    fixture.destroy();
    expect(unsubscribed).toBe(1);
  });
});
