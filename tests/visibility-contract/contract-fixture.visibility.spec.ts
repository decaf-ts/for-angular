import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { NavController } from '@ionic/angular/standalone';
import { TranslateLoader, TranslateModule, TranslateParser } from '@ngx-translate/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { model, Model, ModelArg } from '@decaf-ts/decorator-validation';
import {
  hidden,
  hideFor,
  hideOn,
  showFor,
  uielement,
  uimodel,
  visibleIf,
  UI_VISIBILITY_CONTRACT_FIXTURE_HASH,
  UI_VISIBILITY_CONTRACT_FIXTURE_PATH,
  UI_VISIBILITY_CONTRACT_VERSION,
  UIVisibilityGateKind,
  UIVisibilityPredicate,
} from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../../src/lib/engine/NgxRenderingEngine';
import { NgxFormService } from '../../src/lib/services/NgxFormService';
import { LayoutComponent } from '../../src/lib/components/layout/layout.component';
import { CrudFieldComponent } from '../../src/lib/components/crud-field/crud-field.component';
import { ForAngularCommonModule } from '../../src/lib/for-angular-common.module';
import { I18nFakeLoader, I18nParser } from '../../src/lib/i18n';
import { KeyValue } from '../../src/lib/engine/types';

/**
 * SAA-3061 item 7 — shared fixture consumption.
 *
 * Loads B1's `ui-decorators/tests/contract/ui-visibility.contract.json`, verifies
 * its SHA-256 against `UI_VISIBILITY_CONTRACT_FIXTURE_HASH`, then drives the same
 * `scenario x context` matrix through every for-angular visibility consumer:
 *
 * - the rendering engine's resolved boolean (`props.visibility.hidden`);
 * - the real `ngx-decaf-layout` template's `dcf-hidden` binding;
 * - `NgxFormService` control registration and submitted payload inclusion;
 * - `CrudFieldComponent` render/hidden through its `visibility` input;
 * - "no exception" for any authored shape;
 * - authored `props.hidden` preserved verbatim (never coerced).
 *
 * Matrix: create/read/update/delete x namespaces alpha/beta x feature flags.
 */

type FixtureContext = {
  id: string;
  operation: string;
  namespaces: string[];
  flags: Record<string, boolean>;
};

type FixtureDecorator = {
  name: string;
  args?: unknown[];
  id?: string;
  kind?: UIVisibilityGateKind;
};

type FixtureScenario = {
  id: string;
  classGates: FixtureDecorator[];
  decorators: FixtureDecorator[];
  authoredHidden?: boolean | string | { kind: 'function'; onOperation: string } | null;
  expected: Record<string, { rendered: boolean; hidden: boolean }>;
};

type Fixture = {
  schema: string;
  contractVersion: number;
  fixtureVersion: number;
  contexts: FixtureContext[];
  scenarios: FixtureScenario[];
};

const resolvedUiDecorators = fs.realpathSync(require.resolve('@decaf-ts/ui-decorators'));
const UI_PACKAGE_ROOT = path.resolve(path.dirname(resolvedUiDecorators), '..', '..');
const FIXTURE_ABSOLUTE_PATH = path.join(
  UI_PACKAGE_ROOT,
  UI_VISIBILITY_CONTRACT_FIXTURE_PATH
);
const fixtureBytes = fs.readFileSync(FIXTURE_ABSOLUTE_PATH);
const fixture = JSON.parse(fixtureBytes.toString('utf8')) as Fixture;

const navControllerMock = {
  navigateRoot: jest.fn(),
  navigateForward: jest.fn(),
  navigateBack: jest.fn(),
};

const IMPORTED = [
  ForAngularCommonModule,
  LayoutComponent,
  CrudFieldComponent,
  TranslateModule.forRoot({
    loader: { provide: TranslateLoader, useClass: I18nFakeLoader },
    parser: { provide: TranslateParser, useClass: I18nParser },
  }),
];

