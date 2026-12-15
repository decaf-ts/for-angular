/**
 * @module app/models/CodeEditorPageModel
 * @description Model route version of the code editor demo.
 * @summary Mirrors the layout of `src/app/pages/code-editor`: a controls section (editor mode and
 * reset on one row, the editor, then the example buttons) beside a status section (line and
 * character counts, syntax status and the latest emitted code), rendered through the default page's
 * renderer with no page class; state is driven by {@link CodeEditorHandler}.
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
import { DcfCodeEditorComponent } from '../../code-editor/components/code-editor/code-editor.component';
import { DcfSectionComponent } from '../../lib/components/section/section.component';
import { CODE_EDITOR_SNIPPETS, CodeEditorHandler } from '../handlers/CodeEditorHandler';

/** @description Available modes for the editor selector. */
const MODE_OPTIONS = [
  { value: 'code', text: 'codeEditorPage.mode_code' },
  { value: 'formula', text: 'codeEditorPage.mode_formula' },
];

/** @description Example the editor starts with. */
const DEFAULT_SNIPPET = CODE_EDITOR_SNIPPETS['snippetTransform'];

/**
 * @description Small uppercase label of the page's section titles.
 * @summary The `!` modifiers win over the title base classes (`text-2xl font-bold ...`): utilities
 * that set the same property are resolved by compiled CSS order, not by markup order.
 */
const LABEL_CLASS = 'mb-0! text-theme-xs! font-normal! uppercase tracking-widest text-gray-500! dark:text-gray-400!';

/**
 * @description Row rhythm of the page: 8px between the rows of a section, cells aligned to the bottom.
 * @summary The section presets space rows by 28px (`small`) or not at all (`collapse`), and `collapse`
 * also removes the column gutters. Its `centered` switch only centers a cell in the whole row, so a
 * button beside a labelled select would sit above the select trigger. This overrides the margins and
 * the alignment of the layout rows from the section `className`; drop it once the section offers
 * row-spacing and row-alignment knobs.
 */
const ROW_CLASS = '[&_ngx-decaf-grid+ngx-decaf-grid]:mt-2! [&_ngx-decaf-grid]:mb-0! [&_ngx-decaf-grid]:items-end!';

/**
 * @description Editor box: full width and 20rem tall in code mode, the height the hand-written page
 * gives its editor.
 * @summary The class reaches the CodeMirror mount element through the component's `className` input
 * (`elementClass`); without a caller-owned height the surface collapses to a thin strip.
 * `:not(.dcf-code-editor-host--formula)` keeps formula mode on the component's compact slot
 * (`h-auto min-h-7 max-h-30`). For the same reason the root section is not rendered with `match`:
 * under `match` the layout forces `height: 100% !important` on every rendered child, the mount
 * included, and that cancels this height.
 */
const EDITOR_CLASS = 'w-full [&:not(.dcf-code-editor-host--formula)]:h-80';

/**
 * Editor mode, reset and examples around the editor: the left panel of the page.
 * @summary The initial mode lives on the model property, which `toFieldDefinition` sends as the
 * `value` prop. The editor reads `code` instead, so its initial document is the `code` prop.
 */
@uilayout('ngx-decaf-section', true)
@model()
export class CodeEditorControlsModel extends Model {
  constructor(args: ModelArg<CodeEditorControlsModel> = {}) {
    super(args);
    this.mode = 'code';
  }

  @uielement('ngx-decaf-select', {
    label: 'codeEditorPage.mode_label',
    type: HTML5InputTypes.SELECT,
    options: MODE_OPTIONS,
  })
  @uionrender(() => CodeEditorHandler)
  @uilayoutprop('auto', 1)
  mode!: string;

  @uielement('ngx-decaf-button', { label: 'codeEditorPage.reset', size: 'small', fill: 'outline' })
  @uionclick(() => CodeEditorHandler)
  @uilayoutprop('auto', 1)
  reset!: string;

  @uielement('ngx-decaf-code-editor', { mode: 'code', code: DEFAULT_SNIPPET.code, className: EDITOR_CLASS })
  @uionrender(() => CodeEditorHandler)
  @uilayoutprop('full', 2)
  editor!: string;

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'codeEditorPage.snippets_label',
    translatable: true,
    className: LABEL_CLASS,
  })
  @uilayoutprop('full', 3)
  snippetsLabel!: string;

  @uielement('ngx-decaf-button', { label: 'codeEditorPage.snippet_transform', size: 'small', fill: 'outline' })
  @uionclick(() => CodeEditorHandler)
  @uilayoutprop('auto', 4)
  snippetTransform!: string;

  @uielement('ngx-decaf-button', { label: 'codeEditorPage.snippet_filter', size: 'small', fill: 'outline' })
  @uionclick(() => CodeEditorHandler)
  @uilayoutprop('auto', 4)
  snippetFilter!: string;

  @uielement('ngx-decaf-button', { label: 'codeEditorPage.snippet_formula', size: 'small', fill: 'outline' })
  @uionclick(() => CodeEditorHandler)
  @uilayoutprop('auto', 4)
  snippetFormula!: string;
}

