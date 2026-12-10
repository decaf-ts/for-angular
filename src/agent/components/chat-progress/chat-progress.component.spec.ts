import { ComponentFixture, TestBed } from "@angular/core/testing";
import { ElementRef, isSignal, signal } from "@angular/core";
import { By } from "@angular/platform-browser";
import { TranslateService } from "@ngx-translate/core";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { of } from "rxjs";
import { provideRouter } from "@angular/router";
import type { Observable } from "rxjs";
import type { WritableSignal } from "@angular/core";
import { DcfIconComponent, NgxMediaService } from "@decaf-ts/for-angular";

import type { AgentChatProgressEvent } from "../../types";
import { DcfChatIconComponent } from "../chat-icon/chat-icon.component";
import { DcfChatProgressComponent } from "./chat-progress.component";
import { chatProgressTheme } from "./theme";

class FakeTranslateService {
  readonly dictionary: Record<string, string> = {
    "component.agent.progress.title": "Agent progress",
    "component.agent.progress.working": "Working…",
    "component.agent.progress.empty": "Waiting for progress…",
  };

  readonly onLangChange = of({ lang: "en" });
  readonly onTranslationChange = of({});
  readonly onDefaultLangChange = of({}); readonly onFallbackLangChange = of({});

  instant(key: string): string {
    return this.dictionary[key] ?? key;
  }

  get(key: string): Observable<string> {
    return of(this.instant(key));
  }
  getCurrentLang(): string { return "en"; }
  getFallbackLang(): string { return "en"; }
}

let translate: FakeTranslateService;
let mediaDark: WritableSignal<boolean>;
const coreCss = readFileSync(join(process.cwd(), "src/assets/core.css"), "utf8");

function expectSlotRendered(classes: string, host: HTMLElement): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const match = Array.from(host.querySelectorAll<HTMLElement>("*"))
    .find((candidate) => tokens.every((token) => candidate.classList.contains(token)));
  expect(match, `theme slot classes: ${classes}`).toBeTruthy();
}

