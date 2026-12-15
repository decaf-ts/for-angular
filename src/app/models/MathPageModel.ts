/**
 * @module app/models/MathPageModel
 * @description Route model for the math demo: an input section (LaTeX input, clear button, example
 * buttons) and an output section (LaTeX and evaluation badges), rendered through the default page's
 * renderer with no page class. The model version of `src/app/pages/math`; the evaluation pipeline
 * that the page kept in a computed lives in {@link MathHandler}.
 */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';

import { uichild, uielement, uilayout, uilayoutprop, uionclick, uionrender } from '@decaf-ts/ui-decorators';
import { DcfSectionComponent } from '../../lib/components/section/section.component';
import { DcfMathInputComponent } from '../../math/components/math-input/math-input.component';
import { MathHandler } from '../handlers/MathHandler';

/** @description LaTeX the demo starts with. */
const DEFAULT_LATEX = '\\frac{1}{2} x^{2} + 3';

/**
 * Input section of the math route: the LaTeX input, the clear button and the example buttons.
 * The initial LaTeX lives on the model property: `toFieldDefinition` overwrites `props.value`
 * with the model instance's property value (ui-decorators Rendering.js).
 */
@uilayout('ngx-decaf-section', true, 1)
@model()
export class MathInputModel extends Model {
  constructor(args: ModelArg<MathPageModel> = {}) {
    super(args);
    this.input = DEFAULT_LATEX;
  }

  @uielement('ngx-decaf-math-input', {
    label: 'mathPage.input_label',
    placeholder: 'mathPage.placeholder',
    className: 'w-full',
    size: 'default',
  })
  @uionrender(() => MathHandler)
  @uilayoutprop('full', 1)
  input!: string;

  @uielement('ngx-decaf-button', {
    label: 'mathPage.clear',
    size: 'small',
    fill: 'outline',
  })
  @uionclick(() => MathHandler)
  @uilayoutprop('full')
  clear!: string;

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'mathPage.examples_label',
    translatable: true,
  })
  @uilayoutprop('full')
  examplesLabel!: string;

  @uielement('ngx-decaf-button', {
    label: 'mathPage.example_quadratic',
    size: 'small',
    fill: 'outline',
  })
  @uionclick(() => MathHandler)
  @uilayoutprop('auto', 3)
  exampleQuadratic!: string;

  @uielement('ngx-decaf-button', {
    label: 'mathPage.example_fraction',
    size: 'small',
    fill: 'outline',
  })
  @uionclick(() => MathHandler)
  @uilayoutprop('auto', 3)
  exampleFraction!: string;

  @uielement('ngx-decaf-button', {
    label: 'mathPage.example_integral',
    size: 'small',
    fill: 'outline',
  })
  @uionclick(() => MathHandler)
  @uilayoutprop('auto', 3)
  exampleIntegral!: string;
}

/**
 * Output section of the math route: the LaTeX heading + badge and the evaluation heading + badge.
 * The badge contents start from the model properties and are then driven by {@link MathHandler};
 * the LaTeX badge is recognized by its initial content.
 */
@uilayout('ngx-decaf-section', true)
@model()
export class MathOutputModel extends Model {
  constructor(args: ModelArg<MathPageModel> = {}) {
    super(args);
    this.latex = DEFAULT_LATEX;
    this.result = '';
  }

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'mathPage.latex_label',
    translatable: true,
  })
  @uilayoutprop('full', 1)
  latexLabel!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    size: 'small',
    content: DEFAULT_LATEX,
    className: 'w-full mb-0!',
  })
  @uionrender(() => MathHandler)
  @uilayoutprop('full', 2)
  latex!: string;

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'mathPage.result_label',
    translatable: true,
  })
  @uilayoutprop('full', 3)
  resultLabel!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    size: 'small',
    content: '',
    className: 'w-full',
  })
  @uionrender(() => MathHandler)
  @uilayoutprop('full', 4)
  result!: string;
}

/**
 * Root model for the math route.
 * A `@uichild` replaces its linked model's class props wholesale: the section props live here.
 */
@uilayout('ngx-decaf-section', true, 1, { match: true, gap: 'small' })
@model()
export class MathPageModel extends Model {
  /**
   * @description Components this route renders by tag that are not served at boot: `section` and the
   * `src/math` input, both outside the boot barrel. The rendering engine does not read this
   * property; the reference keeps each component's import alive, so evaluating this module runs its
   * `@Dynamic()` and registers its selector.
   */
  static ngxProviders = [DcfSectionComponent, DcfMathInputComponent];

  constructor(args: ModelArg<MathPageModel> = {}) {
    super(args);
  }

  @uichild(MathInputModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
  })
  @uilayoutprop('auto')
  controls?: MathInputModel;

  @uichild(MathOutputModel.name, 'ngx-decaf-section', {
    flexMode: true,
    match: true,
    gap: 'small',
    framed: true,
  })
  @uilayoutprop('expand')
  output?: MathOutputModel;
}
