import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { OperationKeys } from '@decaf-ts/db-decorators';
import { ComponentEventNames, uihandlers } from '@decaf-ts/ui-decorators';
import { GRAPH_WORKFLOW_PRIVATE_NAMESPACE, GraphWorkflowFormModel } from 'src/app/models/GraphWorkflowFormModel';
import { DcfModalComponent } from '../../../lib/components/modal/modal.component';
import type { IBaseCustomEvent } from 'src/lib/shared/interfaces';
import type { KeyValue } from 'src/lib/shared/types';
import type { IAppGraphWorkflowCreateModalTheme } from './theme';
import { appGraphWorkflowCreateModalTheme } from './theme';

/** Values collected by the first-save workflow create modal. */
export interface GraphWorkflowCreateResult {
  name: string;
  tags?: string;
  category?: string;
  description: string;
  namespace?: string;
}

/**
 * @description Create-form model variant bound to the create modal.
 * @summary Same fields, validation and namespace default as {@link GraphWorkflowFormModel},
 * with the modal's submit handlers declared as class handlers. The kit modal renders its model
 * through the engine's model path, where `toFieldDefinition` keeps the class handlers and drops
 * any handlers carried by globals; the submit handler therefore forwards the crud form's submit
 * event through the renderer's `listenEvent`, which makes the modal confirm with the collected
 * values as its dismiss payload. The invalid-submit output is swallowed so the kit modal's
 * data-less-event cancellation never closes the dialog on a validation error.
 */
@uihandlers({
  [ComponentEventNames.Submit]: (
    event: unknown,
    _data: unknown,
    instance: { listenEvent: { emit(value: unknown): void } }
  ) => instance.listenEvent.emit(event),
  submitInvalidEvent: () => undefined,
})
class GraphWorkflowCreateFormModel extends GraphWorkflowFormModel {}

/**
 * First-save workflow create modal (design spec §13 "Saving & validation"):
 * autosave cannot create a workflow, so the very first save opens this modal.
 * It renders the shared {@link GraphWorkflowFormModel} through the kit modal
 * (`ngx-decaf-modal`), so the create modal and the workflow create page use the
 * exact same components and validation (name required, description required with
 * a minimum length, namespace defaulting to the private user namespace).
 * The modal's own renderer routes the form submit straight back as the dismiss
 * payload; a dismissal with no form values cancels the flow.
 */
@Component({
  selector: 'app-graph-workflow-create-modal',
  standalone: true,
  imports: [DcfModalComponent],
  templateUrl: './graph-workflow-create.modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphWorkflowCreateModalComponent {
  /** Whether the modal is open. */
  readonly open = input<boolean>(false);
  /** Draft name pre-filled from the workflow document. */
  readonly name = input<string>('');
  /** Namespace applied as the form default (private user namespace). */
  readonly defaultNamespace = input<string>(GRAPH_WORKFLOW_PRIVATE_NAMESPACE);

  /** Emitted with the collected values when the user confirms creation. */
  readonly submittedEvent = output<GraphWorkflowCreateResult>();
  /** Emitted when the user dismisses the modal without creating. */
  readonly cancelledEvent = output<void>();

  /** Tailwind class map of the modal host (`theme.ts`). */
  protected readonly theme: IAppGraphWorkflowCreateModalTheme = appGraphWorkflowCreateModalTheme;

  /** The form model instance the renderer edits. */
  readonly model = computed(
    () =>
      new GraphWorkflowCreateFormModel({
        name: this.name(),
        namespace: this.defaultNamespace(),
      })
  );

  /** Globals handed to the kit modal's renderer: create operation, modal-child form (its Back action cancels the modal). */
  readonly globals: KeyValue = {
    operation: OperationKeys.CREATE,
    isModalChild: true,
  };

  /**
   * Handles the kit modal's dismissal payload: a confirm carries the collected
   * form values and is routed to {@link onSubmit}; any other dismissal (close
   * button, backdrop, Escape) cancels the flow.
   * @param {unknown} payload - Dismissal payload emitted by `ngx-decaf-modal`.
   */
  onWillDismiss(payload: unknown): void {
    if (payload instanceof Event || (payload as KeyValue | null | undefined)?.['detail'] !== undefined) {
      this.onDismiss();
      return;
    }
    this.onSubmit({ role: 'confirm', name: 'submit', data: payload } as unknown as IBaseCustomEvent);
  }

  /**
   * Handles the renderer's submit event: emits the collected values only for a
   * confirm/submit action, ignoring the intermediate field-change events.
   */
  onSubmit(event: IBaseCustomEvent): void {
    const role = event?.role;
    const name = event?.name;
    const isSubmit = role === 'confirm' || role === 'submit' || name === 'submit';
    if (!isSubmit) return;
    const data = (event?.data ?? {}) as Partial<GraphWorkflowFormModel>;
    this.submittedEvent.emit({
      name: String(data.name ?? '').trim(),
      tags: data.tags,
      category: data.category,
      description: String(data.description ?? '').trim(),
      namespace: data.namespace,
    });
  }

  onDismiss(): void {
    this.cancelledEvent.emit();
  }
}
