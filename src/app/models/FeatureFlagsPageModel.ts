/**
 * @module app/models/FeatureFlagsPageModel
 * @description Route model for `/models/feature-flags-model`, mirroring the feature-flags demo
 * through `DcfPageComponent`, `ngx-decaf-section`, and {@link FeatureFlagsHandler}.
 */
import { model, Model, type type ModelArg } from '@decaf-ts/decorator-validation';
import { uichild, uielement, uilayout, uilayoutprop, uionclick, uionrender } from '@decaf-ts/ui-decorators';
import { DcfSectionComponent } from '../../lib/components/section/section.component';
import { FeatureFlagsHandler } from '../handlers/FeatureFlagsHandler';

const RESULT_BADGE_CLASSES =
  'w-full max-w-full break-words [&>span]:block! [&>span]:max-w-full [&>span]:[overflow-wrap:anywhere] [&>span]:text-left';

const MUTED_DESCRIPTION_CLASS = 'dark:text-gray-100!';

/** Header section: title, intro copy, and active/default provider badges. */
@uilayout('ngx-decaf-section', true)
@model()
export class FeatureFlagsHeaderModel extends Model {
  constructor(args: ModelArg<FeatureFlagsHeaderModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', { content: 'featureFlags.title', translatable: true })
  @uilayoutprop('full', 1)
  title!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.intro',
    translatable: true,
    className: MUTED_DESCRIPTION_CLASS,
  })
  @uilayoutprop('full', 2)
  intro!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.provider_active',
    translatable: true,
    className: `text-xs font-semibold ${MUTED_DESCRIPTION_CLASS}`,
  })
  @uilayoutprop('auto', 3)
  providerActiveLabel!: string;

  @uielement('ngx-decaf-badge', {
    color: 'primary',
    size: 'small',
    content: 'decaf-in-memory',
    className: 'dcf-ff-badge-provider-active',
  })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  providerActive!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.provider_default',
    translatable: true,
    className: `text-xs font-semibold ${MUTED_DESCRIPTION_CLASS}`,
  })
  @uilayoutprop('auto', 4)
  providerDefaultLabel!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    size: 'small',
    content: 'decaf-environment',
    className: 'dcf-ff-badge-provider-default',
  })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 4)
  providerDefault!: string;
}

/** Interactive toggle panel driving the in-memory provider, baseline, operation, and `includeHidden`. */
@uilayout('ngx-decaf-section', true)
@model()
export class FeatureFlagsControlsModel extends Model {
  constructor(args: ModelArg<FeatureFlagsControlsModel> = {}) {
    super(args);
    this.demoClass = true;
    this.demoField = true;
    this.demoRender = true;
    this.demoHideAlias = true;
    this.demoStackA = true;
    this.demoStackB = true;
    this.demoComposeA = true;
    this.demoComposeB = true;
    this.demoFormFlag = true;
    this.baselineDenied = true;
    this.operationDelete = false;
    this.includeHidden = false;
  }

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'featureFlags.panel.title',
    translatable: true,
  })
  @uilayoutprop('full', 1)
  panelTitle!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.panel.hint',
    translatable: true,
    className: MUTED_DESCRIPTION_CLASS,
  })
  @uilayoutprop('full', 2)
  panelHint!: string;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.demoClass', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  demoClass!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.demoField', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  demoField!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.demoRender', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  demoRender!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.demoHideAlias', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  demoHideAlias!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.demoStackA', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  demoStackA!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.demoStackB', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  demoStackB!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.demoComposeA', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  demoComposeA!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.demoComposeB', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  demoComposeB!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.demoFormFlag', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  demoFormFlag!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.baselineDenied', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  baselineDenied!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.operationDelete', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  operationDelete!: boolean;

  @uielement('ngx-decaf-checkbox', { label: 'featureFlags.flags.includeHidden', switcher: true })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 3)
  includeHidden!: boolean;

  @uielement('ngx-decaf-button', {
    label: 'featureFlags.panel.reset',
    color: 'medium',
    size: 'small',
    fill: 'outline',
    type: 'button',
  })
  @uionclick(() => FeatureFlagsHandler)
  @uilayoutprop('full', 4)
  reset!: string;
}

