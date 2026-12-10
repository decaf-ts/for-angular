import { provideHttpClient } from "@angular/common/http";
import { provideHttpClientTesting } from "@angular/common/http/testing";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { readFileSync } from "fs";
import { join } from "path";
import { GENUI_LIMITS } from "../../limits";
import { GenuiBlockState } from "../../render-context";
import { repairSchedule } from "../../schedule-data";
import type { GenuiNode } from "../../types";
import { GenuiBlockComponent } from "../genui-block/genui-block.component";
import { GenuiScheduleComponent } from "./genui-schedule.component";

function state(): GenuiBlockState {
  const value = new GenuiBlockState();
  value.configure({ items: [] }, { sessionId: "s", blockId: "b", specId: "1" }, new Set());
  return value;
}

function mount(raw: Record<string, unknown>, blockState = state()): ComponentFixture<GenuiScheduleComponent> {
  const node = repairSchedule(raw) as GenuiNode;
  expect(node).not.toBeNull();
  const fixture = TestBed.createComponent(GenuiScheduleComponent);
  fixture.componentRef.setInput("node", node);
  fixture.componentRef.setInput("state", blockState);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function mountRaw(raw: Record<string, unknown>, blockState = state()): ComponentFixture<GenuiScheduleComponent> {
  const fixture = TestBed.createComponent(GenuiScheduleComponent);
  fixture.componentRef.setInput("node", raw as unknown as GenuiNode);
  fixture.componentRef.setInput("state", blockState);
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function root(fixture: ComponentFixture<GenuiScheduleComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function cssVar(element: Element | null, name: string): string {
  return (element as HTMLElement | null)?.style.getPropertyValue(name) ?? "";
}

const TRANSPARENT_FILLS = ["", "transparent", "rgba(0, 0, 0, 0)", "rgba(0,0,0,0)"];

function stylesheetText(): string {
  return readFileSync(
    join(process.cwd(), "src/gen-ui/components/renderers/genui-schedule.component.scss"),
    "utf8",
  );
}

function stylesheetDefault(property: string): string {
  return new RegExp(`--${property}:\\s*([^;]+);`).exec(stylesheetText())?.[1]?.trim() ?? "";
}

function resolvedFill(element: HTMLElement, defaultTone: string): string {
  const eventColor = element.style.getPropertyValue("--event-color").trim();
  const value = eventColor === "" ? defaultTone : eventColor;
  let current = value.trim();
  for (let pass = 0; pass < 8; pass += 1) {
    const next = current.replace(/var\((--[\w-]+)(?:,\s*([^()]+))?\)/g, (_match, _name, fallback) =>
      (fallback ?? "").trim(),
    );
    if (next === current) break;
    current = next;
  }
  return current.trim();
}

const WEEK_SPEC = {
  type: "schedule",
  title: "Class timetable",
  axis: { start: "08:00", end: "12:00" },
  rows: [
    {
      group: "Monday",
      items: [
        { label: "Lab", start: "09:00", end: "10:00", hint: "Room 204", tone: "accent", action: "open-lab" },
        { label: "Overlap", start: "09:30", end: "10:30" },
      ],
    },
    { group: "Tuesday", items: [] },
    { label: "Standalone", start: "08:00", end: "08:30", action: "open-standalone" },
  ],
};

describe("GenuiScheduleComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [GenuiScheduleComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders a week board with axis/row headings and per-event geometry", () => {
    const fixture = mount(WEEK_SPEC);
    const figure = root(fixture).querySelector("[data-genui-schedule]");
    expect(figure).not.toBeNull();
    expect(figure?.getAttribute("data-view")).toBe("week");
    expect(root(fixture).querySelector(".genui-schedule__title")?.textContent?.trim()).toBe("Class timetable");

    const headings = Array.from(root(fixture).querySelectorAll(".genui-schedule__heading")).map((node) =>
      node.textContent?.trim(),
    );
    expect(headings).toEqual(expect.arrayContaining(["Time", "Monday", "Tuesday"]));
    const ticks = Array.from(root(fixture).querySelectorAll(".genui-schedule__tick")).map((node) =>
      node.textContent?.trim(),
    );
    expect(ticks).toContain("08:00");
    expect(ticks).toContain("12:00");

    const lab = root(fixture).querySelector('[aria-label="Lab, Monday, 09:00–10:00"]') as HTMLElement;
    expect(lab).not.toBeNull();
    // 09:00 is 25% into the 08:00-12:00 axis; a one-hour event is 25% long.
    expect(cssVar(lab, "--start")).toBe("25%");
    expect(cssVar(lab, "--length")).toBe("25%");
    expect(cssVar(lab, "--track")).toBe("0");
    expect(cssVar(lab, "--track-width")).toBe("50%");
    expect(lab.getAttribute("data-tone")).toBe("accent");

    const second = root(fixture).querySelector('[aria-label="Overlap, Monday, 09:30–10:30"]') as HTMLElement;
    expect(cssVar(second, "--track")).toBe("1");
    expect(cssVar(second, "--track-start")).toBe("50%");

    const standalone = root(fixture).querySelector('[aria-label="Standalone, 08:00–08:30"]') as HTMLElement;
    expect(cssVar(standalone, "--start")).toBe("0%");
    expect(cssVar(standalone, "--length")).toBe("12.5%");
  });

  it("renders a timeline view against a single shared clock lane", () => {
    const fixture = mount({ ...WEEK_SPEC, view: "timeline" });
    expect(root(fixture).querySelector("[data-genui-schedule]")?.getAttribute("data-view")).toBe("timeline");
    expect(root(fixture).querySelector(".genui-schedule__event")).not.toBeNull();
  });

  it("fires the schedule action payload with group provenance", () => {
    const blockState = state();
    const fired: Array<{ name: string; payload: Record<string, unknown> }> = [];
    blockState.onAction = (name, payload) => fired.push({ name, payload });
    const fixture = mount(WEEK_SPEC, blockState);

    (root(fixture).querySelector('[aria-label="Lab, Monday, 09:00–10:00"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fired).toEqual([
      {
        name: "open-lab",
        payload: { type: "schedule", label: "Lab", start: "09:00", end: "10:00", group: "Monday" },
      },
    ]);

    (root(fixture).querySelector('[aria-label="Standalone, 08:00–08:30"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fired[1]).toEqual({
      name: "open-standalone",
      payload: { type: "schedule", label: "Standalone", start: "08:00", end: "08:30" },
    });
    expect(root(fixture).querySelector('[role="tooltip"]')).toBeNull();
  });

  it("opens a tooltip for an actionless event instead of firing", () => {
    const blockState = state();
    const onAction = vi.fn();
    blockState.onAction = onAction;
    const fixture = mount(WEEK_SPEC, blockState);

    const overlap = root(fixture).querySelector('[aria-label="Overlap, Monday, 09:30–10:30"]') as HTMLButtonElement;
    expect(overlap.getAttribute("aria-expanded")).toBe("false");
    overlap.click();
    fixture.detectChanges();

    expect(onAction).not.toHaveBeenCalled();
    const tooltip = root(fixture).querySelector('[role="tooltip"]');
    expect(tooltip).not.toBeNull();
    expect(tooltip?.textContent).toContain("Overlap");
    expect(tooltip?.textContent).toContain("09:30–10:30");
    expect(overlap.getAttribute("aria-expanded")).toBe("true");

    overlap.click();
    fixture.detectChanges();
    expect(root(fixture).querySelector('[role="tooltip"]')).toBeNull();
  });

  it("emits --event-color only for an allowlisted model colour", () => {
    const invalid = mountRaw({
      type: "schedule",
      axis: { start: "08:00", end: "12:00" },
      rows: [{ label: "Unsafe", start: "09:00", end: "10:00", color: "expression(alert(1))" }],
    });
    const unsafeEvent = root(invalid).querySelector(".genui-schedule__event") as HTMLElement;
    expect(unsafeEvent).not.toBeNull();
    expect(cssVar(unsafeEvent, "--event-color")).toBe("");

    const valid = mountRaw({
      type: "schedule",
      axis: { start: "08:00", end: "12:00" },
      rows: [{ label: "Safe", start: "09:00", end: "10:00", color: "#fb923c" }],
    });
    const safeEvent = root(valid).querySelector(".genui-schedule__event") as HTMLElement;
    expect(cssVar(safeEvent, "--event-color")).toBe("#fb923c");
  });

  it("falls back to the default tone for invalid-but-shaped event colours", () => {
    const defaultTone = stylesheetDefault("tone-color");
    expect(defaultTone).not.toBe("");
    const defaultFill = resolvedFill(document.createElement("div"), defaultTone);
    expect(defaultFill).toMatch(/color-mix|#|rgb|hsl/i);
    // jsdom cannot evaluate the stylesheet's paint chain (computed styles through
    // color-mix()/custom properties always report rgba(0, 0, 0, 0)), so the
    // fallback wiring itself is asserted here instead: the event rule resolves
    // --fill-color from the event colour with the default tone as fallback and
    // paints the event element with it. With --event-color empty and no data-tone
    // attribute (asserted per colour below), the fill is the default tone proven
    // non-transparent via defaultFill.
    const scheduleCss = stylesheetText();
    expect(scheduleCss).toMatch(/--fill-color:\s*var\(--event-color,\s*var\(--tone-color\)\)/);
    expect(scheduleCss).toMatch(/\.genui-schedule__event\s*\{[^}]*?background:\s*color-mix/);
    const invalid = [
      "#abcde",
      "#abcdefa",
      "rgba(1,2,3)",
      "rgb(foo)",
      "hsl(foo)",
      "var(--dsw-x, #abcde)",
      "rgba(0;background:url(https://evil.example/leak.gif)",
      "rgba(0;background-image:evil)",
      "hsl(0;background:red",
    ];
    for (const color of invalid) {
      const fixture = mountRaw({
        type: "schedule",
        axis: { start: "08:00", end: "12:00" },
        rows: [{ label: "Unsafe", start: "09:00", end: "10:00", color }],
      });
      const event = root(fixture).querySelector(".genui-schedule__event") as HTMLElement;
      expect(event).not.toBeNull();
      expect(cssVar(event, "--event-color")).toBe("");
      expect(event.getAttribute("data-tone")).toBeNull();
      const fill = resolvedFill(event, defaultTone);
      expect(fill).toBe(defaultFill);
      expect(TRANSPARENT_FILLS).not.toContain(fill);
      // The computed-style form is not usable under jsdom (it cannot resolve
      // color-mix()/custom properties, so backgroundColor is always
      // rgba(0, 0, 0, 0)); the event element is instead asserted as the rendered
      // painted node (content and aria-label present), and the fill it resolves
      // to was proven above.
      expect(event.textContent).toContain("09:00–10:00");
      expect(event.getAttribute("aria-label")).toContain("Unsafe");
    }
  });

  it("caps rendered rows and group items at the renderer limits", () => {
    const events = Array.from({ length: GENUI_LIMITS.maxScheduleRows + 5 }, (_, index) => ({
      label: `Event ${index}`,
      start: "09:00",
      end: "09:30",
    }));
    const rowsFixture = mountRaw({
      type: "schedule",
      axis: { start: "08:00", end: "12:00" },
      rows: events,
    });
    expect(root(rowsFixture).querySelectorAll(".genui-schedule__row")).toHaveLength(GENUI_LIMITS.maxScheduleRows);
    expect(root(rowsFixture).querySelectorAll("[data-genui-schedule-event]")).toHaveLength(
      GENUI_LIMITS.maxScheduleRows,
    );

    const items = Array.from({ length: GENUI_LIMITS.maxScheduleItemsPerGroup + 5 }, (_, index) => ({
      label: `Item ${index}`,
      start: "09:00",
      end: "09:30",
    }));
    const groupFixture = mountRaw({
      type: "schedule",
      axis: { start: "08:00", end: "12:00" },
      rows: [{ group: "Oversized", items }],
    });
    expect(root(groupFixture).querySelectorAll("[data-genui-schedule-event]")).toHaveLength(
      GENUI_LIMITS.maxScheduleItemsPerGroup,
    );
  });

  it("renders the empty state when there are no rows", () => {
    const fixture = mount({ type: "schedule", axis: { start: "08:00", end: "12:00" }, rows: [] });
    expect(root(fixture).querySelector(".genui-schedule__empty")?.textContent).toContain("No events scheduled");
    expect(root(fixture).querySelector("[data-genui-schedule-event]")).toBeNull();
  });

  it("dispatches through GenuiBlockComponent without the fallback text", () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [GenuiBlockComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(GenuiBlockComponent);
    fixture.componentRef.setInput("spec", { items: [repairSchedule(WEEK_SPEC)] });
    fixture.componentRef.setInput("context", { sessionId: "s", blockId: "b", specId: "1" });
    fixture.componentRef.setInput("persist", false);
    fixture.detectChanges();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector("[data-genui-schedule]")).not.toBeNull();
    expect(element.textContent).not.toContain("Unsupported component");
  });
});
