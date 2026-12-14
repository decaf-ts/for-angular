import {
  GENUI_VISUAL_BRIDGE,
  MAX_VISUAL_ERROR_LENGTH,
  MAX_VISUAL_FRAME_HEIGHT,
  buildVisualDocument,
  readVisualTheme,
} from "./visual-document";

function parse(markup: string): Document {
  return new DOMParser().parseFromString(markup, "text/html");
}

function csp(doc: Document): string {
  return doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute("content") ?? "";
}

function outerFrame(document: Document): HTMLIFrameElement {
  const frames = document.querySelectorAll("iframe");
  expect(frames).toHaveLength(1);
  return frames[0] as unknown as HTMLIFrameElement;
}

describe("buildVisualDocument", () => {
  it("exposes the bridge identifier and limits", () => {
    expect(GENUI_VISUAL_BRIDGE).toBe("decaf-genui:visual");
    expect(MAX_VISUAL_FRAME_HEIGHT).toBe(4096);
    expect(MAX_VISUAL_ERROR_LENGTH).toBe(800);
  });

  it("mounts the fragment through a sandbox that allows scripts only", () => {
    const frame = outerFrame(parse(buildVisualDocument("<p>ok</p>", "Title", "en")));
    const sandbox = frame.getAttribute("sandbox") ?? "";

    expect(sandbox.split(/\s+/)).toContain("allow-scripts");
    expect(sandbox).not.toContain("allow-same-origin");
    expect(sandbox).not.toContain("allow-forms");
    expect(sandbox).not.toContain("allow-popups");
    expect(sandbox).not.toContain("allow-top-navigation");
  });

  it("applies a no-network CSP to both the outer and inner documents", () => {
    const outer = parse(buildVisualDocument("<p>ok</p>", "Title", "en"));
    const outerPolicy = csp(outer);
    const inner = parse(outerFrame(outer).getAttribute("srcdoc") ?? "");
    const innerPolicy = csp(inner);

    for (const policy of [outerPolicy, innerPolicy]) {
      expect(policy).toContain("default-src 'none'");
      expect(policy).toContain("connect-src 'none'");
      expect(policy).toContain("object-src 'none'");
      expect(policy).toContain("base-uri 'none'");
      expect(policy).toContain("form-action 'none'");
      expect(policy).toContain("img-src data:");
      expect(policy).toContain("font-src data:");
      expect(policy).toContain("media-src data:");
    }
  });

  it("attribute-escapes model markup so it cannot break out of srcdoc", () => {
    const hostile =
      '<img src=x onerror="parent.__owned=1">' +
      "</body></html>" +
      '<iframe src="javascript:parent.__owned=1"></iframe>' +
      '<script>parent.__owned=1</script>';
    const outer = parse(buildVisualDocument(hostile, "Hostile", "en"));
    const frame = outerFrame(outer);

    // The fragment stays inside the srcdoc attribute: it never becomes an
    // element or attribute of the outer host document.
    expect(frame.hasAttribute("onerror")).toBe(false);
    expect(outer.querySelectorAll("iframe")).toHaveLength(1);
    expect(outer.querySelectorAll("body script")).toHaveLength(1);
    expect(frame.getAttribute("srcdoc")).toContain(hostile);
  });

  it("attribute-escapes the title so it cannot inject host attributes", () => {
    const title = 'x" onload="parent.__owned=1';
    const outer = parse(buildVisualDocument("<p>ok</p>", title, "en"));
    const frame = outerFrame(outer);

    expect(frame.getAttribute("title")).toBe(title);
    expect(frame.hasAttribute("onload")).toBe(false);
    expect(outer.querySelectorAll("iframe")).toHaveLength(1);
  });

  it("escapes quotes in the fragment instead of emitting raw attributes", () => {
    const doc = buildVisualDocument('<div title="a & b">x</div>', "T", "en");

    // Inspect the raw string: once parsed the entities are decoded again.
    expect(doc).toContain("&quot;");
    expect(doc).toContain("&amp;");
    expect(doc).not.toContain('<div title="a & b">');
    expect(doc).not.toContain('srcdoc="<!doctype html>');
  });

  it("sets the locale on the outer and inner html lang attributes", () => {
    const pt = parse(buildVisualDocument("<p>olá</p>", "T", "pt"));
    expect(pt.documentElement.getAttribute("lang")).toBe("pt");
    expect(parse(outerFrame(pt).getAttribute("srcdoc") ?? "").documentElement.getAttribute("lang")).toBe("pt");

    const en = parse(buildVisualDocument("<p>hi</p>", "T", "en"));
    expect(en.documentElement.getAttribute("lang")).toBe("en");
  });

  it("defaults an unknown locale to English", () => {
    const doc = parse(buildVisualDocument("<p>hi</p>", "T", "fr" as never));
    expect(doc.documentElement.getAttribute("lang")).toBe("en");
  });
});

describe("readVisualTheme", () => {
  function viewWith(tokens: Record<string, string>): Window {
    return {
      getComputedStyle: () => ({
        getPropertyValue: (name: string) => tokens[name] ?? "",
      }),
    } as unknown as Window;
  }

  it("maps host tokens onto the child custom properties", () => {
    const frame = document.createElement("iframe");
    const theme = readVisualTheme(
      frame,
      viewWith({
        "color-scheme": "dark",
        color: "rgb(1, 2, 3)",
        "font-size": "16px",
        "--dsl-g-surface": "rgb(4, 5, 6)",
        "--dsl-g-accent": "rgb(7, 8, 9)",
        "--dsl-g-font-meta": "rgb(10, 11, 12)",
        "--dsl-g-border-strong": "rgb(13, 14, 15)",
      }),
    );

    expect(theme).toMatchObject({
      "color-scheme": "dark",
      "--foreground": "rgb(1, 2, 3)",
      "--font-size-base": "16px",
      "--background": "rgb(4, 5, 6)",
      "--primary": "rgb(7, 8, 9)",
      "--muted-foreground": "rgb(10, 11, 12)",
      "--border": "rgb(13, 14, 15)",
    });
  });

  it("falls back to system colors and bounds oversized values", () => {
    const frame = document.createElement("iframe");
    const theme = readVisualTheme(
      frame,
      viewWith({
        "--dsl-g-surface": "x".repeat(600),
        "--dsl-g-accent": "",
      }),
    );

    expect(theme["--background"]).toBe("Canvas");
    expect(theme["--primary"]).toBe("Highlight");
    expect(theme["--foreground"]).toBe("CanvasText");
    expect(theme["--font-size-base"]).toBe("14px");
    expect(theme["--muted-foreground"]).toBe("GrayText");
    expect(theme["--border"]).toBe("GrayText");
  });
});