function fixturePredicate(spec: FixtureDecorator): UIVisibilityPredicate {
  const arg = spec.args?.[0];
  if (arg === 'true') return () => true;
  if (arg === 'false') return () => false;
  if (typeof arg === 'string' && arg.startsWith('flag:')) {
    const flag = arg.slice('flag:'.length);
    return (context) => context.evaluateFlag?.(flag) ?? false;
  }
  throw new Error(
    `Unsupported fixture predicate for gate "${spec.id ?? spec.name}": ${String(arg)}`
  );
}

function applyGate(spec: FixtureDecorator, target: any, property?: string): void {
  switch (spec.name) {
    case 'hidden':
      hidden()(target, property);
      return;
    case 'hideOn':
      hideOn(...((spec.args ?? []) as any[]))(target, property);
      return;
    case 'hideFor':
      hideFor(...((spec.args ?? []) as string[]))(target, property);
      return;
    case 'showFor':
      showFor(...((spec.args ?? []) as string[]))(target, property);
      return;
    case 'visibleIf':
      visibleIf(fixturePredicate(spec), { id: spec.id, kind: spec.kind })(target, property);
      return;
    default:
      throw new Error(`Unsupported fixture decorator "${spec.name}"`);
  }
}

function authoredHiddenValue(spec: FixtureScenario['authoredHidden']): unknown {
  if (spec === null || spec === undefined) return undefined;
  if (typeof spec === 'object' && spec.kind === 'function') {
    return (context: { operation?: string }) => context?.operation === spec.onOperation;
  }
  return spec;
}

let scenarioModelSeq = 0;

const modelsByScenario = new Map<string, Model>();
const authoredByScenario = new Map<string, unknown>();

function buildScenarioModel(scenario: FixtureScenario): Model {
  class FixtureScenarioModel extends Model {
    field!: string;

    constructor(arg?: ModelArg<FixtureScenarioModel>) {
      super(arg);
    }
  }

  scenarioModelSeq += 1;
  Object.defineProperty(FixtureScenarioModel, 'name', {
    configurable: true,
    value: `ForAngularFixtureScenarioModel_${scenarioModelSeq}_${scenario.id}`,
  });

  const authored = authoredHiddenValue(scenario.authoredHidden);
  authoredByScenario.set(scenario.id, authored);
  uielement('input', { type: 'text', hidden: authored })(
    FixtureScenarioModel.prototype,
    'field'
  );
  for (const decorator of scenario.decorators)
    applyGate(decorator, FixtureScenarioModel.prototype, 'field');
  for (const gate of scenario.classGates) applyGate(gate, FixtureScenarioModel);

  const Wrapped = model()(FixtureScenarioModel) as typeof FixtureScenarioModel;
  uimodel('decaf-crud-form')(Wrapped);
  return new Wrapped({ field: 'value' });
}

function modelFor(scenario: FixtureScenario): Model {
  if (!modelsByScenario.has(scenario.id))
    modelsByScenario.set(scenario.id, buildScenarioModel(scenario));
  return modelsByScenario.get(scenario.id) as Model;
}

function renderProps(context: FixtureContext): Record<string, unknown> {
  return {
    operation: context.operation,
    namespaces: context.namespaces,
    evaluateFlag: (key: string) => context.flags[key] ?? false,
  };
}

function scenarioSubject(
  scenario: FixtureScenario,
  root: any
): any | undefined {
  if (scenario.classGates.length) return root;
  return root.children?.find((child: any) => child.props.name === 'field');
}

let formSeq = 0;

function buildForm(root: any): FormGroup {
  return NgxFormService.createFormFromChildren(
    `fixture-visibility-form-${formSeq++}`,
    false,
    root.children as any,
    root.props as any
  );
}

