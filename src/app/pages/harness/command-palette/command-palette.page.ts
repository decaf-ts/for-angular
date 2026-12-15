/**
 * @module app/pages/harness/command-palette/command-palette.page
 * @description Harness command palette demo page.
 * @summary Hosts `HarnessCommandPaletteComponent` with deterministic commands so the shortcut
 * trigger, fuzzy filtering, keyboard navigation, `commandSelected` and `dismissed` outcomes can
 * be exercised without a backend.
 */
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { HarnessCommandPaletteComponent } from '../../../../harness-ui/command-palette/harness-command-palette.component';
import type { HarnessCommand } from '../../../../harness-ui/types';
import { DcfButtonComponent } from '../../../../lib/components/button/button.component';
import { DcfCardComponent, DcfCardTitleComponent } from '../../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../../lib/components/container/container.component';

/** Deterministic commands offered by the demo palette. */
const COMMANDS: HarnessCommand[] = [
  {
    id: 'ops.new-session',
    label: 'New Ops session',
    category: 'action',
    keywords: ['chat', 'start'],
    shortcut: 'Mod+N',
  },
  {
    id: 'harness.board',
    label: 'Open board',
    category: 'navigation',
    keywords: ['tasks', 'kanban'],
    shortcut: 'G B',
  },
  {
    id: 'ops.run-triage',
    label: 'Run ticket triage',
    category: 'plugin',
    keywords: ['agent', 'workflow'],
  },
  {
    id: 'harness.settings',
    label: 'Open settings',
    category: 'settings',
    keywords: ['preferences'],
    shortcut: 'Mod+,',
  },
  {
    id: 'ops.legacy-import',
    label: 'Import legacy tickets',
    category: 'action',
    keywords: ['legacy'],
    disabled: true,
  },
];

/** Command palette demo page. */
@Component({
  selector: 'app-command-palette-page',
  templateUrl: './command-palette.page.html',
  styleUrl: './command-palette.page.scss',
  imports: [
    IonContent,
    DcfContainerComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfButtonComponent,
    HarnessCommandPaletteComponent,
    TranslatePipe,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CommandPalettePage {
  private readonly translate = inject(TranslateService);

  /** Commands offered by the palette. */
  protected readonly commands = COMMANDS;
  /** Whether the palette overlay is open. */
  protected readonly open = signal(false);
  /** Id of the last command selected from the palette. */
  protected readonly selected = signal<string | null>(null);
  /** Last palette event confirmation. */
  protected readonly status = signal<string | null>(null);
  private selectedJustClosed = false;

  /**
   * Open the palette from the page trigger.
   * @returns {void}
   */
  handleOpen(): void {
    this.open.set(true);
  }

  /**
   * Sync the palette open state with its two-way model output.
   * @param {boolean} open - Requested open state.
   * @returns {void}
   */
  handleOpenChange(open: boolean): void {
    this.open.set(open);
  }

  /**
   * Record the command selected in the palette.
   * @param {HarnessCommand} command - Selected command.
   * @returns {void}
   */
  handleCommandSelected(command: HarnessCommand): void {
    this.selected.set(command.id);
    this.selectedJustClosed = true;
    this.status.set(this.translate.instant('harnessDemo.commandPalette.selected', { label: command.label }));
  }

  /**
   * Record a palette dismissal (Escape, overlay click or selection close).
   * @returns {void}
   */
  handleDismissed(): void {
    if (this.selectedJustClosed) {
      this.selectedJustClosed = false;
      return;
    }
    this.status.set(this.translate.instant('harnessDemo.commandPalette.dismissed'));
  }
}
