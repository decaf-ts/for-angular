/**
 * @module lib/engine/contract/node-change-dispatch-contract.spec
 * @description Contract for node-scoped change dispatch and sibling lookup.
 * @summary Pins the node output dispatch: a resolved callback in the emitting node's own
 * `events`/`handlers` registries runs bound to that node and consumes the emission (both the
 * `ComponentEventNames.Change` and raw `'changeEvent'` spellings), the controlling field toggles a
 * sibling's `visibility` and control disabled state in both directions, unhandled changes still
 * bubble to the session sink, and submit outputs are never node-dispatched.
 */
import { Component, input } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { ComponentEventNames, uielement, uihandlers, uimodel, uion } from '@decaf-ts/ui-decorators';
import { vi } from 'vitest';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfCrudFieldComponent } from '../../components/crud-field/crud-field.component';
import { DcfCrudFormComponent } from '../../components/crud-form/crud-form.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';

/** @description Recorded node change handler calls. */
const changeCalls: Array<{ boundToNode: boolean; componentName: string; name: string; value: unknown }> = [];
/** @description Recorded raw-key change handler calls. */
const rawCalls: Array<{ componentName: string; value: unknown }> = [];
/** @description Recorded node submit-key calls; must stay empty. */
let nodeSubmitCalls = 0;
/** @description Set when the bubbled submit reaches the root handler. */
let rootSubmitCalls = 0;

/**
 * @description Toggles the sibling fields through the controlling field node.
 * @summary Bound to the emitting field node by the engine; uses `findComponent` to write the
 * sibling's `visibility` model and disable/enable its control.
 */
class SiblingToggleHandler {
  /**
   * @description Change handler resolved for `ComponentEventNames.Change`.
   * @param {DcfCrudFieldComponent} component - Controlling field node.
   * @param {{ value?: unknown }} event - Change event detail.
   * @return {void}
   */
  ChangeEvent(this: DcfCrudFieldComponent, component: DcfCrudFieldComponent, event: { value?: unknown }): void {
    changeCalls.push({
      boundToNode: this === component,
      componentName: component.constructor.name,
      name: String(component.name()),
      value: event?.value,
    });
    const hidden = String(event?.value) === 'true';
    for (const siblingName of ['street', 'city']) {
      const reference = component.findComponent(siblingName);
      const sibling = reference?.instance as DcfCrudFieldComponent | undefined;
      if (!sibling) continue;
      sibling.visibility.set({ hidden });
      const control = sibling.formControl();
      if (control) {
        if (hidden) control.disable();
        else control.enable();
      }
    }
  }
}

/** @description Handler resolved for the raw `'changeEvent'` output key. */
class RawChangeHandler {
  /**
   * @description Raw-key change handler.
   * @param {DcfCrudFieldComponent} component - Emitting field node.
   * @param {{ value?: unknown }} event - Change event detail.
   * @return {void}
   */
  changeEvent(component: DcfCrudFieldComponent, event: { value?: unknown }): void {
    rawCalls.push({ componentName: component.constructor.name, value: event?.value });
  }
}

/** @description Submit-key handler placed in the form node registry to prove submit is not node-dispatched. */
class NodeSubmitProbe {
  /** @description Records a node dispatch when called. */
  handle(): void {
    nodeSubmitCalls++;
  }
}

/** @description Model with a switch controlling two sibling fields. */
@uimodel('ngx-decaf-crud-form', {})
@model()
class SiblingToggleModel extends Model {
  /** @description Controlling switch. */
  @uielement('ngx-decaf-crud-field', { label: 'Has address', type: 'checkbox', switcher: true })
  @uion({ [ComponentEventNames.Change]: () => SiblingToggleHandler })
  hasAddress!: boolean;

  /** @description First sibling field. */
  @uielement('ngx-decaf-crud-field', { label: 'Street', type: 'text' })
  street!: string;

  /** @description Second sibling field. */
  @uielement('ngx-decaf-crud-field', { label: 'City', type: 'text' })
  city!: string;

  /** @param {ModelArg<SiblingToggleModel>} [args] - Initial model values. */
  constructor(args: ModelArg<SiblingToggleModel> = {}) {
    super(args);
  }
}

