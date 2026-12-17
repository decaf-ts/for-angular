/**
 * @module harness-ui/chat/harness-rewind-confirm/harness-rewind-confirm.component
 * @description Confirmation dialog for retracting a chat message (rewind).
 * @summary Purely presentational: the host supplies the retracted message preview, the
 * running/busy/error states and the consumer-owned translation keys, and reacts to the
 * accept/dismiss intents. The dialog keeps its proven focus trap and keyboard contract while
 * rendering through an external template, the `harnessRewindConfirmTheme` slots and library
 * buttons.
 */
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import type { Signal } from '@angular/core';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  Dynamic,
  NgxMediaService,
  generateRandomValue,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { AgentTranslateFallbackPipe } from '@decaf-ts/for-angular/agent';
import type { IHarnessRewindConfirmTheme } from './theme';
import { harnessRewindConfirmTheme } from './theme';

/** Monotonic id source so multiple confirm dialogs never share aria ids. */
let rewindConfirmSequence = 0;

/**
 * @description Confirmation dialog for retracting a chat message (P1-2 rewind).
 * @summary The host supplies the retracted message preview, whether a turn is running, and
 * any server error, and reacts to the `accept`/`dismiss` intents. The dialog names the fork
 * boundary, the child session, the archived source, and the running-turn outcome so a
 * destructive retract is never a surprise. Rendered over the host page with
 * `role="dialog"`/`aria-modal`, a labelled title and body, initial focus on Cancel, a Tab
 * focus trap, Escape to cancel, and a backdrop that cancels while idle. It never calls the
 * rewind route itself.
 * @class HarnessRewindConfirmComponent
 * @category HarnessChat
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-rewind-confirm',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AgentTranslateFallbackPipe, DcfButtonComponent],
  templateUrl: './harness-rewind-confirm.component.html',
  styleUrl: './harness-rewind-confirm.component.scss',
})
export class HarnessRewindConfirmComponent implements IDecafComponent {
  /** Theme slots of the confirmation dialog. */
  protected readonly theme: IHarnessRewindConfirmTheme = harnessRewindConfirmTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Whether the dialog is visible. */
  readonly open = input<boolean>(false);
  /** Whether a rewind request is in flight. */
  readonly busy = input<boolean>(false);
  /** Whether the source turn is still running. */
  readonly running = input<boolean>(false);
  /** Server error text to show, or `null`. */
  readonly error = input<string | null>(null);
  /** The retracted message text preview. */
  readonly messagePreview = input<string>('');
  /** Title translation key. */
  readonly titleKey = input<string>('rewind.confirm.title');
  /** Title fallback text. */
  readonly titleFallback = input<string>('Retract this message?');
  /** Body translation key. */
  readonly bodyKey = input<string>('rewind.confirm.body');
  /** Body fallback text. */
  readonly bodyFallback = input<string>('This forks the conversation before the message and archives the source.');
  /** Confirm-button translation key. */
  readonly confirmKey = input<string>('rewind.confirm.confirm');
  /** Confirm-button fallback text. */
  readonly confirmFallback = input<string>('Retract and continue');
  /** Cancel-button translation key. */
  readonly cancelKey = input<string>('rewind.confirm.cancel');
  /** Cancel-button fallback text. */
  readonly cancelFallback = input<string>('Cancel');
  /** Caller-provided classes joined to the root element class. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-rewind-confirm-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Emits when the user accepts the rewind. */
  readonly accept = output<void>();
  /** Emits when the user dismisses the rewind. */
  readonly dismiss = output<void>();

  /** Unique title id for `aria-labelledby`. */
  readonly titleId = `rewind-confirm-title-${++rewindConfirmSequence}`;
  /** Unique body id for `aria-describedby`. */
  readonly bodyId = `rewind-confirm-body-${rewindConfirmSequence}`;

  /** Root class string joined with caller classes. */
  readonly elementClass = computed(() => `harness-rewind-confirm ${this.className()}`.trim());
  /** Dialog classes: theme slot merged with the root and caller classes. */
  readonly dialogClasses = computed(() => `${this.theme.dialog} ${this.elementClass()}`);
  /** Cancel action classes: hook slot plus the shared focus indicator. */
  readonly cancelClasses = computed(() => `${this.theme.cancel} ${this.theme.focus}`);
  /** Confirm action classes: hook slot plus the shared focus indicator. */
  readonly confirmClasses = computed(() => `${this.theme.confirm} ${this.theme.focus}`);

  private readonly cancelButton = viewChild('cancelButton', { read: ElementRef });
  private readonly acceptButton = viewChild('acceptButton', { read: ElementRef });

  constructor() {
    effect(() => {
      if (!this.open()) return;
      const button = this.nativeAction(this.cancelButton);
      if (button && typeof button.focus === 'function') button.focus();
    });
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Cancels unless a request is in flight. */
  onCancel(): void {
    if (this.busy()) return;
    this.dismiss.emit();
  }

  /** Accepts unless a request is in flight. */
  onAccept(): void {
    if (this.busy()) return;
    this.accept.emit();
  }

  /** Keeps Tab focus inside the two dialog actions. */
  onTab(event: KeyboardEvent): void {
    const focusables = [this.nativeAction(this.cancelButton), this.nativeAction(this.acceptButton)].filter(
      (element): element is HTMLButtonElement => Boolean(element)
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = typeof document !== 'undefined' ? document.activeElement : null;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /** Resolves the native button rendered inside a library button host. */
  private nativeAction(reference: Signal<ElementRef | undefined>): HTMLButtonElement | null {
    const element = reference()?.nativeElement as HTMLElement | undefined;
    return element?.querySelector('button') ?? null;
  }
}