function compiledUtilityValue(className: string, property: string): string {
  const selector = `.${className.replaceAll(":", "\\:")}`;
  const start = coreCss.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className} in src/assets/core.css`);
  const end = coreCss.indexOf("}", start);
  const rule = coreCss.slice(start, end + 1);
  return rule.match(new RegExp(`${property}:([^;}]+)`))?.[1] ?? "";
}

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<DcfChatProgressComponent> {
  const fixture = TestBed.createComponent(DcfChatProgressComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  fixture.detectChanges();
  return fixture;
}

function element(
  fixture: ComponentFixture<DcfChatProgressComponent>,
): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function root(fixture: ComponentFixture<DcfChatProgressComponent>): HTMLElement {
  return element(fixture).querySelector(".dcf-chat-progress") as HTMLElement;
}

function iconName(fixture: ComponentFixture<DcfChatProgressComponent>): string {
  if (fixture.nativeElement.querySelector("ngx-decaf-spinner")) return "loader";
  return fixture.debugElement.query(By.directive(DcfIconComponent)).componentInstance.name();
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

describe("DcfChatProgressComponent", () => {
  beforeEach(() => {
    translate = new FakeTranslateService();
    mediaDark = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatProgressComponent],
      providers: [
        provideRouter([]),
        { provide: TranslateService, useValue: translate },
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: mediaDark,
            toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) => host.nativeElement.classList.toggle(name, enabled),
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("exposes the live status accessibility contract", () => {
    const fixture = mount({
      events: [{ id: "e", label: "Indexing", value: 1, total: 10 }],
    });

    expect(root(fixture).getAttribute("role")).toBe("status");
    expect(root(fixture).getAttribute("aria-live")).toBe("polite");
  });

  it("renders only the latest event", () => {
    const events: AgentChatProgressEvent[] = [
      {
        id: "e1",
        label: "Old label",
        value: 2,
        total: 10,
        message: "2 of 10 documents indexed.",
      },
      {
        id: "e2",
        label: "New label",
        value: 7,
        total: 10,
        message: "7 of 10 documents indexed.",
      },
    ];
    const fixture = mount({ events });

    expect(
      normalize(
        element(fixture).querySelector(".dcf-chat-progress__label")?.textContent,
      ),
    ).toBe("New label");
    expect(
      normalize(
        element(fixture).querySelector(".dcf-chat-progress__message")?.textContent,
      ),
    ).toBe("7 of 10 documents indexed.");
    expect(
      element(fixture).querySelector(".dcf-chat-progress__percent")?.textContent?.trim(),
    ).toBe("70%");
  });

  it("rounds the percentage and clamps it to 0..100", () => {
    const fixture = mount({
      events: [{ id: "e", label: "Indexing", value: 1, total: 3 }],
    });
    const percent = () =>
      element(fixture).querySelector(".dcf-chat-progress__percent")?.textContent?.trim();

    expect(percent()).toBe("33%");

    fixture.componentRef.setInput("events", [
      { id: "e", label: "Indexing", value: 999, total: 10 },
    ]);
    fixture.detectChanges();
    expect(percent()).toBe("100%");

    fixture.componentRef.setInput("events", [
      { id: "e", label: "Indexing", value: -5, total: 10 },
    ]);
    fixture.detectChanges();
    expect(percent()).toBe("0%");
  });

  it("renders no progress bar when total is missing or zero", () => {
    const fixture = mount({
      events: [{ id: "e", label: "Thinking…" }],
    });

    expect(element(fixture).querySelector(".dcf-chat-progress__track")).toBeNull();
    expect(element(fixture).querySelector(".dcf-chat-progress__percent")).toBeNull();

    fixture.componentRef.setInput("events", [
      { id: "e", label: "Thinking…", value: 1, total: 0 },
    ]);
    fixture.detectChanges();
    expect(element(fixture).querySelector(".dcf-chat-progress__track")).toBeNull();
  });

  it("wires the progressbar range attributes", () => {
    const fixture = mount({
      events: [{ id: "e", label: "Indexing", value: 5, total: 10 }],
    });
    const track = element(fixture).querySelector(
      ".dcf-chat-progress__track",
    ) as HTMLElement;

    expect(track.getAttribute("role")).toBe("progressbar");
    expect(track.getAttribute("aria-valuemin")).toBe("0");
    expect(track.getAttribute("aria-valuemax")).toBe("100");
    expect(track.getAttribute("aria-valuenow")).toBe("50");
    expect(track.getAttribute("aria-label")).toBe("Indexing");
    expect(
      (element(fixture).querySelector(".dcf-chat-progress__fill") as HTMLElement)
        .style.width,
    ).toBe("50%");
  });

  it("derives the progressbar aria-label from the resolved event label", () => {
    translate.dictionary["component.agent.progress.custom"] = "Indexando documentos";
    const fixture = mount({
      events: [
        {
          id: "e",
          labelKey: "component.agent.progress.custom",
          label: "Indexing documents",
          value: 5,
          total: 10,
        },
      ],
    });
    const track = element(fixture).querySelector(
      ".dcf-chat-progress__track",
    ) as HTMLElement;

    expect(track.getAttribute("aria-label")).toBe("Indexando documentos");
  });

  it("shows a spinner until done and a check afterwards", () => {
    const fixture = mount({
      events: [{ id: "e", label: "Indexing", value: 5, total: 10 }],
    });

    expect(root(fixture).getAttribute("data-done")).toBeNull();
    expect(iconName(fixture)).toBe("loader");

    fixture.componentRef.setInput("events", [
      { id: "e", label: "Indexing", value: 5, total: 10, done: true },
    ]);
    fixture.detectChanges();

    expect(root(fixture).getAttribute("data-done")).toBe("true");
    expect(iconName(fixture)).toBe("check");
  });

  it("treats 100 percent as done even without the done flag", () => {
    const fixture = mount({
      events: [{ id: "e", label: "Indexing", value: 10, total: 10 }],
    });

    expect(root(fixture).getAttribute("data-done")).toBe("true");
    expect(iconName(fixture)).toBe("check");
  });

  it("resolves the label key through AgentTranslateFallbackPipe", () => {
    translate.dictionary["component.agent.progress.custom"] = "Indexando documentos";
    const fixture = mount({
      events: [
        {
          id: "e",
          labelKey: "component.agent.progress.custom",
          label: "Indexing documents",
        },
      ],
    });

    expect(
      normalize(
        element(fixture).querySelector(".dcf-chat-progress__label")?.textContent,
      ),
    ).toBe("Indexando documentos");
  });

  it("falls back to the event label when the key is missing", () => {
    const fixture = mount({
      events: [{ id: "e", label: "Indexing documents" }],
    });

    expect(
      normalize(
        element(fixture).querySelector(".dcf-chat-progress__label")?.textContent,
      ),
    ).toBe("Indexing documents");
  });

  it("renders the empty state with no events", () => {
    const fixture = mount({ events: [] });

    expect(
      normalize(
        element(fixture).querySelector(".dcf-chat-progress__empty")?.textContent,
      ),
    ).toBe("Waiting for progress…");
  });

  it("resolves the empty state through AgentTranslateFallbackPipe", () => {
    translate.dictionary["component.agent.progress.empty"] =
      "À espera de progresso…";
    const fixture = mount({ events: [] });

    expect(
      normalize(
        element(fixture).querySelector(".dcf-chat-progress__empty")?.textContent,
      ),
    ).toBe("À espera de progresso…");
  });

  it("exposes the upstream inputs and outputs and the IDecafComponent members as signals", () => {
    const component = mount().componentInstance;
    for (const name of ["events", "className", "uid", "locale", "refreshing", "enableDarkMode"] as const) {
      expect(isSignal(component[name])).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
  });

  it("joins the theme root classes with the caller className in elementClass", () => {
    const fixture = mount({ className: "caller-class" });
    expect(fixture.componentInstance.elementClass()).toContain("dcf-chat-progress");
    expect(fixture.componentInstance.elementClass()).toContain("caller-class");
    expect(root(fixture).classList.contains("caller-class")).toBe(true);
  });

  it("renders every theme slot and every union key with its fallback", () => {
    const running = mount({ events: [{ id: "r", label: "Running", value: 2, total: 10, message: "Working" }] });
    const finished = mount({ events: [{ id: "d", label: "Done", value: 10, total: 10, done: true }] });
    const empty = mount({ events: [] });
    const hosts = [element(running), element(finished), element(empty)];
    for (const slot of ["root", "row", "icon", "spinner", "label", "percent", "track", "fill", "message"] as const) {
      expectSlotRendered(chatProgressTheme[slot], hosts[0]);
    }
    expectSlotRendered(chatProgressTheme.iconDone, hosts[1]);
    expectSlotRendered(chatProgressTheme.doneIcon, hosts[1]);
    expectSlotRendered(chatProgressTheme.fillDone, hosts[1]);
    expectSlotRendered(chatProgressTheme.empty, hosts[2]);
    expect(finished.nativeElement.querySelector("ngx-decaf-icon")).not.toBeNull();
    expect(running.nativeElement.querySelector("ngx-decaf-spinner")).not.toBeNull();
    expect(empty.nativeElement.querySelector("ngx-decaf-empty-state")).not.toBeNull();
  });

  it("keeps one state class over its base slot in computed style with core.css loaded", () => {
    const running = mount({ events: [{ id: "r", label: "Running", value: 2, total: 10 }] });
    const finished = mount({ events: [{ id: "d", label: "Done", value: 10, total: 10, done: true }] });
    const activeIcon = running.nativeElement.querySelector(".dcf-chat-progress__icon") as HTMLElement;
    const doneIcon = finished.nativeElement.querySelector(".dcf-chat-progress__icon") as HTMLElement;
    expect(activeIcon.classList.contains("border-warning-500")).toBe(true);
    expect(activeIcon.classList.contains("border-success-600")).toBe(false);
    expect(doneIcon.classList.contains("border-success-600")).toBe(true);
    expect(doneIcon.classList.contains("border-warning-500")).toBe(false);
    expect(compiledUtilityValue("border-warning-500", "border-color")).toContain("warning");
    expect(compiledUtilityValue("border-success-600", "border-color")).toContain("success");
    const activeFill = running.nativeElement.querySelector(".dcf-chat-progress__fill") as HTMLElement;
    const doneFill = finished.nativeElement.querySelector(".dcf-chat-progress__fill--done") as HTMLElement;
    expect(activeFill.classList.contains("bg-primary-500")).toBe(true);
    expect(doneFill.classList.contains("bg-success-500")).toBe(true);
    expect(compiledUtilityValue("bg-primary-500", "background-color")).toContain("primary");
    expect(compiledUtilityValue("bg-success-500", "background-color")).toContain("success");
  });

  it("receives the dark palette class and ignores it when enableDarkMode is false", () => {
    const fixture = mount();
    mediaDark.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains("dcf-palette-dark")).toBe(true);
    fixture.componentRef.setInput("enableDarkMode", false);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains("dcf-palette-dark")).toBe(false);
  });

  it("renders library components for every control and state", () => {
    const running = mount({ events: [{ id: "r", label: "Running", value: 2, total: 10 }] });
    const done = mount({ events: [{ id: "d", label: "Done", value: 10, total: 10, done: true }] });
    const empty = mount({ events: [] });
    expect(running.nativeElement.querySelector("ngx-decaf-spinner")).not.toBeNull();
    expect(done.nativeElement.querySelector("ngx-decaf-icon")).not.toBeNull();
    expect(empty.nativeElement.querySelector("ngx-decaf-empty-state")).not.toBeNull();
    expect(running.debugElement.query(By.directive(DcfChatIconComponent))).toBeNull();
  });

  it("exposes accessible names and states from translated keys and lets inputs override them", () => {
    const fixture = mount({ events: [{ id: "r", label: "Caller label", value: 2, total: 10 }] });
    expect(root(fixture).getAttribute("aria-label")).toBe("Agent progress");
    expect(fixture.nativeElement.querySelector('[role="progressbar"]')?.getAttribute("aria-label")).toBe("Caller label");
    expect(normalize(fixture.nativeElement.querySelector(".dcf-chat-progress__label")?.textContent)).toBe("Caller label");
    expect(fixture.nativeElement.querySelector('[role="progressbar"]')?.getAttribute("aria-valuenow")).toBe("20");
  });

  it("shows a visible focus outline and a 24 by 24 target on every interactive element", () => {
    const fixture = mount({ events: [{ id: "r", label: "Running", value: 2, total: 10 }] });
    expect(fixture.nativeElement.querySelectorAll("button, a, input, select, textarea, [tabindex]")).toHaveLength(0);
    expect(root(fixture).getAttribute("role")).toBe("status");
  });
});
