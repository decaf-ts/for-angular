/** @module scrum/types */
/** Why an assignment request is refused without changing the host's task. */
export type ScrumAssignmentRejectionReason =
  | 'disabled'
  | 'error'
  | 'loading'
  | 'readonly'
  | 'unchanged'
  | 'unknown-sprint';
