import "reflect-metadata";
import {
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  ViewChild,
  ViewContainerRef,
  inject,
} from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { id } from "@decaf-ts/db-decorators";
import {
  Model,
  ModelArg,
  model,
  required,
} from "@decaf-ts/decorator-validation";
import { uichild, uielement, uimodel } from "@decaf-ts/ui-decorators";
import { NgxRenderingEngine } from "../../src/lib/engine/NgxRenderingEngine";

type AnyDecorator = (target: any, propertyKey?: any) => any;

function applyPropertyDecorators(
  target: any,
  propertyKey: string,
  designType: unknown,
  decorators: AnyDecorator[]
): void {
  Reflect.defineMetadata("design:type", designType, target, propertyKey);
  for (const decorator of [...decorators].reverse()) {
    decorator(target, propertyKey);
  }
}

function defineSequenceModel(
  name: string,
  propCount: number,
  tag: string = "bench-form"
): any {
  class GeneratedModel extends Model {
    constructor(arg?: ModelArg<GeneratedModel>) {
      super(arg);
    }
  }
  Object.defineProperty(GeneratedModel, "name", {
    value: name,
    configurable: true,
  });

  for (let index = 0; index < propCount; index += 1) {
    const key = index === 0 ? "id" : `field${index}`;
    const decorators: AnyDecorator[] = [];
    if (index === 0) decorators.push(id());
    else if (index % 3 === 0) decorators.push(required());
    decorators.push(uielement("bench-field", { label: `Bench ${key}` }));
    applyPropertyDecorators(
      GeneratedModel.prototype,
      key,
      index === 0 ? Number : String,
      decorators
    );
  }

  const Decorated: any = model()(GeneratedModel) ?? GeneratedModel;
  uimodel(tag)(Decorated);
  return Decorated;
}

const BenchModel10 = defineSequenceModel("NgxBenchModel10", 10);
const BenchModel50 = defineSequenceModel("NgxBenchModel50", 50);
const BenchChildModel = defineSequenceModel(
  "NgxBenchChildModel",
  4,
  "bench-child-form"
);

function defineNestedModel(): any {
  class BenchNestedModelBase extends Model {
    constructor(arg?: ModelArg<BenchNestedModelBase>) {
      super(arg);
    }
  }
  Object.defineProperty(BenchNestedModelBase, "name", {
    value: "NgxBenchNestedModel",
    configurable: true,
  });

  applyPropertyDecorators(BenchNestedModelBase.prototype, "id", Number, [
    id(),
    uielement("bench-field", { label: "Bench id" }),
  ]);
  for (let index = 1; index <= 5; index += 1) {
    applyPropertyDecorators(
      BenchNestedModelBase.prototype,
      `field${index}`,
      String,
      [
        ...(index % 3 === 0 ? [required()] : []),
        uielement("bench-field", { label: `Bench field${index}` }),
      ]
    );
  }
  Reflect.defineMetadata(
    "design:type",
    Object,
    BenchNestedModelBase.prototype,
    "child"
  );
  uichild(BenchChildModel.name, "bench-child")(
    BenchNestedModelBase.prototype,
    "child"
  );

  const Decorated: any =
    model()(BenchNestedModelBase) ?? BenchNestedModelBase;
  uimodel("bench-form")(Decorated);
  return Decorated;
}

const BenchNestedModel = defineNestedModel();

function sequenceValues(count: number): Record<string, unknown> {
  const values: Record<string, unknown> = { id: 1 };
  for (let index = 1; index < count; index += 1) {
    values[`field${index}`] = `value-${index}`;
  }
  return values;
}

function createModel10(): Model {
  return new BenchModel10(sequenceValues(10));
}

function createModel50(): Model {
  return new BenchModel50(sequenceValues(50));
}

function createNestedModel(): Model {
  const child = new BenchChildModel(sequenceValues(4));
  return new BenchNestedModel({
    ...sequenceValues(6),
    child,
  });
}