/** Class-level gate readout section. */
@uilayout('ngx-decaf-section', true)
@model()
export class FeatureFlagsClassSectionModel extends Model {
  constructor(args: ModelArg<FeatureFlagsClassSectionModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'featureFlags.sections.class.title',
    translatable: true,
  })
  @uilayoutprop('full', 1)
  heading!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.sections.class.hint',
    translatable: true,
    className: MUTED_DESCRIPTION_CLASS,
  })
  @uilayoutprop('full', 2)
  hint!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    shape: 'rounded',
    size: 'small',
    ariaLive: 'polite',
    content: '',
    className: `dcf-ff-badge-class ${RESULT_BADGE_CLASSES}`,
  })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('full', 3)
  state!: string;
}

/** Field-level gates readout section. */
@uilayout('ngx-decaf-section', true)
@model()
export class FeatureFlagsFieldSectionModel extends Model {
  constructor(args: ModelArg<FeatureFlagsFieldSectionModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'featureFlags.sections.field.title',
    translatable: true,
  })
  @uilayoutprop('full', 1)
  heading!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.sections.field.hint',
    translatable: true,
    className: MUTED_DESCRIPTION_CLASS,
  })
  @uilayoutprop('full', 2)
  hint!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    shape: 'rounded',
    size: 'small',
    ariaLive: 'polite',
    content: '',
    className: `dcf-ff-badge-field ${RESULT_BADGE_CLASSES}`,
  })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('full', 3)
  state!: string;
}

/** Baseline boolean `props.hidden` / `includeHidden` / `@hideOn(DELETE)` readout section. */
@uilayout('ngx-decaf-section', true)
@model()
export class FeatureFlagsBaselineSectionModel extends Model {
  constructor(args: ModelArg<FeatureFlagsBaselineSectionModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'featureFlags.sections.baseline.title',
    translatable: true,
  })
  @uilayoutprop('full', 1)
  heading!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.sections.baseline.hint',
    translatable: true,
    className: MUTED_DESCRIPTION_CLASS,
  })
  @uilayoutprop('full', 2)
  hint!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    shape: 'rounded',
    size: 'small',
    ariaLive: 'polite',
    content: '',
    className: `dcf-ff-badge-baseline ${RESULT_BADGE_CLASSES}`,
  })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('full', 3)
  state!: string;
}

/** Stacked gates (`a->b` vs `b->a`) readout section. */
@uilayout('ngx-decaf-section', true)
@model()
export class FeatureFlagsStackedSectionModel extends Model {
  constructor(args: ModelArg<FeatureFlagsStackedSectionModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'featureFlags.sections.stacked.title',
    translatable: true,
  })
  @uilayoutprop('full', 1)
  heading!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.sections.stacked.hint',
    translatable: true,
    className: MUTED_DESCRIPTION_CLASS,
  })
  @uilayoutprop('full', 2)
  hint!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    shape: 'rounded',
    size: 'small',
    ariaLive: 'polite',
    content: '',
    className: `dcf-ff-badge-stacked ${RESULT_BADGE_CLASSES}`,
  })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('full', 3)
  state!: string;
}

/** Composition (`match: "any"` vs `match: "all"`) readout section. */
@uilayout('ngx-decaf-section', true)
@model()
export class FeatureFlagsCompositionSectionModel extends Model {
  constructor(args: ModelArg<FeatureFlagsCompositionSectionModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'featureFlags.sections.composition.title',
    translatable: true,
  })
  @uilayoutprop('full', 1)
  heading!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.sections.composition.hint',
    translatable: true,
    className: MUTED_DESCRIPTION_CLASS,
  })
  @uilayoutprop('full', 2)
  hint!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    shape: 'rounded',
    size: 'small',
    ariaLive: 'polite',
    content: '',
    className: `dcf-ff-badge-composition ${RESULT_BADGE_CLASSES}`,
  })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('full', 3)
  state!: string;
}

