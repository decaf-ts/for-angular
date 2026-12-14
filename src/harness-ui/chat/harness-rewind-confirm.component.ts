import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  output,
  viewChild,
} from "@angular/core";
import { AgentTranslateFallbackPipe } from "@decaf-ts/for-angular/agent";

/** Monotonic id source so multiple confirm dialogs never share aria ids. */
let rewindConfirmSequence = 0;

/**
 * @description Confirmation dialog for retracting a chat message (P1-2 rewind).
 * @summary Purely presentational: the host supplies the retracted message
 * preview, whether a turn is running, and any server error, and reacts to the
 * `confirm`/`cancel` intents. The dialog names the fork boundary, the child
 * session, the archived source, and the running-turn outcome so a destructive
 * retract is never a surprise. Rendered over the host page with
 * `role="dialog"`/`aria-modal`, a labelled title and body, Escape to cancel, and
 * a backdrop that cancels while idle. It never calls the rewind route itself.
 * @class HarnessRewindConfirmComponent
 * @category HarnessChat
 */
@Component({
  selector: "ngx-decaf-harness-rewind-confirm",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AgentTranslateFallbackPipe],
  template: `
    @if (open()) {
      <button
        type="button"
        class="rw-backdrop"
        data-testid="rewind-confirm-backdrop"
        [attr.aria-label]="cancelFallback()"
        (click)="onCancel()"
      ></button>
      <div
        class="rw-dialog"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="titleId"
        [attr.aria-describedby]="bodyId"
        data-testid="rewind-confirm"
        (click)="$event.stopPropagation()"
        (keydown.escape)="onCancel()"
        (keydown.tab)="onTab($event)"
      >
        <h2 class="rw-title" [id]="titleId">
          {{ titleKey() | translateFallback: titleFallback() }}
        </h2>
        <div class="rw-body" [id]="bodyId">
          <p>{{ bodyKey() | translateFallback: bodyFallback() }}</p>
          <ul class="rw-facts">
            <li>
              <span class="rw-fact-label">{{
                "rewind.confirm.forkAt.label" | translateFallback: "Fork at"
              }}</span>
              <span>{{
                "rewind.confirm.forkAt.value" | translateFallback: "The completed turn boundary before this message"
              }}</span>
            </li>
            <li>
              <span class="rw-fact-label">{{
                "rewind.confirm.child.label" | translateFallback: "Child"
              }}</span>
              <span>{{
                "rewind.confirm.child.value" | translateFallback: "A new session opens in place"
              }}</span>
            </li>
            <li>
              <span class="rw-fact-label">{{
                "rewind.confirm.source.label" | translateFallback: "Source"
              }}</span>
              <span>{{
                "rewind.confirm.source.value" | translateFallback: "Archived but still readable"
              }}</span>
            </li>
            @if (running()) {
              <li class="rw-fact-running" data-testid="rewind-confirm-running">
                <span class="rw-fact-label">{{
                  "rewind.confirm.running.label" | translateFallback: "Running turn"
                }}</span>
                <span>{{
                  "rewind.confirm.running.value" | translateFallback: "Cancelled before the fork"
                }}</span>
              </li>
            }
          </ul>
          @if (messagePreview()) {
            <blockquote class="rw-preview" data-testid="rewind-confirm-preview">
              {{ messagePreview() }}
            </blockquote>
          }
          @if (error()) {
            <p class="rw-error" role="alert" data-testid="rewind-confirm-error">
              {{ error() }}
            </p>
          }
        </div>
        <div class="rw-actions">
          <button
            type="button"
            class="rw-button rw-button--cancel"
            data-testid="rewind-confirm-cancel"
            #cancelButton
            [disabled]="busy()"
            (click)="onCancel()"
          >
            {{ cancelKey() | translateFallback: cancelFallback() }}
          </button>
          <button
            type="button"
            class="rw-button rw-button--danger"
            data-testid="rewind-confirm-accept"
            #acceptButton
            [disabled]="busy()"
            (click)="accept.emit()"
          >
            {{ confirmKey() | translateFallback: confirmFallback() }}
          </button>
        </div>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: contents;
      }

      .rw-backdrop {
        position: fixed;
        inset: 0;
        z-index: 60;
        padding: 0;
        border: 0;
        background: rgb(0 0 0 / 42%);
        cursor: default;
      }

      .rw-dialog {
        position: fixed;
        top: 50%;
        left: 50%;
        z-index: 61;
        width: min(32rem, calc(100vw - 2rem));
        max-height: calc(100vh - 2rem);
        overflow: auto;
        transform: translate(-50%, -50%);
        padding: 1.25rem 1.35rem;
        border: 1px solid var(--gx-border-soft, #e2e8f0);
        border-radius: 12px;
        background: var(--gx-surface, #fff);
        color: var(--gx-text-strong, #0f172a);
        box-shadow: 0 24px 60px rgb(0 0 0 / 32%);
      }

      .rw-title {
        margin: 0 0 0.65rem;
        font-size: 1.05rem;
      }

      .rw-body p {
        margin: 0 0 0.6rem;
      }

      .rw-facts {
        display: grid;
        gap: 0.35rem;
        margin: 0.6rem 0;
        padding: 0;
        list-style: none;
      }

      .rw-facts li {
        display: grid;
        grid-template-columns: 7rem 1fr;
        gap: 0.5rem;
        font-size: 0.9rem;
      }

      .rw-fact-label {
        color: var(--gx-text-muted, #475569);
        font-weight: 600;
      }

      .rw-fact-running {
        color: var(--gx-danger-fg, #b91c1c);
      }

      .rw-preview {
        margin: 0.6rem 0;
        padding: 0.5rem 0.7rem;
        border-left: 3px solid var(--gx-border-soft, #e2e8f0);
        background: var(--gx-surface-soft, #f8fafc);
        color: var(--gx-text-muted, #475569);
        white-space: pre-wrap;
      }

      .rw-error {
        margin: 0.6rem 0 0;
        color: var(--gx-danger-fg, #b91c1c);
      }

      .rw-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
        margin-top: 1rem;
      }

      .rw-button {
        padding: 0.45rem 0.85rem;
        border: 1px solid var(--gx-border-soft, #e2e8f0);
        border-radius: 7px;
        background: var(--gx-surface-soft, #f8fafc);
        color: var(--gx-text-strong, #0f172a);
        font: inherit;
        cursor: pointer;
      }

      .rw-button:focus-visible {
        outline: 2px solid var(--gx-teal-focus-strong, #0f766e);
        outline-offset: 2px;
      }

      .rw-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .rw-button--danger {
        border-color: var(--gx-danger-fg, #b91c1c);
        background: var(--gx-danger-fg, #b91c1c);
        color: #fff;
      }
    `,
  ],
})
export class HarnessRewindConfirmComponent {
  /** Whether the dialog is visible. */
  readonly open = input<boolean>(false);
  /** Whether a rewind request is in flight. */
  readonly busy = input<boolean>(false);
  /** Whether the source turn is still running. */
  readonly running = input<boolean>(false);
  /** Server error text to show, or `null`. */
  readonly error = input<string | null>(null);
  /** The retracted message text preview. */
  readonly messagePreview = input<string>("");
  /** Title translation key. */
  readonly titleKey = input<string>("rewind.confirm.title");
  /** Title fallback text. */
  readonly titleFallback = input<string>("Retract this message?");
  /** Body translation key. */
  readonly bodyKey = input<string>("rewind.confirm.body");
  /** Body fallback text. */
  readonly bodyFallback = input<string>(
    "This forks the conversation before the message and archives the source.",
  );
  /** Confirm-button translation key. */
  readonly confirmKey = input<string>("rewind.confirm.confirm");
  /** Confirm-button fallback text. */
  readonly confirmFallback = input<string>("Retract and continue");
  /** Cancel-button translation key. */
  readonly cancelKey = input<string>("rewind.confirm.cancel");
  /** Cancel-button fallback text. */
  readonly cancelFallback = input<string>("Cancel");