function expectAuthoredHiddenPreserved(scenario: FixtureScenario, subject: any): void {
  const authored = authoredByScenario.get(scenario.id);
  if (authored !== undefined) {
    // Booleans, strings and mapper references are preserved verbatim.
    expect(subject.props.hidden).toBe(authored);
    return;
  }
  const hiddenDecorator = scenario.decorators.find((d) => d.name === 'hidden');
  if (hiddenDecorator) {
    // @hidden() stays the full operations array, never coerced to `true`.
    expect(Array.isArray(subject.props.hidden)).toBe(true);
    expect(subject.props.hidden).toEqual([
      OperationKeys.CREATE,
      OperationKeys.READ,
      OperationKeys.UPDATE,
      OperationKeys.DELETE,
    ]);
    return;
  }
  const hideOnDecorator = scenario.decorators.find((d) => d.name === 'hideOn');
  if (hideOnDecorator) {
    expect(Array.isArray(subject.props.hidden)).toBe(true);
    expect(subject.props.hidden).toEqual(hideOnDecorator.args);
    return;
  }
  // Gates (@hideFor/@showFor/@visibleIf) and class gates are not authored hidden.
  expect(subject.props.hidden).toBeUndefined();
}

// Importing ForAngularCommonModule / the engine directives registers the
// singleton 'angular' engine at module load, so reuse it rather than creating a
// second engine (the ui-decorators registry rejects duplicate flavours).
const engine = NgxRenderingEngine.get() as unknown as NgxRenderingEngine;

