/**
 * @module lib/components/card/card-base-directive.contract.spec
 * @description Execution contract for `ngx-decaf-card` rendered as an engine field.
 * @summary Proves the card's base-directive adoption through the real rendering engine: the
 * `@uionrender` hook receives the card instance as `this` and first argument, the session
 * lookup helpers resolve the card by field name, and the inherited `translatable` input
 * hydrates the card title from model metadata.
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
import { DcfCardComponent } from './card.component';

interface CardHookCall {
  self: unknown;
  arg: unknown;
  name: unknown;
  value: unknown;
}

const hookCalls: CardHookCall[] = [];

class CardHookHandler {
  render(component: unknown, name: unknown, value: unknown): void {
    hookCalls.push({ self: this, arg: component, name, value });
  }
}

@uilayout('ngx-decaf-layout', true, 1)
@model()
class CardContractModel extends Model {
  @uielement('ngx-decaf-card', { title: 'account.title' })
  @uionrender(() => CardHookHandler)
  @uilayoutprop(1)
  account!: string;

  constructor(args: ModelArg<CardContractModel> = {}) {
    super(args);
  }
}

@uilayout('ngx-decaf-layout', true, 1)
@model()
class RawTitleCardContractModel extends Model {
  @uielement('ngx-decaf-card', { title: 'account.title', translatable: false })
  @uilayoutprop(1)
  literal!: string;

  constructor(args: ModelArg<RawTitleCardContractModel> = {}) {
    super(args);
  }
}

@Component({
  selector: 'ngx-decaf-card-contract-host',
  imports: [DcfRendererComponent],
  template: `<ngx-decaf-renderer [model]="source()" />`,
})
class CardContractHostComponent {
  readonly source = input<Model>();
}

describe('card base directive contract — engine-materialized ngx-decaf-card', () => {
  const fixtures: ComponentFixture<CardContractHostComponent>[] = [];

  beforeEach(async () => {
    hookCalls.length = 0;
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [CardContractHostComponent, TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
  });

  afterEach(() => {
    while (fixtures.length) fixtures.pop()?.destroy();
    hookCalls.length = 0;
  });

  async function render(source: Model): Promise<ComponentFixture<CardContractHostComponent>> {
    const fixture = TestBed.createComponent(CardContractHostComponent);
    fixtures.push(fixture);
    fixture.componentRef.setInput('source', source);
    fixture.detectChanges();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('ngx-decaf-card')).toBeTruthy();
    });
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('runs @uionrender with the card as this and first argument and resolves it through the session', async () => {
    const fixture = await render(new CardContractModel({ account: 'acct-1' }));

    const cardDebug = fixture.debugElement.query(By.css('ngx-decaf-card'));
    expect(cardDebug).toBeTruthy();
    const card = cardDebug.componentInstance as DcfCardComponent;

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(hookCalls.some((call) => call.name === 'account')).toBe(true);
    });

    const call = hookCalls.find((entry) => entry.name === 'account');
    expect(call?.self).toBeInstanceOf(DcfCardComponent);
    expect(call?.self).toBeInstanceOf(DcfBaseDirective);
    expect(call?.self).toBe(card);
    expect(call?.arg).toBe(card);

    expect(card.name()).toBe('account');
    expect(card.session()).toBeTruthy();
    expect(card.session()?.componentRefs.some((ref) => ref.instance === card)).toBe(true);

    const ref = card.findComponent('account');
    expect(ref).toBeTruthy();
    expect(ref?.instance).toBe(card);

    const host = fixture.nativeElement.querySelector('ngx-decaf-card') as HTMLElement;
    expect(host).toBeTruthy();
    expect(card.findElement('account')).toBe(host);
    expect(ref?.location.nativeElement).toBe(host);
  });

  it('hydrates the inherited translatable input and translates the title through the engine', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'account.title': 'Account' });
    translate.setTranslation('pt', { 'account.title': 'Conta' });
    translate.use('en');

    const fixture = await render(new CardContractModel({ account: 'acct-1' }));
    const card = fixture.debugElement.query(By.css('ngx-decaf-card')).componentInstance as DcfCardComponent;
    expect(card.title()).toBe('account.title');
    expect(card.translatable()).toBe(true);

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).querySelector('h3')?.textContent?.trim()).toBe('Account');
    });

    translate.use('pt');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).querySelector('h3')?.textContent?.trim()).toBe('Conta');
    });
  });

  it('honors translatable=false from model metadata and renders the key verbatim', async () => {
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { 'account.title': 'Account' });
    translate.use('en');

    const fixture = await render(new RawTitleCardContractModel({ literal: 'value' }));
    const card = fixture.debugElement.query(By.css('ngx-decaf-card')).componentInstance as DcfCardComponent;
    expect(card.title()).toBe('account.title');
    expect(card.translatable()).toBe(false);

    await vi.waitFor(() => {
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).querySelector('h3')?.textContent?.trim()).toBe('account.title');
    });
  });
});