/** Form participation section with live state badge, submit action, and payload badge. */
@uilayout('ngx-decaf-section', true)
@model()
export class FeatureFlagsFormSectionModel extends Model {
  constructor(args: ModelArg<FeatureFlagsFormSectionModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'featureFlags.sections.form.title',
    translatable: true,
  })
  @uilayoutprop('full', 1)
  heading!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.sections.form.hint',
    translatable: true,
    className: MUTED_DESCRIPTION_CLASS,
  })
  @uilayoutprop('full', 2)
  hint!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    shape: 'rounded',
    size: 'small',
    ariaLive: 'polite',
    content: '',
    className: `dcf-ff-badge-form-state ${RESULT_BADGE_CLASSES}`,
  })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('full', 3)
  formState!: string;

  @uielement('ngx-decaf-button', {
    label: 'featureFlags.form.submit',
    size: 'small',
    type: 'button',
  })
  @uionclick(() => FeatureFlagsHandler)
  @uilayoutprop('auto', 4)
  submitForm!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    shape: 'rounded',
    size: 'small',
    ariaLive: 'polite',
    content: 'Not submitted yet.',
    className: `dcf-ff-badge-form-submit ${RESULT_BADGE_CLASSES}`,
  })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('full', 5)
  submittedPayload!: string;
}

/** Evaluation details and backend-gating note section. */
@uilayout('ngx-decaf-section', true)
@model()
export class FeatureFlagsEvaluationSectionModel extends Model {
  constructor(args: ModelArg<FeatureFlagsEvaluationSectionModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'featureFlags.sections.evaluation.title',
    translatable: true,
  })
  @uilayoutprop('full', 1)
  heading!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.sections.evaluation.hint',
    translatable: true,
    className: MUTED_DESCRIPTION_CLASS,
  })
  @uilayoutprop('full', 2)
  hint!: string;

  @uielement('ngx-decaf-badge', {
    color: 'light',
    shape: 'rounded',
    size: 'small',
    ariaLive: 'polite',
    content: '',
    className: `dcf-ff-badge-eval ${RESULT_BADGE_CLASSES}`,
  })
  @uionrender(() => FeatureFlagsHandler)
  @uilayoutprop('full', 3)
  evalSummary!: string;

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'featureFlags.sections.backend.title',
    translatable: true,
  })
  @uilayoutprop('full', 4)
  backendHeading!: string;

  @uielement('ngx-decaf-card-description', {
    content: 'featureFlags.backend.status',
    translatable: true,
    className: MUTED_DESCRIPTION_CLASS,
  })
  @uilayoutprop('full', 5)
  backendStatus!: string;
}

/**
 * Root model for the `/models/feature-flags-model` route.
 * The title lives in `FeatureFlagsHeaderModel`, so the route omits `title` to avoid a duplicate header.
 */
@uilayout('ngx-decaf-section', true, 1, { gap: 'small' })
@model()
export class FeatureFlagsPageModel extends Model {
  /**
   * @description Component this route renders by tag that is not served at boot: `section`, outside
   * the boot barrel. The rendering engine does not read this property; the reference keeps the
   * component's import alive, so evaluating this module runs its `@Dynamic()` and registers its
   * selector.
   */
  static ngxProviders = [DcfSectionComponent];

  constructor(args: ModelArg<FeatureFlagsPageModel> = {}) {
    super(args);
  }

  @uichild(FeatureFlagsHeaderModel.name, 'ngx-decaf-section', { flexMode: true, gap: 'small' })
  @uilayoutprop('full', 1)
  header?: FeatureFlagsHeaderModel;

  @uichild(FeatureFlagsControlsModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
  })
  @uilayoutprop('full', 2)
  controls?: FeatureFlagsControlsModel;

  @uichild(FeatureFlagsClassSectionModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
  })
  @uilayoutprop(1, 3)
  classSection?: FeatureFlagsClassSectionModel;

  @uichild(FeatureFlagsFieldSectionModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
  })
  @uilayoutprop(1, 3)
  fieldSection?: FeatureFlagsFieldSectionModel;

  @uichild(FeatureFlagsBaselineSectionModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
  })
  @uilayoutprop(1, 4)
  baselineSection?: FeatureFlagsBaselineSectionModel;

  @uichild(FeatureFlagsStackedSectionModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
  })
  @uilayoutprop(1, 4)
  stackedSection?: FeatureFlagsStackedSectionModel;

  @uichild(FeatureFlagsCompositionSectionModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
  })
  @uilayoutprop('full', 5)
  compositionSection?: FeatureFlagsCompositionSectionModel;

  @uichild(FeatureFlagsFormSectionModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
  })
  @uilayoutprop('full', 6)
  formSection?: FeatureFlagsFormSectionModel;

  @uichild(FeatureFlagsEvaluationSectionModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
  })
  @uilayoutprop('full', 7)
  evaluationSection?: FeatureFlagsEvaluationSectionModel;
}
