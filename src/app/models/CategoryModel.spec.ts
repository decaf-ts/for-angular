import { TestBed } from '@angular/core/testing';
import { Context } from '@decaf-ts/core';
import type { RamFlags } from '@decaf-ts/core/ram';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { type Constructor, Metadata } from '@decaf-ts/decoration';
import { Model } from '@decaf-ts/decorator-validation';
import { HTML5InputTypes, UIKeys } from '@decaf-ts/ui-decorators';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { beforeEach, describe, expect, it } from 'vitest';
import en from '../../assets/i18n/en.json';
import pt from '../../assets/i18n/pt.json';
import { getModelAndRepository } from '../../lib/engine';
import { SessionRamAdapter } from '../../lib/shared/SessionRamAdapter';
import { provideTestEngine } from '../../tests/TestEngine';
import { CategoryModel } from './CategoryModel';

describe('CategoryModel', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [...provideTestEngine({ withDbAdapter: true })],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', en, true);
    translate.setTranslation('pt', pt, true);
    translate.use('en');
  });

  it('resolves through getModelAndRepository with pk id', () => {
    // The unit-test bundle concatenates every spec file into one chunk; when more than one
    // module-scope binding is literally named `CategoryModel`, esbuild renames one to avoid a
    // collision (e.g. `CategoryModel2`), and Model.register() registers under that runtime
    // name. Resolve by CategoryModel.name (never the 'CategoryModel' string literal) so the
    // lookup tracks whatever name the decorator actually registered under, in this bundle or
    // the real app build.
    const resolved = getModelAndRepository(CategoryModel.name);
    expect(resolved).toBeDefined();
    expect(resolved?.modelName).toBe(CategoryModel.name);
    // The decaf-ts reactive layer derives per-instance proxy subclasses, so constructor
    // identity against the base class never holds; instanceof is the honest check.
    expect(resolved?.model).toBeInstanceOf(CategoryModel);
    expect(resolved?.pk).toBe('id');
    expect(resolved?.pkType).toBe('Number');
    expect(resolved?.repository).toBeDefined();
  });

  it('carries the upstream render metadata', () => {
    const meta = Model as unknown as {
      uiModelOf: (c: Constructor) => { tag?: string } | undefined;
      uiListModelOf: (c: Constructor) => { item?: { tag?: string }; icon?: string } | undefined;
      pk: (c: Constructor) => { attribute?: string; type?: unknown } | undefined;
      uiIsHiddenOn: (c: Constructor, prop: string, op: string) => boolean;
      uiDecorationOf: (c: Constructor, prop: string) => Record<string, any>;
      uiElementOf: (c: Constructor, prop: string) => { tag?: string; props?: Record<string, any> } | undefined;
    };

    // Class-level UI decorators
    const uiModel = meta.uiModelOf(CategoryModel as never);
    expect(uiModel?.tag).toBe('ngx-decaf-crud-form');

    const uiListModel = meta.uiListModelOf(CategoryModel as never) as any;
    expect(uiListModel?.item?.tag).toBe('ngx-decaf-list-item');
    expect(uiListModel?.item?.props?.icon).toBe('ti-cup');

    // Primary key & id field
    const pk = (Model as any).pk(CategoryModel as never);
    expect(pk).toBe('id');
    const pkProps = (Model as any).pkProps(CategoryModel as never);
    expect(pkProps?.type).toBe(Number);
    const metaObj = Metadata.get(CategoryModel) as any;
    expect(meta.uiIsHiddenOn(CategoryModel as never, 'id', OperationKeys.CREATE)).toBe(true);
    expect(metaObj?.validation?.id?.readonly).toBeDefined();

    const idDecs = meta.uiDecorationOf(CategoryModel as never, 'id');
    expect(idDecs[UIKeys.UILISTPROP]?.name).toBe('uid');

    // Name field
    expect(metaObj?.validation?.name?.required).toBeDefined();
    const nameDecs = meta.uiDecorationOf(CategoryModel as never, 'name');
    expect(nameDecs[UIKeys.UILISTPROP]?.name).toBe('title');
    const nameElement = meta.uiElementOf(CategoryModel as never, 'name');
    expect(nameElement?.props?.['label']).toBe('category.name.label');
    expect(nameElement?.props?.['placeholder']).toBe('category.name.placeholder');

    // Sets field (radio default 'all')
    const setsElement = meta.uiElementOf(CategoryModel as never, 'sets');
    expect(setsElement?.props?.['type']).toBe(HTML5InputTypes.RADIO);
    expect(setsElement?.props?.['label']).toBe('category.period.label');
    expect(setsElement?.props?.['translatable']).toBe(true);
    expect(setsElement?.props?.['options']).toEqual([
      { text: 'category.period.options.all', value: 'all' },
      { text: 'category.period.options.fifteen', value: 'fifteen' },
      { text: 'category.period.options.month', value: 'month' },
      { text: 'category.period.options.year', value: 'year' },
    ]);

    // No constructor defaults (super(args) only, per project decision) — a bare `new
    // CategoryModel()` leaves `sets` unset; only an explicitly passed value is honored.
    const customInstance = new CategoryModel({ sets: 'month' });
    expect(customInstance.sets).toBe('month');

    // Description field
    const descDecs = meta.uiDecorationOf(CategoryModel as never, 'description');
    expect(descDecs[UIKeys.UILISTPROP]?.name).toBe('description');
    const descElement = meta.uiElementOf(CategoryModel as never, 'description');
    expect(descElement?.props?.['type']).toBe('textarea');
    expect(descElement?.props?.['label']).toBe('category.description.label');
    expect(descElement?.props?.['placeholder']).toBe('category.description.placeholder');

    // CreatedAt field: hidden on both CREATE and UPDATE forms (display-only via uilistprop 'info'
    // in the list) — matches the toolkit's HLFBaseModel.createdAt convention. Rendering it as an
    // UPDATE form control submitted the bound Date through NgxFormService.getFormData's generic
    // branch, which stringified it incompatibly with the @timestamp format on every update.
    expect(meta.uiIsHiddenOn(CategoryModel as never, 'createdAt', OperationKeys.CREATE)).toBe(true);
    expect(meta.uiIsHiddenOn(CategoryModel as never, 'createdAt', OperationKeys.UPDATE)).toBe(true);
    const createdDecs = meta.uiDecorationOf(CategoryModel as never, 'createdAt');
    expect(createdDecs[UIKeys.UILISTPROP]?.name).toBe('info');
    const createdElement = meta.uiElementOf(CategoryModel as never, 'createdAt');
    // The @uielement config only carries label + readonly (no type/placeholder): rendering
    // it as an editable-looking field is exactly what broke UPDATE via getFormData.
    expect(createdElement?.props?.['type']).toBeUndefined();
    expect(createdElement?.props?.['readonly']).toBe(true);
  });

  it('resolves the upstream category label and placeholder strings through translation', () => {
    const translate = TestBed.inject(TranslateService);
    const meta = Model as unknown as {
      uiElementOf: (c: Constructor, prop: string) => { tag?: string; props?: Record<string, any> } | undefined;
    };

    const nameElement = meta.uiElementOf(CategoryModel as never, 'name');
    const descElement = meta.uiElementOf(CategoryModel as never, 'description');

    // English resolution
    translate.use('en');
    expect(translate.instant(nameElement?.props?.['label'])).toBe('Category name');
    expect(translate.instant(nameElement?.props?.['placeholder'])).toBe('Type the category');
    expect(translate.instant(descElement?.props?.['label'])).toBe('Category Description');
    expect(translate.instant(descElement?.props?.['placeholder'])).toBe('Describe the category (optional)');

    // Portuguese resolution
    translate.use('pt');
    expect(translate.instant(nameElement?.props?.['label'])).toBe('Nome da categoria');
    expect(translate.instant(nameElement?.props?.['placeholder'])).toBe('Introduza a categoria');
    expect(translate.instant(descElement?.props?.['label'])).toBe('Descrição da categoria');
    expect(translate.instant(descElement?.props?.['placeholder'])).toBe('Descreva a categoria (opcional)');
  });

  it('updates a reloaded CategoryModel while preserving its Date timestamp', async () => {
    const dbName = 'category-update-date-regression';
    window.localStorage.removeItem(dbName);
    const createdAt = new Date('2026-01-01T10:00:00.000Z');
    const writer = new SessionRamAdapter({ user: '', dbName }, 'category-date-writer');
    await writer.create(
      CategoryModel,
      701,
      { id: 701, name: 'Before', sets: 'all', createdAt, updatedAt: createdAt },
      new Context<RamFlags>()
    );

    const reader = new SessionRamAdapter({ user: '', dbName }, 'category-date-reader');
    const table = Model.tableName(CategoryModel);
    // SessionRamAdapter is now a verbatim copy of upstream (plain JSON.stringify/parse, no
    // Date $date replacer/reviver — see LESSONS L-077). A second instance reading the same
    // localStorage snapshot therefore rehydrates `createdAt` as the ISO string it was
    // serialized as, not a Date instance; only Model.build (through the @date setter) turns
    // it back into a real Date. The regression this test guards against is that the round
    // trip still carries the SAME instant and the record still builds without validation
    // errors after an UPDATE — not that the raw client map holds a Date object.
    const reloaded = reader.client.get(table)?.get(701) as Record<string, unknown>;
    expect(new Date(reloaded['createdAt'] as string).toISOString()).toBe(createdAt.toISOString());
    reloaded['name'] = 'After';
    await reader.update(CategoryModel, 701, reloaded, new Context<RamFlags>());

    const updated = reader.client.get(table)?.get(701) as Record<string, unknown>;
    expect(updated['name']).toBe('After');
    expect(new Date(updated['createdAt'] as string).toISOString()).toBe(createdAt.toISOString());
    const rebuilt = Model.build(updated, CategoryModel.name);
    expect(rebuilt.hasErrors()).toBeUndefined();
    const typed = rebuilt as unknown as CategoryModel;
    expect(typed.createdAt).toBeInstanceOf(Date);
    expect(typed.updatedAt).toBeInstanceOf(Date);
    expect(typed.createdAt.getTime()).toBe(createdAt.getTime());
    expect(typed.updatedAt.getTime()).toBe(createdAt.getTime());
  });
});
