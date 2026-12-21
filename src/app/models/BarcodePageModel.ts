/**
 * @module app/models/BarcodePageModel
 * @description Route model for the barcode demo: an intro description, a controls section (payload
 * textarea, symbology select, scale range, reset button) and a preview section (barcode and
 * translated character-count text), rendered through the default page's renderer with no page
 * class. Mirrors `src/app/pages/barcode` (the reference page); state and actions live in
 * {@link BarcodeHandler}.
 */
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';

import {
  HTML5InputTypes,
  uichild,
  uielement,
  uilayout,
  uilayoutprop,
  uionclick,
  uionrender,
} from '@decaf-ts/ui-decorators';
import { DcfBarcodeComponent } from '../../barcode/components/barcode/barcode.component';
import { BarcodeTypes } from '../../barcode/barcode-renderer/constants';
import type { BarcodeType } from '../../barcode/barcode-renderer/types';
import { BarcodeHandler } from '../handlers/BarcodeHandler';

/** @description Payload the demo starts with and resets to. */
const DEFAULT_PAYLOAD = 'DECAF-1234-5678';
/** @description Symbology the demo starts with and resets to. */
const DEFAULT_SYMBOLOGY: BarcodeType = BarcodeTypes.datamatrix;
/** @description Scale the demo starts with and resets to. */
const DEFAULT_SCALE = 4;

const SYMBOLOGY_OPTIONS = Object.values(BarcodeTypes).map((type: BarcodeType) => ({ value: type, text: type }));

/** @description Intro copy width matching the hand-written barcode page (`68ch`). */
const INTRO_CLASS = 'max-w-[68ch] dark:text-gray-100!';

/**
 * @description Tinted rounded panel surface matching the hand-written page tokens
 * (`--dcf-color-surface`, `--dcf-radius-md`, `--dcf-padding`); `framed` still supplies the outline.
 */
const PANEL_CLASS = 'w-full rounded-xl bg-gray-50 p-4 dark:bg-gray-800';

/**
 * @description 16px row rhythm between the panel's own field rows, matching the reference panel gap.
 * @summary The section `small` preset spaces rows by 12px; the direct-child selector overrides the
 * margin of this section's own row grids only (never a nested grid).
 */
const PANEL_ROWS_CLASS = '[&>ngx-decaf-layout>section>ngx-decaf-grid+ngx-decaf-grid]:mt-4!';

/**
 * @description 16px column gutter and wrapped-row gap between the root section's columns,
 * matching the reference page's `gap: var(--dcf-margin)` (the `small` grid preset gives 12px).
 */
const ROOT_GUTTER_CLASS =
  '[&>ngx-decaf-layout>section>ngx-decaf-grid]:-ml-4! [&>ngx-decaf-layout>section>ngx-decaf-grid]:gap-y-4! [&>ngx-decaf-layout>section>ngx-decaf-grid>ngx-decaf-col]:pl-4!';

/** @description Preview panel: centred content with the reference page's 20rem minimum height. */
const PREVIEW_CLASS = `${PANEL_CLASS} flex min-h-80 flex-col justify-center`;

/**
 * @description Range look matching the reference page's native accent slider: 14px borderless
 * thumb in the primary colour and primary fill / neutral remainder in both palettes.
 * @summary The range component styles its thumb in SCSS and switches the dark track to
 * `primary-400` / `gray-700`; the important arbitrary variants win over those rules from the
 * model's `className`, as the CodeEditor and FeatureFlags models do for their wrapper styles.
 */
const SCALE_CLASS = [
  '[&::-webkit-slider-thumb]:size-3.5!',
  '[&::-webkit-slider-thumb]:border-0!',
  '[&::-webkit-slider-thumb]:bg-[var(--dcf-color-primary)]!',
  '[&::-moz-range-thumb]:size-3.5!',
  '[&::-moz-range-thumb]:border-0!',
  '[&::-moz-range-thumb]:bg-[var(--dcf-color-primary)]!',
  '[background-image:linear-gradient(to_right,var(--color-primary-500)_0_var(--dcf-range-fill,0%),var(--color-gray-200)_var(--dcf-range-fill,0%)_100%)]!',
  'w-full',
].join(' ');

/** @description Range label and value readout slots matching the reference page typography. */
const SCALE_THEME = {
  label: 'text-sm font-semibold text-gray-900 dark:text-gray-100',
  feedback: 'mt-1 text-sm tabular-nums text-gray-500 dark:text-gray-100',
};

/**
 * @description Count text look: plain centred muted base text (the badge only provides the
 * writable `content` surface), hidden while the payload is empty.
 */
