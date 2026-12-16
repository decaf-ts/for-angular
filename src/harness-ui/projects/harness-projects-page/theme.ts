/**
 * @module harness-ui/projects/harness-projects-page/theme
 * @description Tailwind class slots of the harness projects page.
 * @summary Holds the constants, interfaces and types that belong only to
 * {@link HarnessProjectsPage}. Every slot is a plain Tailwind class string; a class that changes
 * between palettes carries its `dark:` counterpart in the same string, and every colour comes from
 * the library palette. There is no off-palette value, no `color-mix` literal and no
 * alias-variable fallback. Modifier slots (`buttonGhost`, `stateError`, `cardActive`,
 * `navItemStatic`, `navItemActive`, `inspectorAction`, `formWide`, `fieldTextarea`) repeat the base
 * classes they compose, so the template applies exactly one complete slot per element. The
 * `healthDot` and `pillTone` records repeat their indicator base per tone, and `markTones` holds the
 * five palette backgrounds that replace the former runtime per-project gradient.
 */

/**
 * @description Editing mode of the page's single create/edit dialog.
 * @summary `idle` keeps the dialog closed; `create` and `edit` open it for a new or an existing
 * project.
 * @typedef {'idle' | 'create' | 'edit'} EditorMode
 */
export type EditorMode = 'idle' | 'create' | 'edit';

/**
 * @description Health tone derived for a project card.
 * @summary Keys both tone records of the theme; `healthTone` in the component returns it.
 * @typedef {'success' | 'warning' | 'danger'} ProjectHealthTone
 */
export type ProjectHealthTone = 'success' | 'warning' | 'danger';

