import { signal } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { DashDocument, DashPlacement } from '../../builders/dashboard/builder-dashboard.types';
import { BuilderDashboardHandler } from './BuilderDashboardHandler';

const PLACEMENT: DashPlacement = {
  id: 'tile-1',
  tag: 'ngx-decaf-card',
  col: 1,
  row: 1,
  cols: 2,
  rows: 1,
  config: {},
};

const DOCUMENT: DashDocument = { name: 'BuilderDashboard1', cols: 6, rows: 2, placements: [PLACEMENT] };

function fakeBuilder() {
  return {
    placements: signal<DashPlacement[]>([]),
    mode: signal<'edit' | 'view'>('edit'),
    cols: signal<number | string[]>(4),
    saveEvent: {},
    restoreDocument: () => undefined,
  };
}

function store(document: unknown): void {
  window.localStorage.setItem(BuilderDashboardHandler.STORAGE_KEY, typeof document === 'string' ? document : JSON.stringify(document));
}

function stored(): string | null {
  return window.localStorage.getItem(BuilderDashboardHandler.STORAGE_KEY);
}

describe('BuilderDashboardHandler', () => {
  beforeEach(() => {
    window.localStorage.removeItem(BuilderDashboardHandler.STORAGE_KEY);
    BuilderDashboardHandler.builder = undefined;
  });

  afterEach(() => {
    window.localStorage.removeItem(BuilderDashboardHandler.STORAGE_KEY);
    BuilderDashboardHandler.builder = undefined;
  });

  it('restores the saved composition on render in view mode', async () => {
    store(DOCUMENT);
    const builder = fakeBuilder();
    const handler = new BuilderDashboardHandler();
    await handler.render.call(builder, builder);
    expect(builder.cols()).toBe(6);
    expect(builder.placements()).toEqual([PLACEMENT]);
    expect(builder.mode()).toBe('view');
    expect(BuilderDashboardHandler.builder).toBe(builder);
  });

  it('leaves edit mode untouched when no composition is stored', async () => {
    const builder = fakeBuilder();
    const handler = new BuilderDashboardHandler();
    await handler.render.call(builder, builder);
    expect(builder.cols()).toBe(4);
    expect(builder.placements()).toEqual([]);
    expect(builder.mode()).toBe('edit');
  });

  it('ignores invalid JSON and non-DashDocument payloads', async () => {
    const handler = new BuilderDashboardHandler();
    store('not-json');
    const broken = fakeBuilder();
    await handler.render.call(broken, broken);
    expect(broken.mode()).toBe('edit');
    expect(broken.placements()).toEqual([]);

    store({ name: 'missing-placements', cols: 6 });
    const wrongShape = fakeBuilder();
    await handler.render.call(wrongShape, wrongShape);
    expect(wrongShape.mode()).toBe('edit');
    expect(wrongShape.cols()).toBe(4);
  });

  it('skips the cols write when the saved column count is not a positive integer', async () => {
    store({ ...DOCUMENT, cols: 0 });
    const builder = fakeBuilder();
    const handler = new BuilderDashboardHandler();
    await handler.render.call(builder, builder);
    expect(builder.cols()).toBe(4);
    expect(builder.placements()).toEqual([PLACEMENT]);
    expect(builder.mode()).toBe('view');
  });

  it('persists a DashDocument on submit and switches to view mode', async () => {
    const builder = fakeBuilder();
    const handler = new BuilderDashboardHandler();
    await handler.render.call(builder, builder);
    await handler.handle.call(builder, { name: 'Submit' }, DOCUMENT, undefined, OperationKeys.CREATE);
    expect(JSON.parse(stored() as string)).toEqual(DOCUMENT);
    expect(builder.mode()).toBe('view');
  });

  it('clears the stored composition and resets the builder on DELETE', async () => {
    store(DOCUMENT);
    const builder = fakeBuilder();
    const handler = new BuilderDashboardHandler();
    await handler.render.call(builder, builder);
    await handler.handle.call(builder, { name: 'Submit' }, {}, undefined, OperationKeys.DELETE);
    expect(stored()).toBeNull();
    expect(builder.placements()).toEqual([]);
    expect(builder.mode()).toBe('edit');
  });

  it('ignores a non-DashDocument submit payload', async () => {
    const builder = fakeBuilder();
    const handler = new BuilderDashboardHandler();
    await handler.render.call(builder, builder);
    await handler.handle.call(builder, { name: 'Submit' }, { name: 'no-placements' }, undefined, OperationKeys.CREATE);
    expect(stored()).toBeNull();
    expect(builder.mode()).toBe('edit');
  });

  it('resets the static capture when a new component instance renders', async () => {
    store(DOCUMENT);
    const first = fakeBuilder();
    const second = fakeBuilder();
    const handler = new BuilderDashboardHandler();
    await handler.render.call(first, first);
    await handler.render.call(second, second);
    expect(BuilderDashboardHandler.builder).toBe(second);
    await handler.handle.call(second, { name: 'Submit' }, DOCUMENT, undefined, OperationKeys.CREATE);
    expect(second.mode()).toBe('view');
  });
});
