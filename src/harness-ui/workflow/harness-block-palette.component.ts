import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { DcfTranslatePipe } from '@decaf-ts/for-angular';
import { BLOCK_PALETTE, type BlockKind } from '../api/types';

/**
 * @description Block palette (`ngx-decaf-harness-block-palette`).
 * @summary Renders {@link BLOCK_PALETTE} grouped by block class and emits {@link HarnessBlockPalette.add} with the chosen {@link BlockKind}.
 *
 * Each entry shows a `+` affordance, the localized block label, its
 * description, and its block-class tag; the palette is styled to stay sticky
 * and scroll within the workflow editor's left column.
 *
 * @class HarnessBlockPalette
 * @category Harness UI
 */
@Component({
  selector: 'ngx-decaf-harness-block-palette',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe],
  template: `
    <section class="harness-palette" [attr.aria-label]="'harness.workflow.palette.title' | translate">
      <h2 class="harness-palette__title">
        {{ 'harness.workflow.palette.title' | translate }}
      </h2>
      <p class="harness-palette__hint">
        {{ 'harness.workflow.palette.hint' | translate }}
      </p>
      <ul class="harness-palette__list" role="list">
        @for (entry of palette; track entry.kind) {
          <li>
            <button
              type="button"
              class="harness-palette__item"
              [attr.data-block-kind]="entry.kind"
              [attr.data-block-class]="entry.class"
              [attr.aria-label]="('harness.workflow.palette.add' | translate) + ' ' + (entry.labelKey | translate)"
              (click)="add.emit(entry.kind)"
            >
              <span class="harness-palette__label">
                <span class="harness-palette__plus" aria-hidden="true">+</span>
                {{ entry.labelKey | translate }}
              </span>
              <span class="harness-palette__description">
                {{ entry.descriptionKey | translate }}
              </span>
              <span class="harness-palette__class">
                {{ 'harness.workflow.class.' + entry.class | translate }}
              </span>
            </button>
          </li>
        }
      </ul>
    </section>
  `,
  styles: [
    `
      :host {
        display: block;
        min-width: 12rem;
      }
      .harness-palette {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }
      .harness-palette__title {
        margin: 0;
        font-size: 0.9375rem;
        font-weight: 650;
      }
      .harness-palette__hint {
        margin: 0;
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-palette__list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
      }
      .harness-palette__item {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 0.125rem;
        width: 100%;
        padding: 0.5rem 0.625rem;
        text-align: left;
        cursor: pointer;
        border: 1px solid var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 14%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-elevated, Canvas);
        color: var(--dcf-alias-text-primary, CanvasText);
      }
      .harness-palette__item:hover {
        border-color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-palette__item:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-palette__item[data-block-class='llm'] {
        border-left: 3px solid var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-palette__item[data-block-class='deterministic'] {
        border-left: 3px solid var(--dcf-alias-state-success, #16a34a);
      }
      .harness-palette__label {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        font-weight: 600;
        font-size: 0.8125rem;
      }
      .harness-palette__plus {
        font-weight: 800;
        color: var(--dcf-alias-brand-primary, #2563eb);
      }
      .harness-palette__description {
        font-size: 0.6875rem;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
      .harness-palette__class {
        font-size: 0.625rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--dcf-alias-text-secondary, #6b7280);
      }
    `,
  ],
})
// eslint-disable-next-line @angular-eslint/component-class-suffix -- catalog-registered component id is HarnessBlockPalette
export class HarnessBlockPalette {
  /** Palette entries (kind, label key, description key, and block class). */
  readonly palette = BLOCK_PALETTE;
  /** Emits the chosen block kind when a palette item is activated. */
  readonly add = output<BlockKind>();
}
