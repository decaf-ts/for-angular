/**
 * @module app/models/StoryboardPageModel
 * @description Model route for the storyboard tutorial demo.
 * @summary Recreates the feature page's tutorial controls, name field, confirm button and status panel through the default renderer.
 */
import { model, Model, type ModelArg } from '@decaf-ts/decorator-validation';

import { uichild, uielement, uilayout, uilayoutprop, uion, uionclick, uionrender } from '@decaf-ts/ui-decorators';
import { DcfStoryboardTutorialComponent } from '../../storyboard/components/storyboard-tutorial/storyboard-tutorial.component';
import { AppStoryboardDemoComponent } from '../components/storyboard-demo/storyboard-demo.component';
import { StoryboardHandler } from '../handlers/StoryboardHandler';

const CONTROL = { color: 'medium', fill: 'outline' };
const storyboardControlEvents = uion({ render: () => StoryboardHandler, handleClick: () => StoryboardHandler });

/** Controls the tutorial actions. */
@uilayout('ngx-decaf-section', true)
@model()
export class StoryboardControlsModel extends Model {
  constructor(args: ModelArg<StoryboardControlsModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-button', {
    ...CONTROL,
    label: 'storyboardPage.start',
    color: 'primary',
    disabled: false,
    className: 'dcf-storyboard-model-start',
  })
  @storyboardControlEvents
  @uilayoutprop('auto')
  start!: string;

  @uielement('ngx-decaf-button', {
    ...CONTROL,
    label: 'storyboardPage.next',
    disabled: true,
    className: 'dcf-storyboard-model-next',
  })
  @storyboardControlEvents
  @uilayoutprop('auto')
  next!: string;

  @uielement('ngx-decaf-button', {
    ...CONTROL,
    label: 'storyboardPage.previous',
    disabled: true,
    className: 'dcf-storyboard-model-previous',
  })
  @storyboardControlEvents
  @uilayoutprop('auto')
  previous!: string;

  @uielement('ngx-decaf-button', {
    ...CONTROL,
    label: 'storyboardPage.abort',
    disabled: true,
    className: 'dcf-storyboard-model-abort',
  })
  @storyboardControlEvents
  @uilayoutprop('auto')
  abort!: string;

  @uielement('ngx-decaf-button', {
    ...CONTROL,
    label: 'storyboardPage.end',
    disabled: true,
    className: 'dcf-storyboard-model-end',
  })
  @storyboardControlEvents
  @uilayoutprop('auto')
  end!: string;
}

/** Root model for the model-driven storyboard route. */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class StoryboardPageModel extends Model {
  constructor(args: ModelArg<StoryboardPageModel> = {}) {
    super(args);
  }

  /**
   * @description Components this route renders by tag that are not served at boot: the app component
   * and the `src/storyboard`
   * tutorial. The rendering engine does not read this property; the reference keeps each
   * component's import alive, so evaluating this module runs its `@Dynamic()` and registers its
   * selector. Removing it lets TypeScript drop the import, and the component never loads.
   */
  static ngxProviders = [DcfStoryboardTutorialComponent, AppStoryboardDemoComponent];

  @uielement('ngx-decaf-card-description', {
    content: 'storyboardPage.intro',
    translatable: true,
    className: 'dcf-storyboard-model-intro -mt-4! mb-1 max-w-4xl text-sm',
  })
  @uilayoutprop('full', 1)
  intro!: string;

  @uichild(StoryboardControlsModel.name, 'ngx-decaf-section', {
    flexMode: true,
    className: 'dcf-storyboard-model-controls w-full',
    gap: 'collapse',
  })
  @uilayoutprop('full', 2)
  controls?: StoryboardControlsModel;

  @uielement('ngx-decaf-input', {
    for: 'tutorial-name',
    label: 'storyboardPage.name_label',
    placeholder: 'storyboardPage.name_placeholder',
    className: 'w-full',
  })
  @uionrender(() => StoryboardHandler)
  @uilayoutprop('full', 3)
  personName!: string;

  @uielement('ngx-decaf-button', {
    label: 'storyboardPage.confirm',
    color: 'primary',
    fill: 'outline',
    className: 'dcf-storyboard-model-confirm',
  })
  @uionclick(() => StoryboardHandler)
  @uilayoutprop('auto', 4)
  confirm!: string;

  @uielement('app-storyboard-demo', {})
  @uionrender(() => StoryboardHandler)
  @uilayoutprop('expand', 5)
  demo?: string;

  @uielement('ngx-decaf-storyboard-tutorial', { scenario: StoryboardHandler.tutorialScenario, persist: false })
  @uilayoutprop('full', 6)
  @uionrender(() => StoryboardHandler)
  tutorial?: string;
}
