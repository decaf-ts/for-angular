/**
 * Post-change type probe for the toast options relaxation (Lane E).
 *
 * Every line must compile once `ToastOptions` is the accepted public parameter type.
 * Run: `npx tsc -p workdocs/ai/specs/features/toast-options-relaxation/evidence/tsconfig.after.json`
 * (exit 0 is the proof; this file is never executed).
 */
import type { DecafToastOptions } from '@decaf-ts/ui-decorators';
import { NgxRenderingEngine } from '../../../../../../src/lib/engine/NgxRenderingEngine';
import type { ToastOptions } from '../../../../../../src/lib/shared/types';
import { getNgxToast } from '../../../../../../src/lib/utils/NgxToast';

// A: a single-option object compiles and `duration` accepts any number.
const single: ToastOptions = { duration: 5000 };

// B: a complete `DecafToastOptions` stays assignable (backwards compatible).
const full: DecafToastOptions = { message: 'Saved', duration: 3000, position: 'top' };
const fromFull: ToastOptions = full;

// C: the legacy `cssClass` key stays accepted (mapped to the component `className` input).
const legacy: ToastOptions = { message: 'Saved', cssClass: 'fancy' };

// E: every member of the exported type accepts its value (all twelve keys).
const every: ToastOptions = {
  message: 'Saved',
  header: 'Saved',
  color: 'success',
  duration: 5000,
  position: 'bottom',
  animated: false,
  className: 'fancy',
  cssClass: 'legacy',
  buttons: [],
  icon: 'check',
  layout: 'stacked',
  translucent: true,
};

// D: every public toast entry point accepts a partial object without a cast.
declare const engine: NgxRenderingEngine;
const toast = getNgxToast({ duration: 5000 });
void toast.show('Saved', { duration: 5000 });
void toast.create({ message: 'Saved' });
void toast.inform('Saved', { position: 'bottom' });
void getNgxToast({ message: 'Saved' });
void engine.getToast({ duration: 5000 });

void single;
void fromFull;
void legacy;
void every;
