/**
 * @module for-angular/harness-ui/chat/harness-rewind-confirm.component.spec
 * @summary Unit coverage for {@link HarnessRewindConfirmComponent} (SAA-4361 /
 * SAA-4385): the fork/child/source facts, the running-turn note, the server
 * error, the prefilled message preview, the accept/dismiss intents, Escape to
 * cancel, and the busy lockout that disables both actions.
 */
import { ComponentFixture, TestBed } from "@angular/core/testing";

import { HarnessRewindConfirmComponent } from "./harness-rewind-confirm.component";

function mount(
  inputs: Record<string, unknown> = {},
): ComponentFixture<HarnessRewindConfirmComponent> {
  const fixture = TestBed.createComponent(HarnessRewindConfirmComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function root(
  fixture: ComponentFixture<HarnessRewindConfirmComponent>,
): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function byTestId<T extends HTMLElement = HTMLElement>(
  fixture: ComponentFixture<HarnessRewindConfirmComponent>,
  testId: string,
): T | null {
  return root(fixture).querySelector(`[data-testid="${testId}"]`);
}

function normalize(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

describe("HarnessRewindConfirmComponent", () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HarnessRewindConfirmComponent],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it("renders nothing while closed", () => {
    const fixture = mount({ open: false });

    expect(byTestId(fixture, "rewind-confirm")).toBeNull();
    expect(byTestId(fixture, "rewind-confirm-backdrop")).toBeNull();
  });

  it("renders the dialog with fork, child, and source facts when open", () => {
    const fixture = mount({ open: true });

    const dialog = byTestId(fixture, "rewind-confirm");
    expect(dialog).not.toBeNull();
    expect(dialog!.getAttribute("role")).toBe("dialog");
    expect(dialog!.getAttribute("aria-modal")).toBe("true");
    expect(dialog!.getAttribute("aria-labelledby")).toBeTruthy();
    expect(dialog!.getAttribute("aria-describedby")).toBeTruthy();

    const facts = normalize(
      root(fixture).querySelector(".rw-facts")?.textContent,
    );
    expect(facts).toContain("Fork at");
    expect(facts).toContain("The completed turn boundary before this message");
    expect(facts).toContain("Child");
    expect(facts).toContain("A new session opens in place");
    expect(facts).toContain("Source");
    expect(facts).toContain("Archived but still readable");
  });

  it("renders the running note only while a turn is running", () => {
    const idle = mount({ open: true, running: false });
    expect(byTestId(idle, "rewind-confirm-running")).toBeNull();

    const running = mount({ open: true, running: true });
    const note = byTestId(running, "rewind-confirm-running");
    expect(note).not.toBeNull();
    expect(normalize(note!.textContent)).toContain("Running turn");
    expect(normalize(note!.textContent)).toContain("Cancelled before the fork");
  });

  it("renders the prefilled message preview", () => {
    const fixture = mount({ open: true, messagePreview: "Retract my last ask" });

    const preview = byTestId(fixture, "rewind-confirm-preview");
    expect(preview).not.toBeNull();
    expect(normalize(preview!.textContent)).toBe("Retract my last ask");
  });

  it("omits the preview when no message text is supplied", () => {
    const fixture = mount({ open: true, messagePreview: "" });
    expect(byTestId(fixture, "rewind-confirm-preview")).toBeNull();
  });

  it("renders a server error as an alert", () => {
    const fixture = mount({ open: true, error: "rewind failed: 409 conflict" });

    const error = byTestId(fixture, "rewind-confirm-error");
    expect(error).not.toBeNull();
    expect(error!.getAttribute("role")).toBe("alert");
    expect(normalize(error!.textContent)).toBe("rewind failed: 409 conflict");
  });

  it("emits accept when the confirm button is clicked", () => {
    const fixture = mount({ open: true });
    const accepts: number[] = [];
    const dismisses: number[] = [];
    fixture.componentInstance.accept.subscribe(() => accepts.push(1));
    fixture.componentInstance.dismiss.subscribe(() => dismisses.push(1));

    byTestId<HTMLButtonElement>(fixture, "rewind-confirm-accept")!.click();

    expect(accepts).toHaveLength(1);
    expect(dismisses).toHaveLength(0);
  });

  it("emits dismiss when the cancel button is clicked", () => {
    const fixture = mount({ open: true });
    const accepts: number[] = [];
    const dismisses: number[] = [];
    fixture.componentInstance.accept.subscribe(() => accepts.push(1));
    fixture.componentInstance.dismiss.subscribe(() => dismisses.push(1));

    byTestId<HTMLButtonElement>(fixture, "rewind-confirm-cancel")!.click();

    expect(dismisses).toHaveLength(1);
    expect(accepts).toHaveLength(0);
  });

  it("cancels on Escape", () => {
    const fixture = mount({ open: true });
    const dismisses: number[] = [];
    fixture.componentInstance.dismiss.subscribe(() => dismisses.push(1));

    byTestId(fixture, "rewind-confirm")!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );

    expect(dismisses).toHaveLength(1);
  });

  it("cancels when the backdrop is clicked while idle", () => {
    const fixture = mount({ open: true });
    const dismisses: number[] = [];
    fixture.componentInstance.dismiss.subscribe(() => dismisses.push(1));

    byTestId<HTMLButtonElement>(fixture, "rewind-confirm-backdrop")!.click();

    expect(dismisses).toHaveLength(1);
  });

  it("disables both actions and ignores cancel intents while busy", () => {
    const fixture = mount({ open: true, busy: true });
    const dismisses: number[] = [];
    fixture.componentInstance.dismiss.subscribe(() => dismisses.push(1));

    const cancel = byTestId<HTMLButtonElement>(fixture, "rewind-confirm-cancel")!;
    const accept = byTestId<HTMLButtonElement>(fixture, "rewind-confirm-accept")!;
    expect(cancel.disabled).toBe(true);
    expect(accept.disabled).toBe(true);

    cancel.click();
    byTestId<HTMLButtonElement>(fixture, "rewind-confirm-backdrop")!.click();
    byTestId(fixture, "rewind-confirm")!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );

    expect(dismisses).toHaveLength(0);
  });

  it("uses custom title, body, and button labels when supplied", () => {
    const fixture = mount({
      open: true,
      titleKey: "",
      titleFallback: "Fork this conversation?",
      bodyKey: "",
      bodyFallback: "Everything after this point moves to a child session.",
      confirmKey: "",
      confirmFallback: "Fork now",
      cancelKey: "",
      cancelFallback: "Keep going",
    });

    expect(normalize(root(fixture).querySelector(".rw-title")?.textContent)).toBe(
      "Fork this conversation?",
    );
    expect(normalize(root(fixture).querySelector(".rw-body p")?.textContent)).toBe(
      "Everything after this point moves to a child session.",
    );
    expect(
      normalize(byTestId(fixture, "rewind-confirm-accept")!.textContent),
    ).toBe("Fork now");
    expect(
      normalize(byTestId(fixture, "rewind-confirm-cancel")!.textContent),
    ).toBe("Keep going");
  });
});
