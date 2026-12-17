/**
 * @module harness-ui/workspaces/harness-workspaces-page/theme
 * @description Tailwind class slots of the harness workspaces page.
 * @summary Holds the constants, interfaces and types that belong only to
 * {@link HarnessWorkspacesPage}. Every slot is a plain Tailwind class string; a colour utility
 * carries its `dark:` counterpart in the same string, and every colour comes from the library
 * palette. There is no off-palette hex, no `color-mix` literal and no alias-variable fallback.
 * Variant slots (`buttonPrimary`, `buttonQuiet`, `stateError`, `entryDirectory`,
 * `workspaceActive`, `sessionArchived`, `indexDotRunning`, `editorSurfaceEmpty`) and every
 * `sessionStateTone` entry repeat the base layout, typography, focus and disabled tokens they
 * compose, but a variant NEVER concatenates a reset colour with its own colour state: the base
 * keeps the neutral palette and the variant carries only one value per colour property. This is
 * the decisions/board cascade rule — two equal-specificity colour utilities on one element are
 * resolved by compiled CSS order, not markup order, so stacking `bg-transparent` with
 * `bg-primary-500` (or `border-transparent` with `border-primary-500`) can swallow the state.
 */

/**
 * @description Display tone of one workspace session state badge.
 * @summary Keys the `sessionStateTone` record of the theme: `running`, `waiting` and `idle` paint
 * the active-session rows and `archived` paints the archived details list.
 * @typedef {'running' | 'waiting' | 'idle' | 'archived'} WorkspaceSessionStateTone
 * @memberOf module:harness-ui/workspaces/harness-workspaces-page/theme
 */
export type WorkspaceSessionStateTone = 'running' | 'waiting' | 'idle' | 'archived';

/**
 * @description Tailwind class slots rendered by the harness workspaces page.
 * @summary Colours come from the palette (`gray-*`, `white`, `primary-*`, `success-*`,
 * `warning-*` and `error-*`); muted text uses `text-gray-500 dark:text-gray-400`, surfaces use
 * `bg-white dark:bg-white/[0.03]` and borders use `border-gray-200 dark:border-gray-700`.
 * Text-like fields share the single focus pattern; buttons, entries, workspace items and the
 * session checkbox keep their `focus-visible` outline. The measured geometry stays exact: a
 * 0.5 rem index dot (`size-2`), a 1 rem session checkbox (`size-4`), 36 px entry and workspace
 * rows (`min-h-9`), 32 px browser rows (`min-h-8`), 34 px and 30 px buttons, a 120 px / 30 %
 * terminal box, a 640 px / 760 px dialog and the 900 px and 520 px collapses.
 * @property {string} root - Page column, padding, base text colour and the under-520 padding.
 * @property {string} header - Header row holding the title and the create action.
 * @property {string} title - Page title typography.
 * @property {string} headerActions - Header action row holding the notice and the create button.
 * @property {string} notice - Success notice line.
 * @property {string} button - Base action button with its border, focus ring and disabled state.
 * @property {string} buttonPrimary - Brand primary button, repeating the button layout and focus tokens with the primary fill.
 * @property {string} buttonQuiet - Compact quiet button, repeating the button base.
 * @property {string} overlay - Fixed dialog backdrop.
 * @property {string} dialog - Create dialog surface with its width and height caps.
 * @property {string} sectionTitle - Section and dialog heading typography.
 * @property {string} hint - Dialog hint line.
 * @property {string} field - Labelled dialog field column.
 * @property {string} fieldControl - Dialog input, select and browser folder input with the text-field focus pattern.
 * @property {string} pathRow - Path field row with its browse action.
 * @property {string} fieldText - Path text input, repeating the control with its flexible basis.
 * @property {string} browser - Server-side folder picker surface.
 * @property {string} browserHeader - Folder picker header row.
 * @property {string} browserPath - Folder picker path code label.
 * @property {string} browserList - Folder picker directory list with its 200 px cap.
 * @property {string} browserEntry - One folder picker directory row.
 * @property {string} browserCreate - Folder picker create row.
 * @property {string} dialogActions - Dialog submit and cancel row.
 * @property {string} state - Status and error panel base.
 * @property {string} stateError - Error panel, repeating the state base with the error tone.
 * @property {string} empty - Muted empty and loading state line.
 * @property {string} resources - Workspace resources grid.
 * @property {string} projects - Assigned-projects panel surface.
 * @property {string} projectList - Assigned-projects list reset.
 * @property {string} project - One assigned-project row.
 * @property {string} projectName - Assigned-project name typography.
 * @property {string} projectKey - Assigned-project key chip.
 * @property {string} activity - Workspace activity panel surface.
 * @property {string} activityHeader - Activity panel header row.
 * @property {string} indexTag - Bounded-index tag surface and typography.
 * @property {string} indexDot - Complete bounded-index indicator dot.
 * @property {string} indexDotRunning - Running bounded-index indicator dot, repeating the dot layout with the warning fill and pulse.
 * @property {string} sessionList - Session row list reset.
 * @property {string} session - One active-session row.
 * @property {string} sessionArchived - One archived-session row, repeating the session base.
 * @property {string} sessionCheck - Session selection checkbox.
 * @property {string} sessionTitle - Session row title typography.
 * @property {string} sessionMeta - Session row metadata line.
 * @property {string} sessionActions - Session row action group.
 * @property {string} archived - Archived-session details container.
 * @property {string} archivedSummary - Archived-session details summary line.
 * @property {string} filesHeader - Files and editor pane header row.
 * @property {string} path - Current path label.
 * @property {string} entries - Workspace and file entry list reset.
 * @property {string} entry - One file or directory entry row.
 * @property {string} entryDirectory - Directory entry row, repeating the entry base.
 * @property {string} entryIcon - Directory or file glyph beside the entry name.
 * @property {string} workspaceItem - One workspace navigation item.
 * @property {string} workspaceActive - Selected workspace navigation item, repeating the workspace item layout tokens with the active palette.
 * @property {string} workspaceTitle - Workspace navigation title typography.
 * @property {string} layout - Three-pane workspace layout with its 900 px and 520 px collapses.
 * @property {string} listPane - Workspace navigation pane surface.
 * @property {string} filesPane - Files tree pane surface.
 * @property {string} editor - Editor pane surface; spans the full row under 900 px.
 * @property {string} editorSurface - Editor preview surface holding the file preview.
 * @property {string} editorSurfaceEmpty - Empty editor surface, repeating the editor surface base.
 * @property {string} terminal - Embedded terminal box surface.
 * @property {Readonly<Record<WorkspaceSessionStateTone, string>>} sessionStateTone - Session state badge per tone, each entry repeating the badge base.
 * @interface IHarnessWorkspacesPageTheme
 * @memberOf module:harness-ui/workspaces/harness-workspaces-page/theme
 */
export interface IHarnessWorkspacesPageTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly headerActions: string;
  readonly notice: string;
  readonly button: string;
  readonly buttonPrimary: string;
  readonly buttonQuiet: string;
  readonly overlay: string;
  readonly dialog: string;
  readonly sectionTitle: string;
  readonly hint: string;
  readonly field: string;
  readonly fieldControl: string;
  readonly pathRow: string;
  readonly fieldText: string;
  readonly browser: string;
  readonly browserHeader: string;
  readonly browserPath: string;
  readonly browserList: string;
  readonly browserEntry: string;
  readonly browserCreate: string;
  readonly dialogActions: string;
  readonly state: string;
  readonly stateError: string;
  readonly empty: string;
  readonly resources: string;
  readonly projects: string;
  readonly projectList: string;
  readonly project: string;
  readonly projectName: string;
  readonly projectKey: string;
  readonly activity: string;
  readonly activityHeader: string;
  readonly indexTag: string;
  readonly indexDot: string;
  readonly indexDotRunning: string;
  readonly sessionList: string;
  readonly session: string;
  readonly sessionArchived: string;
  readonly sessionCheck: string;
  readonly sessionTitle: string;
  readonly sessionMeta: string;
  readonly sessionActions: string;
  readonly archived: string;
  readonly archivedSummary: string;
  readonly filesHeader: string;
  readonly path: string;
  readonly entries: string;
  readonly entry: string;
  readonly entryDirectory: string;
  readonly entryIcon: string;
  readonly workspaceItem: string;
  readonly workspaceActive: string;
  readonly workspaceTitle: string;
  readonly layout: string;
  readonly listPane: string;
  readonly filesPane: string;
  readonly editor: string;
  readonly editorSurface: string;
  readonly editorSurfaceEmpty: string;
  readonly terminal: string;
  readonly sessionStateTone: Readonly<Record<WorkspaceSessionStateTone, string>>;
}

