import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { UIKeys } from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { DcfEmptyStateComponent } from '../empty-state/empty-state.component';
import { DcfColComponent } from './col/col.component';
import { DcfFlexComponent } from './flex/flex.component';
import { DcfGridComponent } from './grid/grid.component';
import { DcfLayoutComponent } from './layout.component';
import { resolveFlexWidth, resolveGridWidth } from './layout.helpers';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

function child(row: number, col?: number | string, hidden?: string[]): Record<string, unknown> {
  return { tag: 'ngx-decaf-empty-state', props: { row, col, hidden, title: `row-${row}` } };
}

function titledChild(title: string, props: Record<string, unknown> = {}): Record<string, unknown> {
  return { tag: 'ngx-decaf-empty-state', props: { title, ...props } };
}

function rowTitles(row: Element): string[] {
  return Array.from(row.querySelectorAll('ngx-decaf-card-title')).map((title) => title.textContent?.trim() ?? '');
}

async function render(inputs: Record<string, unknown>): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(DcfLayoutComponent);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  return fixture.nativeElement;
}

describe('DcfLayoutComponent', () => {
  beforeEach(async () => {
    NgxRenderingEngine.registerComponent('ngx-decaf-empty-state', DcfEmptyStateComponent, true);
    await TestBed.configureTestingModule({
      imports: [DcfLayoutComponent, DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('keeps the margin a rendered component declares on its own root element (no global reset)', async () => {
    const style = document.createElement('style');
    style.textContent = '.dcf-spinner-container { margin-bottom: 32px; }';
    document.head.appendChild(style);
    try {
      const root = await render({ rows: 1, children: [child(1, 1), child(1, 1)] });
      const wrappers = Array.from(root.querySelectorAll('ngx-decaf-renderer > ngx-decaf-empty-state > div'));
      expect(wrappers.length).toBe(2);
      for (const wrapper of wrappers) expect(getComputedStyle(wrapper).marginBottom).toBe('32px');
    } finally {
      style.remove();
    }
  });

  it('C12: groups children into ordered row containers and renderer cols', async () => {
    const root = await render({ rows: 2, children: [child(1, 1), child(2, 1), child(1, 1)] });
    const rows = root.querySelectorAll('ngx-decaf-grid');
    expect(rows.length).toBe(2);
    expect(rows[0].querySelectorAll(':scope > ngx-decaf-col').length).toBe(2);
    expect(rows[1].querySelectorAll(':scope > ngx-decaf-col').length).toBe(1);
    expect(
      Array.from(root.querySelectorAll('ngx-decaf-col')).every(
        (col) => col.querySelectorAll('ngx-decaf-renderer').length === 1
      )
    ).toBe(true);
  });

  it('places a LAST child without a row on the last declared row in grid and flex mode', async () => {
    const children = [
      titledChild('row one', { row: 1 }),
      titledChild('row two', { row: 2 }),
      titledChild('row three', { row: 3 }),
      titledChild('last', { order: UIKeys.LAST }),
    ];

    const grid = await render({ rows: 3, children });
    const gridRows = grid.querySelectorAll('ngx-decaf-grid');
    expect(rowTitles(gridRows[0])).toEqual(['row one']);
    expect(rowTitles(gridRows[1])).toEqual(['row two']);
    expect(rowTitles(gridRows[2])).toEqual(['row three', 'last']);

    const flex = await render({ flexMode: true, children });
    const flexRows = flex.querySelectorAll('ngx-decaf-grid.dcf-flex-mode');
    expect(flexRows).toHaveLength(3);
    expect(rowTitles(flexRows[0])).toEqual(['row one']);
    expect(rowTitles(flexRows[1])).toEqual(['row two']);
    expect(rowTitles(flexRows[2])).toEqual(['row three', 'last']);
  });

  it('keeps an explicit row on a LAST child', async () => {
    const root = await render({
      rows: 3,
      children: [titledChild('row one', { row: 1 }), titledChild('last row two', { row: 2, order: UIKeys.LAST })],
    });
    const rows = root.querySelectorAll('ngx-decaf-grid');
    expect(rowTitles(rows[0])).toEqual(['row one']);
    expect(rowTitles(rows[1])).toEqual(['last row two']);
  });

  it('keeps an unordered child without a row on row one', async () => {
    const root = await render({
      rows: 3,
      children: [titledChild('implicit row one'), titledChild('row three', { row: 3 })],
    });
    const rows = root.querySelectorAll('ngx-decaf-grid');
    expect(rows).toHaveLength(2);
    expect(rowTitles(rows[0])).toEqual(['implicit row one']);
    expect(rowTitles(rows[1])).toEqual(['row three']);
  });

  it('places multiple LAST children without rows together on the last row', async () => {
    const root = await render({
      rows: 3,
      children: [
        titledChild('row one', { row: 1 }),
        titledChild('row two', { row: 2 }),
        titledChild('row three', { row: 3 }),
        titledChild('last A', { order: UIKeys.LAST }),
        titledChild('last B', { order: UIKeys.LAST }),
      ],
    });
    const rows = root.querySelectorAll('ngx-decaf-grid');
    expect(rowTitles(rows[2])).toEqual(['row three', 'last A', 'last B']);
  });

  it('wrapItems: projects each child renderer through a list item without changing columns', async () => {
    const root = await render({ rows: 1, wrapItems: true, children: [child(1), child(1, 2)] });
    expect(root.querySelectorAll('ngx-decaf-col').length).toBe(2);
    expect(root.querySelectorAll('ngx-decaf-list-item').length).toBe(2);
  });

  it('resolves flex weights for mixed columns and single-row full columns', async () => {
    const mixed = await render({ rows: 2, flexMode: true, children: [child(1, 2), child(1, 1)] });
    const mixedCols = mixed.querySelectorAll('ngx-decaf-col');
    expect(mixedCols[0].classList.contains('dcf-width-2-3@m')).toBe(true);
    expect(mixedCols[1].classList.contains('dcf-width-1-3@m')).toBe(true);

    const full = await render({ rows: 1, flexMode: true, children: [child(1, 'full'), child(1, 1)] });
    const fullCols = full.querySelectorAll('ngx-decaf-col');
    expect(fullCols[0].classList.contains('dcf-width-1-1@m')).toBe(true);
    expect(fullCols[1].classList.contains('dcf-width-1-1@m')).toBe(true);
  });

  it('derives grid widths from the declared column count, not the row child count (upstream)', async () => {
    // cols=3: row 1 has exactly 3 children (denominator 3); row 2 has 2 children but the
    // declared count is still the denominator — children are narrower, upstream parity.
    const root = await render({
      rows: 2,
      cols: 3,
      children: [child(1, 1), child(1, 1), child(1, 1), child(2, 1), child(2, 1)],
    });
    const cols = root.querySelectorAll('ngx-decaf-col');
    expect(cols[0].classList.contains('dcf-width-1-3@m')).toBe(true);
    expect(cols[1].classList.contains('dcf-width-1-3@m')).toBe(true);
    expect(cols[2].classList.contains('dcf-width-1-3@m')).toBe(true);
    expect(cols[3].classList.contains('dcf-width-1-3@m')).toBe(true);
    expect(cols[4].classList.contains('dcf-width-1-3@m')).toBe(true);

    // cols=1 (the default): every child collapses to full width instead of splitting.
    const single = await render({ rows: 1, children: [child(1, 1), child(1, 1)] });
    const singleCols = single.querySelectorAll('ngx-decaf-col');
    expect(singleCols[0].classList.contains('dcf-width-1-1@m')).toBe(true);
    expect(singleCols[1].classList.contains('dcf-width-1-1@m')).toBe(true);

    // Grid fractions stay raw: 2 of 4 emits `2-4`, never the reduced `1-2` (upstream parity).
    const raw = await render({ rows: 1, cols: 4, children: [child(1, 2), child(1, 2)] });
    const rawCols = raw.querySelectorAll('ngx-decaf-col');
    expect(rawCols[0].classList.contains('dcf-width-2-4@m')).toBe(true);
    expect(rawCols[1].classList.contains('dcf-width-2-4@m')).toBe(true);
  });

  it('flex mode grows the declared row from the children row props (upstream)', async () => {
    // @uilayout(tag, true) declares one row; children on rows 2 and 3 extend the layout.
    const root = await render({
      flexMode: true,
      children: [child(1, 1), child(1, 1), child(2, 1), child(3, 1)],
    });
    const flexRows = root.querySelectorAll('ngx-decaf-grid.dcf-flex-mode');
    expect(flexRows.length).toBe(3);
    expect(flexRows[0].querySelectorAll(':scope ngx-decaf-col').length).toBe(2);
    expect(flexRows[1].querySelectorAll(':scope ngx-decaf-col').length).toBe(1);
    expect(flexRows[2].querySelectorAll(':scope ngx-decaf-col').length).toBe(1);
  });

  it('uses full width when a child column is at least the row length', async () => {
    const root = await render({ rows: 1, children: [child(1, 3), child(1, 1)] });
    expect(root.querySelector('ngx-decaf-col')?.classList.contains('dcf-width-1-1@m')).toBe(true);
  });

  it('C13: orchestrates grid widths, modifiers and column cap', async () => {
    const root = await render({
      rows: 1,
      cols: 3,
      gap: 'small',
      className: 'custom-row',
      borders: true,
      children: [child(1, 1), child(1, 2), child(1)],
    });
    const grid = root.querySelector('ngx-decaf-grid');
    expect(grid?.className).toContain('dcf-grid-small');
    expect(grid?.className).toContain('custom-row');
    expect(grid?.className).toContain('dcf-grid-bordered');
    const cols = root.querySelectorAll('ngx-decaf-col');
    expect(cols[0].classList.contains('dcf-width-1-3@m')).toBe(true);
    expect(cols[0].classList.contains('dcf-first-column')).toBe(true);
    expect(cols[1].classList.contains('dcf-width-2-3@m')).toBe(true);
    expect(cols[2].classList.contains('dcf-width-1-1@m')).toBe(true);
    // Upstream caps the CHILD-COUNT branch only: the declared count is the raw denominator.
    const capped = await render({ rows: 1, cols: 9, children: [child(1, 1)] });
    expect(capped.querySelector('ngx-decaf-col')?.className).toContain('dcf-width-1-9@m');
  });

  it('C14: orchestrates flex widths from row weight', async () => {
    const root = await render({ rows: 1, flexMode: true, children: [child(1, 1), child(1, 2), child(1, 3)] });
    // Upstream has no flex component: the row is the grid host plus the `dcf-flex-mode` marker.
    expect(root.querySelector('ngx-decaf-flex')).toBeNull();
    const row = root.querySelector('ngx-decaf-grid');
    expect(row?.classList.contains('dcf-grid')).toBe(true);
    expect(row?.classList.contains('dcf-flex-mode')).toBe(true);
    const cols = root.querySelectorAll('ngx-decaf-col');
    expect(cols[0].classList.contains('dcf-width-1-6@m')).toBe(true);
    expect(cols[0].classList.contains('dcf-first-column')).toBe(true);
    // Raw weight fraction: 2 of 6 stays `2-6` (only 2-4 and 3-6 normalize in flex mode).
    expect(cols[1].classList.contains('dcf-width-2-6@m')).toBe(true);
    expect(cols[2].classList.contains('dcf-width-1-2@m')).toBe(true);

    // 3-6 normalizes to 1-2 in flex mode (upstream normalization pair).
    const normalized = await render({ rows: 1, flexMode: true, children: [child(1, 3), child(1, 3)] });
    expect(normalized.querySelector('ngx-decaf-col')?.classList.contains('dcf-width-1-2@m')).toBe(true);
  });

  it('C15: renders plain row blocks when grid and flex are disabled', async () => {
    const root = await render({ rows: 2, grid: false, flexMode: false, children: [child(1), child(2)] });
    expect(root.querySelectorAll('div.dcf-layout-row').length).toBe(2);
    expect(root.querySelector('ngx-decaf-grid, ngx-decaf-flex')).toBeNull();
  });

  it('keeps the flex-mode marker on a plain row when the grid is disabled', async () => {
    const root = await render({ rows: 1, grid: false, flexMode: true, children: [child(1)] });
    expect(root.querySelector('div.dcf-layout-row')?.classList.contains('dcf-flex-mode')).toBe(true);
    expect(root.querySelector('ngx-decaf-grid, ngx-decaf-flex')).toBeNull();
  });

  it('C16: renders translated row title as the first full-width col', async () => {
    const root = await render({ rows: ['Personal'], children: [child(1)] });
    const first = root.querySelector('ngx-decaf-col');
    expect(first?.className).toContain('dcf-grid-title');
    expect(first?.className).toContain('dcf-width-1-1@m');
    expect(first?.querySelector('h3')?.textContent?.trim()).toBe('Personal');
  });

  it('C17: passes breakpoint, first and resolved visibility to cols', async () => {
    const hiddenWithOptIn = await render({
      rows: 1,
      breakpoint: 'large',
      operation: 'read',
      includeHidden: true,
      children: [{ tag: 'ngx-decaf-empty-state', props: { row: 1, col: 1, visibility: { hidden: true }, title: 'r' } }],
    });
    expect(hiddenWithOptIn.querySelector('ngx-decaf-col')?.className).toContain('dcf-width-1-1@l');
    expect(hiddenWithOptIn.querySelector('ngx-decaf-col')?.className).toContain('dcf-first-column');
    expect(hiddenWithOptIn.querySelector('ngx-decaf-col')?.className).toContain('dcf-hidden');
    const create = await render({
      rows: 1,
      operation: 'create',
      children: [
        { tag: 'ngx-decaf-empty-state', props: { row: 1, col: 1, visibility: { hidden: false }, title: 'r' } },
      ],
    });
    expect(create.querySelector('ngx-decaf-col')?.className).not.toContain('dcf-hidden');
  });

  it('C18: renders a deep-frozen children input without mutation', async () => {
    const children = [child(1, 1)];
    const original = structuredClone(children);
    Object.freeze(children[0]['props']);
    Object.freeze(children[0]);
    Object.freeze(children);
    await expect(render({ rows: 1, children })).resolves.toBeTruthy();
    expect(children).toEqual(original);
  });

  it('C19: emits the layout uid exactly once, on the host only', async () => {
    const root = await render({ uid: 'L1', rows: 3, children: [child(1), child(2), child(3)] });
    expect(root.id).toBe('L1');
    expect(root.querySelectorAll('#L1').length).toBe(0);
  });

  it('C20: omits row containers without children', async () => {
    const root = await render({ rows: 3, children: [child(1), child(3)] });
    expect(root.querySelectorAll('ngx-decaf-grid').length).toBe(2);
  });

  it('C24: clamps children whose layout row exceeds the declared rows into the last row', async () => {
    // upstream parity: a child on row 2 of a 1-row layout renders in row 1, never dropped
    const root = await render({ rows: 1, children: [child(1, 1), child(2, 1)] });
    expect(root.querySelectorAll('ngx-decaf-grid').length).toBe(1);
    expect(root.querySelectorAll(':scope ngx-decaf-col').length).toBe(2);
  });

  it('C21: removes accordion API and DOM', async () => {
    const fixture = TestBed.createComponent(DcfLayoutComponent);
    expect(
      ['accordion', 'collapsed', 'toggleCollapse', 'rowCard'].some((key) => key in fixture.componentInstance)
    ).toBe(false);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.dcf-accordion, .dcf-button-toggle-visibility')).toBeNull();
  });

  it('C22: renders grid, flex, col and layout without Ionic elements', async () => {
    const root = await render({ rows: 1, children: [child(1)] });
    expect(Array.from(root.querySelectorAll('*')).some((element) => element.tagName.startsWith('ION-'))).toBe(false);
  });

  it('C23: exports components and resolvers from the public API', () => {
    const publicExports: [
      typeof import('../../public-apis').DcfGridComponent,
      typeof import('../../public-apis').DcfFlexComponent,
      typeof import('../../public-apis').DcfColComponent,
      typeof import('../../public-apis').resolveGridWidth,
      typeof import('../../public-apis').resolveFlexWidth,
    ] = [DcfGridComponent, DcfFlexComponent, DcfColComponent, resolveGridWidth, resolveFlexWidth];
    expect(publicExports.every(Boolean)).toBe(true);
  });

  it('omits visibility.hidden and renderSatisfied: false children without column gaps, renders hidden + includeHidden cols with dcf-hidden, and tolerates visibility.hidden: false', async () => {
    const omitted = await render({
      rows: 2,
      cols: 2,
      operation: 'create',
      children: [
        titledChild('hidden-col', { row: 1, col: 1, visibility: { hidden: true } }),
        { tag: 'ngx-decaf-empty-state', renderSatisfied: false, props: { row: 1, col: 1, title: 'denied' } },
        titledChild('visible-col', { row: 1, col: 1, hidden: true, visibility: { hidden: false } }),
        titledChild('hidden-only-row-2', { row: 2, col: 1, visibility: { hidden: true } }),
      ],
    });
    expect(omitted.querySelectorAll('ngx-decaf-grid')).toHaveLength(1);
    const cols = omitted.querySelectorAll('ngx-decaf-col');
    expect(cols).toHaveLength(1);
    expect(cols[0].classList.contains('dcf-first-column')).toBe(true);
    expect(cols[0].classList.contains('dcf-hidden')).toBe(false);

    const included = await render({
      rows: 1,
      cols: 2,
      operation: 'create',
      includeHidden: true,
      children: [
        titledChild('hidden-included', { row: 1, col: 1, visibility: { hidden: true } }),
        titledChild('explicit-false', { row: 1, col: 1, visibility: { hidden: false } }),
      ],
    });
    const includedCols = included.querySelectorAll('ngx-decaf-col');
    expect(includedCols).toHaveLength(2);
    expect(includedCols[0].classList.contains('dcf-hidden')).toBe(true);
    expect(includedCols[1].classList.contains('dcf-hidden')).toBe(false);
  });

  it('DcfLayoutComponent theme input overrides every theme slot', async () => {
    const fixture = TestBed.createComponent(DcfLayoutComponent);
    fixture.componentRef.setInput('children', [titledChild('Title')]);
    fixture.componentRef.setInput('grid', false);
    fixture.componentRef.setInput('flexMode', true);
    fixture.detectChanges();
    await fixture.whenStable();
    expectThemeOverrideRendered(fixture);
  });
});
