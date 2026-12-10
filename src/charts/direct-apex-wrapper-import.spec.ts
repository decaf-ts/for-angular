import { expect, it } from 'vitest';
// Regression guard: keep a direct source entry for the Apex wrapper beside the public charts entry
// used by apex-chart.component.spec.ts; the full suite must not corrupt chart module initialization.
import { DcfApexBarChartComponent } from './components/apex/bar/apex-bar-chart.component';

it('loads the Apex bar wrapper from its direct source entry', () => {
  expect(DcfApexBarChartComponent).toBeDefined();
});
