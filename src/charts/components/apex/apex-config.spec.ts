import { describe, expect, it } from 'vitest';
import {
  APEX_CONFIG_DEFAULTS,
  ApexPieChartConfigModel,
  ApexRadarChartConfigModel,
  ApexRadialChartConfigModel,
  buildApexConfigModel,
  normalizeApexConfig,
} from './apex-config';
import { BarChartConfigModel, CHART_CONFIG_DEFAULTS, LineChartConfigModel } from '../echarts/chart-config.models';
import { CHART_TYPES } from '../echarts/chart/theme';

describe('Apex config registry', () => {
  it('leaves the ECharts families untouched', () => {
    expect([...CHART_TYPES]).toEqual(['line', 'bar', 'pie', 'scatter']);
  });

  it('merges the defaults of every family under the supplied configuration', () => {
    expect(normalizeApexConfig('bar', { stack: true })).toEqual({ ...CHART_CONFIG_DEFAULTS.bar, stack: true });
    expect(normalizeApexConfig('pie', { donut: false } as never)).toEqual({
      ...APEX_CONFIG_DEFAULTS.pie,
      donut: false,
    });
    expect(normalizeApexConfig('radar')).toEqual(APEX_CONFIG_DEFAULTS.radar);
    expect(normalizeApexConfig('radial', { semi: true } as never)).toEqual({
      ...APEX_CONFIG_DEFAULTS.radial,
      semi: true,
    });
  });

  it('builds the decorated form model of each family with the defaults and the supplied values', () => {
    expect(buildApexConfigModel('line')).toBeInstanceOf(LineChartConfigModel);
    expect(buildApexConfigModel('bar')).toBeInstanceOf(BarChartConfigModel);
    const pie = buildApexConfigModel('pie', { title: 'T' }) as ApexPieChartConfigModel;
    expect(pie).toBeInstanceOf(ApexPieChartConfigModel);
    expect(pie).toMatchObject({ title: 'T', donut: true, nameField: 'name' });
    expect(buildApexConfigModel('radar')).toBeInstanceOf(ApexRadarChartConfigModel);
    expect(buildApexConfigModel('radar')).toMatchObject({ xField: 'x', filled: true });
    const radial = buildApexConfigModel('radial', { semi: true } as never);
    expect(radial).toBeInstanceOf(ApexRadialChartConfigModel);
    expect(radial).toMatchObject({ semi: true, valueField: 'value', legend: false });
  });
});
