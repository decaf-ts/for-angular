/**
 * @module app/components/storyboard-demo/storyboard-demo.component
 * @description App-only playground and status view for the storyboard model route.
 */
import { ChangeDetectionStrategy, Component, inject, model, OnDestroy, output, computed, input } from '@angular/core';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfBaseDirective } from 'src/lib/directives';
import type { InputInputEventDetail } from 'src/lib/directives/form-field/form-field.directive';
import { Dynamic } from 'src/lib/engine/decorators';
import { StoryboardTutorialService } from 'src/storyboard/public-api';
import { appStoryboardDemoTheme } from './theme';
import { DcfButtonComponent } from '../../../lib/components/button/button.component';
import { DcfInputFieldComponent } from '../../../lib/components/form-elements/input-field/input-field.component';

/** Hosts the feature page's tutorial playground and live status panel. */
@Dynamic()
@Component({
  selector: 'app-storyboard-demo',
  standalone: true,
  imports: [DcfButtonComponent, DcfInputFieldComponent, TranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="theme.grid">
      <section [class]="theme.playground" data-tutorial="playground">
        <h3 [class]="theme.title">{{ 'storyboardPage.demo_title' | translate }}</h3>
        <p [class]="theme.intro">{{ 'storyboardPage.demo_intro' | translate }}</p>

        <div [class]="theme.nameWrap">
          <ngx-decaf-input
            for="tutorial-name"
            name="tutorial-name"
            data-testid="storyboard-name"
            [label]="'storyboardPage.name_label'"
            [value]="personName()"
            [placeholder]="'storyboardPage.name_placeholder'"
            (inputEvent)="handleNameInput($event)"
          />
        </div>

        <ngx-decaf-button data-tutorial="confirm" color="primary" fill="outline" (clickEvent)="handleConfirm()">
          {{ 'storyboardPage.confirm' | translate }}
        </ngx-decaf-button>

        @if (confirmedValue()) {
          <p [class]="theme.confirmed" data-testid="storyboard-confirmed">
            {{ 'storyboardPage.confirmed' | translate: { value: confirmedValue() } }}
          </p>
        }
      </section>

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

  readonly personName = model('');
  readonly confirmedValue = model('');
  readonly statusKey = model('storyboardPage.status_idle');
  readonly activeStep = model<{ title: string } | undefined>(undefined);
  readonly lastEvent = model('storyboardPage.event_none');
  readonly nameInputEvent = output<string>();
  readonly confirmEvent = output<void>();

  override get theme(): typeof appStoryboardDemoTheme {
    return appStoryboardDemoTheme;
  }

  handleNameInput(event: InputInputEventDetail): void {
    this.nameInputEvent.emit(event.value ?? '');
  }

  handleConfirm(): void {
    this.confirmEvent.emit();
  }

  override async ngOnDestroy(): Promise<void> {
    if (this.tutorial.status() === 'running') this.tutorial.abort();
  }
}
