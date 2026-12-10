import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { IonContent } from '@ionic/angular';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import type {
  StoryboardTutorialScenario,
  StoryboardTutorialState,
  TutorialFocusContext,
  TutorialFocusStrategy,
  TutorialStatus,
} from '../../../storyboard/public-api';
import { DcfStoryboardTutorialComponent, StoryboardTutorialService } from '../../../storyboard/public-api';
import {
  DcfButtonComponent,
  DcfContainerComponent,
  DcfInputFieldComponent,
  DcfCardTitleComponent,
} from '../../../lib/components';
import type { InputInputEventDetail } from '../../../lib/directives/form-field/form-field.directive';

const CONTROLS_TARGET = '[data-tutorial="controls"]';

/** Keeps the page interactive while the tutorial highlights its current target. */
class SoftSpotlightFocusStrategy implements TutorialFocusStrategy {
  readonly name = 'soft-spotlight';

  apply(context: TutorialFocusContext): void {
    context.overlay.classList.add('dcf-storyboard__overlay--soft');
    context.overlay.style.pointerEvents = 'none';
    context.overlay.style.clipPath = 'none';
    context.targets.forEach((target) => target.classList.add('dcf-storyboard__focus-target'));
  }

  clear(context: TutorialFocusContext): void {
    context.overlay.classList.remove('dcf-storyboard__overlay--soft');
    context.overlay.style.pointerEvents = '';
    context.overlay.style.clipPath = '';
    context.targets.forEach((target) => target.classList.remove('dcf-storyboard__focus-target'));
  }
}

/** Storyboard tutorial demo page. */
@Component({
  selector: 'app-storyboard-page',
  standalone: true,
  imports: [
    IonContent,
    TranslatePipe,
    DcfButtonComponent,
    DcfCardTitleComponent,
    DcfContainerComponent,
    DcfInputFieldComponent,
    DcfStoryboardTutorialComponent,
  ],
  templateUrl: './storyboard.page.html',
  styleUrl: './storyboard.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StoryboardPage implements OnInit, OnDestroy {
  private readonly tutorial = viewChild(DcfStoryboardTutorialComponent);
  private readonly translate = inject(TranslateService);
  private readonly tutorialService = inject(StoryboardTutorialService);

  protected readonly name = signal('');
  protected readonly confirmedValue = signal('');
  protected readonly lastEvent = signal('');
  protected readonly status = this.tutorialService.status;
  protected readonly active = this.tutorialService.active;
  protected readonly statusKey = computed(() => `storyboardPage.status_${this.status()}`);

  protected readonly scenario: StoryboardTutorialScenario = {
    id: 'for-angular-feature-page-tour',
    name: this.translate.instant('storyboardPage.scenario_name'),
    persist: false,
    focus: new SoftSpotlightFocusStrategy(),
    labels: {
      previous: this.translate.instant('storyboardPage.previous'),
      next: this.translate.instant('storyboardPage.next'),
      finish: this.translate.instant('storyboardPage.end'),
      abort: this.translate.instant('storyboardPage.abort'),
      close: this.translate.instant('storyboardPage.close'),
      progress: '{current} / {total}',
    },
    steps: [
      {
        id: 'welcome',
        title: this.translate.instant('storyboardPage.welcome_title'),
        content: this.translate.instant('storyboardPage.welcome_content'),
        target: '[data-tutorial="playground"]',
        placement: 'bottom',
        whitelist: [CONTROLS_TARGET],
      },
      {
        id: 'name',
        title: this.translate.instant('storyboardPage.name_title'),
        content: this.translate.instant('storyboardPage.name_content'),
        target: '#tutorial-name',
        placement: 'bottom',
        whitelist: ['#tutorial-name', CONTROLS_TARGET],
      },
      {
        id: 'confirm',
        title: this.translate.instant('storyboardPage.confirm_title'),
        content: this.translate.instant('storyboardPage.confirm_content'),
        target: '[data-tutorial="confirm"]',
        placement: 'top',
        whitelist: ['[data-tutorial="confirm"]', CONTROLS_TARGET],
      },
      {
        id: 'finish',
        title: this.translate.instant('storyboardPage.finish_title'),
        content: this.translate.instant('storyboardPage.finish_content'),
        placement: 'center',
        final: true,
        whitelist: [CONTROLS_TARGET],
      },
    ],
  };

  ngOnInit(): void {
    this.tutorialService.clearPersisted();
    this.lastEvent.set(this.translate.instant('storyboardPage.event_none'));
  }

  ngOnDestroy(): void {
    if (this.status() === 'running') this.tutorialService.abort();
  }

  protected start(): void {
    this.tutorial()?.start();
  }

  protected next(): void {
    void this.tutorial()?.next();
  }

  protected previous(): void {
    this.tutorial()?.previous();
  }

  protected abort(): void {
    this.tutorial()?.abort();
  }

  protected end(): void {
    this.tutorial()?.end();
  }

  protected onNameInput(event: InputInputEventDetail): void {
    this.name.set(event.value ?? '');
  }

  protected confirm(): void {
    this.confirmedValue.set(this.name());
  }

  protected onStarted(state: StoryboardTutorialState): void {
    this.lastEvent.set(this.translate.instant('storyboardPage.event_started', { id: state.scenarioId }));
  }

  protected onStepped(state: StoryboardTutorialState): void {
    const step = state.steps[0];
    this.lastEvent.set(
      this.translate.instant('storyboardPage.event_stepped', {
        step: step?.title ?? String(state.cursor),
      })
    );
  }

  protected onFinished(status: TutorialStatus): void {
    this.lastEvent.set(
      this.translate.instant('storyboardPage.event_finished', {
        status: this.translate.instant(`storyboardPage.status_${status}`),
      })
    );
  }
}
