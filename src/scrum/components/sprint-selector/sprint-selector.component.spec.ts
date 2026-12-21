import { ElementRef, isSignal, signal } from '@angular/core';
import type { OutputRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { readFileSync } from 'fs';
import { join } from 'path';
import { of, Subject } from 'rxjs';
import { AngularEngineKeys, DcfSelectComponent, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { ScrumSprint, SprintSelectionEvent } from '../../interfaces';
import { DcfSprintSelectorComponent } from './sprint-selector.component';
import { sprintSelectorTheme } from './theme';

const sprints: ScrumSprint[] = [
  { id: 'sprint-1', title: 'Sprint One' },
  { id: 'sprint-2', title: 'Sprint Two' },
];

const catalog: Record<string, string> = {
  'component.scrum.selector.label': 'Catalog sprint label',
  'component.scrum.selector.placeholder': 'Catalog placeholder',
  'component.scrum.selector.loading': 'Catalog loading status',
  'component.scrum.selector.empty': 'Catalog empty status',
};

function render(inputs: Record<string, unknown> = {}): ComponentFixture<DcfSprintSelectorComponent> {
  TestBed.resetTestingModule();
  const changes = new Subject<{ lang: string }>();
  const translate = {
    currentLang: 'en',
    onLangChange: changes,
    onTranslationChange: changes,
    onDefaultLangChange: changes,
    onFallbackLangChange: changes,
    instant: (key: string, params?: Record<string, unknown>) => {
      let value = catalog[key] ?? key;
      for (const [name, replacement] of Object.entries(params ?? {}))
        value = value.replaceAll(`{{${name}}}`, String(replacement));
      return value;
    },
    get: (key: string | string[], params?: Record<string, unknown>) =>
      of(Array.isArray(key) ? key.map((item) => translate.instant(item, params)) : translate.instant(key, params)),
  };
  const media = {
    isDarkModeSignal: signal(false),
    toggleClass: (
      component: ElementRef<HTMLElement> | HTMLElement | unknown[],
      className: string,
      enabled: boolean
    ) => {
      for (const value of Array.isArray(component) ? component : [component]) {
        const element = (value as ElementRef<HTMLElement>)?.nativeElement ?? value;
        if (element instanceof HTMLElement) element.classList.toggle(className, enabled);
      }
    },
  };
  TestBed.configureTestingModule({
    imports: [DcfSprintSelectorComponent],
    providers: [
      provideRouter([]),
      { provide: TranslateService, useValue: translate },
      { provide: NgxMediaService, useValue: media },
    ],
  });
  const fixture = TestBed.createComponent(DcfSprintSelectorComponent);
  fixture.componentRef.setInput('sprints', sprints);
  fixture.componentRef.setInput('uid', 'selector-uid');
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return fixture;
}

function nativeSelect(fixture: ComponentFixture<DcfSprintSelectorComponent>): HTMLElement {
  const element = fixture.nativeElement.querySelector('ngx-decaf-select [role="combobox"]');
  if (!element) throw new Error('ngx-decaf-select did not render its control');
  return element as HTMLElement;
}

/** Opens the combobox and clicks the option row at `index` (0 = first sprint). */
function chooseOption(fixture: ComponentFixture<DcfSprintSelectorComponent>, index: number): void {
  nativeSelect(fixture).click();
  fixture.detectChanges();
  (fixture.nativeElement.querySelectorAll('ngx-decaf-select [role="option"]')[index] as HTMLElement).click();
  fixture.detectChanges();
}

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');

function resolvedFocusOutlines(element: HTMLElement): Array<{ style: string; width: number; selector: string }> {
  return Array.from(element.classList)
    .filter((name) => /^focus-visible:outline-\d+$/.test(name))
    .map((utility) => {
      const selector = `.${utility.replaceAll(':', '\\:')}`;
      const start = coreCss.indexOf(selector);
      if (start < 0) throw new Error(`Missing compiled utility ${utility}`);
      const end = coreCss.indexOf('}', start);
      const rule = coreCss.slice(start, end + 1);
      const width = Number(rule.match(/outline-width:(\d+)px/)?.[1]);
      return {
        style: rule.includes('outline-style:var(--tw-outline-style)') ? 'solid' : 'none',
        width,
        selector: rule,
      };
    });
}

describe('DcfSprintSelectorComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    const inputs: Array<keyof DcfSprintSelectorComponent> = [
      'sprints',
      'selectedSprintId',
      'label',
      'placeholder',
      'disabled',
      'loading',
      'instanceId',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ];
    for (const name of inputs) expect(isSignal(component[name]), `${String(name)} is a signal`).toBe(true);
    expect(component.sprintSelectedEvent).toEqual(expect.objectContaining({ subscribe: expect.any(Function) }));
    const output: OutputRef<SprintSelectionEvent> = component.sprintSelectedEvent;
    expect(output.subscribe).toEqual(expect.any(Function));
  });

  it('prefixes template ids with instanceId when set and with uid otherwise', () => {
    const fixture = render();
    expect(nativeSelect(fixture).id).toBe('selector-uid-select');
    fixture.componentRef.setInput('instanceId', 'provided-id');
    fixture.detectChanges();
    expect(nativeSelect(fixture).id).toBe('provided-id-select');
  });

  it('emits sprintSelected with the chosen sprint id and with null for the placeholder', () => {
    const fixture = render();
    const received: SprintSelectionEvent[] = [];
    fixture.componentInstance.sprintSelectedEvent.subscribe((event) => received.push(event));
    chooseOption(fixture, 1);
    expect(received).toEqual([{ sprintId: 'sprint-2' }]);
    fixture.componentInstance.handleSelection('');
    expect(received).toEqual([{ sprintId: 'sprint-2' }, { sprintId: null }]);
  });

  it('keeps showing selectedSprintId until the host changes it', () => {
    const fixture = render({ selectedSprintId: 'sprint-1' });
    const select = nativeSelect(fixture);
    expect(select.textContent).toContain('Sprint One');
    chooseOption(fixture, 1);
    expect(select.textContent).toContain('Sprint One');
    fixture.componentRef.setInput('selectedSprintId', 'sprint-2');
    fixture.detectChanges();
    expect(select.textContent).toContain('Sprint Two');
  });

  it('disables the control while loading or disabled', () => {
    const fixture = render({ loading: true });
    expect(nativeSelect(fixture).getAttribute('aria-disabled')).toBe('true');
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(nativeSelect(fixture).getAttribute('aria-disabled')).toBe('true');
  });

  it('keeps disabled and loading writable so a host handler can drive them', () => {
    const fixture = render();
    const component = fixture.componentInstance;
    const disabled = component.disabled as unknown as { set(value: boolean): void };
    const loading = component.loading as unknown as { set(value: boolean): void };
    disabled.set(true);
    fixture.detectChanges();
    expect(nativeSelect(fixture).getAttribute('aria-disabled')).toBe('true');
    disabled.set(false);
    loading.set(true);
    fixture.detectChanges();
    expect(nativeSelect(fixture).getAttribute('aria-disabled')).toBe('true');
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(status.textContent).toContain('Catalog loading status');
    expect(status.getAttribute('aria-live')).toBe('polite');
  });

  it('shows the loading status and the no-sprints status and references them from the control', () => {
    const fixture = render({ loading: true });
    const control = nativeSelect(fixture);
    const loading = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(loading.textContent).toContain('Catalog loading status');
    expect(loading.getAttribute('aria-live')).toBe('polite');
    expect(control.getAttribute('aria-describedby')).toBe(loading.id);
    fixture.componentRef.setInput('loading', false);
    fixture.componentRef.setInput('sprints', []);
    fixture.detectChanges();
    const empty = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(empty.textContent).toContain('Catalog empty status');
    expect(control.getAttribute('aria-describedby')).toBe(empty.id);
  });

  it('i18n > shows the translated defaults and status texts from a catalog that differs from the literals', () => {
    const fixture = render({ loading: true });
    expect(fixture.nativeElement.querySelector('label')?.textContent).toContain('Catalog sprint label');
    expect(nativeSelect(fixture).textContent).toContain('Catalog placeholder');
    expect(fixture.nativeElement.textContent).toContain('Catalog loading status');
    fixture.componentRef.setInput('label', 'Custom sprint selector');
    fixture.componentRef.setInput('placeholder', 'Choose this sprint');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('label')?.textContent).toContain('Custom sprint selector');
    expect(nativeSelect(fixture).textContent).toContain('Choose this sprint');
  });

  it('renders ngx-decaf-select with the sprints as options', () => {
    const fixture = render();
    expect(fixture.nativeElement.querySelector('ngx-decaf-select')).toBeTruthy();
    nativeSelect(fixture).click();
    fixture.detectChanges();
    expect(
      Array.from(fixture.nativeElement.querySelectorAll('ngx-decaf-select [role="option"]')).map((option) =>
        (option as HTMLElement).textContent?.trim()
      )
    ).toEqual(['Sprint One', 'Sprint Two']);
  });

  it('receives the dark palette class from NgxMediaService', () => {
    const fixture = render();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
  });

  it('ignores the media service color scheme when enableDarkMode is false', () => {
    const fixture = render({ enableDarkMode: false });
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders every theme slot', () => {
    const fixture = render({ loading: true });
    const root = fixture.nativeElement as HTMLElement;
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
    for (const slot of Object.values(sprintSelectorTheme)) {
      const tokens = slot.split(/\s+/).filter(Boolean);
      const found = Array.from(root.querySelectorAll<HTMLElement>('*')).some((element) =>
        tokens.every((token) => element.classList.contains(token))
      );
      expect(found, slot).toBe(true);
    }
    const selectDebug = fixture.debugElement.query(By.directive(DcfSelectComponent));
    expect(selectDebug.componentInstance).toBeInstanceOf(DcfSelectComponent);
  });

  it('applies the control slot to the select control and not to its label', () => {
    const fixture = render();
    const wrapper = fixture.nativeElement.querySelector('.dcf-sprint-selector__control') as HTMLElement;
    const label = fixture.nativeElement.querySelector('label') as HTMLElement;
    const tokens = sprintSelectorTheme.control.split(/\s+/).filter(Boolean);

    expect(tokens.every((token) => wrapper.classList.contains(token))).toBe(true);
    expect(wrapper.querySelector('ngx-decaf-select [role="combobox"]')).toBeTruthy();
    expect(tokens.some((token) => label.classList.contains(token))).toBe(false);
  });

  it('accessibility contract > resolves one visible keyboard focus indicator on the select control only', () => {
    const fixture = render();
    const control = nativeSelect(fixture);
    const wrapper = fixture.nativeElement.querySelector('.dcf-sprint-selector__control') as HTMLElement;
    control.focus();
    // Text-like field indicator (TICKET-10-12-2026-01): strong focus border + ring glow;
    // focus:outline-hidden keeps a transparent outline for forced-colors only.
    expect(control.classList.contains('focus:outline-hidden')).toBe(true);
    expect(control.classList.contains('focus:border-primary-500')).toBe(true);
    expect(control.classList.contains('dark:focus:border-primary-300')).toBe(true);
    expect(control.classList.contains('focus:ring-3')).toBe(true);
    // No visible outline: reintroducing one would draw a second indicator next to the border.
    expect(resolvedFocusOutlines(control)).toHaveLength(0);
    expect(resolvedFocusOutlines(wrapper)).toHaveLength(0);
  });

  it('accessibility contract > associates the visible label with the control and describes it by the status without a dangling id', () => {
    const fixture = render({ loading: true });
    const control = nativeSelect(fixture);
    const label = fixture.nativeElement.querySelector(`label[for="${control.id}"]`);
    expect(label?.textContent).toContain('Catalog sprint label');
    const describedBy = control.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(fixture.nativeElement.querySelector(`#${describedBy}`)).toBeTruthy();
  });

  it('accessibility contract > exposes the loading text as a polite status', () => {
    const fixture = render({ loading: true });
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(status.textContent).toContain('Catalog loading status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(nativeSelect(fixture).getAttribute('aria-disabled')).toBe('true');
  });

  it('accessibility contract > removes aria-describedby when the status text goes away', () => {
    const fixture = render({ loading: true });
    const control = nativeSelect(fixture);
    expect(control.getAttribute('aria-describedby')).toBeTruthy();

    fixture.componentRef.setInput('loading', false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="status"]')).toBeNull();
    expect(control.hasAttribute('aria-describedby')).toBe(false);
  });
});
