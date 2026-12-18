/**
 * @module app/components/cron-current/cron-current.component
 * @description Current cron label and expression for the cron selector model page.
 */
import { ChangeDetectionStrategy, Component, input, model, computed } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { DcfBaseDirective } from 'src/lib/directives';
import { Dynamic } from 'src/lib/engine/decorators';
import { appCronCurrentTheme } from './theme';

/** Renders the reference page's bold label and inline code expression. */
@Dynamic()
@Component({
  selector: 'app-cron-current',
  standalone: true,
  imports: [TranslatePipe],
  template: `<p [class]="theme.line">
    {{ labelKey() | translate }} <code>{{ cron() }}</code>
  </p>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppCronCurrentComponent extends DcfBaseDirective {
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme);

  override readonly handlers = model<Record<string, UIFunctionLike>>({});
  override readonly events = model<Record<string, UIFunctionLike>>({});
  readonly labelKey = input('');
  readonly cron = model('0 9 * * *');

  override get theme(): typeof appCronCurrentTheme {
    return appCronCurrentTheme;
  }
}
