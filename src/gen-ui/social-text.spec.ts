import {
  LINKEDIN_FOLD,
  LINKEDIN_POST_LIMIT,
  X_POST_LIMIT,
  X_URL_WEIGHT,
  countLinkedInChars,
  countXChars,
  findXUrls,
  linkedInFold,
  normalizeXText,
  xCharStatus,
  xDisplayUrl,
} from "./social-text";

describe("X weighted counting (twitter-text v3)", () => {
  it("uses the official v3 weights", () => {
    expect(X_POST_LIMIT).toBe(280);
    expect(X_URL_WEIGHT).toBe(23);
  });

  it("weighs every URL as 23 characters regardless of its real length", () => {
    const short = "https://a.co";
    const long = "https://example.com/a/very/long/path/that/is/shortened";
    expect(countXChars(short)).toBe(23);
    expect(countXChars(long)).toBe(23);
    expect(xCharStatus(long).weightedLength).toBe(23);
    expect(xCharStatus(long).remaining).toBe(280 - 23);
  });

  it("counts CJK and emoji sequences with X's weights", () => {
    expect(countXChars("hello")).toBe(5);
    expect(countXChars("日本語")).toBe(6);
    expect(countXChars("👨‍👩‍👧‍👦")).toBe(2);
  });

  it("classifies ok, near, over and invalid states", () => {
    expect(xCharStatus("hello")).toMatchObject({ level: "ok", valid: true, empty: false });
    expect(xCharStatus("")).toMatchObject({ level: "ok", empty: true, valid: false });
    expect(xCharStatus("a".repeat(260))).toMatchObject({ level: "near", remaining: 20, valid: true });
    expect(xCharStatus("a".repeat(280))).toMatchObject({ level: "near", remaining: 0, valid: true });
    expect(xCharStatus("a".repeat(281))).toMatchObject({ level: "over", remaining: -1, valid: false });
    expect(xCharStatus("a\uFFFEb")).toMatchObject({ level: "invalid", valid: false });
  });

  it("honours a custom premium limit without changing weights", () => {
    expect(xCharStatus("a".repeat(300), 1000).level).toBe("ok");
    expect(countXChars("https://example.com/x")).toBe(23);
  });

  it("finds and displays auto-linked URLs the way X does", () => {
    const text = "Read example.com and https://example.com/x.";
    const urls = findXUrls(text);
    expect(urls.map((entry) => entry.url)).toEqual(["example.com", "https://example.com/x"]);
    expect(urls[0]).toMatchObject({ start: 5, end: 16 });

    expect(xDisplayUrl("https://www.example.com/a/very/long/path/that/goes/on")).toBe("example.com/a/very/long/path/…");
    expect(xDisplayUrl("https://a.co")).toBe("a.co");
  });

  it("normalises X text to NFC", () => {
    const decomposed = "e\u0301";
    expect(normalizeXText(decomposed)).toBe("\u00e9");
  });
});

describe("LinkedIn fold estimate", () => {
  it("counts code points, not UTF-16 units", () => {
    expect(countLinkedInChars("abc")).toBe(3);
    expect(countLinkedInChars("😀")).toBe(1);
    expect(countLinkedInChars("a😀b")).toBe(3);
  });

  it("keeps a short post fully visible on both devices", () => {
    const text = "Short post that comfortably fits the preview.";
    const desktop = linkedInFold(text, "desktop");
    expect(desktop).toMatchObject({ truncated: false, cutBy: null, visible: text, totalChars: text.length });
    const mobile = linkedInFold(text, "mobile");
    expect(mobile.truncated).toBe(false);
  });

  it("uses the desktop and mobile character budgets", () => {
    const text = "word ".repeat(60).trim();
    expect(text.length).toBeGreaterThan(LINKEDIN_FOLD.desktop.chars);

    const desktop = linkedInFold(text, "desktop");
    const mobile = linkedInFold(text, "mobile");
    expect(desktop.truncated).toBe(true);
    expect(mobile.truncated).toBe(true);
    expect(desktop.cutBy).toBe("chars");
    expect(mobile.cutBy).toBe("chars");
    expect(desktop.visibleChars).toBeLessThanOrEqual(LINKEDIN_FOLD.desktop.chars);
    expect(mobile.visibleChars).toBeLessThanOrEqual(LINKEDIN_FOLD.mobile.chars);
    expect(desktop.visibleChars).toBeGreaterThan(mobile.visibleChars);
  });

  it("cuts on the three-line limit when a blank line spends a whole line", () => {
    const text = `${"a".repeat(60)}\n\n\n${"b".repeat(60)}`;
    const fold = linkedInFold(text, "desktop");
    expect(fold.truncated).toBe(true);
    expect(fold.cutBy).toBe("lines");
  });

  it("drops a blank tail instead of showing a fold that hides only whitespace", () => {
    const text = `${"x".repeat(180)}\n\n`;
    const fold = linkedInFold(text, "desktop");
    expect(fold.truncated).toBe(false);
  });

  it("exposes LinkedIn's hard post limit", () => {
    expect(LINKEDIN_POST_LIMIT).toBe(3000);
  });
});
