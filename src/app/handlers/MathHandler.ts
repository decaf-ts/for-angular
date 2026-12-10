/**
 * @module app/handlers/MathHandler
 * @description Handler for the math model route: LaTeX input evaluation, clear and example buttons.
 * @summary The rendering engine resolves handler members unbound and calls them bound to the
 * rendered component, so this class never uses `this`: the captured component instances, the
 * ComputeEngine and the current LaTeX live in static members. The `render` hook captures the
 * math input (recognized by its label key) and the two badges (the LaTeX badge by its initial
 * content, the result badge by the empty initial content) and subscribes to the input's
 * `inputEvent`; the buttons apply through the input's `value` model.
 */
import type { ComputeEngine } from '@cortex-js/compute-engine';
import { NgxEventHandler } from 'src/lib/handlers';

/** @description Writable signal surface used on the captured components. */
interface IWritable<T> {
  (): T;
  set(value: T): void;
}

/** @description Output surface subscribed on the captured components. */
interface IOutput<E> {
  subscribe(fn: (event: E) => void): unknown;
}

/** @description Math input members the handler uses. */
interface IMathInput {
  label: IWritable<string>;
  inputEvent: IOutput<{ value?: unknown }>;
  value: IWritable<unknown>;
}

/** @description Badge members the handler writes. */
interface IMathBadge {
  content: IWritable<string | undefined>;
}

/** @description Label key that identifies the captured math input. */
const INPUT_LABEL_KEY = 'mathPage.input_label';
/** @description LaTeX the demo starts with and the example buttons reset to. */
const DEFAULT_LATEX = '\\frac{1}{2} x^{2} + 3';
/** @description Example button property name to LaTeX. */
const EXAMPLES: Record<string, string> = {
  exampleQuadratic: 'x^{2} - 4x + 4',
  exampleFraction: '\\frac{3}{4} + \\frac{1}{8}',
  exampleIntegral: '\\int_0^1 x^{2} \\, dx',
};
/** @description Badge text for the empty state; badges render raw content only. */
const RESULT_EMPTY = '';

/**
 * @description Evaluates the typed LaTeX and mirrors it into the output badges.
 * @class MathHandler
 * @extends {NgxEventHandler}
 * @memberOf module:app/handlers/MathHandler
 */
export class MathHandler extends NgxEventHandler {
  /** @description Math input captured by the render hook. */
  static input?: IMathInput;
  /** @description LaTeX badge captured by the render hook. */
  static latexBadge?: IMathBadge;
  /** @description Evaluation badge captured by the render hook. */
  static resultBadge?: IMathBadge;
  /** @description Current LaTeX. */
  static latex = DEFAULT_LATEX;
  /** @description Badge text for an uncomputable formula; badges render raw content only. */
  static readonly RESULT_ERROR_TEXT = 'Not a computable formula.';

  /** @description Lazily created compute engine promise, cached on first evaluation. */
  private static enginePromise?: Promise<ComputeEngine>;
  /** @description Monotonic token ensuring stale async evaluations never overwrite newer badge state. */
  private static syncToken = 0;
  /** @description Components already subscribed, so a repeated render hook never subscribes twice. */
  private static readonly wired = new WeakSet<object>();

  /**
   * @description Imports the compute engine module on demand.
   * @return {Promise<object>} The loaded module namespace.
   */
  protected static importComputeEngine(): Promise<typeof import('@cortex-js/compute-engine')> {
    return import('@cortex-js/compute-engine');
  }

  /**
   * @description Returns the lazily created compute engine, caching the in-flight promise.
   * @summary Clears the cached promise on failure so a subsequent evaluation can retry.
   * @return {Promise<ComputeEngine>} The shared engine instance.
   */
  private static getEngine(): Promise<ComputeEngine> {
    if (!MathHandler.enginePromise) {
      MathHandler.enginePromise = MathHandler.importComputeEngine()
        .then(({ ComputeEngine }) => new ComputeEngine())
        .catch((error) => {
          MathHandler.enginePromise = undefined;
          throw error;
        });
    }
    return MathHandler.enginePromise;
  }

