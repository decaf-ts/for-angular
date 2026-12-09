import { PLATFORM_ID } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";

import {
  HarnessCommandPaletteComponent,
  type HarnessCommand,
} from "@decaf-ts/for-angular/harness-ui";

const COMMANDS: HarnessCommand[] = [
  { id: "open-workspace", label: "Open workspace", category: "navigation" },
  { id: "new-chat", label: "New chat", category: "action", shortcut: "Ctrl+N" },
  { id: "settings", label: "Open settings", category: "settings" },
];

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<HarnessCommandPaletteComponent> {
  const fixture = TestBed.createComponent(HarnessCommandPaletteComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(
  fixture: ComponentFixture<HarnessCommandPaletteComponent>,
): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function searchInput(
  fixture: ComponentFixture<HarnessCommandPaletteComponent>,
): HTMLInputElement {
  return root(fixture).querySelector(
    ".harness-palette__input",
  ) as HTMLInputElement;
}

function options(
  fixture: ComponentFixture<HarnessCommandPaletteComponent>,
): HTMLElement[] {
  return Array.from(
    root(fixture).querySelectorAll(".harness-palette__option"),
  ) as HTMLElement[];
}

function press(target: EventTarget, key: string, init: KeyboardEventInit = {}) {
  target.dispatchEvent(
    new KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
}

function type(
  fixture: ComponentFixture<HarnessCommandPaletteComponent>,
  value: string,
): void {
  const input = searchInput(fixture);
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
  fixture.detectChanges();
}

async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

async function openPalette(
  fixture: ComponentFixture<HarnessCommandPaletteComponent>,
): Promise<void> {
  fixture.componentInstance.open.set(true);
  fixture.detectChanges();
  await flush();
  fixture.detectChanges();
}

describe("HarnessCommandPaletteComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessCommandPaletteComponent],
      providers: [{ provide: PLATFORM_ID, useValue: "browser" }],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("toggles open on Ctrl+K and focuses the search input", async () => {
    const fixture = mount({ commands: COMMANDS });

    expect(root(fixture).querySelector('[role="dialog"]')).toBeNull();

    press(document, "k", { ctrlKey: true });
    fixture.detectChanges();
    await flush();
    fixture.detectChanges();

    expect(root(fixture).querySelector('[role="dialog"]')).not.toBeNull();
    expect(fixture.componentInstance.open()).toBe(true);
    expect(document.activeElement).toBe(searchInput(fixture));

    press(document, "k", { ctrlKey: true });
    fixture.detectChanges();
    await flush();

    expect(fixture.componentInstance.open()).toBe(false);
    expect(root(fixture).querySelector('[role="dialog"]')).toBeNull();
  });

  it("toggles open on Cmd+K", async () => {
    const fixture = mount({ commands: COMMANDS });

    press(document, "k", { metaKey: true });
    fixture.detectChanges();
    await flush();

    expect(fixture.componentInstance.open()).toBe(true);
    expect(root(fixture).querySelector('[role="dialog"]')).not.toBeNull();
  });

  it("moves aria-activedescendant with ArrowDown and ArrowUp including wrap", async () => {
    const fixture = mount({ commands: COMMANDS });
    await openPalette(fixture);

    const input = searchInput(fixture);
    const optionId = (index: number) =>
      fixture.componentInstance.optionId(index);

    expect(input.getAttribute("aria-activedescendant")).toBe(optionId(0));

    press(input, "ArrowDown");
    fixture.detectChanges();
    expect(input.getAttribute("aria-activedescendant")).toBe(optionId(1));

    press(input, "ArrowUp");
    fixture.detectChanges();
    expect(input.getAttribute("aria-activedescendant")).toBe(optionId(0));

    press(input, "ArrowUp");
    fixture.detectChanges();
    expect(input.getAttribute("aria-activedescendant")).toBe(
      optionId(COMMANDS.length - 1),
    );
  });

  it("emits commandSelected for the active command on Enter and closes", async () => {
    const fixture = mount({ commands: COMMANDS });
    const selected: HarnessCommand[] = [];
    let dismissed = 0;
    fixture.componentInstance.commandSelected.subscribe((command) =>
      selected.push(command),
    );
    fixture.componentInstance.dismissed.subscribe(() => (dismissed += 1));

    await openPalette(fixture);
    const input = searchInput(fixture);
    press(input, "ArrowDown");
    fixture.detectChanges();
    press(input, "Enter");
    fixture.detectChanges();

    expect(selected).toEqual([COMMANDS[1]]);
    expect(fixture.componentInstance.open()).toBe(false);
    expect(dismissed).toBe(1);
  });

  it("does not select a disabled command on Enter or click", async () => {
    const commands: HarnessCommand[] = [
      { id: "open-workspace", label: "Open workspace" },
      { id: "delete", label: "Delete workspace", disabled: true },
    ];
    const fixture = mount({ commands });
    const selected: HarnessCommand[] = [];
    fixture.componentInstance.commandSelected.subscribe((command) =>
      selected.push(command),
    );

    await openPalette(fixture);
    const input = searchInput(fixture);
    press(input, "ArrowDown");
    fixture.detectChanges();
    press(input, "Enter");
    fixture.detectChanges();

    expect(options(fixture)[1].getAttribute("aria-disabled")).toBe("true");
    expect(selected).toHaveLength(0);
    expect(fixture.componentInstance.open()).toBe(true);

    options(fixture)[1].click();
    fixture.detectChanges();

    expect(selected).toHaveLength(0);
    expect(fixture.componentInstance.open()).toBe(true);
  });

  it("closes and emits dismissed on Escape", async () => {
    const fixture = mount({ commands: COMMANDS });
    let dismissed = 0;
    fixture.componentInstance.dismissed.subscribe(() => (dismissed += 1));

    await openPalette(fixture);
    press(searchInput(fixture), "Escape");
    fixture.detectChanges();

    expect(fixture.componentInstance.open()).toBe(false);
    expect(dismissed).toBe(1);
  });

  it("closes and emits dismissed on escape anywhere in the document", async () => {
    const fixture = mount({ commands: COMMANDS });
    let dismissed = 0;
    fixture.componentInstance.dismissed.subscribe(() => (dismissed += 1));

    await openPalette(fixture);
    press(document, "Escape");
    fixture.detectChanges();

    expect(fixture.componentInstance.open()).toBe(false);
    expect(dismissed).toBe(1);
  });

  it("shows every command for an empty query", async () => {
    const fixture = mount({ commands: COMMANDS });
    await openPalette(fixture);

    expect(options(fixture)).toHaveLength(COMMANDS.length);
    expect(
      options(fixture).map((option) =>
        option.querySelector(".harness-palette__label")?.textContent?.trim(),
      ),
    ).toEqual(COMMANDS.map((command) => command.label));
  });

  it("filters commands by label, id, category and keyword", async () => {
    const commands: HarnessCommand[] = [
      ...COMMANDS,
      { id: "reload-plugins", label: "Reload", keywords: ["refresh", "reindex"] },
    ];
    const fixture = mount({ commands });
    await openPalette(fixture);

    type(fixture, "settings");
    expect(
      options(fixture).map((option) =>
        option.querySelector(".harness-palette__label")?.textContent?.trim(),
      ),
    ).toEqual(["Open settings"]);

    type(fixture, "reload");
    expect(
      options(fixture).map((option) =>
        option.querySelector(".harness-palette__label")?.textContent?.trim(),
      ),
    ).toEqual(["Reload"]);

    type(fixture, "reindex");
    expect(
      options(fixture).map((option) =>
        option.querySelector(".harness-palette__label")?.textContent?.trim(),
      ),
    ).toEqual(["Reload"]);
  });

  it("shows the empty label when no command matches the query", async () => {
    const fixture = mount({ commands: COMMANDS, emptyLabel: "Nothing here" });
    await openPalette(fixture);

    type(fixture, "zzz-no-match");

    expect(options(fixture)).toHaveLength(0);
    expect(
      root(fixture)
        .querySelector(".harness-palette__empty")
        ?.textContent?.trim(),
    ).toBe("Nothing here");
    expect(
      searchInput(fixture).getAttribute("aria-activedescendant"),
    ).toBeNull();
  });
});
