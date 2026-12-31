import {
  apexCompact,
  apexCycleColors,
  buildApexBarOptions,
  buildApexLineOptions,
  buildApexOptions,
  buildApexPieOptions,
  buildApexRadarOptions,
  buildApexRadialOptions,
  type IApexAccessibilityLabels,
  type IApexPalette,
} from './apex-options';

const palette: IApexPalette = {
  colors: ['rgb(1, 2, 3)', 'rgb(4, 5, 6)'],
  text: 'rgb(0, 0, 0)',
  grid: 'rgb(9, 9, 9)',
  mode: 'dark',
  fontFamily: 'Outfit',
};
const rows = [
  { x: 'Jan', y: 10, s: 'a' },
  { x: 'Feb', y: 20, s: 'a' },
  { x: 'Jan', y: 5, s: 'b' },
];

describe('buildApexBarOptions', () => {
  it('maps rows to one series per seriesField value over shared categories', () => {
    const options = buildApexBarOptions({ xField: 'x', yField: 'y', seriesField: 's' }, rows, palette, 300);
    expect(options.series).toEqual([
      { name: 'a', data: [10, 20] },
      { name: 'b', data: [5, null] },
    ]);
    expect(options.xaxis?.categories).toEqual(['Jan', 'Feb']);
  });

  it('rounds both bar ends and keeps the reference column width', () => {
    const options = buildApexBarOptions({}, rows, palette, 300);
    expect(options.plotOptions?.bar).toMatchObject({
      columnWidth: '39%',
      borderRadius: 8,
      borderRadiusApplication: 'around',
    });
    expect(options.chart).toMatchObject({ type: 'bar', height: 300, toolbar: { show: false } });
    expect(options.colors).toEqual(palette.colors);
    expect(options.theme?.mode).toBe('dark');
    expect(options.grid?.borderColor).toBe(palette.grid);
  });

  it('rotates the x-axis labels below 480px of container width and keeps them horizontal from that width on (BUG-23-11-2026-09)', () => {
    const narrow = buildApexBarOptions({}, rows, palette, 300, 479);
    expect(narrow.xaxis?.labels).toEqual({ rotate: -45, rotateAlways: true, hideOverlappingLabels: false, style: { fontSize: '12px' } });

    // exactly the threshold, and a container wider than it, keep the default overlap handling
    for (const width of [480, 1280]) {
      expect(buildApexBarOptions({}, rows, palette, 300, width).xaxis?.labels, String(width)).toEqual({
        rotate: 0,
        hideOverlappingLabels: true,
        style: { fontSize: '12px' },
      });
    }

    // an unknown width (a host that is not laid out yet) keeps the labels horizontal
    expect(buildApexOptions('bar', {}, rows, palette, 300).xaxis?.labels).toEqual({
      rotate: 0,
      hideOverlappingLabels: true,
      style: { fontSize: '12px' },
    });
    expect(buildApexBarOptions({}, rows, palette, 300, 0).xaxis?.labels).toEqual({
      rotate: 0,
      hideOverlappingLabels: true,
      style: { fontSize: '12px' },
    });
  });

  it('sends no x-axis label settings to a horizontal bar chart, whose categories sit on the y-axis', () => {
    const options = buildApexBarOptions({ horizontal: true }, rows, palette, 300, 390);
    expect(options.plotOptions?.bar?.horizontal).toBe(true);
    // the labels of a horizontal bar chart's x-axis are values: compact, never the rotation settings
    expect(options.xaxis?.labels).not.toHaveProperty('rotate');
    expect(options.xaxis?.labels?.formatter?.('20000')).toBe('20K');
    expect(options.xaxis?.labels?.style?.fontSize).toBe('12px');
  });

  it('spaces grouped columns with a transparent stroke and leaves a stack without one', () => {
    expect(buildApexBarOptions({}, rows, palette, 300).stroke).toEqual({
      show: true,
      width: 4,
      colors: ['transparent'],
    });
    expect(buildApexBarOptions({ stack: true }, rows, palette, 300).stroke).toEqual({ show: false });
  });

  it('hides the bar legend for a single series and shows it top-left for several', () => {
    const single = buildApexBarOptions({}, rows, palette, 300);
    expect(single.series).toHaveLength(1);
    expect(single.legend?.show).toBe(false);

    const several = buildApexBarOptions({ seriesField: 's' }, rows, palette, 300);
    expect(several.series).toHaveLength(2);
    expect(several.legend).toMatchObject({ show: true, position: 'top', horizontalAlign: 'left' });

    // an explicit flag always wins, whichever the series count is
    expect(buildApexBarOptions({ legend: true }, rows, palette, 300).legend?.show).toBe(true);
    expect(buildApexBarOptions({ seriesField: 's', legend: false }, rows, palette, 300).legend?.show).toBe(false);
  });

  it('formats the value axis compactly and hides the legend markers behind round 5px dots', () => {
    const options = buildApexBarOptions({}, rows, palette, 300);
    const format = options.yaxis as { labels?: { formatter?: (value: number) => string } };
    expect([0, 5, 20000].map((value) => format.labels?.formatter?.(value))).toEqual(['0', '5', '20K']);
    expect(options.legend).toMatchObject({ position: 'top', horizontalAlign: 'left', markers: { shape: 'circle' } });
  });

  it('honours stack, horizontal, legend and tooltip flags', () => {
    const options = buildApexBarOptions(
      { stack: true, horizontal: true, legend: false, tooltip: false },
      rows,
      palette,
      300
    );
    expect(options.chart?.stacked).toBe(true);
    expect(options.plotOptions?.bar?.horizontal).toBe(true);
    expect(options.legend?.show).toBe(false);
    expect(options.tooltip?.enabled).toBe(false);
  });
});