@Component({
  selector: "bench-node",
  template: "<div></div>",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BenchNodeComponent {}

@Component({
  selector: "bench-host",
  template: "<ng-template #host></ng-template>",
  standalone: true,
})
class BenchHostComponent {
  @ViewChild("host", { read: ViewContainerRef, static: true }) vcr!: ViewContainerRef;
  readonly injector = inject(EnvironmentInjector);
}

function percentile(sorted: number[], pct: number): number {
  if (!sorted.length) return 0;
  const rank = Math.round((pct / 100) * (sorted.length - 1));
  return sorted[rank];
}

function round(value: number, digits = 4): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function measure(
  iterations: number,
  warmup: number,
  fn: (index: number) => void
) {
  for (let index = 0; index < warmup; index += 1) fn(index);
  const samples: number[] = [];
  for (let index = 0; index < iterations; index += 1) {
    const start = performance.now();
    fn(index);
    samples.push(performance.now() - start);
  }
  const sorted = [...samples].sort((a, b) => a - b);
  const totalMs = samples.reduce((sum, value) => sum + value, 0);
  const totalSec = totalMs / 1000;
  return {
    iterations,
    warmup,
    totalMs: round(totalMs, 3),
    opsPerSec: totalSec > 0 ? round(iterations / totalSec, 1) : 0,
    p50Ms: round(percentile(sorted, 50), 5),
    p95Ms: round(percentile(sorted, 95), 5),
    p99Ms: round(percentile(sorted, 99), 5),
    meanMs: round(samples.length ? totalMs / samples.length : 0, 5),
    minMs: round(sorted[0] ?? 0, 5),
    maxMs: round(sorted[sorted.length - 1] ?? 0, 5),
  };
}

function cloneValue(value: any): any {
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return new Date(value.getTime());
  if (Array.isArray(value)) return value.map(cloneValue);
  const copy: Record<string, any> = {};
  for (const [key, entry] of Object.entries(value)) {
    copy[key] = typeof entry === "function" ? entry : cloneValue(entry);
  }
  return copy;
}

function readPath(model: any, keyPath: string): any {
  return keyPath.split(".").reduce((acc, part) => {
    if (acc === undefined || acc === null) return undefined;
    return acc[part];
  }, model);
}

function materialize(template: any, model: any): any {
  const copy = cloneValue(template);
  const refresh = (node: any) => {
    if (!node || typeof node !== "object") return;
    const props = node.props;
    if (props && typeof props === "object") {
      const name = typeof props.name === "string" ? props.name : undefined;
      const childOf =
        typeof props.childOf === "string" ? props.childOf : undefined;
      const propertyPath =
        typeof props.path === "string"
          ? props.path
          : name
            ? [childOf, name].filter(Boolean).join(".")
            : undefined;
      if (propertyPath) {
        const value = readPath(model, propertyPath);
        if (value !== undefined) props.value = value;
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) refresh(child);
    }
  };
  refresh(copy);
  return copy;
}

function visibilityIsResolved(definition: any): boolean {
  if (!definition || typeof definition !== "object") return true;
  const hidden = definition.props?.visibility?.hidden;
  if (definition.props && typeof hidden !== "boolean") return false;
  return (definition.children || []).every(visibilityIsResolved);
}

test(
  "NgxRenderingEngine rendering benchmark",
  async () => {
    const engine = NgxRenderingEngine.instance();
    await engine.initialize();
    const globals = { operation: "create" };

    const model10 = createModel10();
    const model50 = createModel50();
    const nested = createNestedModel();

    const definition10 = engine.getDecorators(model10, globals);
    const definition50 = engine.getDecorators(model50, globals);
    const definitionNested = engine.getDecorators(nested, globals);

    const selfChecks: Record<string, boolean> = {
      "definitionBuild.10.children": definition10.children?.length === 10,
      "definitionBuild.50.children": definition50.children?.length === 50,
      "definitionBuild.nested.children":
        (definitionNested.children?.length ?? 0) >= 7,
      "definitionBuild.10.tag": definition10.tag === "bench-form",
      "definitionBuild.10.visibility": visibilityIsResolved(definition10),
      "definitionBuild.50.visibility": visibilityIsResolved(definition50),
      "definitionBuild.nested.visibility": visibilityIsResolved(definitionNested),
    };

    const idA = engine.getDecorators(model10, globals).rendererId;
    const idB = engine.getDecorators(model10, globals).rendererId;
    const deterministicIds = {
      withPk: Boolean(idA) && idA === idB,
      sample: idA ?? null,
    };

    const workloads: Record<string, ReturnType<typeof measure>> = {};
    workloads["definitionBuild.10"] = measure(200, 30, () =>
      engine.getDecorators(model10, globals)
    );
    workloads["definitionBuild.50"] = measure(100, 20, () =>
      engine.getDecorators(model50, globals)
    );
    workloads["definitionBuild.nested"] = measure(150, 20, () =>
      engine.getDecorators(nested, globals)
    );

    const templates = {
      10: engine.getDecorators(model10, globals),
      50: engine.getDecorators(model50, globals),
      nested: engine.getDecorators(nested, globals),
    };
    workloads["memoizedBuild.10"] = measure(200, 30, () =>
      materialize(templates[10], model10)
    );
    workloads["memoizedBuild.50"] = measure(100, 20, () =>
      materialize(templates[50], model50)
    );
    workloads["memoizedBuild.nested"] = measure(150, 20, () =>
      materialize(templates.nested, nested)
    );

    await TestBed.configureTestingModule({
      imports: [BenchHostComponent],
    }).compileComponents();
    NgxRenderingEngine.registerComponent("bench-form", BenchNodeComponent, true);
    NgxRenderingEngine.registerComponent("bench-field", BenchNodeComponent, true);
    NgxRenderingEngine.registerComponent(
      "bench-child-form",
      BenchNodeComponent,
      true
    );
    NgxRenderingEngine.registerComponent("bench-child", BenchNodeComponent, true);
    const hostFixture = TestBed.createComponent(BenchHostComponent);
    hostFixture.detectChanges();
    const host = hostFixture.componentInstance;

    const renderOnce = (model: Model) => {
      const result = engine.renderRequest({
        source: { kind: "model", model },
        injector: host.injector,
        vcr: host.vcr,
        globals,
      });
      result.session.destroy();
      return result;
    };

    const firstRender = renderOnce(model10);
    selfChecks["renderRequest.10.component"] = Boolean(
      firstRender.componentType
    );

    workloads["repeatRender.10"] = measure(20, 3, () => renderOnce(model10));
    workloads["repeatRender.50"] = measure(12, 2, () => renderOnce(model50));
    workloads["repeatRender.nested"] = measure(12, 2, () =>
      renderOnce(nested)
    );

    const ratios = {
      "uncachedOverMemoized.10": round(
        workloads["definitionBuild.10"].p50Ms /
          workloads["memoizedBuild.10"].p50Ms,
        3
      ),
      "uncachedOverMemoized.50": round(
        workloads["definitionBuild.50"].p50Ms /
          workloads["memoizedBuild.50"].p50Ms,
        3
      ),
      "uncachedOverMemoized.nested": round(
        workloads["definitionBuild.nested"].p50Ms /
          workloads["memoizedBuild.nested"].p50Ms,
        3
      ),
    };

    const payload = {
      schemaVersion: "rendering-bench@1",
      issue: "SAA-5403",
      module: "@decaf-ts/for-angular",
      engine: "for-angular:ngx-rendering-engine",
      environment: {
        node: "browser-test",
        platform: typeof navigator !== "undefined" ? navigator.platform || "unknown" : "unknown",
        arch: "unknown",
        generatedAt: new Date().toISOString(),
      },
      budgets: {
        latencyRegressionRatio: 1.5,
        bundleGrowthRatio: 1.05,
        memoizationExpectedMinRatio: 1.2,
      },
      selfChecks,
      deterministicIds,
      workloads,
      ratios,
    };

    const selfCheckPassed = Object.values(selfChecks).every(Boolean);
    expect(selfCheckPassed, JSON.stringify(selfChecks)).toBe(true);

    console.log("RENDERING_BENCH_RESULT " + JSON.stringify(payload));
  },
  240000
);
