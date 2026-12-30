/**
 * @module lib/components/searchbar/searchbar.component
 * @description Searchbar component module.
 * @summary Exposes `DcfSearchbarComponent` providing a configurable search input with
 * debouncing, clear/cancel handling and optional global window events. Use this
 * component to add search UI across lists and pages.
 *
 * @link {@link DcfSearchbarComponent}
 */

/*
 * MIGRATION NOTES (from for-angular searchbar.component.ts / html / scss):
 *
 * 1. The upstream `modelName` input maps onto the base `name` input, and indexes resolve
 *    through `Model.defaultQueryAttributes(...)` exactly as upstream does (spec plan door 3,
 *    2026-09-22).
 * 2. Upstream `@Input()` properties are signal inputs here (repo-wide convention); `isVisible`
 *    is a writable model because the visibility handler reassigns it. `placeholder` (2026-09-22)
 *    deviates from upstream's defaulted `@Input()`: it is a plain optional consumer input, and
 *    the template renders the bound value through the ngx `TranslatePipe` (unless the inherited
 *    `translatable` input is `false`), falling back to the `translatedPlaceholder` signal fed by
 *    `ngOnInit`. The earlier sentinel-equality design could not distinguish a bound literal
 *    `'Search'` from the unset default.
 * 3. Upstream `@HostListener('window:toggleSearchbarVisibility')` becomes a `fromEvent`
 *    subscription with `takeUntilDestroyed()` in the constructor. The 125 ms focus deferral
 *    uses a `timer` subscription bound to `DestroyRef` instead of a bare `setTimeout`, and
 *    focuses the component's own visible input (no hidden ion-searchbar anymore).
 * 4. `autocomplete` and `type` are bound straight onto the visible native input, coalescing
 *    their possibly-undefined signal values with template defaults.
 * 5. Upstream inherited `indexes` from the repository directive chain; locally it is a plain
 *    component-local field (L-011) because the searchbar never queries a repository.
 * 6. The base `component` viewChild is redeclared with `{ read: ElementRef }`: the `#component`
 *    reference sits on an `ion-searchbar` component host, so the default read resolves to the
 *    Ionic wrapper instance and `.nativeElement` (needed by `search()` and `setFocus()`) would
 *    be `undefined`.
 */

