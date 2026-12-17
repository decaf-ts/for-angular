/**
 * @module harness-ui/chat/harness-decisions/harness-decisions.component.spec
 * @summary Unit and contract coverage for {@link HarnessDecisionsComponent}: the empty state,
 * the pending/settled card rules, the A/B/C badges, both outputs, every `theme.ts` slot and map
 * key through the DOM, the single-state cascade over the base slots (chosen surface and active
 * badge read from the compiled `src/assets/core.css`), the `IDecafComponent` surface and the
 * dark palette reaction.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';

import { NgxMediaService } from '@decaf-ts/for-angular';

import en from '../../../lib/i18n/data/en.json';
import { decision } from '../../evals/eval-fixtures';
import { HarnessDecisionsComponent } from './harness-decisions.component';
import type { HarnessDecision } from './harness-decisions.component';
import { harnessDecisionsTheme } from './theme';

/** Compiled library utilities the cascade proof reads (`npm run build:lib-css` output). */
const CORE_CSS = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');

/**
 * @description Compiled declaration of one Tailwind utility.
 * @summary Mirrors the repository cascade-proof pattern: find the utility selector in the
 * compiled `core.css` and return the requested property value.
 * @param {string} className - Utility class name (`dark:bg-primary-400`).
 * @param {string} property - CSS property to read (`background-color`).
 * @return {string} The compiled value, or an empty string when absent.
 */
