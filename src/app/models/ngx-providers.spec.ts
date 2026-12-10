/**
 * @module app/models/ngx-providers.spec
 * @description Contract for the models' `ngxProviders` statics: only models that render an APP
 * component by tag carry `static ngxProviders`, and it lists app components only. Library
 * components never appear in the lists: they register through `@Dynamic()` when their entry
 * module is evaluated, which the bare side-effect imports in each model module guarantee.
 * Importing the model classes here evaluates their modules, proving those side-effect imports
 * resolve.
 */
import { describe, expect, it } from 'vitest';
import { AppChartControlsComponent } from '../components/chart-controls/chart-controls.component';
import { AppChartCurveControlsComponent } from '../components/chart-curve-controls/chart-curve-controls.component';
import { AppChartFamilyComponent } from '../components/chart-family/chart-family.component';
import { AppCronCurrentComponent } from '../components/cron-current/cron-current.component';
import { AppStoryboardDemoComponent } from '../components/storyboard-demo/storyboard-demo.component';
import { SteppedForm } from '../forms/SteppedForm';
import { BarcodePageModel } from './BarcodePageModel';
import { CalendarPageModel } from './CalendarPageModel';
import { ChartsPageModel } from './ChartsPageModel';
import { CodeEditorPageModel } from './CodeEditorPageModel';
import { CronSelectorPageModel } from './CronSelectorPageModel';
import { FeatureFlagsPageModel } from './FeatureFlagsPageModel';
import { GanttPageModel } from './GanttPageModel';
import { KanbanPageModel } from './KanbanPageModel';
import { MathPageModel } from './MathPageModel';
import { MedicationScheduleModel } from './MedicationScheduleModel';
import { ScrumPageModel } from './ScrumPageModel';
import { StoryboardPageModel } from './StoryboardPageModel';
import { UserRequestPageModel } from './UserRequestPageModel';

/**
 * Models that render no APP component by tag: neither static may exist. The bare side-effect
 * imports at the top of each module are what register their library components, so these
 * classes carry no component list at all.
 */
const MODELS_WITHOUT_PROVIDERS = [
  KanbanPageModel,
  ScrumPageModel,
  MathPageModel,
  BarcodePageModel,
  GanttPageModel,
  CalendarPageModel,
  CodeEditorPageModel,
  MedicationScheduleModel,
  FeatureFlagsPageModel,
  SteppedForm,
  UserRequestPageModel,
] as unknown as Array<Record<string, unknown> & { name: string }>;

describe('model ngxProviders contract', () => {
  it('ChartsPageModel lists exactly the three App chart components', () => {
    expect(ChartsPageModel.ngxProviders).toEqual([
      AppChartFamilyComponent,
      AppChartControlsComponent,
      AppChartCurveControlsComponent,
    ]);
    for (const component of ChartsPageModel.ngxProviders) {
      expect(component.name.startsWith('App'), component.name).toBe(true);
    }
  });

  it('StoryboardPageModel lists exactly the App storyboard demo component', () => {
    expect(StoryboardPageModel.ngxProviders).toEqual([AppStoryboardDemoComponent]);
    for (const component of StoryboardPageModel.ngxProviders) {
      expect(component.name.startsWith('App'), component.name).toBe(true);
    }
  });

  it('CronSelectorPageModel lists exactly the App cron current component', () => {
    expect(CronSelectorPageModel.ngxProviders).toEqual([AppCronCurrentComponent]);
    for (const component of CronSelectorPageModel.ngxProviders) {
      expect(component.name.startsWith('App'), component.name).toBe(true);
    }
  });

  it('models rendering no App component carry neither providers nor ngxProviders', () => {
    for (const model of MODELS_WITHOUT_PROVIDERS) {
      expect(model['providers'], model.name).toBeUndefined();
      expect(model['ngxProviders'], model.name).toBeUndefined();
    }
  });
});
