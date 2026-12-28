/**
 * @module builders/dashboard/builder-dashboard.component.spec
 * @description Unit contract of the GridStack builder dashboard.
 * @summary Covers the behaviours delivered on this iteration: single-column widget insertion,
 * click-to-add producing exactly one decorated tile, the auto-pack on insert, the live settings
 * panel (columns, density, layout, grid lines), the always-unlimited row policy, the restored
 * document geometry reflected in the settings, the drop pipeline identity and the delete flow.
 * GridStack gestures themselves are the engine's contract; what is asserted here is the Decaf
 * layer around the engine.
 */

import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { vi } from 'vitest';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { provideRouter } from '@angular/router';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { GridStack } from 'gridstack';
import { dashcomponent } from '@decaf-ts/ui-decorators';
import enCatalog from '../../lib/i18n/data/en.json';
import { registerProductionRendererComponents } from '../../tests/TestEngine';
import ptCatalog from '../../lib/i18n/data/pt.json';
import { DcfCardComponent } from '@decaf-ts/for-angular';
import { DcfBuilderDashboardComponent } from './builder-dashboard.component';
import type { BuilderDashboardMode } from './theme';
import {
  BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS,
  builderDashboardTheme,
  DASHBOARD_CELL_HEIGHTS,
  DASHBOARD_GAP_MARGINS,
} from './theme';
import type { DashDocument } from './builder-dashboard.types';
import { DcfDashboardCatalogService } from './dashboard-catalog.service';

// Story/demo parity: the card is an ordinary library component registered as a palette entry.
dashcomponent('ngx-decaf-card', { label: 'Card', defaultSize: { cols: 2, rows: 1 } })(DcfCardComponent);

/** Two-way binding host: proves `modeChange` reaches the consumer through `[(mode)]`. */
@Component({
  selector: 'df-mode-host',
  standalone: true,
  imports: [DcfBuilderDashboardComponent],
  template: '<ngx-decaf-builder-dashboard [operation]="operation" [(mode)]="mode" />',
})
class ModeHostComponent {
  readonly operation = OperationKeys.CREATE;
  readonly mode = signal<BuilderDashboardMode>('view');
}

interface NodeSnapshot {
  id?: unknown;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  hasCard: boolean;
  hasResizeIcon: boolean;
}

async function createDashboard(
  operation: string = OperationKeys.CREATE,
  inputs: Record<string, unknown> = {}
): Promise<ComponentFixture<DcfBuilderDashboardComponent> & { component: DcfBuilderDashboardComponent }> {
  const fixture = TestBed.createComponent(DcfBuilderDashboardComponent);
  fixture.componentRef.setInput('operation', operation);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  await fixture.whenStable();
  const component = fixture.componentInstance;
  return Object.assign(fixture, { component }) as ComponentFixture<DcfBuilderDashboardComponent> & {
    component: DcfBuilderDashboardComponent;
  };
}

/** Card palette entry reused by the mode/view tests. */
const CARD_ENTRY = { tag: 'ngx-decaf-card', label: 'Card', defaultSize: { cols: 2, rows: 1 } } as never;

/** Saved composition with a registered card and an unregistered ghost tag. */
const SAVED_DOCUMENT: DashDocument = {
  name: 'saved',
  cols: 6,
  rows: 2,
  placements: [
    { id: 'a', tag: 'ngx-decaf-card', labelKey: 'Card', col: 1, row: 1, cols: 2, rows: 1, config: {} },
    { id: 'b', tag: 'ngx-decaf-ghost', labelKey: 'Ghost', col: 3, row: 1, cols: 2, rows: 1, config: {} },
  ],
};

function editButton(fixture: ComponentFixture<DcfBuilderDashboardComponent>): HTMLElement {
  return fixture.nativeElement.querySelector('.dcf-builder-dashboard-edit-button');
}

/**
 * Asserts one theme slot renders: scans the DOM for ONE element carrying every token of the
 * slot's class string, then asserts each token individually (theme contract rule).
 */
function expectSlotRendered(root: HTMLElement, classes: string, message: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const host = Array.from(root.querySelectorAll('*')).find((element) =>
    tokens.every((token) => element.classList.contains(token))
  );
  expect(host, `${message}: no element carries the full slot class list`).toBeTruthy();
  for (const token of tokens) {
    expect((host as HTMLElement).classList.contains(token), `${message}: missing "${token}"`).toBe(true);
  }
}

function gridEl(fixture: ComponentFixture<DcfBuilderDashboardComponent>): HTMLElement {
  return fixture.nativeElement.querySelector('.grid-stack');
}

function gridInstance(fixture: ComponentFixture<DcfBuilderDashboardComponent>): GridStack {
  return (gridEl(fixture) as HTMLElement & { gridstack: GridStack }).gridstack;
}

