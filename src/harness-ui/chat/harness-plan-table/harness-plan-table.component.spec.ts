/**
 * @module harness-ui/chat/harness-plan-table/harness-plan-table.component.spec
 * @summary Unit and contract coverage for {@link HarnessPlanTableComponent}: the honest empty
 * state, the ordered numbered rows with their statuses, the state tones, every `theme.ts` slot
 * and `stateTone` key through the DOM, the `IDecafComponent` surface and the dark palette
 * reaction.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';

import { NgxMediaService } from '@decaf-ts/for-angular';

import en from '../../../lib/i18n/data/en.json';
import { HarnessPlanTableComponent } from './harness-plan-table.component';
import type { HarnessPlanStep } from './harness-plan-table.component';
import { harnessPlanTableTheme } from './theme';

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang('en');
  translate.use('en');
  translate.setTranslation('en', en, true);
}

function mount(steps: HarnessPlanStep[] = []): ComponentFixture<HarnessPlanTableComponent> {
  const fixture = TestBed.createComponent(HarnessPlanTableComponent);
  fixture.componentRef.setInput('steps', steps);
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessPlanTableComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessPlanTableComponent>,
  testId: string
): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function expectClasses(node: HTMLElement | null, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(node, `element carrying classes: ${classes}`).toBeTruthy();
  for (const token of tokens) expect(node!.classList.contains(token), `class token: ${token}`).toBe(true);
}

function expectSlotRendered(fixture: ComponentFixture<HarnessPlanTableComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(root(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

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

const STEPS: HarnessPlanStep[] = [
  { id: 'plan-0', label: 'Inspect the workspace', status: 'completed' },
  { id: 'plan-1', label: 'Apply the patch', status: 'in_progress' },
  { id: 'plan-2', label: 'Run the checks', status: 'pending' },
];

describe('HarnessPlanTableComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessPlanTableComponent],
      providers: [provideTranslateService(), mediaProvider()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders an honest empty state when there is no plan', () => {
    const fixture = mount();

    expect(byTestId(fixture, 'chat-plan-table')).not.toBeNull();
    expect(byTestId(fixture, 'chat-plan-count')?.textContent).toContain('0');
    expect(byTestId(fixture, 'chat-plan-empty')?.textContent).toContain('No plan for this session yet.');
    expect(byTestId(fixture, 'chat-plan-step-0')).toBeNull();
    expect(root(fixture).querySelector('table')).toBeNull();
    expectClasses(byTestId(fixture, 'chat-plan-empty'), harnessPlanTableTheme.empty);
  });

  it('renders the prioritized steps with their status', () => {
    const fixture = mount(STEPS);

    expect(byTestId(fixture, 'chat-plan-count')?.textContent).toContain('3');
    expect(byTestId(fixture, 'chat-plan-empty')).toBeNull();

    const rows = [0, 1, 2].map((index) => byTestId(fixture, `chat-plan-step-${index}`));
    expect(rows.map((row) => row?.getAttribute('data-status'))).toEqual(['completed', 'in_progress', 'pending']);
    expect(normalize(rows[0]?.textContent)).toContain('Inspect the workspace');
    expect(normalize(rows[0]?.textContent)).toContain('done');
    expect(normalize(rows[1]?.textContent)).toContain('Apply the patch');
    expect(normalize(rows[1]?.textContent)).toContain('running');
    expect(normalize(rows[2]?.textContent)).toContain('Run the checks');
    expect(normalize(rows[2]?.textContent)).toContain('queued');

    const headers = Array.from(root(fixture).querySelectorAll('th'));
    expect(headers.map((header) => header.getAttribute('scope'))).toEqual(['col', 'col', 'col']);
    expect(headers[1]?.textContent).toContain('Step');
    expect(headers[2]?.textContent).toContain('State');
  });

  it("renders each step's treating state class from its status", () => {
    const fixture = mount(STEPS);

    expectClasses(byTestId(fixture, 'chat-plan-state-0'), harnessPlanTableTheme.stateTone.completed);
    expectClasses(byTestId(fixture, 'chat-plan-state-1'), harnessPlanTableTheme.stateTone.in_progress);
    expectClasses(byTestId(fixture, 'chat-plan-state-2'), harnessPlanTableTheme.stateTone.pending);
  });

  it('renders every theme slot and stateTone key through the DOM from the theme constant', () => {
    expect(Object.keys(harnessPlanTableTheme).sort()).toEqual(
      [
        'cell',
        'columnHeader',
        'columnNumber',
        'columnState',
        'count',
        'empty',
        'header',
        'icon',
        'label',
        'number',
        'root',
        'row',
        'state',
        'stateTone',
        'table',
        'title',
      ].sort()
    );
    expect(Object.keys(harnessPlanTableTheme.stateTone).sort()).toEqual(['completed', 'in_progress', 'pending']);

    const empty = mount();
    expectSlotRendered(empty, harnessPlanTableTheme.empty);

    const fixture = mount(STEPS);
    const slots = [
      harnessPlanTableTheme.root,
      harnessPlanTableTheme.header,
      harnessPlanTableTheme.icon,
      harnessPlanTableTheme.title,
      harnessPlanTableTheme.count,
      harnessPlanTableTheme.table,
      harnessPlanTableTheme.columnHeader,
      harnessPlanTableTheme.columnNumber,
      harnessPlanTableTheme.columnState,
      harnessPlanTableTheme.number,
      harnessPlanTableTheme.label,
      harnessPlanTableTheme.state,
      harnessPlanTableTheme.stateTone.pending,
      harnessPlanTableTheme.stateTone.in_progress,
      harnessPlanTableTheme.stateTone.completed,
      harnessPlanTableTheme.row,
      harnessPlanTableTheme.cell,
    ];

    for (const classes of slots) expectSlotRendered(fixture, classes);
  });

  it('implements IDecafComponent and keeps the selector without outputs', () => {
    const fixture = mount(STEPS);
    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    const component = fixture.componentInstance;
    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name])).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-plan-table-/);
    expect(component.elementClass()).toContain('dcf-harness-plan-table');
    expect(component.elementClass()).toContain('caller-class');
    expect(byTestId(fixture, 'chat-plan-table')!.classList.contains('caller-class')).toBe(true);

    const metadata = (
      HarnessPlanTableComponent as unknown as {
        ɵcmp: { selectors: string[][]; outputs: Record<string, string> };
      }
    ).ɵcmp;
    expect(metadata.selectors).toEqual([['ngx-decaf-harness-plan-table']]);
    expect(Object.keys(metadata.outputs).sort()).toEqual(['localeChange', 'refreshingChange']);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount(STEPS);
    const host = root(fixture);

    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains('dcf-palette-dark')).toBe(false);
  });
});
