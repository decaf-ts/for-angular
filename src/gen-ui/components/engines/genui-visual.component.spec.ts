import { ComponentFixture, TestBed } from "@angular/core/testing";
import { GenuiI18nService } from "../../i18n/genui-i18n";
import { GENUI_LIMITS } from "../../limits";
import {
  GENUI_VISUAL_BRIDGE,
  MAX_VISUAL_ERROR_LENGTH,
  MAX_VISUAL_FRAME_HEIGHT,
  readVisualTheme,
} from "../../visual-document";
import { GenuiVisualComponent } from "./genui-visual.component";

jest.mock("../../visual-document", () => {
  const actual = jest.requireActual<typeof import("../../visual-document")>("../../visual-document");
  return {
    ...actual,
    readVisualTheme: jest.fn(() => ({ "--foreground": "CanvasText" })),
  };
});

const mockedReadTheme = readVisualTheme as unknown as jest.Mock;

function mount(html: unknown, title?: string | null): ComponentFixture<GenuiVisualComponent> {
  const fixture = TestBed.createComponent(GenuiVisualComponent);
  fixture.componentRef.setInput("html", html);
  if (title !== undefined) fixture.componentRef.setInput("title", title);
  fixture.detectChanges();
  return fixture;
}

function el(fixture: ComponentFixture<GenuiVisualComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function frame(fixture: ComponentFixture<GenuiVisualComponent>): HTMLIFrameElement | null {
  return el(fixture).querySelector("iframe");
}

function srcdoc(element: HTMLIFrameElement): string {
  return element.getAttribute("srcdoc") ?? element.srcdoc ?? "";
}

function parse(markup: string): Document {
  return new DOMParser().parseFromString(markup, "text/html");
}

// The component iframe holds the outer document, which in turn holds the inner
// srcdoc iframe that carries the model fragment. Drill down to that innermost
// document to assert on the rendered model markup.
function innerDocument(element: HTMLIFrameElement): Document {
  const outer = parse(srcdoc(element));
  const inner = outer.querySelector("iframe")?.getAttribute("srcdoc") ?? "";
  return parse(inner);
}

interface Bridge {
  child: Window;
  post: jest.SpyInstance;
}

function connectBridge(fixture: ComponentFixture<GenuiVisualComponent>): Bridge {
  const element = frame(fixture);
  expect(element).not.toBeNull();
  const child = element!.contentWindow as Window;
  expect(child).not.toBeNull();
  const post = jest.spyOn(child, "postMessage").mockImplementation(() => undefined);
  return { child, post };
}

function report(source: MessageEventSource | null, origin: string, data: unknown): void {
  window.dispatchEvent(new MessageEvent("message", { data, origin, source }));
}

function bridgeMessage(type: string, value?: unknown): { bridge: string; type: string; value?: unknown } {
  return { bridge: GENUI_VISUAL_BRIDGE, type, value };
}

describe("GenuiVisualComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [GenuiVisualComponent] });
    mockedReadTheme.mockClear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    TestBed.resetTestingModule();
  });

  describe("input bounds", () => {
    it.each([
      ["empty string", ""],
      ["whitespace only", "  \n\t  "],
      ["non-string number", 42],
      ["non-string object", { html: "<p>x</p>" }],
      ["null", null],
      ["undefined", undefined],
    ])("rejects %s with a structured alert and no iframe", (_label, html) => {
      const fixture = mount(html);

      expect(frame(fixture)).toBeNull();
      const rejection = el(fixture).querySelector(".genui-visual__invalid");
      expect(rejection).not.toBeNull();
      expect(rejection?.getAttribute("role")).toBe("alert");
      expect(rejection?.textContent).toContain(String(GENUI_LIMITS.maxCode));
    });

    it("rejects a fragment one character over the limit without mounting an iframe", () => {
      const fixture = mount("x".repeat(GENUI_LIMITS.maxCode + 1));

      expect(frame(fixture)).toBeNull();
      expect(el(fixture).querySelector(".genui-visual__invalid")).not.toBeNull();
    });

    it("renders a fragment exactly at the limit", () => {
      const fixture = mount("x".repeat(GENUI_LIMITS.maxCode));

      expect(el(fixture).querySelector(".genui-visual__invalid")).toBeNull();
      const element = frame(fixture);
      expect(element).not.toBeNull();
      expect(innerDocument(element!).body.textContent?.length).toBe(GENUI_LIMITS.maxCode);
    });

    it("localizes the rejection into Portuguese", () => {
      TestBed.inject(GenuiI18nService).setLocale("pt");
      const fixture = mount("");

      expect(el(fixture).querySelector(".genui-visual__invalid")?.textContent).toContain("limite de");
    });
  });

  describe("valid render", () => {
    it("mounts the fragment in a script-only sandboxed iframe", () => {
      const fixture = mount("<h1>Hello visual</h1>", "My visual");

      const element = frame(fixture);
      expect(element).not.toBeNull();
      const sandbox = element!.getAttribute("sandbox") ?? "";
      expect(sandbox).toContain("allow-scripts");
      expect(sandbox).not.toContain("allow-same-origin");
      expect(sandbox).not.toContain("allow-forms");
      expect(sandbox).not.toContain("allow-popups");
      expect(innerDocument(element!).querySelector("h1")?.textContent).toBe("Hello visual");
    });

    it("renders the title as a figcaption and accessible iframe name", () => {
      const fixture = mount("<p>x</p>", "Quarterly chart");

      expect(el(fixture).querySelector(".genui-visual__title")?.textContent?.trim()).toBe("Quarterly chart");
      expect(frame(fixture)?.getAttribute("title")).toBe("Quarterly chart");
    });

    it("falls back to the localized label when no title is given", () => {
      const fixture = mount("<p>x</p>");

      expect(frame(fixture)?.getAttribute("title")).toBe("Generated visual");
    });
  });

  describe("bridge", () => {
    it("forwards theme tokens when the child reports ready", () => {
      const fixture = mount("<p>x</p>");
      const { child, post } = connectBridge(fixture);

      report(child, "null", bridgeMessage("ready"));

      expect(mockedReadTheme).toHaveBeenCalled();
      expect(post).toHaveBeenCalledWith(
        expect.objectContaining({
          bridge: GENUI_VISUAL_BRIDGE,
          type: "theme",
          value: { "--foreground": "CanvasText" },
        }),
        "*",
      );
    });

    it("clamps a child-reported height to the frame ceiling", () => {
      const fixture = mount("<p>x</p>");
      const { child } = connectBridge(fixture);

      report(child, "null", bridgeMessage("height", 5000));

      expect(fixture.componentInstance.height()).toBe(MAX_VISUAL_FRAME_HEIGHT);
      fixture.detectChanges();
      expect(frame(fixture)?.style.height).toBe(`${MAX_VISUAL_FRAME_HEIGHT}px`);
    });

    it("accepts a finite in-range height", () => {
      const fixture = mount("<p>x</p>");
      const { child } = connectBridge(fixture);

      report(child, "null", bridgeMessage("height", 321.4));

      expect(fixture.componentInstance.height()).toBe(322);
    });

    it.each([
      ["NaN", Number.NaN],
      ["Infinity", Number.POSITIVE_INFINITY],
      ["negative", -10],
      ["string", "500"],
    ])("ignores a %s height report", (_label, value) => {
      const fixture = mount("<p>x</p>");
      const { child } = connectBridge(fixture);

      report(child, "null", bridgeMessage("height", value));

      expect(fixture.componentInstance.height()).toBeNull();
    });

    it("surfaces a child error sliced to the maximum length", () => {
      const fixture = mount("<p>x</p>");
      const { child } = connectBridge(fixture);

      report(child, "null", bridgeMessage("error", "boom".repeat(1000)));
      fixture.detectChanges();

      expect(fixture.componentInstance.error()).toHaveLength(MAX_VISUAL_ERROR_LENGTH);
      const alert = el(fixture).querySelector(".genui-visual__error");
      expect(alert?.getAttribute("role")).toBe("alert");
      expect(alert?.textContent).toContain("boom");
    });

    it("ignores reports from a source that is not the child frame", () => {
      const fixture = mount("<p>x</p>");
      const { child, post } = connectBridge(fixture);

      report(window, "null", bridgeMessage("ready"));
      report(window, "null", bridgeMessage("height", 5000));
      report(window, "null", bridgeMessage("error", "forged"));

      expect(post).not.toHaveBeenCalled();
      expect(fixture.componentInstance.height()).toBeNull();
      expect(fixture.componentInstance.error()).toBeNull();
      expect(child).not.toBeNull();
    });

    it("ignores reports whose origin is not the opaque null origin", () => {
      const fixture = mount("<p>x</p>");
      const { child, post } = connectBridge(fixture);

      report(child, "https://evil.example", bridgeMessage("ready"));
      report(child, "https://evil.example", bridgeMessage("height", 5000));
      report(child, "https://evil.example", bridgeMessage("error", "forged"));

      expect(post).not.toHaveBeenCalled();
      expect(fixture.componentInstance.height()).toBeNull();
      expect(fixture.componentInstance.error()).toBeNull();
    });

    it("ignores traffic without the bridge identifier", () => {
      const fixture = mount("<p>x</p>");
      const { child, post } = connectBridge(fixture);

      report(child, "null", { type: "ready" });
      report(child, "null", { bridge: "other", type: "ready" });

      expect(post).not.toHaveBeenCalled();
    });
  });
});