/** @description Model declaring the raw `'changeEvent'` key on the controlling field. */
@uimodel('ngx-decaf-crud-form', {})
@model()
class RawKeyChangeModel extends Model {
  /** @description Controlling checkbox. */
  @uielement('ngx-decaf-crud-field', { label: 'Flag', type: 'checkbox', switcher: true })
  @uion({ changeEvent: () => RawChangeHandler })
  flag!: boolean;

  /** @description Sibling field. */
  @uielement('ngx-decaf-crud-field', { label: 'Note', type: 'text' })
  note!: string;

  /** @param {ModelArg<RawKeyChangeModel>} [args] - Initial model values. */
  constructor(args: ModelArg<RawKeyChangeModel> = {}) {
    super(args);
  }
}

/** @description Model with no change handler: the change bubbles to the sink. */
@uimodel('ngx-decaf-crud-form', {})
@model()
class BubblingChangeModel extends Model {
  /** @description Plain checkbox. */
  @uielement('ngx-decaf-crud-field', { label: 'Flag', type: 'checkbox', switcher: true })
  flag!: boolean;

  /** @description Sibling field. */
  @uielement('ngx-decaf-crud-field', { label: 'Note', type: 'text' })
  note!: string;

  /** @param {ModelArg<BubblingChangeModel>} [args] - Initial model values. */
  constructor(args: ModelArg<BubblingChangeModel> = {}) {
    super(args);
  }
}

/** @description Model whose root handler registry carries a raw `submitEvent` key. */
@uimodel('ngx-decaf-crud-form', {})
@uihandlers({ submitEvent: NodeSubmitProbe })
@model()
class SubmitGuardModel extends Model {
  /** @description Form field. */
  @uielement('ngx-decaf-crud-field', { label: 'Name', type: 'text' })
  name!: string;

  /** @param {ModelArg<SubmitGuardModel>} [args] - Initial model values. */
  constructor(args: ModelArg<SubmitGuardModel> = {}) {
    super(args);
  }
}

/** @description Host rendering a model and exposing bubbled events. */
@Component({
  selector: 'ngx-decaf-node-change-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" (listenEvent)="bubbled.push($event)" />`,
})
class NodeChangeHostComponent {
  /** @description Rendered model. */
  readonly source = input<Model>();
  /** @description Events bubbled through `listenEvent`. */
  readonly bubbled: unknown[] = [];
}

