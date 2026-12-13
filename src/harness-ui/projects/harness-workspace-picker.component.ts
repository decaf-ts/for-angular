import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  signal,
} from "@angular/core";
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from "@angular/forms";
import { DecafTranslatePipe } from "@decaf-ts/for-angular";
import type { WorkspaceView } from "../api/types";

/**
 * @description Reusable workspace picker (`ngx-decaf-harness-workspace-picker`).
 * @summary Replaces the free-text workspace input with a searchable, validated
 * `<select>` backed by the registered workspace list. It is a
 * {@link ControlValueAccessor}, so a parent `ReactiveFormsModule` form can bind
 * it with `formControlName`. The empty option means "no workspace" (an
 * unassign); a stored id that is not in the list is shown as an explicit
 * unknown/invalid option instead of being silently dropped.
 * @class HarnessWorkspacePickerComponent
 * @category Harness UI
 */
@Component({
  selector: "ngx-decaf-harness-workspace-picker",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecafTranslatePipe],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => HarnessWorkspacePickerComponent),
      multi: true,
    },
  ],
  host: { class: "harness-workspace-picker" },
  template: `
    <div class="harness-workspace-picker" [attr.data-testid]="testIdPrefix()">
      <label class="harness-workspace-picker__search" [attr.for]="controlId() + '-search'">
        <span class="harness-workspace-picker__search-label sr-only">
          {{ "harness.projects.workspace.search" | translate }}
        </span>
        <input
          [id]="controlId() + '-search'"
          type="search"
          class="harness-workspace-picker__input"
          [attr.data-testid]="testIdPrefix() + '-search'"
          [attr.placeholder]="'harness.projects.workspace.search' | translate"
          [value]="search()"
          [disabled]="disabled()"
          (input)="onSearch($event)"
          (blur)="onTouchedFn()"
        />
      </label>

      <select
        class="harness-workspace-picker__select"
        [id]="controlId()"
        [attr.data-testid]="testIdPrefix() + '-select'"
        [value]="value() ?? ''"
        [disabled]="disabled()"
        [attr.aria-label]="'harness.projects.field.workspace' | translate"
        [attr.aria-invalid]="isUnknown() ? 'true' : null"
        [attr.aria-describedby]="isUnknown() ? controlId() + '-invalid' : null"
        (change)="onSelect($event)"
        (blur)="onTouchedFn()"
      >
        <option value="">{{ "harness.projects.workspace.none" | translate }}</option>
        @for (workspace of options(); track workspace.workspaceId) {
          <option
            [value]="workspace.workspaceId"
            [selected]="workspace.workspaceId === value()"
          >
            {{ workspace.title }} — {{ workspace.path }}
          </option>
        }
      </select>

      @if (isUnknown()) {
        <p
          class="harness-workspace-picker__hint harness-workspace-picker__hint--warn"
          [id]="controlId() + '-invalid'"
          role="status"
          [attr.data-testid]="testIdPrefix() + '-invalid'"
        >
          {{ "harness.projects.workspace.unknown" | translate: { id: value() } }}
        </p>
      } @else if (!workspaces().length) {
        <p class="harness-workspace-picker__hint" role="status">
          {{ "harness.projects.workspace.noneRegistered" | translate }}
        </p>
      }
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .harness-workspace-picker {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        min-width: 0;
      }
      .harness-workspace-picker__input,
      .harness-workspace-picker__select {
        width: 100%;
        min-height: 36px;
        padding: 0.4rem 0.55rem;
        border: 1px solid
          var(--dcf-alias-border-default, color-mix(in srgb, CanvasText 20%, transparent));
        border-radius: var(--dcf-alias-radius-md, 0.625rem);
        background: var(--dcf-alias-surface-canvas, Canvas);
        color: inherit;
        font: inherit;
      }
      .harness-workspace-picker__input:focus-visible,
      .harness-workspace-picker__select:focus-visible {
        outline: 2px solid var(--dcf-alias-border-focus, Highlight);
        outline-offset: 2px;
      }
      .harness-workspace-picker__hint {
        margin: 0;
        font-size: 0.75rem;
        color: var(--dcf-alias-text-tertiary, color-mix(in srgb, CanvasText 55%, Canvas));
      }
      .harness-workspace-picker__hint--warn {
        color: var(--dcf-alias-state-warning, Mark);
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
    `,
  ],
})
export class HarnessWorkspacePickerComponent implements ControlValueAccessor {
  /** Available registered workspaces to pick from. */
  readonly workspaces = input<WorkspaceView[]>([]);
  /** Id applied to the underlying `<select>` so a parent `<label for>` works. */
  readonly controlId = input<string>("workspace-picker");
  /** Prefix for stable `data-testid` hooks. */
  readonly testIdPrefix = input<string>("workspace-picker");

  readonly value = signal<string | null>(null);
  readonly disabled = signal(false);
  readonly search = signal("");

  private onChange: (value: string) => void = () => undefined;
  onTouchedFn: () => void = () => undefined;

  readonly options = computed<WorkspaceView[]>(() => {
    const all = this.workspaces();
    const term = this.search().trim().toLowerCase();
    const filtered = term
      ? all.filter((workspace) =>
          `${workspace.title} ${workspace.path} ${workspace.workspaceId}`
            .toLowerCase()
            .includes(term)
        )
      : all;
    const current = this.value();
    if (current && !filtered.some((workspace) => workspace.workspaceId === current)) {
      const existing = all.find((workspace) => workspace.workspaceId === current);
      if (existing) {
        return [existing, ...filtered.filter((workspace) => workspace !== existing)];
      }
    }
    if (current && !filtered.some((workspace) => workspace.workspaceId === current)) {
      return [
        {
          workspaceId: current,
          path: "",
          title: current,
          sessionIds: [],
          createdAt: "",
          updatedAt: "",
        },
        ...filtered,
      ];
    }
    return filtered;
  });

  readonly isUnknown = computed(() => {
    const current = this.value();
    if (!current) return false;
    return !this.workspaces().some((workspace) => workspace.workspaceId === current);
  });

  writeValue(value: string | null | undefined): void {
    this.value.set(value ? value : null);
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement | null)?.value ?? "");
  }

  onSelect(event: Event): void {
    const next = (event.target as HTMLSelectElement | null)?.value ?? "";
    this.value.set(next || null);
    this.onChange(next);
    this.onTouchedFn();
  }
}