describe('for-angular visibility contract fixture consumption (contract v2)', () => {
  beforeAll(async () => {
    await engine.initialize();
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: IMPORTED,
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    }).compileComponents();
  }));

  it('matches the shared fixture hash, path and contract version (drift gate)', () => {
    const actualHash = createHash('sha256').update(fixtureBytes).digest('hex');
    expect(actualHash).toBe(UI_VISIBILITY_CONTRACT_FIXTURE_HASH);
    expect(UI_VISIBILITY_CONTRACT_VERSION).toBe(2);
    expect(fixture.contractVersion).toBe(UI_VISIBILITY_CONTRACT_VERSION);
    expect(UI_VISIBILITY_CONTRACT_FIXTURE_PATH).toBe(
      'tests/contract/ui-visibility.contract.json'
    );
    expect(fixture.schema).toBe('decaf.ui-visibility.contract');
    expect(fixture.contexts).toHaveLength(13);
    expect(fixture.scenarios).toHaveLength(16);
  });

  it('declares an expectation for every scenario x context row', () => {
    for (const scenario of fixture.scenarios) {
      for (const context of fixture.contexts) {
        expect(scenario.expected[context.id]).toBeDefined();
      }
    }
  });

  it.each(fixture.scenarios.map((scenario) => [scenario.id, scenario] as const))(
    'engine produces the expected rendered/hidden rows for scenario %s',
    (_id, scenario) => {
      for (const context of fixture.contexts) {
        // "No exception": any authored shape must render without throwing.
        const root = engine.getDecorators(modelFor(scenario), renderProps(context));
        const expected = scenario.expected[context.id];

        // Contract invariant: every returned definition carries a boolean.
        expect(typeof root.props.visibility?.hidden).toBe('boolean');
        for (const child of root.children ?? []) {
          expect(typeof child.props.visibility?.hidden).toBe('boolean');
          // hideSatisfied is only the transitional mirror of !visibility.hidden.
          expect(child.props.hideSatisfied).toBe(child.props.visibility?.hidden !== true);
          expect(child.hideSatisfied).toBe(child.props.visibility?.hidden !== true);
        }
        if (root.renderSatisfied !== false) {
          expect(root.hideSatisfied).toBe(root.props.visibility?.hidden !== true);
        }

        const subject = scenarioSubject(scenario, root);
        const rendered = subject ? subject.renderSatisfied !== false : false;
        expect({ context: context.id, rendered }).toEqual({
          context: context.id,
          rendered: expected.rendered,
        });

        if (rendered) {
          expect({ context: context.id, hidden: subject.props.visibility?.hidden }).toEqual({
            context: context.id,
            hidden: expected.hidden,
          });
          expectAuthoredHiddenPreserved(scenario, subject);
        }
      }
    }
  );

  it('drives the real layout dcf-hidden binding from the engine-resolved rows', async () => {
    for (const context of fixture.contexts) {
      const rows: { scenario: FixtureScenario; expectedHidden: boolean; child: KeyValue }[] = [];

      for (const scenario of fixture.scenarios) {
        const root = engine.getDecorators(modelFor(scenario), renderProps(context));
        const subject = scenarioSubject(scenario, root);
        const expected = scenario.expected[context.id];
        if (!subject || subject.renderSatisfied === false || !expected.rendered) continue;

        rows.push({
          scenario,
          expectedHidden: expected.hidden,
          child: {
            tag: 'ngx-decaf-icon',
            props: {
              name: 'ti-eye',
              visibility: subject.props.visibility,
              hidden: subject.props.hidden,
            },
          } as KeyValue,
        });
      }

      const fixtureUnderTest = TestBed.createComponent(LayoutComponent);
      const component = fixtureUnderTest.componentInstance;
      component.children = rows.map((row) => row.child);
      component.rows = 1;
      component.cols = 1;
      fixtureUnderTest.detectChanges();
      await fixtureUnderTest.whenStable();
      fixtureUnderTest.detectChanges();

      const cols = Array.from(
        fixtureUnderTest.nativeElement.querySelectorAll('.dcf-grid-col')
      ) as HTMLElement[];
      expect(cols).toHaveLength(rows.length);

      cols.forEach((col, index) => {
        expect({
          context: context.id,
          scenario: rows[index].scenario.id,
          hidden: col.classList.contains('dcf-hidden'),
        }).toEqual({
          context: context.id,
          scenario: rows[index].scenario.id,
          hidden: rows[index].expectedHidden,
        });
        // A hidden column must never truncate the row.
        expect(!!col.querySelector('ngx-decaf-icon')).toBe(true);
      });
    }
  });

  it('registers form controls and includes payload keys only for visible rows', () => {
    for (const scenario of fixture.scenarios) {
      for (const context of fixture.contexts) {
        const root = engine.getDecorators(modelFor(scenario), renderProps(context));
        const expected = scenario.expected[context.id];
        const form = buildForm(root);
        const data = NgxFormService.getFormData(form);

        if (!expected.rendered) {
          // Render-denied: no definition to register; no payload key.
          expect(form.get('field')).toBeNull();
          expect(data).not.toHaveProperty('field');
          continue;
        }

        if (expected.hidden) {
          // Hidden-but-rendered (or hidden ancestor): no control, no payload.
          expect(form.get('field')).toBeNull();
          expect(data).not.toHaveProperty('field');
        } else {
          expect(form.get('field')).toBeTruthy();
          expect(data).toHaveProperty('field');
        }
      }
    }
  });

  it('excludes a hidden ancestor subtree and restores it with includeHidden', () => {
    const classHidden = fixture.scenarios.find((s) => s.id === 'classHidden') as FixtureScenario;
    const readAlpha = fixture.contexts.find((c) => c.id === 'read:alpha:off') as FixtureContext;

    const hiddenRoot = engine.getDecorators(modelFor(classHidden), renderProps(readAlpha));
    // The class root is hidden; the child keeps its own resolved boolean but the
    // form service must still exclude the whole subtree via the hidden parent.
    expect((hiddenRoot.props as any).visibility.hidden).toBe(true);
    const hiddenForm = buildForm(hiddenRoot);
    expect(hiddenForm.get('field')).toBeNull();
    expect(NgxFormService.getFormData(hiddenForm)).not.toHaveProperty('field');

    const restoredRoot = engine.getDecorators(modelFor(classHidden), {
      ...renderProps(readAlpha),
      includeHidden: true,
    });
    const restoredForm = buildForm(restoredRoot);
    expect(restoredForm.get('field')).toBeTruthy();
    expect(NgxFormService.getFormData(restoredForm)).toHaveProperty('field');
  });

  it('renders/hides CrudFieldComponent from the resolved visibility input (authored hidden preserved)', () => {
    const fixtureUnderTest: ComponentFixture<CrudFieldComponent> =
      TestBed.createComponent(CrudFieldComponent);
    const component = fixtureUnderTest.componentInstance;
    component.name = 'field';
    component.type = 'text';
    component.formControl = new FormControl('value');
    component.formGroup = new FormGroup({ field: component.formControl });

    try {
      for (const scenario of fixture.scenarios) {
        for (const context of fixture.contexts) {
          const root = engine.getDecorators(modelFor(scenario), renderProps(context));
          const subject = scenarioSubject(scenario, root);
          const expected = scenario.expected[context.id];
          if (!subject || subject.renderSatisfied === false || !expected.rendered) continue;

          const authoredHidden = subject.props.hidden;
          component.operation = context.operation as any;
          component.visibility = subject.props.visibility;
          component.hidden = authoredHidden as any;
          fixtureUnderTest.detectChanges();

          expect({
            context: context.id,
            scenario: scenario.id,
            hidden: component.isHidden,
          }).toEqual({
            context: context.id,
            scenario: scenario.id,
            hidden: expected.hidden,
          });
          // Authored metadata is never rewritten by the consumer.
          expect(component.hidden).toBe(authoredHidden);

          if (![OperationKeys.READ, OperationKeys.DELETE].includes(component.operation)) {
            const input = fixtureUnderTest.nativeElement.querySelector('ion-input') as
              | (HTMLElement & { hidden: boolean })
              | null;
            expect(input).toBeTruthy();
            expect(input!.hidden).toBe(expected.hidden);
          }
        }
      }
    } finally {
      fixtureUnderTest.destroy();
    }
  });
});

