import { ComponentFixture, TestBed } from "@angular/core/testing";
import { TranslateService } from "@ngx-translate/core";

import {
  HarnessFilePreviewComponent,
  filePreviewKind,
  type HarnessFilePreviewKind,
} from "@decaf-ts/for-angular/harness-ui";
import {
  createTranslateStub,
  expectNoAxeViolations,
  harnessRoot,
  mountHarness,
} from "../testing/harness-ui-testing";

const UNSAFE_HREFS = [
  "//evil.example",
  "/\\evil.example",
  "\\evil.example",
  "\\\\evil.example",
  "https://\\evil.example",
  // Policy: only explicit `./` and `../` relative links are rendered; bare
  // relative paths stay plain text.
  "foo.md",
  "docs/guide.md",
  "javascript:alert",
  "data:text/html,hello",
] as const;

const SAFE_HREFS = [
  "/local",
  "./",
  "../",
  "./foo.md",
  "../docs/guide.md",
  "https://example.com",
  "mailto:user@example.com",
  "#anchor",
] as const;

describe("HarnessFilePreviewComponent preview classification", () => {
  it("classifies raster images, markdown and code, and renders SVG as code instead of an image", () => {
    expect(filePreviewKind("assets/image.png")).toBe("image");
    expect(filePreviewKind("assets/photo.JPEG")).toBe("image");
    expect(filePreviewKind("README.md")).toBe("markdown");
    expect(filePreviewKind("src/app.ts")).toBe("code");
    expect(filePreviewKind("assets/logo.svg")).toBe("code");
    expect(filePreviewKind("settings.env")).toBe("text");
    expect(filePreviewKind("notes.txt")).toBe("text");
  });
});

describe("HarnessFilePreviewComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessFilePreviewComponent],
      providers: [{ provide: TranslateService, useValue: createTranslateStub() }],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  function render(inputs: {
    kind?: HarnessFilePreviewKind;
    text?: string;
    path?: string;
    imageUrl?: string | null;
  }): ComponentFixture<HarnessFilePreviewComponent> {
    return mountHarness(HarnessFilePreviewComponent, inputs);
  }

  describe("markdown link sanitizer (SAA-4567 A3)", () => {
    it.each(UNSAFE_HREFS)(
      "leaves the unsafe link [link](%s) as text and renders no anchor",
      (href) => {
        const markdown = `[link](${href})`;
        const fixture = render({ kind: "markdown", text: markdown });
        const tokens = fixture.componentInstance.inline(markdown);
        const root = harnessRoot(fixture);

        expect(tokens.some((token) => token.type === "link")).toBe(false);
        expect(tokens).toEqual([{ type: "text", value: markdown }]);
        expect(root.querySelectorAll("a")).toHaveLength(0);
        expect(root.textContent).toContain(markdown);
      },
    );

    it.each(SAFE_HREFS)(
      "renders a safe anchor for %s with the expected target and rel",
      (href) => {
        const fixture = render({ kind: "markdown", text: `[link](${href})` });
        const anchors = harnessRoot(fixture).querySelectorAll("a");

        expect(anchors).toHaveLength(1);
        expect(anchors[0].getAttribute("href")).toBe(href);
        expect(anchors[0].textContent).toBe("link");
        expect(anchors[0].getAttribute("target")).toBe("_blank");
        expect(anchors[0].getAttribute("rel")).toBe("noopener noreferrer");
      },
    );

    it("renders only the safe link when safe and unsafe links share a markdown document", () => {
      const fixture = render({
        kind: "markdown",
        text: "[safe](/local) and [unsafe](//evil.example) and [data](data:text/html,hello)",
      });
      const root = harnessRoot(fixture);
      const anchors = Array.from(root.querySelectorAll("a"));

      expect(anchors).toHaveLength(1);
      expect(anchors[0].getAttribute("href")).toBe("/local");
      expect(root.textContent).toContain("[unsafe](//evil.example)");
      expect(root.textContent).toContain("[data](data:text/html,hello)");
    });
  });

  describe("rendering modes", () => {
    it("renders markdown blocks from the text input", () => {
      const fixture = render({
        kind: "markdown",
        text: "# Heading\n\nBody with **bold** text.",
      });
      const root = harnessRoot(fixture);

      expect(root.querySelector("h1")?.textContent).toBe("Heading");
      expect(root.querySelector("strong")?.textContent).toBe("bold");
      expect(
        root.querySelector(".harness-file-preview__surface")?.getAttribute("data-preview-kind"),
      ).toBe("markdown");
    });

    it("renders code and text kinds in a preformatted block", () => {
      const code = render({ kind: "code", path: "src/app.ts", text: "const x = 1;" });
      const text = render({ kind: "text", path: "notes.txt", text: "plain note" });

      expect(harnessRoot(code).querySelector("pre.harness-file-preview__pre")?.textContent).toBe(
        "const x = 1;",
      );
      expect(harnessRoot(text).querySelector("pre.harness-file-preview__pre")?.textContent).toBe(
        "plain note",
      );
    });

    it("renders image previews from the authenticated blob URL and a loading status otherwise", () => {
      const loaded = render({
        kind: "image",
        path: "image.png",
        imageUrl: "blob:http://127.0.0.1/example",
      });
      const img = harnessRoot(loaded).querySelector("img");

      expect(img).not.toBeNull();
      expect(img?.getAttribute("src")).toBe("blob:http://127.0.0.1/example");
      expect(img?.getAttribute("alt")).toBe("image.png");

      const loading = render({ kind: "image", path: "image.png", imageUrl: null });
      const status = harnessRoot(loading).querySelector(
        ".harness-file-preview__empty[role='status']",
      );
      expect(status).not.toBeNull();
      expect(harnessRoot(loading).querySelector("img")).toBeNull();
    });
  });

  describe("accessibility (SAA-4664)", () => {
    const CASES: Array<[string, Parameters<typeof render>[0]]> = [
      [
        "markdown",
        {
          kind: "markdown",
          path: "README.md",
          text: "# Guide\n\nHello **world** [safe](/local) [bad](//evil.example).\n\n- one\n- two",
        },
      ],
      ["code", { kind: "code", path: "src/app.ts", text: "export const x = 1;" }],
      ["text", { kind: "text", path: "notes.txt", text: "plain text note" }],
      [
        "image",
        {
          kind: "image",
          path: "image.png",
          imageUrl: "blob:http://127.0.0.1/example",
        },
      ],
    ];

    it.each(CASES)(
      "has no WCAG A/AA axe violations for the %s preview",
      async (_name, inputs) => {
        const fixture = render(inputs);

        await expectNoAxeViolations(harnessRoot(fixture));
      },
    );
  });
});
