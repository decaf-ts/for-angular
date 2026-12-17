import { NgTemplateOutlet } from '@angular/common';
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
  signal,
  untracked,
} from '@angular/core';
import { AngularEngineKeys, DcfTranslatePipe, Dynamic, NgxMediaService } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import type { HarnessMemoryBadgeState, IHarnessMemorySkillsTheme } from './theme';
import { harnessMemorySkillsTheme } from './theme';
import {
  buildMemoryMergePreview,
  buildMemoryRenamePreview,
  canApplyMemoryPreview,
  emptyMemoryConfirmation,
  isValidMemorySkillRoot,
  memoryPreviewBlockers,
  toMemoryApplyRequest,
  type HarnessMemoryApplyRequest,
  type HarnessMemoryConfirmation,
  type HarnessMemoryDiscoveryLink,
  type HarnessMemoryHistoryEntry,
  type HarnessMemoryPreview,
  type HarnessMemorySkillSettings,
  type HarnessMemorySkillSettingsUpdate,
  type HarnessMemorySkillView,
} from '../harness-memory.types';

/** Monotonic id source so multiple managers never share aria ids. */
let memorySkillsSequence = 0;

type MemoryPanel = 'none' | 'rename' | 'merge' | 'history' | 'settings';

/**
 * @description Memory-skill management surface for the `memory` plugin (P2-3)
 * @summary Renders the discovered memory-backed skills with Rename, Merge, and
 * History actions, a live **before/after link-rewrite preview** before any
 * confirm, the scope/eval confirmation gates, an evolution opt-out, and the
 * custom skill root. Purely presentational: the host supplies the skill
 * catalogue, discovery links, ledger, and settings, and applies the emitted
 * intents through the `memory` plugin controller.
 *
 * The component renders nothing when {@link available} is `false`. The host
 * passes `isPluginEnabled("memory")` there, so a disabled plugin has no Skills
 * section, no rename/merge actions, and no custom-root control — there is no
 * "not enabled" placeholder, ghost card, or dead route.
 *
 * The component implements {@link IDecafComponent}, carries `@Dynamic()` so the
 * engine registry can render it by tag, and follows the media service's dark
 * palette through {@link AngularEngineKeys.DARK_PALETTE_CLASS}. Styling comes
 * from {@link harnessMemorySkillsTheme}; every data-testid and the preview and
 * confirmation rules are the verification contract.
 * @class HarnessMemorySkillsComponent
 * @category HarnessMemory
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-harness-memory-skills',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DcfTranslatePipe, NgTemplateOutlet],
  templateUrl: './harness-memory-skills.component.html',
  styleUrl: './harness-memory-skills.component.scss',
})
export class HarnessMemorySkillsComponent implements IDecafComponent {
  /** Theme slots of the memory-skill management surface. */
  protected readonly theme: IHarnessMemorySkillsTheme = harnessMemorySkillsTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id; feeds every generated DOM id. */
  readonly uid = input(`harness-memory-skills-${memorySkillsSequence++}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service's dark palette. */
  readonly enableDarkMode = input(true);

  /** Unique title id for `aria-labelledby`. */
  readonly headingId = computed(() => `${this.uid()}-title`);
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${this.theme.root} ${this.className()}`.trim());

  /**
   * Whether the owning `memory` plugin is enabled.
   * @summary The host passes `isPluginEnabled("memory")`; `false` renders
   * nothing, so a disabled plugin leaves no surface behind.
   */
  readonly available = input(true);
  /** Discovered memory-backed skills. */
  readonly skills = input<readonly HarnessMemorySkillView[]>([]);
  /** Writable discovery links a rewrite must update. */
  readonly links = input<readonly HarnessMemoryDiscoveryLink[]>([]);
  /** Current custom-root and evolution settings. */
  readonly settings = input<HarnessMemorySkillSettings | null>(null);
  /** Reversible ledger for the selected skill. */
  readonly history = input<readonly HarnessMemoryHistoryEntry[]>([]);
  /** `true` while a skill operation is in flight. */
  readonly busy = input(false);
  /** Message from the last failed operation, rendered as an alert. */
  readonly error = input<string | null>(null);

  /** Emits a confirmed rename or merge apply body. */
  readonly applyRequest = output<HarnessMemoryApplyRequest>();
  /** Emits a skill id when the operator opens its History. */
  readonly historyRequest = output<string>();
  /** Emits a settings patch when the custom root / evolution form submits. */
  readonly settingsSave = output<HarnessMemorySkillSettingsUpdate>();
  /** Emits when the operator asks to re-run discovery. */
  readonly discoveryRefresh = output<void>();
  /** Emits a ledger entry id when the operator asks to undo it. */
  readonly undoRequest = output<string>();

  private readonly panelSignal = signal<MemoryPanel>('none');
  private readonly renameId = signal<string | null>(null);
  private readonly mergeId = signal<string | null>(null);
  private readonly mergeIds = signal<readonly string[]>([]);
  private readonly confirmationSignal = signal<HarnessMemoryConfirmation>(emptyMemoryConfirmation());
  readonly rootDraftSignal = signal('');
  readonly evolutionDraftSignal = signal(true);

  /** Currently open panel. */
  readonly panel = this.panelSignal.asReadonly();
  /** Raw rename-target name input. */
  readonly renameName = signal('');
  /** Raw custom-root input. */
  readonly rootDraft = this.rootDraftSignal.asReadonly();
  /** Raw global evolution toggle. */
  readonly evolutionDraft = this.evolutionDraftSignal.asReadonly();
  /** Captured confirmations. */
  readonly confirmation = this.confirmationSignal.asReadonly();

  /** The skill being renamed, or `null`. */
  readonly renameTarget = computed(() => this.skills().find((skill) => skill.id === this.renameId()) ?? null);
  /** The merge target, or `null`. */
  readonly mergeTarget = computed(() => this.skills().find((skill) => skill.id === this.mergeId()) ?? null);
  /** Skills that may be folded into the merge target. */
  readonly mergeCandidates = computed(() => this.skills().filter((skill) => skill.id !== this.mergeId()));
  /** The selected merge sources. */
  readonly mergeSources = computed(() =>
    this.skills().filter((skill) => skill.id !== this.mergeId() && this.mergeIds().includes(skill.id))
  );
  /** Name of the skill whose ledger is open. */
  readonly historySkillName = computed(() => this.skills().find((skill) => skill.id === this.renameId())?.name ?? '');
  /** Whether the rename draft is still the current name. */
  readonly invalidName = computed(() => {
    const preview = this.renamePreview();
    return Boolean(preview && preview.blockedReasons.includes('invalid-name'));
  });
  /** Whether the custom root draft is syntactically invalid. */
  readonly rootInvalid = computed(
    () => this.rootDraft().trim().length > 0 && !isValidMemorySkillRoot(this.rootDraft())
  );
  /** Client-side rename preview, or `null`. */
  readonly renamePreview = computed<HarnessMemoryPreview | null>(() => {
    const target = this.renameTarget();
    if (!target) return null;
    return buildMemoryRenamePreview(target, this.renameName(), this.links(), this.settings());
  });
  /** Client-side merge preview, or `null`. */
  readonly mergePreview = computed<HarnessMemoryPreview | null>(() => {
    const target = this.mergeTarget();
    if (!target) return null;
    return buildMemoryMergePreview(target, this.mergeSources(), this.links(), this.settings());
  });
  /** Preview for the open panel. */
  readonly activePreview = computed<HarnessMemoryPreview | null>(() => {
    if (this.panelSignal() === 'rename') return this.renamePreview();
    if (this.panelSignal() === 'merge') return this.mergePreview();
    return null;
  });
  /** Confirmation tokens still missing before Apply is enabled. */
  readonly blockers = computed(() => {
    const preview = this.activePreview();
    return preview ? memoryPreviewBlockers(preview, this.confirmationSignal()) : [];
  });
  /** Whether the active preview may be applied. */
  readonly canApply = computed(() => {
    const preview = this.activePreview();
    return preview ? canApplyMemoryPreview(preview, this.confirmationSignal()) : false;
  });
  /** Human-readable blocker summary used as the disabled-button title. */
  readonly blockersTitle = computed(() => this.blockers().join(', '));

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
  }

  /**
   * @description Compose the complete badge class string for a rendered state.
   * @param {HarnessMemoryBadgeState} state - the badge state to paint.
   * @returns {string} the base badge slot joined with the state slot.
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  badgeClasses(state: HarnessMemoryBadgeState): string {
    return `${this.theme.badge} ${this.theme.badgeState[state]}`;
  }

  /**
   * @description Open the rename panel for a skill.
   * @param {HarnessMemorySkillView} skill - the skill to rename.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  startRename(skill: HarnessMemorySkillView): void {
    this.resetConfirmation();
    this.renameId.set(skill.id);
    this.renameName.set(skill.name);
    this.panelSignal.set('rename');
  }

  /**
   * @description Open the merge panel for a skill.
   * @param {HarnessMemorySkillView} skill - the surviving skill.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  startMerge(skill: HarnessMemorySkillView): void {
    this.resetConfirmation();
    this.mergeId.set(skill.id);
    this.mergeIds.set([]);
    this.panelSignal.set('merge');
  }

  /**
   * @description Select or clear a merge source.
   * @param {string} id - the candidate skill id.
   * @param {boolean} checked - whether it is selected.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  toggleMergeSource(id: string, checked: boolean): void {
    const current = new Set(this.mergeIds());
    if (checked) current.add(id);
    else current.delete(id);
    this.mergeIds.set([...current]);
  }

  /**
   * @description Test whether a skill is a selected merge source.
   * @param {string} id - the candidate skill id.
   * @returns {boolean} `true` when selected.
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  isMergeSource(id: string): boolean {
    return this.mergeIds().includes(id);
  }

  /**
   * @description Open the history panel for a skill and request its ledger.
   * @param {HarnessMemorySkillView} skill - the skill whose history to show.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  startHistory(skill: HarnessMemorySkillView): void {
    this.renameId.set(skill.id);
    this.panelSignal.set('history');
    this.historyRequest.emit(skill.id);
  }

  /**
   * @description Open the custom-root and evolution settings panel.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  openSettings(): void {
    this.rootDraftSignal.set(this.settings()?.customRoot ?? '');
    this.evolutionDraftSignal.set(this.settings()?.evolutionEnabled ?? true);
    this.panelSignal.set('settings');
  }

  /**
   * @description Close the active panel and clear its draft.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  close(): void {
    this.panelSignal.set('none');
    this.renameId.set(null);
    this.mergeId.set(null);
    this.mergeIds.set([]);
    this.resetConfirmation();
  }

  /**
   * @description Update one confirmation flag.
   * @param {string} key - the confirmation flag to set (a key of {@link HarnessMemoryConfirmation}).
   * @param {boolean} checked - its new value.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  setConfirm(key: keyof HarnessMemoryConfirmation, checked: boolean): void {
    this.confirmationSignal.update((current) => ({ ...current, [key]: checked }));
  }

  /**
   * @description Validate and emit a confirmed apply body.
   * @summary No-ops while a blocker remains, so a write is never emitted that
   * the operator did not confirm.
   * @param {Event} event - the form submit event.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  apply(event: Event): void {
    this.applyForm(event);
  }

  /**
   * @description Emit a settings patch from the custom-root form.
   * @param {Event} event - the form submit event.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  saveSettings(event: Event): void {
    event.preventDefault();
    if (this.rootInvalid()) return;
    const root = this.rootDraft().trim();
    this.settingsSave.emit({
      customRoot: root.length ? root : null,
      evolutionEnabled: this.evolutionDraftSignal(),
    });
  }

  /**
   * @description Request a discovery refresh.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  refresh(): void {
    this.discoveryRefresh.emit();
  }

  /**
   * @description Request an undo of a ledger entry.
   * @param {string} id - the ledger entry id.
   * @returns {void}
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  undo(id: string): void {
    this.undoRequest.emit(id);
  }

  /**
   * @description Format an epoch-ms timestamp for the ledger.
   * @param {number} value - epoch milliseconds.
   * @returns {string} an ISO `YYYY-MM-DD HH:mm` string.
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  formatTime(value: number): string {
    if (!Number.isFinite(value)) return '—';
    return new Date(value).toISOString().slice(0, 16).replace('T', ' ');
  }

  /**
   * @description Build a stable DOM id for a field input.
   * @param {string} key - the field key.
   * @returns {string} the input element id.
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  fieldId(key: string): string {
    return `${this.uid()}-field-${key}`;
  }

  /**
   * @description Build a stable DOM id for a field hint.
   * @param {string} key - the field key.
   * @returns {string} the hint element id.
   * @method
   * @memberOf HarnessMemorySkillsComponent
   */
  fieldHintId(key: string): string {
    return `${this.uid()}-hint-${key}`;
  }

  private applyForm(event: Event): void {
    event.preventDefault();
    const preview = this.activePreview();
    if (!preview) return;
    const request = toMemoryApplyRequest(preview, this.confirmationSignal());
    if (!request) return;
    this.applyRequest.emit(request);
  }

  private resetConfirmation(): void {
    this.confirmationSignal.set(emptyMemoryConfirmation());
  }
}

export { HarnessMemorySkillsComponent as HarnessMemorySkills };
