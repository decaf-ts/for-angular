import { DcfButtonComponent } from '../../../../lib/components/button/button.component';
import { DcfCardComponent } from '../../../../lib/components/card/card.component';
import { DcfIconComponent } from '../../../../lib/components/icon/icon.component';
import { DcfListItemComponent } from '../../../../lib/components/list/list-item/list-item.component';
import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { GraphEngineCapabilityService } from 'src/diagrams/components/graph/capabilities';
import { Dynamic } from 'src/lib/engine';
import type { KeyValue } from 'src/lib/shared/types';
import type { IGraphWorkflowItemTheme } from './theme';
import { graphWorkflowItemTheme } from './theme';

/**
 * Custom `ngx-decaf-list` item renderer for a workflow summary (SAA-68 D1,
 * SAA-707): shows the workflow name (falling back to its id) and last-update
 * timestamp, with an "open" action (loads the graph in edit mode), a "run" action
 * (loads and runs the scenario), and a "past executions" action (navigates to the
 * workflow's execution list). Registered with the rendering engine through
 * `@Dynamic()` and bound to the workflow list through
 * `GraphWorkflowListModel`'s `@uilistmodel` tag.
 *
 * The "run" action is gated on the selected engine's capability manifest: it is
 * disabled rather than hidden when the engine explicitly declares run
 * `NOT_SUPPORTED`, so the affordance stays discoverable.
 */
@Dynamic()
@Component({
  selector: 'app-graph-workflow-item',
  templateUrl: './graph-workflow-item.component.html',
  standalone: true,
  imports: [TranslatePipe, DcfCardComponent, DcfButtonComponent, DcfIconComponent],
})
export class GraphWorkflowItemComponent extends DcfListItemComponent {
  /** Capability facade driving the run gate for the selected engine. */
  private readonly capabilities = inject(GraphEngineCapabilityService);
  override readonly locale = input('graph.workflows');
  readonly row = computed(() => (this.model() ?? this.item()) as KeyValue | undefined);
  readonly pageRouter = inject(Router);

  /**
   * Tailwind class map of the row (`theme.ts`).
   * @description Distinct from the inherited `theme` input of `DcfListItemComponent`, which
   * configures the default list-item renderer this row replaces.
   */
  protected readonly viewTheme: IGraphWorkflowItemTheme = graphWorkflowItemTheme;

  /** Whether the selected engine allows running a workflow scenario. */
  readonly canRunWorkflow = this.capabilities.canRunWorkflow;

  /**
   * Whether this row may be run: the engine must allow runs and the served row
   * must not be marked read-only. Canonical demo rows carry `runnable: false`,
   * while already-deployed jobs stay runnable.
   */
  canRunScenario(): boolean {
    return this.capabilities.canRunListedWorkflow(
      this.row() as Parameters<GraphEngineCapabilityService['canRunListedWorkflow']>[0]
    );
  }

  /**
   * Resolves the i18n key for this row's Run action: the engine-level block name
   * when the selected engine cannot run workflows, the read-only explanation
   * when this row is marked `runnable: false`, and the normal run label
   * otherwise.
   *
   * @return {string} The translation key naming the Run action.
   */
  runLabelKey(): string {
    if (this.canRunScenario()) return `${this.locale()}.run`;
    return this.canRunWorkflow() ? `${this.locale()}.runBlockedReadOnly` : `${this.locale()}.runBlocked`;
  }

  /**
   * Opens the listed workflow in the editor (SAA-722). The selected engine id is
   * forwarded so the editor resolves the scenario through the served engine
   * catalogue (its WorkflowRepository) instead of falling back to the legacy save
   * endpoint, so a served workflow opens the document the engine actually serves
   * (and its nodes carry the ids the run produces, keeping double-click settings
   * wired after a replay).
   */
  /**
   * Row-click navigation (SAA-1361 D3, requirement 4): clicking anywhere on the
   * row opens the workflow's own `/workflows/<workflowId>` route — the same
   * editor the "open" action uses, addressed by the workflow id. The selected
   * engine id is forwarded so the editor resolves the scenario through the
   * served engine catalogue (a direct visit to the bare URL still falls back to
   * the manifest's default engine).
   */
  openWorkflowPage(event: Event): void {
    event.stopImmediatePropagation();
    const workflowId = this.row()?.['workflowId'];
    if (!workflowId) return;
    const engine = this.capabilities.selectedEngineId();
    void this.pageRouter.navigate(['/features/workflows', `${workflowId}`], {
      queryParams: engine ? { engine } : {},
    });
  }

  openWorkflow(event: Event): void {
    event.stopImmediatePropagation();
    const workflowId = this.row()?.['workflowId'];
    if (!workflowId) return;
    const engine = this.capabilities.selectedEngineId();
    void this.pageRouter.navigate([`/features/graph/read/${workflowId}`], {
      queryParams: engine ? { engine } : {},
    });
  }

  /**
   * Runs the listed scenario (SAA-707): routes to the graph editor carrying the
   * selected engine so the page resolves the engine catalogue document and starts
   * the run. Disabled rather than hidden when the engine blocks running.
   */
  runScenario(event: Event): void {
    event.stopImmediatePropagation();
    if (!this.canRunScenario()) return;
    const workflowId = this.row()?.['workflowId'];
    if (!workflowId) return;
    const engine = this.capabilities.selectedEngineId();
    void this.pageRouter.navigate([`/features/graph/read/${workflowId}`], {
      queryParams: engine ? { engine, autorun: '1' } : { autorun: '1' },
    });
  }

  /** Navigates to the listed workflow's execution list. */
  pastExecutions(event: Event): void {
    event.stopImmediatePropagation();
    const workflowId = this.row()?.['workflowId'];
    if (!workflowId) return;
    void this.pageRouter.navigate([`/features/workflows/${workflowId}/runs`]);
  }
}
