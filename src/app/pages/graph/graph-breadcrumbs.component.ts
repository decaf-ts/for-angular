import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import { DcfInputFieldComponent } from '../../../lib/components/form-elements/input-field/input-field.component';
import { DcfIconComponent } from '../../../lib/components/icon/icon.component';
import type { IAppGraphBreadcrumbsTheme } from './theme';
import { appGraphBreadcrumbsTheme } from './theme';

/**
 * One navigable step of the graph workflow breadcrumb trail. The trailing step is
 * the current workflow and is the one that supports in-place renaming (§13).
 */
/** Module-level counter that keeps the rename input id unique per instance. */
let breadcrumbUid = 0;

export interface GraphBreadcrumbStep {
  /** Stable id used for tracking. */
  id: string;
  /** Translation key for the visible label. */
  labelKey: string;
  /** Optional in-app route the step navigates back to. */
  route?: string;
}

/**
 * Graph workflow breadcrumb trail (design spec §13 "Workflow navigation
 * breadcrumbs"): it ends in the current workflow and lets the user rename that
 * workflow in place. The trail reuses the same minimal breadcrumb look as the
 * non-graph pages; the rename affordance only ever applies to the trailing
 * (current) step. Links, icon actions and the rename field are kit controls
 * styled through the Tailwind class map in `theme.ts`.
 */
@Component({
  selector: 'app-graph-breadcrumbs',
  standalone: true,
  imports: [RouterLink, TranslatePipe, DcfButtonComponent, DcfIconComponent, DcfInputFieldComponent],
  templateUrl: './graph-breadcrumbs.component.html',
  host: { '(document:click)': 'handleDocumentClick($event)' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphBreadcrumbsComponent {
  /** Trail leading up to (but not including) the current workflow. */
  readonly steps = input<GraphBreadcrumbStep[]>([]);
  /** Current workflow display name. */
  readonly workflowName = input<string>('');
  /** Whether the current workflow may be renamed (edit/create modes). */
  readonly renamable = input<boolean>(true);

  /** Emitted with the trimmed new name when the user commits a rename. */
  readonly renameEvent = output<string>();

  /** In-place rename state and draft, bound through the template. */
  editing = false;
  draftName = '';

  /** Tailwind class map of the component (`theme.ts`). */
  protected readonly theme: IAppGraphBreadcrumbsTheme = appGraphBreadcrumbsTheme;

  /** Unique id linking the visually hidden label to the rename input. */
  protected readonly renameInputId = `graph-breadcrumbs-rename-${++breadcrumbUid}`;

  /** Trailing step container; clicks inside it never dismiss the rename editor. */
  private readonly renameRoot = viewChild('renameRoot', { read: ElementRef });

  /** Kit input hosting the rename editor, focused after it renders. */
  private readonly renameInput = viewChild('renameInput', { read: ElementRef });

  /** Injector required to schedule the post-render focus outside a constructor. */
  private readonly injector = inject(Injector);

  /** Change detector notified when the plain rename state changes under OnPush. */
  private readonly changeDetector = inject(ChangeDetectorRef);

  startRename(): void {
    if (!this.renamable()) return;
    this.draftName = this.workflowName();
    this.editing = true;
    this.changeDetector.markForCheck();
    this.focusRenameInput();
  }

  commitRename(): void {
    if (!this.editing) return;
    const nextName = this.draftName.trim();
    this.editing = false;
    this.changeDetector.markForCheck();
    if (!nextName || nextName === this.workflowName()) return;
    this.renameEvent.emit(nextName);
  }

  cancelRename(): void {
    this.editing = false;
    this.changeDetector.markForCheck();
  }

  /**
   * Updates the rename draft from the kit input event.
   * @param {string | null | undefined} value - Raw input value emitted by `ngx-decaf-input`.
   */
  handleRenameInput(value: string | null | undefined): void {
    this.draftName = value ?? '';
  }

  /**
   * Cancels the rename editor when the user clicks outside the trailing step.
   * @param {MouseEvent} event - Document click event.
   */
  handleDocumentClick(event: MouseEvent): void {
    if (!this.editing) return;
    const target = event.target;
    if (target instanceof Node && this.renameRoot()?.nativeElement.contains(target)) return;
    this.cancelRename();
  }

  /** Focuses the rename input once the editing branch has rendered. */
  private focusRenameInput(): void {
    afterNextRender(
      () => {
        if (!this.editing) return;
        this.renameInput()?.nativeElement.querySelector('input')?.focus();
      },
      { injector: this.injector }
    );
  }
}
