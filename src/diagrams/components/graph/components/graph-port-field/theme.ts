/**
 * @module for-angular/graph/components/graph-port-field/theme
 * @description Theme class map and types of the graph port field editor.
 * @summary Every slot is a Tailwind utility string or a `--dcf-control-height` fraction. Light
 * and dark palettes are expressed through `dark:` utilities driven by `html.dcf-palette-dark`;
 * the component carries no stylesheet. The flat n8n look is a neutral field card with a small
 * round port toggle, compact mode chips and a quiet preview block.
 */

/**
 * @description Class map of the graph port field editor.
 * @summary Every slot is a plain Tailwind class string. Compact chips and the port dot follow
 * `--dcf-control-height` fractions with `max(...)` floors so the WCAG 2.5.8 minimum survives any
 * control-size override; the port dot keeps its visual size and expands its hit area through
 * `.dcf-touch-target-hit`.
 * @property {string} root - Field card base: flat surface, 1px border, rounding and padding.
 * @property {string} rootPort - Port-mode accent: brand border and tinted surface.
 * @property {string} rootFlat - Borderless field row used by the flat node-details variant.
 * @property {string} rootPortFlat - Port-mode text accent of the flat variant.
 * @property {string} labelFlat - Flat-variant field label (sentence case above the control).
 * @property {string} rootOutput - Output-port accent: success-coloured left edge.
 * @property {string} ball - Port toggle base (kit button unstyled): round 14px dot, hit-area expansion, focus ring and disabled state.
 * @property {string} ballIdle - Resting port toggle: outlined grey dot, brand border on hover.
 * @property {string} ballActive - Selected port toggle: filled brand dot.
 * @property {string} content - Right column holding the label row, editor and preview.
 * @property {string} labelRow - Label plus control chips row.
 * @property {string} label - Field label (uppercase caption).
 * @property {string} controls - Right-aligned chip cluster.
 * @property {string} controlsFlat - Reveal-on-hover/focus modifier of the flat variant chips; the
 * hidden chips also leave hit-testing so a first tap cannot fire an invisible chip (keyboard focus
 * is unaffected by `pointer-events`).
 * @property {string} modes - Value-mode chip group.
 * @property {string} modeButton - Value-mode chip extras (minimum width, centred glyph).
 * @property {string} fxButton - Expression (`fx`) toggle chip typography.
 * @property {string} convertButton - Convert-to-port chip extras.
 * @property {string} modelBuilder - Model-builder host block.
 * @property {string} preview - Preview block surface.
 * @property {string} previewHead - Preview header row.
 * @property {string} previewLabel - Preview caption.
 * @property {string} previewValue - Preview value code base (truncated monospace line).
 * @property {string} previewValueOk - Preview value colour when the evaluation succeeded.
 * @property {string} previewValueError - Preview value colour when the evaluation failed.
 * @property {string} previewHint - Preview placeholder hint.
 * @property {string} portText - Port-mode name and hint row.
 * @property {string} portName - Port-mode port name.
 * @property {string} portHint - Port-mode direction hint.
 * @property {string} splitButton - Output-split round action: success-tinted 24px floor circle.
 * @property {object} chipButtonTheme - `ngx-decaf-button` theme override: `small` size as a
 * `--dcf-control-height` fraction with a 1.5rem floor for the compact mode and preview chips.
 * @interface IGraphPortFieldTheme
 * @memberOf module:for-angular/graph/components/graph-port-field/theme
 */
export interface IGraphPortFieldTheme {
  readonly root: string;
  readonly rootPort: string;
  readonly rootFlat: string;
  readonly rootPortFlat: string;
  readonly labelFlat: string;
  readonly rootOutput: string;
  readonly ball: string;
  readonly ballIdle: string;
  readonly ballActive: string;
  readonly content: string;
  readonly labelRow: string;
  readonly label: string;
  readonly controls: string;
  readonly controlsFlat: string;
  readonly modes: string;
  readonly modeButton: string;
  readonly fxButton: string;
  readonly convertButton: string;
  readonly modelBuilder: string;
  readonly preview: string;
  readonly previewHead: string;
  readonly previewLabel: string;
  readonly previewValue: string;
  readonly previewValueOk: string;
  readonly previewValueError: string;
  readonly previewHint: string;
  readonly portText: string;
  readonly portName: string;
  readonly portHint: string;
  readonly splitButton: string;
  readonly chipButtonTheme: { readonly size: { readonly small: string } };
}

