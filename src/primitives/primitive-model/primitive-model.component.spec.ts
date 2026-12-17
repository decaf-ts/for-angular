import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { model } from '@decaf-ts/decorator-validation';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { hideOn, uielement, uimodel, uiprop } from '@decaf-ts/ui-decorators';

import { NgxMediaService } from '@decaf-ts/for-angular';
import { PrimitiveModelComponent } from './primitive-model.component';
import { primitiveModelTheme } from './theme';

/** Fixture with no decorated UI properties: renders the empty state. */
@model()
class EmptyPrimitiveModel {
  constructor(args: Partial<EmptyPrimitiveModel> = {}) {
    Object.assign(this, args);
  }
}

/**
 * Decorated fixture: declaration order, an `order` refinement (`status` moves last), a divider,
 * a humanized label fallback and a property hidden on CREATE.
 */
@model()
@uimodel('', { title: 'Meta service' })
class DecoratedPrimitiveModel {
  constructor(args: Partial<DecoratedPrimitiveModel> = {}) {
    Object.assign(this, args);
  }

  /** No element or label decoration: the label is humanized from the property name. */
  @uiprop()
  regionCode!: string;

  /** Explicit label and decoration order. */
  @uielement('text', { label: 'Service name' })
  serviceName!: string;

  /** Badge with a tone and an explicit `order` that moves it after the other fields. */
  @uielement('badge', { label: 'Status', tone: 'accent', order: 5 })
  status!: string;

  /** Divider rule. */
  @uielement('divider')
  separator!: string;

  /** Hidden on CREATE: dropped from the projection. */
  @hideOn(OperationKeys.CREATE)
  @uielement('text', { label: 'Hidden on create' })
  createdAt!: string;
}

/** Fixture with no `@uimodel`: the heading falls back to the humanized class name. */
@model()
class PlainHeadingModel {
  constructor(args: Partial<PlainHeadingModel> = {}) {
    Object.assign(this, args);
  }

  /** Any decorated property keeps the fixture a real projection. */
  @uielement('text')
  value!: string;
}

function emptyText(fixture: ComponentFixture<PrimitiveModelComponent>): string {
  const node = (fixture.nativeElement as HTMLElement).querySelector('.dcf-primitive-text__value');
  return node?.textContent?.trim() ?? '';
}

