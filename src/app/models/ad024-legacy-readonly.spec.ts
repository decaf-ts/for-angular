/**
 * @module app/models/ad024-legacy-readonly.spec
 * @description The legacy AD-024 rule keeps the demo models' `@hideOn(CREATE)` id fields as before on
 * `@decaf-ts/ui-decorators` 1.5.0: hidden on CREATE, read-only text in any other operation. The
 * operations now come from the model metadata (stamped by the engine), not from authored `props.hidden`.
 */
import { TestBed } from '@angular/core/testing';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { TranslateModule } from '@ngx-translate/core';
import { NgxRenderingEngine } from '../../lib/engine/NgxRenderingEngine';
import type { KeyValue } from '../../lib/shared/types';
import { provideTestEngine, registerProductionRendererComponents } from '../../tests/TestEngine';
import { Account } from './alfred/Account';
import { CategoryModel } from './CategoryModel';
import { HandlersDemoModel } from './HandlersDemoModel';
import { NoOperationDemoModel } from './NoOperationDemoModel';

describe('AD-024 legacy read-only rule on the demo models', () => {
  beforeEach(async () => {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [...provideTestEngine()],
    }).compileComponents();
  });

  const cases: Array<[string, () => Model]> = [
    ['CategoryModel', () => new CategoryModel()],
    ['Account', () => new Account()],
    ['NoOperationDemoModel', () => new NoOperationDemoModel()],
    ['HandlersDemoModel', () => new HandlersDemoModel()],
  ];

  for (const [name, build] of cases) {
    it(`${name}.id is hidden on CREATE and forced read-only on UPDATE and READ`, () => {
      const engine = NgxRenderingEngine.instance();
      const idOf = (operation: string): KeyValue | undefined =>
        engine.getDecorators(build(), { operation }).children?.find((c) => c.props?.['name'] === 'id')?.props as
          KeyValue | undefined;

      expect(idOf(OperationKeys.CREATE)?.['visibility']).toEqual({ hidden: true });
      for (const operation of [OperationKeys.UPDATE, OperationKeys.READ]) {
        const props = idOf(operation);
        expect(props?.['visibility']).toEqual({ hidden: false });
        expect(props?.['hidden']).toBeUndefined();
        expect(props?.[NgxRenderingEngine.HIDDEN_ON_KEY]).toContain(OperationKeys.CREATE);
        expect(NgxRenderingEngine.isLegacyReadonly(props, operation)).toBe(true);
      }
    });
  }
});
