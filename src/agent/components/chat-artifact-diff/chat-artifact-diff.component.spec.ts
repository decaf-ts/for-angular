import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, DcfButtonComponent, DcfEmptyStateComponent, NgxMediaService } from '@decaf-ts/for-angular';
import { firstValueFrom } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  DcfChatArtifactDiffComponent,
  diffAgentChatArtifactText,
  hasAgentChatArtifactChanges,
} from './chat-artifact-diff.component';
import { chatArtifactDiffTheme } from './theme';
import '../../../assets/core.css';

const labels: Record<string, string> = {
  'component.agent.artifact_diff.label': 'Artifact changes',
  'component.agent.artifact_diff.caption': 'Previous vs current',
  'component.agent.artifact_diff.added': 'Added lines',
  'component.agent.artifact_diff.removed': 'Removed lines',
  'component.agent.artifact_diff.mode': 'Diff display mode',
  'component.agent.artifact_diff.side_by_side': 'Side-by-side',
  'component.agent.artifact_diff.inline': 'Inline',
  'component.agent.artifact_diff.no_changes': 'No changes',
  'component.agent.artifact_diff.added_line': 'Added line',
  'component.agent.artifact_diff.removed_line': 'Removed line',
  'component.agent.artifact_diff.previous': 'Previous',
  'component.agent.artifact_diff.current': 'Current',
};
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');

