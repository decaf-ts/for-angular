/**
 * @module app/models/CronSelectorPageModel
 * @description Route model for the cron selector feature page.
 * @summary Renders the title, cron builder and current expression through the default page renderer.
 */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilayout, uilayoutprop, uionrender } from '@decaf-ts/ui-decorators';
import { DcfCronBuilderComponent } from '../../cron/components/cron-builder/cron-builder.component';
import { DcfSectionComponent } from '../../lib/components/section/section.component';
import { AppCronCurrentComponent } from '../components/cron-current/cron-current.component';
import { CronSelectorHandler } from '../handlers/CronSelectorHandler';

/** @description Initial expression shared with the feature page. */
const DEFAULT_CRON = '0 9 * * *';

/**
 * Root model for the cron selector route. Its page content stays unframed to match the existing
 * feature page; the title lives here so the route does not render a duplicate header title.
 */
@uilayout('ngx-decaf-section', true)
@model()
export class CronSelectorPageModel extends Model {
  constructor(args: ModelArg<CronSelectorPageModel> = {}) {
    super(args);
    this.title = 'cron_selector.title';
    this.cron = DEFAULT_CRON;
    this.currentCron = DEFAULT_CRON;
  }

  /**
   * @description Components this route renders by tag that are not served at boot: the app component
   * and the library components outside the boot barrel (`section` and the `src/cron` builder). The
   * rendering engine does not read this property; the reference keeps each component's import alive,
   * so evaluating this module runs its `@Dynamic()` and registers its selector. Removing it lets
   * TypeScript drop the import, and the component never loads.
   */
  static ngxProviders = [DcfSectionComponent, DcfCronBuilderComponent, AppCronCurrentComponent];

  @uielement('ngx-decaf-card-title', { content: 'cron_selector.title', translatable: true })
  @uilayoutprop('full', 1)
  title!: string;

  @uielement('ngx-decaf-cron-builder', { cron: DEFAULT_CRON, describeCron: false })
  @uionrender(() => CronSelectorHandler)
  @uilayoutprop('full', 2)
  cron!: string;

  @uielement('app-cron-current', { labelKey: 'cron_selector.current_cron' })
  @uionrender(() => CronSelectorHandler)
  @uilayoutprop('full', 3)
  currentCron!: string;
}
