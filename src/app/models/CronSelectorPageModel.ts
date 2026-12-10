/**
 * @module app/models/CronSelectorPageModel
 * @description Route model for the cron selector feature page.
 * @summary Renders the title, cron builder and current expression through the default page renderer.
 */
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';
import { uielement, uilayout, uilayoutprop, uionrender } from '@decaf-ts/ui-decorators';
import '@decaf-ts/for-angular';
// Not exported by the primary barrel: evaluating the module directly is what registers ngx-decaf-section.
import '../../lib/components/section/section.component';
import '@decaf-ts/for-angular/cron';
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
   * @description App components this model renders by tag. The rendering engine does not read this
   * property; the reference keeps each component's import alive, so evaluating this module runs its
   * `@Dynamic()` and registers its selector. Removing it lets TypeScript drop the import, and the
   * component never loads.
   */
  static ngxProviders = [AppCronCurrentComponent];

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
