/**
 * @module app/pages/model/model.page.spec
 * @description Unit tests for the ModelPage operation normalization, mapper entries and record forms.
 * @summary Covers BUG-22-09-2026-08: unknown operations (e.g. the `/list` URL alias) must
 * resolve to the list mode. The record form specs drive the routed page against the RAM adapter:
 * submit must update the routed record (the renderer needs `modelId` to load what it persists)
 * and the form must own the only Back button.
 */
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Repository } from '@decaf-ts/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import type { CrudOperations } from '@decaf-ts/db-decorators';
import { TranslateModule } from '@ngx-translate/core';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { CategoryModel } from '../../models/CategoryModel';
import { normalizeOperation } from './model.page';
import { ModelPage } from './model.page';

const OPERATIONS: CrudOperations[] = [
  OperationKeys.CREATE,
  OperationKeys.READ,
  OperationKeys.UPDATE,
  OperationKeys.DELETE,
];

describe('normalizeOperation', () => {
  it('resolves an unknown operation such as the /list alias to list mode', () => {
    expect(normalizeOperation('list', OPERATIONS)).toBe('');
    expect(normalizeOperation('unknown', OPERATIONS)).toBe('');
    expect(normalizeOperation(undefined, OPERATIONS)).toBe('');
  });

  it('keeps real CRUD operations for the form view', () => {
    expect(normalizeOperation('create', OPERATIONS)).toBe('create');
    expect(normalizeOperation('read', OPERATIONS)).toBe('read');
    expect(normalizeOperation('update', OPERATIONS)).toBe('update');
    expect(normalizeOperation('delete', OPERATIONS)).toBe('delete');
  });
});

describe('ModelPage mapper entries', () => {
  it('LRM-C9: reads an object mapper entry through its property name', () => {
    const item = { createdAt: '2026-10-14' };
    const page = Object.assign(Object.create(ModelPage.prototype), {
      listMetadata: { mapper: { info: { property: 'createdAt' } } },
    }) as ModelPage;

    expect(page.getItemField(item, 'info')).toBe('2026-10-14');
  });
});

describe('ModelPage record forms', () => {
  /**
   * @description Creates one category and opens the routed page on it.
   * @param {Function} url - Builds the target URL from the created record id.
   * @return {Promise<Object>} The harness, host element, repository and created record.
   */
  async function open(url: (id: number) => string) {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        ...provideTestEngine({ withDbAdapter: true }),
        provideRouter(
          [{ path: 'model/:modelName/:operation/:modelId', component: ModelPage }],
          withComponentInputBinding()
        ),
      ],
    }).compileComponents();
    const repo = Repository.forModel(CategoryModel);
    const record = await repo.create(new CategoryModel({ name: 'before', sets: 'all' }));
    const harness = await RouterTestingHarness.create(url(record.id));
    const el = harness.routeNativeElement as HTMLElement;
    return { harness, el, repo, record };
  }

  it('updates the routed record on submit instead of creating a new one', async () => {
    const { harness, el, repo, record } = await open((id) => `/model/${CategoryModel.name}/update/${id}`);
    const total = (await repo.select().execute()).length;
    const input = await vi.waitFor(() => {
      harness.detectChanges();
      const field = el.querySelector<HTMLInputElement>('[data-name="name"] input');
      expect(field?.value).toBe('before');
      return field as HTMLInputElement;
    });
    input.value = 'after';
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLButtonElement>('[data-testid="submit-btn"] button')?.click();

    await vi.waitFor(async () => expect((await repo.read(record.id)).name).toBe('after'));
    expect((await repo.select().execute()).length).toBe(total);
  });

  it('renders a single Back button, the one owned by the form', async () => {
    const { harness, el } = await open((id) => `/model/${CategoryModel.name}/read/${id}`);
    await vi.waitFor(() => {
      harness.detectChanges();
      expect(el.querySelector('[data-testid="back-btn"]')).toBeTruthy();
    });
    expect(el.querySelector('[data-testid="form-back-button"]')).toBeNull();
  });
});