/**
 * @description Tailwind class slots rendered by the harness projects page.
 * @summary Colours come from the palette (`gray-*`, `white`, `primary-*`, `success-*`,
 * `warning-*`, `error-*`); the muted pairing is `text-gray-500 dark:text-gray-400`, page surfaces
 * are `bg-white dark:bg-white/[0.03]` over the `bg-gray-50 dark:bg-gray-950` ground, and borders
 * are `border-gray-200 dark:border-gray-700`. Text-like fields share the single focus pattern;
 * buttons, links, the card hit area and the table wrap keep their `focus-visible` outline.
 * @property {string} root - Page column: ground, padding, text colour and the under-640 padding.
 * @property {string} header - Header row holding the title and the create action.
 * @property {string} title - Page title typography.
 * @property {string} button - Brand primary button with its focus ring and disabled state.
 * @property {string} buttonGhost - Secondary transparent button, repeating the button base.
 * @property {string} state - Loading, empty and filtered-empty panel.
 * @property {string} stateError - Error panel, repeating the state base with the error border.
 * @property {string} summary - Summary strip grid with the under-640 two-column layout.
 * @property {string} metric - One summary metric tile.
 * @property {string} metricLabel - Uppercase summary metric label.
 * @property {string} metricValue - Summary metric value with tabular figures.
 * @property {string} statSub - Metric sub-line and stat caption.
 * @property {string} list - Project card grid: three, then two, then one column.
 * @property {string} card - One project card surface and column layout.
 * @property {string} cardActive - Selected project card, repeating the card base.
 * @property {string} cardHit - Full-card select hit area with its focus-visible outline.
 * @property {string} itemName - Project name typography.
 * @property {string} itemKey - Monospace project key chip.
 * @property {string} itemDescription - Project description line.
 * @property {string} cardFacts - Project fact row.
 * @property {string} fact - One project fact column.
 * @property {string} factTerm - Uppercase project fact term.
 * @property {string} factValue - Project fact value.
 * @property {string} pill - Neutral chip base.
 * @property {string} pillBrand - Brand chip (current project), repeating the pill base.
 * @property {string} link - Inline edit action over the card footer.
 * @property {string} layout - Sidebar, main column and inspector grid; three, then two, then one
 * column.
 * @property {string} sidebar - Project navigation sidebar; a wrapped row under 1024 px.
 * @property {string} sidebarHead - Sidebar heading block.
 * @property {string} sidebarTitle - Sidebar heading typography.
 * @property {string} search - Project search field with the text-field focus pattern.
 * @property {string} navSection - Uppercase sidebar section label.
 * @property {string} nav - Sidebar navigation list reset.
 * @property {string} navItem - Project navigation button row.
 * @property {string} navItemStatic - Non-interactive sidebar row, repeating the nav item base.
 * @property {string} navItemActive - Selected project navigation row, repeating the nav item base.
 * @property {string} navName - Project name with ellipsis.
 * @property {string} navTrail - Active marker of the selected project row.
 * @property {string} dot - Small project identity dot (colour comes from `markTones`).
 * @property {string} sidebarFoot - Sidebar footer count line.
 * @property {string} main - Main column holding the summary, cards and activity table.
 * @property {string} projHead - Card header row with the mark, identity and current chip.
 * @property {string} mark - Project initials mark layout (background comes from `markTones`).
 * @property {string} projIdentity - Card identity column.
 * @property {string} projRepo - Monospace workspace label under the project key.
 * @property {string} kpis - Card KPI row.
 * @property {string} mini - One card KPI tile.
 * @property {string} miniValue - Card KPI value.
 * @property {string} miniLabel - Card KPI uppercase label.
 * @property {string} health - Card health row.
 * @property {string} projFoot - Card footer with the visibility chip and the edit action.
 * @property {string} cardTitle - Section heading typography of the activity and inspector heads.
 * @property {string} activity - Activity table section surface.
 * @property {string} activityHead - Activity section header row.
 * @property {string} tableWrap - Focusable horizontal table wrapper.
 * @property {string} table - Activity table.
 * @property {string} tableHead - Activity table header cell.
 * @property {string} tableCell - Activity table body cell.
 * @property {string} tableStrong - Project name cell, repeating the table cell base.
 * @property {string} mono - Monospace value text.
 * @property {string} inspector - Project inspector surface; spans the full row under 1280 px.
 * @property {string} inspectorHead - Inspector heading block.
 * @property {string} inspectorSub - Inspector subtitle.
 * @property {string} inspectorBody - Inspector body column.
 * @property {string} chipRow - Inspector chip row.
 * @property {string} fieldBlock - One labelled inspector block.
 * @property {string} fieldLabel - Uppercase inspector block label.
 * @property {string} member - Agent member row.
 * @property {string} avatar - Agent avatar layout (background comes from `markTones`).
 * @property {string} memberName - Agent member name.
 * @property {string} memberRole - Trailing agent member role.
 * @property {string} seg - Credential scope segmented control track.
 * @property {string} segItem - One segmented control item.
 * @property {string} segItemActive - Selected segmented item, repeating the segmented item base.
 * @property {string} muted - Muted inspector hint text.
 * @property {string} rowline - Inspector key/value row with its top border.
 * @property {string} rowlineLabel - Inspector row label.
 * @property {string} rowlineDesc - Inspector row description.
 * @property {string} inspectorAction - Full-width inspector action, repeating the ghost button.
 * @property {string} overlay - Fixed dialog backdrop.
 * @property {string} dialog - Create/edit dialog surface with the 640 px width cap.
 * @property {string} form - Dialog form grid; one column under 640 px.
 * @property {string} formTitle - Dialog title row.
 * @property {string} formError - Dialog error line.
 * @property {string} formWide - Full-width dialog field, repeating the field base.
 * @property {string} formActions - Dialog action row.
 * @property {string} confirm - Inline workspace reassign confirmation panel.
 * @property {string} confirmText - Reassign confirmation message.
 * @property {string} field - Dialog field label column.
 * @property {string} fieldControl - Dialog input and select with the text-field focus pattern.
 * @property {string} fieldTextarea - Dialog textarea, repeating the control with a taller minimum.
 * @property {Readonly<Record<ProjectHealthTone, string>>} healthDot - Health indicator per tone,
 * each entry repeating the indicator base.
 * @property {Readonly<Record<ProjectHealthTone, string>>} pillTone - Health chip per tone, each
 * entry repeating the pill base.
 * @property {readonly string[]} markTones - Five palette backgrounds that paint the project mark,
 * the sidebar dot and the agent avatar, in place of the former runtime gradient.
 * @interface IHarnessProjectsPageTheme
 * @memberOf module:harness-ui/projects/harness-projects-page/theme
 */