describe('buildApexLineOptions', () => {
  it('maps rows to one series per seriesField value over shared categories', () => {
    const options = buildApexLineOptions({ xField: 'x', yField: 'y', seriesField: 's' }, rows, palette, 300);
    expect(options.series).toEqual([
      { name: 'a', data: [10, 20] },
      { name: 'b', data: [5, null] },
    ]);
    expect(options.xaxis?.categories).toEqual(['Jan', 'Feb']);
  });

  it('applies the reference line look: area chart, straight 2px stroke, no markers, no vertical grid', () => {
    const options = buildApexLineOptions({}, rows, palette, 300);
    expect(options.chart).toMatchObject({ type: 'area', height: 300, toolbar: { show: false } });
    expect(options.stroke).toEqual({ curve: 'straight', width: 2 });
    expect(options.markers).toMatchObject({ size: 0 });
    expect(options.grid?.xaxis?.lines?.show).toBe(false);
    expect(options.colors).toEqual(palette.colors);
    expect(options.theme?.mode).toBe('dark');
  });

  it('fills under a plain line with the reference gradient', () => {
    const options = buildApexLineOptions({}, rows, palette, 300);
    expect(options.chart?.type).toBe('area');
    expect(options.fill).toEqual({ type: 'gradient', gradient: { type: 'vertical', opacityFrom: 0.2, opacityTo: 0 } });
    expect(options.stroke).toMatchObject({ width: 2 });
  });

  it('keeps the reference gradient and the area type when area is on', () => {
    const options = buildApexLineOptions({ smooth: true, area: true }, rows, palette, 300);
    expect(options.stroke).toMatchObject({ curve: 'smooth' });
    expect(options.chart?.type).toBe('area');
    expect(options.fill).toEqual({ type: 'gradient', gradient: { type: 'vertical', opacityFrom: 0.2, opacityTo: 0 } });
  });

  it('keeps a plain solid line when area is off', () => {
    const options = buildApexLineOptions({ area: false }, rows, palette, 300);
    expect(options.chart?.type).toBe('line');
    expect(options.fill).toEqual({ type: 'solid', opacity: 1 });
    expect(options.stroke).toMatchObject({ width: 2 });
  });

  it('hides the line legend unless it is asked for', () => {
    expect(buildApexLineOptions({}, rows, palette, 300).legend?.show).toBe(false);
    expect(buildApexLineOptions({ seriesField: 's' }, rows, palette, 300).legend?.show).toBe(false);
    expect(buildApexLineOptions({ legend: true }, rows, palette, 300).legend?.show).toBe(true);
  });

  it('honors legend and tooltip switches and the narrow-container label rotation', () => {
    const options = buildApexLineOptions({ legend: false, tooltip: false }, rows, palette, 300, 300);
    expect(options.legend?.show).toBe(false);
    expect(options.tooltip?.enabled).toBe(false);
    expect(options.xaxis?.labels).toMatchObject({ rotate: -45, rotateAlways: true });
  });

  it('draws the demo look: back grid without dashes, white filled markers ringed by the palette, shared tooltip', () => {
    const options = buildApexLineOptions({}, rows, palette, 300);
    expect(options.grid).toMatchObject({ position: 'back', strokeDashArray: 0, borderColor: palette.grid });
    expect(options.markers).toMatchObject({ colors: ['#ffffff'], strokeColors: palette.colors, hover: { size: 5 } });
    expect(options.tooltip).toMatchObject({ shared: true, intersect: false });
  });

  it('buildApexOptions dispatches the line family to the line builder', () => {
    expect(buildApexOptions('line', { area: true }, rows, palette, 300).chart?.type).toBe('area');
  });
});