const mapperOnce = jest.fn(
  (context: { operation?: string }) => context?.operation === OperationKeys.READ
);

@uimodel('decaf-crud-form')
@model()
class MapperOnceModel extends Model {
  constructor(arg?: ModelArg<MapperOnceModel>) {
    super(arg);
  }

  @uielement('ngx-decaf-crud-field', { label: 'Mapper once', hidden: mapperOnce })
  field!: string;
}

describe('propsMapperFn.hidden resolves exactly once (contract v2)', () => {
  beforeAll(async () => {
    await engine.initialize();
  });

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: IMPORTED,
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [provideRouter([]), { provide: NavController, useValue: navControllerMock }],
    }).compileComponents();
  }));

  it('does not re-invoke the authored mapper on repeated change detection', async () => {
    mapperOnce.mockClear();
    const def = engine.getDecorators(new MapperOnceModel({ field: 'value' }), {
      operation: OperationKeys.READ,
      namespace: 'tenant:alpha',
    });
    const field = def.children?.find((c: any) => c.props.name === 'field') as any;
    expect(field).toBeDefined();

    // The engine resolves the authored mapper exactly once.
    expect(mapperOnce).toHaveBeenCalledTimes(1);
    expect(field.props.hidden).toBe(mapperOnce);
    expect(field.props.visibility.hidden).toBe(true);

    const fixture = TestBed.createComponent(LayoutComponent);
    fixture.componentInstance.children = [
      {
        tag: 'ngx-decaf-icon',
        props: {
          name: 'ti-eye',
          visibility: field.props.visibility,
          hidden: field.props.hidden,
        },
      } as KeyValue,
    ];
    fixture.componentInstance.rows = 1;
    fixture.componentInstance.cols = 1;

    fixture.detectChanges();
    fixture.detectChanges();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    // Consumers only read visibility.hidden; the authored mapper is never re-run.
    expect(mapperOnce).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.isHidden(fixture.componentInstance.children[0])).toBe(true);
    fixture.destroy();
  });
});