const COUNT_CLASS =
  'w-full text-center [&>span]:p-0! [&>span]:font-normal! [&>span]:text-gray-500! [&>span:empty]:hidden dark:[&>span]:text-gray-100!';

/**
 * Controls section of the barcode route: the payload, symbology and scale controls and the reset
 * button. The symbology select carries plain text values, so it renders untranslatable. Initial values
 * live on the model properties: `toFieldDefinition` overwrites `props.value` with the model
 * instance's property value (ui-decorators Rendering.js), so a `value` prop alone never reaches
 * the field.
 */
@uilayout('ngx-decaf-section', true)
@model()
export class BarcodeControlsModel extends Model {
  constructor(args: ModelArg<BarcodePageModel> = {}) {
    super(args);
    this.payload = DEFAULT_PAYLOAD;
    this.symbology = DEFAULT_SYMBOLOGY;
    this.scale = DEFAULT_SCALE;
  }

  @uielement('ngx-decaf-text-area', {
    rows: 3,
    label: 'barcodePage.payload_label',
    placeholder: 'barcodePage.payload_placeholder',
    className: 'w-full',
  })
  @uionrender(() => BarcodeHandler)
  @uilayoutprop('full', 1)
  payload!: string;

  @uielement('ngx-decaf-select', {
    label: 'barcodePage.symbology_label',
    type: HTML5InputTypes.SELECT,
    options: SYMBOLOGY_OPTIONS,
    translatable: false,
    className: 'w-full',
  })
  @uionrender(() => BarcodeHandler)
  @uilayoutprop('full', 2)
  symbology!: string;

  @uielement('ngx-decaf-range', {
    label: 'barcodePage.scale_label',
    min: 1,
    max: 10,
    step: 1,
    showValue: true,
    valueSuffix: '×',
    theme: SCALE_THEME,
    className: SCALE_CLASS,
  })
  @uionrender(() => BarcodeHandler)
  @uilayoutprop('full', 3)
  scale!: number;

  @uielement('ngx-decaf-button', {
    label: 'barcodePage.reset',
    size: 'small',
    fill: 'outline',
  })
  @uionclick(() => BarcodeHandler)
  @uilayoutprop('full', 4)
  reset!: string;
}

/**
 * Preview section of the barcode route: the barcode centred with the translated character-count
 * text below it.
 */
@uilayout('ngx-decaf-section', true)
@model()
export class BarcodePreviewModel extends Model {
  constructor(args: ModelArg<BarcodePageModel> = {}) {
    super(args);
    this.preview = DEFAULT_PAYLOAD;
    this.count = '';
  }

  @uielement('ngx-decaf-barcode', {
    type: DEFAULT_SYMBOLOGY,
    options: { scale: DEFAULT_SCALE },
    label: 'barcodePage.preview_aria',
    className: 'mx-auto',
  })
  @uionrender(() => BarcodeHandler)
  @uilayoutprop('full', 1)
  preview?: string;

  @uielement('ngx-decaf-badge', {
    fill: 'clear',
    color: 'light',
    size: 'large',
    ariaLive: 'polite',
    className: COUNT_CLASS,
  })
  @uionrender(() => BarcodeHandler)
  @uilayoutprop('full', 2)
  count?: string;
}

/**
 * Root model for the barcode route, laid out like the reference page: intro description above two
 * tinted framed panels (controls beside the stretching preview).
 * @summary A `@uichild` replaces its linked model's class props wholesale: the section props live
 * here. The `-mt-4` trims the default page title's 24px bottom margin to the reference page's 8px
 * gap above the intro, and the row-gap and gutter overrides match the intro's 16px bottom margin
 * and the reference page's 16px column gap.
 */
@uilayout('ngx-decaf-section', true, 1, {
  match: true,
  gap: 'small',
  className: `-mt-4 ${PANEL_ROWS_CLASS} ${ROOT_GUTTER_CLASS}`,
})
@model()
export class BarcodePageModel extends Model {
  static ngxProviders = [DcfBarcodeComponent];

  constructor(args: ModelArg<BarcodePageModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-description', {
    content: 'barcodePage.intro',
    translatable: true,
    className: INTRO_CLASS,
  })
  @uilayoutprop('full', 1)
  intro!: string;

  @uichild(BarcodeControlsModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    rounded: false,
    padding: 'blank',
    className: `md:w-80 ${PANEL_CLASS} ${PANEL_ROWS_CLASS}`,
  })
  @uilayoutprop('auto', 2)
  controls?: BarcodeControlsModel;

  @uichild(BarcodePreviewModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    rounded: false,
    padding: 'blank',
    gap: 'small',
    className: PREVIEW_CLASS,
  })
  @uilayoutprop('expand', 2)
  preview?: BarcodePreviewModel;
}
