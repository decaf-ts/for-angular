/**
 * @module scrum/components/sprint-selector/sprint-selector.component
 * @description Controlled sprint selector.
 * @summary Renders host-owned sprints through `ngx-decaf-select` and emits selection requests.
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import {
  AngularEngineKeys,
  DcfSelectComponent,
  DcfTranslatePipe,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import type { ScrumSprint, SprintSelectionEvent } from '../../interfaces';
import { sprintSelectorTheme } from './theme';

/**
 * Controlled sprint selector. The host owns the sprint list, selection and lifecycle policy;
 * this component renders options and emits the selected id or `null` for the placeholder.
 * @class DcfSprintSelectorComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-sprint-selector',
  imports: [CommonModule, DcfSelectComponent, DcfTranslatePipe],
  templateUrl: './sprint-selector.component.html',
  styleUrl: './sprint-selector.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfSprintSelectorComponent implements IDecafComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  readonly sprints = input<readonly ScrumSprint[]>([]);
  /** Writable `model()`: a host or an event handler holding the instance can replace it. */
  readonly selectedSprintId = model<string | null>(null);
  readonly label = input('');
  readonly placeholder = input('');
  /** Writable `model()`: a host or an event handler holding the instance can replace it; disables the select when true. */
  readonly disabled = model(false);
  /** Writable `model()`: a host or an event handler holding the instance can replace it; disables the select and shows the loading status when true. */
  readonly loading = model(false);
  readonly instanceId = input('');
  readonly className = input('');
  readonly uid = input(`dcf-sprint-selector-${generateRandomValue()}`);
  readonly locale = model('');
  readonly refreshing = model(false);
  readonly enableDarkMode = input(true);
  readonly selectValue = signal('');

  readonly sprintSelectedEvent = output<SprintSelectionEvent>();
  /** Handler registry written by the rendering engine; a component outside `DcfBaseDirective` needs it for `render` hooks to fire. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});
  /** Event registry written by the rendering engine (see {@link handlers}). */
  readonly events = model<Record<string, UIFunctionLike>>({});
  readonly theme = sprintSelectorTheme;
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());
  readonly idPrefix = computed(() => this.instanceId() || this.uid());
  readonly selectName = computed(() => `${this.idPrefix()}-select`);
  readonly statusId = computed(() => `${this.idPrefix()}-status`);
  readonly isDisabled = computed(() => this.disabled() || this.loading());
  readonly statusVisible = computed(() => this.loading() || this.sprints().length === 0);
  readonly statusKey = computed(() =>
    this.loading() ? 'component.scrum.selector.loading' : 'component.scrum.selector.empty'
  );
  readonly resolvedLabel = computed(() => this.label() || 'component.scrum.selector.label');
  readonly resolvedPlaceholder = computed(() => this.placeholder() || 'component.scrum.selector.placeholder');
  readonly options = computed(() => this.sprints().map((sprint) => ({ value: sprint.id, text: sprint.title })));

  constructor() {
    effect(() => this.selectValue.set(this.selectedSprintId() ?? ''));
    effect(() => {
      const isDark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /** Restores the host-controlled value after emitting a selection request. */
  handleSelection(value: unknown): void {
    const sprintId = typeof value === 'string' && value.length ? value : null;
    this.selectValue.set(this.selectedSprintId() ?? '');
    this.sprintSelectedEvent.emit({ sprintId });
  }
}