describe('node change dispatch contract — controlling field toggles sibling visibility', () => {
  beforeEach(async () => {
    changeCalls.length = 0;
    rawCalls.length = 0;
    nodeSubmitCalls = 0;
    rootSubmitCalls = 0;
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [NodeChangeHostComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
  });

  /**
   * @description Renders a model through the engine and waits for the fields to settle.
   * @param {Model} source - Model instance.
   * @return {Promise<ComponentFixture<NodeChangeHostComponent>>} The settled fixture.
   */
  async function render(source: Model): Promise<ComponentFixture<NodeChangeHostComponent>> {
    const fixture = TestBed.createComponent(NodeChangeHostComponent);
    fixture.componentRef.setInput('source', source);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.debugElement.queryAll(By.css('ngx-decaf-crud-field')).length).toBeGreaterThan(0);
    });
    return fixture;
  }

  /**
   * @description Fires a real checkbox change event on the field with the given name.
   * @param {ComponentFixture<NodeChangeHostComponent>} fixture - Rendered fixture.
   * @param {string} name - Field property name.
   * @param {boolean} checked - Target checked state.
   * @return {void}
   */
  function toggleCheckbox(
    fixture: ComponentFixture<NodeChangeHostComponent>,
    name: string,
    checked: boolean
  ): void {
    const box = (fixture.nativeElement as HTMLElement).querySelector(
      `input[type="checkbox"][name="${name}"]`
    ) as HTMLInputElement | null;
    expect(box).toBeTruthy();
    box!.checked = checked;
    box!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
  }

  /**
   * @description Reads the rendered field host of a named property.
   * @param {ComponentFixture<NodeChangeHostComponent>} fixture - Rendered fixture.
   * @param {string} name - Field property name.
   * @return {HTMLElement} The field host element.
   */
  function fieldHost(fixture: ComponentFixture<NodeChangeHostComponent>, name: string): HTMLElement {
    const host = (fixture.nativeElement as HTMLElement).querySelector(
      `[data-name="${name}"]`
    ) as HTMLElement | null;
    expect(host).toBeTruthy();
    return host as HTMLElement;
  }

  it('fires the node ChangeEvent callback bound to the field and toggles both siblings in both directions', async () => {
    const fixture = await render(new SiblingToggleModel({ hasAddress: false, street: 'Main St', city: 'Lisbon' }));

    const controllingBox = (fixture.nativeElement as HTMLElement).querySelector(
      'input[type="checkbox"][name="hasAddress"]'
    ) as HTMLInputElement;
    controllingBox.dispatchEvent(new FocusEvent('focus'));
    fixture.detectChanges();
    expect(changeCalls).toHaveLength(0);

    toggleCheckbox(fixture, 'hasAddress', true);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(changeCalls).toHaveLength(1);
    expect(changeCalls[0]).toMatchObject({
      boundToNode: true,
      name: 'hasAddress',
      value: 'true',
    });
    const streetField = fixture.debugElement
      .queryAll(By.css('ngx-decaf-crud-field'))
      .map((debug) => debug.componentInstance as DcfCrudFieldComponent)
      .find((candidate) => String(candidate.name()) === 'street') as DcfCrudFieldComponent;
    expect(streetField.visibility()).toEqual({ hidden: true });
    expect(streetField.formControl()?.disabled).toBe(true);
    const streetHost = fieldHost(fixture, 'street');
    expect(streetHost.hidden).toBe(true);
    expect(streetHost.classList.contains('dcf-hidden')).toBe(true);
    const disabledInput = streetHost.querySelector('input') as HTMLInputElement | null;
    expect(disabledInput).toBeTruthy();
    expect(disabledInput!.disabled).toBe(true);

    toggleCheckbox(fixture, 'hasAddress', false);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(changeCalls).toHaveLength(2);
    expect(changeCalls[1]).toMatchObject({ boundToNode: true, name: 'hasAddress', value: 'false' });
    expect(streetField.visibility()).toEqual({ hidden: false });
    expect(streetField.formControl()?.disabled).toBe(false);
    expect(streetHost.hidden).toBe(false);
    const enabledInput = streetHost.querySelector('input') as HTMLInputElement | null;
    expect(enabledInput).toBeTruthy();
    expect(enabledInput!.disabled).toBe(false);
  });

  it("fires a callback declared with the raw 'changeEvent' output key", async () => {
    const fixture = await render(new RawKeyChangeModel({ flag: false, note: 'draft' }));

    toggleCheckbox(fixture, 'flag', true);

    expect(rawCalls).toEqual([{ componentName: DcfCrudFieldComponent.name, value: 'true' }]);
  });

  it('bubbles an unhandled change to the session sink unchanged', async () => {
    const fixture = await render(new BubblingChangeModel({ flag: false, note: 'draft' }));

    toggleCheckbox(fixture, 'flag', true);

    const bubbled = fixture.componentInstance.bubbled as Array<Record<string, unknown>>;
    expect(bubbled).toHaveLength(1);
    expect(bubbled[0]).toMatchObject({ name: 'changeEvent', value: 'true' });
  });

  it('never node-dispatches submit outputs', async () => {
    const fixture = await render(new SubmitGuardModel({ name: 'Ada' }));
    const form = fixture.debugElement.query(By.css('ngx-decaf-crud-form'))
      .componentInstance as DcfCrudFormComponent;
    const rootHandler = (): void => {
      rootSubmitCalls++;
    };

    form.submitEvent.emit({
      name: ComponentEventNames.Submit,
      data: { name: 'Ada' },
      role: OperationKeys.CREATE,
      handler: rootHandler,
    } as never);
    await fixture.whenStable();
    fixture.detectChanges();

    expect(nodeSubmitCalls).toBe(0);
    expect(rootSubmitCalls).toBe(1);
  });
});
