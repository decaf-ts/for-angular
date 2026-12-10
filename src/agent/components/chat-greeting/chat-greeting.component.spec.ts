import { Component } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import { ElementRef, isSignal, signal } from "@angular/core";
import { TranslateService } from "@ngx-translate/core";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { of } from "rxjs";
import type { Observable } from "rxjs";
import type { Provider, WritableSignal } from "@angular/core";
import { DcfIconComponent, NgxMediaService } from "@decaf-ts/for-angular";

import { DcfChatIconComponent } from "../chat-icon/chat-icon.component";
import { DcfChatGreetingComponent } from "./chat-greeting.component";
import { chatGreetingTheme } from "./theme";

class FakeTranslateService {
  readonly dictionary: Record<string, string> = {
    "component.agent.greeting.title": "How can I help?",
    "component.agent.greeting.message": "Ask a question, attach a file, or pick a suggestion to get started.",
    "component.agent.greeting.link": "Learn more",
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

function providers(): Provider[] {
  mediaDark = signal(false);
  return [
    { provide: TranslateService, useValue: translate },
    {
      provide: NgxMediaService,
      useValue: {
        isDarkModeSignal: mediaDark,
        toggleClass: (host: ElementRef<HTMLElement>, name: string, enabled: boolean) => host.nativeElement.classList.toggle(name, enabled),
      },
    },
  ];
}

function expectSlotRendered(classes: string, host: HTMLElement): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(host.querySelectorAll<HTMLElement>("*"))
    .find((candidate) => tokens.every((token) => candidate.classList.contains(token)));
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

function compiledUtilityValue(className: string, property: string): string {
  const selector = `.${className.replaceAll(":", "\\:")}`;
  const start = coreCss.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className} in src/assets/core.css`);
  const end = coreCss.indexOf("}", start);
  return coreCss.slice(start, end + 1).match(new RegExp(`${property}:([^;}]+)`))?.[1] ?? "";
}

@Component({
  standalone: true,
  imports: [DcfChatGreetingComponent],
  template: `
    <ngx-decaf-chat-greeting
      variant="info"
      linkHref="https://example.test/help"
      linkLabel="Docs"
    >
      <span class="projected-content">Projected content</span>
    </ngx-decaf-chat-greeting>
  `,
})
class ChatGreetingHostComponent {}

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<DcfChatGreetingComponent> {
  const fixture = TestBed.createComponent(DcfChatGreetingComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatGreetingComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

describe("DcfChatGreetingComponent", () => {
  beforeEach(() => {
    translate = new FakeTranslateService();
    TestBed.configureTestingModule({ imports: [DcfChatGreetingComponent], providers: providers() });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders the greeting variant, defaults, and no info icon", () => {
    const fixture = mount();
    const section = element(fixture).querySelector(
      ".dcf-chat-greeting",
    ) as HTMLElement;

    expect(section).not.toBeNull();
    expect(section.classList.contains("dcf-chat-greeting--info")).toBe(false);
    expect(section.getAttribute("role")).toBe("note");
    expect(section.getAttribute("aria-label")).toBe("How can I help?");
    expect(
      element(fixture).querySelector(".dcf-chat-greeting__title")?.textContent?.trim(),
    ).toBe("How can I help?");
    expect(
      element(fixture).querySelector(".dcf-chat-greeting__message")?.textContent?.trim(),
    ).toBe(
      "Ask a question, attach a file, or pick a suggestion to get started.",
    );
    expect(element(fixture).querySelector(".dcf-chat-greeting__icon")).toBeNull();
  });

  it("renders the info variant with the configured icon", () => {
    const fixture = mount({ variant: "info", icon: "box", iconSize: 30 });
    const section = element(fixture).querySelector(
      ".dcf-chat-greeting",
    ) as HTMLElement;

    expect(section.classList.contains("dcf-chat-greeting--info")).toBe(true);
    const icon = element(fixture).querySelector(".dcf-chat-greeting__icon");
    expect(icon).not.toBeNull();
    expect(icon?.getAttribute("aria-hidden")).toBe("true");

    const iconDebug = fixture.debugElement.query(
      By.directive(DcfIconComponent),
    );
    const iconComponent = iconDebug.componentInstance as DcfIconComponent;
    expect(iconComponent.name()).toBe("box");
    expect(iconComponent.size()).toBe(30);
  });

  it("renders title and message overrides", () => {
    const fixture = mount({
      variant: "info",
      title: "Ask about shipments",
      message: "Attach an order export.",
    });
    const section = element(fixture).querySelector(
      ".dcf-chat-greeting",
    ) as HTMLElement;

    expect(section.getAttribute("aria-label")).toBe("Ask about shipments");
    expect(
      element(fixture).querySelector(".dcf-chat-greeting__title")?.textContent?.trim(),
    ).toBe("Ask about shipments");
    expect(
      element(fixture).querySelector(".dcf-chat-greeting__message")?.textContent?.trim(),
    ).toBe("Attach an order export.");
  });

  it("projects custom content into the card", () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [ChatGreetingHostComponent], providers: providers() });
    const fixture = TestBed.createComponent(ChatGreetingHostComponent);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector(".projected-content")?.textContent?.trim(),
    ).toBe("Projected content");
  });

  it("renders a link only when linkHref is provided and emits linkClick", () => {
    const withoutLink = mount();
    expect(
      element(withoutLink).querySelector("a.dcf-chat-greeting__link"),
    ).toBeNull();

    const fixture = mount({
      linkHref: "https://example.test/help",
      linkLabel: "Open help",
    });
    const link = element(fixture).querySelector(
      "a.dcf-chat-greeting__link",
    ) as HTMLAnchorElement;

    expect(link).not.toBeNull();
    expect(link.getAttribute("href")).toBe("https://example.test/help");
    expect(link.textContent).toContain("Open help");

    const clicks: MouseEvent[] = [];
    fixture.componentInstance.linkClick.subscribe((event) => clicks.push(event));
    link.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(clicks).toHaveLength(1);
    expect(clicks[0]).toBeInstanceOf(MouseEvent);
  });

  it("falls back to the default link label", () => {
    const fixture = mount({ linkHref: "https://example.test/help" });
    expect(
      element(fixture).querySelector("a.dcf-chat-greeting__link")?.textContent?.trim(),
    ).toBe("Learn more");
  });

  it("toggles the animated class", () => {
    const animated = mount({ animated: true });
    expect(
      element(animated).querySelector(".dcf-chat-greeting")?.classList,
    ).toContain("dcf-chat-greeting--animated");

    const staticFixture = mount({ animated: false });
    expect(
      element(staticFixture).querySelector(".dcf-chat-greeting")?.classList,
    ).not.toContain("dcf-chat-greeting--animated");
  });

  it("exposes the upstream inputs and outputs and the IDecafComponent members as signals", () => {
    const component = mount().componentInstance;
    for (const name of [
      "variant", "title", "message", "icon", "iconSize", "linkHref", "linkLabel", "animated",
      "className", "uid", "locale", "refreshing", "enableDarkMode",
    ] as const) {
      expect(isSignal(component[name])).toBe(true);
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(typeof component.linkClick.subscribe).toBe("function");
  });

  it("joins the theme root classes with the caller className in elementClass", () => {
    const fixture = mount({ className: "caller-class" });
    expect(fixture.componentInstance.elementClass()).toContain("dcf-chat-greeting");
    expect(fixture.componentInstance.elementClass()).toContain("caller-class");
    expect(element(fixture).querySelector(".dcf-chat-greeting")?.classList.contains("caller-class")).toBe(true);
  });

  it("renders every theme slot and every union key with its fallback", () => {
    const greeting = mount({ variant: "greeting" });
    const info = mount({ variant: "info", linkHref: "/help" });
    const fallback = mount({ variant: "unknown" });
    const greetingRoot = element(greeting);
    const infoRoot = element(info);
    expectSlotRendered(chatGreetingTheme.root, greetingRoot);
    expectSlotRendered(chatGreetingTheme.variant.greeting, greetingRoot);
    expectSlotRendered(chatGreetingTheme.variant.info, infoRoot);
    expectSlotRendered(chatGreetingTheme.animated, greetingRoot);
    expectSlotRendered(chatGreetingTheme.iconContainer, infoRoot);
    expectSlotRendered(chatGreetingTheme.icon, infoRoot);
    expectSlotRendered(chatGreetingTheme.title, greetingRoot);
    expectSlotRendered(chatGreetingTheme.titleInfo, infoRoot);
    expectSlotRendered(chatGreetingTheme.message, greetingRoot);
    expectSlotRendered(chatGreetingTheme.content.greeting, greetingRoot);
    expectSlotRendered(chatGreetingTheme.content.info, infoRoot);
    expectSlotRendered(chatGreetingTheme.link, infoRoot);
    expectSlotRendered(chatGreetingTheme.linkIcon, infoRoot);
    expect(fallback.componentInstance.resolvedVariant()).toBe("greeting");
    expect(element(fallback).querySelector(".dcf-chat-greeting")?.classList.contains("text-center")).toBe(true);
  });

  it("keeps one state class over its base slot in computed style with core.css loaded", () => {
    const greeting = mount({ variant: "greeting" });
    const info = mount({ variant: "info" });
    const greetingRoot = element(greeting).querySelector(".dcf-chat-greeting") as HTMLElement;
    const infoRoot = element(info).querySelector(".dcf-chat-greeting") as HTMLElement;
    expect(greetingRoot.classList.contains("text-center")).toBe(true);
    expect(greetingRoot.classList.contains("text-left")).toBe(false);
    expect(infoRoot.classList.contains("text-left")).toBe(true);
    expect(infoRoot.classList.contains("text-center")).toBe(false);
    expect(compiledUtilityValue("text-center", "text-align")).toContain("center");
    expect(compiledUtilityValue("text-left", "text-align")).toContain("left");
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
    const fixture = mount({ variant: "info", linkHref: "/help" });
    expect(fixture.nativeElement.querySelector("ngx-decaf-icon")).not.toBeNull();
    expect(fixture.nativeElement.querySelector("ngx-decaf-button a")).not.toBeNull();
    expect(fixture.nativeElement.querySelector("ngx-decaf-chat-icon")).toBeNull();
    expect(fixture.nativeElement.querySelector("button")).toBeNull();
    expect(fixture.debugElement.query(By.directive(DcfChatIconComponent))).toBeNull();
  });

  it("exposes accessible names and states from translated keys and lets inputs override them", () => {
    const translated = mount({ linkHref: "/help" });
    expect(element(translated).querySelector(".dcf-chat-greeting")?.getAttribute("aria-label")).toBe("How can I help?");
    expect(element(translated).querySelector("a.dcf-chat-greeting__link")?.textContent).toContain("Learn more");
    const supplied = mount({ title: "Shipment help", message: "Attach a report.", linkHref: "/help", linkLabel: "Open help" });
    expect(element(supplied).querySelector(".dcf-chat-greeting")?.getAttribute("aria-label")).toBe("Shipment help");
    expect(element(supplied).querySelector(".dcf-chat-greeting__title")?.textContent?.trim()).toBe("Shipment help");
    expect(element(supplied).querySelector(".dcf-chat-greeting__message")?.textContent?.trim()).toBe("Attach a report.");
    expect(element(supplied).querySelector("a.dcf-chat-greeting__link")?.textContent).toContain("Open help");
  });

  it("shows a visible focus outline and a 24 by 24 target on every interactive element", () => {
    const fixture = mount({ linkHref: "/help" });
    const link = element(fixture).querySelector("a.dcf-chat-greeting__link") as HTMLAnchorElement;
    expect(link.classList.contains("focus-visible:outline-2")).toBe(true);
    expect(link.classList.contains("min-h-11")).toBe(true);
    expect(link.classList.contains("min-w-[24px]")).toBe(true);
    expect(compiledUtilityValue("focus-visible:outline-2", "outline-width")).toContain("2px");
    expect(link.getAttribute("aria-label")).toBe("Learn more");
    expect(link.textContent).toContain("Learn more");
  });
});
