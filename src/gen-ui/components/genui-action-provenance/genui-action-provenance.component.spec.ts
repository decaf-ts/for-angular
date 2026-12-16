import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgxMediaService, NgxRenderingEngine } from '@decaf-ts/for-angular';
import { GenuiActionService } from '../../genui-action.service';
import type { GenuiActionProvenance } from '../../genui-action.service';
import { GenuiI18nService } from '../../i18n/genui-i18n';
import { GenuiActionProvenanceComponent } from './genui-action-provenance.component';
import { genuiActionProvenanceTheme } from './theme';

let mediaDark: WritableSignal<boolean>;

/** Media-service stub: records the dark signal and toggles the class on the host. */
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

function mount(): ComponentFixture<GenuiActionProvenanceComponent> {
  const fixture = TestBed.createComponent(GenuiActionProvenanceComponent);
  fixture.detectChanges();
  return fixture;
}

function el(fixture: ComponentFixture<GenuiActionProvenanceComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function text(fixture: ComponentFixture<GenuiActionProvenanceComponent>, selector: string): string {
  return el(fixture).querySelector(selector)?.textContent?.trim() ?? '';
}

/** Asserts that ONE rendered element carries every token of a theme slot. */
function expectSlotRendered(fixture: ComponentFixture<GenuiActionProvenanceComponent>, classes: string): void {
  const tokens = classes.split(' ').filter(Boolean);
  const match = Array.from(el(fixture).querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(match, `no element carries "${classes}"`).toBeDefined();
}

function setRecord(patch: Partial<GenuiActionProvenance> = {}): GenuiActionProvenance {
  const record: GenuiActionProvenance = {
    name: 'approve',
    payload: { label: 'Approve' },
    blockId: 'block-1',
    specId: 'spec-1',
    status: 'sent',
    at: 1,
    ...patch,
  };
  TestBed.inject(GenuiActionService).provenance.set(record);
  return record;
}

describe('GenuiActionProvenanceComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GenuiActionProvenanceComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), mediaProvider()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders nothing before the first relayed action', () => {
    const fixture = mount();

    expect(el(fixture).querySelector(`.${genuiActionProvenanceTheme.root}`)).toBeNull();
    expect(el(fixture).textContent?.trim()).toBe('');
  });

  it.each([
    ['pending', 'Sending…'],
    ['sent', 'Sent to the model'],
    ['failed', 'Action could not be sent'],
  ] as const)('renders the %s status label and data-status', (status, label) => {
    setRecord({ status });
    const fixture = mount();

    expect(el(fixture).querySelector(`.${genuiActionProvenanceTheme.root}`)?.getAttribute('data-status')).toBe(status);
    expect(text(fixture, `.${genuiActionProvenanceTheme.status}`)).toBe(label);
  });

  it.each([
    ['pending', 'warning'],
    ['sent', 'success'],
    ['failed', 'error'],
  ] as const)('renders the %s status through ngx-decaf-badge in its %s color', (status, color) => {
    setRecord({ status });
    const fixture = mount();

    expect(el(fixture).querySelector('ngx-decaf-badge')).not.toBeNull();
    expect(text(fixture, `.${genuiActionProvenanceTheme.status}`)).not.toBe('');
    expect(fixture.componentInstance.badgeColor()).toBe(color);
  });

  it('renders the action name, the localized label and the pretty payload details', () => {
    setRecord({ name: 'approve', payload: { label: 'Approve' } });
    const fixture = mount();

    expect(text(fixture, `.${genuiActionProvenanceTheme.label}`)).toBe('Action:');
    expect(text(fixture, `.${genuiActionProvenanceTheme.name}`)).toBe('approve');
    expect(text(fixture, `.${genuiActionProvenanceTheme.json}`)).toBe('{\n  "label": "Approve"\n}');
  });

  it('truncates a long payload summary at 157 characters plus an ellipsis', () => {
    const record = setRecord({ payload: { note: 'x'.repeat(200) } });
    const fixture = mount();
    const full = JSON.stringify(record.payload);
    expect(full.length).toBeGreaterThan(160);

    const summary = el(fixture).querySelector(`.${genuiActionProvenanceTheme.summary}`);
    expect(summary?.textContent).toBe(`${full.slice(0, 157)}…`);
    expect(summary?.textContent).toHaveLength(158);
    expect(summary?.textContent?.endsWith('…')).toBe(true);
    expect(summary?.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders the empty-payload fallback for an unserializable payload', () => {
    const payload: Record<string, unknown> = {};
    payload['self'] = payload;
    setRecord({ payload });
    const fixture = mount();

    expect(text(fixture, `.${genuiActionProvenanceTheme.empty}`)).toBe('No payload');
    expect(el(fixture).querySelector(`.${genuiActionProvenanceTheme.json}`)).toBeNull();
    expect(el(fixture).querySelector(`.${genuiActionProvenanceTheme.summary}`)).toBeNull();
  });

  it('localizes the labels into Portuguese', () => {
    TestBed.inject(GenuiI18nService).setLocale('pt');
    setRecord();
    const fixture = mount();

    expect(el(fixture).querySelector(`.${genuiActionProvenanceTheme.root}`)?.getAttribute('aria-label')).toBe(
      'Proveniência da ação GenUI'
    );
    expect(text(fixture, `.${genuiActionProvenanceTheme.label}`)).toBe('Ação:');
    expect(text(fixture, `.${genuiActionProvenanceTheme.status}`)).toBe('Enviado ao modelo');
    expect(text(fixture, `details.${genuiActionProvenanceTheme.details} summary`)).toBe('Conteúdo');
  });

  it('binds every theme slot through the rendered DOM', () => {
    setRecord();
    const fixture = mount();

    for (const [slot, classes] of Object.entries(genuiActionProvenanceTheme)) {
      if (slot === 'empty') continue;
      expectSlotRendered(fixture, classes);
    }
    fixture.destroy();

    const circular: Record<string, unknown> = {};
    circular['self'] = circular;
    TestBed.inject(GenuiActionService).provenance.update((current) =>
      current === null ? current : { ...current, payload: circular, name: 'circular' }
    );
    const empty = mount();
    expectSlotRendered(empty, genuiActionProvenanceTheme.empty);
  });

  it('honours the IDecafComponent surface, caller classes and the dark palette', () => {
    setRecord();
    const fixture = mount();
    const component = fixture.componentInstance;

    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name]), name).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-genui-action-provenance-/);
    expect(component.elementClass()).toContain(genuiActionProvenanceTheme.root);

    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    expect(
      el(fixture).querySelector(`.${genuiActionProvenanceTheme.root}`)?.classList.contains('caller-class')
    ).toBe(true);

    const host = el(fixture);
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });

  it('registers with the rendering engine under its selector', () => {
    expect(NgxRenderingEngine.components('ngx-decaf-genui-action-provenance').constructor).toBe(
      GenuiActionProvenanceComponent
    );
  });
});
