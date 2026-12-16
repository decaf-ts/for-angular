import { resolveEChartRuntime } from './echarts-runtime';
import type { EChartsApi, EChartsInstance } from './echarts-runtime';

const INSTANCE: EChartsInstance = {
  setOption: () => undefined,
  resize: () => undefined,
  dispose: () => undefined,
};

const API: EChartsApi = { init: () => INSTANCE };

describe('resolveEChartRuntime', () => {
  it('awaits the source and returns the resolved engine', async () => {
    const source = vi.fn(async () => API);
    await expect(resolveEChartRuntime(source)).resolves.toBe(API);
    expect(source).toHaveBeenCalledTimes(1);
  });

  it('executes a shared source only once across concurrent callers', async () => {
    const source = vi.fn(async () => API);

    const [first, second] = await Promise.all([resolveEChartRuntime(source), resolveEChartRuntime(source)]);

    expect(first).toBe(API);
    expect(second).toBe(API);
    expect(source).toHaveBeenCalledTimes(1);
  });

  it('rejects with a named error when the resolved value has no init', async () => {
    await expect(resolveEChartRuntime(() => ({}))).rejects.toMatchObject({
      name: 'EChartRuntimeError',
      message: 'The ECharts runtime has no init function',
    });
    await expect(resolveEChartRuntime(() => null)).rejects.toMatchObject({ name: 'EChartRuntimeError' });
  });

  it('shares the rejection instead of retrying a failed source', async () => {
    const source = vi.fn(async () => {
      throw new Error('asset unavailable');
    });

    await expect(resolveEChartRuntime(source)).rejects.toThrow('asset unavailable');
    await expect(resolveEChartRuntime(source)).rejects.toThrow('asset unavailable');
    expect(source).toHaveBeenCalledTimes(1);
  });
});