describe('line lone point markers (BUG-25-12-2026-02)', () => {
  const loneRows = [
    { month: 'Jan', value: 42, kind: 'Sales' },
    { month: 'Jan', value: 18, kind: 'Revenue' },
    { month: 'Feb', value: 24, kind: 'Revenue' },
    { month: 'Mar', value: 68, kind: 'Sales' },
    { month: 'Apr', value: 45, kind: 'Revenue' },
    { month: 'May', value: 35, kind: 'Sales' },
    { month: 'Jun', value: 52, kind: 'Revenue' },
  ];

  it('gives only isolated points a visible discrete marker in their series color and keeps markers.size 0', () => {
    const options = buildApexLineOptions(
      { xField: 'month', yField: 'value', seriesField: 'kind' },
      loneRows,
      palette,
      300
    );
    expect(options.markers).toMatchObject({ size: 0 });
    expect(options.markers?.discrete).toEqual([
      { seriesIndex: 0, dataPointIndex: 0, size: 4, fillColor: palette.colors[0], strokeColor: palette.colors[0] },
      { seriesIndex: 0, dataPointIndex: 2, size: 4, fillColor: palette.colors[0], strokeColor: palette.colors[0] },
      { seriesIndex: 0, dataPointIndex: 4, size: 4, fillColor: palette.colors[0], strokeColor: palette.colors[0] },
      { seriesIndex: 1, dataPointIndex: 3, size: 4, fillColor: palette.colors[1], strokeColor: palette.colors[1] },
      { seriesIndex: 1, dataPointIndex: 5, size: 4, fillColor: palette.colors[1], strokeColor: palette.colors[1] },
    ]);
  });

  it('marks a single point of the whole series and keeps the same markers on a plain line', () => {
    const rowsSingle = [{ month: 'Jan', value: 40 }];
    for (const area of [true, false]) {
      const options = buildApexLineOptions({ xField: 'month', yField: 'value', area }, rowsSingle, palette, 300);
      expect(options.series).toEqual([{ name: 'value', data: [40] }]);
      expect(options.markers?.discrete).toEqual([
        { seriesIndex: 0, dataPointIndex: 0, size: 4, fillColor: palette.colors[0], strokeColor: palette.colors[0] },
      ]);
    }
  });

  it('adds no discrete marker when every point touches a non-null neighbor', () => {
    const connected = [
      { month: 'Jan', value: 10 },
      { month: 'Feb', value: 20 },
      { month: 'Mar', value: 30 },
    ];
    expect(
      buildApexLineOptions({ xField: 'month', yField: 'value' }, connected, palette, 300).markers?.discrete
    ).toEqual([]);
  });

  it('treats leading, trailing and multi-null gaps as isolated and cycles colors for several series', () => {
    const several = [
      { x: 'A', y: 1, s: 'one' },
      { x: 'B', y: 2, s: 'two' },
      { x: 'C', y: 3, s: 'three' },
    ];
    const options = buildApexLineOptions({ xField: 'x', yField: 'y', seriesField: 's' }, several, palette, 300);
    expect(options.markers?.discrete).toEqual([
      { seriesIndex: 0, dataPointIndex: 0, size: 4, fillColor: palette.colors[0], strokeColor: palette.colors[0] },
      { seriesIndex: 1, dataPointIndex: 1, size: 4, fillColor: palette.colors[1], strokeColor: palette.colors[1] },
      { seriesIndex: 2, dataPointIndex: 2, size: 4, fillColor: palette.colors[0], strokeColor: palette.colors[0] },
    ]);

    const doubleGap = [
      { x: 'A', y: 1, s: 'g' },
      { x: 'B', y: 2, s: 'other' },
      { x: 'C', y: 3, s: 'other' },
      { x: 'D', y: 4, s: 'g' },
    ];
    // two consecutive nulls between the two g points: both are isolated (first and last next to a gap)
    expect(
      buildApexLineOptions(
        { xField: 'x', yField: 'y', seriesField: 's' },
        doubleGap,
        palette,
        300
      ).markers?.discrete?.map((m) => [m.seriesIndex, m.dataPointIndex])
    ).toEqual([
      [0, 0],
      [0, 3],
    ]);
  });
});

