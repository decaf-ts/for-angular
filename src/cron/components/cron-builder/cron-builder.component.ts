/**
 * @module cron/components/cron-builder/cron-builder.component
 * @description Visual cron expression builder component module.
 * @summary Exposes {@link DcfCronBuilderComponent}, a standalone editor that assembles standard
 * five-field cron expressions from quick presets or raw fields, optionally accumulating several
 * semicolon-separated expressions and loading `cronstrue/i18n` only when a description is needed.
 *
 * @link {@link DcfCronBuilderComponent}
 */

import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  OnInit,
  output,
  PendingTasks,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { UIFunctionLike } from '@decaf-ts/ui-decorators';
import { FormBuilder, FormControl } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { shareReplay } from 'rxjs';
import {
  AngularEngineKeys,
  DcfButtonComponent,
  DcfIconComponent,
  DcfMultiSelectComponent,
  DcfSelectComponent,
  Dynamic,
  NgxMediaService,
  copyToClipboard,
  generateRandomValue,
  isNumber,
} from '@decaf-ts/for-angular';
import type { IDecafComponent, SelectOption } from '@decaf-ts/for-angular';
import { collapseHalfStep, expandHalfStep } from './half-hour-step';
import type { CronFieldKey, ICronBuilderTheme } from './theme';
import { CRON_FIELD_KEYS, DEFAULT_CRON, DEFAULT_FIELD_VALUES, cronBuilderTheme, parseIntervalValue } from './theme';

