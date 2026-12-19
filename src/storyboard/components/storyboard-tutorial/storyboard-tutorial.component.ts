/**
 * @module module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
 * @description Game-style scripted storyboard tutorial component.
 * @summary `DcfStoryboardTutorialComponent` (selector `ngx-decaf-storyboard-tutorial`)
 * drives a {@link StoryboardTutorialScenario}: it renders the active step's
 * pluggable focus and message strategies, blocks all page interaction except the
 * step's whitelisted selectors via a pointer-events overlay, and delegates run
 * state to the root-provided {@link StoryboardTutorialService} so tutorials
 * survive Angular route navigation.
 *
 * MIGRATION NOTES:
 * - Ported from `for-angular/src/lib/components/storyboard-tutorial/` (2026-10-19).
 * - Class renamed `StoryboardTutorialComponent` → `DcfStoryboardTutorialComponent` per the
 *   repository `Dcf` component-prefix rule; selector and file names unchanged.
 * - Decorator API migrated to signals (`input()`, `output()`, `viewChild()`); the lifecycle
 *   outputs carry the repository `Event` suffix (`startedEvent`/`steppedEvent`/`finishedEvent`).
 * - Label defaults are resolved from the `component.storyboard_tutorial.*` i18n namespace through
 *   `NgxTranslateService` (upstream hardcoded English strings in `DEFAULT_LABELS`, which remain
 *   as last-resort fallbacks in the message strategy).
 * - `ViewEncapsulation.None` is set so the highlight/focus target classes style whitelisted page
 *   elements OUTSIDE the component host (scoped styles never match external elements).
 * - `IDecafComponent` implemented: `className`, `elementClass`, `uid`, `locale`, `refreshing`.
 */

import type { AfterViewInit, OnDestroy, OnInit } from '@angular/core';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  ViewEncapsulation,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AngularEngineKeys,
  Dynamic,
  generateRandomValue,
  NgxMediaService,
  NgxTranslateService,
} from '@decaf-ts/for-angular';
import type { IDecafComponent } from '@decaf-ts/for-angular';
import { StoryboardTutorialService } from './storyboard-tutorial.service';
import { BubbleMessageStrategy } from './storyboard-tutorial.message';
import { FadeFocusStrategy } from './storyboard-tutorial.focus';
import { resolveTutorialCompletion, StoryboardTutorialActionDetector } from './storyboard-tutorial.completion';
import { safeClosest, safeQuerySelector, safeQuerySelectorAll } from './storyboard-tutorial.dom';
import { storyboardTutorialLabelsKey, storyboardTutorialTheme, TUTORIAL_ACTIVE_CLASS } from './theme';
import { TUTORIAL_WHITELIST_ATTRIBUTE } from './storyboard-tutorial.types';
import type {
  StoryboardTutorialLabels,
  StoryboardTutorialScenario,
  StoryboardTutorialState,
  StoryboardTutorialStep,
  TutorialCompletionReason,
  TutorialContext,
  TutorialFocusContext,
  TutorialFocusStrategy,
  TutorialMessageContext,
  TutorialMessageStrategy,
  TutorialStatus,
} from './storyboard-tutorial.types';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';

/**
 * @description Game-style scripted storyboard tutorial component.
 * @summary Hosts the tutorial overlay. It binds a scenario to the root service,
 * renders the active step through its focus/message strategies and blocks every
 * page interaction except the step's whitelisted selectors. When the component is
 * destroyed by a route change the service keeps the run alive, so the next host
 * instance resumes the same step.
 * @class DcfStoryboardTutorialComponent
 * @template C the tutorial context type
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
 */
