/**
 * @module lib/components/crud-wizard/theme
 * @description Tailwind class slots for the CRUD wizard.
 * @summary `layoutRowGap` is the row gap between wrapped fields of the wizard's own layout grids
 * (step fields and sections), keyed by the `gap` input. Nested fieldsets and forms declare their
 * own.
 */
import type { FormLayoutGap } from '../../shared/types';

export interface ICrudWizardTheme {
  readonly host: string;
  readonly form: string;
  readonly steps: string;
  readonly step: string;
  readonly stepActive: string;
  readonly stepPassed: string;
  readonly stepUpcoming: string;
  readonly stepConnector: string;
  readonly stepConnectorPassed: string;
  readonly stepBadge: string;
  readonly sectionTitle: string;
  readonly sectionDescription: string;
  readonly stepInfo: string;
  readonly stepTitle: string;
  readonly stepDescription: string;
  readonly currentStep: string;
  readonly currentStepTitle: string;
  readonly currentStepDescription: string;
  readonly fieldsContainer: string;
  /** @description Row gap between wrapped fields of the own layout grid, per `gap` value. */
  readonly layoutRowGap: Readonly<Record<FormLayoutGap, string>>;
  readonly section: string;
  readonly loadingContainer: string;
  readonly buttonsContainer: string;
  readonly backButton: string;
  readonly nextButton: string;
}

export const crudWizardTheme = {
  host: 'dcf-crud-wizard block',
  form: 'dcf-crud-wizard-form',
  steps: 'dcf-crud-wizard-steps mb-6 flex items-start',
  step: 'dcf-crud-wizard-step flex min-w-0 shrink items-start',
  stepBadge: 'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold',
  stepActive: 'bg-primary-500 text-white shadow-theme-xs',
  stepPassed: 'bg-primary-100 text-primary-600 dark:bg-primary-500/20 dark:text-primary-300',
  stepUpcoming: 'bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-300',
  stepConnector:
    'dcf-crud-wizard-connector mx-3 mt-5 min-w-6 flex-1 self-start border-t border-dashed border-gray-300 dark:border-gray-700',
  stepConnectorPassed:
    'dcf-crud-wizard-connector-passed mx-3 mt-5 min-w-6 flex-1 self-start border-t-2 border-primary-500 dark:border-primary-400',
  stepInfo: 'ms-3 min-w-0',
  stepTitle: 'hidden text-sm font-semibold leading-5 text-gray-800 dark:text-white/90 sm:block',
  stepDescription: 'hidden text-xs leading-4 text-gray-500 dark:text-gray-400 sm:block',
  currentStep: 'dcf-crud-wizard-current mb-4',
  currentStepTitle: 'text-lg font-semibold text-gray-800 dark:text-white/90',
  currentStepDescription: 'text-sm text-gray-500 dark:text-gray-400',
  fieldsContainer: 'dcf-crud-wizard-fields',
  layoutRowGap: {
    default: 'gap-y-6 min-[1200px]:gap-y-8',
    small: 'gap-y-3',
    medium: 'gap-y-6',
    large: 'gap-y-8',
    none: '',
  },
  section:
    'dcf-crud-wizard-section mb-4 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-white/[0.03]',
  sectionTitle: 'text-lg font-semibold text-gray-800 dark:text-white/90',
  sectionDescription: 'text-sm text-gray-500 dark:text-gray-400',
  loadingContainer: 'dcf-crud-wizard-loading flex items-center justify-center py-16',
  buttonsContainer: 'dcf-crud-wizard-buttons mt-6 flex items-center justify-between gap-2',
  backButton: 'dcf-crud-wizard-back',
  nextButton: 'dcf-crud-wizard-next',
} as const satisfies ICrudWizardTheme;
