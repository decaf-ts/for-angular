/**
 * @module app/models/alfred/moved-models.spec
 * @description The six Alfred models moved from `src/alfred` to `src/app/models/alfred` must keep the
 * exact rendering metadata they had at HEAD: the moved AIModel, AIVendor and Country re-declare the
 * audit timestamps with the `audit.*` labels and the `subinfo` list slot, while AIPersonalityTrait,
 * AIFeature and Pricing inherit the BaseModel audit fields (`alfred.*` labels, no `subinfo`).
 */
import { TestBed } from '@angular/core/testing';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { Model } from '@decaf-ts/decorator-validation';
import { TranslateModule } from '@ngx-translate/core';
import { NgxRenderingEngine } from '../../../lib/engine/NgxRenderingEngine';
import type { KeyValue } from '../../../lib/shared/types';
import { provideTestEngine, registerProductionRendererComponents } from '../../../tests/TestEngine';
import { AIFeature } from './AIFeature';
import { AIModel } from './AIModel';
import { AIPersonalityTrait } from './AIPersonalityTrait';
import { AIVendor } from './AIVendor';
import { Country } from './Country';
import { Pricing } from './Pricing';

type ModelBuilder = () => Model;

const withRedeclaredAudit: Array<[string, ModelBuilder]> = [
  ['AIModel', () => new AIModel()],
  ['AIVendor', () => new AIVendor()],
  ['Country', () => new Country()],
];

const inheritingAudit: Array<[string, ModelBuilder]> = [
  ['AIPersonalityTrait', () => new AIPersonalityTrait()],
  ['AIFeature', () => new AIFeature()],
  ['Pricing', () => new Pricing()],
];

describe('moved Alfred models keep their rendering metadata', () => {
  beforeEach(async () => {
    registerProductionRendererComponents();
    await TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [...provideTestEngine()],
    }).compileComponents();
  });

  const auditPropsOf = (model: Model, operation: string, prop: string): KeyValue | undefined =>
    NgxRenderingEngine.instance()
      .getDecorators(model, { operation })
      .children?.find((c) => c.props?.['name'] === prop)?.props as KeyValue | undefined;

  for (const [name, build] of withRedeclaredAudit) {
    it(`${name}: re-declared audit timestamps carry the audit.* labels and the subinfo list slot`, () => {
      const read = auditPropsOf(build(), OperationKeys.READ, 'createdAt');
      expect(read?.['label']).toBe('audit.createdAt.label');
      expect(read?.['placeholder']).toBe('audit.createdAt.placeholder');
      expect(read?.['readonly']).toBe(true);

      const updated = auditPropsOf(build(), OperationKeys.READ, 'updatedAt');
      expect(updated?.['label']).toBe('audit.updatedAt.label');
      expect(updated?.['placeholder']).toBe('audit.updatedAt.placeholder');
      expect(updated?.['readonly']).toBe(true);

      expect(auditPropsOf(build(), OperationKeys.CREATE, 'createdAt')?.['visibility']).toEqual({ hidden: true });
      expect(auditPropsOf(build(), OperationKeys.CREATE, 'updatedAt')?.['visibility']).toEqual({ hidden: true });
      expect(auditPropsOf(build(), OperationKeys.UPDATE, 'updatedAt')?.['visibility']).toEqual({ hidden: true });

      const mapper: Record<string, unknown> = { ...(NgxRenderingEngine.toItemDefinition(build())?.mapper ?? {}) };
      expect(mapper['subinfo']).toBe('updatedAt');
    });
  }

  for (const [name, build] of inheritingAudit) {
    it(`${name}: inherits the BaseModel audit labels and has no subinfo slot`, () => {
      const created = auditPropsOf(build(), OperationKeys.READ, 'createdAt');
      expect(created?.['label']).toBe('alfred.createdAt.label');
      const updated = auditPropsOf(build(), OperationKeys.READ, 'updatedAt');
      expect(updated?.['label']).toBe('alfred.updatedAt.label');

      const mapper: Record<string, unknown> = { ...(NgxRenderingEngine.toItemDefinition(build())?.mapper ?? {}) };
      expect(mapper['subinfo']).toBeUndefined();
    });
  }
});
