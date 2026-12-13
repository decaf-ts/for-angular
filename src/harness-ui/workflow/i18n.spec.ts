import { type Type } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { provideTranslateService, TranslateService } from "@ngx-translate/core";
import {
  HarnessAgentLibrary,
  HarnessWorkflowCanvas,
} from "@decaf-ts/for-angular/harness-ui";
import en from "../../lib/i18n/data/en.json";
import pt from "../../lib/i18n/data/pt.json";
import {
  createFakeHarnessApi,
  harnessTestProviders,
} from "../testing/harness-ui-testing";

type TranslationTree = { [key: string]: string | TranslationTree };

function flatten(tree: TranslationTree, prefix = ""): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") result[path] = value;
    else Object.assign(result, flatten(value, path));
  }
  return result;
}

function section(tree: unknown, namespace: string): Record<string, string> {
  return flatten(
    (tree as { harness: Record<string, TranslationTree> }).harness[namespace],
    `harness.${namespace}`
  );
}

const EN = {
  ...section(en, "studio"),
  ...section(en, "workflow"),
};
const PT = {
  ...section(pt, "studio"),
  ...section(pt, "workflow"),
};

function setupTranslations(): void {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang("en");
  translate.use("en");
  translate.setTranslation("en", en, true);
  translate.setTranslation("pt", pt, true);
}

function mount<T>(
  component: Type<T>,
  inputs: Record<string, unknown> = {}
): ComponentFixture<T> {
  const fixture = TestBed.createComponent(component);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function text(fixture: ComponentFixture<unknown>): string {
  return (fixture.nativeElement as HTMLElement).textContent ?? "";
}

describe("harness.studio + harness.workflow i18n", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessWorkflowCanvas, HarnessAgentLibrary],
      providers: [
        ...harnessTestProviders(createFakeHarnessApi()),
        provideTranslateService(),
        provideRouter([]),
      ],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("defines the same studio and workflow key sets in en and pt", () => {
    expect(Object.keys(EN).length).toBeGreaterThan(0);
    expect(Object.keys(PT).sort()).toEqual(Object.keys(EN).sort());
  });

  it("resolves every studio/workflow key in en and pt", () => {
    const translate = TestBed.inject(TranslateService);

    translate.use("en");
    for (const [key, value] of Object.entries(EN)) {
      expect([key, translate.instant(key)]).toEqual([key, value]);
      expect(translate.instant(key)).not.toBe(key);
    }

    translate.use("pt");
    for (const [key, value] of Object.entries(PT)) {
      expect([key, translate.instant(key)]).toEqual([key, value]);
      expect(translate.instant(key)).not.toBe(key);
    }
  });

  it("renders no raw studio/workflow key on the canvas", () => {
    const fixture = mount(HarnessWorkflowCanvas);
    const rendered = text(fixture);

    expect(rendered).not.toContain("harness.workflow.");
    expect(rendered).toContain(EN["harness.workflow.title"]);
    expect(rendered).toContain(EN["harness.workflow.palette.title"]);
    expect(rendered).toContain(EN["harness.workflow.inspector.title"]);
  });

  it("renders no raw studio key on the agent library", () => {
    const fixture = mount(HarnessAgentLibrary);
    const rendered = text(fixture);

    expect(rendered).not.toContain("harness.studio.");
    expect(rendered).toContain(EN["harness.studio.title"]);
    expect(rendered).toContain(EN["harness.studio.list.empty"]);
    expect(rendered).toContain(EN["harness.studio.test.title"]);
  });
});
