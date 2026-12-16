import { Directive } from '@angular/core';

/**
 * Marker directive for the projected slots of `ngx-decaf-dsw-composer-shell`.
 *
 * It matches the four public marker attributes (`dswComposerAccessory`, `dswComposerDock`,
 * `dswComposerTools`, `dswComposerFooter`). The shell reads them through a content query, so it
 * knows a slot is present before `<ng-content>` renders it. Consumers must list this directive in
 * the `imports` of the component whose template holds the markers.
 *
 * @example
 * ```html
 * <ngx-decaf-dsw-composer-shell>
 *   <span dswComposerFooter>Footer</span>
 * </ngx-decaf-dsw-composer-shell>
 * ```
 */
@Directive({
  standalone: true,
  // The public marker contract is camelCase; the directive-selector rule requires kebab-case with a prefix.
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: '[dswComposerAccessory], [dswComposerDock], [dswComposerTools], [dswComposerFooter]',
})
export class DswComposerSlotDirective {}