  /** Emits when the user accepts the rewind. */
  readonly accept = output<void>();
  /** Emits when the user dismisses the rewind. */
  readonly dismiss = output<void>();

  /** Unique title id for `aria-labelledby`. */
  readonly titleId = `rewind-confirm-title-${++rewindConfirmSequence}`;
  /** Unique body id for `aria-describedby`. */
  readonly bodyId = `rewind-confirm-body-${rewindConfirmSequence}`;

  private readonly cancelButton =
    viewChild<ElementRef<HTMLButtonElement>>("cancelButton");
  private readonly acceptButton =
    viewChild<ElementRef<HTMLButtonElement>>("acceptButton");

  constructor() {
    effect(() => {
      if (!this.open()) return;
      const button = this.cancelButton()?.nativeElement;
      if (button && typeof button.focus === "function") button.focus();
    });
  }

  /** Cancels unless a request is in flight. */
  onCancel(): void {
    if (this.busy()) return;
    this.dismiss.emit();
  }

  /** Keeps Tab focus inside the two dialog actions. */
  onTab(event: KeyboardEvent): void {
    const focusables = [
      this.cancelButton()?.nativeElement,
      this.acceptButton()?.nativeElement,
    ].filter((element): element is HTMLButtonElement => Boolean(element));
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = typeof document !== "undefined" ? document.activeElement : null;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
