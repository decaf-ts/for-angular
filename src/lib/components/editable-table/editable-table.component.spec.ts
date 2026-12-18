/**
 * @module lib/components/editable-table/editable-table.component.spec
 * @description Unit, accessibility, engine-hook, and theme contract specs for DcfEditableTableComponent.
 * @summary Proves column/row rendering, live cell edits with numeric coercion, add/remove row
 * actions and custom row factories, readonly/disabled gating, mapper/@uitablecol fallback,
 * `@uionrender` hook execution through NgxRenderingEngine, unique label/id a11y contracts,
 * `editableTableTheme` DOM slot rendering, and `@Dynamic`/barrel registration.
 */
import { isSignal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Model, model } from '@decaf-ts/decorator-validation';
import type { ModelArg } from '@decaf-ts/decorator-validation';
import { OperationKeys } from '@decaf-ts/db-decorators';
import {
  UIKeys,
  uielement,
  uilayout,
  uilayoutprop,
  uilistmodel,
  uionrender,
  uitablecol,
} from '@decaf-ts/ui-decorators';
import { TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../../engine/NgxRenderingEngine';
import libEn from '../../i18n/data/en.json';
import libPt from '../../i18n/data/pt.json';
import { I18nParser } from '../../i18n/Loader';
import * as api from '../../public-apis';
import { NgxMediaService } from '../../services/media/media.service';
import { AngularEngineKeys, WindowColorSchemes } from '../../shared/constants';
import type { KeyValue, SelectOption } from '../../shared/types';
import { DcfLayoutComponent } from '../layout/layout.component';
import { DcfRendererComponent } from '../renderer/renderer.component';
import { DcfTableComponent } from '../table/table.component';
import { DcfEditableTableComponent } from './editable-table.component';
import type { IEditableTableCellEditEvent, IEditableTableColumn, IEditableTableRowEvent } from './theme';
import { editableTableTheme } from './theme';

const CHART_COLUMNS: IEditableTableColumn[] = [
  { key: 'category', labelKey: 'component.editable_table.title', type: 'text' },
  { key: 'value', labelKey: 'component.table.name.label', type: 'number' },
  { key: 'weight', labelKey: 'component.table.id.label', type: 'number' },
  { key: 'series', labelKey: 'component.table.description.label', type: 'text' },
];

const INITIAL_ROWS: Record<string, unknown>[] = [
  { category: 'Week 1', value: 18, weight: 4, series: 'Revenue' },
  { category: 'Week 2', value: 26, weight: 6, series: 'Revenue' },
];

/** @description Captures render-hook calls on the local engine fixture. */
const hookInstances: DcfEditableTableComponent[] = [];

/** @description Handler verifying `@uionrender` fires and drives `rows` on the materialized component. */
class EditableTableHookHandler {
  /**
   * @description Stores the rendered component instance and populates initial rows.
   * @param {DcfEditableTableComponent} component - Materialized editable table instance.
   * @return {void}
   */
  render(component: DcfEditableTableComponent): void {
    hookInstances.push(component);
    component.rows.set([{ category: 'Hook 1', value: 42, weight: 9, series: 'Forecast' }]);
  }
}

/** @description Local decorated model used to verify `@uionrender` hook firing through `DcfRendererComponent`. */
@uilayout('ngx-decaf-layout', true, 1)
@model()
class EditableTableHookModel extends Model {
  @uielement('ngx-decaf-editable-table', { columns: CHART_COLUMNS })
  @uionrender(() => EditableTableHookHandler)
  @uilayoutprop(1)
  dataset!: Record<string, unknown>[];

  constructor(args: ModelArg<EditableTableHookModel> = {}) {
    super(args);
  }
}

/** @description Local decorated model exercising `@uitablecol` fallback without explicit `columns`. */
@uilistmodel('ngx-decaf-list-item')
@model()
class EditableTableMapperModel extends Model {
  @uitablecol(UIKeys.FIRST)
  name!: string;

  @uitablecol(UIKeys.LAST)
  description!: string;

  constructor(args: ModelArg<EditableTableMapperModel> = {}) {
    super(args);
  }
}

describe('DcfEditableTableComponent', () => {
  let fixture: ComponentFixture<DcfEditableTableComponent>;
  let component: DcfEditableTableComponent;

  beforeEach(async () => {
    hookInstances.length = 0;
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DcfEditableTableComponent, DcfRendererComponent, DcfLayoutComponent, TranslateModule.forRoot()],
      providers: [
        ...provideTestEngine({ withDbAdapter: true }),
        provideRouter([]),
        { provide: TranslateParser, useClass: I18nParser },
      ],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', libEn, true);
    translate.setTranslation('pt', libPt, true);
    translate.use('en');
  });

  afterEach(() => {
    document.documentElement.classList.remove(AngularEngineKeys.DARK_PALETTE_CLASS);
    vi.restoreAllMocks();
  });

  /**
   * @description Mounts `DcfEditableTableComponent` with the provided inputs and runs initial detection.
   * @param {KeyValue} [inputs={}] - Component inputs applied via `setInput`.
   * @return {Promise<void>} Resolves once initial async lifecycle hooks settle.
   */
  async function createEditableTable(inputs: KeyValue = {}): Promise<void> {
    fixture = TestBed.createComponent(DcfEditableTableComponent);
    component = fixture.componentInstance;
    for (const [key, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    await vi.waitFor(() => expect(component.initialized()).toBe(true));
    await fixture.whenStable();
    fixture.detectChanges();
  }

  /** @description Returns all rendered body `<tr>` elements. */
  function bodyRows(): HTMLTableRowElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('tbody tr')) as HTMLTableRowElement[];
  }

  /** @description Returns all rendered native `<input>` elements inside table cells. */
  function cellInputs(): HTMLInputElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('tbody td ngx-decaf-input input')) as HTMLInputElement[];
  }

  /** @description Returns all rendered per-row remove `<button>` elements. */
  function removeButtons(): HTMLButtonElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('tbody td ngx-decaf-icon button')) as HTMLButtonElement[];
  }

  it('has English and Portuguese i18n keys for editable_table', () => {
    const enSection = (libEn['component'] as KeyValue)['editable_table'] as KeyValue;
    const ptSection = (libPt['component'] as KeyValue)['editable_table'] as KeyValue;
    for (const key of ['title', 'add_row', 'remove_row', 'remove_column']) {
      expect(enSection[key]).toBeTypeOf('string');
      expect(ptSection[key]).toBeTypeOf('string');
    }
    expect(enSection['remove_row']).toContain('{index}');
    expect(ptSection['remove_row']).toContain('{index}');
  });

  it('extends DcfTableComponent, registers via @Dynamic, exports from public barrel, and exposes signal contracts', async () => {
    expect(NgxRenderingEngine.components('ngx-decaf-editable-table').constructor).toBe(DcfEditableTableComponent);
    expect(api.DcfEditableTableComponent).toBe(DcfEditableTableComponent);

    await createEditableTable({ columns: CHART_COLUMNS, rows: INITIAL_ROWS });
    expect(component instanceof DcfTableComponent).toBe(true);
    expect(isSignal(component.rows)).toBe(true);
    expect(isSignal(component.columns)).toBe(true);
    expect(isSignal(component.allowAdd)).toBe(true);
    expect(isSignal(component.allowRemove)).toBe(true);
    expect(isSignal(component.readonly)).toBe(true);
    expect(isSignal(component.disabled)).toBe(true);
    expect(isSignal(component.handlers)).toBe(true);
    expect(isSignal(component.events)).toBe(true);
    expect(() => fixture.destroy()).not.toThrow();
  });

  it('renders declared columns as editable inputs with matching types, values, remove icons and add button', async () => {
    await createEditableTable({
      columns: CHART_COLUMNS,
      rows: INITIAL_ROWS,
    });

    const headers = Array.from(fixture.nativeElement.querySelectorAll('thead th')) as HTMLElement[];
    expect(headers.length).toBe(5);
    expect(headers[0].textContent?.trim()).toBe('Editable table');
    expect(headers[1].textContent?.trim()).toBe('Name');
    expect(headers[2].textContent?.trim()).toBe('ID');
    expect(headers[3].textContent?.trim()).toBe('Description');
    expect(headers[4].textContent?.trim()).toBe('Remove');

    const rows = bodyRows();
    expect(rows.length).toBe(2);

    const inputs = cellInputs();
    expect(inputs.length).toBe(8);
    expect(inputs[0].type).toBe('text');
    expect(inputs[0].value).toBe('Week 1');
    expect(inputs[1].type).toBe('number');
    expect(inputs[1].value).toBe('18');
    expect(inputs[2].type).toBe('number');
    expect(inputs[2].value).toBe('4');
    expect(inputs[3].type).toBe('text');
    expect(inputs[3].value).toBe('Revenue');

    const removes = removeButtons();
    expect(removes.length).toBe(2);
    expect(removes[0].getAttribute('aria-label')).toBe('Remove row 1');
    expect(removes[1].getAttribute('aria-label')).toBe('Remove row 2');

    const addButton = fixture.nativeElement.querySelector('ngx-decaf-button button') as HTMLButtonElement;
    expect(addButton).toBeTruthy();
    expect(addButton.textContent?.trim()).toBe('Add row');
  });

  it('updates rows and emits cellEditEvent with numeric coercion on cell input', async () => {
    const edited: IEditableTableCellEditEvent[] = [];
    await createEditableTable({
      columns: CHART_COLUMNS,
      rows: [{ category: 'Week 1', value: 18, weight: 4, series: 'Revenue' }],
    });
    component.cellEditEvent.subscribe((event) => edited.push(event));

    const inputs = cellInputs();
    inputs[0].value = 'Sprint 1';
    inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(component.rows()[0]['category']).toBe('Sprint 1');
    expect(edited.length).toBe(1);
    expect(edited[0]).toEqual({
      rowIndex: 0,
      column: CHART_COLUMNS[0],
      rawValue: 'Sprint 1',
      value: 'Sprint 1',
      row: { category: 'Sprint 1', value: 18, weight: 4, series: 'Revenue' },
    });

    // Finite numeric input coerces to number.
    inputs[1].value = '42.5';
    inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(component.rows()[0]['value']).toBe(42.5);
    expect(edited[1].value).toBe(42.5);
    expect(edited[1].rawValue).toBe('42.5');

    // Non-finite numeric input (empty or invalid) coerces to 0 like numberOf.
    inputs[1].value = '';
    inputs[1].dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(component.rows()[0]['value']).toBe(0);
    expect(edited[2].value).toBe(0);

    component.handleCellInput(0, CHART_COLUMNS[2], { value: 'not-a-number' } as never);
    expect(component.rows()[0]['weight']).toBe(0);
    expect(edited[3].value).toBe(0);
    expect(edited[3].rawValue).toBe('not-a-number');
  });

  it('appends rows using default empty column values or custom newRowFactory and emits rowAddedEvent', async () => {
    const added: IEditableTableRowEvent[] = [];
    await createEditableTable({
      columns: CHART_COLUMNS,
      rows: [{ category: 'Week 1', value: 18, weight: 4, series: 'Revenue' }],
    });
    component.rowAddedEvent.subscribe((event) => added.push(event));

    const addButton = fixture.nativeElement.querySelector('ngx-decaf-button button') as HTMLButtonElement;
    addButton.click();
    fixture.detectChanges();

    expect(component.rows().length).toBe(2);
    expect(component.rows()[1]).toEqual({ category: '', value: 0, weight: 0, series: '' });
    expect(added.length).toBe(1);
    expect(added[0].rowIndex).toBe(1);
    expect(added[0].row).toEqual({ category: '', value: 0, weight: 0, series: '' });
    expect(bodyRows().length).toBe(2);

    // Custom factory builds domain-specific defaults.
    fixture.componentRef.setInput('newRowFactory', (rows: Record<string, unknown>[]) => ({
      category: `Week ${rows.length + 1}`,
      value: 0,
      weight: 0,
      series: 'Revenue',
    }));
    fixture.detectChanges();
    addButton.click();
    fixture.detectChanges();

    expect(component.rows().length).toBe(3);
    expect(component.rows()[2]).toEqual({ category: 'Week 3', value: 0, weight: 0, series: 'Revenue' });
    expect(added[1].rowIndex).toBe(2);
  });

  it('removes the clicked row, updates rows and emits rowRemovedEvent', async () => {
    const removed: IEditableTableRowEvent[] = [];
    await createEditableTable({
      columns: CHART_COLUMNS,
      rows: INITIAL_ROWS,
    });
    component.rowRemovedEvent.subscribe((event) => removed.push(event));

    const buttons = removeButtons();
    expect(buttons.length).toBe(2);
    buttons[0].click();
    fixture.detectChanges();

    expect(component.rows()).toEqual([{ category: 'Week 2', value: 26, weight: 6, series: 'Revenue' }]);
    expect(removed.length).toBe(1);
    expect(removed[0]).toEqual({
      rowIndex: 0,
      row: INITIAL_ROWS[0],
      rows: [{ category: 'Week 2', value: 26, weight: 6, series: 'Revenue' }],
    });
    expect(bodyRows().length).toBe(1);

    // Removing the last remaining row leaves the header and add-row button intact.
    removeButtons()[0].click();
    fixture.detectChanges();
    expect(component.rows()).toEqual([]);
    expect(bodyRows().length).toBe(0);
    expect(fixture.nativeElement.querySelector('thead')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-button button')).toBeTruthy();
  });

  it('supports readonly, disabled, allowAdd and allowRemove gating', async () => {
    await createEditableTable({
      columns: CHART_COLUMNS,
      rows: INITIAL_ROWS,
      readonly: true,
    });
    expect(cellInputs().length).toBe(0);
    expect(removeButtons().length).toBe(0);
    expect(fixture.nativeElement.querySelector('ngx-decaf-button')).toBeNull();
    component.handleAddRow();
    component.handleRemoveRow(0);
    component.handleCellInput(0, CHART_COLUMNS[0], { value: 'Blocked' } as never);
    expect(component.rows()).toEqual(INITIAL_ROWS);

    fixture.componentRef.setInput('readonly', false);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    const disabledInputs = cellInputs();
    expect(disabledInputs.length).toBe(8);
    expect(disabledInputs.every((el) => el.disabled)).toBe(true);
    expect(removeButtons().every((el) => el.disabled)).toBe(true);
    expect((fixture.nativeElement.querySelector('ngx-decaf-button button') as HTMLButtonElement).disabled).toBe(true);
    component.handleAddRow();
    component.handleRemoveRow(0);
    component.handleCellInput(0, CHART_COLUMNS[0], { value: 'Blocked' } as never);
    expect(component.rows()).toEqual(INITIAL_ROWS);

    fixture.componentRef.setInput('disabled', false);
    fixture.componentRef.setInput('allowAdd', false);
    fixture.componentRef.setInput('allowRemove', false);
    fixture.detectChanges();
    expect(removeButtons().length).toBe(0);
    expect(fixture.nativeElement.querySelector('ngx-decaf-button')).toBeNull();
    expect(fixture.nativeElement.querySelectorAll('thead th').length).toBe(4);
  });

  it('derives columns from mapper / @uitablecol when columns input is omitted', async () => {
    await createEditableTable({
      model: new EditableTableMapperModel(),
      customSource: true,
      data: [{ name: 'Alpha', description: 'First' }],
    });
    await vi.waitFor(() => expect(component.cols()).toEqual(['name', 'description']));
    fixture.detectChanges();
    const inputs = cellInputs();
    expect(inputs.length).toBe(2);
    expect(inputs[0].value).toBe('Alpha');
    expect(inputs[1].value).toBe('First');
  });

  it('fires @uionrender hook via NgxRenderingEngine and drives writable rows', async () => {
    registerProductionRendererComponents();
    const rendererFixture = TestBed.createComponent(DcfRendererComponent);
    rendererFixture.componentRef.setInput('model', new EditableTableHookModel());
    rendererFixture.componentRef.setInput('operation', OperationKeys.CREATE);
    rendererFixture.detectChanges();
    await rendererFixture.whenStable();
    rendererFixture.detectChanges();

    expect(hookInstances.length).toBe(1);
    expect(hookInstances[0]).toBeInstanceOf(DcfEditableTableComponent);
    expect(hookInstances[0].rows()).toEqual([{ category: 'Hook 1', value: 42, weight: 9, series: 'Forecast' }]);

    const renderedInputs = Array.from(
      rendererFixture.nativeElement.querySelectorAll('ngx-decaf-editable-table tbody input')
    ) as HTMLInputElement[];
    expect(renderedInputs.length).toBe(4);
    expect(renderedInputs[0].value).toBe('Hook 1');
    expect(renderedInputs[1].value).toBe('42');
    rendererFixture.destroy();
  });

  it('enforces unique label/id associations across multiple instances and toggles dark palette via NgxMediaService', async () => {
    await createEditableTable({ columns: CHART_COLUMNS, rows: INITIAL_ROWS });
    const labels = Array.from(fixture.nativeElement.querySelectorAll('tbody label')) as HTMLLabelElement[];
    const inputs = cellInputs();
    const inputIds = new Set(inputs.map((input) => input.id));
    expect(labels.length).toBe(8);
    expect(inputIds.size).toBe(8);
    for (const label of labels) {
      const targetId = label.getAttribute('for');
      expect(targetId).toBeTruthy();
      expect(inputIds.has(targetId!)).toBe(true);
    }

    const second = TestBed.createComponent(DcfEditableTableComponent);
    second.componentRef.setInput('columns', CHART_COLUMNS);
    second.componentRef.setInput('rows', INITIAL_ROWS);
    second.detectChanges();
    const secondIds = Array.from(
      second.nativeElement.querySelectorAll('tbody input') as NodeListOf<HTMLInputElement>
    ).map((input) => input.id);
    expect(secondIds.some((id) => inputIds.has(id))).toBe(false);
    second.destroy();

    const media = TestBed.inject(NgxMediaService);
    const container = fixture.nativeElement.querySelector('.dcf-table-container') as HTMLElement;
    await media.setColorScheme(WindowColorSchemes.dark);
    fixture.detectChanges();
    expect(document.documentElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    expect(component.isDarkMode()).toBe(true);
    expect(container.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    await media.setColorScheme(WindowColorSchemes.light);
    fixture.detectChanges();
    expect(document.documentElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
    expect(component.isDarkMode()).toBe(false);
    expect(container.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  describe('editableTableTheme contract', () => {
    /** @description Finds the rendered element carrying every class token of a theme slot. */
    function expectSlotRendered(classes: string, root: HTMLElement = fixture.nativeElement): void {
      const tokens = classes.split(' ').filter(Boolean);
      const all = Array.from(root.querySelectorAll('*')) as HTMLElement[];
      const match = all.find((el) => tokens.every((token) => el.classList.contains(token))) ?? null;
      expect(match, `slot not rendered: "${classes}"`).toBeTruthy();
      for (const token of tokens) {
        expect(match?.classList.contains(token), `missing token "${token}" for slot "${classes}"`).toBe(true);
      }
    }

    it('renders every inline-editable table slot token-complete', async () => {
      await createEditableTable({
        columns: CHART_COLUMNS,
        rows: INITIAL_ROWS,
      });

      expectSlotRendered(editableTableTheme.tableContainer);
      expectSlotRendered(editableTableTheme.table);
      expectSlotRendered(editableTableTheme.headerRow);
      expectSlotRendered(editableTableTheme.headerCell);
      expectSlotRendered(editableTableTheme.headerActionCell);
      expectSlotRendered(editableTableTheme.bodyRow);
      expectSlotRendered(editableTableTheme.bodyCell);
      expectSlotRendered(editableTableTheme.cellInput);
      expectSlotRendered(editableTableTheme.actionCell);
      expectSlotRendered(editableTableTheme.removeIcon);
      expectSlotRendered(editableTableTheme.addRowContainer);
      expectSlotRendered(editableTableTheme.srOnly);
      expectSlotRendered(editableTableTheme.pagination);
    });

    it('renders searchbar, filter, empty-state, and optional CRUD action slots when enabled', async () => {
      await createEditableTable({
        columns: CHART_COLUMNS,
        rows: INITIAL_ROWS,
        showSearchbar: true,
        filterModel: (): Promise<SelectOption[]> => Promise.resolve([{ value: 'Revenue', text: 'Revenue' }]),
        allowOperations: true,
        operations: [OperationKeys.READ],
      });
      vi.spyOn(component as unknown as { isAllowed: () => boolean }, 'isAllowed').mockReturnValue(true);
      component['resolveOperations']();
      fixture.detectChanges();

      expectSlotRendered(editableTableTheme.gridActions);
      expectSlotRendered(editableTableTheme.filterContainer);
      expectSlotRendered(editableTableTheme.filterSelect);
      expectSlotRendered(editableTableTheme.colActions);

      await component.handleSearch('zzz-no-match');
      await vi.waitFor(() => expect(component.searching()).toBe(true));
      fixture.detectChanges();
      expectSlotRendered(editableTableTheme.emptyState);
    });
  });

  it('DcfEditableTableComponent theme input overrides every theme slot one level deep', () => {
    const read = (): Record<string, unknown> =>
      (component as unknown as { resolvedTheme: () => Record<string, unknown> }).resolvedTheme();
    expect(typeof (component as unknown as { theme: unknown }).theme).toBe('function');
    const defaults = read();
    const leaves: string[][] = [];
    const walk = (value: unknown, path: string[]): void => {
      if (typeof value === 'string') {
        leaves.push(path);
        return;
      }
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        for (const [key, child] of Object.entries(value)) walk(child, [...path, key]);
      }
    };
    walk(defaults, []);
    expect(leaves.length).toBeGreaterThan(0);
    const valueAt = (source: unknown, path: string[]): unknown =>
      path.reduce<unknown>((acc, key) => (acc as Record<string, unknown>)[key], source);
    for (const path of leaves) {
      const override: Record<string, unknown> = {};
      let cursor = override;
      path.forEach((key, index) => {
        if (index === path.length - 1) {
          cursor[key] = 'theme-probe-slot';
        } else {
          cursor[key] = {};
          cursor = cursor[key] as Record<string, unknown>;
        }
      });
      fixture.componentRef.setInput('theme', override);
      fixture.detectChanges();
      expect(valueAt(read(), path), path.join('.')).toBe('theme-probe-slot');
      for (const other of leaves.filter((p) => p.join('.') !== path.join('.') && !(path.length > 2 && p.slice(0, 2).join('.') === path.slice(0, 2).join('.')))) {
        expect(valueAt(read(), other), `sibling ${other.join('.')}`).toBe(valueAt(defaults, other));
      }
    }
    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(read()).toEqual(defaults);
  });
})
