import { Component, EventEmitter, output, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { Model } from '@decaf-ts/decorator-validation';
import { ComponentEventNames } from '@decaf-ts/ui-decorators';
import { TranslateService } from '@ngx-translate/core';
import type { IDcfRenderResult } from '../../engine/interfaces';
import type { IModelComponentSubmitEvent } from '../../shared/interfaces';
import type { KeyValue } from '../../shared/types';
import { DcfModelDirective } from '../model/model.directive';
import { DcfRenderableComponentDirective } from './renderable-component.directive';

@Component({ template: '', standalone: true })
class RenderedEventsComponent {
  readonly submitEvent = output<KeyValue>();
  readonly clickEvent = new EventEmitter<KeyValue>();
}

@Component({ template: '<ng-template #componentOuter></ng-template>', standalone: true })
class TestRenderableDirectiveComponent extends DcfRenderableComponentDirective<Model> {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  renderTestComponent(): IDcfRenderResult {
    this.destroyRenderSession();
    const result = this.engine.renderRequest({
      source: { kind: 'component', component: RenderedEventsComponent },
      vcr: this.vcr(),
      injector: this.injector,
    });
    this.subscribeEvents(result.session);
    return result;
  }
}

describe('renderable-component.directive', () => {
  let fixture: ComponentFixture<TestRenderableDirectiveComponent>;
  let component: TestRenderableDirectiveComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestRenderableDirectiveComponent],
      providers: [
        provideRouter([]),
        { provide: TranslateService, useValue: { instant: (k: string) => k, get: (k: string) => k } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(TestRenderableDirectiveComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => vi.restoreAllMocks());

  it('inherits model orchestration and render inputs', () => {
    expect(component).toBeInstanceOf(DcfModelDirective);
    expect(component.projectable()).toBe(true);
    expect(component.rendererId()).toBeUndefined();
    expect(component.globals()).toEqual({});
  });

  it('dispatches a modern DELETE output to the inherited submit handler exactly once', () => {
    const submit = vi.spyOn(component, 'submit').mockResolvedValue({
      success: true,
      message: '',
      model: null,
    } as IModelComponentSubmitEvent<Model>);
    const result = component.renderTestComponent();
    const event = { name: ComponentEventNames.Submit, role: OperationKeys.DELETE, data: { id: 7 } };
    (result.instance as RenderedEventsComponent).submitEvent.emit(event);
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledWith(expect.objectContaining(event), undefined, true);
  });

  it('bubbles non-submit events once and preserves external emitter subscribers on replacement', () => {
    const first = component.renderTestComponent();
    const emitter = (first.instance as RenderedEventsComponent).clickEvent;
    const external = vi.fn();
    const externalSubscription = emitter.subscribe(external);
    const bubbled = vi.fn();
    component.listenEvent.subscribe(bubbled);
    emitter.emit({ name: 'click', data: 1 });
    expect(bubbled).toHaveBeenCalledTimes(1);
    const second = component.renderTestComponent();
    expect(first.session.destroyed).toBe(true);
    expect(second.session.destroyed).toBe(false);
    emitter.emit({ name: 'click', data: 2 });
    expect(bubbled).toHaveBeenCalledTimes(1);
    expect(external).toHaveBeenCalledTimes(2);
    externalSubscription.unsubscribe();
  });

  it('keeps the output event name when the payload carries its own name', () => {
    const result = component.renderTestComponent();
    const bubbled = vi.fn();
    component.listenEvent.subscribe(bubbled);
    (result.instance as RenderedEventsComponent).clickEvent.emit({ name: 'payloadName', data: 1 });
    expect(bubbled).toHaveBeenCalledTimes(1);
    expect(bubbled.mock.calls[0][0]).toMatchObject({ name: 'clickEvent', data: 1 });
  });

  it('destroys its owned session on host teardown', () => {
    const result = component.renderTestComponent();
    fixture.destroy();
    expect(result.session.destroyed).toBe(true);
  });

  it('accepts globals supplied by its host', () => {
    const globals = { colorScheme: 'dark', customId: '123' };
    fixture.componentRef.setInput('globals', globals);
    expect(component.globals()).toEqual(globals);
  });
});
