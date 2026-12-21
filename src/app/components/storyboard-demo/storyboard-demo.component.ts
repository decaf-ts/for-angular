/**
 * @module app/components/storyboard-demo/storyboard-demo.component
 * @description App-only status panel for the storyboard model route.
 */
import { ChangeDetectionStrategy, Component, computed, inject, model, OnDestroy } from '@angular/core';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfBaseDirective } from 'src/lib/directives';
import { Dynamic } from 'src/lib/engine/decorators';
import { StoryboardTutorialService } from 'src/storyboard/public-api';
import { appStoryboardDemoTheme } from './theme';

/** Hosts the tutorial playground anchor and live status panel. */
@Dynamic()
@Component({
  selector: 'app-storyboard-demo',
  standalone: true,
  imports: [TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="theme.grid" data-tutorial="playground">
      <aside [class]="theme.status" aria-live="polite">
        <div>
          <h3 [class]="theme.statusLabel">{{ 'storyboardPage.status_label' | translate }}</h3>
          <p [class]="theme.statusValue" data-testid="storyboard-status">{{ statusKey() | translate }}</p>
        </div>
        <div>
          <h3 [class]="theme.statusLabel">{{ 'storyboardPage.step_label' | translate }}</h3>
          @if (activeStep(); as step) {
            <p [class]="theme.statusValue" data-testid="storyboard-active-step">{{ step.title }}</p>
          } @else {
            <p [class]="theme.statusValue">{{ 'storyboardPage.step_none' | translate }}</p>
          }
        </div>
        <div>
          <h3 [class]="theme.statusLabel">{{ 'storyboardPage.event_label' | translate }}</h3>
          <p [class]="theme.eventValue" data-testid="storyboard-last-event">{{ lastEvent() | translate }}</p>
        </div>
        @if (confirmedValue()) {
          <p [class]="theme.confirmed" data-testid="storyboard-confirmed">
            {{ 'storyboardPage.confirmed' | translate: { value: confirmedValue() } }}
          </p>
        }
      </aside>
    </div>
  `,
})
export class AppStoryboardDemoComponent extends DcfBaseDirective implements OnDestroy {
  /** @description Effective theme map (fixture shim). */
  protected readonly resolvedTheme = computed<object>(() => this.theme);

  private readonly tutorial = inject(StoryboardTutorialService);
  override readonly handlers = model<Record<string, UIFunctionLike>>({});
  override readonly events = model<Record<string, UIFunctionLike>>({});

  readonly confirmedValue = model('');
  readonly statusKey = model('storyboardPage.status_idle');
  readonly activeStep = model<{ title: string } | undefined>(undefined);
  readonly lastEvent = model('storyboardPage.event_none');

  override get theme(): typeof appStoryboardDemoTheme {
    return appStoryboardDemoTheme;
  }

  override async ngOnDestroy(): Promise<void> {
    if (this.tutorial.status() === 'running') this.tutorial.abort();
  }
}