describe('apexCompact and apexCycleColors', () => {
  it('compacts ticks to 0, plain numbers and thousands', () => {
    expect([0, 5, 2.5, 999, 1000, 20000, -3000].map(apexCompact)).toEqual(['0', '5', '2.5', '999', '1K', '20K', '-3K']);
  });

  it('cycles the palette to exactly one color per item and always yields at least one', () => {
    expect(apexCycleColors(['a', 'b'], 5)).toEqual(['a', 'b', 'a', 'b', 'a']);
    expect(apexCycleColors(['a', 'b'], 0)).toEqual(['a']);
  });
});

const slices = [
  { name: 'Desktop', value: 48 },
  { name: 'Mobile', value: 33 },
  { name: 'Tablet', value: 19 },
];

describe('buildApexPieOptions', () => {
  it('maps one slice per row and cycles the palette colors', () => {
    const options = buildApexPieOptions({}, slices, palette, 300);
    expect(options.series).toEqual([48, 33, 19]);
    expect(options.labels).toEqual(['Desktop', 'Mobile', 'Tablet']);
    expect(options.colors).toEqual(['rgb(1, 2, 3)', 'rgb(4, 5, 6)', 'rgb(1, 2, 3)']);
    expect(options.theme?.mode).toBe('dark');
  });

  it('draws the donut hole at 65 percent of the outer diameter', () => {
    expect(buildApexPieOptions({}, slices, palette, 300).plotOptions?.pie?.donut).toMatchObject({ size: '65%' });

    const plain = buildApexPieOptions({ donut: false }, slices, palette, 300);
    expect(plain.chart?.type).toBe('pie');
    expect(plain.plotOptions?.pie?.donut).toEqual({});
  });

  it('keeps one decimal in the donut total for a fractional thousand', () => {
    const total = buildApexPieOptions({}, slices, palette, 300).plotOptions?.pie?.donut?.labels?.total;
    expect([12500, 13000, 950, 0].map((value) => total?.formatter?.({ globals: { seriesTotals: [value] } } as never))).toEqual(
      ['12.5K', '13K', '950', '0']
    );
  });

  it('is a donut by default with the compact total and the given caption in the hole', () => {
    const donut = buildApexPieOptions({}, slices, palette, 300, 'Soma');
    expect(donut.chart?.type).toBe('donut');
    const total = donut.plotOptions?.pie?.donut?.labels?.total;
    expect(total).toMatchObject({ show: true, showAlways: true, label: 'Soma' });
    expect(total?.formatter?.({ globals: { seriesTotals: [12000, 500] } } as never)).toBe('12.5K');
  });

  it('reads the configured fields and coerces missing values to 0', () => {
    const options = buildApexPieOptions(
      { nameField: 'n', valueField: 'v' },
      [{ n: 'a', v: '7' }, { n: 'b' }],
      palette,
      300
    );
    expect(options.series).toEqual([7, 0]);
    expect(options.labels).toEqual(['a', 'b']);
  });

  it('honors legend and tooltip flags and keeps the legend at the bottom', () => {
    const options = buildApexPieOptions({ legend: false, tooltip: false }, slices, palette, 300);
    expect(options.legend?.show).toBe(false);
    expect(options.tooltip?.enabled).toBe(false);
    expect(buildApexPieOptions({}, slices, palette, 300).legend).toMatchObject({ show: true, position: 'bottom' });
  });
});

