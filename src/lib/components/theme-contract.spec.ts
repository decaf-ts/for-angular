/**
 * @module lib/components/theme-contract.spec
 * @description Contract spec enforcing the public `theme` input across every exported component.
 * @summary S0 of the theme-input-signal spec: every component class exported from
 * `src/lib/public-apis.ts` exposes a signal input named `theme`, `DcfBaseDirective` declares the
 * abstract `theme`/`resolvedTheme` contract, and `IDecafComponent` requires `theme`.
 */
import { reflectComponentType, type Type } from '@angular/core';
import { DcfBaseDirective } from '../directives/base/base.directive';
import * as publicApi from '../public-apis';
import type { IDecafComponent } from '../shared/interfaces';

/**
 * Components not yet migrated to the `theme` input. Each slice removes its components from this
 * allow-list; slice S12 leaves it empty.
 */
const PENDING: string[] = [
    'DcfAddPropertiesComponent',
    'DcfAlertComponent',
    'DcfBadgeComponent',
    'DcfButtonComponent',
    'DcfCardComponent',
    'DcfCardDescriptionComponent',
    'DcfCardMetaComponent',
    'DcfCardSubtitleComponent',
    'DcfCardTitleComponent',
    'DcfCheckboxComponent',
    'DcfColComponent',
    'DcfContainerComponent',
    'DcfCrudFieldComponent',
    'DcfCrudFormComponent',
    'DcfCrudWizardComponent',
    'DcfDatePickerComponent',
    'DcfDropdownComponent',
    'DcfDropdownItemComponent',
    'DcfEditableTableComponent',
    'DcfEmptyStateComponent',
    'DcfFieldErrorComponent',
    'DcfFieldsetComponent',
    'DcfFileInputComponent',
    'DcfFileUploadComponent',
    'DcfFilterComponent',
    'DcfFlexComponent',
    'DcfGridComponent',
    'DcfHeaderComponent',
    'DcfIMenuComponent',
    'DcfIconComponent',
    'DcfImageComponent',
    'DcfImageGridComponent',
    'DcfInputFieldComponent',
    'DcfLabelComponent',
    'DcfLangToggleButtonComponent',
    'DcfLayoutComponent',
    'DcfListComponent',
    'DcfListItemComponent',
    'DcfLoadingComponent',
    'DcfLogoComponent',
    'DcfMenuComponent',
    'DcfModalComponent',
    'DcfModalConfirmComponent',
    'DcfMultiInputComponent',
    'DcfMultiSelectComponent',
    'DcfNotFoundComponent',
    'DcfOffcanvasComponent',
    'DcfPageComponent',
    'DcfPaginationComponent',
    'DcfPasswordFieldComponent',
    'DcfPinComponent',
    'DcfProgressComponent',
    'DcfRadioComponent',
    'DcfRangeComponent',
    'DcfResponsiveImageComponent',
    'DcfSearchbarComponent',
    'DcfSectionComponent',
    'DcfSelectComponent',
    'DcfShellComponent',
    'DcfSpinnerComponent',
    'DcfTabComponent',
    'DcfTableComponent',
    'DcfTextAreaComponent',
    'DcfThemeToggleButtonComponent',
    'DcfThreeColumnImageGridComponent',
    'DcfTimePickerComponent',
    'DcfToastComponent',
    'DcfTwoColumnImageGridComponent',
];

interface IComponentClass {
  name: string;
  inputs: readonly string[];
}

function exportedComponentClasses(): IComponentClass[] {
  const found: IComponentClass[] = [];
  for (const [name, value] of Object.entries(publicApi)) {
    if (typeof value !== 'function') continue;
    try {
      const mirror = reflectComponentType(value as Type<unknown>);
      if (!mirror) continue;
      found.push({
        name: ((value as { name?: string }).name ?? name).replace(/^_+/, '').replace(/\d+$/, ''),
        inputs: mirror.inputs.map((i) => i.propName),
      });
    } catch {
      // not a component class
    }
  }
  return found.sort((a, b) => a.name.localeCompare(b.name));
}

// C3: a concrete DcfBaseDirective subclass without theme/resolvedTheme fails to compile.
// @ts-expect-error - concrete subclasses must declare theme and resolvedTheme
class MissingThemeContractSubclass extends DcfBaseDirective {}

// C3: IDecafComponent.theme is required.
// @ts-expect-error - IDecafComponent requires theme
class MissingThemeComponent implements IDecafComponent {}

describe('theme contract', () => {
  it('base directive declares abstract theme and resolvedTheme', () => {
    const missing = [MissingThemeContractSubclass, MissingThemeComponent].filter((c) => !c);
    expect(missing).toHaveLength(0);
  });

  it('theme contract: every exported component exposes a theme input', () => {
    const classes = exportedComponentClasses();
    expect(classes.length).toBeGreaterThan(0);
    const allowed = new Set(PENDING);
    const violations = classes
      .filter((c) => !allowed.has(c.name) && !c.inputs.includes('theme'))
      .map((c) => `${c.name} is missing the 'theme' input`);
    expect(violations).toEqual([]);
  });

  it('theme contract allow-list names only exported components', () => {
    const exported = new Set(exportedComponentClasses().map((c) => c.name));
    expect(PENDING.filter((name) => !exported.has(name))).toEqual([]);
  });
});
