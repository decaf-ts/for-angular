/**
 * @module app/models/BarcodePageModel
 * @description Route model for the barcode demo: a controls section (payload textarea, symbology
 * symbology select, scale range, reset button) and a preview section (barcode and character-count badge),
 * rendered through the default page's renderer with no page class. The model version of
 * `src/app/pages/barcode`; state and actions live in {@link BarcodeHandler}.
 */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';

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
import { DcfSectionComponent } from '../../lib/components/section/section.component';
import { BarcodeHandler } from '../handlers/BarcodeHandler';

/** @description Payload the demo starts with and resets to. */
const DEFAULT_PAYLOAD = 'DECAF-1234-5678';
/** @description Symbology the demo starts with and resets to. */
const DEFAULT_SYMBOLOGY: BarcodeType = BarcodeTypes.datamatrix;
/** @description Scale the demo starts with and resets to. */
const DEFAULT_SCALE = 4;

const SYMBOLOGY_OPTIONS = Object.values(BarcodeTypes).map((type: BarcodeType) => ({ value: type, text: type }));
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
    className: 'w-full',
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
 * Preview section of the barcode route: an expanded, centered barcode with its character-count
 * badge below.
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
    color: 'light',
    size: 'small',
    className: 'w-full',
  })
  @uionrender(() => BarcodeHandler)
  @uilayoutprop('full', 2)
  count?: string;
}

/**
 * Root model for the barcode route.
 * A `@uichild` replaces its linked model's class props wholesale: the section props live here.
 */
@uilayout('ngx-decaf-section', true, 1, { match: true, gap: 'small' })
@model()
export class BarcodePageModel extends Model {
  static ngxProviders = [DcfSectionComponent, DcfBarcodeComponent];

  constructor(args: ModelArg<BarcodePageModel> = {}) {
    super(args);
  }

  @uichild(BarcodeControlsModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    className: 'w-full md:w-[330px]',
  })
  @uilayoutprop('auto')
  controls?: BarcodeControlsModel;

  @uichild(BarcodePreviewModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
  })
  @uilayoutprop('expand')
  preview?: BarcodePreviewModel;
}