/**
 * @description Standalone visual cron expression builder.
 * @summary Renders quick presets (every N minutes, stepped hour, daily-at hour, weekday
 * selection and monthly), the five raw cron fields and a result block carrying the current
 * expression, a copy-to-clipboard action and an optional natural-language description. With
 * `multiple` enabled the builder accumulates every confirmed expression into a semicolon-joined
 * value. Locale descriptions load on demand. Implements {@link IDecafComponent} for the shared
 * styling contract and syncs the dark palette class through {@link NgxMediaService}.
 *
 * @class DcfCronBuilderComponent
 * @implements {IDecafComponent}
 * @implements {OnInit}
 * @memberOf module:lib/components/cron-builder/cron-builder.component
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-cron-builder',
  standalone: true,
  imports: [NgClass, TranslatePipe, DcfButtonComponent, DcfIconComponent, DcfMultiSelectComponent, DcfSelectComponent],
  templateUrl: './cron-builder.component.html',
  styleUrl: './cron-builder.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DcfCronBuilderComponent implements IDecafComponent, OnInit {
  /**
   * @description Template class slots of the cron builder component.
   * @summary Carries the theme map consumed by the template.
   *
   * @type {ICronBuilderTheme}
   * @memberOf DcfCronBuilderComponent
   */
  protected readonly theme: ICronBuilderTheme = cronBuilderTheme;
  protected readonly String = String;

  /**
   * @description Default cron expression restored by {@link resetFields}.
   */
  protected readonly defaultCron = DEFAULT_CRON;

  /**
   * @description Ordered list of the raw cron field identifiers.
   * @summary Exposed for the `fields` input default.
   */
  protected readonly cronFieldKeys = CRON_FIELD_KEYS;

  /**
   * @description Additional CSS class names supplied by the caller.
   * @summary Mirrors the {@link DcfBaseDirective.className} input so caller-provided classes keep
   * the same name everywhere.
   */
  readonly className = input<string>('');

  /**
   * @description Stable identifier for this builder instance.
   * @summary Mirrors the {@link DcfBaseDirective.uid} input; seeds the raw-field input ids so two
   * builders on one page never collide.
   */
  readonly uid = input<string>(`dcf-cron-builder-${generateRandomValue(8, true)}`);

  /**
   * @description Current locale identifier for the component.
   * @summary Mirrors the {@link DcfBaseDirective.locale} model so locale state keeps the same name
   * everywhere. The description locale itself still resolves from the active translation language.
   */
  readonly locale = model<string>('');

  /**
   * @description Whether the component is refreshing its data.
   * @summary Mirrors the {@link DcfBaseDirective.refreshing} model so loading state keeps the
   * same name everywhere; the builder is presentation-only and never sets it itself.
   */
  readonly refreshing = model<boolean>(false);

  /**
   * @description Controls whether the builder follows the color scheme applied by the media service.
   * @summary Enables or disables the effect that syncs the dark palette class onto the host,
   * matching the `enableDarkMode` input of `NgxBaseDirective`.
   */
  readonly enableDarkMode = input<boolean>(true);

  /**
   * @description Optional explicit reactive control mirror for the generated cron value.
   * @summary When provided, every internal change is written straight into this control.
   */
  readonly formControl = input<FormControl<string> | undefined>(undefined);

  /**
   * @description Emitted with the generated cron expression after every internal change.
   */
  readonly changeEvent = output<string>();

  /** @description Handler callbacks written by the rendering engine for model-driven rendering. */
  readonly handlers = model<Record<string, UIFunctionLike>>({});

  /** @description Event callbacks written by the rendering engine for model-driven rendering. */
  readonly events = model<Record<string, UIFunctionLike>>({});

  /**
   * @description Initial cron expression parsed into the raw fields.
   * @summary Semicolon-joined expressions accumulate when {@link multiple} is enabled.
   */
  readonly cron = input<string>(DEFAULT_CRON);

  /**
   * @description Optional label rendered by the read-only view.
   */
  readonly label = input<string>('');

  /**
   * @description Renders the read-only view instead of the editor.
   */
  readonly isReadOnlyOperation = input<boolean>(false);

  /**
   * @description Raw cron fields rendered by the builder.
   * @summary Defaults to all five fields, in cron order.
   */
  readonly fields = input<CronFieldKey[]>(CRON_FIELD_KEYS);

  /**
   * @description Two-way bindable model holding the generated cron value.
   */
  readonly value = model<string>(DEFAULT_CRON);

  /**
   * @description Whether the generated schedule is described in natural language.
   * @summary When true the result block renders a `cronstrue` description in the active language.
   */
  readonly describeCron = input<boolean>(true);

  /**
   * @description Disables every control of the builder.
   */
  readonly disabled = input<boolean>(false);

  /**
   * @description Hides the interval presets (every-minutes and stepped hour).
   */
  readonly hideDaily = input<boolean>(false);

  /**
   * @description Hides the interval presets (every-minutes and stepped hour).
   */
  readonly hideInterval = input<boolean>(false);

  /**
   * @description Hides the weekdays preset.
   */
  readonly hideWeekly = input<boolean>(false);

  /**
   * @description Enables the accumulate-another-expression workflow.
   * @summary When true the builder lists confirmed expressions and joins them with `;`.
   */
  readonly multiple = input<boolean>(false);

  /**
   * @description Hides the five raw cron fields.
   * @summary Leaves only the presets and the resulting expression.
   */
  readonly hideFields = input<boolean>(false);

  /**
   * @description Intake-schedule layout.
   * @summary Renders only "at hour", "every N hours" and "every N days", without the presets
   * title and the inner frame.
   */
  readonly compact = input<boolean>(false);

  /**
   * @description Two-way bindable model holding the rendered schedule text.
   * @summary Holds the raw expression when {@link describeCron} is off and the human-readable
   * description otherwise; accumulated-chip descriptions stay raw until the lazy locale module
   * loads.
   */
  readonly displayedSchedule = model<string>('');

  /**
   * @description Weekday options rendered by the weekdays preset.
   * @summary Label keys resolve through `date.weekdays.*`; values are cron day-of-week numbers.
   */
  readonly weekdays: SelectOption[] = [
    { text: 'date.weekdays.sunday', value: '0' },
    { text: 'date.weekdays.monday', value: '1' },
    { text: 'date.weekdays.tuesday', value: '2' },
    { text: 'date.weekdays.wednesday', value: '3' },
    { text: 'date.weekdays.thursday', value: '4' },
    { text: 'date.weekdays.friday', value: '5' },
    { text: 'date.weekdays.saturday', value: '6' },
  ];

  /**
   * @description Hour options rendered by the daily-at preset.
   * @summary One option per hour of the day, labeled `HH:00`.
   */
  readonly hourOptions: SelectOption[] = Array.from({ length: 24 }, (_, index) => ({
    text: String(index).padStart(2, '0') + ':00',
    value: String(index),
  }));

  /**
   * @description Numeric value backing the every-minutes preset input.
   * @summary Initialized from the default cron minute field; `*` falls back to `0`.
   */
  everyMinutesValue: number = parseIntervalValue(DEFAULT_FIELD_VALUES.minute);

  /**
   * @description Numeric value backing the daily-at preset hour.
   * @summary Initialized from the default cron hour field.
   */
  dailyAtHourValue: number = parseIntervalValue(DEFAULT_FIELD_VALUES.hour);

  /**
   * @description Mirror of the internal form field values for template reads.
   * @summary Reactive-form values read through methods are invisible to zoneless change
   * detection, so every form change publishes a fresh snapshot here.
   */
  protected readonly fieldValues = signal<Record<CronFieldKey, string>>({ ...DEFAULT_FIELD_VALUES });

  /**
   * @description Accumulated (already confirmed) cron expressions.
   * @summary Populated by the accumulate workflow when {@link multiple} is enabled.
   */
  readonly accumulatedCrons = signal<string[]>([]);

  /**
   * @description Whether the copy-to-clipboard action just succeeded.
   * @summary Reset shortly after the copy so the button label can flash.
   */
  readonly copied = signal(false);

  /**
   * @description The cron expression assembled from the current raw fields.
   * @summary Semicolon-joined accumulation is handled by {@link setValue}; this is the bare
   * expression for the field grid as it stands.
   */
  readonly currentCron = computed<string>(() =>
    // no time means no schedule: filling it with `*` would run every minute or hour
    !this.fieldValues().minute && !this.fieldValues().hour
      ? ''
      : expandHalfStep(CRON_FIELD_KEYS.map((key) => this.fieldValues()[key] || '*').join(' '))
  );

  /**
   * @description Resolved composite CSS class string for the component host content.
   * @summary Joins the shared root slot, the disabled treatment and the caller-supplied classes.
   */
  get elementClass(): string {
    const state = !this.isReadOnlyOperation() && this.disabled() ? cronBuilderTheme.rootDisabled : '';
    return `${cronBuilderTheme.root} ${state} ${this.className()}`.trim();
  }

  /** Set while the bound value is `''` and no field was touched yet. */
  private blank = false;

  /**
   * @description Builder factory for the internal raw-fields form.
   */
  private readonly formBuilder = inject(FormBuilder);

  /**
   * @description Internal raw-fields form.
   * @summary Kept out of the template on purpose: the template reads the {@link fieldValues}
   * signal instead so zoneless change detection sees every change.
   */
  private readonly form = this.formBuilder.group({
    minute: this.formBuilder.nonNullable.control<string>(DEFAULT_FIELD_VALUES.minute),
    hour: this.formBuilder.nonNullable.control<string>(DEFAULT_FIELD_VALUES.hour),
    day: this.formBuilder.nonNullable.control<string>(DEFAULT_FIELD_VALUES.day),
    month: this.formBuilder.nonNullable.control<string>(DEFAULT_FIELD_VALUES.month),
    weekday: this.formBuilder.nonNullable.control<string>(DEFAULT_FIELD_VALUES.weekday),
  });

  /**
   * @description Translation service used to react to language changes.
   * @summary Re-describes the schedule when the active language changes.
   */
  private readonly translateService = inject(TranslateService);

  /**
   * @description Host element reference used for dark palette class synchronization.
   */
  private readonly elementRef = inject(ElementRef);

  /**
   * @description Media service used to observe the active color scheme.
   */
  private readonly mediaService = inject(NgxMediaService);

  /**
   * @description Destroy reference consumed by the constructor streams.
   */
  private readonly destroyRef = inject(DestroyRef);

  /** @description Keeps pending cron descriptions visible to Angular stability tracking. */
  private readonly pendingTasks = inject(PendingTasks);

  /** @description Loaded locale module; template reads trigger a render when it arrives. */
  private readonly cronstrueModule = signal<typeof import('cronstrue/i18n') | undefined>(undefined);

  /** @description Shared in-flight import; cleared after rejection so a later request can retry. */
  private cronstruePromise?: Promise<typeof import('cronstrue/i18n')>;

  private scheduleRequestId = 0;

  constructor() {
    effect(() => {
      const enabled = this.enableDarkMode();
      const isDark = enabled && this.mediaService.isDarkModeSignal();
      untracked(() => this.mediaService.toggleClass(this.elementRef, AngularEngineKeys.DARK_PALETTE_CLASS, isDark));
    });

    effect(() => {
      this.setDisabledState(this.disabled());
    });

    this.form.valueChanges.pipe(takeUntilDestroyed(), shareReplay({ bufferSize: 1, refCount: true })).subscribe(() => {
      this.publishSnapshot();
      this.setValue();
    });

    this.translateService.onLangChange
      .pipe(takeUntilDestroyed(), shareReplay({ bufferSize: 1, refCount: true }))
      .subscribe(() => void this.refresh());
  }

  /**
   * @description Parses the initial value into the raw fields and renders the first description.
   * @return {Promise<void>}
   */
  async ngOnInit(): Promise<void> {
    this.parseInitialValue();
    this.setDisabledState(this.disabled());
    await this.refresh();
  }

  /**
   * @description Reads the current raw value of one cron field.
   * @param {CronFieldKey} key - Field identifier.
   * @return {string} The raw field value.
   */
  getFieldValue(key: CronFieldKey): string {
    return String(this.form.controls[key].value);
  }

  /**
   * @description Writes a raw value into one cron field.
   * @summary Blank values normalize back to `*`.
   * @param {CronFieldKey} key - Field identifier.
   * @param {string} value - Raw value to set.
   * @return {void}
   */
  setFieldValue(key: CronFieldKey, value: string): void {
    this.form.controls[key].setValue(value.trim() || '*');
  }

  /**
   * @description Increments a minute/hour preset field from its chevron control.
   * @summary `*` sits one step below `0`; the maximum is `59` for minutes and `23` for hours.
   * @param {CronFieldKey} key - Preset field identifier; only `hour` and `minute` are stepped.
   * @param {boolean} [every] - Whether the field carries a `step / N` step value.
   * @return {void}
   */
  incrementTime(key: CronFieldKey, every = false): void {
    const max = key === 'hour' ? 23 : 59;
    const base = this.toBase(this.getFieldValue(key));
    const next = Math.min(max, base + 1);
    this.patchValue(key, every, this.fromBase(next));
  }

  /**
   * @description Decrements a minute/hour preset field from its chevron control.
   * @summary Stops at `*` (one step below `0`).
   * @param {CronFieldKey} key - Preset field identifier; only `hour` and `minute` are stepped.
   * @param {boolean} [every] - Whether the field carries a `step / N` step value.
   * @return {void}
   */
  decrementTime(key: CronFieldKey, every = false): void {
    const base = this.toBase(this.getFieldValue(key));
    const next = Math.max(-1, base - 1);
    this.patchValue(key, every, this.fromBase(next));
  }

  /**
   * @description Reads the numeric base of a raw field value.
   * @summary Digits-only base: `*`, `step / N` or `''` all parse to `-1`, the slot just below `0`.
   * @param {string} current - Raw field value.
   * @return {number} The numeric base.
   */
  private toBase(current: string): number {
    // a half-hour step (`*/2.5`) keeps its decimal; every other value is digits only
    const half = current.match(/^\*\/(\d+\.5)$/);
    if (half) return Number(half[1]);
    const digits = current.replace(/\D/g, '');
    return digits === '' ? -1 : Number(digits);
  }

  /**
   * @description Formats a numeric base back into a raw field value.
   * @param {number} value - Numeric base.
   * @return {string} `*` for values below `0`, the literal number otherwise.
   */
  private fromBase(value: number): string {
    return value < 0 ? '*' : String(value);
  }

  /**
   * @description Whether a raw field currently carries a `step / N` step value.
   * @param {CronFieldKey} key - Field identifier.
   * @return {boolean} True when the field value starts with `step /`.
   */
  isEvery(key: CronFieldKey): boolean {
    return this.fieldValues()[key].startsWith('*/');
  }

  /**
   * @description The N of an `every N` field.
   * @param {CronFieldKey} key - Field identifier.
   * @return {string} The step, or `''` when the field is not an interval.
   */
  stepValue(key: CronFieldKey): string {
    return this.isEvery(key) ? this.fieldValues()[key].slice(2) : '';
  }

  /**
   * @description The hour of an `at HH:00` schedule.
   * @return {string | null} The hour, or `null` so the preset select shows nothing.
   */
  atValue(): string | null {
    const { minute, hour } = this.fieldValues();
    return minute === '0' && /^\d+$/.test(hour) ? hour : null;
  }

  /**
   * @description Sets the intake hour.
   * @summary The compact layout keeps the day, month and weekday already chosen.
   * @param {string | number} hour - Hour of the day.
   * @return {void}
   */
  applyAt(hour: string | number): void {
    if (!this.compact()) return this.applyDailyAt(Number(hour));
    this.patchFields({ minute: '0', hour: String(hour) });
  }

  /**
   * @description Removes the intake hour.
   * @summary A cron without a time would mean "every hour", so the value stays empty until a
   * time is chosen again; a day step stays on screen to be combined with it.
   * @return {void}
   */
  clearAt(): void {
    const keepDays = this.isEvery('day');
    this.form.patchValue(
      { minute: '', hour: '', ...(!keepDays && { day: '', month: '', weekday: '' }) },
      { emitEvent: false }
    );
    this.publishSnapshot();
    this.setValue();
  }

  /**
   * @description Applies `every N minutes`, `every N hours` (half hours allowed) or `every N days`.
   * @summary Empty or zero input keeps the current schedule.
   * @param {CronFieldKey} key - Field identifier (`minute`, `hour` or `day`).
   * @param {string | number} raw - Typed or stepped value.
   * @return {void}
   */
  applyStep(key: CronFieldKey, raw: string | number): void {
    const typed = Number.parseFloat(String(raw).replace(',', '.')) || 0;
    const step =
      key === 'hour' ? Math.min(Math.round(typed * 2) / 2, 23.5) : Math.min(Math.trunc(typed), key === 'day' ? 31 : 59);
    if (step <= 0) return;
    if (key === 'minute') return this.applyEveryMinutes(step);
    // day-of-month and weekday together mean "either one" in cron, so a day step clears the weekday
    this.patchFields(
      key === 'day' ? { ...this.timeFallback(), day: `*/${step}`, weekday: '*' } : { minute: '0', hour: `*/${step}` }
    );
  }

  /**
   * @description Switches a field between a fixed value and the `step / N` form.
   * @summary Numeric values from `1` only; a fixed hour has no half, so leaving the interval form
   * keeps the whole hours.
   * @param {CronFieldKey} key - Field identifier.
   * @return {void}
   */
  toggleEvery(key: CronFieldKey): void {
    if (this.isEvery(key)) return this.patchValue(key, false, String(Math.trunc(Number(this.stepValue(key)))));
    if (key === 'day' && !this.getFieldValue('hour')) this.patchFields(this.timeFallback());
    const value = this.getFieldValue(key);
    if (isNumber(value) && Number(value) >= 1) this.patchValue(key, true, value);
  }

  /**
   * @description Default time for a day step chosen without one.
   * @return {Record<string, string>} Minute and hour defaults, or `{}` when an hour is set.
   */
  private timeFallback(): Record<string, string> {
    if (this.getFieldValue('hour')) return {};
    const [minute, hour] = DEFAULT_CRON.split(' ');
    return { minute, hour };
  }

  /**
   * @description Writes a raw field value, optionally as a `step / N` step.
   * @summary Non-step values are stripped down to digits; a step value greater than `0` becomes
   * `step / N` while `*` and `0` stay literal.
   * @param {CronFieldKey} key - Field identifier.
   * @param {boolean} [every] - Whether the value is a step value.
   * @param {string} value - Raw value to normalize and set.
   * @return {void}
   */
  patchValue(key: CronFieldKey, every: boolean = false, value: string): void {
    if (!every && value !== '*') {
      value = value.replace(/\D/g, '');
    }
    value = !['*', '0', 0].includes(value) && every ? `*/${value}` : String(value);
    this.form.patchValue({ [key]: value });
  }

  /**
   * @description Applies the every-N-minutes preset, overwriting all fields.
   * @param {number} minutes - Interval in minutes; `NaN` falls back to `0`.
   * @return {void}
   */
  applyEveryMinutes(minutes: number): void {
    const value = Number.isNaN(minutes) ? 0 : minutes;
    this.everyMinutesValue = value;
    this.patchFields({ minute: `*/${value}`, hour: '*', day: '*', month: '*', weekday: '*' });
  }

  /**
   * @description Applies the daily-at-hour preset, overwriting all fields.
   * @param {number} hour - Hour of the day.
   * @return {void}
   */
  applyDailyAt(hour: number): void {
    this.dailyAtHourValue = hour;
    this.patchFields({ minute: '0', hour: `${hour}`, day: '*', month: '*', weekday: '*' });
  }

  /**
   * @description Applies a preset selection coming from a multi-value control.
   * @summary The `all` marker normalizes the field back to `*`; other values join with commas.
   * @param {Array} value - Selected values, possibly carrying the `all` marker.
   * @param {CronFieldKey} key - Target field identifier.
   * @return {void}
   */
  handleSelectionPreset(value: (string | number)[], key: CronFieldKey): void {
    if (value.length === 1 && value.includes('all')) {
      this.setFieldValue(key, '*');
      return;
    }
    this.setFieldValue(key, value.map((v) => String(v)).join(','));
  }

  /**
   * @description Applies the daily-at select change.
   * @param {{ value: string | number }} event - Change detail carrying the selected hour.
   * @return {void}
   */
  handleDailyAtPreset(event: { value?: string | number | (string | number)[] | null }): void {
    const raw = Array.isArray(event.value) ? event.value[0] : event.value;
    this.applyAt(Number(raw ?? 0));
  }

  /**
   * @description Applies the monthly preset, overwriting all fields.
   * @summary Runs at 00:00 on day 1 of every month.
   * @return {void}
   */
  applyMonthly(): void {
    this.patchFields({ minute: '0', hour: '0', day: '1', month: '*', weekday: '*' });
  }

  /**
   * @description Whether a quick preset is hidden by its hide input.
   * @param {'minutes' | 'hour' | 'daily' | 'weekdays' | 'monthly'} preset - Preset identifier.
   * @return {boolean} True when hidden.
   */
  isPresetHidden(preset: 'minutes' | 'hour' | 'daily' | 'weekdays' | 'monthly'): boolean {
    if (preset === 'minutes' || preset === 'hour') return this.hideInterval();
    if (preset === 'daily') return this.hideDaily();
    if (preset === 'weekdays') return this.hideWeekly();
    return false;
  }

  /**
   * @description Copies the current expression to the clipboard and flashes the copied state.
   * @return {Promise<void>}
   */
  async handleCopyToClipBoard(): Promise<void> {
    try {
      await copyToClipboard(this.currentCron());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    } catch (error: unknown) {
      console.error((error as Error)?.message || String(error));
    }
  }

  /**
   * @description Accumulates the current expression and resets the field grid.
   * @summary No-op when {@link multiple} is off, when disabled or when the expression is already
   * accumulated.
   * @return {void}
   */
  handleAddAnother(): void {
    if (!this.multiple() || this.disabled()) return;

    const cron = this.currentCron();
    if (!cron || this.accumulatedCrons().includes(cron)) return;

    this.accumulatedCrons.set([...this.accumulatedCrons(), cron]);
    this.resetFields();
    this.setValue();
  }

  /**
   * @description Removes one accumulated expression by index.
   * @param {number} index - Index of the expression to remove.
   * @return {void}
   */
  handleRemoveAccumulated(index: number): void {
    this.accumulatedCrons.set(this.accumulatedCrons().filter((_, current) => current !== index));
    this.setValue();
  }

  /**
   * @description Describes one accumulated expression in natural language.
   * @summary Starts the lazy locale-module load when needed; returns the raw expression until it
   * resolves, then the module signal causes the template to render the description.
   * @param {string} cron - Raw expression to describe.
   * @return {string} The human-readable description, or the raw expression when parsing fails.
   */
  describeAccumulatedCron(cron: string): string {
    const cronstrue = this.cronstrueModule();
    if (!cronstrue) {
      void this.loadCronstrue().catch(() => undefined);
      return cron;
    }

    try {
      return cronstrue.default.toString(cron, {
        locale: this.resolveLocale(),
        throwExceptionOnParseError: false,
        use24HourTimeFormat: true,
      });
    } catch {
      return cron;
    }
  }

  /**
   * @description Describes the stored value, including `;`-separated expressions, for the read-only view.
   * @return {string} The human-readable description of every expression, joined by `; `.
   */
  describeValue(): string {
    return this.value()
      .split(';')
      .map((expression) => expression.trim())
      .filter(Boolean)
      .map((expression) => this.describeAccumulatedCron(expression))
      .join('; ');
  }

  /**
   * @description Publishes the raw form value into the template snapshot signal.
   * @return {void}
   */
  private publishSnapshot(): void {
    this.fieldValues.set({ ...this.form.getRawValue() });
  }

  /**
   * @description Serializes the fields into the cron value.
   * @summary With {@link multiple} on, accumulated expressions join ahead of the current one;
   * duplicates are collapsed. Publishes the {@link value} model, the optional {@link formControl},
   * the {@link changeEvent} output and re-renders the description.
   * @return {void}
   */
  private setValue(): void {
    if (this.disabled()) return;
    if (this.blank && !this.leaveBlankState()) return;

    const currentCron = this.currentCron();
    const accumulated = this.accumulatedCrons();
    const cron =
      this.multiple() && accumulated.length
        ? (accumulated.includes(currentCron) ? accumulated : [...accumulated, currentCron]).join(';')
        : currentCron;

    this.value.set(cron);
    const ctrl = this.formControl();
    if (ctrl) {
      ctrl.setValue(cron, { emitEvent: true });
    }
    this.changeEvent.emit(cron);
    void this.refresh();
  }

  /**
   * @description Leaves the blank state on the first edit.
   * @summary Completes the untouched fields with the default cron; returns `false` while all
   * fields are still empty.
   * @return {boolean} Whether the builder now holds an expression.
   */
  private leaveBlankState(): boolean {
    if (CRON_FIELD_KEYS.every((key) => !this.getFieldValue(key))) return false;
    const defaults = DEFAULT_CRON.split(' ');
    CRON_FIELD_KEYS.forEach((key, index) => {
      if (!this.getFieldValue(key)) this.form.controls[key].setValue(defaults[index], { emitEvent: false });
    });
    this.blank = false;
    this.publishSnapshot();
    return true;
  }

  /**
   * @description Enables or disables the whole internal form.
   * @param {boolean} isDisabled - Whether the form must stop accepting input.
   * @return {void}
   */
  private setDisabledState(isDisabled: boolean): void {
    if (isDisabled) {
      this.form.disable({ emitEvent: false });
      return;
    }
    this.form.enable({ emitEvent: false });
  }

  /**
   * @description Patches several raw fields at once.
   * @param {Record<string, string>} values - Field values keyed by field identifier.
   * @return {void}
   */
  private patchFields(values: Record<string, string>): void {
    this.form.patchValue(values);
  }

  /**
   * @description Restores the field grid to the default cron state.
   * @summary Clears the step flags and the preset values without emitting form events.
   * @return {void}
   */
  private resetFields(): void {
    this.form.patchValue(DEFAULT_FIELD_VALUES, { emitEvent: false });
    this.everyMinutesValue = parseIntervalValue(DEFAULT_FIELD_VALUES.minute);
    this.dailyAtHourValue = parseIntervalValue(DEFAULT_FIELD_VALUES.hour);
    this.publishSnapshot();
  }

  /**
   * @description Parses the incoming cron value into accumulated expressions and raw fields.
   * @summary With {@link multiple} on, every semicolon-joined segment but the last accumulates;
   * the last segment fills the field grid. Malformed values are ignored.
   * @return {void}
   */
  private parseInitialValue(): void {
    // an explicitly empty value means "no schedule": show nothing until the user picks one
    if (this.value() === '') {
      this.blank = true;
      this.form.patchValue(
        CRON_FIELD_KEYS.reduce((acc, key) => ({ ...acc, [key]: '' }), {}),
        { emitEvent: false }
      );
      this.publishSnapshot();
      return;
    }
    const stored = (this.value() || DEFAULT_CRON).trim();
    // a half-hour step is stored as two expressions but edited as one field
    const raw = collapseHalfStep(stored) ?? stored;
    const segments = this.multiple()
      ? raw
          .split(';')
          .map((segment) => segment.trim())
          .filter(Boolean)
      : [raw];
    const last = segments.pop() || DEFAULT_CRON;
    this.accumulatedCrons.set(segments);

    const parts = last.split(/\s+/);
    if (parts.length !== 5) return;

    const values = CRON_FIELD_KEYS.reduce(
      (acc, key, index) => ({ ...acc, [key]: parts[index] || '*' }),
      {} as Record<CronFieldKey, string>
    );
    this.form.patchValue(values, { emitEvent: false });
    this.publishSnapshot();
  }

  /**
   * @description Re-renders the displayed schedule for the current cron.
   * @summary Loads `cronstrue/i18n` only when a description is requested, tracks the async work
   * with Angular, and ignores stale or destroyed requests. Renders the raw expression when
   * {@link describeCron} is off or the locale module fails to load.
   * @return {Promise<void>}
   */
  private async refresh(): Promise<void> {
    const requestId = ++this.scheduleRequestId;
    const cron = this.currentCron();

    if (!this.describeCron()) {
      this.displayedSchedule.set(cron);
      return;
    }

    const done = this.pendingTasks.add();
    try {
      const translated = await this.describeCronExpression(cron);
      if (this.destroyRef.destroyed || requestId !== this.scheduleRequestId) return;
      this.displayedSchedule.set(translated);
    } catch (error: unknown) {
      if (this.destroyRef.destroyed || requestId !== this.scheduleRequestId) return;
      console.error((error as Error)?.message || String(error));
      this.displayedSchedule.set(cron);
    } finally {
      done();
    }
  }

  /**
   * @description Loads the locale module and describes every semicolon-separated expression.
   * @param {string} cron - Raw expression(s) to describe.
   * @return {Promise<string>} The joined human-readable description.
   */
  private async describeCronExpression(cron: string): Promise<string> {
    const cronstrue = await this.loadCronstrue();
    const locale = this.resolveLocale();
    return cron
      .split(';')
      .map((expression) => expression.trim())
      .filter(Boolean)
      .map((expression) =>
        cronstrue.default.toString(expression, {
          locale,
          throwExceptionOnParseError: false,
          use24HourTimeFormat: true,
        })
      )
      .join('; ');
  }

  /**
   * @description Loads the locale-aware `cronstrue` module on first use.
   * @summary Shares concurrent imports and clears a failed import so a later description can retry.
   * The loaded module is also published to the signal used by accumulated-chip rendering.
   * @return {Promise<object>} The loaded locale module.
   */
  private loadCronstrue(): Promise<typeof import('cronstrue/i18n')> {
    if (!this.cronstruePromise) {
      this.cronstruePromise = this.importCronstrue()
        .then((module) => {
          if (!this.destroyRef.destroyed) this.cronstrueModule.set(module);
          return module;
        })
        .catch((error: unknown) => {
          this.cronstruePromise = undefined;
          throw error;
        });
    }
    return this.cronstruePromise;
  }

  /**
   * @description Imports the locale module.
   * @summary Kept separate so specs can exercise import rejection and retry.
   * @return {Promise<object>} The locale module.
   */
  private importCronstrue(): Promise<typeof import('cronstrue/i18n')> {
    return import('cronstrue/i18n');
  }

  /**
   * @description Resolves the `cronstrue` locale from the active translation language.
   * @return {string} Locale code such as `pt_BR` or `en`.
   */
  private resolveLocale(): string {
    const locale = (this.translateService.getCurrentLang() || 'en').toLowerCase();
    if (locale.startsWith('pt')) {
      return 'pt_BR';
    }
    if (locale.startsWith('en')) {
      return 'en';
    }
    return locale.replace('-', '_');
  }
}
