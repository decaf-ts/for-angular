/**
 * @module harness-ui/workflow/harness-block-palette/harness-block-palette.component.spec
 * @summary Unit and contract coverage for {@link HarnessBlockPalette}: the nine
 * `BLOCK_PALETTE` entries in order with their `data-block-*` attributes and
 * translated labels, the `add` emission, the labelled accessible list, the
 * `theme.ts` slots, the `IDecafComponent` surface and the dark palette reaction.
 */
import { ElementRef, isSignal, signal } from '@angular/core';
import type { WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BLOCK_PALETTE, HarnessBlockPalette, type BlockKind } from '@decaf-ts/for-angular/harness-ui';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import {
  expectNoAxeViolations,
  harnessRoot,
  harnessTestProviders,
  mountHarness,
  normalizeText,
} from '../../testing/harness-ui-testing';
import { harnessBlockPaletteTheme } from './theme';

function expectSlotRendered(fixture: ComponentFixture<HarnessBlockPalette>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(harnessRoot(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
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

describe('HarnessBlockPalette', () => {
  let fixture: ComponentFixture<HarnessBlockPalette>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessBlockPalette],
      providers: [mediaProvider(), ...harnessTestProviders(undefined as never)],
    });
    fixture = mountHarness(HarnessBlockPalette);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function byTestId<T extends HTMLElement = HTMLElement>(testId: string): T | null {
    return harnessRoot(fixture).querySelector(`[data-testid="${testId}"]`);
  }

  it('renders one button per palette block kind, labelled by class', () => {
    const root = harnessRoot(fixture);
    const buttons = Array.from(
      root.querySelectorAll('[data-testid^="block-palette-item-"]')
    ) as HTMLButtonElement[];

    expect(buttons).toHaveLength(BLOCK_PALETTE.length);
    expect(buttons.map((button) => button.dataset['blockKind'])).toEqual(BLOCK_PALETTE.map((entry) => entry.kind));
    expect(buttons.map((button) => button.dataset['blockClass'])).toEqual(BLOCK_PALETTE.map((entry) => entry.class));

    const llm = buttons.find((button) => button.dataset['blockKind'] === 'llm')!;
    expect(llm.getAttribute('data-testid')).toBe('block-palette-item-llm');
    expect(normalizeText(llm.textContent)).toContain('workflow.palette.llm.label');
    expect(normalizeText(llm.textContent)).toContain('harness.workflow.class.llm');
  });

  it('emits the clicked block kind', () => {
    const emitted: BlockKind[] = [];
    fixture.componentInstance.add.subscribe((kind) => emitted.push(kind));

    const root = harnessRoot(fixture);
    for (const kind of ['llm', 'human', 'branch'] as BlockKind[]) {
      (root.querySelector(`[data-block-kind="${kind}"]`) as HTMLButtonElement).click();
    }

    expect(emitted).toEqual(['llm', 'human', 'branch']);
  });

  it('exposes a labelled section and an accessible list', async () => {
    const root = harnessRoot(fixture);
    const section = byTestId('block-palette')!;

    expect(section.getAttribute('aria-label')).toBe('harness.workflow.palette.title');
    expect(section.querySelector('ul')?.getAttribute('role')).toBe('list');
    expect(section.querySelectorAll('h2')).toHaveLength(1);

    await expectNoAxeViolations(root);
  });

  it('declares the eight scalar theme slots and the three item classes', () => {
    expect(Object.keys(harnessBlockPaletteTheme).sort()).toEqual(
      [
        'blockClass',
        'description',
        'hint',
        'itemClass',
        'label',
        'list',
        'plus',
        'root',
        'title',
      ].sort()
    );
    expect(Object.keys(harnessBlockPaletteTheme.itemClass).sort()).toEqual([
      'control',
      'deterministic',
      'llm',
    ]);
  });

  it('renders every theme slot through the DOM', () => {
    for (const classes of [
      harnessBlockPaletteTheme.root,
      harnessBlockPaletteTheme.title,
      harnessBlockPaletteTheme.hint,
      harnessBlockPaletteTheme.list,
      harnessBlockPaletteTheme.label,
      harnessBlockPaletteTheme.plus,
      harnessBlockPaletteTheme.description,
      harnessBlockPaletteTheme.blockClass,
      ...Object.values(harnessBlockPaletteTheme.itemClass),
    ]) {
      expectSlotRendered(fixture, classes);
    }
  });

  it('exposes the IDecafComponent surface and joins caller classes on the root slot', () => {
    const component = fixture.componentInstance;
    expect(isSignal(component.className)).toBe(true);
    expect(isSignal(component.uid)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
    expect(isSignal(component.refreshing)).toBe(true);
    expect(isSignal(component.elementClass)).toBe(true);
    expect(component.uid()).toMatch(/^dcf-harness-block-palette-/);

    fixture.componentRef.setInput('className', 'caller-class');
    fixture.detectChanges();
    const root = byTestId('block-palette');
    expect(root?.classList.contains('caller-class')).toBe(true);
    expect(root?.classList.contains('dcf-harness-block-palette')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const host = harnessRoot(fixture);
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);

    mediaDark.set(true);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
