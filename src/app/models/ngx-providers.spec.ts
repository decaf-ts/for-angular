/**
 * @module app/models/ngx-providers.spec
 * @description Contract for the route models' `ngxProviders` statics: a model lists every component
 * it renders by tag that is not served at boot (outside the `lib/components` barrel), library
 * entry-point and app components alike, with no duplicates.
 */
import { describe, expect, it } from 'vitest';
import { DcfBarcodeComponent } from '../../barcode/components/barcode/barcode.component';
import { DcfBuilderDashboardComponent } from '../../builders/dashboard/builder-dashboard.component';
import { DcfApexBarChartComponent } from '../../charts/components/apex/bar/apex-bar-chart.component';
import { DcfApexLineChartComponent } from '../../charts/components/apex/line/apex-line-chart.component';
import { DcfApexPieChartComponent } from '../../charts/components/apex/pie/apex-pie-chart.component';
import { DcfApexRadarChartComponent } from '../../charts/components/apex/radar/apex-radar-chart.component';
import { DcfApexRadialChartComponent } from '../../charts/components/apex/radial/apex-radial-chart.component';
import { DcfCurveEditorComponent } from '../../charts/components/echarts/curve-editor/curve-editor.component';
import { DcfCodeEditorComponent } from '../../code-editor/components/code-editor/code-editor.component';
import { DcfCronBuilderComponent } from '../../cron/components/cron-builder/cron-builder.component';
import { DcfCronSelectorFieldComponent } from '../../cron/components/cron-selector-field/cron-selector-field.component';
import { DcfGanttComponent } from '../../gantt/components/gantt/gantt.component';
import { DcfKanbanBoardComponent } from '../../kanban/components/kanban-board/kanban-board.component';
import * as bootBarrel from '../../lib/components';
import { DcfModelBuilderComponent } from '../../lib/components/builders/model/model-builder.component';
import { DcfCrudWizardComponent } from '../../lib/components/crud-wizard/crud-wizard.component';
import { DcfSectionComponent } from '../../lib/components/section/section.component';
import { DcfMathInputComponent } from '../../math/components/math-input/math-input.component';
import { DcfScrumBacklogComponent } from '../../scrum/components/scrum-backlog/scrum-backlog.component';
import { DcfScrumSprintBoardComponent } from '../../scrum/components/scrum-sprint-board/scrum-sprint-board.component';
import { DcfSprintSelectorComponent } from '../../scrum/components/sprint-selector/sprint-selector.component';
import { DcfStoryboardTutorialComponent } from '../../storyboard/components/storyboard-tutorial/storyboard-tutorial.component';
import { AppChartControlsComponent } from '../components/chart-controls/chart-controls.component';
import { AppChartCurveControlsComponent } from '../components/chart-curve-controls/chart-curve-controls.component';
import { AppChartFamilyComponent } from '../components/chart-family/chart-family.component';
import { AppCronCurrentComponent } from '../components/cron-current/cron-current.component';
import { AppStoryboardDemoComponent } from '../components/storyboard-demo/storyboard-demo.component';
import { AppSwitcherComponent } from '../components/switcher/switcher.component';
import { SteppedForm } from '../forms/SteppedForm';
import { ProductGridLayout } from '../layouts/ProductGridLayout';
import { BarcodePageModel } from './BarcodePageModel';
import { BuilderDashboardModel } from './BuilderDashboardModel';
import { CalendarPageModel } from './CalendarPageModel';
import { ChartsPageModel } from './ChartsPageModel';
import { CodeEditorPageModel } from './CodeEditorPageModel';
import { CronSelectorPageModel } from './CronSelectorPageModel';
import { FeatureFlagsPageModel } from './FeatureFlagsPageModel';
import { GanttPageModel } from './GanttPageModel';
import { KanbanPageModel } from './KanbanPageModel';
import { MathPageModel } from './MathPageModel';
import { MedicationScheduleModel } from './MedicationScheduleModel';
import { ModelBuilderPageModel } from './ModelBuilderPageModel';
import { ScrumPageModel } from './ScrumPageModel';
import { StoryboardPageModel } from './StoryboardPageModel';
import { UserRequestPageModel } from './UserRequestPageModel';

type ProviderModel = { name: string; providers?: unknown; ngxProviders?: unknown[] };

const EXPECTED: Array<[ProviderModel, unknown[]]> = [
  [BarcodePageModel, [DcfSectionComponent, DcfBarcodeComponent]],
  [BuilderDashboardModel, [DcfBuilderDashboardComponent]],
  [
    ChartsPageModel,
    [
      DcfSectionComponent,
      DcfApexBarChartComponent,
      DcfApexLineChartComponent,
      DcfApexPieChartComponent,
      DcfApexRadarChartComponent,
      DcfApexRadialChartComponent,
      DcfCurveEditorComponent,
      AppChartFamilyComponent,
      AppChartControlsComponent,
      AppChartCurveControlsComponent,
    ],
  ],
  [CodeEditorPageModel, [DcfSectionComponent, DcfCodeEditorComponent]],
  [CronSelectorPageModel, [DcfSectionComponent, DcfCronBuilderComponent, AppCronCurrentComponent]],
  [FeatureFlagsPageModel, [DcfSectionComponent]],
  [GanttPageModel, [DcfSectionComponent, DcfGanttComponent]],
  [KanbanPageModel, [DcfSectionComponent, DcfKanbanBoardComponent]],
  [MathPageModel, [DcfSectionComponent, DcfMathInputComponent]],
  [MedicationScheduleModel, [DcfCronSelectorFieldComponent]],
  [ModelBuilderPageModel, [DcfModelBuilderComponent]],
  [ProductGridLayout, [AppSwitcherComponent]],
  [
    ScrumPageModel,
    [DcfSectionComponent, DcfSprintSelectorComponent, DcfScrumBacklogComponent, DcfScrumSprintBoardComponent],
  ],
  [SteppedForm, [DcfCrudWizardComponent]],
  [StoryboardPageModel, [DcfSectionComponent, DcfStoryboardTutorialComponent, AppStoryboardDemoComponent]],
  [UserRequestPageModel, [DcfSectionComponent, DcfCrudWizardComponent]],
];

describe('model ngxProviders contract', () => {
  it.each(EXPECTED.map(([model, list]) => [model.name, model, list] as const))(
    '%s lists exactly the components it renders outside the boot barrel',
    (_name, model, list) => {
      expect(model.providers).toBeUndefined();
      expect(model.ngxProviders).toEqual(list);
      expect(new Set(model.ngxProviders).size).toBe(list.length);
      const boot = new Set<unknown>(Object.values(bootBarrel));
      expect(model.ngxProviders!.filter((component) => boot.has(component))).toEqual([]);
    }
  );

  // No route points at it today; it declares no component list.
  it('CalendarPageModel carries neither providers nor ngxProviders', () => {
    const model = CalendarPageModel as unknown as ProviderModel;
    expect(model.providers).toBeUndefined();
    expect(model.ngxProviders).toBeUndefined();
  });
});
