/**
 * @module lib/engine/contract/engine-selection-contract.spec
 * @description Characterization of the engine statics that turn class decorations into decisions.
 * @summary The engine is the only reader of `@uimodel`/`@uilistmodel` (Decision, 2026-10-02):
 * `modelSupport`, `resolveOperation`, `getDecoratedOperation`, `toItemDefinition` and
 * `resolveModelComponent`. Expectations were observed from the current source; explicit tags
 * override the model decoration, then list mode applies without an operation, then `@uimodel`.
 */
import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilistmodel, uilistprop, uimodel } from '@decaf-ts/ui-decorators';
import { provideTestEngine } from '../../../tests/TestEngine';
import { NgxRenderingEngine } from '../NgxRenderingEngine';

/** @description Form-only model: `@uimodel` without `@uilistmodel`. */
@uimodel('app-form', {})
@model()
class SelFormOnly extends Model {
  constructor(args: ModelArg<SelFormOnly> = {}) {
    super(args);
  }
}

/** @description Page model pinned to one operation through `@uimodel` props. */
@uimodel('app-pinned', { operation: OperationKeys.CREATE })
@model()
class SelPinned extends Model {
  constructor(args: ModelArg<SelPinned> = {}) {
    super(args);
  }
}

/** @description CRUD model with list mode: `@uimodel` (form) + `@uilistmodel` (item). */
@uilistmodel('app-row', { icon: 'ti-row' })
@uimodel('app-crud', {})
@model()
class SelListed extends Model {
  /** @description Mapped to the item title. */
  @uilistprop('title')
  @uielement('ngx-decaf-crud-field', {})
  name!: string;

  constructor(args: ModelArg<SelListed> = {}) {
    super(args);
  }
}

/** @description Registered model without any ui decoration. */
@model()
class SelUndecorated extends Model {
  constructor(args: ModelArg<SelUndecorated> = {}) {
    super(args);
  }
}

describe('engine selection contract — decoration-derived decisions', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [...provideTestEngine()],
    }).compileComponents();
  });

  describe('modelSupport list flag', () => {
    it('is true with @uilistmodel, false for a known form-only model', () => {
      expect(NgxRenderingEngine.modelSupport(SelListed)?.list).toBe(true);
      expect(NgxRenderingEngine.modelSupport(SelFormOnly)?.list).toBe(false);
    });

    it('accepts an instance and a registered name', () => {
      expect(NgxRenderingEngine.modelSupport(new SelListed())?.list).toBe(true);
      expect(NgxRenderingEngine.modelSupport(SelListed.name)?.list).toBe(true);
      expect(NgxRenderingEngine.modelSupport(SelFormOnly.name)?.list).toBe(false);
    });

    it('returns false for undecorated models and undefined for unknown names or lazy loaders', () => {
      expect(NgxRenderingEngine.modelSupport(SelUndecorated)?.list).toBe(false);
      expect(NgxRenderingEngine.modelSupport('NoSuchRegisteredModel')?.list).toBeUndefined();
      const loader = (async () => SelListed) as never;
      expect(NgxRenderingEngine.modelSupport(loader)?.list).toBeUndefined();
    });
  });

  describe('resolveOperation', () => {
    it('an explicit operation always wins', () => {
      expect(NgxRenderingEngine.resolveOperation(SelFormOnly, OperationKeys.UPDATE)).toBe(OperationKeys.UPDATE);
    });

    it('a form-only model with no operation resolves to CREATE', () => {
      expect(NgxRenderingEngine.resolveOperation(SelFormOnly, undefined)).toBe(OperationKeys.CREATE);
    });

    it('a model with list mode, or an unknown one, keeps the empty operation (list view)', () => {
      expect(NgxRenderingEngine.resolveOperation(SelListed, undefined)).toBeUndefined();
      expect(NgxRenderingEngine.resolveOperation(SelUndecorated, undefined)).toBeUndefined();
      expect(NgxRenderingEngine.resolveOperation(undefined, undefined)).toBeUndefined();
    });
  });

  describe('getDecoratedOperation', () => {
    it('reads the operation pinned in @uimodel props, otherwise undefined', () => {
      expect(NgxRenderingEngine.getDecoratedOperation(SelPinned)).toBe(OperationKeys.CREATE);
      expect(NgxRenderingEngine.getDecoratedOperation(new SelPinned())).toBe(OperationKeys.CREATE);
      expect(NgxRenderingEngine.getDecoratedOperation(SelListed)).toBeUndefined();
      expect(NgxRenderingEngine.getDecoratedOperation(SelFormOnly)).toBeUndefined();
      expect(NgxRenderingEngine.getDecoratedOperation(SelUndecorated)).toBeUndefined();
      expect(NgxRenderingEngine.getDecoratedOperation('NoSuchRegisteredModel' as never)).toBeUndefined();
    });
  });

  describe('toItemDefinition', () => {
    it('returns the @uilistmodel item tag and the @uilistprop mapper', () => {
      expect(NgxRenderingEngine.toItemDefinition(SelListed)).toEqual({
        tag: 'app-row',
        mapper: { title: 'name' },
      });
    });

    it('falls back to the default item tag with an empty mapper when nothing is declared', () => {
      expect(NgxRenderingEngine.toItemDefinition(SelFormOnly)).toEqual({ tag: 'ngx-decaf-list-item', mapper: {} });
    });

    it('hands out copies: mutating the result never alters the cached decoration', () => {
      const first = NgxRenderingEngine.toItemDefinition(SelListed);
      (first!.mapper as Record<string, string>)['hacked'] = 'x';
      expect(NgxRenderingEngine.toItemDefinition(SelListed)!.mapper).toEqual({ title: 'name' });
    });
  });

  describe('resolveModelComponent precedence', () => {
    it('list mode and no operation: the fixed list container, NOT the item tag', () => {
      expect(NgxRenderingEngine.resolveModelComponent(SelListed)).toBe(NgxRenderingEngine.LIST_CONTAINER_TAG);
      expect(NgxRenderingEngine.LIST_CONTAINER_TAG).toBe('ngx-decaf-list');
    });

    it('a CRUD operation selects the @uimodel tag even when the model has list mode', () => {
      expect(NgxRenderingEngine.resolveModelComponent(SelListed, { operation: OperationKeys.UPDATE })).toBe('app-crud');
    });

    it('a form-only model renders its @uimodel tag with or without operation', () => {
      expect(NgxRenderingEngine.resolveModelComponent(SelFormOnly)).toBe('app-form');
      expect(NgxRenderingEngine.resolveModelComponent(SelFormOnly, { operation: OperationKeys.CREATE })).toBe(
        'app-form'
      );
    });

    it('an explicit component beats everything', () => {
      expect(
        NgxRenderingEngine.resolveModelComponent(SelListed, {
          explicitTag: 'app-explicit',
          operation: OperationKeys.UPDATE,
        })
      ).toBe('app-explicit');
    });

    it('an explicit tag wins for one operation without an operation map', () => {
      expect(
        NgxRenderingEngine.resolveModelComponent(SelListed, {
          operation: OperationKeys.UPDATE,
          explicitTag: 'app-update',
        })
      ).toBe('app-update');
    });

    it('is undefined when the model has no @uimodel tag at all', () => {
      expect(NgxRenderingEngine.resolveModelComponent(SelUndecorated)).toBeUndefined();
    });
  });
});