/**
 * @description Tailwind class strings used by the graph port field editor.
 * @summary `as const satisfies` keeps the class strings literal while the compiler enforces that
 * every slot of {@link IGraphPortFieldTheme} is covered.
 * @const graphPortFieldTheme
 * @type {IGraphPortFieldTheme}
 * @memberOf module:for-angular/graph/components/graph-port-field/theme
 */
export const graphPortFieldTheme = {
  root:
    'mb-1.5 flex items-start gap-2 rounded-lg border border-gray-200 bg-white p-2 transition-colors ' +
    'dark:border-gray-700 dark:bg-gray-800',
  rootPort: 'border-primary-500/40 bg-primary-50/60 dark:border-primary-400/40 dark:bg-primary-500/10',
  rootFlat: 'group/field mb-1 flex items-start gap-2',
  rootPortFlat: 'text-primary-700 dark:text-primary-300',
  labelFlat: 'text-[length:calc(var(--dcf-control-height)*7/18)] font-medium text-gray-700 dark:text-gray-200',
  rootOutput: 'border-l-2 border-l-success-500',
  ball:
    'dcf-touch-target-hit mt-[calc(var(--dcf-control-height)*1/6)] inline-flex size-3.5 shrink-0 cursor-pointer ' +
    'items-center justify-center rounded-full border-2 transition-colors ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'disabled:cursor-not-allowed disabled:opacity-45 dark:focus-visible:outline-primary-300',
  ballIdle:
    'border-gray-400 bg-transparent hover:border-primary-500 dark:border-gray-500 dark:hover:border-primary-400',
  ballActive: 'border-primary-500 bg-primary-500 dark:border-primary-400 dark:bg-primary-400',
  content: 'flex min-w-0 flex-1 flex-col gap-1',
  labelRow: 'flex flex-wrap items-center justify-between gap-x-2 gap-y-1',
  label: 'text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400',
  controls: 'inline-flex flex-wrap items-center justify-end gap-1',
  controlsFlat:
    'pointer-events-none opacity-0 transition-opacity group-hover/field:pointer-events-auto ' +
    'group-hover/field:opacity-100 group-focus-within/field:pointer-events-auto group-focus-within/field:opacity-100',
  modes: 'inline-flex items-center gap-0.5',
  modeButton: 'min-w-[max(1.5rem,calc(var(--dcf-control-height)*11/18))] justify-center whitespace-nowrap',
  fxButton: 'italic',
  convertButton: 'whitespace-nowrap',
  modelBuilder: 'block w-full',
  preview:
    'flex flex-col gap-1 rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1.5 ' +
    'dark:border-gray-700 dark:bg-gray-900/60',
  previewHead: 'flex items-center justify-between gap-2',
  previewLabel: 'text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400',
  previewValue: 'block truncate font-mono text-xs',
  previewValueOk: 'text-gray-700 dark:text-gray-200',
  previewValueError: 'text-error-600 dark:text-error-400',
  previewHint: 'text-xs text-gray-500 dark:text-gray-400',
  portText: 'flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5 py-0.5',
  portName: 'text-[length:calc(var(--dcf-control-height)*7/18)] font-semibold text-primary-600 dark:text-primary-400',
  portHint: 'text-xs text-gray-500 dark:text-gray-400',
  splitButton:
    'inline-flex size-[max(1.5rem,calc(var(--dcf-control-height)*5/9))] shrink-0 cursor-pointer items-center ' +
    'justify-center rounded-full border border-success-500/40 bg-success-50 text-success-700 hover:bg-success-100 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 ' +
    'dark:border-success-500/40 dark:bg-success-500/15 dark:text-success-400 dark:hover:bg-success-500/25 ' +
    'dark:focus-visible:outline-primary-300',
  chipButtonTheme: {
    size: {
      small: 'h-[max(1.5rem,calc(var(--dcf-control-height)*2/3))] px-2 text-xs',
    },
  },
} as const satisfies IGraphPortFieldTheme;