  /**
   * @description Mirrors the current LaTeX into the badges and writes the evaluated result.
   * @summary Updates `latexBadge` and clears empty `resultBadge` synchronously before awaiting
   * the compute engine, and drops stale results when superseded by a newer `sync` call.
   * @return {Promise<void>} Resolves after evaluation settles or is superseded.
   */
  static async sync(): Promise<void> {
    const token = ++MathHandler.syncToken;
    MathHandler.latexBadge?.content.set(MathHandler.latex);
    const resultBadge = MathHandler.resultBadge;
    if (!resultBadge) return;
    const latex = MathHandler.latex.trim();
    if (!latex) {
      resultBadge.content.set(RESULT_EMPTY);
      return;
    }
    try {
      const engine = await MathHandler.getEngine();
      if (token !== MathHandler.syncToken || resultBadge !== MathHandler.resultBadge) return;
      const parsed = engine.parse(latex);
      if (!parsed.isValid) {
        resultBadge.content.set(MathHandler.RESULT_ERROR_TEXT);
        return;
      }
      const evaluated = parsed.evaluate();
      if (!evaluated.isValid) {
        resultBadge.content.set(MathHandler.RESULT_ERROR_TEXT);
        return;
      }
      const numeric = evaluated.N().valueOf();
      resultBadge.content.set(
        typeof numeric === 'number' || typeof numeric === 'boolean' ? String(numeric) : evaluated.toString()
      );
    } catch {
      if (token !== MathHandler.syncToken || resultBadge !== MathHandler.resultBadge) return;
      resultBadge.content.set(MathHandler.RESULT_ERROR_TEXT);
    }
  }

  /**
   * @description Applies a LaTeX to the input, the badges and the mathfield.
   * @param {string} latex - LaTeX to apply.
   * @return {Promise<void>} Resolves once `sync()` finishes.
   */
  static applyLatex(latex: string): Promise<void> {
    MathHandler.latex = latex;
    MathHandler.input?.value.set(latex);
    return MathHandler.sync();
  }

  /**
   * @description Subscribes once to an output of a captured component.
   * @param {object} component - Component owning the output.
   * @param {IOutput<E>} output - Output to subscribe to.
   * @param {Function} fn - Listener.
   * @template E
   * @return {void}
   */
  private static wire<E>(component: object, output: IOutput<E>, fn: (event: E) => void): void {
    if (MathHandler.wired.has(component)) return;
    MathHandler.wired.add(component);
    output.subscribe(fn);
  }

  /**
   * @description Captures the rendered math input and badges and wires the input changes.
   * @summary Called bound to the component. The math input is recognized by its label key; the
   * LaTeX badge by its initial content, the result badge by the empty initial content.
   * @param {unknown} component - Rendered component instance.
   * @return {Promise<void>} Resolves after the capture.
   */
  override async render(component: unknown): Promise<void> {
    const target = component as Partial<IMathInput & IMathBadge>;
    if (target.inputEvent && typeof target.label === 'function' && target.label() === INPUT_LABEL_KEY) {
      // The input owns the demo state: reset the statics so a route re-entry (fresh components)
      // starts from the model's initial value and re-captures the badges.
      ++MathHandler.syncToken;
      MathHandler.input = target as IMathInput;
      MathHandler.latexBadge = undefined;
      MathHandler.resultBadge = undefined;
      MathHandler.latex =
        typeof target.value === 'function' && typeof target.value() === 'string' ? (target.value() as string) : '';
      MathHandler.wire(target, target.inputEvent, (detail: { value?: unknown }) => {
        MathHandler.latex = typeof detail.value === 'string' ? detail.value : '';
        void MathHandler.sync();
      });
    } else if (typeof target.content === 'function' && 'set' in target.content) {
      if (!MathHandler.latexBadge) {
        MathHandler.latexBadge = target as IMathBadge;
        MathHandler.latexBadge.content.set(MathHandler.latex);
      } else if (!MathHandler.resultBadge && MathHandler.latexBadge !== target) {
        MathHandler.resultBadge = target as IMathBadge;
        await MathHandler.sync();
      }
    }
  }

  /**
   * @description Dispatches the clear and example button clicks.
   * @param {unknown} _component - Component that emitted the click.
   * @param {unknown} _event - Original click event.
   * @param {unknown} prop - Property that owns the click.
   * @return {Promise<void>} Resolves after the action.
   */
  override async handleClick(_component: unknown, _event: unknown, prop: unknown): Promise<void> {
    if (prop === 'clear') {
      await MathHandler.applyLatex('');
      return;
    }
    const latex = EXAMPLES[prop as string];
    if (latex) await MathHandler.applyLatex(latex);
  }
}
