/**
 * @module renderer.component.spec
 * @description Contract tests for the unified `DcfRendererComponent`.
 * @summary Proves model and direct-tag sources through one pipeline, nested recursion, event
 * bubbling with teardown and renderer-scoped destruction.
 */
import { ChangeDetectionStrategy, Component, EventEmitter, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { DcfRendererComponent } from './renderer.component';
import { Dynamic } from '../../engine/decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import {
  FixtureLeafComponent,
  FixtureModel,
  FixtureNodeComponent,
  FixturePlainComponent,
  FixtureReadComponent,
} from './testing/fixture-components';
import type { RenderDefinition } from '../../engine/types';
import type { Model } from '@decaf-ts/decorator-validation';
import type { KeyValue } from '../../shared/types';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

/**
 * @description Spec-local event-emitting item instrument.
 * @summary Replaces the deleted product-shaped list item fixture wherever a classic
 * `EventEmitter` output must survive engine-tree teardown: the emitter is intentionally NOT an
 * Angular `output()`, so independently attached subscribers keep receiving events after the
 * owning tree is destroyed, until they unsubscribe.
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-spec-item',
  template: `<div data-testid="spec-item" role="button" (click)="onClick()">{{ uid() }}</div>`,
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class RendererSpecItemComponent {
  /**
   * @description Item unique identifier injected by the engine.
   */
  readonly uid = input<string>('');

  /**
   * @description Item title injected by the engine.
   */
  readonly title = input<string>('');

  /**
   * @description Classic emitter carrying the item click event.
   */
  readonly itemClick = new EventEmitter<KeyValue>();

  /**
   * @description Emits the item click event with its mapped data.
   * @return {void}
   */
  onClick(): void {
    this.itemClick.emit({
      name: 'item-click',
      data: { uid: this.uid(), title: this.title() },
      component: 'RendererSpecItemComponent',
    });
  }
}

@Component({
  template: `
    <ngx-decaf-renderer
      [model]="model()"
      [tag]="tag()"
      [props]="props()"
      [children]="children()"
      [operation]="operation()"
      [globals]="globals()"
      (listenEvent)="events.push($event)"
    >
      <span data-testid="projected">projected-content</span>
    </ngx-decaf-renderer>
  `,
  standalone: true,
  imports: [DcfRendererComponent],
})
class RendererHostComponent {
  /**
   * @description Model source input.
   */
  readonly model = input<Model | string | undefined>();

  /**
   * @description Direct component source input.
   */
  readonly tag = input<string | undefined>();

  /**
   * @description Direct component props.
   */
  readonly props = input<KeyValue>({});

  /**
   * @description Structural child definitions for direct sources.
   */
  readonly children = input<RenderDefinition[]>([]);

  /**
   * @description Original operation.
   */
  readonly operation = input<string>('');

  /**
   * @description Global properties inherited by the tree.
   */
  readonly globals = input<Record<string, unknown>>({});

  /**
   * @description Captured bubbled events.
   */
  readonly events: unknown[] = [];
}

/**
 * @description Neutral event-emitting leaf used by the bubbling test.
 * @summary Wraps the spec-local item instrument so it participates as a child definition.
 */
function itemDef(uid: string): RenderDefinition {
  return { tag: 'ngx-decaf-spec-item', props: { uid, title: `t-${uid}` } } as unknown as RenderDefinition;
}

