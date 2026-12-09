/**
 * @module tools/tests/echarts-mock
 * @description Test stand-in for the `echarts` package, wired through the `resolve.alias` of `vitest.config.ts`.
 * @summary Specs share a worker (`isolate: false`) and component chunks bind `echarts` once, so a `vi.mock` in a
 * setup file only reaches the first spec file of a worker and a namespace spy fails on the real, non-configurable
 * module. An alias gives every importer the same module: `init` is a `vi.fn` the chart specs steer with
 * `mockReturnValue` and reset with `mockReset`, which restores this default stub.
 */
import { vi } from 'vitest';

/** Stub chart instance returned by the default `init`. */
const stubChart = () => ({
  setOption: () => undefined,
  resize: () => undefined,
  dispose: () => undefined,
  on: () => undefined,
  off: () => undefined,
  convertToPixel: (_finder: unknown, point: number[]) => point,
  convertFromPixel: (_finder: unknown, pixel: number[]) => pixel,
});

export const init = vi.fn(stubChart);