import {
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Model } from '@decaf-ts/decorator-validation';
import type { AutocompleteTypes, PredefinedColors } from '@ionic/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { fromEvent, timer } from 'rxjs';
import { DcfBaseDirective } from '../../directives/base/base.directive';
import { Dynamic } from '../../engine/decorators';
import { getModelAndRepository } from '../../engine/helpers';
import { getWindow, windowEventEmitter } from '../../shared/helpers';
import type { InputFieldSize } from '../../shared/types';
import { DcfIconComponent } from '../icon/icon.component';
import type { DebounceReturnType, ISearchbarTheme } from './theme';
import { searchbarTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description Searchbar component for Angular applications.
 * @summary The SearchbarComponent provides a highly customizable search input field with comprehensive
 * options for appearance, behavior, and interaction patterns. It extends DcfBaseDirective to inherit
 * common functionality and implements OnInit for proper lifecycle management. This component features
 * debounced input handling, window event integration, visibility controls, and extensive styling options.
 * It's designed to be flexible and adaptable to different search requirements within modern web applications.
 *
 * @example
 * ```typescript
 * <ngx-decaf-searchbar
 *   [model]="User"
 *   (searchEvent)="handleSearch($event)">
 * </ngx-decaf-searchbar>
 * ```
 *
 * @class DcfSearchbarComponent
 * @extends {DcfBaseDirective}
 * @implements {OnInit}
 * @memberOf DcfSearchbarComponent
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-searchbar',
  templateUrl: './searchbar.component.html',
  styleUrl: './searchbar.component.scss',
  standalone: true,
  imports: [DcfIconComponent, TranslatePipe],
})
export class DcfSearchbarComponent extends DcfBaseDirective implements OnInit {
  /** @description Theme classes consumed by the search bar template. */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<ISearchbarTheme>>}
   */
  readonly theme = input<Partial<ISearchbarTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<ISearchbarTheme>}
   */
  protected readonly resolvedTheme = computed<ISearchbarTheme>(() =>
    mergeTheme<ISearchbarTheme>(searchbarTheme, this.theme())
  );

  /**
   * @description Reference to the component's own visible input element.
   * @summary Used by `setFocus`, the deferred visibility-toggle focus and the ⌘K/Ctrl+K
   * shortcut handler.
   * @type {Signal<ElementRef<HTMLInputElement> | undefined>}
   */
  readonly visibleInput = viewChild('visibleInput', { read: ElementRef });

  /**
   * @description The mode of the searchbar.
   * @summary Determines the visual style of the searchbar, either iOS or Material Design.
   * @type {"ios" | "md" | undefined}
   * @default "ios"
   */
  // @Input()
  // override mode: "ios" | "md" | undefined = "md";

  /**
   * @description The autocomplete attribute for the searchbar input.
   * @summary Specifies whether the browser should enable autocomplete for the input field.
   * This controls the browser's built-in autocomplete functionality, helping users by
   * suggesting previously entered values or common inputs. Setting to 'off' disables
   * this feature for privacy or security reasons.
   *
   * @type {InputSignal<AutocompleteTypes | undefined>}
   * @default "off"
   * @memberOf DcfSearchbarComponent
   */
  readonly autocomplete = input<AutocompleteTypes | undefined>('off');

  /**
   * @description The autocorrect attribute for the searchbar input.
   * @summary Controls whether the browser should enable autocorrect functionality for the input field.
   * When enabled, the browser will automatically correct spelling mistakes as the user types.
   * This is typically disabled for search fields to preserve the user's exact search terms.
   *
   * @type {InputSignal<'on' | 'off'>}
   * @default "off"
   * @memberOf DcfSearchbarComponent
   */
  readonly autocorrect = input<'on' | 'off'>('off');

  /**
   * @description Whether the searchbar should animate.
   * @summary Controls the animation behavior of the searchbar during appearance and disappearance transitions.
   * When enabled, the searchbar will use smooth animations for state changes, providing a more
   * polished user experience. This affects transitions like showing/hiding the component.
   *
   * @type {InputSignal<boolean>}
   * @default true
   * @memberOf DcfSearchbarComponent
   */
  readonly animated = input<boolean>(true);

  /**
   * @description The text for the cancel button.
   * @summary Specifies the localized text to be displayed on the cancel button of the searchbar.
   * This text appears when the cancel button is visible and provides users with a clear
   * indication of how to dismiss the search interface. The text can be customized for
   * different languages and cultural contexts.
   *
   * @type {InputSignal<string>}
   * @default "Cancel"
   * @memberOf DcfSearchbarComponent
   */
  readonly buttonCancelText = input<string>('Cancel');

  /**
   * @deprecated No longer applied anywhere: the clear button always renders the Tabler `x`
   * icon through `ngx-decaf-icon`. Kept for API compatibility only.
   * @description The icon to use for the clear button.
   * @summary Specifies the icon to be displayed for the clear button of the searchbar.
   * @type {InputSignal<string | undefined>}
   * @default undefined
   * @memberOf DcfSearchbarComponent
   */
  readonly clearIcon = input<string | undefined>(undefined);

  /**
   * @deprecated Ionic theming is gone with the hidden ion-searchbar; the shell is styled with
   * Tailwind. Kept for API compatibility only.
   * @description The color of the searchbar.
   * @summary Specifies the color theme to be applied to the searchbar.
   * @type {InputSignal<string | undefined>}
   * @default undefined
   * @memberOf DcfSearchbarComponent
   */
  readonly color = input<string | undefined>(undefined);

  /**
   * @description The amount of time, in milliseconds, to wait to trigger the `ionChange` event after each keystroke.
   * @summary Controls the debounce time for the search input to reduce the frequency of event emissions.
   * @type {InputSignal<number>}
   * @default 500
   * @memberOf DcfSearchbarComponent
   */
  readonly debounce = input<number>(500);

  /**
   * @description Whether the searchbar is disabled.
   * @summary Controls whether the searchbar is interactive or not.
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfSearchbarComponent
   */
  readonly disabled = input<boolean>(false);

  /**
   * @description A hint to the browser for which enter key to display.
   * @summary Specifies the type of action that will be performed when the enter key is pressed.
   * @type {InputSignal<'search' | 'enter' | 'done' | 'go' | 'next' | 'previous' | 'send' | undefined>}
   * @default "enter"
   * @memberOf DcfSearchbarComponent
   */
  readonly enterkeyhint = input<'search' | 'enter' | 'done' | 'go' | 'next' | 'previous' | 'send' | undefined>('enter');

  /**
   * @description The input mode for the searchbar.
   * @summary Specifies the type of data that might be entered by the user while editing the element or its contents.
   * @type {InputSignal<'text' | 'search' | 'none' | 'email' | 'tel' | 'url' | 'numeric' | 'decimal' | undefined>}
   * @default 'search'
   * @memberOf DcfSearchbarComponent
   */
  readonly inputmode = input<'text' | 'search' | 'none' | 'email' | 'tel' | 'url' | 'numeric' | 'decimal' | undefined>(
    'search'
  );

  /**
   * @description The placeholder for the searchbar input.
   * @summary Optional consumer override for the placeholder text displayed in the searchbar when
   * it's empty. When bound, the value drives both the input `placeholder` and its `aria-label`
   * and is translated through `TranslatePipe` unless the inherited `translatable` input is
   * `false`; a catalog key renders its translation and a literal without a matching key renders
   * unchanged (including the literal `'Search'`). When unbound, the template renders the
   * `translatedPlaceholder` signal instead: the translated `component.searchbar.search` catalog
   * key, or the translated `component.searchbar.search_by` key plus the searchable field labels
   * when a bound model resolves default query attributes (AC 2).
   *
   * @type {InputSignal<string | undefined>}
   * @default undefined
   * @memberOf DcfSearchbarComponent
   */
  readonly placeholder = input<string | undefined>(undefined);

  /**
   * @description The icon to use for the search button.
   * @summary Tabler icon name rendered on the left edge of the shell through `ngx-decaf-icon`;
   * a trailing `-outline` suffix is stripped (the sprite carries base names only), defaulting
   * to `search`.
   * @type {InputSignal<string | undefined>}
   * @default "search-outline"
   * @memberOf DcfSearchbarComponent
   */
  readonly searchIcon = input<string | undefined>('search-outline');

  /**
   * @description When to show the cancel button.
   * @summary Controls the visibility of the cancel button in different states of the searchbar.
   * @type {InputSignal<'always' | 'focus' | 'never'>}
   * @default "never"
   * @memberOf DcfSearchbarComponent
   */
  readonly showCancelButton = input<'always' | 'focus' | 'never'>('never');

  /**
   * @description Size of the search bar.
   * @summary Selects the shell height and the input font size from `theme.size`,
   * with the same values as the input field component.
   * @type {InputSignal<InputFieldSize>}
   * @default "default"
   */
  readonly size = input<InputFieldSize>('default');

  /**
   * @description Whether the search bar shows the keyboard-shortcut badge.
   * @summary Renders the `⌘ K` badge on the right edge of the shell, mirroring the TailAdmin
   * header search. When enabled, Ctrl+K / ⌘K focuses the input and selects its text; the badge
   * itself stays non-interactive. Off by default.
   * @type {InputSignal<boolean>}
   * @default false
   */
  readonly showShortcutBadge = input<boolean>(false);

  /**
   * @description When to show the clear button.
   * @summary Controls the visibility of the clear button in different states of the searchbar.
   * @type {InputSignal<'always' | 'focus' | 'never'>}
   * @default "focus"
   * @memberOf DcfSearchbarComponent
   */
  readonly showClearButton = input<'always' | 'focus' | 'never'>('focus');

  /**
   * @description Hides the clear button for good.
   * @summary `true` never renders the clear button, whatever the input text. `false` (default) keeps the
   * current rule: the button shows while the input has text.
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfSearchbarComponent
   */
  readonly disableClear = input<boolean>(false);

  /** @description Whether the clear button renders: not disabled by {@link disableClear} and the input has text. */
  protected readonly showClear = computed<boolean>(() => !this.disableClear() && this.inputValue().length > 0);

  /**
   * @description Whether to enable spellcheck on the searchbar input.
   * @summary Controls whether the browser's spellcheck feature is enabled for the searchbar input.
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfSearchbarComponent
   */
  readonly spellcheck = input<boolean>(false);

  /**
   * @description The type of input to use for the searchbar.
   * @summary Specifies the type of control to display for the searchbar input.
   * @type {InputSignal<'number' | 'text' | 'search' | 'email' | 'password' | 'tel' | 'url' | undefined>}
   * @default "search"
   * @memberOf DcfSearchbarComponent
   */
  readonly type = input<'number' | 'text' | 'search' | 'email' | 'password' | 'tel' | 'url' | undefined>('search');

  /**
   * @description The keys to use for querying.
   * @summary Specifies the keys to be used when performing a search query. Declared for API
   * parity: consumers drive querying, this component only emits values.
   * @type {InputSignal<string | string[]>}
   * @default "name"
   * @memberOf DcfSearchbarComponent
   */
  readonly queryKeys = input<string | string[]>('name');

  /**
   * @description Whether the searchbar is visible.
   * @summary Controls the visibility state of the searchbar component, flipped by the
   * `toggleSearchbarVisibility` window event.
   * @type {ModelSignal<boolean>}
   * @default false
   * @memberOf DcfSearchbarComponent
   */
  readonly isVisible = model<boolean>(false);

  /**
   * @description Whether to wrap the searchbar in a container.
   * @summary Declared for API parity with upstream, whose template never renders a wrapper.
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfSearchbarComponent
   */
  readonly wrapper = input<boolean>(false);

  /**
   * @description The color of the wrapper.
   * @summary Specifies the color theme to be applied to the wrapper container, if present.
   * @type {InputSignal<PredefinedColors>}
   * @default "primary"
   * @memberOf DcfSearchbarComponent
   */
  readonly wrapperColor = input<PredefinedColors>('primary');

  /**
   * @description Whether to emit events to the window.
   * @summary Controls whether search events should be emitted as window events.
   * @type {InputSignal<boolean>}
   * @default true
   * @memberOf DcfSearchbarComponent
   */
  readonly emitEventToWindow = input<boolean>(true);

  /**
   * @description The translated fallback placeholder.
   * @summary Fed during initialization: starts as the translated `component.searchbar.search`
   * catalog value, replaced by the translated `component.searchbar.search_by` phrase when a bound
   * model resolves default query attributes. Backs the `resolvedPlaceholder` computed.
   * @type {WritableSignal<string | undefined>}
   * @default undefined
   * @memberOf DcfSearchbarComponent
   */
  readonly translatedPlaceholder = signal<string | undefined>(undefined);

  /**
   * @description The placeholder value before the template's translation step.
   * @summary The consumer `placeholder` value as given when bound, otherwise the translated
   * fallback held by `translatedPlaceholder` (AC 2). The template renders the bound branch
   * through `TranslatePipe` unless the inherited `translatable` input is `false`.
   * @type {Signal<string | undefined>}
   * @memberOf DcfSearchbarComponent
   */
  readonly resolvedPlaceholder = computed<string | undefined>(() => this.placeholder() ?? this.translatedPlaceholder());

  /**
   * @description The icon name rendered by the left `ngx-decaf-icon`.
   * @summary Strips a trailing `-outline` (or `-sharp`/`-filled`) suffix from the `searchIcon`
   * input because the Tabler sprite carries base names only; falls back to `search`.
   * @type {Signal<string>}
   */
  readonly resolvedSearchIcon = computed<string>(
    () => (this.searchIcon() ?? 'search').replace(/-(outline|sharp|filled)$/, '') || 'search'
  );

  /**
   * @description Whether the cancel button is currently rendered.
   * @summary True when `showCancelButton` is `always`, or when the visible input has focus and
   * `showCancelButton` is `focus`.
   * @type {Signal<boolean>}
   */
  readonly showCancel = computed<boolean>(
    () => this.showCancelButton() === 'always' || (this.isFocused() && this.showCancelButton() === 'focus')
  );

  /**
   * @description Whether the visible input currently has focus.
   * @summary Tracked through `(focus)`/`(blur)` on the component's own input; drives the
   * `focus`-mode cancel button.
   * @type {WritableSignal<boolean>}
   */
  readonly isFocused = signal(false);

  /**
   * @description The searchable fields of the bound model.
   * @summary Resolved during initialization from `Model.defaultQueryAttributes` when a model name
   * or instance is available; drives the `search_by` placeholder. Component-local (L-011): the
   * searchbar never queries a repository.
   * @type {string[]}
   * @memberOf DcfSearchbarComponent
   */
  indexes: string[] = [];

  /**
   * @description The current value of the searchbar.
   * @summary Stores the current value of the searchbar input for internal state management and processing.
   * This property is used to track the search term throughout the component's lifecycle and
   * coordinate between different event handlers and methods.
   *
   * @type {string | undefined}
   * @memberOf DcfSearchbarComponent
   */
  currentValue: string | undefined;

  /**
   * @description The value rendered by the component's own visible input.
   * @summary Single source of truth for the visible input's display value and for `search()`.
   * @type {WritableSignal<string>}
   */
  readonly inputValue = signal('');

  /**
   * @description Pending debounce timer for the visible input.
   * @type {DebounceReturnType}
   */
  private debounceTimer: DebounceReturnType;

  /**
   * @description Event emitter for search events.
   * @summary Emits search events when the user interacts with the searchbar, providing a reactive
   * interface for parent components to respond to search actions. This event is triggered by
   * various user interactions including typing, clearing, and explicit search actions.
   *
   * @type {OutputEmitterRef<string | undefined>}
   * @memberOf DcfSearchbarComponent
   */
  searchEvent = output<string | undefined>();

  /**
   * @description Angular destroy reference for this component instance.
   * @summary Tears down the deferred focus subscription and cancels a pending debounce timer when
   * the component is destroyed, so a focus timer never touches a detached input element and no
   * debounced search event fires after teardown.
   * @type {DestroyRef}
   * @memberOf DcfSearchbarComponent
   */
  private readonly destroyRef: DestroyRef = inject(DestroyRef);

  /**
   * @description Optional ngx-translate backend for language-change reactivity.
   * @summary Its `onLangChange` stream drives placeholder re-resolution after a runtime
   * language switch; absent when the host runs without a translation provider.
   * @type {TranslateService | null}
   */
  private readonly ngxTranslate: TranslateService | null = inject(TranslateService, { optional: true });

  /**
   * @description Creates an instance of DcfSearchbarComponent.
   * @summary Initializes the SearchbarComponent with all necessary dependencies and configurations,
   * subscribes to the `toggleSearchbarVisibility` window event so every instance reacts to the
   * global visibility toggle, mirrors a bound inherited `value` string into the visible input
   * without emitting, and focuses the input on Ctrl/Cmd+K when `showShortcutBadge` is enabled.
   * On destroy it cancels a pending debounce timer so no debounced search event fires after
   * teardown.
   *
   * @memberOf DcfSearchbarComponent
   */
  constructor() {
    super();
    // Mirrors a programmatically bound inherited `value` into the visible input
    // without emitting: hosts clear or restore the text across view switches.
    // Only changes of `value` re-run this effect (the displayed text is read
    // untracked), so user typing is never treated as a programmatic reset while
    // the debounced emission of the previous keystroke is pending.
    effect(() => {
      const value = this.value();
      if (typeof value !== 'string') return;
      if (value === untracked(() => this.inputValue())) return;
      untracked(() => {
        if (this.debounceTimer) clearTimeout(this.debounceTimer);
        this.debounceTimer = undefined;
        this.inputValue.set(value);
        this.currentValue = value.length ? value : undefined;
      });
    });
    fromEvent<CustomEvent>((getWindow() ?? globalThis) as unknown as EventTarget, 'toggleSearchbarVisibility')
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.handleToggleVisibility());
    fromEvent<KeyboardEvent>(typeof window !== 'undefined' ? window : globalThis, 'keydown')
      .pipe(takeUntilDestroyed())
      .subscribe((event) => {
        if (!this.showShortcutBadge()) return;
        if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
        event.preventDefault();
        this.setFocus();
      });
    this.destroyRef.onDestroy(() => {
      if (this.debounceTimer) clearTimeout(this.debounceTimer);
      this.debounceTimer = undefined;
    });
  }

  /**
   * @description Initializes the component after Angular first displays the data-bound properties.
   * @summary Translates the fallback placeholder (the `resolvedPlaceholder` computed only uses it
   * while no consumer placeholder is bound), then resolves the searchable default query attributes
   * of the bound model: when attributes exist, the fallback becomes the translated
   * `component.searchbar.search_by` phrase with `{0}` set to the comma-joined field labels.
   *
   * @return {Promise<void>} Resolves after the placeholder is resolved.
   *
   * @memberOf DcfSearchbarComponent
   */
  async ngOnInit(): Promise<void> {
    this.getLocale();
    if (this.name()) {
      const repo = getModelAndRepository(this.name());
      if (repo) {
        this.indexes = Model.defaultQueryAttributes(repo.model);
      }
    }
    if (!this.indexes.length && this.model()) {
      this.indexes = Model.defaultQueryAttributes(this.model() as Model);
    }
    await this.resolvePlaceholder();
    // Re-resolve the placeholder when the active language changes, so the searchbar
    // reacts to runtime language switches instead of freezing the bootstrap phrase.
    this.ngxTranslate?.onLangChange
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => void this.resolvePlaceholder());
  }

  /**
   * @description Resolves the translated placeholder from the current language catalog.
   * @summary Falls back to the translated `component.searchbar.search` phrase, replaced by the
   * translated `component.searchbar.search_by` phrase with `{0}` set to the comma-joined field
   * labels when searchable attributes are available.
   * @return {Promise<void>} Resolves after the placeholder signal is updated.
   * @memberOf DcfSearchbarComponent
   */
  private async resolvePlaceholder(): Promise<void> {
    this.translatedPlaceholder.set((await this.translate(`component.searchbar.search`)) as string);
    if (this.indexes.length) {
      let fields = '';
      for (const index of this.indexes) {
        let label = this.locale();
        if (!label?.includes(index)) {
          label = `${this.locale()}.${index}.label`;
        }
        label = (await this.translate(label)) as string;
        const phrase = !label || label.includes('.') ? index : label;
        fields = fields ? `${fields}, ${phrase}` : `${phrase}`;
      }
      this.translatedPlaceholder.set(
        (await this.translate(`component.searchbar.search_by`, { '0': fields })) as string
      );
      if (this.isModalChild()) {
        this.changeDetectorRef.detectChanges();
      }
    }
  }

  /**
   * @description Focuses the component's own visible input.
   * @summary Public equivalent of the removed ion-searchbar `setFocus` Stencil method: focuses
   * the visible input and selects its current text.
   * @return {void}
   * @memberOf DcfSearchbarComponent
   */
  setFocus(): void {
    const input = this.visibleInput()?.nativeElement;
    if (!input) return;
    input.focus();
    input.select();
  }

  /**
   * @description Handles the visibility toggle of the searchbar component.
   * @summary Reacts to the global `toggleSearchbarVisibility` window event to toggle the visibility
   * state of the searchbar. When the searchbar becomes visible, it automatically focuses on the
   * visible input field after a brief delay (125 ms) to ensure smooth animation completion.
   *
   * @return {void}
   *
   * @mermaid
   * sequenceDiagram
   *   participant W as Window
   *   participant S as SearchbarComponent
   *   participant I as Visible Input
   *
   *   W->>S: toggleSearchbarVisibility event
   *   S->>S: Toggle isVisible state
   *   alt isVisible is true AND input exists
   *     S->>S: timer(125ms)
   *     S->>I: focus() + select()
   *   end
   *
   * @memberOf DcfSearchbarComponent
   */
  handleToggleVisibility(): void {
    this.isVisible.set(!this.isVisible());
    if (this.isVisible() && this.visibleInput()) {
      timer(125)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => this.setFocus());
    }
  }

  /**
   * @description Triggers a manual search event with the current searchbar value.
   * @summary Reads the visible input's value and emits it as a search event. This method
   * provides a programmatic way to trigger search functionality, useful for external components
   * or keyboard shortcuts that need to execute search without user interaction with the
   * searchbar itself.
   *
   * @return {void}
   * @memberOf DcfSearchbarComponent
   */
  search(): void {
    const value = this.inputValue().length ? this.inputValue() : undefined;
    this.currentValue = value;
    this.emitEvent(value);
  }

  /**
   * @description Handles clearing of the searchbar input field.
   * @summary Emits an undefined value as a search event when the searchbar is cleared by the user.
   * This method is typically triggered when the user clicks the clear button or uses other
   * clear mechanisms, signaling that the search should be reset or cleared.
   *
   * @return {void}
   * @memberOf DcfSearchbarComponent
   */
  handleClear(): void {
    this.currentValue = undefined;
    this.inputValue.set('');
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.emitEvent(this.currentValue);
  }

  /**
   * @description Handles the cancel button click.
   * @summary Clears the input (emitting `undefined` through {@link handleClear}) and blurs the
   * visible input, which also hides the `focus`-mode cancel button.
   *
   * @return {void}
   * @memberOf DcfSearchbarComponent
   */
  handleCancel(): void {
    this.handleClear();
    this.visibleInput()?.nativeElement.blur();
  }

  /**
   * @description Handles input events from the component's own visible input.
   * @summary Keeps the display value in sync immediately and honors the `debounce` contract for
   * the emitted search event — the hidden ion-searchbar no longer performs the debouncing since
   * the visible input is component-owned.
   * @param {Event} event - The native input event from the visible input.
   * @return {void}
   * @memberOf DcfSearchbarComponent
   */
  handleNativeInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value;
    const value = raw.length ? raw : undefined;
    this.inputValue.set(raw);

    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    // window.setTimeout pins the DOM overload: the bare global resolves to Node's
    // `Timeout` under the spec tsconfig, which does not fit the browser-number contract.
    this.debounceTimer = window.setTimeout(() => {
      if (value === this.currentValue) return;
      this.currentValue = value ?? undefined;
      this.emitEvent(this.currentValue);
    }, this.debounce());
  }

  /**
   * @description Emits search events through multiple channels.
   * @summary Orchestrates the emission of search events both as component output events and optionally
   * as global window events. This dual-channel approach enables both direct parent-child communication
   * and application-wide event broadcasting, supporting flexible integration patterns and loose coupling
   * between components that need to respond to search actions.
   *
   * @param {string | undefined} value - The search value to emit across all configured channels
   * @return {void}
   *
   * @mermaid
   * sequenceDiagram
   *   participant S as SearchbarComponent
   *   participant P as Parent Component
   *   participant W as Window Event System
   *
   *   S->>S: emitEvent(value)
   *   S->>P: searchEvent.emit(value)
   *   alt emitEventToWindow is true
   *     S->>W: windowEventEmitter('searchbarEvent', {value})
   *   end
   *
   * @memberOf DcfSearchbarComponent
   */
  emitEvent(value: string | undefined): void {
    this.searchEvent.emit(value);
    if (this.emitEventToWindow()) windowEventEmitter('searchbarEvent', { value: value });
  }

  /**
   * @description Prevents default behavior of DOM events.
   * @summary Utility method to prevent unwanted default actions on DOM events, such as form submissions
   * or navigation triggers. This is commonly used in event handlers where the default browser behavior
   * would interfere with the component's custom logic or user experience design.
   *
   * @param {Event} event - The DOM event whose default behavior should be prevented
   * @return {void}
   * @memberOf DcfSearchbarComponent
   */
  preventChange(event: Event): void {
    event.preventDefault();
  }
}
