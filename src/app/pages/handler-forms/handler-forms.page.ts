/**
 * @module pages/handler-forms/handler-forms.page
 * @description Minimal live-scenario demo page for TICKET-14-12-2026-05 (+ TICKET-14-12-2026-10).
 * @summary Hosts template-mounted crud-forms exercising the handler-driven surfaces added by the
 * tickets: the `buttons.secondary` action dispatching its own event key, the runtime
 * `disabledRegistry` gating both the submit and the secondary action, the handler-writable
 * `fieldOptions` registry (array and resolver writes), the delete-branch defaults
 * (`danger`/`solid`, `common.delete`, trash icon) and the per-button `expand`/`color`/`fill`
 * overrides. The demo buttons simulate what a model-route `NgxEventHandler` does by writing the
 * component's writable registries through two-way bindings.
 */
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { IonContent } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import type { RenderDefinition } from '../../../lib/engine/types';
import { DcfBadgeComponent } from '../../../lib/components/badge/badge.component';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import {
  DcfCardComponent,
  DcfCardTitleComponent,
} from '../../../lib/components/card/card.component';
import { DcfContainerComponent } from '../../../lib/components/container/container.component';
import { DcfCrudFormComponent } from '../../../lib/components/crud-form/crud-form.component';
import type { CrudFormFieldOptions, ICrudFormButtons, ICrudFormEvent } from '../../../lib/shared/interfaces';

/**
 * @description Field definitions shared by the demo forms.
 * @summary A text field plus a select carrying static options, which the registry writes
 * replace (the registry entry wins once resolved).
 */
const FIELDS: RenderDefinition[] = [
  { tag: 'ngx-decaf-crud-field', props: { name: 'name', path: 'name', label: 'Name', type: 'text' } },
  {
    tag: 'ngx-decaf-crud-field',
    props: {
      name: 'region',
      path: 'region',
      label: 'Region',
      type: 'select',
      options: [
        { text: 'North', value: 'north' },
        { text: 'South', value: 'south' },
      ],
    },
  },
] as unknown as RenderDefinition[];

/**
 * @description Minimal live-scenario demo page for the crud-form handler surfaces.
 * @summary Not linked from a model route: the page mounts the forms by template so the demo
 * controls can write the two-way bound registries exactly like a handler would.
 * @class HandlerFormsPage
 * @memberOf module:pages/handler-forms/handler-forms.page
 */
@Component({
  selector: 'app-handler-forms',
  standalone: true,
  imports: [
    IonContent,
    TranslatePipe,
    DcfBadgeComponent,
    DcfButtonComponent,
    DcfCardComponent,
    DcfCardTitleComponent,
    DcfContainerComponent,
    DcfCrudFormComponent,
  ],
  templateUrl: './handler-forms.page.html',
  styleUrl: './handler-forms.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HandlerFormsPage {
  /** @description Field definitions shared by the demo forms. */
  readonly fields = FIELDS;

  /** @description Form group of the secondary-action form. */
  readonly secondaryForm = new FormGroup({ name: new FormControl(''), region: new FormControl('') });

  /** @description Parent form of the delete-branch forms (READ/DELETE keep no form group). */
  readonly deleteForm = new FormGroup({ name: new FormControl(''), region: new FormControl('') });

  /** @description Form group of the submit/clear overrides form. */
  readonly overridesForm = new FormGroup({ name: new FormControl(''), region: new FormControl('') });

  /** @description Buttons config exercising the secondary action beside submit. */
  readonly secondaryButtons: ICrudFormButtons = {
    submit: { label: 'save' },
    secondary: {
      text: 'demo.handlerForms.saveDraft',
      event: 'saveDraft',
      color: 'secondary',
      icon: 'ti-device-floppy',
    },
  };

  /** @description Buttons config exercising per-button overrides of the owner defaults. */
  readonly overrideButtons: ICrudFormButtons = {
    submit: { color: 'warning', fill: 'outline' },
    clear: { fill: 'light' },
  };

  /**
   * @description Buttons config overriding the delete defaults (color, icon, slot).
   * @summary `submit: {}` satisfies the required `ICrudFormButtons.submit` entry — the
   * DELETE branch never renders the submit button, so the empty config keeps its defaults.
   */
  readonly deleteOverrideButtons: ICrudFormButtons = {
    submit: {},
    delete: { color: 'warning', icon: 'ti-trash-off', iconSlot: 'end' },
  };

  /** @description Last dispatched submit-event name, rendered by the badge. */
  readonly lastEvent = signal<string>('—');

  /** @description Runtime disabled registry two-way bound to the secondary-action form. */
  readonly disabledRegistry = signal<Partial<Record<'submit' | 'secondary', boolean>>>({});

  /** @description Field-options registry two-way bound to the secondary-action form. */
  readonly fieldOptions = signal<Record<string, CrudFormFieldOptions>>({});

  /** @description Count of resolver invocations, proving each new reference re-triggers the load. */
  private resolverCall = 0;

  /**
   * @description Simulates the handler writing the runtime registry.
   * @summary Gates BOTH the submit and the secondary action (owner decision c).
   * @return {void}
   */
  handleDisable(): void {
    this.disabledRegistry.set({ submit: true, secondary: true });
  }

  /**
   * @description Releases the runtime disabled registry (the post-submit reset state).
   * @return {void}
   */
  handleRelease(): void {
    this.disabledRegistry.set({});
  }

  /**
   * @description Writes a static options array for the select, as a handler would.
   * @return {void}
   */
  handleLoadOptions(): void {
    this.fieldOptions.set({
      region: [
        { text: 'Loaded East', value: 'east' },
        { text: 'Loaded West', value: 'west' },
      ],
    });
  }

  /**
   * @description Writes an options resolver for the select.
   * @summary Each click writes a NEW function reference, so the field re-invokes the resolver
   * (the `Resolved N` label counts the invocations).
   * @return {void}
   */
  handleWriteResolver(): void {
    this.fieldOptions.set({
      region: () => Promise.resolve([{ text: `Resolved ${++this.resolverCall}`, value: 'resolved' }]),
    });
  }

  /**
   * @description Records the dispatched submit-event name (submit, saveDraft, delete).
   * @param {ICrudFormEvent} event - The emitted crud-form event.
   * @return {void}
   */
  handleSubmitEvent(event: ICrudFormEvent): void {
    this.lastEvent.set(event.name);
  }

  /**
   * @description Records an invalid submit attempt on the badge.
   * @return {void}
   */
  handleInvalidSubmit(): void {
    this.lastEvent.set('submitInvalid');
  }
}