async function mount(inputs: Record<string, unknown> = {}): Promise<ComponentFixture<DcfChatArtifactDiffComponent>> {
  TestBed.resetTestingModule();
  await TestBed.configureTestingModule({
    imports: [DcfChatArtifactDiffComponent, TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      {
        provide: NgxMediaService,
        useValue: {
          isDarkModeSignal: signal(false),
          toggleClass: (element: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
            element.nativeElement.classList.toggle(name, enabled),
        },
      },
    ],
  }).compileComponents();
  const translate = TestBed.inject(TranslateService);
  translate.setTranslation('en', labels);
  await firstValueFrom(translate.use('en'));
  const fixture = TestBed.createComponent(DcfChatArtifactDiffComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}
function element(fixture: ComponentFixture<DcfChatArtifactDiffComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}
function expectSlot(root: HTMLElement, classes: string, slot: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((node) =>
      tokens.every((token) => node.classList.contains(token))
    ),
    slot
  ).toBe(true);
}

describe('DcfChatArtifactDiffComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', async () => {
    const c = (await mount()).componentInstance;
    for (const key of [
      'previous',
      'current',
      'mode',
      'showToggle',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[key as keyof typeof c])).toBe(true);
    expect(typeof c.modeChange.subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', async () => {
    const fixture = await mount({ className: 'caller-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatArtifactDiffTheme.root);
    expect(element(fixture).querySelector('section')?.classList.contains('caller-width')).toBe(true);
  });
  it('renders every theme slot and every union key with its fallback', async () => {
    const fixture = await mount({
      previous: 'same\nold1\nold2\nmiddle\nold3\nend',
      current: 'same\nnew1\nmiddle\nnew2\nnew3\nend',
    });
    const root = element(fixture);
    for (const key of [
      'root',
      'header',
      'caption',
      'stats',
      'stat',
      'statAdded',
      'statRemoved',
      'modes',
      'mode',
      'text',
      'side',
      'sideHeader',
      'sideRow',
      'sideCell',
      'sideCellPrevious',
      'sideCellCurrent',
    ] as const)
      expectSlot(root, chatArtifactDiffTheme[key], key);
    expectSlot(root, chatArtifactDiffTheme.sideCellEmpty, 'sideCellEmpty');
    for (const kind of ['equal', 'changed', 'removed', 'added'] as const) {
      expect(root.querySelector(`[data-kind="${kind}"]`)).toBeTruthy();
      expect(
        chatArtifactDiffTheme.lineState[kind]
          .split(/\s+/)
          .every((token) => root.querySelector(`[data-kind="${kind}"]`)?.classList.contains(token))
      ).toBe(true);
    }
    fixture.componentRef.setInput('mode', 'inline');
    fixture.detectChanges();
    for (const key of ['inline', 'line', 'number', 'sign', 'sr'] as const)
      expectSlot(element(fixture), chatArtifactDiffTheme[key], key);
    fixture.componentRef.setInput('previous', 'same');
    fixture.componentRef.setInput('current', 'same');
    fixture.detectChanges();
    expectSlot(element(fixture), chatArtifactDiffTheme.empty, 'no changes fallback');
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', async () => {
    const fixture = await mount({ previous: 'before', current: 'after' });
    const active = element(fixture).querySelector('.dcf-agent-artifact-diff__mode--active') as HTMLElement;
    const inactive = element(fixture).querySelector('.dcf-agent-artifact-diff__mode--inactive') as HTMLElement;
    expect(active.classList.contains('bg-primary-600')).toBe(true);
    expect(active.classList.contains('bg-transparent')).toBe(false);
    expect(inactive.classList.contains('bg-transparent')).toBe(true);
    expect(chatArtifactDiffTheme.mode).not.toMatch(/\bbg-(?:primary-600|transparent)\b/);
    expect(coreCss.match(/\.flex\{([^}]+)\}/)?.[1]).toContain('display:flex');
    expect(chatArtifactDiffTheme.mode).toContain('focus-visible:outline-2');
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', async () => {
    const fixture = await mount();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
  it('renders library components for every control and state', async () => {
    const fixture = await mount({ previous: 'before', current: 'after' });
    expect(element(fixture).querySelectorAll('ngx-decaf-button')).toHaveLength(2);
    expect(fixture.debugElement.queryAll(By.directive(DcfButtonComponent))).toHaveLength(2);
    expect(element(fixture).querySelectorAll('button')).toHaveLength(2);
    fixture.componentRef.setInput('showToggle', false);
    fixture.detectChanges();
    expect(element(fixture).querySelectorAll('ngx-decaf-button')).toHaveLength(0);
    const unchanged = await mount({ previous: 'same', current: 'same' });
    expect(unchanged.debugElement.query(By.directive(DcfEmptyStateComponent))).toBeTruthy();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', async () => {
    const fixture = await mount({ previous: 'before', current: 'after' });
    const root = element(fixture);
    expect(root.querySelector('section')?.getAttribute('aria-label')).toBe(
      labels['component.agent.artifact_diff.label']
    );
    expect(root.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      labels['component.agent.artifact_diff.mode']
    );
    expect(root.querySelector('[aria-label="Added lines: 1"]')).toBeTruthy();
    expect(root.querySelector('ngx-decaf-button button')?.getAttribute('aria-pressed')).toBe('true');
    fixture.componentRef.setInput('showToggle', false);
    fixture.detectChanges();
    expect(root.querySelector('[role="group"]')).toBeNull();
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', async () => {
    const fixture = await mount({ previous: 'a', current: 'b' });
    for (const button of Array.from(element(fixture).querySelectorAll('ngx-decaf-button button'))) {
      expect(button.classList.contains('focus-visible:outline-2')).toBe(true);
      expect(button.classList.contains('min-h-11')).toBe(true);
      expect(button.classList.contains('min-w-11')).toBe(true);
    }
    expect(coreCss.match(/focus-visible\\:outline-2[^}]*\{([^}]+)\}/)?.[1]).toContain('outline-width:2px');
  });

  it('returns no rows for two empty texts', () => {
    expect(diffAgentChatArtifactText('', '')).toEqual([]);
    expect(hasAgentChatArtifactChanges([])).toBe(false);
  });
  it('keeps identical lines as equal rows with both line numbers', () => {
    const rows = diffAgentChatArtifactText('alpha\nbeta', 'alpha\nbeta');
    expect(rows).toEqual([
      { kind: 'equal', previous: { number: 1, text: 'alpha' }, current: { number: 1, text: 'alpha' } },
      { kind: 'equal', previous: { number: 2, text: 'beta' }, current: { number: 2, text: 'beta' } },
    ]);
    expect(hasAgentChatArtifactChanges(rows)).toBe(false);
  });
  it('pairs a replaced line as a changed row', () => {
    const rows = diffAgentChatArtifactText('alpha\nbeta', 'alpha\nBETA');
    expect(rows).toHaveLength(2);
    expect(rows[1]).toEqual({
      kind: 'changed',
      previous: { number: 2, text: 'beta' },
      current: { number: 2, text: 'BETA' },
    });
    expect(hasAgentChatArtifactChanges(rows)).toBe(true);
  });
  it('detects pure additions and removals', () => {
    const added = diffAgentChatArtifactText('alpha', 'alpha\nbeta\ngamma');
    const removed = diffAgentChatArtifactText('alpha\nbeta\ngamma', 'alpha');
    expect(added.filter((row) => row.kind === 'added')).toHaveLength(2);
    expect(removed.filter((row) => row.kind === 'removed')).toHaveLength(2);
  });
  it('numbers lines independently on each side', () => {
    const rows = diffAgentChatArtifactText('a\nb\nc', 'x\na\nb\nc\ny');
    const added = rows.filter((row) => row.kind === 'added');
    expect(added.map((row) => row.current?.number)).toEqual([1, 5]);
    expect(rows[0].previous).toBeUndefined();
  });
  it('handles a non-trivial edit in the middle of the document', () => {
    const previous = ['header', 'one', 'two', 'three', 'footer'].join('\n');
    const current = ['header', 'one', 'TWO', 'three', 'footer', 'extra'].join('\n');
    const rows = diffAgentChatArtifactText(previous, current);
    expect(rows.filter((row) => row.kind === 'changed')).toHaveLength(1);
    expect(rows.filter((row) => row.kind === 'added')).toHaveLength(1);
    expect(rows.filter((row) => row.kind === 'equal')).toHaveLength(4);
  });
  it('renders a side-by-side diff by default with stats', async () => {
    const fixture = await mount({ previous: 'one\ntwo', current: 'one\nTWO\nthree' });
    const root = element(fixture);
    expect(root.querySelector('section')?.getAttribute('data-mode')).toBe('side-by-side');
    expect(root.querySelector('section')?.getAttribute('aria-label')).toBe('Artifact changes');
    expect(root.querySelectorAll('.dcf-agent-artifact-diff__side-row').length).toBe(3);
    expect(fixture.componentInstance.stats()).toEqual({ added: 2, removed: 1 });
    expect(root.querySelector('.dcf-agent-artifact-diff__stat--added')?.textContent).toContain('2');
    expect(root.querySelector('.dcf-agent-artifact-diff__stat--removed')?.textContent).toContain('1');
  });
  it('renders the no-changes state when content matches', async () => {
    const fixture = await mount({ previous: 'same', current: 'same' });
    expect(element(fixture).querySelector('.dcf-agent-artifact-diff__empty')?.textContent).toContain('No changes');
    expect(element(fixture).querySelector('.dcf-agent-artifact-diff__side')).toBeNull();
  });
  it('marks changed side cells with the row kind', async () => {
    const fixture = await mount({ previous: 'before', current: 'after' });
    const row = element(fixture).querySelector('.dcf-agent-artifact-diff__side-row') as HTMLElement;
    expect(row.getAttribute('data-kind')).toBe('changed');
    expect(row.querySelector('.dcf-agent-artifact-diff__side-cell--previous')?.textContent).toContain('before');
    expect(row.querySelector('.dcf-agent-artifact-diff__side-cell--current')?.textContent).toContain('after');
  });
  it('switches to inline mode when the mode toggle is clicked', async () => {
    const fixture = await mount({ previous: 'before', current: 'after' });
    const modes: string[] = [];
    fixture.componentInstance.modeChange.subscribe((mode) => modes.push(mode));
    (element(fixture).querySelectorAll('ngx-decaf-button button')[1] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(modes).toEqual(['inline']);
    expect(element(fixture).querySelector('section')?.getAttribute('data-mode')).toBe('inline');
    expect(element(fixture).querySelectorAll('.dcf-agent-artifact-diff__line').length).toBe(2);
    expect(element(fixture).querySelector('.dcf-agent-artifact-diff__line--removed')?.textContent).toContain('before');
    expect(element(fixture).querySelector('.dcf-agent-artifact-diff__line--added')?.textContent).toContain('after');
  });
  it('honours a controlled inline mode and hides the toggle when disabled', async () => {
    const fixture = await mount({ previous: 'a', current: 'b', mode: 'inline', showToggle: false });
    expect(element(fixture).querySelector('section')?.getAttribute('data-mode')).toBe('inline');
    expect(element(fixture).querySelector('.dcf-agent-artifact-diff__modes')).toBeNull();
  });
  it('renders screen-reader labels for added and removed lines', async () => {
    const fixture = await mount({ previous: 'a', current: 'b', mode: 'inline' });
    expect(element(fixture).querySelectorAll('.dcf-agent-artifact-diff__sr').length).toBe(2);
  });
});
