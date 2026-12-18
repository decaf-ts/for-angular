import { Component, computed, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Condition, OrderDirection, pk, Repository } from '@decaf-ts/core';
import { Model, model, required } from '@decaf-ts/decorator-validation';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { provideTestEngine } from '../../../tests/TestEngine';
import { DcfRepositoryDirective } from './repository.directive';

/**
 * @description Minimal model used to exercise the repository directive against a real repository.
 * @summary Fifteen records are seeded once per file (the RAM window is the test process), giving
 * two pages at the default limit of 10.
 * @class RepositoryDirectiveFixtureModel
 */
@model()
class RepositoryDirectiveFixtureModel extends Model {
  /**
   * @description Numeric primary key.
   */
  @pk({ type: Number })
  id!: number;

  /**
   * @description Required display name.
   */
  @required()
  name!: string;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

@model()
class RepositoryDirectiveSecondModel extends Model {
  @pk({ type: Number })
  id!: number;

  constructor(args?: Record<string, unknown>) {
    super(args);
  }
}

/**
 * @description Concrete component exposing the abstract repository directive to TestBed.
 * @summary Rendering the directive as a root component satisfies its constructor `inject()` calls
 * (change detector, optional DB adapter) without any template.
 * @class TestRepositoryComponent
 * @extends {DcfRepositoryDirective<RepositoryDirectiveFixtureModel>}
 */
@Component({ template: '', standalone: true })
class TestRepositoryComponent extends DcfRepositoryDirective<RepositoryDirectiveFixtureModel> {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  // Public constructor override: the LoggedClass chain carries a protected constructor, which
  // TestBed.createComponent would otherwise reject.
  constructor() {
    super();
  }
}

describe('DcfRepositoryDirective', () => {
  let fixture: ComponentFixture<TestRepositoryComponent>;
  let component: TestRepositoryComponent;

  beforeAll(async () => {
    TestBed.configureTestingModule({
      imports: [TestRepositoryComponent],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    });
    // Resolve by RepositoryDirectiveFixtureModel.name, not a string literal: the unit-test
    // builder bundles every spec file into one chunk, and esbuild renames a colliding
    // module-scope class binding (e.g. to `...Model2`) — Model.register() registers under
    // that actual runtime name, so a hardcoded literal can silently miss.
    const repo = Repository.forModel(RepositoryDirectiveFixtureModel);
    if (!repo) {
      throw new Error('RepositoryDirectiveFixtureModel repository not registered');
    }
    for (let i = 1; i <= 15; i++) {
      await repo.create(new RepositoryDirectiveFixtureModel({ id: i, name: `item-${i}` }));
    }
  });

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TestRepositoryComponent],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    }).compileComponents();
    fixture = TestBed.createComponent(TestRepositoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('resolves the repository context and model metadata from the model', async () => {
    component.model.set(new RepositoryDirectiveFixtureModel({ name: 'context' }));

    const result = await component.page(1);

    expect(component.repository).toBeDefined();
    expect(component.pk()).toBe('id');
    expect(component.pkType()).toBe('Number');
    expect(result.records.length).toBe(10);
  });

  it('returns the requested page with normalized pagination markers', async () => {
    component.model.set(new RepositoryDirectiveFixtureModel({ name: 'context' }));

    const first = await component.page(1);
    expect(first.records.length).toBe(10);
    // RAM paginators expose _recordCount: the normalized total resolves to the seeded size.
    expect(first.total).toBe(15);

    const second = await component.page(2);
    expect(second.records.length).toBe(5);
    expect(second.total).toBe(15);
  });

  it('reuses the paginator across pages so cursors keep their position', async () => {
    component.model.set(new RepositoryDirectiveFixtureModel({ name: 'context' }));

    const first = await component.page(1);
    const second = await component.page(2);

    // Sequential reads of the same cached paginator: page 2 holds the remaining records.
    expect(first.records.length).toBe(10);
    expect(second.records.length).toBe(5);
    const ids = second.records.map((record) => record.id);
    expect(ids.some((id) => first.records.some((record) => record.id === id))).toBe(false);
  });

  it('reads a filtered page through the query API without touching the cached paginator', async () => {
    component.model.set(new RepositoryDirectiveFixtureModel({ name: 'context' }));

    const unfiltered = await component.page(1);
    expect(unfiltered.records.length).toBe(10);

    const filtered = await component.page(
      1,
      10,
      OrderDirection.ASC,
      Condition.attribute<RepositoryDirectiveFixtureModel>('name' as keyof RepositoryDirectiveFixtureModel).eq(
        'item-3'
      ),
      'name' as keyof RepositoryDirectiveFixtureModel
    );
    expect(filtered.records.length).toBe(1);
    // Filtered reads are complete match sets: the length is the total, no cursor involved.
    expect(filtered.total).toBe(1);
    expect(filtered.bookmark).toBeUndefined();

    // The unfiltered cursor survives the filtered read, so clearing a search lands on page 1.
    const restored = await component.page(1);
    expect(restored.records.length).toBe(10);
  });

  it('keeps the explicitly assigned repository context untouched', async () => {
    const resolved = Repository.forModel(RepositoryDirectiveFixtureModel);
    if (!resolved) {
      throw new Error('RepositoryDirectiveFixtureModel repository not registered');
    }
    component.repository = resolved as never;

    expect(component.repository).toBe(resolved);
  });

  it('does not overwrite an explicit context when a model is set afterwards', async () => {
    const resolved = Repository.forModel(RepositoryDirectiveFixtureModel);
    if (!resolved) {
      throw new Error('RepositoryDirectiveFixtureModel repository not registered');
    }
    component.repository = resolved as never;
    component.model.set(new RepositoryDirectiveFixtureModel({ name: 'context' }));

    expect(component.repository).toBe(resolved);
    // The context field itself holds the assignment (protected storage, one source of truth).
    expect((component as unknown as { context: unknown }).context).toBe(resolved);
  });

  it('resolves a new repository when the model identity changes', () => {
    const first = Repository.forModel(RepositoryDirectiveFixtureModel);
    const second = Repository.forModel(RepositoryDirectiveSecondModel);
    if (!first || !second) throw new Error('Fixture repositories not registered');

    component.model.set(new RepositoryDirectiveFixtureModel({ id: 1 }));
    expect(component.repository.class).toBe(first.class);

    component.model.set(new RepositoryDirectiveSecondModel({ id: 2 }));
    expect(component.repository.class).toBe(second.class);
  });
});
