import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from "@angular/core";
import { AgentTranslateFallbackPipe } from "@decaf-ts/for-angular/agent";
import type { SessionAutoResumeItem } from "./harness-recovery.types";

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
@Component({
  selector: "ngx-decaf-harness-recoverable-group",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AgentTranslateFallbackPipe],
  template: `
    @if (items().length) {
      <div class="rcg" data-testid="recoverable-group">
        <p class="rcg-label">
          {{ "resume.recoverable.label" | translateFallback: "Recoverable" }}
        </p>
        <ul class="rcg-list" role="list">
          @for (item of items(); track item.sessionId) {
            <li>
              <button
                type="button"
                class="rcg-item"
                [attr.data-testid]="'recoverable-' + item.sessionId"
                [attr.title]="item.title ?? item.sessionId"
                (click)="openSession.emit(item.sessionId)"
              >
                <span class="rcg-item__title">{{ item.title?.trim() || item.sessionId }}</span>
                <span class="rcg-badge">
                  {{ "resume.recoverable.badge" | translateFallback: "interrupted" }}
                </span>
              </button>
            </li>
          }
        </ul>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: block;
      }

      .rcg {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .rcg-label {
        margin: 0 0 2px;
        color: var(--dcf-alias-text-tertiary);
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 0.06em;
        text-transform: uppercase;
      }

      .rcg-list {
        display: flex;
        flex-direction: column;
        gap: 2px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .rcg-item {
        display: flex;
        align-items: center;
        gap: 6px;
        width: 100%;
        padding: 7px 10px;
        border: 0;
        border-radius: var(--dcf-alias-radius-md, 8px);
        background: transparent;
        color: var(--dcf-alias-text-primary);
        font: inherit;
        text-align: left;
        cursor: pointer;
        transition: background var(--dcf-alias-motion-fast, 120ms)
          var(--dcf-alias-motion-ease, ease-out);
      }

      .rcg-item:hover {
        background: var(--dcf-alias-bg-hover, var(--dcf-alias-surface-interactive-hover));
      }

      .rcg-item:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: -2px;
      }

      .rcg-item__title {
        flex: 1 1 auto;
        overflow: hidden;
        font-size: 13px;
        line-height: 19px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .rcg-badge {
        flex: none;
        padding: 0 6px;
        border: 1px solid var(--dcf-alias-border-warning, #d4a72c);
        border-radius: 999px;
        background: var(--dcf-alias-state-warning-soft, rgb(212 167 44 / 14%));
        color: var(--dcf-alias-state-warning, #9a6700);
        font-size: 10px;
        font-weight: 600;
        line-height: 16px;
      }
    `,
  ],
})
export class HarnessRecoverableGroupComponent {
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
}