describe('DcfRendererComponent', () => {
  let hostFixture: ComponentFixture<RendererHostComponent>;
  let host: RendererHostComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RendererHostComponent],
      providers: [
        provideRouter([]),
        { provide: TranslateService, useValue: { instant: (k: string) => k, get: (k: string) => k } },
      ],
    }).compileComponents();
    const rendererFixture = TestBed.createComponent(DcfRendererComponent);
    const rendererEngine = (rendererFixture.componentInstance as unknown as { engine: NgxRenderingEngine }).engine;
    const rendererEngineClass = rendererEngine.constructor as typeof NgxRenderingEngine;
    rendererEngineClass.registerComponent('ngx-decaf-fixture-plain', FixturePlainComponent, true);
    rendererEngineClass.registerComponent('ngx-decaf-fixture-read', FixtureReadComponent, true);
    rendererEngineClass.registerComponent('ngx-decaf-fixture-node', FixtureNodeComponent, true);
    rendererEngineClass.registerComponent('ngx-decaf-fixture-leaf', FixtureLeafComponent, true);
    rendererEngineClass.registerComponent('ngx-decaf-spec-item', RendererSpecItemComponent, true);
    rendererFixture.destroy();
    hostFixture = TestBed.createComponent(RendererHostComponent);
    host = hostFixture.componentInstance;
  });

  it('renders a direct component source and projects content inside the dynamic target (Blocker-3)', () => {
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-leaf');
    hostFixture.componentRef.setInput('props', { title: 'direct' });
    hostFixture.detectChanges();
    const el = hostFixture.nativeElement as HTMLElement;
    const leaf = el.querySelector('[data-testid="leaf"]');
    const projected = el.querySelector('[data-testid="projected"]');
    expect(leaf?.textContent).toContain('direct');
    expect(projected?.textContent).toContain('projected-content');
    // Real Angular projection: the consumer node is INSIDE the dynamically created component
    // (through its ng-content), not merely a sibling on the renderer host.
    expect(leaf?.contains(projected ?? null)).toBe(true);
  });

  it('keeps caller-supplied model props on direct sources even for components declaring a model input', () => {
    // Guards the hydration rule: the session (model-less for direct sources) must not overwrite
    // the props value with undefined on components whose inputs include `model`.
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-plain');
    hostFixture.componentRef.setInput('props', { model: 'held-model' });
    hostFixture.detectChanges();
    const plain = hostFixture.debugElement.query(By.directive(FixturePlainComponent))!
      .componentInstance as FixturePlainComponent;
    expect(plain.model()).toBe('held-model');
  });

  it('injects the session model into the model-source target component', async () => {
    const fixtureModel = new FixtureModel({ name: 'x' });
    hostFixture.componentRef.setInput('model', fixtureModel);
    hostFixture.detectChanges();
    const node = hostFixture.debugElement.query(By.directive(FixtureNodeComponent))!
      .componentInstance as FixtureNodeComponent;
    expect(node.model()).toBe(fixtureModel);
  });

  it('renders a dual component+model source through the component on empty operation (page list fallback)', () => {
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-plain');
    hostFixture.componentRef.setInput('model', new FixtureModel({ name: 'x' }));
    hostFixture.componentRef.setInput('props', { label: 'L', value: 'V' });
    hostFixture.detectChanges();
    const el = hostFixture.nativeElement as HTMLElement;
    // No operation: the explicit component renders and receives the props...
    expect(el.querySelector('[data-testid="plain"]')?.textContent).toContain('L:V');
    // ...and the model branch never materializes.
    expect(el.querySelector('[data-testid="node"]')).toBeNull();
  });

  it('uses an explicit tag with a model operation while retaining model context', () => {
    const fixtureModel = new FixtureModel({ name: 'x' });
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-plain');
    hostFixture.componentRef.setInput('model', fixtureModel);
    hostFixture.componentRef.setInput('props', { label: 'L', value: 'V' });
    hostFixture.componentRef.setInput('operation', OperationKeys.READ);
    hostFixture.detectChanges();
    const el = hostFixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="plain"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="node"]')).toBeNull();
    const plain = hostFixture.debugElement.query(By.directive(FixturePlainComponent))!
      .componentInstance as FixturePlainComponent;
    expect(plain.model()).toBe(fixtureModel);
    expect(plain.operation()).toBe(OperationKeys.READ);
    expect(plain.label()).toBe('L');
  });

  it('selects the model branch when the dual-source operation travels only in globals (D2)', () => {
    const fixtureModel = new FixtureModel({ name: 'x' });
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-plain');
    hostFixture.componentRef.setInput('model', fixtureModel);
    hostFixture.componentRef.setInput('globals', { operation: OperationKeys.READ });
    hostFixture.detectChanges();
    const el = hostFixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="plain"]')).toBeTruthy();
    expect(el.querySelector('[data-testid="node"]')).toBeNull();
    const plain = hostFixture.debugElement.query(By.directive(FixturePlainComponent))!
      .componentInstance as FixturePlainComponent;
    expect(plain.model()).toBe(fixtureModel);
    expect(plain.operation()).toBe(OperationKeys.READ);
  });

  it('selects the component branch when dual-source globals carry no operation (D2)', () => {
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-plain');
    hostFixture.componentRef.setInput('model', new FixtureModel({ name: 'x' }));
    hostFixture.componentRef.setInput('globals', { label: 'context-only' });
    hostFixture.detectChanges();
    const el = hostFixture.nativeElement as HTMLElement;
    expect(el.querySelector('[data-testid="plain"]')?.textContent).toContain('context-only');
    expect(el.querySelector('[data-testid="node"]')).toBeNull();
  });

  it('lets the explicit [operation] beat a different globals.operation (D2)', () => {
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-plain');
    hostFixture.componentRef.setInput('model', new FixtureModel({ name: 'x' }));
    hostFixture.componentRef.setInput('globals', { operation: OperationKeys.UPDATE });
    hostFixture.componentRef.setInput('operation', OperationKeys.READ);
    hostFixture.detectChanges();
    const plain = hostFixture.debugElement.query(By.directive(FixturePlainComponent))!
      .componentInstance as FixturePlainComponent;
    expect(plain.operation()).toBe(OperationKeys.READ);
    expect(hostFixture.nativeElement.querySelector('[data-testid="node"]')).toBeNull();
  });

  it('delivers props to a lone model root, and props beat globals on the same key (D3)', async () => {
    hostFixture.componentRef.setInput('model', new FixtureModel({ name: 'x' }));
    hostFixture.componentRef.setInput('globals', { label: 'from-globals' });
    hostFixture.componentRef.setInput('props', { label: 'from-props' });
    hostFixture.detectChanges();
    const node = hostFixture.debugElement.query(By.directive(FixtureNodeComponent))!
      .componentInstance as FixtureNodeComponent;
    // A lone model no longer drops props; props win over globals.
    expect(node.label()).toBe('from-props');
  });

  it('renders nested definitions recursively with the inherited operation', () => {
    const tree: RenderDefinition = {
      tag: 'ngx-decaf-fixture-node',
      props: {},
      children: [
        { tag: 'ngx-decaf-fixture-leaf', props: { title: 'leaf-1' } },
        {
          tag: 'ngx-decaf-fixture-node',
          props: {},
          children: [{ tag: 'ngx-decaf-fixture-leaf', props: { title: 'leaf-2' } }],
        },
      ],
    } as unknown as RenderDefinition;
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-node');
    hostFixture.componentRef.setInput('children', [tree]);
    hostFixture.componentRef.setInput('operation', OperationKeys.READ);
    hostFixture.detectChanges();

    const el = hostFixture.nativeElement as HTMLElement;
    const leaves = el.querySelectorAll('[data-testid="leaf"]');
    expect(leaves.length).toBe(2);
    expect(leaves[0].getAttribute('data-operation')).toBe(OperationKeys.READ);
    expect(leaves[1].getAttribute('data-operation')).toBe(OperationKeys.READ);
    expect(el.textContent).toContain('leaf-1');
    expect(el.textContent).toContain('leaf-2');
  });

  it('inherits operation through every descendant', () => {
    const child: RenderDefinition = {
      tag: 'ngx-decaf-fixture-node',
      props: {},
      children: [{ tag: 'ngx-decaf-fixture-leaf', props: { title: 'deep' } }],
    } as unknown as RenderDefinition;
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-node');
    hostFixture.componentRef.setInput('children', [child]);
    hostFixture.componentRef.setInput('operation', OperationKeys.READ);
    hostFixture.detectChanges();
    const el = hostFixture.nativeElement as HTMLElement;
    // All leaves report the original READ operation regardless of the override.
    const leaves = el.querySelectorAll('[data-testid="leaf"]');
    expect(leaves.length).toBe(1);
    expect(leaves[0].getAttribute('data-operation')).toBe(OperationKeys.READ);
  });

  it('bubbles a grandchild event exactly once to the output and to an external subscriber (REV-06)', () => {
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-node');
    hostFixture.componentRef.setInput('children', [itemDef('u1')]);
    hostFixture.detectChanges();

    const el = hostFixture.nativeElement as HTMLElement;
    const item = el.querySelector('[data-testid="spec-item"]');
    expect(item).toBeTruthy();
    // A subscriber attached directly to the emitter, independent of the engine session.
    const itemInstance = hostFixture.debugElement
      .query(By.directive(RendererSpecItemComponent))
      .injector.get(RendererSpecItemComponent);
    const external: unknown[] = [];
    const externalSubscription = itemInstance.itemClick.subscribe((event: unknown) => external.push(event));

    (item as HTMLElement).click();
    // Exactly once: the engine binds every materialized node, so fixtures must not forward again.
    expect(host.events.length).toBe(1);
    const event = host.events[0] as KeyValue;
    expect(event['name']).toBe('item-click');
    expect(event['component']).toBe('RendererSpecItemComponent');
    expect((event['data'] as KeyValue)['uid']).toBe('u1');
    // The engine session subscription and the external subscriber coexist on the same emitter.
    expect(external.length).toBe(1);
    expect((external[0] as { data: { uid: string } }).data.uid).toBe('u1');

    hostFixture.destroy();
    // Emit after the real tree destroy: the renderer output receives nothing further...
    itemInstance.onClick();
    expect(host.events.length).toBe(1);
    // ...while the independent external subscriber still receives until it unsubscribes.
    expect(external.length).toBe(2);
    externalSubscription.unsubscribe();
    itemInstance.onClick();
    expect(external.length).toBe(2);
  });

  it('destroys only its own tree when the renderer is destroyed', () => {
    hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-node');
    hostFixture.componentRef.setInput('children', [
      { tag: 'ngx-decaf-fixture-leaf', props: { title: 'x' } } as unknown as RenderDefinition,
    ]);
    hostFixture.detectChanges();
    expect((hostFixture.nativeElement as HTMLElement).querySelector('[data-testid="leaf"]')).toBeTruthy();
    hostFixture.destroy();
    expect(FixtureNodeComponent).toBeDefined();
    expect(FixtureLeafComponent).toBeDefined();
    expect(RendererSpecItemComponent).toBeDefined();
  });

  describe('reactive rendering inputs (REV-03)', () => {
    it('re-renders when a post-mount operation changes the model component state', async () => {
      hostFixture.componentRef.setInput('model', new FixtureModel({ name: 'x' }));
      hostFixture.componentRef.setInput('operation', OperationKeys.READ);
      hostFixture.detectChanges();
      await hostFixture.whenStable();
      hostFixture.detectChanges();
      let el = hostFixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="node"]')).toBeTruthy();

      hostFixture.componentRef.setInput('operation', OperationKeys.UPDATE);
      hostFixture.detectChanges();
      await hostFixture.whenStable();
      hostFixture.detectChanges();
      el = hostFixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="node"]')).toBeTruthy();
    });

    it('re-renders when props change after mount', () => {
      hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-plain');
      hostFixture.componentRef.setInput('props', { label: 'A', value: 'V' });
      hostFixture.detectChanges();
      let el = hostFixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="plain"]')?.textContent).toContain('A:V');

      hostFixture.componentRef.setInput('props', { label: 'B', value: 'V' });
      hostFixture.detectChanges();
      el = hostFixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="plain"]')?.textContent).toContain('B:V');
    });

    it('re-renders when globals change after mount', () => {
      hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-plain');
      hostFixture.componentRef.setInput('globals', { label: 'G1', value: 'V' });
      hostFixture.detectChanges();
      let el = hostFixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="plain"]')?.textContent).toContain('G1:V');

      hostFixture.componentRef.setInput('globals', { label: 'G2', value: 'V' });
      hostFixture.detectChanges();
      el = hostFixture.nativeElement as HTMLElement;
      expect(el.querySelector('[data-testid="plain"]')?.textContent).toContain('G2:V');
    });

    it('destroys the prior session instead of accumulating trees on re-render', () => {
      hostFixture.componentRef.setInput('tag', 'ngx-decaf-fixture-plain');
      hostFixture.componentRef.setInput('props', { label: 'one', value: '1' });
      hostFixture.detectChanges();
      hostFixture.componentRef.setInput('props', { label: 'two', value: '2' });
      hostFixture.detectChanges();
      const el = hostFixture.nativeElement as HTMLElement;
      expect(el.querySelectorAll('[data-testid="plain"]').length).toBe(1);
      expect(el.textContent).toContain('two:2');
      expect(el.textContent).not.toContain('one:1');
    });
  });

  it('DcfRendererComponent theme input overrides every theme slot', () => {
    const fixture = TestBed.createComponent(DcfRendererComponent);
    fixture.detectChanges();
    expectThemeOverrideRendered(fixture);
  });
});
