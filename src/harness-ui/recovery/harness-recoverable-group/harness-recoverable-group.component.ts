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
} from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { AgentTranslateFallbackPipe } from '@decaf-ts/for-angular/agent';
import type { IHarnessRecoverableGroupTheme } from './theme';
import { harnessRecoverableGroupTheme } from './theme';
import type { SessionAutoResumeItem } from '../harness-recovery.types';

/**
 * @description Sidebar **Recoverable** group for interrupted sessions (P1-3)
 * @summary The primary entry recommended for D3: it lists every session the
 * server marked `awaiting-decision` with an `interrupted` badge so a user
 * landing on Sessions can still find them even when the inline chat card is not
 * on screen. Selecting an item opens that session; the host owns navigation.
 *
 * Purely presentational: the host supplies the undecided items (from the shared
 * `HarnessRecoveryService`) and handles `openSession`. It renders nothing when
 * `items` is empty, so an enabled-but-idle plugin leaves no heading, list, or
 * placeholder, and the host never mounts it while the plugin is disabled.
 *
 * Accessibility: each item is a native `<button type="button">` (Enter/Space,
 * keyboard-focusable, `:focus-visible` ring) with the full title as `title` and
 * an ellipsized visible title. The badge is decorative text on the button, so
 * screen readers announce the session title followed by "interrupted".
 *
 * The component implements {@link IDecafComponent}, carries `@Dynamic()` so the
 * engine registry can render it by tag, and follows the media service's dark
 * palette through {@link AngularEngineKeys.DARK_PALETTE_CLASS}. Styling comes
 * from {@link harnessRecoverableGroupTheme}.
 * @class HarnessRecoverableGroupComponent
 * @example
 * ```html
 * <ngx-decaf-harness-recoverable-group
 *   [items]="recovery.undecided()"
 *   (openSession)="openRecoverable($event)"
 * />
 * ```
 * @category HarnessRecovery
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-recoverable-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AgentTranslateFallbackPipe],
  templateUrl: './harness-recoverable-group.component.html',
  styleUrl: './harness-recoverable-group.component.scss',
})
export class HarnessRecoverableGroupComponent implements IDecafComponent {
  /** Theme slots of the recoverable group. */
  protected readonly theme: IHarnessRecoverableGroupTheme = harnessRecoverableGroupTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-harness-recoverable-group-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  /**
   * Undecided (`awaiting-decision`) sessions to list. An empty array renders
   * nothing — no heading, list, or placeholder.
   */
  readonly items = input<readonly SessionAutoResumeItem[]>([]);

  /**
   * Emits the session id the user chose to open; the host performs the
   * navigation.
   * @event openSession
   */
  readonly openSession = output<string>();

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }
}