function expectSlotRendered(fixture: ComponentFixture<PrimitiveModelComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('*')).find(
    (candidate) => tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

let mediaDark: WritableSignal<boolean>;

function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

describe('PrimitiveModelComponent', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function mount(instance: object, inputs: Record<string, unknown> = {}): ComponentFixture<PrimitiveModelComponent> {
    TestBed.configureTestingModule({ imports: [PrimitiveModelComponent], providers: [mediaProvider()] });
    const fixture = TestBed.createComponent(PrimitiveModelComponent);
    fixture.componentRef.setInput('model', instance);
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    return fixture;
  }

  function decorated(): DecoratedPrimitiveModel {
    return new DecoratedPrimitiveModel({
      regionCode: 'eu-west-1',
      serviceName: 'ingest-api',
      status: 'live',
      separator: '',
      createdAt: '2026-12-16',
    });
  }

  it('renders the English fallback empty-state label without a translate service', () => {
    TestBed.configureTestingModule({ imports: [PrimitiveModelComponent] });
    const fixture = TestBed.createComponent(PrimitiveModelComponent);
    fixture.componentRef.setInput('model', new EmptyPrimitiveModel({}));
    fixture.detectChanges();

    expect(emptyText(fixture)).toBe('No UI properties');
  });

  it('resolves the empty-state label through the translate service when provided', () => {
    TestBed.configureTestingModule({
      imports: [PrimitiveModelComponent],
      providers: [
        {
          provide: TranslateService,
          useValue: {
            instant: (key: string) => (key === 'primitives.noUiProperties' ? 'Sem propriedades de UI' : key),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(PrimitiveModelComponent);
    fixture.componentRef.setInput('model', new EmptyPrimitiveModel({}));
    fixture.detectChanges();

    expect(emptyText(fixture)).toBe('Sem propriedades de UI');
  });

  it('projects decorated fields in declaration order and refines them by order', () => {
    const fixture = mount(decorated());
    const component = fixture.componentInstance;

    expect(component.fields().map((field) => field.name)).toEqual(['regionCode', 'serviceName', 'separator', 'status']);
    expect(component.fields().map((field) => field.kind)).toEqual(['text', 'text', 'divider', 'badge']);
  });

  it('humanizes the label of a property without an explicit label', () => {
    const fixture = mount(decorated());
    const field = fixture.componentInstance.fields().find((candidate) => candidate.name === 'regionCode');

    expect(field?.label).toBe('Region Code');
  });

  it('renders the badge, divider and text kinds through the DOM', () => {
    const fixture = mount(decorated());
    const host = fixture.nativeElement as HTMLElement;
    const stack = host.querySelector('.dcf-primitive-stack');
    const kinds = Array.from(stack?.children ?? []).map((child) => child.tagName);

    expect(kinds).toEqual(['NGX-DECAF-PRIMITIVE-TEXT', 'NGX-DECAF-PRIMITIVE-TEXT', 'HR', 'NGX-DECAF-PRIMITIVE-BADGE']);
    const texts = Array.from(host.querySelectorAll('.dcf-primitive-text__value')).map((node) => node.textContent?.trim());
    expect(texts).toEqual(['eu-west-1', 'ingest-api']);
    const badge = host.querySelector('ngx-decaf-primitive-badge');
    expect(badge?.querySelector('[data-tone]')?.getAttribute('data-tone')).toBe('accent');
    expect(badge?.textContent).toContain('live');
    expect(badge?.textContent).toContain('Status');
  });

  it('drops properties hidden on the current operation', () => {
    const fixture = mount(decorated());
    const host = fixture.nativeElement as HTMLElement;

    expect(fixture.componentInstance.fields().map((field) => field.name)).not.toContain('createdAt');
    expect(host.textContent).not.toContain('2026-12-16');
    expect(host.textContent).not.toContain('Hidden on create');
  });

  it('resolves the heading from the explicit title, then the @uimodel title, then the class name', () => {
    const overridden = mount(decorated(), { title: 'Override title' });
    expect(pageTitle(overridden)).toBe('Override title');
    TestBed.resetTestingModule();

    const decoratedHeading = mount(decorated());
    expect(pageTitle(decoratedHeading)).toBe('Meta service');
    TestBed.resetTestingModule();

    const fallback = mount(new PlainHeadingModel({ value: 'x' }));
    expect(pageTitle(fallback)).toMatch(/^Plain Heading Model\d*$/);
  });

  it('passes the title, subtitle and tone through to the surface', () => {
    const fixture = mount(decorated(), { subtitle: 'Projected from decoration', tone: 'accent' });
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('.dcf-primitive-surface__title')?.textContent?.trim()).toBe('Meta service');
    expect(host.querySelector('.dcf-primitive-surface__subtitle')?.textContent?.trim()).toBe('Projected from decoration');
    expect(host.querySelector('.dcf-primitive-surface')?.getAttribute('data-tone')).toBe('accent');
  });

  it('renders every theme slot through the DOM', () => {
    const fixture = mount(decorated());

    expectSlotRendered(fixture, primitiveModelTheme.root);
    expectSlotRendered(fixture, primitiveModelTheme.divider);
  });

  it('exposes the IDecafComponent members as signals and merges className into the root', () => {
    const fixture = mount(decorated(), { className: 'caller-class' });
    const component = fixture.componentInstance;
    const members = [
      'model',
      'title',
      'subtitle',
      'tone',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
      'fields',
      'heading',
      'emptyLabel',
    ] as const;

    for (const member of members) {
      expect(isSignal(component[member]), member).toBe(true);
    }
    expect(component.uid()).toMatch(/^dcf-primitive-model-/);
    expect(component.elementClass()).toContain('caller-class');
    expect((fixture.nativeElement as HTMLElement).querySelector('ngx-decaf-primitive-surface')?.classList.contains('caller-class')).toBe(true);
  });

  it('toggles the dark-palette class from the media service', () => {
    const fixture = mount(decorated());
    const host = fixture.nativeElement as HTMLElement;

    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });
});

function pageTitle(fixture: ComponentFixture<PrimitiveModelComponent>): string {
  return (fixture.nativeElement as HTMLElement).querySelector('.dcf-primitive-surface__title')?.textContent?.trim() ?? '';
}