function snapshotNodes(fixture: ComponentFixture<DcfBuilderDashboardComponent>): NodeSnapshot[] {
  return gridInstance(fixture)
    .getGridItems()
    .map((element) => {
      const node = (
        element as HTMLElement & { gridstackNode?: { id?: unknown; x?: number; y?: number; w?: number; h?: number } }
      ).gridstackNode;
      return {
        id: node?.id,
        x: node?.x,
        y: node?.y,
        w: node?.w,
        h: node?.h,
        hasCard: !!element.querySelector('.dcf-builder-dashboard-tile'),
        hasResizeIcon: !!element.querySelector('.ui-resizable-se .dcf-builder-dashboard-resize-icon'),
      };
    });
}

function overlaps(nodes: NodeSnapshot[]): boolean {
  return nodes.some((a, i) =>
    nodes.some(
      (b, j) =>
        j > i &&
        (a.x ?? 0) < (b.x ?? 0) + (b.w ?? 1) &&
        (a.x ?? 0) + (a.w ?? 1) > (b.x ?? 0) &&
        (a.y ?? 0) < (b.y ?? 0) + (b.h ?? 1) &&
        (a.y ?? 0) + (a.h ?? 1) > (b.y ?? 0)
    )
  );
}

describe('DcfBuilderDashboardComponent', () => {
  beforeEach(async () => {
    // The view mode renders the composition through the engine: without the production
    // renderer registrations the layout tag resolves to nothing and the canvas stays empty.
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [DcfBuilderDashboardComponent, DcfCardComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('C1: renders the palette from the shared catalog', async () => {
    const fixture = await createDashboard();
    const paletteButtons = Array.from(
      fixture.nativeElement.querySelectorAll('.dcf-builder-dashboard-palette-drag')
    ) as HTMLElement[];
    expect(paletteButtons.length).toBeGreaterThanOrEqual(1);
    expect(paletteButtons.some((b: HTMLElement) => b.textContent?.includes('Card'))).toBe(true);
  });

  it('names the palette toggle on its native button', async () => {
    const fixture = await createDashboard();
    const tokens = builderDashboardTheme.paletteToggle.split(/\s+/).filter(Boolean);
    const toggle = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('ngx-decaf-button button')).find(
      (button) => tokens.every((token) => button.classList.contains(token))
    );
    expect(toggle?.getAttribute('aria-label')).toBe('component.dashboard.settings');
  });

  it('C2: click-to-add inserts exactly one single-column decorated tile', async () => {
    const fixture = await createDashboard();
    const card = (
      Array.from(fixture.nativeElement.querySelectorAll('.dcf-builder-dashboard-palette-drag')) as HTMLElement[]
    ).find((b: HTMLElement) => b.textContent?.includes('Card')) as HTMLElement;
    card.querySelector('button')?.click();
    await fixture.whenStable();

    const nodes = snapshotNodes(fixture);
    expect(nodes).toHaveLength(1);
    expect(nodes[0].w).toBe(1); // widgets always enter exactly ONE grid column
    expect(nodes[0].hasCard).toBe(true);
    expect(nodes[0].hasResizeIcon).toBe(true);
    expect(nodes[0].id).toMatch(/^dash_/); // engine node rebranded with the placement id scheme
    expect(fixture.componentInstance.placements()).toHaveLength(1);
    expect(fixture.componentInstance.placements()[0].tag).toBe('ngx-decaf-card');
  });

  it('C3: every insertion packs the layout — many widgets stay overlap-free', async () => {
    const fixture = await createDashboard();
    fixture.componentRef.setInput('allowDuplicates', true);
    await fixture.whenStable();
    for (let i = 0; i < 4; i++) {
      fixture.componentInstance.handleAddFromPalette({
        tag: 'ngx-decaf-card',
        label: 'Card',
        defaultSize: { cols: 2, rows: 1 },
      } as never);
      await fixture.whenStable();
    }
    const nodes = snapshotNodes(fixture);
    expect(nodes).toHaveLength(4);
    expect(overlaps(nodes)).toBe(false);
  });

  it('C4: the columns setting reflows the live grid and the summary', async () => {
    const fixture = await createDashboard();
    fixture.componentInstance.handleAddFromPalette({
      tag: 'ngx-decaf-card',
      label: 'Card',
      defaultSize: { cols: 2, rows: 1 },
    } as never);
    await fixture.whenStable();
    fixture.componentInstance.handleColsChange({ value: 2 });
    await fixture.whenStable();
    expect(fixture.componentInstance.gridCols()).toBe(2);
    expect(gridEl(fixture).style.getPropertyValue('--gs-columns')).toBe('2');
    const item = gridEl(fixture).querySelector('.grid-stack-item') as HTMLElement & { gridstackNode?: { w?: number } };
    expect(item?.gridstackNode?.w).toBe(1);
  });

  it('C5: the density setting applies the live cell height', async () => {
    const fixture = await createDashboard();
    fixture.componentInstance.handleDensityChange({ value: 'compact' });
    await fixture.whenStable();
    expect(fixture.componentInstance.density()).toBe('compact');
    expect(gridEl(fixture).style.getPropertyValue('--gs-cell-height')).toBe('56px');
    fixture.componentInstance.handleDensityChange({ value: 'large' });
    await fixture.whenStable();
    expect(gridEl(fixture).style.getPropertyValue('--gs-cell-height')).toBe('88px');
  });

  it('C6: the layout setting toggles float and compact packing', async () => {
    const fixture = await createDashboard();
    fixture.componentInstance.handleLayoutChange({ value: 'compact' });
    await fixture.whenStable();
    expect(fixture.componentInstance.layout()).toBe('compact');
    expect((gridInstance(fixture) as unknown as { opts: { mode?: string } }).opts.mode).toBe('top');
    fixture.componentInstance.handleLayoutChange({ value: 'float' });
    await fixture.whenStable();
    expect((gridInstance(fixture) as unknown as { opts: { mode?: string } }).opts.mode).toBe('float');
  });

  it('C7: grid lines render while editing and can be hidden from the settings', async () => {
    const fixture = await createDashboard();
    expect(gridEl(fixture).classList.contains('dcf-builder-dashboard-show-grid')).toBe(true);
    fixture.componentInstance.handleShowGridChange({ value: 'false' });
    await fixture.whenStable();
    expect(gridEl(fixture).classList.contains('dcf-builder-dashboard-show-grid')).toBe(false);
    fixture.componentInstance.handleShowGridChange({ value: 'true' });
    await fixture.whenStable();
    expect(gridEl(fixture).classList.contains('dcf-builder-dashboard-show-grid')).toBe(true);
  });

  it('C8: rows are always unlimited — no row limit UI and an unconstrained engine', async () => {
    const fixture = await createDashboard();
    // open the settings panel
    const toggle = (Array.from(fixture.nativeElement.querySelectorAll('button')) as HTMLElement[]).find((b) =>
      (b.className || '').toString().includes('palette-toggle')
    ) as HTMLElement;
    toggle.click();
    await fixture.whenStable();
    const labels = (
      Array.from(fixture.nativeElement.querySelectorAll('.dcf-builder-dashboard-settings-label')) as HTMLElement[]
    ).map((l) => l.textContent);
    expect(labels.join(' ')).not.toContain('rows');
    // gap, cols, density, layout — exactly four selects remain (grid lines and duplicates are checkboxes)
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-select').length).toBe(4);
    expect(fixture.nativeElement.querySelectorAll('ngx-decaf-checkbox').length).toBe(2);
    expect((gridInstance(fixture) as unknown as { opts: { maxRow?: number } }).opts.maxRow).toBe(0);
    expect(fixture.componentInstance.rows()).toBe(0);
  });

  it('settings help icons are named by a non-button role and describe their balloon', async () => {
    const dashboard = (enCatalog as { component: { dashboard: Record<string, string> } }).component.dashboard;
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation(
      'en',
      Object.fromEntries(
        Object.entries(dashboard)
          .filter(([key]) => key.endsWith('_help'))
          .map(([key, value]) => [`component.dashboard.${key}`, value])
      ),
      true
    );
    translate.use('en');
    const fixture = await createDashboard();
    fixture.componentInstance.togglePanel();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelectorAll('.dcf-builder-dashboard-settings-help').length).toBeGreaterThan(0);
    });
    const helpIcons = Array.from(
      fixture.nativeElement.querySelectorAll('.dcf-builder-dashboard-settings-help')
    ) as HTMLElement[];
    await vi.waitFor(() => {
      fixture.detectChanges();
      for (const icon of helpIcons) {
        expect(icon.getAttribute('role'), icon.outerHTML.slice(0, 400)).toBe('img');
      }
    });
    for (const icon of helpIcons) {
      expect(icon.getAttribute('role')).not.toBe('button');
      expect((icon.getAttribute('aria-label') ?? '').length).toBeGreaterThan(0);
      icon.dispatchEvent(new MouseEvent('mouseenter'));
      const describedBy = icon.getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      expect(fixture.nativeElement.querySelector(`#${describedBy}`)?.textContent).toBe(icon.getAttribute('aria-label'));
      expect(icon.querySelector('.dcf-tooltip')).toBeTruthy();
      icon.dispatchEvent(new MouseEvent('mouseleave'));
    }
  });

  it('C9: the config summary mirrors the live settings', async () => {
    const fixture = await createDashboard();
    fixture.componentInstance.handleColsChange({ value: 6 });
    fixture.componentInstance.handleDensityChange({ value: 'compact' });
    await fixture.whenStable();
    const summary = fixture.nativeElement.querySelector('.dcf-builder-dashboard-config-summary')?.textContent ?? '';
    expect(summary).toContain('6');
    expect(summary).toContain('compact');
    expect(summary).not.toContain('rows');
  });

  it('C10: the dropped pipeline resolves the palette tag, rebrands the node and decorates the tile', async () => {
    const fixture = await createDashboard();
    const grid = gridInstance(fixture);
    const element = grid.addWidget({ w: 1, h: 1 }) as HTMLElement;
    element.setAttribute('data-tag', 'ngx-decaf-card');
    const node = (element as HTMLElement & { gridstackNode?: Record<string, unknown> }).gridstackNode as Record<
      string,
      unknown
    >;
    // gridstack raises this internal handler only for external drops (drag-in)
    const dropped = (grid as unknown as { _gsEventHandler: Record<string, (...args: unknown[]) => void> })
      ._gsEventHandler['dropped'];
    expect(dropped).toBeDefined();
    dropped({ type: 'dropped' }, undefined, node);
    await fixture.whenStable();

    const nodes = snapshotNodes(fixture);
    expect(nodes).toHaveLength(1);
    expect(nodes[0].hasCard).toBe(true);
    expect(nodes[0].id).toMatch(/^dash_/);
    expect(fixture.componentInstance.placements()[0].tag).toBe('ngx-decaf-card');
    expect(fixture.componentInstance.placements()[0].labelKey).toBe('Card');
  });

  it('C11: a restored document drives the grid geometry and the settings display', async () => {
    const document: DashDocument = {
      name: 'saved',
      cols: 6,
      rows: 4,
      placements: [
        { id: 'a', tag: 'ngx-decaf-card', labelKey: 'Card', col: 1, row: 1, cols: 2, rows: 1, config: {} },
        { id: 'b', tag: 'ngx-decaf-unknown-widget', labelKey: 'Ghost', col: 3, row: 1, cols: 2, rows: 1, config: {} },
      ],
    };
    const fixture = TestBed.createComponent(DcfBuilderDashboardComponent);
    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    fixture.componentRef.setInput('document', document);
    await fixture.whenStable();

    expect(fixture.componentInstance.gridCols()).toBe(6);
    expect(gridEl(fixture).style.getPropertyValue('--gs-columns')).toBe('6');
    // unknown tags are dropped (AC-12): only the registered card renders
    expect(snapshotNodes(fixture)).toHaveLength(1);
    // identity survives the restore: the sync merge must keep tag/label from the saved doc
    expect(fixture.componentInstance.placements()[0].tag).toBe('ngx-decaf-card');
    expect(fixture.componentInstance.placements()[0].labelKey).toBe('Card');
  });

  it('C12: per-tile delete confirms through the shared modal and removes exactly the requested widget', async () => {
    const fixture = await createDashboard();
    fixture.componentRef.setInput('allowDuplicates', true);
    await fixture.whenStable();
    fixture.componentInstance.handleAddFromPalette({
      tag: 'ngx-decaf-card',
      label: 'Card',
      defaultSize: { cols: 2, rows: 1 },
    } as never);
    fixture.componentInstance.handleAddFromPalette({
      tag: 'ngx-decaf-card',
      label: 'Card',
      defaultSize: { cols: 2, rows: 1 },
    } as never);
    await fixture.whenStable();
    expect(snapshotNodes(fixture)).toHaveLength(2);

    const firstId = fixture.componentInstance.placements()[0].id;
    vi.spyOn(fixture.componentInstance, 'presentDeleteConfirm').mockResolvedValue(true);
    fixture.componentInstance.handleRequestDelete(firstId);
    await fixture.whenStable();

    expect(snapshotNodes(fixture)).toHaveLength(1);
    expect(fixture.componentInstance.placements().some((p) => p.id === firstId)).toBe(false);

    // cancel role keeps the tile on the canvas
    const remainingId = fixture.componentInstance.placements()[0].id;
    vi.spyOn(fixture.componentInstance, 'presentDeleteConfirm').mockResolvedValue(false);
    fixture.componentInstance.handleRequestDelete(remainingId);
    await fixture.whenStable();
    expect(snapshotNodes(fixture)).toHaveLength(1);
    expect(fixture.componentInstance.placements().some((p) => p.id === remainingId)).toBe(true);
  });

  it('C13: saving serializes the live composition through the standard CRUD event', async () => {
    const fixture = await createDashboard();
    fixture.componentInstance.handleColsChange({ value: 6 });
    fixture.componentInstance.handleAddFromPalette({
      tag: 'ngx-decaf-card',
      label: 'Card',
      defaultSize: { cols: 2, rows: 1 },
    } as never);
    await fixture.whenStable();

    const saved: DashDocument[] = [];
    fixture.componentInstance.saveEvent.subscribe((doc) => saved.push(doc));
    fixture.componentInstance.handleSave();
    expect(saved).toHaveLength(1);
    expect(saved[0].cols).toBe(6);
    expect(saved[0].placements).toHaveLength(1);
    expect(saved[0].placements[0].tag).toBe('ngx-decaf-card');
  });

  it('C14: duplicates denied — placed entry sinks disabled to the end and re-enables after removal', async () => {
    const fixture = await createDashboard();
    const cardEntry = { tag: 'ngx-decaf-card', label: 'Card', defaultSize: { cols: 2, rows: 1 } } as never;

    // default policy denies duplicates
    expect(fixture.componentInstance.allowDuplicates()).toBe(false);

    // duplicates allowed while the canvas is empty: no reordering, no disabled entries
    fixture.componentRef.setInput('allowDuplicates', true);
    await fixture.whenStable();
    fixture.componentInstance.handleAddFromPalette(cardEntry);
    await fixture.whenStable();
    expect(fixture.componentInstance.paletteView()).toEqual(fixture.componentInstance.palette());

    // back to deny: the placed entry is disabled and sinks to the end of the list
    fixture.componentInstance.handleDuplicatesChange({ value: 'false' });
    await fixture.whenStable();
    expect(fixture.componentInstance.allowDuplicates()).toBe(false);
    expect(fixture.componentInstance.paletteView()[fixture.componentInstance.paletteView().length - 1]?.tag).toBe(
      'ngx-decaf-card'
    );
    expect(fixture.componentInstance.isEntryDisabled('ngx-decaf-card')).toBe(true);
    const paletteDrags = Array.from(fixture.nativeElement.querySelectorAll('.dcf-builder-dashboard-palette-drag'));
    const button = (paletteDrags[paletteDrags.length - 1] as HTMLElement).querySelector('button') as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    // click and drop paths both refuse the second copy
    fixture.componentInstance.handleAddFromPalette(cardEntry);
    await fixture.whenStable();
    expect(snapshotNodes(fixture)).toHaveLength(1);

    // removing the last instance re-enables (and un-sinks) the entry
    vi.spyOn(fixture.componentInstance, 'presentDeleteConfirm').mockResolvedValue(true);
    fixture.componentInstance.handleRequestDelete(fixture.componentInstance.placements()[0].id);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.isEntryDisabled('ngx-decaf-card')).toBe(false);
    expect(fixture.componentInstance.paletteView()[0]?.tag).toBe('ngx-decaf-card');
    expect(button.disabled).toBe(false);
  });

  it('C15: a restored document brings the placed components disabled when duplicates are denied', async () => {
    const document: DashDocument = {
      name: 'saved',
      cols: 4,
      rows: 2,
      placements: [{ id: 'a', tag: 'ngx-decaf-card', labelKey: 'Card', col: 1, row: 1, cols: 1, rows: 1, config: {} }],
    };
    const fixture = TestBed.createComponent(DcfBuilderDashboardComponent);
    fixture.componentRef.setInput('operation', OperationKeys.CREATE);
    fixture.componentRef.setInput('document', document);
    await fixture.whenStable();

    // restore fills the placement mirror, so the placed tag resolves disabled
    expect(fixture.componentInstance.isEntryDisabled('ngx-decaf-card')).toBe(true);
    const view = fixture.componentInstance.paletteView();
    expect(view[view.length - 1]?.tag).toBe('ngx-decaf-card');
    const buttons = Array.from(
      fixture.nativeElement.querySelectorAll('.dcf-builder-dashboard-palette-drag button')
    ) as HTMLButtonElement[];
    expect(buttons[buttons.length - 1]?.disabled).toBe(true);

    // flipping the policy re-enables the entry
    fixture.componentRef.setInput('allowDuplicates', true);
    await fixture.whenStable();
    expect(fixture.componentInstance.isEntryDisabled('ngx-decaf-card')).toBe(false);
  });

  it('C16: the mode model defaults to edit and renders the editor surface', async () => {
    const fixture = await createDashboard();
    expect(fixture.componentInstance.mode()).toBe('edit');
    expect(fixture.componentInstance.isEditing()).toBe(true);
    expect(fixture.nativeElement.querySelector('.dcf-builder-dashboard-editor')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-renderer')).toBeNull();
  });

  it('C17: view renders renderer without editor chrome (palette aside, settings panel, save bar, grid lines)', async () => {
    const fixture = await createDashboard(OperationKeys.CREATE, { mode: 'view' });
    expect(fixture.nativeElement.querySelector('ngx-decaf-renderer')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.dcf-builder-dashboard-palette')).toBeNull();
    expect(fixture.nativeElement.querySelector('.dcf-builder-dashboard-settings-group')).toBeNull();
    expect(fixture.nativeElement.querySelector('.dcf-builder-dashboard-actions')).toBeNull();
    // no grid means no grid lines either — the whole editor surface is gone
    expect(fixture.nativeElement.querySelector('.grid-stack')).toBeNull();
  });

  it('C18: view renders saved document composition (its cols and placements)', async () => {
    // live placements are empty here: the card can only come from the document source
    const fixture = await createDashboard(OperationKeys.CREATE, { mode: 'view', document: SAVED_DOCUMENT });
    expect(fixture.nativeElement.querySelector('ngx-decaf-card')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.grid-stack')).toBeNull();
    // the document's cols feed the view model, not the (nonexistent) grid state
    expect(fixture.componentInstance.gridCols()).toBe(4);
    expect(fixture.componentInstance.viewModel()).not.toBeNull();
  });

  it('C19: view falls back to live canvas composition when no document is provided', async () => {
    const fixture = await createDashboard();
    fixture.componentInstance.handleAddFromPalette(CARD_ENTRY);
    await fixture.whenStable();
    // editor tiles are plain surfaces — the actual component renders only in view mode
    expect(fixture.nativeElement.querySelector('ngx-decaf-card')).toBeNull();
    fixture.componentRef.setInput('mode', 'view');
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-card')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.grid-stack')).toBeNull();
  });

  it('C20: programmatic mode switch flips the surface in one change detection cycle, both directions', async () => {
    const fixture = await createDashboard();
    fixture.componentInstance.handleAddFromPalette(CARD_ENTRY);
    await fixture.whenStable();
    expect(fixture.componentInstance.placements()).toHaveLength(1);

    fixture.componentRef.setInput('mode', 'view');
    fixture.detectChanges();
    // the surface itself flips within the cycle; the renderer's dynamic materialization
    // completes on stabilization
    expect(fixture.nativeElement.querySelector('ngx-decaf-renderer')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.grid-stack')).toBeNull();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('ngx-decaf-layout')).toBeTruthy();

    fixture.componentRef.setInput('mode', 'edit');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dcf-builder-dashboard-editor')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-renderer')).toBeNull();
    await fixture.whenStable();
    // the composition survives the round trip on the re-armed engine
    expect(snapshotNodes(fixture)).toHaveLength(1);
    expect(snapshotNodes(fixture)[0].hasCard).toBe(true);
  });

  it('C21: view skips unregistered tags when rendering the composition', async () => {
    const fixture = await createDashboard(OperationKeys.CREATE, { mode: 'view', document: SAVED_DOCUMENT });
    expect(fixture.nativeElement.querySelector('ngx-decaf-card')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('ngx-decaf-ghost')).toBeNull();
  });

  it('C22: empty view keeps floating button visible on a zero-placement composition', async () => {
    const fixture = await createDashboard(OperationKeys.CREATE, { mode: 'view' });
    expect(fixture.nativeElement.querySelector('ngx-decaf-renderer')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.dcf-builder-dashboard-editor')).toBeNull();
    expect(editButton(fixture)).toBeTruthy();
  });

  it('C23: floating edit button anchors per buttonEditPosition and rests semi-transparent with a cog icon', async () => {
    expect([...BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS]).toEqual([
      'top-left',
      'top-center',
      'top-right',
      'bottom-left',
      'bottom-right',
    ]);
    for (const position of BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS) {
      const fixture = await createDashboard(OperationKeys.CREATE, { mode: 'view', buttonEditPosition: position });
      const button = editButton(fixture);
      expect(button, `position ${position}`).toBeTruthy();
      const tokens = `${builderDashboardTheme.editButton} ${builderDashboardTheme.editButtonPositions[position]}`
        .split(/\s+/)
        .filter(Boolean);
      for (const token of tokens) {
        expect(button.classList.contains(token), `${position}: missing "${token}"`).toBe(true);
      }
      // cog icon resolved through the Tabler sprite (name strips the ti- prefix)
      const use = button.querySelector('use');
      expect(use?.getAttribute('href')).toContain('tabler-settings');
    }
    // default anchor is bottom-right
    const fixture = await createDashboard(OperationKeys.CREATE, { mode: 'view' });
    for (const token of builderDashboardTheme.editButtonPositions['bottom-right'].split(/\s+/).filter(Boolean)) {
      expect(editButton(fixture).classList.contains(token), token).toBe(true);
    }
  });

  it('C24: floating edit button expands on hover to icon plus label at full opacity', async () => {
    const fixture = await createDashboard(OperationKeys.CREATE, { mode: 'view' });
    const button = editButton(fixture);
    // synthetic events cannot activate CSS :hover — assert the class bindings that produce the
    // rest -> hover transition (testing contract: classes, never computed styles)
    expect(button.classList.contains('group')).toBe(true);
    expect(button.className).toContain('hover:opacity-100');
    expect(button.className).toContain('opacity-50');
    expect(button.className).toContain('transition-all');
    expect(button.className).toContain('duration-200');
    const label = button.querySelector('.dcf-builder-dashboard-edit-button-label') as HTMLElement;
    expect(label.textContent).toContain('component.dashboard.edit_dashboard');
    expect(label.className).toContain('max-w-0');
    expect(label.className).toContain('group-hover:max-w-40');
    expect(label.className).toContain('group-hover:opacity-100');
  });

  it('C25: clicking the floating edit button switches to edit and emits modeChange', async () => {
    // the emission is proven through the two-way contract: the host's bound signal updates
    const hostFixture = TestBed.createComponent(ModeHostComponent);
    await hostFixture.whenStable();
    expect(hostFixture.componentInstance.mode()).toBe('view');
    const hostButton = hostFixture.nativeElement.querySelector(
      '.dcf-builder-dashboard-edit-button'
    ) as HTMLButtonElement;
    expect(hostButton).toBeTruthy();
    hostButton.click();
    await hostFixture.whenStable();
    expect(hostFixture.componentInstance.mode()).toBe('edit');
    expect(hostFixture.nativeElement.querySelector('.dcf-builder-dashboard-editor')).toBeTruthy();
    expect(hostFixture.nativeElement.querySelector('ngx-decaf-renderer')).toBeNull();
  });

  it('C26: invalid edit button position falls back to bottom-right', async () => {
    const fixture = await createDashboard(OperationKeys.CREATE, {
      mode: 'view',
      buttonEditPosition: 'middle-left' as never,
    });
    expect(fixture.componentInstance.buttonEditPosition()).toBe('bottom-right');
    const button = editButton(fixture);
    for (const token of builderDashboardTheme.editButtonPositions['bottom-right'].split(/\s+/).filter(Boolean)) {
      expect(button.classList.contains(token), token).toBe(true);
    }
    for (const position of BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS) {
      if (position === 'bottom-right') continue;
      for (const token of builderDashboardTheme.editButtonPositions[position].split(/\s+/).filter(Boolean)) {
        // only the dcf- hooks are guaranteed unique per anchor; shared utilities may repeat
        if (!token.startsWith('dcf-')) continue;
        expect(button.classList.contains(token), token).toBe(false);
      }
    }
  });

  it('C27: close returns to view without save; the button sits immediately left of Save Dashboard', async () => {
    const fixture = await createDashboard();
    const saved: DashDocument[] = [];
    fixture.componentInstance.saveEvent.subscribe((doc) => saved.push(doc));
    const actions = fixture.nativeElement.querySelector('.dcf-builder-dashboard-actions') as HTMLElement;
    const [closeHost, saveHost] = Array.from(actions.children) as HTMLElement[];
    // DOM order: Close immediately to the left of Save Dashboard
    expect((closeHost.querySelector('button') as HTMLElement).classList.contains('dcf-builder-dashboard-close')).toBe(
      true
    );
    expect(closeHost.textContent).toContain('component.dashboard.close');
    expect(saveHost.textContent).toContain('component.dashboard.save');
    (closeHost.querySelector('button') as HTMLElement).click();
    await fixture.whenStable();
    expect(fixture.componentInstance.mode()).toBe('view');
    expect(fixture.nativeElement.querySelector('ngx-decaf-renderer')).toBeTruthy();
    expect(saved).toHaveLength(0);
  });

  it('C28: edit dashboard labels translated through keys present in en.json and pt.json', async () => {
    const enDashboard = (enCatalog as { component: { dashboard: Record<string, string> } }).component.dashboard;
    const ptDashboard = (ptCatalog as { component: { dashboard: Record<string, string> } }).component.dashboard;
    for (const [key, expected] of [
      ['edit_dashboard', 'Edit Dashboard'],
      ['close', 'Close'],
    ] as const) {
      expect(enDashboard[key], `en ${key}`).toBe(expected);
      expect(ptDashboard[key], `pt ${key}`).toBeTruthy();
    }
    // the template binds the same keys (the loader-less TranslateModule renders the raw key)
    const viewFixture = await createDashboard(OperationKeys.CREATE, { mode: 'view' });
    const label = viewFixture.nativeElement.querySelector('.dcf-builder-dashboard-edit-button-label') as HTMLElement;
    expect(label.textContent).toContain('component.dashboard.edit_dashboard');
    const editFixture = await createDashboard();
    const close = editFixture.nativeElement.querySelector('.dcf-builder-dashboard-close') as HTMLElement;
    expect(close.textContent).toContain('component.dashboard.close');
  });

  it('C29: theme contract edit button — every new slot renders its class from the theme constant', async () => {
    const viewFixture = await createDashboard(OperationKeys.CREATE, { mode: 'view' });
    expectSlotRendered(viewFixture.nativeElement, builderDashboardTheme.editButton, 'editButton slot');
    expectSlotRendered(viewFixture.nativeElement, builderDashboardTheme.editButtonLabel, 'editButtonLabel slot');
    for (const position of BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS) {
      viewFixture.componentRef.setInput('buttonEditPosition', position);
      viewFixture.detectChanges();
      expectSlotRendered(
        viewFixture.nativeElement,
        builderDashboardTheme.editButtonPositions[position],
        `editButtonPositions[${position}]`
      );
    }
    const editFixture = await createDashboard();
    expectSlotRendered(editFixture.nativeElement, builderDashboardTheme.closeButton, 'closeButton slot');
  });

  it('C30: theme contract — every declared slot renders its class from the theme constant', async () => {
    // edit canvas: editor chrome, palette list and the save bar
    const editFixture = await createDashboard();
    const editSlots: [string, string][] = [
      ['root', builderDashboardTheme.root],
      ['editor', builderDashboardTheme.editor],
      ['palette', builderDashboardTheme.palette],
      ['paletteHeading', builderDashboardTheme.paletteHeading],
      ['paletteIcon', builderDashboardTheme.paletteIcon],
      ['paletteItems', builderDashboardTheme.paletteItems],
      ['paletteItem', builderDashboardTheme.paletteItem],
      ['paletteDrag', builderDashboardTheme.paletteDrag],
      ['paletteToggle', builderDashboardTheme.paletteToggle],
      ['configSummary', builderDashboardTheme.configSummary],
      ['configSummaryItem', builderDashboardTheme.configSummaryItem],
      ['workspace', builderDashboardTheme.workspace],
      ['canvasWrap', builderDashboardTheme.canvasWrap],
      ['canvas', builderDashboardTheme.canvas],
      ['actions', builderDashboardTheme.actions],
      ['closeButton', builderDashboardTheme.closeButton],
    ];
    for (const [slot, classes] of editSlots) {
      expectSlotRendered(editFixture.nativeElement, classes, `${slot} slot (edit)`);
    }

    // open settings panel: the settings group, its labels and the help icons
    editFixture.componentInstance.togglePanel();
    await editFixture.whenStable();
    const settingsSlots: [string, string][] = [
      ['settingsGroup', builderDashboardTheme.settingsGroup],
      ['settingsLabel', builderDashboardTheme.settingsLabel],
      ['settingsHelp', builderDashboardTheme.settingsHelp],
    ];
    for (const [slot, classes] of settingsSlots) {
      expectSlotRendered(editFixture.nativeElement, classes, `${slot} slot (settings)`);
    }

    // a placed palette entry: the tile markup the component builds around the grid node
    const placed = await createDashboard();
    placed.componentInstance.handleAddFromPalette(CARD_ENTRY);
    await placed.whenStable();
    const tileSlots: [string, string][] = [
      ['tile', builderDashboardTheme.tile],
      ['tileIcon', builderDashboardTheme.tileIcon],
      ['tileLabel', builderDashboardTheme.tileLabel],
      ['tileDelete', builderDashboardTheme.tileDelete],
    ];
    for (const [slot, classes] of tileSlots) {
      expectSlotRendered(placed.nativeElement, classes, `${slot} slot (placed tile)`);
    }

    // view surface: the read wrapper and the floating edit button family
    const view = await createDashboard(OperationKeys.CREATE, { mode: 'view' });
    expectSlotRendered(view.nativeElement, builderDashboardTheme.read, 'read slot');
    expectSlotRendered(view.nativeElement, builderDashboardTheme.editButton, 'editButton slot');
    expectSlotRendered(view.nativeElement, builderDashboardTheme.editButtonLabel, 'editButtonLabel slot');
    for (const position of BUILDER_DASHBOARD_EDIT_BUTTON_POSITIONS) {
      view.componentRef.setInput('buttonEditPosition', position);
      view.detectChanges();
      expectSlotRendered(
        view.nativeElement,
        builderDashboardTheme.editButtonPositions[position],
        `editButtonPositions[${position}]`
      );
    }

    // DELETE operation: the whole-dashboard confirmation surface
    const deleting = await createDashboard(OperationKeys.DELETE);
    const deleteSlots: [string, string][] = [
      ['delete', builderDashboardTheme.delete],
      ['confirmCard', builderDashboardTheme.confirmCard],
      ['confirmTitle', builderDashboardTheme.confirmTitle],
      ['confirmText', builderDashboardTheme.confirmText],
      ['confirmActions', builderDashboardTheme.confirmActions],
    ];
    for (const [slot, classes] of deleteSlots) {
      expectSlotRendered(deleting.nativeElement, classes, `${slot} slot (delete)`);
    }
  });

  it('C31: theme contract — the empty palette renders its slot when the catalog has no entries', async () => {
    const catalog = TestBed.inject(DcfDashboardCatalogService);
    const spy = vi.spyOn(catalog, 'palette').mockReturnValue([]);
    try {
      const fixture = await createDashboard();
      expect(fixture.componentInstance.palette()).toHaveLength(0);
      expectSlotRendered(fixture.nativeElement, builderDashboardTheme.paletteEmpty, 'paletteEmpty slot');
    } finally {
      spy.mockRestore();
    }
  });

  it('C32: the gap presets walk through the component — engine margin and summary', async () => {
    expect(Object.keys(DASHBOARD_GAP_MARGINS)).toEqual(['small', 'medium', 'large']);
    const fixture = await createDashboard();
    for (const gap of ['small', 'medium', 'large'] as const) {
      fixture.componentInstance.handleGapChange({ value: gap });
      await fixture.whenStable();
      expect(fixture.componentInstance.gap()).toBe(gap);
      expect(
        (gridInstance(fixture) as unknown as { opts: { margin?: number } }).opts.margin,
        `gap ${gap} reaches the engine margin`
      ).toBe(DASHBOARD_GAP_MARGINS[gap]);
      const summary = fixture.nativeElement.querySelector('.dcf-builder-dashboard-config-summary')?.textContent ?? '';
      expect(summary, `gap ${gap} reaches the summary`).toContain(`component.dashboard.gap_${gap}`);
    }
  });

  it('C33: the density presets walk through the component — engine cell height and summary', async () => {
    expect(Object.keys(DASHBOARD_CELL_HEIGHTS)).toEqual(['compact', 'default', 'large']);
    const fixture = await createDashboard();
    for (const density of ['compact', 'default', 'large'] as const) {
      fixture.componentInstance.handleDensityChange({ value: density });
      await fixture.whenStable();
      expect(fixture.componentInstance.density()).toBe(density);
      expect(
        gridEl(fixture).style.getPropertyValue('--gs-cell-height'),
        `density ${density} reaches the engine cell height`
      ).toBe(`${DASHBOARD_CELL_HEIGHTS[density]}px`);
      const summary = fixture.nativeElement.querySelector('.dcf-builder-dashboard-config-summary')?.textContent ?? '';
      expect(summary, `density ${density} reaches the summary`).toContain(`component.dashboard.density_${density}`);
    }
  });
});