/**
 * @description Tailwind classes consumed by the harness workspaces page template.
 * @summary `as const satisfies` keeps every class string literal while the compiler forces the
 * `sessionStateTone` record to cover every {@link WorkspaceSessionStateTone}. Modifier slots and
 * record entries repeat the base classes they compose so each element carries exactly one
 * complete slot; equal-specificity colour utilities would otherwise let the compiled CSS order
 * decide.
 * @const harnessWorkspacesPageTheme
 * @type {IHarnessWorkspacesPageTheme}
 * @memberOf module:harness-ui/workspaces/harness-workspaces-page/theme
 */
export const harnessWorkspacesPageTheme = {
  root:
    'dcf-harness-workspaces flex h-full flex-col gap-3 p-3 text-gray-900 max-[520px]:p-2 dark:text-white',
  header: 'dcf-harness-workspaces__header flex items-center justify-between',
  title: 'dcf-harness-workspaces__title m-0 text-xl font-semibold',
  headerActions: 'dcf-harness-workspaces__header-actions flex flex-wrap items-center gap-2',
  notice: 'dcf-harness-workspaces__notice m-0 text-[0.82rem] text-success-700 dark:text-success-400',
  button:
    'dcf-harness-workspaces__button mt-2 inline-flex min-h-[34px] cursor-pointer items-center rounded-[0.625rem] border border-gray-200 bg-transparent px-3 font-[inherit] text-gray-900 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-55 dark:border-gray-700 dark:bg-transparent dark:text-white dark:focus-visible:outline-primary-400',
  buttonPrimary:
    'dcf-harness-workspaces__button dcf-harness-workspaces__button--primary mt-2 inline-flex min-h-[34px] cursor-pointer items-center rounded-[0.625rem] border px-3 font-[inherit] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-55 border-primary-600 bg-primary-500 text-white dark:border-primary-500 dark:bg-primary-500 dark:text-white dark:focus-visible:outline-primary-400',
  buttonQuiet:
    'dcf-harness-workspaces__button dcf-harness-workspaces__button--quiet mt-0 inline-flex min-h-[30px] cursor-pointer items-center rounded-[0.625rem] border border-gray-200 bg-transparent px-3 font-[inherit] text-[0.78rem] text-gray-900 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-55 dark:border-gray-700 dark:bg-transparent dark:text-white dark:focus-visible:outline-primary-400',
  overlay:
    'dcf-harness-workspaces__overlay fixed inset-0 z-[1000] flex items-center justify-center bg-gray-950/40 p-4 dark:bg-gray-950/70',
  dialog:
    'dcf-harness-workspaces__dialog flex max-h-[min(90vh,760px)] w-[min(640px,100%)] flex-col gap-3 overflow-auto rounded-[0.875rem] border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-white/[0.03]',
  sectionTitle: 'dcf-harness-workspaces__section-title m-0 text-[0.95rem] font-semibold',
  hint: 'dcf-harness-workspaces__hint m-0 text-[0.82rem] text-gray-500 dark:text-gray-400',
  field: 'dcf-harness-workspaces__field flex flex-col gap-1 text-[0.82rem]',
  fieldControl:
    'dcf-harness-workspaces__field-control min-h-9 w-full rounded-[0.625rem] border border-gray-200 bg-white px-[0.55rem] py-[0.4rem] font-[inherit] text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:focus:border-primary-300',
  pathRow: 'dcf-harness-workspaces__path-row flex flex-wrap items-stretch gap-2',
  fieldText:
    'dcf-harness-workspaces__field-control dcf-harness-workspaces__field-text min-h-9 w-full flex-[1_1_14rem] rounded-[0.625rem] border border-gray-200 bg-white px-[0.55rem] py-[0.4rem] font-[inherit] text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-700 dark:bg-white/[0.03] dark:text-white dark:focus:border-primary-300',
  browser:
    'dcf-harness-workspaces__browser flex flex-col gap-2 rounded-[0.625rem] border border-gray-200 p-2 dark:border-gray-700',
  browserHeader: 'dcf-harness-workspaces__browser-header flex flex-wrap items-center gap-2',
  browserPath:
    'dcf-harness-workspaces__browser-path min-w-0 flex-[1_1_auto] overflow-hidden text-ellipsis text-[0.74rem]',
  browserList:
    'dcf-harness-workspaces__browser-list m-0 flex max-h-[200px] list-none flex-col gap-[2px] overflow-auto p-0',
  browserEntry:
    'dcf-harness-workspaces__browser-entry min-h-8 w-full cursor-pointer rounded-[0.5rem] border-0 bg-transparent px-[0.45rem] py-1 text-left font-[inherit] text-gray-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:bg-transparent dark:text-white dark:hover:bg-white/10 dark:focus-visible:outline-primary-400',
  browserCreate: 'dcf-harness-workspaces__browser-create flex flex-wrap items-center gap-2',
  dialogActions: 'dcf-harness-workspaces__dialog-actions flex flex-wrap items-center gap-2',
  state: 'dcf-harness-workspaces__state rounded-[0.625rem] p-3 text-center',
  stateError:
    'dcf-harness-workspaces__state dcf-harness-workspaces__state--error rounded-[0.625rem] p-3 text-center text-error-600 dark:text-error-400',
  empty: 'dcf-harness-workspaces__empty m-0 text-[0.85rem] text-gray-500 dark:text-gray-400',
  resources:
    'dcf-harness-workspaces__resources grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] items-start gap-3',
  projects:
    'dcf-harness-workspaces__projects flex flex-col gap-2 rounded-[0.875rem] border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-white/[0.03]',
  projectList: 'dcf-harness-workspaces__project-list m-0 flex list-none flex-col gap-1 p-0',
  project:
    'dcf-harness-workspaces__project flex items-baseline gap-[0.4rem] rounded-[0.5rem] bg-gray-50 px-[0.35rem] py-1 dark:bg-white/[0.06]',
  projectName: 'dcf-harness-workspaces__project-name font-medium',
  projectKey: 'dcf-harness-workspaces__project-key font-mono text-xs text-gray-500 dark:text-gray-400',
  activity:
    'dcf-harness-workspaces__activity flex flex-col gap-2 rounded-[0.875rem] border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-white/[0.03]',
  activityHeader: 'dcf-harness-workspaces__activity-header flex flex-wrap items-center gap-2',
  indexTag:
    'dcf-harness-workspaces__index-tag inline-flex items-center gap-[0.35rem] rounded-full border border-gray-200 bg-gray-50 px-2 py-[0.15rem] text-[0.72rem] text-gray-500 tabular-nums dark:border-gray-700 dark:bg-white/[0.06] dark:text-gray-400',
  indexDot:
    'dcf-harness-workspaces__index-dot inline-block size-2 flex-none rounded-full bg-success-500 dark:bg-success-400',
  indexDotRunning:
    'dcf-harness-workspaces__index-dot dcf-harness-workspaces__index-dot--running inline-block size-2 flex-none animate-pulse rounded-full bg-warning-500 dark:bg-warning-400',
  sessionList: 'dcf-harness-workspaces__session-list m-0 flex list-none flex-col gap-[2px] p-0',
  session:
    'dcf-harness-workspaces__session flex flex-wrap items-center gap-2 rounded-[0.5rem] bg-gray-50 px-2 py-[0.35rem] dark:bg-white/[0.06]',
  sessionArchived:
    'dcf-harness-workspaces__session dcf-harness-workspaces__session--archived flex flex-wrap items-center gap-2 rounded-[0.5rem] bg-gray-50 px-2 py-[0.35rem] opacity-[0.85] dark:bg-white/[0.06]',
  sessionCheck:
    'dcf-harness-workspaces__session-check size-4 accent-primary-500 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:accent-primary-400 dark:focus-visible:outline-primary-400',
  sessionTitle: 'dcf-harness-workspaces__session-title font-medium [overflow-wrap:anywhere]',
  sessionMeta:
    'dcf-harness-workspaces__session-meta text-[0.72rem] text-gray-500 dark:text-gray-400',
  sessionActions: 'dcf-harness-workspaces__session-actions ms-auto inline-flex gap-1',
  archived: 'dcf-harness-workspaces__archived flex flex-col gap-[0.35rem]',
  archivedSummary:
    'dcf-harness-workspaces__archived-summary cursor-pointer text-[0.82rem] text-gray-500 dark:text-gray-400',
  filesHeader: 'dcf-harness-workspaces__files-header mb-2 flex flex-wrap items-center gap-2',
  path: 'dcf-harness-workspaces__path break-all text-[0.72rem] text-gray-500 dark:text-gray-400',
  entries: 'dcf-harness-workspaces__entries m-0 flex list-none flex-col gap-[2px] p-0',
  entry:
    'dcf-harness-workspaces__entry flex min-h-9 w-full cursor-pointer items-center gap-[0.4rem] rounded-[0.5rem] border border-transparent bg-transparent px-2 py-[0.35rem] text-left font-[inherit] text-gray-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-transparent dark:bg-transparent dark:text-white dark:hover:bg-white/10 dark:focus-visible:outline-primary-400',
  entryDirectory:
    'dcf-harness-workspaces__entry dcf-harness-workspaces__entry--directory flex min-h-9 w-full cursor-pointer items-center gap-[0.4rem] rounded-[0.5rem] border border-transparent bg-transparent px-2 py-[0.35rem] text-left font-[inherit] font-medium text-gray-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-transparent dark:bg-transparent dark:text-white dark:hover:bg-white/10 dark:focus-visible:outline-primary-400',
  entryIcon: 'dcf-harness-workspaces__entry-icon flex-none',
  workspaceItem:
    'dcf-harness-workspaces__workspace flex min-h-9 w-full cursor-pointer flex-col items-start gap-[0.4rem] rounded-[0.5rem] border border-transparent bg-transparent px-2 py-[0.35rem] text-left font-[inherit] text-gray-900 hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:border-transparent dark:bg-transparent dark:text-white dark:hover:bg-white/10 dark:focus-visible:outline-primary-400',
  workspaceActive:
    'dcf-harness-workspaces__workspace dcf-harness-workspaces__workspace--active flex min-h-9 w-full cursor-pointer flex-col items-start gap-[0.4rem] rounded-[0.5rem] border px-2 py-[0.35rem] text-left font-[inherit] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 border-primary-500 bg-primary-50 text-primary-500 hover:bg-primary-50 dark:border-primary-400 dark:bg-primary-500/[0.12] dark:text-primary-400 dark:hover:bg-primary-500/[0.12] dark:focus-visible:outline-primary-400',
  workspaceTitle: 'dcf-harness-workspaces__workspace-title font-medium',
  layout:
    'dcf-harness-workspaces__layout grid min-h-0 flex-1 grid-cols-[minmax(180px,220px)_minmax(200px,260px)_minmax(0,1fr)] gap-3 max-[900px]:grid-cols-2 max-[520px]:grid-cols-1',
  listPane:
    'dcf-harness-workspaces__list min-h-0 min-w-0 overflow-auto rounded-[0.625rem] border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-white/[0.03]',
  filesPane:
    'dcf-harness-workspaces__files min-h-0 min-w-0 overflow-auto rounded-[0.625rem] border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-white/[0.03]',
  editor:
    'dcf-harness-workspaces__editor flex min-h-0 min-w-0 flex-col gap-2 overflow-hidden rounded-[0.625rem] border border-gray-200 bg-white p-2 max-[900px]:col-span-full dark:border-gray-700 dark:bg-white/[0.03]',
  editorSurface:
    'dcf-harness-workspaces__editor-surface flex min-h-0 flex-[1_1_auto] flex-col overflow-hidden',
  editorSurfaceEmpty:
    'dcf-harness-workspaces__editor-surface dcf-harness-workspaces__editor-surface--empty flex min-h-0 flex-[1_1_auto] flex-col items-center justify-center overflow-hidden rounded-[0.625rem] border border-dashed border-gray-200 p-4 text-center dark:border-gray-700',
  terminal: 'dcf-harness-workspaces__terminal max-h-[30%] min-h-[120px] flex-none overflow-auto',
  sessionStateTone: {
    running:
      'dcf-harness-workspaces__session-state dcf-harness-workspaces__session-state--running rounded-full border border-success-500 px-[0.45rem] py-[0.05rem] text-[0.7rem] text-success-700 capitalize dark:border-success-400 dark:text-success-400',
    waiting:
      'dcf-harness-workspaces__session-state dcf-harness-workspaces__session-state--waiting rounded-full border border-warning-500 px-[0.45rem] py-[0.05rem] text-[0.7rem] text-warning-700 capitalize dark:border-warning-400 dark:text-warning-400',
    idle:
      'dcf-harness-workspaces__session-state dcf-harness-workspaces__session-state--idle rounded-full border border-gray-200 px-[0.45rem] py-[0.05rem] text-[0.7rem] text-gray-500 capitalize dark:border-gray-700 dark:text-gray-400',
    archived:
      'dcf-harness-workspaces__session-state dcf-harness-workspaces__session-state--archived rounded-full border border-gray-200 px-[0.45rem] py-[0.05rem] text-[0.7rem] text-gray-500 capitalize opacity-70 dark:border-gray-700 dark:text-gray-400',
  },
} as const satisfies IHarnessWorkspacesPageTheme;