export interface IHarnessProjectsPageTheme {
  readonly root: string;
  readonly header: string;
  readonly title: string;
  readonly button: string;
  readonly buttonGhost: string;
  readonly state: string;
  readonly stateError: string;
  readonly summary: string;
  readonly metric: string;
  readonly metricLabel: string;
  readonly metricValue: string;
  readonly statSub: string;
  readonly list: string;
  readonly card: string;
  readonly cardActive: string;
  readonly cardHit: string;
  readonly itemName: string;
  readonly itemKey: string;
  readonly itemDescription: string;
  readonly cardFacts: string;
  readonly fact: string;
  readonly factTerm: string;
  readonly factValue: string;
  readonly pill: string;
  readonly pillBrand: string;
  readonly link: string;
  readonly layout: string;
  readonly sidebar: string;
  readonly sidebarHead: string;
  readonly sidebarTitle: string;
  readonly search: string;
  readonly navSection: string;
  readonly nav: string;
  readonly navItem: string;
  readonly navItemStatic: string;
  readonly navItemActive: string;
  readonly navName: string;
  readonly navTrail: string;
  readonly dot: string;
  readonly sidebarFoot: string;
  readonly main: string;
  readonly projHead: string;
  readonly mark: string;
  readonly projIdentity: string;
  readonly projRepo: string;
  readonly kpis: string;
  readonly mini: string;
  readonly miniValue: string;
  readonly miniLabel: string;
  readonly health: string;
  readonly projFoot: string;
  readonly cardTitle: string;
  readonly activity: string;
  readonly activityHead: string;
  readonly tableWrap: string;
  readonly table: string;
  readonly tableHead: string;
  readonly tableCell: string;
  readonly tableStrong: string;
  readonly mono: string;
  readonly inspector: string;
  readonly inspectorHead: string;
  readonly inspectorSub: string;
  readonly inspectorBody: string;
  readonly chipRow: string;
  readonly fieldBlock: string;
  readonly fieldLabel: string;
  readonly member: string;
  readonly avatar: string;
  readonly memberName: string;
  readonly memberRole: string;
  readonly seg: string;
  readonly segItem: string;
  readonly segItemActive: string;
  readonly muted: string;
  readonly rowline: string;
  readonly rowlineLabel: string;
  readonly rowlineDesc: string;
  readonly inspectorAction: string;
  readonly overlay: string;
  readonly dialog: string;
  readonly form: string;
  readonly formTitle: string;
  readonly formError: string;
  readonly formWide: string;
  readonly formActions: string;
  readonly confirm: string;
  readonly confirmText: string;
  readonly field: string;
  readonly fieldControl: string;
  readonly fieldTextarea: string;
  readonly healthDot: Readonly<Record<ProjectHealthTone, string>>;
  readonly pillTone: Readonly<Record<ProjectHealthTone, string>>;
  readonly markTones: readonly string[];
}

/**
 * @description Tailwind classes consumed by the harness projects page template.
 * @summary `as const satisfies` keeps every class string literal while the compiler forces the
 * `healthDot` and `pillTone` records to cover every {@link ProjectHealthTone}. Modifier slots and
 * record entries repeat the base classes they compose so each element carries exactly one complete
 * slot; equal-specificity colour utilities would otherwise let the compiled CSS order decide.
 * @const harnessProjectsPageTheme
 * @type {IHarnessProjectsPageTheme}
 * @memberOf module:harness-ui/projects/harness-projects-page/theme
 */
