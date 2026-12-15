/**
 * @module lib/engine/contract/base-directive-findelement-contract.spec
 * @description Characterization of `DcfBaseDirective.findElement` on engine-materialized leaves.
 * @summary Proves the hoisted `session` input reaches a leaf component created by the engine, and that
 * the leaf can resolve its own and a sibling's host element by node name or by instance — the two
 * lookups consumers previously repeated through engine internals (TICKET-12-12-2026-01).
 */
import { Component, input, isSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilayout } from '@decaf-ts/ui-decorators';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfCrudFieldComponent } from '../../components/crud-field/crud-field.component';
import { DcfRendererComponent } from '../../components/renderer/renderer.component';

/** @description Layout root with two CRUD-field leaves, one per model property. */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class FindElementContractModel extends Model {
  /** @description First field. */
  @uielement('ngx-decaf-crud-field', { label: 'a', type: 'text' })
  a!: string;

  /** @description Second field. */
  @uielement('ngx-decaf-crud-field', { label: 'b', type: 'text' })
  b!: string;

  constructor(args: ModelArg<FindElementContractModel> = {}) {
    super(args);
  }
}

/** @description Host binding only a model. */
@Component({
  selector: 'ngx-decaf-findelement-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" />`,
})
class FindElementHostComponent {
  /** @description Rendered model. */
  readonly source = input<Model>();
}

describe('base directive findElement contract — a leaf created by the engine resolves host elements', () => {
  let fixture: ComponentFixture<FindElementHostComponent>;

  beforeEach(async () => {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [FindElementHostComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    fixture = TestBed.createComponent(FindElementHostComponent);
  });

  it('the leaf receives the hoisted session and resolves sibling and own host elements', async () => {
    fixture.componentRef.setInput('source', new FindElementContractModel({ a: 'one', b: 'two' }));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const hosts = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('ngx-decaf-crud-field')
    ) as HTMLElement[];
    expect(hosts.length).toBe(2);

    const leaves = fixture.debugElement
      .queryAll(By.css('ngx-decaf-crud-field'))
      .map((debug) => debug.componentInstance as DcfCrudFieldComponent);
    expect(leaves.length).toBe(2);
    const [first, second] = leaves;

    // Hoisted input: the engine writes the session into every node that declares it.
    expect(isSignal(first.session)).toBe(true);
    expect(first.session()).toBeTruthy();
    expect(first.session()?.componentRefs.length).toBeGreaterThanOrEqual(2);

    expect(first.findElement('b')).toBe(hosts[1]);
    expect(second.findElement('a')).toBe(hosts[0]);
    expect(first.findElement(first)).toBe(hosts[0]);
    expect(second.findElement(second)).toBe(hosts[1]);
    expect(first.findElement('missing')).toBeUndefined();
  });
});