describe('buildApexRadarOptions', () => {
  it('maps one series per seriesField value over shared axes and one color each', () => {
    const options = buildApexRadarOptions({ xField: 'x', yField: 'y', seriesField: 's' }, rows, palette, 300);
    expect(options.series).toEqual([
      { name: 'a', data: [10, 20] },
      { name: 'b', data: [5, null] },
    ]);
    expect(options.labels).toEqual(['Jan', 'Feb']);
    expect(options.colors).toEqual(palette.colors);
    expect(options.stroke).toMatchObject({ width: 2, colors: palette.colors });
    expect(options.markers).toMatchObject({ size: 3, colors: palette.colors, strokeWidth: 0 });
  });

  it('draws the demo polygons in the grid color and hides the zero tick', () => {
    const options = buildApexRadarOptions({}, rows, palette, 300);
    expect(options.chart?.type).toBe('radar');
    expect(options.plotOptions?.radar?.polygons).toMatchObject({
      strokeColors: palette.grid,
      connectorColors: palette.grid,
    });
    const labels = (options.yaxis as { labels?: { formatter?: (value: number) => string } }).labels;
    expect([0, 30].map((value) => labels?.formatter?.(value))).toEqual(['', '30']);
  });

  it('filled switches the translucent fill on and off, legend and tooltip flags apply', () => {
    expect(buildApexRadarOptions({}, rows, palette, 300).fill).toEqual({ opacity: 0.15 });
    expect(buildApexRadarOptions({ filled: false }, rows, palette, 300).fill).toEqual({ opacity: 0 });
    const options = buildApexRadarOptions({ legend: false, tooltip: false }, rows, palette, 300);
    expect(options.legend?.show).toBe(false);
    expect(options.tooltip?.enabled).toBe(false);
  });
});

describe('buildApexRadialOptions', () => {
  it('maps one ring per row and colors the track with the grid color', () => {
    const options = buildApexRadialOptions({}, slices, palette, 300);
    expect(options.chart?.type).toBe('radialBar');
    expect(options.series).toEqual([48, 33, 19]);
    expect(options.labels).toEqual(['Desktop', 'Mobile', 'Tablet']);
    expect(options.colors).toHaveLength(3);
    expect(options.plotOptions?.radialBar?.track).toMatchObject({ background: palette.grid });
  });

  it('draws full rings with the name above the value, or half gauges with only the value when semi is on', () => {
    const full = buildApexRadialOptions({}, slices.slice(0, 1), palette, 300).plotOptions?.radialBar;
    expect(full).toMatchObject({ startAngle: 0, endAngle: 360, hollow: { size: '70%' } });
    expect(full?.dataLabels?.name?.show).toBe(true);

    const options = buildApexRadialOptions({ semi: true }, slices.slice(0, 1), palette, 300);
    expect(options.plotOptions?.radialBar).toMatchObject({ startAngle: -90, endAngle: 90, hollow: { size: '82%' } });
    expect(options.plotOptions?.radialBar?.dataLabels?.name?.show).toBe(false);
    expect(options.plotOptions?.radialBar?.dataLabels?.value).toMatchObject({ fontSize: '40px' });
    expect(options.stroke).toEqual({ lineCap: 'round' });
  });

  it('shows the average as total only with several rings, in the given caption', () => {
    const many = buildApexRadialOptions({}, slices, palette, 300, 'Soma').plotOptions?.radialBar?.dataLabels?.total;
    expect(many).toMatchObject({ show: true, label: 'Soma' });
    expect(many?.formatter?.({ globals: { seriesTotals: [50, 25] } } as never)).toBe('37.5%');
    expect(
      buildApexRadialOptions({}, slices.slice(0, 1), palette, 300).plotOptions?.radialBar?.dataLabels?.total?.show
    ).toBe(false);
  });

  it('formats the value as a percentage and keeps the legend hidden unless asked for', () => {
    const options = buildApexRadialOptions({}, slices, palette, 300);
    expect(options.plotOptions?.radialBar?.dataLabels?.value?.formatter?.(62.25 as never, undefined as never)).toBe(
      '62.25%'
    );
    expect(options.legend?.show).toBe(false);
    expect(buildApexRadialOptions({ legend: true }, slices, palette, 300).legend?.show).toBe(true);
  });
});

