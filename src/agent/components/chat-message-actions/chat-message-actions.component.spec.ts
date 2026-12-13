import { ComponentFixture, TestBed } from "@angular/core/testing";

import type {
  AgentChatMessageAction,
  AgentChatMessageActionEvent,
  AgentChatMessageVoteChange,
  AgentChatVote,
} from "../../types";
import { ChatMessageActionsComponent } from "./chat-message-actions.component";

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<ChatMessageActionsComponent> {
  const fixture = TestBed.createComponent(ChatMessageActionsComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(
  fixture: ComponentFixture<ChatMessageActionsComponent>,
): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function actionButton(
  fixture: ComponentFixture<ChatMessageActionsComponent>,
  action: string,
): HTMLButtonElement | null {
  return element(fixture).querySelector(
    `button[data-action="${action}"]`,
  ) as HTMLButtonElement | null;
}

async function flush(): Promise<void> {
  await Promise.resolve();
  await Promise.resolve();
}

describe("ChatMessageActionsComponent", () => {
  let clipboardWrite: jest.Mock;

  beforeEach(() => {
    clipboardWrite = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: clipboardWrite },
      configurable: true,
    });
    TestBed.configureTestingModule({ imports: [ChatMessageActionsComponent] });
  });

  afterEach(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    });
    TestBed.resetTestingModule();
  });

  it("renders a labelled toolbar", () => {
    const fixture = mount();
    const toolbar = element(fixture).querySelector(
      ".chat-message-actions",
    ) as HTMLElement;

    expect(toolbar.getAttribute("role")).toBe("toolbar");
    expect(toolbar.getAttribute("aria-label")).toBe("Message actions");
  });

  it("shows copy, votes, and delete for assistant messages", () => {
    const fixture = mount({ role: "assistant" });

    expect(actionButton(fixture, "copy")).not.toBeNull();
    expect(actionButton(fixture, "vote-up")).not.toBeNull();
    expect(actionButton(fixture, "vote-down")).not.toBeNull();
    expect(actionButton(fixture, "edit")).toBeNull();
    expect(actionButton(fixture, "delete")).not.toBeNull();
  });

  it("shows copy, edit, and delete but no votes for user messages", () => {
    const fixture = mount({ role: "user" });

    expect(actionButton(fixture, "copy")).not.toBeNull();
    expect(actionButton(fixture, "edit")).not.toBeNull();
    expect(actionButton(fixture, "delete")).not.toBeNull();
    expect(actionButton(fixture, "vote-up")).toBeNull();
    expect(actionButton(fixture, "vote-down")).toBeNull();
  });

  it("shows only delete for system messages", () => {
    const fixture = mount({ role: "system" });

    expect(actionButton(fixture, "copy")).toBeNull();
    expect(actionButton(fixture, "vote-up")).toBeNull();
    expect(actionButton(fixture, "vote-down")).toBeNull();
    expect(actionButton(fixture, "edit")).toBeNull();
    expect(actionButton(fixture, "delete")).not.toBeNull();
  });

  it("honours explicit canCopy/canVote/canEdit/canDelete overrides", () => {
    const fixture = mount({
      role: "assistant",
      canCopy: false,
      canVote: false,
      canEdit: true,
      canDelete: false,
    });

    expect(actionButton(fixture, "copy")).toBeNull();
    expect(actionButton(fixture, "vote-up")).toBeNull();
    expect(actionButton(fixture, "edit")).not.toBeNull();
    expect(actionButton(fixture, "delete")).toBeNull();
  });

  it("copies the text, emits the copy event, and marks itself active", async () => {
    const fixture = mount({
      role: "assistant",
      copyText: "the answer",
      messageId: "m-1",
    });
    const copied: string[] = [];
    fixture.componentInstance.copy.subscribe((value) => copied.push(value));

    actionButton(fixture, "copy")!.click();
    await flush();
    fixture.detectChanges();

    expect(clipboardWrite).toHaveBeenCalledWith("the answer");
    expect(copied).toEqual(["the answer"]);
    expect(fixture.componentInstance.copied()).toBe(true);
    expect(
      actionButton(fixture, "copy")!.classList.contains(
        "chat-message-actions__action--active",
      ),
    ).toBe(true);
  });

  it("still emits the copy event when the clipboard is unavailable", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: undefined,
      configurable: true,
    });
    const fixture = mount({ role: "assistant", copyText: "fallback" });
    const copied: string[] = [];
    fixture.componentInstance.copy.subscribe((value) => copied.push(value));

    actionButton(fixture, "copy")!.click();
    await flush();

    expect(copied).toEqual(["fallback"]);
  });

  it("still emits the copy event when the clipboard write rejects", async () => {
    clipboardWrite.mockRejectedValue(new Error("denied"));
    const fixture = mount({ role: "assistant", copyText: "guarded" });
    const copied: string[] = [];
    fixture.componentInstance.copy.subscribe((value) => copied.push(value));

    actionButton(fixture, "copy")!.click();
    await flush();

    expect(copied).toEqual(["guarded"]);
  });

  it("toggles a vote on, off, and switches direction", () => {
    const fixture = mount({ role: "assistant", messageId: "m-1" });
    const changes: AgentChatMessageVoteChange[] = [];
    fixture.componentInstance.voteChange.subscribe((change) =>
      changes.push(change),
    );

    actionButton(fixture, "vote-up")!.click();
    fixture.detectChanges();
    expect(changes).toEqual([{ messageId: "m-1", vote: "up" }]);
    expect(actionButton(fixture, "vote-up")!.getAttribute("aria-pressed")).toBe(
      "true",
    );

    actionButton(fixture, "vote-up")!.click();
    fixture.detectChanges();
    expect(changes).toEqual([
      { messageId: "m-1", vote: "up" },
      { messageId: "m-1", vote: null },
    ]);
    expect(actionButton(fixture, "vote-up")!.getAttribute("aria-pressed")).toBe(
      "false",
    );

    actionButton(fixture, "vote-down")!.click();
    fixture.detectChanges();
    expect(changes[changes.length - 1]).toEqual({
      messageId: "m-1",
      vote: "down",
    });
    expect(
      actionButton(fixture, "vote-down")!.getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("seeds the active vote from the vote input", () => {
    const fixture = mount({ role: "assistant", vote: "down" as AgentChatVote });
    expect(
      actionButton(fixture, "vote-down")!.getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("emits edit and delete with the message id", () => {
    const fixture = mount({ role: "user", messageId: "m-7" });
    const edits: string[] = [];
    const deletes: string[] = [];
    fixture.componentInstance.edit.subscribe((id) => edits.push(id));
    fixture.componentInstance.deleteMessage.subscribe((id) => deletes.push(id));

    actionButton(fixture, "edit")!.click();
    actionButton(fixture, "delete")!.click();

    expect(edits).toEqual(["m-7"]);
    expect(deletes).toEqual(["m-7"]);
  });

  it("disables every action and suppresses emissions while running", async () => {
    const fixture = mount({
      role: "assistant",
      messageId: "m-1",
      copyText: "text",
      running: true,
    });
    const emissions: unknown[] = [];
    fixture.componentInstance.copy.subscribe(() => emissions.push("copy"));
    fixture.componentInstance.voteChange.subscribe(() =>
      emissions.push("vote"),
    );
    fixture.componentInstance.edit.subscribe(() => emissions.push("edit"));
    fixture.componentInstance.deleteMessage.subscribe(() =>
      emissions.push("delete"),
    );

    const buttons = Array.from(
      element(fixture).querySelectorAll("button"),
    ) as HTMLButtonElement[];
    expect(buttons.length).toBeGreaterThan(0);
    expect(buttons.every((button) => button.disabled)).toBe(true);

    for (const button of buttons) button.click();
    fixture.componentInstance.toggleVote("up");
    await fixture.componentInstance.copyMessage();

    expect(emissions).toEqual([]);
    expect(clipboardWrite).not.toHaveBeenCalled();
  });

  it("applies the persistent class", () => {
    const fixture = mount({ persistent: true });
    expect(
      element(fixture)
        .querySelector(".chat-message-actions")
        ?.classList.contains("chat-message-actions--persistent"),
    ).toBe(true);
  });

  describe("contributed message actions", () => {
    const retract: AgentChatMessageAction = {
      id: "rewind",
      title: "rewind.action",
      label: "Retract this message",
      order: 900,
      data: {
        action: "retract",
        roles: ["user"],
        icon: "refresh",
        destructive: true,
        confirm: { title: "rewind.confirm.title" },
      },
    };

    function moreButton(
      fixture: ComponentFixture<ChatMessageActionsComponent>,
    ): HTMLButtonElement | null {
      return element(fixture).querySelector(
        "button[data-action='more']",
      ) as HTMLButtonElement | null;
    }

    function menuItems(
      fixture: ComponentFixture<ChatMessageActionsComponent>,
    ): HTMLButtonElement[] {
      return Array.from(
        element(fixture).querySelectorAll(
          ".chat-message-actions__menu [role='menuitem']",
        ),
      ) as HTMLButtonElement[];
    }

    it("renders no overflow trigger when messageActions is empty", () => {
      const fixture = mount({ role: "user", messageActions: [] });

      expect(element(fixture).querySelector(".chat-message-actions__overflow")).toBeNull();
      expect(moreButton(fixture)).toBeNull();
    });

    it("renders the overflow trigger and menu item for a role-matching action", () => {
      const fixture = mount({ role: "user", messageActions: [retract] });

      const trigger = moreButton(fixture);
      expect(trigger).not.toBeNull();
      expect(trigger!.getAttribute("aria-haspopup")).toBe("menu");
      expect(trigger!.getAttribute("aria-expanded")).toBe("false");

      trigger!.click();
      fixture.detectChanges();

      expect(trigger!.getAttribute("aria-expanded")).toBe("true");
      const items = menuItems(fixture);
      expect(items).toHaveLength(1);
      expect(items[0].getAttribute("data-action")).toBe("message-action-rewind");
      expect(items[0].textContent?.trim()).toBe("Retract this message");
    });

    it("emits messageAction with the message id, action id, and action", () => {
      const fixture = mount({
        role: "user",
        messageId: "m-42",
        messageActions: [retract],
      });
      const events: AgentChatMessageActionEvent[] = [];
      fixture.componentInstance.messageAction.subscribe((event) =>
        events.push(event),
      );

      moreButton(fixture)!.click();
      fixture.detectChanges();
      menuItems(fixture)[0].click();
      fixture.detectChanges();

      expect(events).toEqual([
        { messageId: "m-42", actionId: "rewind", action: retract },
      ]);
      expect(fixture.componentInstance.menuOpen()).toBe(false);
    });

    it("hides role-mismatched actions and shows the overflow only for matches", () => {
      const fixture = mount({ role: "assistant", messageActions: [retract] });

      expect(element(fixture).querySelector(".chat-message-actions__overflow")).toBeNull();
      expect(moreButton(fixture)).toBeNull();
    });

    it("treats an action without roles as applying to every role", () => {
      const globalAction: AgentChatMessageAction = {
        id: "pin",
        label: "Pin",
        data: { action: "pin" },
      };
      const fixture = mount({ role: "system", messageActions: [globalAction] });

      expect(moreButton(fixture)).not.toBeNull();
    });

    it("marks destructive actions with the danger style", () => {
      const safe: AgentChatMessageAction = {
        id: "quote",
        label: "Quote",
        data: { action: "quote", roles: ["user"] },
      };
      const fixture = mount({
        role: "user",
        messageActions: [retract, safe],
      });

      moreButton(fixture)!.click();
      fixture.detectChanges();

      const items = menuItems(fixture);
      const byId = (id: string) =>
        items.find((item) => item.getAttribute("data-action") === `message-action-${id}`);
      expect(
        byId("rewind")!.classList.contains(
          "chat-message-actions__menu-item--danger",
        ),
      ).toBe(true);
      expect(
        byId("quote")!.classList.contains(
          "chat-message-actions__menu-item--danger",
        ),
      ).toBe(false);
    });

    it("keeps the overflow available while running even though built-ins are disabled", () => {
      const fixture = mount({
        role: "user",
        messageId: "m-1",
        running: true,
        messageActions: [retract],
      });
      const events: AgentChatMessageActionEvent[] = [];
      fixture.componentInstance.messageAction.subscribe((event) =>
        events.push(event),
      );

      expect(actionButton(fixture, "copy")!.disabled).toBe(true);
      const trigger = moreButton(fixture);
      expect(trigger).not.toBeNull();
      expect(trigger!.disabled).toBe(false);

      trigger!.click();
      fixture.detectChanges();
      const item = menuItems(fixture)[0];
      expect(item.disabled).toBe(false);
      item.click();
      fixture.detectChanges();

      expect(events).toEqual([
        { messageId: "m-1", actionId: "rewind", action: retract },
      ]);
    });

    it("orders actions by order then id and closes the menu on selection", () => {
      const late: AgentChatMessageAction = {
        id: "b-late",
        label: "Late",
        order: 900,
        data: { action: "late", roles: ["user"] },
      };
      const early: AgentChatMessageAction = {
        id: "a-early",
        label: "Early",
        order: 10,
        data: { action: "early", roles: ["user"] },
      };
      const fixture = mount({
        role: "user",
        messageActions: [late, early],
      });

      moreButton(fixture)!.click();
      fixture.detectChanges();

      expect(
        menuItems(fixture).map((item) => item.getAttribute("data-action")),
      ).toEqual(["message-action-a-early", "message-action-b-late"]);
    });

    it("closes the overflow menu when the backdrop is clicked", () => {
      const fixture = mount({ role: "user", messageActions: [retract] });
      moreButton(fixture)!.click();
      fixture.detectChanges();

      (
        element(fixture).querySelector(
          ".chat-message-actions__backdrop",
        ) as HTMLElement
      ).click();
      fixture.detectChanges();

      expect(fixture.componentInstance.menuOpen()).toBe(false);
      expect(menuItems(fixture)).toHaveLength(0);
    });
  });
});