function compiledUtilityValue(className: string, property: string): string {
  const selector = `.${className.replaceAll(':', '\\:')}`;
  const start = CORE_CSS.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className} in src/assets/core.css`);
  const end = CORE_CSS.indexOf('}', start);
  return CORE_CSS.slice(start, end + 1).match(new RegExp(`${property}:([^;}]+)`))?.[1] ?? '';
}

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang('en');
  translate.use('en');
  translate.setTranslation('en', en, true);
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<HarnessDecisionsComponent> {
  const fixture = TestBed.createComponent(HarnessDecisionsComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<HarnessDecisionsComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessDecisionsComponent>,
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

function expectSlotRendered(fixture: ComponentFixture<HarnessDecisionsComponent>, classes: string): void {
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

const PENDING = decision({
  id: 'decision-1',
  header: 'Target',
  question: 'Which environment should the harness target?',
});

const ALL_STATES: HarnessDecision[] = [
  PENDING,
  decision({
    id: 'decision-answered',
    question: 'Ship to production?',
    status: 'answered',
    chosen: 'Staging',
    decidedBy: 'mara',
    recommendation: undefined,
  }),
  decision({
    id: 'decision-approved',
    kind: 'approval',
    header: 'shell',
    question: 'Run npm run build?',
    status: 'approved',
    chosen: 'Staging',
    decidedBy: 'mara',
  }),
  decision({
    id: 'decision-rejected',
    question: 'Retry the run?',
    status: 'rejected',
    chosen: 'Production',
  }),
  decision({
    id: 'decision-cancelled',
    question: 'Cancel the run?',
    status: 'cancelled',
  }),
];

describe('HarnessDecisionsComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessDecisionsComponent],
      providers: [provideTranslateService(), mediaProvider()],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the empty state when there are no decisions', () => {
    const fixture = mount();

    expect(byTestId(fixture, 'chat-decisions')).not.toBeNull();
    expect(byTestId(fixture, 'chat-decisions-count')?.textContent).toContain('0');
    expect(byTestId(fixture, 'chat-decisions-empty')).not.toBeNull();
    expect(byTestId(fixture, 'chat-decisions-empty')?.textContent).toContain('No decisions for this session.');
  });

  it('renders a pending decision with options, consequences and the recommendation', () => {
    const fixture = mount({ decisions: [PENDING] });

    expect(byTestId(fixture, 'chat-decisions-count')?.textContent).toContain('1');
    const card = byTestId(fixture, 'chat-decision-decision-1');
    expect(card).not.toBeNull();
    expect(card?.getAttribute('data-status')).toBe('pending');
    expect(card?.textContent).toContain('Which environment should the harness target?');
    expect(card?.textContent).toContain('Target');
    expect(card?.textContent).toContain('Staging');
    expect(card?.textContent).toContain('Safe rehearsal target.');
    expect(card?.textContent).toContain('Production');
    expect(card?.textContent).toContain('~5 min');
    expect(card?.textContent).toContain('recommended');

    expect(byTestId(fixture, 'chat-decision-option-decision-1-0')).not.toBeNull();
    expect(byTestId(fixture, 'chat-decision-discuss-decision-1')).not.toBeNull();
    expectClasses(
      byTestId(fixture, 'chat-decision-option-decision-1-0'),
      harnessDecisionsTheme.optionRecommended
    );
    expectClasses(
      byTestId(fixture, 'chat-decision-option-index-decision-1-0'),
      harnessDecisionsTheme.optionIndexActive
    );
  });

  it('badges options with A/B/C in order', () => {
    const fixture = mount({
      decisions: [
        decision({
          id: 'decision-abc',
          question: 'Pick a lane',
          options: [
            { label: 'Alpha', consequence: 'First lane.' },
            { label: 'Beta', consequence: 'Second lane.' },
            { label: 'Gamma', consequence: 'Third lane.' },
          ],
          recommendation: undefined,
        }),
      ],
    });

    const badges = Array.from(
      root(fixture).querySelectorAll('[data-testid^="chat-decision-option-index-decision-abc-"]')
    ).map((node) => normalize(node.textContent));
    expect(badges).toEqual(['A', 'B', 'C']);
  });

  it('emits choose with the decision id and option label', () => {
    const fixture = mount({ decisions: [PENDING] });
    const chosen: { id: string; option: string }[] = [];
    fixture.componentInstance.choose.subscribe((event) => chosen.push(event));

    byTestId<HTMLButtonElement>(fixture, 'chat-decision-option-decision-1-1')?.click();

    expect(chosen).toEqual([{ id: 'decision-1', option: 'Production' }]);
  });

  it('emits discuss with the decision id', () => {
    const fixture = mount({ decisions: [PENDING] });
    const discussed: string[] = [];
    fixture.componentInstance.discuss.subscribe((id) => discussed.push(id));

    byTestId<HTMLButtonElement>(fixture, 'chat-decision-discuss-decision-1')?.click();

    expect(discussed).toEqual(['decision-1']);
  });

  it('renders settled decisions read-only with the chosen option', () => {
    const answered = decision({
      id: 'decision-2',
      question: 'Ship to production?',
      status: 'answered',
      chosen: 'Staging',
      decidedBy: 'mara',
      recommendation: undefined,
    });
    const approved = decision({
      id: 'decision-3',
      kind: 'approval',
      header: 'shell',
      question: 'Run npm run build?',
      status: 'approved',
      chosen: 'Approve',
      decidedBy: 'mara',
    });
    const fixture = mount({ decisions: [answered, approved] });

    expectClasses(byTestId(fixture, 'chat-decision-decision-2'), harnessDecisionsTheme.card);
    expectClasses(byTestId(fixture, 'chat-decision-decision-2'), harnessDecisionsTheme.accent.answered);
    expect(byTestId(fixture, 'chat-decision-decision-2')?.textContent).toContain('Chosen');
    expect(byTestId(fixture, 'chat-decision-chosen-decision-2')?.textContent).toContain('Staging');
    expect(byTestId(fixture, 'chat-decision-chosen-decision-2')?.textContent).toContain('mara');
    expect(byTestId<HTMLButtonElement>(fixture, 'chat-decision-option-decision-2-0')?.disabled).toBe(true);
    expect(byTestId(fixture, 'chat-decision-discuss-decision-2')).toBeNull();

    expectClasses(byTestId(fixture, 'chat-decision-status-decision-2'), harnessDecisionsTheme.status);
    expectClasses(byTestId(fixture, 'chat-decision-status-decision-2'), harnessDecisionsTheme.statusTone.pass);
    expectClasses(byTestId(fixture, 'chat-decision-status-decision-3'), harnessDecisionsTheme.statusTone.pass);
    expect(normalize(byTestId(fixture, 'chat-decision-decision-3')?.textContent)).toContain('approval');
  });

  it('styles rejected and cancelled decisions as failed', () => {
    const fixture = mount({
      decisions: [
        decision({
          id: 'decision-4',
          question: 'Retry the run?',
          status: 'rejected',
          chosen: 'Production',
        }),
        decision({
          id: 'decision-5',
          question: 'Cancel the run?',
          status: 'cancelled',
        }),
      ],
    });

    for (const id of ['decision-4', 'decision-5']) {
      expectClasses(byTestId(fixture, `chat-decision-status-${id}`), harnessDecisionsTheme.statusTone.fail);
    }
    expectClasses(byTestId(fixture, 'chat-decision-decision-4'), harnessDecisionsTheme.accent.rejected);
    expectClasses(byTestId(fixture, 'chat-decision-decision-5'), harnessDecisionsTheme.accent.cancelled);
  });

  it('renders every theme slot and map key through the DOM from the theme constant', () => {
    expect(Object.keys(harnessDecisionsTheme).sort()).toEqual(
      [
        'accent',
        'actions',
        'button',
        'card',
        'cardHead',
        'chosen',
        'chosenBy',
        'consequence',
        'count',
        'empty',
        'estimate',
        'header',
        'headerText',
        'kind',
        'kindTone',
        'option',
        'optionChosen',
        'optionContent',
        'optionIndex',
        'optionIndexActive',
        'optionLabel',
        'optionRecommended',
        'options',
        'question',
        'recommendation',
        'root',
        'status',
        'statusTone',
        'title',
      ].sort()
    );
    expect(Object.keys(harnessDecisionsTheme.kindTone).sort()).toEqual(['approval', 'question']);
    expect(Object.keys(harnessDecisionsTheme.statusTone).sort()).toEqual(['fail', 'pass']);
    expect(Object.keys(harnessDecisionsTheme.accent).sort()).toEqual([
      'answered',
      'approved',
      'cancelled',
      'pending',
      'rejected',
    ]);

    const empty = mount();
    expectSlotRendered(empty, harnessDecisionsTheme.empty);

    const fixture = mount({ decisions: ALL_STATES });
    const slots = [
      harnessDecisionsTheme.root,
      harnessDecisionsTheme.header,
      harnessDecisionsTheme.title,
      harnessDecisionsTheme.count,
      harnessDecisionsTheme.card,
      harnessDecisionsTheme.cardHead,
      harnessDecisionsTheme.kind,
      harnessDecisionsTheme.kindTone.question,
      harnessDecisionsTheme.kindTone.approval,
      harnessDecisionsTheme.headerText,
      harnessDecisionsTheme.status,
      harnessDecisionsTheme.statusTone.pass,
      harnessDecisionsTheme.statusTone.fail,
      harnessDecisionsTheme.accent.pending,
      harnessDecisionsTheme.accent.answered,
      harnessDecisionsTheme.accent.approved,
      harnessDecisionsTheme.accent.rejected,
      harnessDecisionsTheme.accent.cancelled,
      harnessDecisionsTheme.question,
      harnessDecisionsTheme.options,
      harnessDecisionsTheme.option,
      harnessDecisionsTheme.optionChosen,
      harnessDecisionsTheme.optionRecommended,
      harnessDecisionsTheme.optionIndex,
      harnessDecisionsTheme.optionIndexActive,
      harnessDecisionsTheme.optionContent,
      harnessDecisionsTheme.optionLabel,
      harnessDecisionsTheme.recommendation,
      harnessDecisionsTheme.consequence,
      harnessDecisionsTheme.estimate,
      harnessDecisionsTheme.actions,
      harnessDecisionsTheme.button,
      harnessDecisionsTheme.chosen,
      harnessDecisionsTheme.chosenBy,
    ];

    for (const classes of slots) expectSlotRendered(fixture, classes);
  });

  it('keeps one state class over its base slot in the cascade with core.css loaded', () => {
    const fixture = mount({ decisions: ALL_STATES });

    const chosen = byTestId(fixture, 'chat-decision-option-decision-answered-0');
    const plain = byTestId(fixture, 'chat-decision-option-decision-1-1');
    expect(chosen?.classList.contains('bg-success-50')).toBe(true);
    expect(chosen?.classList.contains('bg-transparent')).toBe(false);
    expect(plain?.classList.contains('bg-transparent')).toBe(true);
    expect(plain?.classList.contains('bg-success-50')).toBe(false);
    expect(compiledUtilityValue('bg-success-50', 'background-color')).not.toBe('');
    expect(compiledUtilityValue('bg-transparent', 'background-color')).not.toBe('');

    const activeBadge = byTestId(fixture, 'chat-decision-option-index-decision-answered-0');
    const baseBadge = byTestId(fixture, 'chat-decision-option-index-decision-1-1');
    for (const active of ['bg-primary-500', 'text-white', 'dark:bg-primary-400', 'dark:text-gray-900']) {
      expect(activeBadge?.classList.contains(active), `active badge class ${active}`).toBe(true);
    }
    for (const base of ['bg-gray-100', 'dark:bg-white/10', 'text-gray-500', 'dark:text-gray-400']) {
      expect(activeBadge?.classList.contains(base), `active badge must not stack ${base}`).toBe(false);
      expect(baseBadge?.classList.contains(base), `base badge class ${base}`).toBe(true);
    }
    expect(compiledUtilityValue('bg-primary-500', 'background-color')).not.toBe('');
    expect(compiledUtilityValue('dark:bg-primary-400', 'background-color')).not.toBe('');
    expect(compiledUtilityValue('text-white', 'color')).not.toBe('');
    expect(compiledUtilityValue('dark:text-gray-900', 'color')).not.toBe('');
  });

  it('implements IDecafComponent, keeps the selector and exposes both outputs', () => {
    const fixture = mount({ decisions: [PENDING], className: 'caller-class' });
    const component = fixture.componentInstance;
    for (const name of ['className', 'uid', 'locale', 'refreshing', 'enableDarkMode'] as const) {
      expect(isSignal(component[name])).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-decisions-/);
    expect(component.elementClass()).toContain('dcf-harness-decisions');
    expect(component.elementClass()).toContain('caller-class');
    expect(byTestId(fixture, 'chat-decisions')!.classList.contains('caller-class')).toBe(true);

    const metadata = (
      HarnessDecisionsComponent as unknown as {
        ɵcmp: { selectors: string[][]; outputs: Record<string, string> };
      }
    ).ɵcmp;
    expect(metadata.selectors).toEqual([['ngx-decaf-harness-decisions']]);
    expect(Object.keys(metadata.outputs)).toEqual(
      expect.arrayContaining(['choose', 'discuss', 'localeChange', 'refreshingChange'])
    );
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount({ decisions: [PENDING] });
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