describe('preserved apex look', () => {
  it('keeps the remaining reference look and the radar and radial builders', () => {
    const bar = buildApexBarOptions({}, rows, palette, 300);
    expect(bar.plotOptions?.bar).toMatchObject({ columnWidth: '39%', borderRadius: 8 });
    expect(bar.dataLabels).toEqual({ enabled: false });
    expect(bar.stroke).toEqual({ show: true, width: 4, colors: ['transparent'] });

    const line = buildApexLineOptions({}, rows, palette, 300);
    expect(line.stroke).toEqual({ curve: 'straight', width: 2 });
    expect(line.markers).toMatchObject({ size: 0 });
    expect(line.grid?.xaxis?.lines?.show).toBe(false);

    const pie = buildApexPieOptions({}, slices, palette, 300);
    expect(pie.stroke).toEqual({ show: false, width: 0 });
    expect(pie.legend).toMatchObject({ position: 'bottom', horizontalAlign: 'center' });

    expect(buildApexRadarOptions({}, rows, palette, 300).fill).toEqual({ opacity: 0.15 });
    expect(buildApexRadialOptions({}, slices.slice(0, 1), palette, 300).plotOptions?.radialBar?.hollow).toMatchObject({
      size: '70%',
    });
  });
});

describe('buildApexOptions dispatch', () => {
  it('routes every family to its builder', () => {
    expect(buildApexOptions('pie', {}, slices, palette, 300).chart?.type).toBe('donut');
    expect(buildApexOptions('radar', {}, rows, palette, 300).chart?.type).toBe('radar');
    expect(buildApexOptions('radial', {}, slices, palette, 300).chart?.type).toBe('radialBar');
    expect(buildApexOptions('bar', {}, rows, palette, 300).chart?.type).toBe('bar');
  });
});

describe('palette font sizes', () => {
  it('reads the resolved fontSizes steps and keeps desktop fallbacks when absent', () => {
    const sizes = { xs: '14px', sm: '16px', base: '18px', lg: '19px', xl: '23px' };
    const scaled: IApexPalette = { ...palette, fontSizes: sizes };
    expect(buildApexBarOptions({}, rows, scaled, 300).legend?.fontSize).toBe('16px');
    expect(buildApexBarOptions({}, rows, scaled, 300).xaxis?.labels?.style?.fontSize).toBe('14px');
    expect(buildApexBarOptions({ horizontal: true }, rows, scaled, 300).xaxis?.labels?.style?.fontSize).toBe('14px');
    expect(buildApexLineOptions({}, rows, scaled, 300).xaxis?.labels?.style?.fontSize).toBe('14px');
    expect(
      (buildApexBarOptions({}, rows, scaled, 300).yaxis as { labels?: { style?: { fontSize?: string } } }).labels?.style
        ?.fontSize
    ).toBe('14px');
    expect(buildApexPieOptions({}, [{ name: 'A', value: 1 }], scaled, 300).plotOptions?.pie?.donut?.labels?.value?.fontSize).toBe('24px');
    expect(buildApexRadialOptions({}, [{ name: 'A', value: 1 }], scaled, 300).plotOptions?.radialBar?.dataLabels?.name?.fontSize).toBe('18px');

    expect(buildApexBarOptions({}, rows, palette, 300).legend?.fontSize).toBe('14px');
    expect(buildApexBarOptions({}, rows, palette, 300).xaxis?.labels?.style?.fontSize).toBe('12px');
    expect(buildApexBarOptions({ horizontal: true }, rows, palette, 300).xaxis?.labels?.style?.fontSize).toBe('12px');
    expect(buildApexLineOptions({}, rows, palette, 300).xaxis?.labels?.style?.fontSize).toBe('12px');
    expect(buildApexPieOptions({}, [{ name: 'A', value: 1 }], palette, 300).plotOptions?.pie?.donut?.labels?.name?.fontSize).toBe('14px');
    expect(buildApexRadialOptions({ semi: true }, [{ name: 'A', value: 1 }], palette, 300).plotOptions?.radialBar?.dataLabels?.value?.fontSize).toBe('40px');
  });
});

