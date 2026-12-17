/**
 * @module charts/components/echarts/echarts-runtime
 * @description Runtime contract for a lazily loaded ECharts engine.
 * @summary Types the small slice of the ECharts API this library uses and
 * resolves it from any loader, caching the resolution per source so concurrent
 * callers share one execution.
 */

/**
 * @description Mounted ECharts instance contract
 * @interface EChartsInstance
 * @memberOf module:charts/components/echarts/echarts-runtime
 */
export interface EChartsInstance {
  /**
   * @description Apply an option to the mounted instance
   * @param {Record<string, unknown>} option ECharts option.
   * @param {boolean} [notMerge] Replace instead of merge the previous option.
   * @returns {void}
   */
  setOption(option: Record<string, unknown>, notMerge?: boolean): void;
  /** @description Recompute the canvas size. @returns {void} */
  resize(): void;
  /** @description Release the instance and its canvas. @returns {void} */
  dispose(): void;
}

/**
 * @description ECharts engine entry point contract
 * @interface EChartsApi
 * @memberOf module:charts/components/echarts/echarts-runtime
 */
export interface EChartsApi {
  /**
   * @description Create an instance bound to a DOM element
   * @param {HTMLElement} element Host element that receives the canvas.
   * @returns {EChartsInstance} The mounted instance.
   */
  init(element: HTMLElement): EChartsInstance;
}

/**
 * @description Named failure of a runtime resolution
 * @summary Carries `name: 'EChartRuntimeError'` so a consumer can tell a
 * missing `init` apart from a loader rejection without matching messages.
 * @class EChartRuntimeError
 * @extends Error
 */
class EChartRuntimeError extends Error {
  override name = 'EChartRuntimeError';
}

const CACHE = new WeakMap<() => unknown, Promise<EChartsApi>>();

/**
 * @description Resolve the ECharts engine from a loader
 * @summary Awaits the supplied source once per source function, validates that
 * the resolved value exposes `init`, and returns it typed as {@link EChartsApi}.
 * The promise is cached per source, so concurrent callers do not execute the
 * source twice and a rejection is shared rather than retried.
 * @param {Function} source Loader returning the engine or a promise of it.
 * @returns {Promise<EChartsApi>} The resolved engine.
 * @throws {EChartRuntimeError} When the resolved value has no `init` function.
 * @function
 * @memberOf module:charts/components/echarts/echarts-runtime
 */
export function resolveEChartRuntime(source: () => unknown | Promise<unknown>): Promise<EChartsApi> {
  const cached = CACHE.get(source);
  if (cached !== undefined) return cached;
  const promise = Promise.resolve()
    .then(() => source())
    .then((value) => {
      if (value === null || typeof value !== 'object' || typeof (value as EChartsApi).init !== 'function') {
        throw new EChartRuntimeError('The ECharts runtime has no init function');
      }
      return value as EChartsApi;
    });
  CACHE.set(source, promise);
  return promise;
}