export const harnessProjectsPageTheme = {
  root:
    'dcf-harness-projects-page flex flex-col gap-3 bg-gray-50 p-3 text-gray-900 max-[640px]:p-2 dark:bg-gray-950 dark:text-white',
  header: 'dcf-harness-projects-page__header flex flex-wrap items-center justify-between gap-2',
  title: 'dcf-harness-projects-page__title m-0 text-xl font-semibold',
  button:
    'dcf-harness-projects-page__button inline-flex min-h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border border-primary-600 bg-primary-500 px-3 font-[inherit] text-white transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-primary-500 dark:bg-primary-500 dark:text-white dark:hover:bg-primary-400 dark:focus-visible:outline-primary-400',
  buttonGhost:
    'dcf-harness-projects-page__button dcf-harness-projects-page__button--ghost inline-flex min-h-9 cursor-pointer items-center justify-center rounded-[0.625rem] border border-gray-200 bg-transparent px-3 font-[inherit] text-gray-900 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-transparent dark:text-white dark:hover:bg-white/[0.06] dark:focus-visible:outline-primary-400',
  state:
    'dcf-harness-projects-page__state rounded-[0.625rem] p-4 text-center text-sm text-gray-500 dark:text-gray-400',
  stateError:
    'dcf-harness-projects-page__state dcf-harness-projects-page__state--error rounded-[0.625rem] border border-error-500 p-4 text-center text-sm text-error-600 dark:border-error-600 dark:text-error-400',
  summary:
    'dcf-harness-projects-page__summary grid grid-cols-4 gap-2 rounded-[0.875rem] border border-gray-200 bg-white p-3 max-[640px]:grid-cols-2 dark:border-gray-700 dark:bg-white/[0.03]',
  metric:
    'dcf-harness-projects-page__metric flex min-w-0 flex-col gap-[0.15rem] rounded-lg bg-gray-50 px-2.5 py-2 dark:bg-white/[0.06]',
  metricLabel:
    'dcf-harness-projects-page__metric-label text-[0.68rem] tracking-[0.04em] text-gray-500 uppercase dark:text-gray-400',
  metricValue: 'dcf-harness-projects-page__metric-value text-[1.2rem] font-bold tabular-nums',
  statSub: 'dcf-harness-projects-page__stat-sub text-[10.5px] text-gray-500 dark:text-gray-400',
  list: 'dcf-harness-projects-page__list m-0 grid list-none grid-cols-3 gap-3 p-0 max-[1024px]:grid-cols-2 max-[640px]:grid-cols-1',
  card:
    'dcf-harness-projects-page__card relative flex min-w-0 cursor-pointer flex-col gap-2 rounded-[0.875rem] border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-white/[0.03]',
  cardActive:
    'dcf-harness-projects-page__card dcf-harness-projects-page__card--active relative flex min-w-0 cursor-pointer flex-col gap-2 rounded-[0.875rem] border border-primary-500 bg-white p-3 ring-2 ring-primary-500/25 dark:border-primary-400 dark:bg-white/[0.03] dark:ring-primary-400/25',
  cardHit:
    'dcf-harness-projects-page__card-hit absolute inset-0 cursor-pointer rounded-[inherit] border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400',
  itemName: 'dcf-harness-projects-page__item-name font-semibold',
  itemKey:
    'dcf-harness-projects-page__item-key rounded-md border border-gray-200 px-[0.4rem] py-[0.05rem] font-mono text-[0.8rem] text-gray-500 dark:border-gray-700 dark:text-gray-400',
  itemDescription:
    'dcf-harness-projects-page__item-description m-0 text-[0.85rem] text-gray-500 dark:text-gray-400',
  cardFacts: 'dcf-harness-projects-page__card-facts m-0 flex flex-wrap gap-3',
  fact: 'dcf-harness-projects-page__fact flex min-w-0 flex-col gap-[0.1rem]',
  factTerm:
    'dcf-harness-projects-page__fact-term text-[0.7rem] tracking-[0.04em] text-gray-500 uppercase dark:text-gray-400',
  factValue: 'dcf-harness-projects-page__fact-value m-0 text-[0.85rem]',
  pill:
    'dcf-harness-projects-page__pill inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-2 py-[0.05rem] text-[0.75rem] dark:border-gray-700 dark:bg-white/[0.06]',
  pillBrand:
    'dcf-harness-projects-page__pill dcf-harness-projects-page__pill--brand inline-flex items-center rounded-full border border-transparent bg-primary-50 px-2 py-[0.05rem] text-[0.75rem] text-primary-600 dark:bg-primary-500/[0.12] dark:text-primary-400',
  link:
    'dcf-harness-projects-page__link inline-flex min-h-9 cursor-pointer items-center justify-center self-start rounded-[0.625rem] border border-gray-200 bg-transparent px-3 font-[inherit] text-primary-600 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-primary-400 dark:focus-visible:outline-primary-400',
  layout:
    'dcf-harness-projects-page__layout grid min-h-0 grid-cols-[minmax(180px,220px)_minmax(0,1fr)_minmax(220px,280px)] items-start gap-3 max-[1280px]:grid-cols-[minmax(160px,200px)_minmax(0,1fr)] max-[1024px]:grid-cols-1',
  sidebar:
    'dcf-harness-projects-page__sidebar flex flex-col gap-1 rounded-[0.875rem] border border-gray-200 bg-white p-2 max-[1024px]:flex-row max-[1024px]:flex-wrap max-[1024px]:items-center dark:border-gray-700 dark:bg-white/[0.03]',
  sidebarHead: 'dcf-harness-projects-page__sidebar-head px-1.5 pt-1 pb-1.5',
  sidebarTitle: 'dcf-harness-projects-page__sidebar-title text-[0.85rem] font-bold',
  search:
    'dcf-harness-projects-page__search mx-0.5 mb-1.5 min-h-8 rounded-lg border border-gray-300 bg-white px-2 font-[inherit] text-xs text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300',
  navSection:
    'dcf-harness-projects-page__nav-section px-1.5 pt-2 pb-0.5 text-[10px] font-bold tracking-[0.06em] text-gray-500 uppercase dark:text-gray-400',
  nav: 'dcf-harness-projects-page__nav m-0 flex list-none flex-col gap-px p-0',
  navItem:
    'dcf-harness-projects-page__nav-item flex w-full cursor-pointer items-center gap-2 rounded-md border-none bg-transparent px-2 py-1.5 text-start font-[inherit] text-xs text-gray-900 hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:text-white dark:hover:bg-white/[0.06] dark:focus-visible:outline-primary-400',
  navItemStatic:
    'dcf-harness-projects-page__nav-item dcf-harness-projects-page__nav-item--static flex w-full cursor-default items-center gap-2 rounded-md border-none bg-transparent px-2 py-1.5 text-start font-[inherit] text-xs text-gray-500 dark:text-gray-400',
  navItemActive:
    'dcf-harness-projects-page__nav-item dcf-harness-projects__nav-item--active flex w-full cursor-pointer items-center gap-2 rounded-md border-none bg-primary-50 px-2 py-1.5 text-start font-[inherit] text-xs font-semibold text-primary-600 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:bg-primary-500/[0.12] dark:text-primary-400 dark:hover:bg-primary-500/[0.12] dark:focus-visible:outline-primary-400',
  navName: 'dcf-harness-projects-page__nav-name truncate',
  navTrail: 'dcf-harness-projects-page__nav-trail ms-auto text-[9.5px] text-primary-600 dark:text-primary-400',
  dot: 'dcf-harness-projects-page__dot inline-block h-2 w-2 flex-none rounded-full',
  sidebarFoot:
    'dcf-harness-projects-page__sidebar-foot mt-auto px-1.5 pt-2 pb-0.5 text-[11px] text-gray-500 dark:text-gray-400',
  main: 'dcf-harness-projects-page__main flex min-w-0 flex-col gap-3',
  projHead: 'dcf-harness-projects-page__proj-head flex items-center gap-[9px]',
  mark: 'dcf-harness-projects-page__mark grid h-[34px] w-[34px] flex-none place-items-center rounded-lg text-xs font-extrabold text-white dark:text-white',
  projIdentity: 'dcf-harness-projects-page__proj-identity flex min-w-0 flex-col gap-px',
  projRepo:
    'dcf-harness-projects-page__proj-repo truncate font-mono text-[10px] text-gray-500 dark:text-gray-400',
  kpis: 'dcf-harness-projects-page__kpis grid grid-cols-3 gap-1.5',
  mini: 'dcf-harness-projects-page__mini flex flex-col gap-px rounded-md bg-gray-50 px-2 py-1.5 dark:bg-white/[0.06]',
  miniValue: 'dcf-harness-projects-page__mini-value text-[13px] font-bold tabular-nums',
  miniLabel:
    'dcf-harness-projects-page__mini-label text-[9px] tracking-[0.04em] text-gray-500 uppercase dark:text-gray-400',
  health: 'dcf-harness-projects-page__health flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400',
  projFoot:
    'dcf-harness-projects-page__proj-foot flex items-center gap-1.5 border-t border-gray-200 pt-2 dark:border-gray-700',
  cardTitle: 'dcf-harness-projects-page__card-title m-0 text-[0.9rem] font-bold',
  activity:
    'dcf-harness-projects-page__activity flex flex-col gap-2 rounded-[0.875rem] border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-white/[0.03]',
  activityHead: 'dcf-harness-projects-page__activity-head flex items-center justify-between',
  tableWrap:
    'dcf-harness-projects-page__table-wrap overflow-x-auto rounded-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 dark:focus-visible:outline-primary-400',
  table: 'dcf-harness-projects-page__table w-full border-collapse text-[0.78rem]',
  tableHead:
    'dcf-harness-projects-page__table-head whitespace-nowrap border-b border-gray-200 px-2 py-[7px] text-start text-[0.68rem] tracking-[0.05em] text-gray-500 uppercase dark:border-gray-700 dark:text-gray-400',
  tableCell:
    'dcf-harness-projects-page__table-cell whitespace-nowrap border-b border-gray-200 px-2 py-[7px] text-start dark:border-gray-700',
  tableStrong:
    'dcf-harness-projects-page__table-cell dcf-harness-projects-page__table-strong flex items-center gap-[7px] whitespace-nowrap border-b border-gray-200 px-2 py-[7px] text-start font-semibold dark:border-gray-700',
  mono: 'dcf-harness-projects-page__mono font-mono',
  inspector:
    'dcf-harness-projects-page__inspector flex flex-col gap-1 rounded-[0.875rem] border border-gray-200 bg-white p-2 max-[1280px]:col-span-full dark:border-gray-700 dark:bg-white/[0.03]',
  inspectorHead: 'dcf-harness-projects-page__inspector-head flex flex-col gap-0.5 px-1 pt-1 pb-1.5',
  inspectorSub: 'dcf-harness-projects-page__inspector-sub m-0 text-[11px] text-gray-500 dark:text-gray-400',
  inspectorBody: 'dcf-harness-projects-page__inspector-body flex flex-col gap-2.5 p-1',
  chipRow: 'dcf-harness-projects-page__chip-row flex flex-wrap gap-[5px]',
  fieldBlock: 'dcf-harness-projects-page__field-block flex flex-col gap-[5px]',
  fieldLabel:
    'dcf-harness-projects-page__field-label text-[10px] font-bold tracking-[0.06em] text-gray-500 uppercase dark:text-gray-400',
  member: 'dcf-harness-projects-page__member flex items-center gap-[7px] text-xs',
  avatar:
    'dcf-harness-projects-page__avatar grid h-[22px] w-[22px] flex-none place-items-center rounded-full text-[9px] font-bold text-white dark:text-white',
  memberName: 'dcf-harness-projects-page__member-name font-medium',
  memberRole:
    'dcf-harness-projects-page__member-role ms-auto text-[10px] text-gray-500 dark:text-gray-400',
  seg: 'dcf-harness-projects-page__seg flex rounded-lg bg-gray-100 p-0.5 dark:bg-white/[0.06]',
  segItem:
    'dcf-harness-projects-page__seg-item flex-1 rounded-md px-1.5 py-[5px] text-center text-[11px] text-gray-500 dark:text-gray-400',
  segItemActive:
    'dcf-harness-projects-page__seg-item dcf-harness-projects-page__seg-item--active flex-1 rounded-md bg-white px-1.5 py-[5px] text-center text-[11px] font-semibold text-gray-900 dark:bg-white/10 dark:text-white',
  muted: 'dcf-harness-projects-page__muted m-0 text-[10.5px] leading-[1.4] text-gray-500 dark:text-gray-400',
  rowline:
    'dcf-harness-projects-page__rowline flex items-center justify-between gap-2 border-t border-gray-200 py-[7px] text-[11.5px] dark:border-gray-700',
  rowlineLabel: 'dcf-harness-projects-page__rowline-label font-semibold',
  rowlineDesc:
    'dcf-harness-projects-page__rowline-desc text-[10.5px] text-gray-500 dark:text-gray-400',
  inspectorAction:
    'dcf-harness-projects-page__button dcf-harness-projects-page__button--ghost dcf-harness-projects-page__inspector-action inline-flex min-h-9 w-full cursor-pointer items-center justify-center rounded-[0.625rem] border border-gray-200 bg-transparent px-3 font-[inherit] text-gray-900 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-transparent dark:text-white dark:hover:bg-white/[0.06] dark:focus-visible:outline-primary-400',
  overlay:
    'dcf-harness-projects-page__overlay fixed inset-0 z-[1000] flex items-center justify-center bg-gray-950/40 p-4 dark:bg-gray-950/70',
  dialog:
    'dcf-harness-projects-page__dialog max-h-[min(90vh,720px)] w-[min(640px,100%)] overflow-auto rounded-[0.875rem] border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900',
  form: 'dcf-harness-projects-page__form grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3 p-4 max-[640px]:grid-cols-1',
  formTitle: 'dcf-harness-projects-page__form-title col-span-full m-0 text-base',
  formError: 'dcf-harness-projects-page__form-error col-span-full m-0 text-error-600 dark:text-error-400',
  formWide:
    'dcf-harness-projects-page__field dcf-harness-projects-page__field--wide col-span-full flex flex-col gap-1 text-[0.85rem]',
  formActions: 'dcf-harness-projects-page__form-actions col-span-full flex gap-2',
  confirm:
    'dcf-harness-projects-page__confirm col-span-full flex flex-col gap-2 rounded-[0.625rem] border border-warning-500 bg-warning-50 p-2 dark:border-warning-600 dark:bg-warning-500/10',
  confirmText: 'dcf-harness-projects-page__confirm-text m-0 text-[0.82rem]',
  field: 'dcf-harness-projects-page__field flex flex-col gap-1 text-[0.85rem]',
  fieldControl:
    'dcf-harness-projects-page__field-control min-h-9 rounded-[0.625rem] border border-gray-300 bg-white px-[0.55rem] py-[0.4rem] font-[inherit] text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300',
  fieldTextarea:
    'dcf-harness-projects-page__field-control dcf-harness-projects-page__field-textarea min-h-24 resize-y rounded-[0.625rem] border border-gray-300 bg-white px-[0.55rem] py-[0.4rem] font-[inherit] text-gray-900 focus:border-primary-500 focus:ring-3 focus:ring-primary-500/20 focus:outline-hidden dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:border-primary-300',
  healthDot: {
    success:
      'dcf-harness-projects-page__health-dot h-2 w-2 flex-none rounded-full bg-success-500 dark:bg-success-400',
    warning:
      'dcf-harness-projects-page__health-dot h-2 w-2 flex-none rounded-full bg-warning-500 dark:bg-warning-400',
    danger:
      'dcf-harness-projects-page__health-dot h-2 w-2 flex-none rounded-full bg-error-500 dark:bg-error-400',
  },
  pillTone: {
    success:
      'dcf-harness-projects-page__pill inline-flex items-center rounded-full border border-success-400 bg-gray-50 px-2 py-[0.05rem] text-[0.75rem] text-success-700 dark:border-success-600 dark:bg-white/[0.06] dark:text-success-400',
    warning:
      'dcf-harness-projects-page__pill inline-flex items-center rounded-full border border-warning-400 bg-gray-50 px-2 py-[0.05rem] text-[0.75rem] text-warning-700 dark:border-warning-600 dark:bg-white/[0.06] dark:text-warning-400',
    danger:
      'dcf-harness-projects-page__pill inline-flex items-center rounded-full border border-error-400 bg-gray-50 px-2 py-[0.05rem] text-[0.75rem] text-error-700 dark:border-error-600 dark:bg-white/[0.06] dark:text-error-400',
  },
  markTones: [
    'dcf-harness-projects-page__mark--tone-1 bg-primary-600 dark:bg-primary-500',
    'dcf-harness-projects-page__mark--tone-2 bg-success-600 dark:bg-success-500',
    'dcf-harness-projects-page__mark--tone-3 bg-warning-600 dark:bg-warning-500',
    'dcf-harness-projects-page__mark--tone-4 bg-error-600 dark:bg-error-500',
    'dcf-harness-projects-page__mark--tone-5 bg-gray-600 dark:bg-gray-500',
  ],
} as const satisfies IHarnessProjectsPageTheme;