const accessibility: IApexAccessibilityLabels = {
  description: 'Gráfico de pizza',
  localeName: 'pt',
  a11y: {
    legendItem: '{name}, {state}. Prima Enter ou Espaço para alternar.',
    visible: 'visível',
    hidden: 'oculta',
    zoomedIn: 'Zoom aumentado',
    zoomedOut: 'Zoom reduzido',
    zoomReset: 'Zoom redefinido',
    pannedLeft: 'Deslocado para a esquerda',
    pannedRight: 'Deslocado para a direita',
  },
};

describe('accessibility layer', () => {
  it('leaves the ApexCharts accessibility layer enabled in every family builder when no localization is given', () => {
    const builders = [
      buildApexBarOptions({}, rows, palette, 300),
      buildApexLineOptions({}, rows, palette, 300),
      buildApexPieOptions({}, slices, palette, 300),
      buildApexRadarOptions({}, rows, palette, 300),
      buildApexRadialOptions({}, slices, palette, 300),
    ];
    for (const options of builders) {
      expect(options.chart?.accessibility).toBeUndefined();
      expect(options.chart?.accessibility?.enabled).not.toBe(false);
    }
  });

  it('passes the description and the Apex locale a11y strings to every family builder', () => {
    const builders = [
      buildApexBarOptions({}, rows, palette, 300, undefined, accessibility),
      buildApexLineOptions({}, rows, palette, 300, undefined, accessibility),
      buildApexPieOptions({}, slices, palette, 300, 'Total', accessibility),
      buildApexRadarOptions({}, rows, palette, 300, accessibility),
      buildApexRadialOptions({}, slices, palette, 300, 'Total', accessibility),
    ];
    for (const options of builders) {
      expect(options.chart?.accessibility).toEqual({ description: accessibility.description });
      expect(options.chart?.accessibility?.enabled).not.toBe(false);
      expect(options.chart?.locales).toEqual([{ name: 'pt', options: { a11y: accessibility.a11y } }]);
      expect(options.chart?.defaultLocale).toBe('pt');
    }
  });

  it('forwards the localization through buildApexOptions for every family', () => {
    for (const type of ['bar', 'line', 'pie', 'radar', 'radial'] as const) {
      const options = buildApexOptions(
        type,
        {},
        type === 'pie' || type === 'radial' ? slices : rows,
        palette,
        300,
        undefined,
        'Total',
        accessibility
      );
      expect(options.chart?.accessibility?.description, type).toBe(accessibility.description);
      expect(options.chart?.defaultLocale, type).toBe('pt');
      expect(options.chart?.locales?.[0]?.options?.a11y?.legendItem, type).toBe(accessibility.a11y.legendItem);
    }
  });

  it('sets only the description when no locale name is supplied', () => {
    const options = buildApexBarOptions({}, rows, palette, 300, undefined, { ...accessibility, localeName: '' });
    expect(options.chart?.accessibility).toEqual({ description: accessibility.description });
    expect(options.chart?.locales).toBeUndefined();
    expect(options.chart?.defaultLocale).toBeUndefined();
  });
});
