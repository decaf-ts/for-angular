import { Component, Input, OnInit, computed, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { IonButton } from '@ionic/angular';
import { DcfBaseDirective } from 'src/lib/directives';
import { OperationKeys } from '@decaf-ts/db-decorators';

@Component({
  selector: 'app-card-title',
  templateUrl: './card-title.component.html',
  styleUrls: ['./card-title.component.scss'],
  standalone: true,
  imports: [TranslatePipe, IonButton],
})
export class AppCardTitleComponent extends DcfBaseDirective implements OnInit {
  /** @description Theme input (fixture shim). */
  readonly theme = input<Partial<object>>();
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme() ?? {});

  protected override get OperationKeys(): typeof OperationKeys {
    return OperationKeys;
  }

  @Input()
  subtitle?: string = '';

  @Input()
  allowCreate: boolean = false;

  /**
   * Disables the create button in place (SAA-707) when the selected engine's
   * capability manifest blocks creating a workflow, keeping the affordance visible
   * for discoverability instead of hiding it.
   */
  @Input()
  createDisabled: boolean = false;

  /**
   * Hides the create button entirely (SAA-722) when the selected engine's
   * capability manifest does not advertise authoring. Distinct from
   * {@link createDisabled}, which keeps the affordance visible but inert; a
   * read-only engine must not render a create action at all.
   */
  @Input()
  hideCreate: boolean = false;

  /** Optional tooltip explaining why the create button is disabled. */
  @Input()
  createTitle: string = '';

  @Input()
  createButton = {
    text: 'create',
    color: 'primary',
    handle: async () => await this.handleRedirect(),
  };

  constructor() {
    super();
  }

  async ngOnInit(): Promise<void> {
    // await this.initProps(this.props);
    if (!this.allowCreate) this.allowCreate = this.isAllowed(this.operation() || OperationKeys.CREATE);
  }

  async handleRedirect(): Promise<void> {
    await this.router.navigateByUrl(`${this.route()}/create`);
  }
}
