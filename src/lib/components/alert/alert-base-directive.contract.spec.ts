/**
 * @module lib/components/alert/alert-base-directive.contract.spec
 * @description Execution contract for `ngx-decaf-alert` rendered as an engine field.
 * @summary Proves the alert's base-directive adoption through the real rendering engine: the
 * `@uionrender` hook receives the alert instance as `this` and first argument, the session
 * lookup helpers resolve the alert by field name, and the inherited `translatable` input
 * hydrates the alert header and message from model metadata.
 */
import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Model, model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilayout, uilayoutprop, uionrender } from '@decaf-ts/ui-decorators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { DcfRendererComponent } from '../renderer/renderer.component';
import { DcfAlertComponent } from './alert.component';

interface IAlertHookCall {
  self: unknown;
  arg: unknown;
  name: unknown;
  value: unknown;
}

const hookCalls: IAlertHookCall[] = [];

class AlertHookHandler {
  render(component: unknown, name: unknown, value: unknown): void {
    hookCalls.push({ self: this, arg: component, name, value });
  }
}

@uilayout('ngx-decaf-layout', true, 1)
@model()
class AlertContractModel extends Model {
  @uielement('ngx-decaf-alert', { header: 'alert.title', message: 'alert.message' })
  @uionrender(() => AlertHookHandler)
  @uilayoutprop(1)
  notice!: string;

  constructor(args: ModelArg<AlertContractModel> = {}) {
    super(args);
  }
}

@uilayout('ngx-decaf-layout', true, 1)
@model()
class RawAlertContractModel extends Model {
  @uielement('ngx-decaf-alert', { header: 'alert.title', message: 'alert.message', translatable: false })
  @uilayoutprop(1)
  literal!: string;

  constructor(args: ModelArg<RawAlertContractModel> = {}) {
    super(args);
  }
}

@Component({
  selector: 'ngx-decaf-alert-contract-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" />`,
})
class AlertContractHostComponent {
  readonly source = input<Model>();
}

describe('alert base directive contract — engine-materialized ngx-decaf-alert', () => {
  const fixtures: ComponentFixture<AlertContractHostComponent>[] = [];

  beforeEach(async () => {
    hookCalls.length = 0;
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [AlertContractHostComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
  });

  afterEach(() => {
    while (fixtures.length) fixtures.pop()?.destroy();
    hookCalls.length = 0;
  });

  async function render(source: Model): Promise<ComponentFixture<AlertContractHostComponent>> {
    const fixture = TestBed.createComponent(AlertContractHostComponent);
    fixtures.push(fixture);
    fixture.componentRef.setInput('source', source);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('ngx-decaf-alert')).toBeTruthy();
    });
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  function alertOf(fixture: ComponentFixture<AlertContractHostComponent>): DcfAlertComponent {
    const alertDebug = fixture.debugElement.query(By.css('ngx-decaf-alert'));
    expect(alertDebug).toBeTruthy();
    return alertDebug.componentInstance as DcfAlertComponent;
  }

  function renderedText(fixture: ComponentFixture<AlertContractHostComponent>): string {
    return ((fixture.nativeElement as HTMLElement).querySelector('ngx-decaf-alert')?.textContent ?? '').trim();
  }

  it('runs @uionrender with the alert as this and first argument and resolves it through the session', async () => {
    const fixture = await render(new AlertContractModel({ notice: 'notice-1' }));

    const alert = alertOf(fixture);

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(hookCalls.some((call) => call.name === 'notice')).toBe(true);
    });

    const call = hookCalls.find((entry) => entry.name === 'notice');
    expect(call?.self).toBeInstanceOf(DcfAlertComponent);
    expect(call?.self).toBeInstanceOf(DcfBaseDirective);
    expect(call?.self).toBe(alert);
    expect(call?.arg).toBe(alert);

    expect(alert.name()).toBe('notice');
    expect(alert.session()).toBeTruthy();
    expect(alert.session()?.componentRefs.some((ref) => ref.instance === alert)).toBe(true);

    const ref = alert.findComponent('notice');
    expect(ref).toBeTruthy();
    expect(ref?.instance).toBe(alert);

    const host = fixture.nativeElement.querySelector('ngx-decaf-alert') as HTMLElement;
    expect(host).toBeTruthy();
    expect(alert.findElement('notice')).toBe(host);
    expect(ref?.location.nativeElement).toBe(host);
  });

  it('hydrates the inherited translatable input and translates header and message through the engine', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'alert.title': 'Saved', 'alert.message': 'Item saved' });
    translate.setTranslation('pt', { 'alert.title': 'Salvo', 'alert.message': 'Item salvo' });
    translate.use('en');

    const fixture = await render(new AlertContractModel({ notice: 'notice-1' }));
    const alert = alertOf(fixture);
    expect(alert.header()).toBe('alert.title');
    expect(alert.message()).toBe('alert.message');
    expect(alert.translatable()).toBe(true);

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderedText(fixture)).toContain('Saved');
      expect(renderedText(fixture)).toContain('Item saved');
    });

    translate.use('pt');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderedText(fixture)).toContain('Salvo');
      expect(renderedText(fixture)).toContain('Item salvo');
    });
  });

  it('honors translatable=false from model metadata and renders the keys verbatim', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'alert.title': 'Saved', 'alert.message': 'Item saved' });
    translate.use('en');

    const fixture = await render(new RawAlertContractModel({ literal: 'value' }));
    const alert = alertOf(fixture);
    expect(alert.header()).toBe('alert.title');
    expect(alert.message()).toBe('alert.message');
    expect(alert.translatable()).toBe(false);

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(renderedText(fixture)).toContain('alert.title');
      expect(renderedText(fixture)).toContain('alert.message');
      expect(renderedText(fixture)).not.toContain('Saved');
    });
  });
});
