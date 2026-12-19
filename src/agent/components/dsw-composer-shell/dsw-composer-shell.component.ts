import {
  Component,
  computed,
  contentChildren,
  input,
  output,
  ChangeDetectionStrategy,
  ElementRef,
  effect,
  inject,
  model,
  untracked,
} from '@angular/core';
import { AngularEngineKeys, Dynamic, NgxMediaService, generateRandomValue } from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { dswComposerShellTheme } from './theme';
import type { IDswComposerShellTheme } from './theme';
import { AgentTranslateFallbackPipe } from '../../i18n/agent-translate-fallback.pipe';
import { DcfChatComposerComponent } from '../chat-composer/chat-composer.component';
import { DswComposerSlotDirective } from './dsw-composer-slot.directive';

@Dynamic()
@Component({
  selector: 'ngx-decaf-dsw-composer-shell',
  templateUrl: './dsw-composer-shell.component.html',
  styleUrl: './dsw-composer-shell.component.scss',
  imports: [DcfChatComposerComponent, AgentTranslateFallbackPipe],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfDswComposerShellComponent implements IDecafComponent {
  readonly theme: IDswComposerShellTheme = dswComposerShellTheme;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mediaService = inject(NgxMediaService);

  /** Caller-provided classes joined to the root slot. */
  readonly className = input('');
  /** Unique component instance id. */
  readonly uid = input(`dcf-dsw-composer-shell-${generateRandomValue()}`);
  /** Application locale. */
  readonly locale = model('');
  /** Whether the component is refreshing. */
  readonly refreshing = model(false);
  /** Whether the component follows the media service dark palette. */
  readonly enableDarkMode = input(true);
  /** Root theme classes joined with caller classes. */
  readonly elementClass = computed(() => `${dswComposerShellTheme.root} ${this.className()}`.trim());

  constructor() {
    effect(() => {
      const dark = this.enableDarkMode() && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.host, AngularEngineKeys.DARK_PALETTE_CLASS, dark));
    });
  }

  readonly value = input<string>('');
  readonly running = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly placeholder = input<string | null>(null);
  readonly minRows = input<number>(1);
  readonly maxRows = input<number>(6);

  readonly notice = input<string>('');
  readonly noticeKey = input<string>('');

  readonly showPermissions = input<boolean>(false);
  readonly permissionsActive = input<boolean>(false);
  readonly permissionsLabelKey = input<string>('agent.dsw.composer.permissions');
  readonly permissionsLabelFallback = input<string>('Permissions');

  readonly sendEvent = output<string>();
  readonly stopEvent = output<void>();
  readonly valueChange = output<string>();
  readonly slashQueryEvent = output<string | null>();
  readonly permissionsOpenEvent = output<void>();

  /** Marker-directive hosts projected into this shell, resolved before `<ng-content>` renders. */
  private readonly slotElements = contentChildren(DswComposerSlotDirective, { read: ElementRef<HTMLElement> });

  /**
   * Returns the projected slot host carrying the given marker attribute.
   * @param attribute Marker attribute name, e.g. `dswComposerDock`.
   * @returns The matching slot host, or `undefined` when the marker is not projected.
   */
  private findSlot(attribute: string): ElementRef<HTMLElement> | undefined {
    return this.slotElements().find((slot) => slot.nativeElement.hasAttribute(attribute));
  }

  /** Projected accessory slot host, if any. */
  readonly accessory = computed(() => this.findSlot('dswComposerAccessory'));
  /** Projected dock slot host, if any. */
  readonly dock = computed(() => this.findSlot('dswComposerDock'));
  /** Projected tools slot host, if any. */
  readonly tools = computed(() => this.findSlot('dswComposerTools'));
  /** Projected footer slot host, if any. */
  readonly footer = computed(() => this.findSlot('dswComposerFooter'));

  readonly hasAccessory = computed(() => this.accessory() !== undefined);
  readonly hasDock = computed(() => this.dock() !== undefined);
  readonly hasTools = computed(() => this.tools() !== undefined);
  readonly hasFooter = computed(() => this.footer() !== undefined);
  readonly hasNotice = computed(() => !!this.notice() || !!this.noticeKey());
  readonly showsToolsRow = computed(() => this.showPermissions() || this.hasTools());
}
