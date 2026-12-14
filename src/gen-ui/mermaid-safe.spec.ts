import {
  ensureFlowchartKind,
  mermaidKind,
  prepareSankeySource,
  repairMermaidSource,
} from "./mermaid-safe";

const ASCII_ONLY = /^[\x00-\x7F]*$/;

describe("mermaidKind", () => {
  it("reads the kind from a plain source", () => {
    expect(mermaidKind("graph TD\nA --> B")).toBe("graph");
    expect(mermaidKind("flowchart LR\nA --> B")).toBe("flowchart");
    expect(mermaidKind("sequenceDiagram\nA->>B: hi")).toBe("sequenceDiagram");
  });

  it("reads the kind past leading `%%` comments", () => {
    expect(mermaidKind("%% a header comment\nflowchart TD\nA --> B")).toBe("flowchart");
    expect(mermaidKind("%%%%\n%% second line\nstateDiagram-v2\n[*] --> A")).toBe("stateDiagram-v2");
  });

  it("reads the kind past YAML frontmatter and comments", () => {
    const frontmatter = "---\ntitle: Pipeline\nconfig:\n  theme: dark\n---\n";
    expect(mermaidKind(`${frontmatter}graph LR\nA --> B`)).toBe("graph");
    expect(mermaidKind(`${frontmatter}%% note\nclassDiagram\nclass A`)).toBe("classDiagram");
  });

  it("reads the kind past a `%%{...}%%` directive", () => {
    expect(mermaidKind('%%{init: {"theme": "dark"}}%%\nflowchart TD\nA --> B')).toBe("flowchart");
  });

  it("returns an empty string when there is no kind token", () => {
    expect(mermaidKind("")).toBe("");
    expect(mermaidKind("   \n\t  ")).toBe("");
    expect(mermaidKind("%% only a comment")).toBe("");
  });
});

describe("repairMermaidSource", () => {
  it("leaves non-flowchart sources unchanged", () => {
    const source = "sequenceDiagram\nA->>B: hi";
    expect(repairMermaidSource(source)).toBe(source);
  });

  it("quotes a CSV-style node label while preserving the comma", () => {
    const repaired = repairMermaidSource("graph TD\nA[Alpha, beta] --> B[Gamma]");
    expect(repaired).toContain('A["Alpha, beta"]');
    expect(repaired).toContain("--> B[Gamma]");
  });

  it("preserves an already-quoted literal that contains a comma", () => {
    const source = 'flowchart LR\nA["Alpha, beta"] --> B';
    expect(repairMermaidSource(source)).toBe(source);
  });

  it("preserves a quoted literal that contains parentheses", () => {
    const source = 'flowchart TD\nA["(beta)"] --> B';
    expect(repairMermaidSource(source)).toBe(source);
  });

  it("quotes CJK labels", () => {
    const repaired = repairMermaidSource("graph TD\nA[数据服务] --> B[网关]");
    expect(repaired).toContain('A["数据服务"]');
    expect(repaired).toContain('B["网关"]');
  });

  it("turns `<br>` breaks into a quoted label with a space", () => {
    const repaired = repairMermaidSource("graph TD\nA[Line<br>Two] --> B");
    expect(repaired).toContain('A["Line Two"]');
    expect(repaired).not.toContain("<br>");
  });

  it("leaves pipe edge labels untouched", () => {
    const source = "graph TD\nA -->|yes, no| B";
    expect(repairMermaidSource(source)).toBe(source);
  });

  it("returns the input unchanged when nothing needs repairing", () => {
    const source = "graph TD\nA[Alpha] --> B[Beta]";
    expect(repairMermaidSource(source)).toBe(source);
  });

  it("keeps the prelude (comments and frontmatter) in place", () => {
    const source = "---\ntitle: x\n---\n%% note\ngraph TD\nA[Alpha, beta] --> B";
    const repaired = repairMermaidSource(source);
    expect(repaired.startsWith("---\ntitle: x\n---\n%% note\ngraph TD")).toBe(true);
    expect(repaired).toContain('A["Alpha, beta"]');
  });
});

describe("prepareSankeySource", () => {
  it("returns an ASCII source and an identity restore unchanged", () => {
    const source = "sankey-beta\n\nA,B,10";
    const prepared = prepareSankeySource(source);
    expect(prepared.code).toBe(source);
    expect(prepared.restore("<svg>ascii</svg>")).toBe("<svg>ascii</svg>");
  });

  it("round-trips Chinese sankey labels through an ASCII-only source", () => {
    const source = "sankey-beta\n\nA,B,10\n主分类,子类,5";
    const prepared = prepareSankeySource(source);
    expect(ASCII_ONLY.test(prepared.code)).toBe(true);
    expect(prepared.code).toContain("MSNK0X");
    expect(prepared.code).not.toContain("主分类");

    const restored = prepared.restore(prepared.code);
    expect(restored).toContain("主分类");
    expect(restored).toContain("子类");
    expect(restored).not.toMatch(/MSNK\d+X/);
  });

  it("reuses one token for a repeated label", () => {
    const source = "sankey-beta\n\n主,主,5\n主,末,2";
    const prepared = prepareSankeySource(source);
    const tokens = prepared.code.match(/MSNK\d+X/g) ?? [];
    expect(new Set(tokens).size).toBe(2);
    const restored = prepared.restore(prepared.code);
    expect(restored.match(/主/g)?.length).toBe(3);
  });

  it("keeps ASCII separators between Unicode runs", () => {
    const source = "sankey-beta\n\n研发&运维,子类,5";
    const prepared = prepareSankeySource(source);
    expect(prepared.code).toContain("&");

    const restored = prepared.restore(prepared.code);
    expect(restored).toContain("研发&运维");
    expect(restored).toContain("子类");
    expect(restored).not.toMatch(/MSNK\d+X/);
  });
});

describe("ensureFlowchartKind", () => {
  it("prefixes `graph TD` for a headerless flowchart body", () => {
    expect(ensureFlowchartKind("A --> B")).toBe("graph TD\nA --> B");
    expect(ensureFlowchartKind("A -.-> B")).toBe("graph TD\nA -.-> B");
  });

  it("leaves a declared kind unchanged", () => {
    const source = "graph LR\nA --> B";
    expect(ensureFlowchartKind(source)).toBe(source);
  });

  it("leaves a non-flowchart source without a header unchanged", () => {
    const source = "sequenceDiagram\nA->>B: hi";
    expect(ensureFlowchartKind(source)).toBe(source);
  });

  it("inserts the header after frontmatter", () => {
    const source = "---\ntitle: t\n---\nA --> B";
    const ensured = ensureFlowchartKind(source);
    expect(ensured.startsWith("---\ntitle: t\n---\ngraph TD\n")).toBe(true);
    expect(ensured).toContain("A --> B");
  });
});
