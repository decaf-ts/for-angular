/**
 * @module lib/components/layout/layout.decorator.spec
 * @description Empirical contract tests for the `@uilayout` -> engine -> layout pipeline.
 * @summary Renders spec-local decorated models through `NgxRenderingEngine.getDecorators` — the
 * exact leg production uses — and asserts what the engine hands `ngx-decaf-layout`: the
 * decorator translates `colsMode` itself (`true` -> `{ flexMode: true, cols: 1 }`, number ->
 * `{ flexMode: false, cols: n }`), children carry their `row`/`col` placement, and the mounted
 * layout reproduces the upstream width/row behavior from those props alone.
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilayout, uilayoutprop } from '@decaf-ts/ui-decorators';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import { DcfEmptyStateComponent } from '../empty-state/empty-state.component';
import { DcfLayoutComponent } from './layout.component';

/**
 * @description Two-column grid fixture.
 * @summary `@uilayout(tag, 2, 2)` — grid mode, two declared columns and rows.
 */
@uilayout('ngx-decaf-layout', 2, 2)
@model()
class GridLayoutModel extends Model {
  /** @description First column of the first row. */
  @uielement('ngx-decaf-empty-state', { title: 'a' })
  @uilayoutprop(1, 1)
  a!: string;

  /** @description Second column of the first row. */
  @uielement('ngx-decaf-empty-state', { title: 'b' })
  @uilayoutprop(2, 1)
  b!: string;

  /** @description First column of the second row. */
  @uielement('ngx-decaf-empty-state', { title: 'c' })
  @uilayoutprop(1, 2)
  c!: string;

  constructor(args: ModelArg<GridLayoutModel> = {}) {
    super(args);
  }
}

/**
 * @description Flex fixture.
 * @summary `@uilayout(tag, true)` — flex mode with the single declared row, children placed on
 * rows two and three must grow the layout (upstream contract).
 */
@uilayout('ngx-decaf-layout', true)
@model()
class FlexLayoutModel extends Model {
  /** @description Flex column on the first row. */
  @uielement('ngx-decaf-empty-state', { title: 'f1' })
  @uilayoutprop(1, 1)
  f1!: string;

  /** @description Flex column on the second row (grows the layout). */
  @uielement('ngx-decaf-empty-state', { title: 'f2' })
  @uilayoutprop(1, 2)
  f2!: string;

  /** @description Flex column on the third row (grows the layout). */
  @uielement('ngx-decaf-empty-state', { title: 'f3' })
  @uilayoutprop(1, 3)
  f3!: string;

  constructor(args: ModelArg<FlexLayoutModel> = {}) {
    super(args);
  }
}

describe('@uilayout -> engine -> layout contract', () => {
  beforeEach(async () => {
    NgxRenderingEngine.registerComponent('ngx-decaf-empty-state', DcfEmptyStateComponent, true);
    await TestBed.configureTestingModule({
      imports: [DcfLayoutComponent, DcfEmptyStateComponent, TranslateModule.forRoot()],
      providers: [provideRouter([]), ...provideTestEngine()],
    }).compileComponents();
  });

  it('engine hands the grid decorator props to the layout: flexMode false, cols 2, rows 2', () => {
    const definition = NgxRenderingEngine.instance().getDecorators(new GridLayoutModel(), {});
    expect(definition.tag).toBe('ngx-decaf-layout');
    expect(definition.props['flexMode']).toBe(false);
    expect(definition.props['cols']).toBe(2);
    expect(definition.props['rows']).toBe(2);
    const children = definition.children ?? [];
    expect(children.length).toBe(3);
    expect(children.map((child) => child.props?.['row'])).toEqual([1, 1, 2]);
    expect(children.map((child) => child.props?.['col'])).toEqual([1, 2, 1]);
  });

  it('engine hands the flex decorator props to the layout: flexMode true, cols 1', () => {
    const definition = NgxRenderingEngine.instance().getDecorators(new FlexLayoutModel(), {});
    expect(definition.tag).toBe('ngx-decaf-layout');
    expect(definition.props['flexMode']).toBe(true);
    expect(definition.props['cols']).toBe(1);
  });

  it('the mounted grid layout reproduces upstream widths from the engine props', async () => {
    const fixture = TestBed.createComponent(DcfLayoutComponent);
    const definition = NgxRenderingEngine.instance().getDecorators(new GridLayoutModel(), {});
    for (const key of ['flexMode', 'cols', 'rows', 'children'] as const) {
      fixture.componentRef.setInput(key, definition.props[key] ?? definition.children);
    }
    await fixture.whenStable();
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('ngx-decaf-grid');
    expect(rows.length).toBe(2);
    const cols = Array.from(fixture.nativeElement.querySelectorAll('ngx-decaf-col')) as HTMLElement[];
    // Row 1: col 1 of 2 -> 1-2; col 2 of 2 collapses to 1-1. Row 2: declared count is the
    // denominator, so the single child is 1-2 wide (upstream parity).
    expect(cols[0].classList.contains('dcf-width-1-2@m')).toBe(true);
    expect(cols[1].classList.contains('dcf-width-1-1@m')).toBe(true);
    expect(cols[2].classList.contains('dcf-width-1-2@m')).toBe(true);
  });

  it('the mounted flex layout grows rows from the engine props and weights the widths', async () => {
    const fixture = TestBed.createComponent(DcfLayoutComponent);
    const definition = NgxRenderingEngine.instance().getDecorators(new FlexLayoutModel(), {});
    for (const key of ['flexMode', 'cols', 'rows', 'children'] as const) {
      fixture.componentRef.setInput(key, definition.props[key] ?? definition.children);
    }
    await fixture.whenStable();
    fixture.detectChanges();

    const flexRows = fixture.nativeElement.querySelectorAll('ngx-decaf-grid.dcf-flex-mode');
    expect(flexRows.length).toBe(3);
    const cols = Array.from(fixture.nativeElement.querySelectorAll('ngx-decaf-col')) as HTMLElement[];
    // Row 1 weight = 1 (single child) -> 1-1; rows 2 and 3 identical.
    for (const col of Array.from(cols)) {
      expect(col.classList.contains('dcf-width-1-1@m')).toBe(true);
    }
  });
});