@Dynamic()
@Component({
  standalone: true,
  selector: 'ngx-decaf-storyboard-tutorial',
  templateUrl: './storyboard-tutorial.component.html',
  styleUrl: './storyboard-tutorial.component.scss',
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DcfStoryboardTutorialComponent<C extends TutorialContext = TutorialContext>
  implements IDecafComponent, OnInit, AfterViewInit, OnDestroy
{
  /**
   * @description The scenario to run.
   * @summary Bound to the root service on init; the service registers it so persisted runs can
   * rebuild and, with `autoStart`, starts it when nothing is running.
   */
  scenario = model<StoryboardTutorialScenario<C> | undefined>(undefined);

  /** Registries let the model renderer invoke the handler-driven output subscriptions. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});
  readonly events = model<Record<string, UIFunctionLike>>({});

  /**
   * @description Starts the scenario automatically when nothing is running.
   */
  autoStart = input<boolean>(false);

  /**
   * @description Persists the run to storage for hard-reload survival.
   */
  persist = input<boolean>(true);

  /**
   * @description Default focus/attention strategy; scenario/step may override.
   */
  focusStrategy = input<TutorialFocusStrategy<C> | undefined>(undefined);

  /**
   * @description Default instruction strategy; scenario/step may override.
   */
  messageStrategy = input<TutorialMessageStrategy<C> | undefined>(undefined);

  /**
   * @description Emits when a tutorial starts or resumes.
   */
  readonly startedEvent = output<StoryboardTutorialState<C>>();

  /**
   * @description Emits on every step transition.
   */
  readonly steppedEvent = output<StoryboardTutorialState<C>>();

  /**
   * @description Emits with the terminal status when the tutorial ends or is aborted.
   */
  readonly finishedEvent = output<TutorialStatus>();

  /**
   * @description The overlay element that blocks interaction.
   */
  private readonly overlayRef = viewChild<ElementRef<HTMLElement>>('overlay');

  /**
   * @description The container the message strategy renders into.
   */
  private readonly messageHostRef = viewChild<ElementRef<HTMLElement>>('messageHost');

  /**
   * @description Additional classes appended to the overlay root, supplied by the caller.
   */
  className = input<string>('');

  /**
   * @description Stable identifier for the component instance.
   * @summary Defaults to a generated random value; rendered as the root element `id`.
   */
  uid = input<string>(generateRandomValue(8));

  /**
   * @description Current locale identifier for the component.
   * @summary Reserved by the {@link IDecafComponent} contract; label translation follows the
   * active `NgxTranslateService` language.
   */
  locale = model<string>('en');

  /**
   * @description Whether the component is refreshing its data.
   * @summary Reserved by the {@link IDecafComponent} contract; the tutorial reads live service
   * signals, so no refresh cycle exists.
   */
  refreshing = model<boolean>(false);

  /**
   * @description Resolved composite class string for the overlay root element.
   * @summary Joins the theme root hook with the caller-supplied {@link className}.
   */
  get elementClass(): string {
    return `${storyboardTutorialTheme.root} ${this.className()}`.trim();
  }

  /**
   * @description Template class slots of the storyboard tutorial.
   * @summary Exposes the hook classes consumed by the template.
   */
  readonly theme = storyboardTutorialTheme;

  /**
   * @description The root tutorial service.
   */
  readonly service = inject(StoryboardTutorialService<C>);

  /**
   * @description Reactive run status.
   */
  readonly status = this.service.status;

  /**
   * @description Reactive active step.
   */
  readonly active = this.service.active;

  /**
   * @description True while a tutorial is running.
   */
  readonly isRunning = this.service.isRunning;

  /**
   * @description The tutorial host element.
   */
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * @description Translate service used to resolve the default label catalog values.
   * @summary Falls back to the raw catalog key when the host application registers no
   * translation backend, in which case the strategy's built-in English labels apply.
   */
  private readonly translateService = inject(NgxTranslateService);

  /**
   * @description Media service used to observe the active color scheme.
   * @summary Source of the dark-mode signal consumed by the constructor effect.
   */
  private readonly mediaService = inject(NgxMediaService);

  /**
   * @description Fallback focus strategy when neither the step, scenario nor input provides one.
   */
  private readonly defaultFocus = new FadeFocusStrategy<C>();

  /**
   * @description Fallback message strategy when neither the step, scenario nor input provides one.
   */
  private readonly defaultMessage = new BubbleMessageStrategy<C>();

  /**
   * @description Detects the active step's declared user interaction and completes it.
   */
  private readonly actionDetector = new StoryboardTutorialActionDetector<C>();

  /**
   * @description Focus strategy currently applied, with its context, so it can be cleared.
   */
  private appliedFocus?: { strategy: TutorialFocusStrategy<C>; context: TutorialFocusContext<C> };

  /**
   * @description Message strategy currently applied, with its context, so it can be cleared.
   */
  private appliedMessage?: {
    strategy: TutorialMessageStrategy<C>;
    context: TutorialMessageContext<C>;
  };

  /**
   * @description Original `pointer-events` styles of whitelisted targets, restored on teardown.
   */
  private readonly originalTargetStyles = new Map<HTMLElement, string>();

  /** Whitelisted targets of the active step, used to realign overlay holes on scroll. */
  private activeTargets: HTMLElement[] = [];

  /** Document currently observed for scroll-driven hole realignment. */
  private scrollDocument: Document | null = null;

  /** Recomputes interaction holes when the viewport scrolls. */
  private readonly handleDocumentScroll = (): void => {
    this.updateInteractionBlock();
  };

  /**
   * @description Id of the last rendered step, used to detect start/step transitions.
   */
  private lastStepId: string | null = null;

  /** Marks the host's original location while it escapes Ionic layout containment. */
  private hostPlaceholder: Comment | null = null;

  /** Element focused before the first step, restored when the tutorial ends. */
  private lastFocusedElement: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const isDark = this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.hostRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });
    effect(() => {
      const state = this.service.state();
      this.render(state);
    });
  }

  /**
   * @description Angular lifecycle hook: binds the scenario input to the root service.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  ngOnInit(): void {
    const scenario = this.scenario();
    if (!scenario) return;
    const options = { persist: this.persist(), autoStart: this.autoStart() };
    this.service.bind(scenario, options);
  }

  /**
   * @description Angular lifecycle hook: repaints the restored/resumed step.
   * @summary Ensures the active step paints even if the reactive effect ran
   * before the static view queries were resolved.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  ngAfterViewInit(): void {
    // Ensure the restored/resumed step paints even if the effect ran before the
    // view queries were resolved.
    this.render(this.service.state());
  }

  /**
   * @description Angular lifecycle hook: tears down visuals while keeping the run alive.
   * @summary Navigation survival: the service keeps the run, so the next host
   * instance resumes the same step.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  ngOnDestroy(): void {
    // Navigation survival: tear down the visual effects but keep the run alive.
    this.teardown();
    this.restoreFocus();
  }

  /**
   * @description Starts the bound scenario.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  start(): void {
    const scenario = this.scenario();
    if (!scenario) return;
    const state = this.service.start(scenario);
    this.startedEvent.emit(state);
  }

  /**
   * @description Advances to the next step.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  async next(): Promise<void> {
    await this.service.next();
  }

  /**
   * @description Requests completion of the active step using its completion policy.
   * @summary First-class imperative trigger for app buttons and the message
   * bubble's close control. Honours the step's `minTime` floor and never
   * double-advances; `next()` remains the explicit unconditional navigation.
   * @param reason why the completion is being requested.
   * @returns true when the step advanced, false when deferred or ignored.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  async complete(reason?: TutorialCompletionReason): Promise<boolean> {
    return this.service.complete(reason);
  }

  /**
   * @description Returns to the previous step.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  previous(): void {
    this.service.previous();
  }

  /**
   * @description Aborts the running tutorial.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  abort(): void {
    this.service.abort();
  }

  /**
   * @description Ends the running tutorial.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  end(): void {
    this.service.end();
  }

  /**
   * @description Recomputes the whitelist holes after a viewport resize.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  @HostListener('window:resize')
  onResize(): void {
    this.render(this.service.state());
  }

  /**
   * @description Blocks keyboard interaction outside whitelisted targets.
   * @summary While a step is active, keys are only allowed when the event
   * target is inside a whitelisted element or inside the tutorial host, so the
   * instruction controls and the whitelisted page elements stay usable.
   * @param event the keydown event.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (!this.isRunning()) return;
    const target = event.target as HTMLElement | null;
    if (!target) return;
    if (this.hostRef.nativeElement.contains(target)) return;
    if (safeClosest(target, `[${TUTORIAL_WHITELIST_ATTRIBUTE}]`)) return;
    event.preventDefault();
    event.stopPropagation();
  }

  /**
   * @description Renders the active step's focus and message strategies.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private render(state: StoryboardTutorialState<C> | null): void {
    const overlay = this.overlayRef()?.nativeElement;
    const messageHost = this.messageHostRef()?.nativeElement;
    const root = this.hostRef.nativeElement;
    if (!overlay || !messageHost) return;

    const running = !!state && state.status === 'running' && !!state.steps[0];
    if (!running) {
      const wasRunning = this.lastStepId !== null;
      this.teardown();
      this.lastStepId = null;
      if (wasRunning) {
        this.restoreFocus();
        this.finishedEvent.emit(this.service.status());
      }
      return;
    }

    try {
      if (this.lastStepId === null && !this.lastFocusedElement) {
        const active = root.ownerDocument.activeElement;
        this.lastFocusedElement = active instanceof HTMLElement ? active : null;
      }

      if (!this.hostPlaceholder) {
        this.hostPlaceholder = root.ownerDocument.createComment('storyboard tutorial host');
        root.parentNode?.insertBefore(this.hostPlaceholder, root);
        root.ownerDocument.body.appendChild(root);
      }

      const step = state!.steps[0];
      root.classList.add(TUTORIAL_ACTIVE_CLASS);

      this.clearStrategies();
      const targets = this.resolveTargets(step.whitelist, root);
      this.applyInteractionBlock(overlay, targets);
      this.trackScroll(root.ownerDocument);

      const scenario = this.service.runningScenario ?? this.scenario();
      const focus = step.focus ?? scenario?.focus ?? this.focusStrategy() ?? this.defaultFocus;
      const message = step.message ?? scenario?.message ?? this.messageStrategy() ?? this.defaultMessage;
      const completion = resolveTutorialCompletion(step, scenario);

      const labels = this.resolveLabels(step, scenario);
      const anchor = this.resolveAnchor(step, targets);
      const focusContext: TutorialFocusContext<C> = { step, state: state!, targets, anchor, overlay, root, labels };
      this.appliedFocus = { strategy: focus, context: focusContext };
      focus.apply(focusContext);

      const messageContext: TutorialMessageContext<C> = {
        step,
        state: state!,
        targets,
        anchor,
        container: messageHost,
        controls: this.service.controls,
        labels,
        completion,
      };
      this.appliedMessage = { strategy: message, context: messageContext };
      message.render(messageContext);

      if (completion?.action) {
        this.actionDetector.arm({
          step,
          config: completion.action,
          controls: this.service.controls,
          root,
          document: root.ownerDocument,
        });
      }

      if (step.id !== this.lastStepId) {
        if (this.lastStepId === null) this.startedEvent.emit(state!);
        else this.steppedEvent.emit(state!);
        this.lastStepId = step.id;
      }
    } catch (error) {
      try {
        this.teardown();
      } catch {
        // Preserve the original render error after best-effort visual teardown.
      }
      throw error;
    }
  }

  /**
   * @description Resolves the labels for the active step.
   * @summary The step labels override the scenario labels; every label still omitted resolves
   * from the `component.storyboard_tutorial.*` catalog namespace. When the catalog carries no value (no
   * translation backend registered) the key echoes back and the message strategy's built-in
   * fallback labels apply.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private resolveLabels(
    step: StoryboardTutorialStep<C>,
    scenario?: StoryboardTutorialScenario<C>
  ): StoryboardTutorialLabels {
    const merged: StoryboardTutorialLabels = {
      ...(scenario?.labels ?? {}),
      ...(step.labels ?? {}),
    };
    const labelKeys = [
      ['previous', 'previous'],
      ['next', 'next'],
      ['finish', 'finish'],
      ['abort', 'abort'],
      ['close', 'close'],
      ['progress', 'progress'],
      ['hintClick', 'hint_click'],
      ['hintType', 'hint_type'],
      ['hintDrag', 'hint_drag'],
      ['hintPress', 'hint_press'],
      ['hintPressKey', 'hint_press_key'],
    ] as const;
    const resolved: StoryboardTutorialLabels = { ...merged };
    labelKeys.forEach(([member, slug]) => {
      if (resolved[member] !== undefined) return;
      const catalogKey = `${storyboardTutorialLabelsKey}.${slug}`;
      const translated = this.translateService.instant(catalogKey);
      if (translated !== catalogKey) resolved[member] = translated;
    });
    return resolved;
  }

  /**
   * @description Resolves the whitelisted target elements for a step.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private resolveTargets(whitelist: string[] | undefined, root: HTMLElement): HTMLElement[] {
    if (!whitelist?.length) return [];
    const document = root.ownerDocument;
    const targets: HTMLElement[] = [];
    whitelist.forEach((selector) => {
      safeQuerySelectorAll(document, selector).forEach((element) => {
        if (element instanceof HTMLElement && !root.contains(element)) targets.push(element);
      });
    });
    return targets;
  }

  /**
   * @description Resolves the message anchor for a step.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private resolveAnchor(step: StoryboardTutorialStep<C>, targets: HTMLElement[]): HTMLElement | null {
    const root = this.hostRef.nativeElement;
    if (step.target) {
      const element = safeQuerySelector(root.ownerDocument, step.target);
      if (element instanceof HTMLElement) return element;
    }
    return targets[0] ?? null;
  }

  /**
   * @description Blocks page interaction except the whitelisted targets.
   * @summary The overlay captures pointer events for the whole viewport. Each
   * whitelisted target is marked and re-enabled, and an evenodd clip-path cuts a
   * hole over it so pointer events pass through to the underlying element without
   * disturbing the page's stacking contexts (router/Ionic safe).
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private applyInteractionBlock(overlay: HTMLElement, targets: HTMLElement[]): void {
    targets.forEach((target) => {
      if (!this.originalTargetStyles.has(target)) this.originalTargetStyles.set(target, target.style.pointerEvents);
      target.setAttribute(TUTORIAL_WHITELIST_ATTRIBUTE, 'true');
      target.style.pointerEvents = 'auto';
    });

    this.activeTargets = targets;
    this.updateOverlayClipPath(overlay, targets);
  }

  /**
   * @description Recomputes the overlay's evenodd holes from the given targets.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private updateOverlayClipPath(overlay: HTMLElement, targets: HTMLElement[]): void {
    const rects = targets
      .map((target) => target.getBoundingClientRect())
      .filter((rect) => rect.width > 0 && rect.height > 0);
    if (!rects.length) {
      overlay.style.clipPath = '';
      return;
    }
    const holes = rects
      .map(
        (rect) =>
          `${rect.left}px ${rect.top}px, ${rect.right}px ${rect.top}px, ${rect.right}px ${rect.bottom}px, ${rect.left}px ${rect.bottom}px, ${rect.left}px ${rect.top}px`
      )
      .join(', ');
    overlay.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${holes})`;
  }

  /**
   * @description Realigns overlay holes with the active targets after a scroll.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private updateInteractionBlock(): void {
    const overlay = this.overlayRef()?.nativeElement;
    if (!overlay) return;
    this.updateOverlayClipPath(overlay, this.activeTargets);
  }

  /**
   * @description Starts observing document scrolls for hole realignment.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private trackScroll(document: Document): void {
    if (this.scrollDocument === document) return;
    this.stopScrollTracking();
    this.scrollDocument = document;
    document.addEventListener('scroll', this.handleDocumentScroll, true);
  }

  /**
   * @description Stops observing document scrolls.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private stopScrollTracking(): void {
    if (!this.scrollDocument) return;
    this.scrollDocument.removeEventListener('scroll', this.handleDocumentScroll, true);
    this.scrollDocument = null;
  }

  /**
   * @description Restores the whitelisted targets' original styles.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private clearInteractionBlock(overlay: HTMLElement | undefined): void {
    if (overlay) overlay.style.clipPath = '';
    this.activeTargets = [];
    this.originalTargetStyles.forEach((pointerEvents, target) => {
      target.removeAttribute(TUTORIAL_WHITELIST_ATTRIBUTE);
      target.style.pointerEvents = pointerEvents;
    });
    this.originalTargetStyles.clear();
  }

  /**
   * @description Clears the applied focus and message strategies.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private clearStrategies(): void {
    this.actionDetector.disarm();
    const appliedFocus = this.appliedFocus;
    const appliedMessage = this.appliedMessage;
    this.appliedFocus = undefined;
    this.appliedMessage = undefined;
    let firstError: unknown;
    if (appliedFocus) {
      try {
        appliedFocus.strategy.clear(appliedFocus.context);
      } catch (error) {
        firstError = error;
      }
    }
    if (appliedMessage) {
      try {
        appliedMessage.strategy.clear(appliedMessage.context);
      } catch (error) {
        firstError = firstError ?? error;
      }
    }
    if (firstError !== undefined) throw firstError;
  }

  /**
   * @description Removes all tutorial visuals from the page.
   * @summary Best-effort teardown that always clears the blocking overlay, active
   * class and host placement even if a custom strategy throws during cleanup.
   * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.component
   */
  private teardown(): void {
    let strategyError: unknown;
    this.stopScrollTracking();
    try {
      this.clearStrategies();
    } catch (error) {
      strategyError = error;
    }
    try {
      this.clearInteractionBlock(this.overlayRef()?.nativeElement);
    } finally {
      const root = this.hostRef.nativeElement;
      root.classList.remove(TUTORIAL_ACTIVE_CLASS);
      if (this.hostPlaceholder) {
        if (this.hostPlaceholder.parentNode) this.hostPlaceholder.replaceWith(root);
        else root.remove();
        this.hostPlaceholder = null;
      }
    }
    if (strategyError !== undefined) throw strategyError;
  }

  /** Restores the opener only while it remains attached to the document. */
  private restoreFocus(): void {
    const opener = this.lastFocusedElement;
    this.lastFocusedElement = null;
    if (opener?.isConnected) opener.focus();
  }
}
