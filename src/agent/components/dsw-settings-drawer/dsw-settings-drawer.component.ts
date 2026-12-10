import {
  Component,
  ElementRef,
  Type,
  computed,
  effect,
  input,
  output,
  viewChild,
  ChangeDetectionStrategy,
  inject,
  model,
  untracked,
} from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { dswSettingsDrawerTheme } from './theme';
import type { IDswSettingsDrawerTheme } from './theme';
import { Model } from '@decaf-ts/decorator-validation';
import { DcfRendererComponent } from '@decaf-ts/for-angular';
import { AgentTranslateFallbackPipe } from '../../i18n/agent-translate-fallback.pipe';

export type DswSettingsModel = string | Model | Type<Model>;

@Dynamic()
@Component({
  selector: 'ngx-decaf-dsw-settings-drawer',
  templateUrl: './dsw-settings-drawer.component.html',
  styleUrl: './dsw-settings-drawer.component.scss',
  imports: [DcfRendererComponent, AgentTranslateFallbackPipe],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onDocumentKeydown($event)',
  },
})
export class DcfDswSettingsDrawerComponent implements IDecafComponent {
  protected readonly theme: IDswSettingsDrawerTheme = dswSettingsDrawerTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-dsw-settings-drawer-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service dark palette. */
  readonly enableDarkMode = input(true);
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${dswSettingsDrawerTheme.root} ${this.className()}`.trim());

  readonly open = input<boolean>(false);
  readonly models = input<DswSettingsModel[]>([]);
  readonly variant = input<'drawer' | 'panel'>('drawer');
  readonly titleKey = input<string>('agent.dsw.settings.title');
  readonly titleFallback = input<string>('Settings');
  readonly emptyKey = input<string>('agent.dsw.settings.empty');
  readonly emptyFallback = input<string>('No settings available');
  readonly closeLabelKey = input<string>('agent.dsw.settings.close');
  readonly closeLabelFallback = input<string>('Close settings');

  readonly openChange = output<boolean>();
  readonly dismiss = output<void>();

  readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeButton');

  readonly renderables = computed<(string | Model)[]>(() => this.models().map((model) => this.toRenderable(model)));
  readonly hasModels = computed(() => this.renderables().length > 0);

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
    effect(() => {
      if (this.open() && this.closeButton()) {
        this.closeButton()?.nativeElement.focus();
      }
    });
  }

  closeDrawer(): void {
    this.openChange.emit(false);
    this.dismiss.emit();
  }

  onDocumentKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !this.open()) return;
    event.preventDefault();
    this.closeDrawer();
  }

  private toRenderable(model: DswSettingsModel): string | Model {
    if (typeof model === 'string') return model;
    if (model instanceof Model) return model;
    try {
      return new (model as new (arg?: unknown) => Model)({});
    } catch {
      return (model as Type<Model>).name;
    }
  }
}
