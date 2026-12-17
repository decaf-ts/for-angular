/**
 * Type-level reproduction for the toast options relaxation (Lane E).
 *
 * Expected at HEAD: E1-E5 fail to compile, because the public toast surface demands the
 * complete `DecafToastOptions` object from `@decaf-ts/ui-decorators`; the control lines
 * (a caller passing a complete object) must compile both before and after the change.
 */
import type { DecafToastOptions } from '@decaf-ts/ui-decorators';
import { getNgxToast } from '../../../../../../src/lib/utils/NgxToast';
import type { NgxToast } from '../../../../../../src/lib/utils/NgxToast';

// E1: a single-option object is rejected by the complete external contract.
const single: DecafToastOptions = { duration: 5000 };

// E2: an override duration is rejected, because the contract pins the literal default 3000.
const durationOverride: DecafToastOptions = { message: 'Saved', duration: 5000, position: 'top' };

// E3: Partial<DecafToastOptions> still pins duration to the literal 3000.
const partialDuration: Partial<DecafToastOptions> = { duration: 5000 };

const toast: NgxToast = getNgxToast();

// E4: the public show/create entry points demand the complete object.
void toast.show('Saved', { duration: 5000 });
void toast.create({ message: 'Saved' });

// E5: getNgxToast itself rejects a duration override.
void getNgxToast({ duration: 5000 });

// Control: a caller passing a complete object keeps working (must compile before and after).
const full: DecafToastOptions = { message: 'Saved', duration: 3000, position: 'top' };
void toast.show('Saved', full);
void getNgxToast(full);

void single;
void durationOverride;
void partialDuration;