/**
 * Line and character counts, syntax status and the latest emitted code: the right panel of the page.
 * @summary The badges are filled by {@link CodeEditorHandler}; the count labels and their values
 * share two half-width columns, so each value sits under its label.
 */
@uilayout('ngx-decaf-section', true)
@model()
export class CodeEditorStatusModel extends Model {
  constructor(args: ModelArg<CodeEditorStatusModel> = {}) {
    super(args);
  }

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'codeEditorPage.status_title',
    translatable: true,
    className: LABEL_CLASS,
  })
  @uilayoutprop('full', 1)
  statusTitle!: string;

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '3',
    content: 'codeEditorPage.lines_label',
    translatable: true,
    className: LABEL_CLASS,
  })
  @uilayoutprop(1, 2)
  linesLabel!: string;

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '3',
    content: 'codeEditorPage.characters_label',
    translatable: true,
    className: LABEL_CLASS,
  })
  @uilayoutprop(1, 2)
  charactersLabel!: string;

  @uielement('ngx-decaf-badge', {
    fill: 'clear',
    size: 'large',
    color: 'dark',
    className: 'dcf-code-editor-model-lines text-2xl! font-bold! -ml-2',
  })
  @uionrender(() => CodeEditorHandler)
  @uilayoutprop(1, 3)
  lines!: string;

  @uielement('ngx-decaf-badge', {
    fill: 'clear',
    size: 'large',
    color: 'dark',
    className: 'dcf-code-editor-model-characters text-2xl! font-bold! -ml-2',
  })
  @uionrender(() => CodeEditorHandler)
  @uilayoutprop(1, 3)
  characters!: string;

  // `solid` is the only primary badge treatment that keeps 4.5:1 in both palettes (7.76:1 each):
  // `light` reaches 4.13:1 and `clear`/`outline` 2.13:1 on the dark surface.
  @uielement('ngx-decaf-badge', {
    fill: 'solid',
    color: 'primary',
    ariaLive: 'polite',
    className: 'dcf-code-editor-model-status',
  })
  @uionrender(() => CodeEditorHandler)
  @uilayoutprop('full', 4)
  status!: string;

  @uielement('ngx-decaf-card-title', {
    ariaLevel: '2',
    content: 'codeEditorPage.emitted_title',
    translatable: true,
    className: LABEL_CLASS,
  })
  @uilayoutprop('full', 5)
  emittedTitle!: string;

  @uielement('ngx-decaf-badge', {
    fill: 'clear',
    color: 'light',
    className: 'dcf-code-editor-model-emitted w-full -ml-2 text-left font-mono whitespace-pre-wrap break-words',
  })
  @uionrender(() => CodeEditorHandler)
  @uilayoutprop('full', 6)
  emitted!: string;
}

/**
 * Root model for the model-driven code editor route.
 * @summary A `@uichild` replaces its linked model's class props wholesale: the section props live here.
 * Its property name must not repeat a property of the child model: ui-decorators resolves a child's
 * `@uilayoutprop` by matching `childOf === <property name>`, so every field of that section would match first.
 * The root section renders without `match` and without `centered`, so the two panels keep their natural
 * heights and top-align like the hand-written page; `match` would cancel the editor height (see `EDITOR_CLASS`).
 */
@uilayout('ngx-decaf-section', true, 1, { match: false, centered: false, gap: 'small' })
@model()
export class CodeEditorPageModel extends Model {
  /**
   * @description Components this route renders by tag that are not served at boot: `section` and the
   * `src/code-editor` editor, both outside the boot barrel. The rendering engine does not read this
   * property; the reference keeps each component's import alive, so evaluating this module runs its
   * `@Dynamic()` and registers its selector.
   */
  static ngxProviders = [DcfSectionComponent, DcfCodeEditorComponent];

  constructor(args: ModelArg<CodeEditorPageModel> = {}) {
    super(args);
  }

  @uichild(CodeEditorControlsModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
    className: ROW_CLASS,
  })
  @uilayoutprop('expand')
  controls?: CodeEditorControlsModel;

  @uichild(CodeEditorStatusModel.name, 'ngx-decaf-section', {
    flexMode: true,
    framed: true,
    gap: 'small',
    className: `w-full md:w-[330px] ${ROW_CLASS}`,
  })
  @uilayoutprop('auto')
  output?: CodeEditorStatusModel;
}
