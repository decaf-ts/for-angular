import { DcfCrudWizardComponent } from './components/crud-wizard/crud-wizard.component';
import { DcfSectionComponent } from './components/section/section.component';
import * as publicApi from './public-apis';

describe('public-apis barrel', () => {
  it('exports the section and crud-wizard components', () => {
    expect(publicApi.DcfSectionComponent).toBe(DcfSectionComponent);
    expect(publicApi.DcfCrudWizardComponent).toBe(DcfCrudWizardComponent);
  });
});
