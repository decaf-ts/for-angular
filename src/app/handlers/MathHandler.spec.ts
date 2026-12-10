import { signal } from '@angular/core';
import { Subject } from 'rxjs';
import { MathHandler } from './MathHandler';

const DEFAULT_LATEX = '\\frac{1}{2} x^{2} + 3';

function fakeInput() {
  return {
    label: signal('mathPage.input_label'),
    inputEvent: new Subject<{ value?: unknown }>(),
    value: signal<unknown>(DEFAULT_LATEX),
  };
}

async function setup() {
  const input = fakeInput();
  const latexBadge = { content: signal<string | undefined>(DEFAULT_LATEX) };
  const resultBadge = { content: signal<string | undefined>('') };
  const handler = new MathHandler();
  // The engine calls the resolved member bound to the rendered component.
  await handler.render.call(input, input);
  await handler.render.call(latexBadge, latexBadge);
  await handler.render.call(resultBadge, resultBadge);
  return { input, latexBadge, resultBadge, handler };
}

describe('MathHandler', () => {
  beforeEach(() => {
    MathHandler.input = undefined;
    MathHandler.latexBadge = undefined;
    MathHandler.resultBadge = undefined;
    MathHandler.latex = DEFAULT_LATEX;
  });

  it('evaluates the typed LaTeX into the result badge and mirrors the raw text', async () => {
    const { input, latexBadge, resultBadge } = await setup();
    input.inputEvent.next({ value: '\\frac{3}{4} + \\frac{1}{8}' });
    expect(latexBadge.content()).toBe('\\frac{3}{4} + \\frac{1}{8}');
    await vi.waitFor(() => expect(resultBadge.content()).toBe('0.875'));
  });

  it('flags an uncomputable formula and clears the badges on empty input', async () => {
    const { input, latexBadge, resultBadge } = await setup();
    input.inputEvent.next({ value: 'x +}' });
    expect(latexBadge.content()).toBe('x +}');
    await vi.waitFor(() => expect(resultBadge.content()).toBe(MathHandler.RESULT_ERROR_TEXT));
    input.inputEvent.next({ value: '   ' });
    expect(latexBadge.content()).toBe('   ');
    expect(resultBadge.content()).toBe('');
  });

  it('applies examples and clear through the value model and the badges', async () => {
    const { input, latexBadge, resultBadge, handler } = await setup();
    await handler.handleClick(undefined, undefined, 'exampleFraction');
    expect(input.value()).toBe('\\frac{3}{4} + \\frac{1}{8}');
    expect(resultBadge.content()).toBe('0.875');
    await handler.handleClick(undefined, undefined, 'clear');
    expect(input.value()).toBe('');
    expect(resultBadge.content()).toBe('');
    await handler.handleClick(undefined, undefined, 'exampleQuadratic');
    expect(input.value()).toBe('x^{2} - 4x + 4');
    // Symbolic input stays unevaluated: the badge falls back to the parsed expression.
    expect(resultBadge.content()).toBe('x^2 - 4x + 4');
    await handler.handleClick(undefined, undefined, 'other');
    expect(latexBadge.content()).toBe('x^{2} - 4x + 4');
  });

  it('evaluates the model-route integral example to one third', async () => {
    const { input, latexBadge, resultBadge, handler } = await setup();

    await handler.handleClick(undefined, undefined, 'exampleIntegral');

    expect(input.value()).toBe('\\int_0^1 x^{2} \\, dx');
    expect(latexBadge.content()).toBe('\\int_0^1 x^{2} \\, dx');
    expect(resultBadge.content()).toBe('0.3333333333333333');
  });

  it('re-applies the current latex when the render hook runs again without duplicating wiring', async () => {
    const { input, latexBadge, resultBadge, handler } = await setup();
    input.inputEvent.next({ value: '1+1' });
    await handler.render.call(latexBadge, latexBadge);
    expect(latexBadge.content()).toBe('1+1');
    input.inputEvent.next({ value: '2+2' });
    expect(latexBadge.content()).toBe('2+2');
    expect(input.inputEvent.observers.length).toBe(1);
    await vi.waitFor(() => expect(resultBadge.content()).toBe('4'));
  });

  it('writes latexBadge synchronously, drops stale results (including after clear), and caches/retries engine import', async () => {
    type ComputeEngineModule = typeof import('@cortex-js/compute-engine');
    const realModule = await import('@cortex-js/compute-engine');
    const originalImport = MathHandler['importComputeEngine'];
    MathHandler['enginePromise'] = undefined;

    try {
      let rejectFirst!: (reason?: unknown) => void;
      const failSpy = vi.fn(
        () =>
          new Promise<ComputeEngineModule>((_resolve, reject) => {
            rejectFirst = reject;
          })
      );
      MathHandler['importComputeEngine'] = failSpy;

      const { input, latexBadge, resultBadge, handler } = await (async () => {
        const i = fakeInput();
        const lb = { content: signal<string | undefined>(DEFAULT_LATEX) };
        const rb = { content: signal<string | undefined>('') };
        const h = new MathHandler();
        await h.render.call(i, i);
        await h.render.call(lb, lb);
        const initialRender = h.render.call(rb, rb);
        expect(failSpy).toHaveBeenCalledTimes(1);
        rejectFirst(new Error('load failed'));
        await expect(initialRender).resolves.toBeUndefined();
        expect(rb.content()).toBe(MathHandler.RESULT_ERROR_TEXT);
        return { input: i, latexBadge: lb, resultBadge: rb, handler: h };
      })();

      let resolveRetry!: (mod: ComputeEngineModule) => void;
      const retrySpy = vi.fn(
        () =>
          new Promise<ComputeEngineModule>((resolve) => {
            resolveRetry = resolve;
          })
      );
      MathHandler['importComputeEngine'] = retrySpy;

      // Overlapping non-empty calls share one import promise; latest wins.
      const firstEval = MathHandler.applyLatex('1+1');
      expect(latexBadge.content()).toBe('1+1');
      const secondEval = MathHandler.applyLatex('2+2');
      expect(latexBadge.content()).toBe('2+2');
      expect(retrySpy).toHaveBeenCalledTimes(1);

      resolveRetry(realModule);
      await Promise.all([firstEval, secondEval]);
      expect(resultBadge.content()).toBe('4');

      // An older evaluation must not overwrite a newer clear.
      MathHandler['enginePromise'] = undefined;
      let resolveStale!: (mod: ComputeEngineModule) => void;
      MathHandler['importComputeEngine'] = vi.fn(
        () =>
          new Promise<ComputeEngineModule>((resolve) => {
            resolveStale = resolve;
          })
      );

      input.inputEvent.next({ value: '1+1' });
      expect(latexBadge.content()).toBe('1+1');
      await handler.handleClick(undefined, undefined, 'clear');
      expect(latexBadge.content()).toBe('');
      expect(resultBadge.content()).toBe('');

      resolveStale(realModule);
      await Promise.resolve();
      await Promise.resolve();
      expect(latexBadge.content()).toBe('');
      expect(resultBadge.content()).toBe('');
    } finally {
      MathHandler['importComputeEngine'] = originalImport;
      MathHandler['enginePromise'] = undefined;
    }
  });
});
