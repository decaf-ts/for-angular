/**
 * @module module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 * @description JSON-safe serialization, validation and deserialization of storyboard tutorials.
 * @summary Converts a runtime {@link StoryboardTutorialScenario} (whose focus/message fields
 * are strategy instances and whose steps may carry functions) into a plain JSON-safe form with
 * built-in strategy names, and rebuilds a runnable scenario from a JSON string or plain object
 * while validating shape, strategies and completion policies with Decaf errors. Never evaluates
 * code or injects HTML.
 */

import { BadRequestError } from '@decaf-ts/db-decorators';
import { resolveTutorialCompletion } from './storyboard-tutorial.completion';
import { containsUniversalSelector, isValidCssSelector } from './storyboard-tutorial.dom';
import { FadeFocusStrategy, HighlightFocusStrategy, SpotlightFocusStrategy } from './storyboard-tutorial.focus';
import { BubbleMessageStrategy, GuideCalloutMessageStrategy } from './storyboard-tutorial.message';
import type {
  StoryboardTutorialLabels,
  StoryboardTutorialScenario,
  StoryboardTutorialStep,
  TutorialActionDetection,
  TutorialCompletionConfig,
  TutorialContext,
  TutorialFocusStrategy,
  TutorialMessageStrategy,
  TutorialPlacement,
} from './storyboard-tutorial.types';

/**
 * @description Built-in focus strategy names accepted in serialized storyboards.
 * @typedef {('fade'|'highlight'|'spotlight')} StoryboardTutorialFocusName
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export type StoryboardTutorialFocusName = 'fade' | 'highlight' | 'spotlight';

/**
 * @description Built-in message strategy names accepted in serialized storyboards.
 * @typedef {('bubble'|'callout')} StoryboardTutorialMessageName
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export type StoryboardTutorialMessageName = 'bubble' | 'callout';

/**
 * @description JSON-safe serialized form of one tutorial step.
 * @summary Mirrors {@link StoryboardTutorialStep} without functions, strategy instances or
 * regular expressions: `focus` and `message` are built-in strategy names and `route` is a plain
 * string when present.
 * @interface StoryboardTutorialSerializedStep
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export interface StoryboardTutorialSerializedStep {
  /** Stable step identifier, unique within the scenario. */
  id: string;
  /** Optional instruction title. */
  title?: string;
  /** Optional instruction body. */
  content?: string;
  /** Route/page the step belongs to. */
  route?: string;
  /** CSS selectors whose elements stay interactive while this step is active. */
  whitelist?: string[];
  /** Selector used to anchor the instruction message. */
  target?: string;
  /** Preferred message placement. */
  placement?: TutorialPlacement;
  /** Built-in focus strategy name. */
  focus?: StoryboardTutorialFocusName;
  /** Built-in message strategy name. */
  message?: StoryboardTutorialMessageName;
  /** Per-step message labels override. */
  labels?: StoryboardTutorialLabels;
  /** Top-level interaction that completes the step. */
  action?: TutorialActionDetection;
  /** Per-step completion policy; `false` disables the scenario default. */
  completion?: TutorialCompletionConfig | false;
  /** Marks the step as final so the message strategy offers a finish control. */
  final?: boolean;
  /** Arbitrary JSON-safe payload available to strategies. */
  data?: Record<string, unknown>;
}

/**
 * @description JSON-safe serialized form of a storyboard tutorial scenario.
 * @summary Mirrors {@link StoryboardTutorialScenario} with built-in strategy names and no
 * callbacks or step `run` functions. Pass it as a plain object or JSON string to
 * {@link deserializeStoryboardTutorial} or `StoryboardTutorialService.trigger`.
 * @interface StoryboardTutorialSerializedScenario
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export interface StoryboardTutorialSerializedScenario {
  /** Stable scenario identifier. */
  id: string;
  /** Optional human-readable name. */
  name?: string;
  /** Ordered steps; must contain at least one step. */
  steps: StoryboardTutorialSerializedStep[];
  /** Initial context handed to the first step. */
  context?: TutorialContext;
  /** Scenario-level built-in focus strategy name. */
  focus?: StoryboardTutorialFocusName;
  /** Scenario-level built-in message strategy name. */
  message?: StoryboardTutorialMessageName;
  /** Scenario-level completion default. */
  completion?: TutorialCompletionConfig;
  /** Scenario-level message labels default. */
  labels?: StoryboardTutorialLabels;
  /** Whether to persist the run to sessionStorage for hard-reload survival. */
  persist?: boolean;
}

const FOCUS_NAMES: readonly StoryboardTutorialFocusName[] = ['fade', 'highlight', 'spotlight'];
const MESSAGE_NAMES: readonly StoryboardTutorialMessageName[] = ['bubble', 'callout'];
const PLACEMENTS: readonly TutorialPlacement[] = ['top', 'bottom', 'left', 'right', 'center'];
const ACTION_TYPES = ['click', 'drag', 'input', 'keys'] as const;
const LABEL_KEYS: readonly (keyof StoryboardTutorialLabels)[] = [
  'previous',
  'next',
  'finish',
  'abort',
  'close',
  'progress',
  'hintClick',
  'hintType',
  'hintDrag',
  'hintPress',
  'hintPressKey',
];

/**
 * @description Maximum accepted length, in characters, of any serialized CSS selector.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export const MAX_TUTORIAL_SELECTOR_LENGTH = 256;

/**
 * @description Maximum number of entries accepted in a serialized step whitelist.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export const MAX_TUTORIAL_WHITELIST_ENTRIES = 32;

/**
 * @description Maximum nesting depth accepted by {@link cloneJson} for context/data.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export const MAX_TUTORIAL_JSON_DEPTH = 32;

/**
 * @description Maximum total JSON value nodes accepted by {@link cloneJson}.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export const MAX_TUTORIAL_JSON_NODES = 10_000;

/**
 * @description Maximum raw payload/string-character budget accepted for serialized JSON.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export const MAX_TUTORIAL_PAYLOAD_CHARS = 262_144;

/**
 * @description Maximum accepted value for serialized `timeout`/`minTime`, in milliseconds.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export const MAX_TUTORIAL_DURATION_MS = 2_147_483_647;

/**
 * @description Maximum accepted serialized mouse `button` index (left, middle, right).
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export const MAX_TUTORIAL_MOUSE_BUTTON = 2;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requireString(value: unknown, path: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new BadRequestError(`Storyboard tutorial ${path} must be a non-empty string`);
  }
  return value;
}

function requireSelector(value: unknown, path: string): string {
  const selector = requireString(value, path).trim();
  if (selector.length > MAX_TUTORIAL_SELECTOR_LENGTH) {
    throw new BadRequestError(
      `Storyboard tutorial ${path} must be at most ${MAX_TUTORIAL_SELECTOR_LENGTH} characters`
    );
  }
  if (containsUniversalSelector(selector)) {
    throw new BadRequestError(`Storyboard tutorial ${path} must not contain a universal selector`);
  }
  if (!isValidCssSelector(selector)) {
    throw new BadRequestError(`Storyboard tutorial ${path} must be a valid CSS selector`);
  }
  return selector;
}

function optionalString(value: unknown, path: string): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string') throw new BadRequestError(`Storyboard tutorial ${path} must be a string`);
  return value;
}

function optionalBoolean(value: unknown, path: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'boolean') throw new BadRequestError(`Storyboard tutorial ${path} must be a boolean`);
  return value;
}

function optionalNumber(value: unknown, path: string): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new BadRequestError(`Storyboard tutorial ${path} must be a non-negative finite number`);
  }
  return value;
}

function optionalDuration(value: unknown, path: string): number | undefined {
  const duration = optionalNumber(value, path);
  if (duration !== undefined && duration > MAX_TUTORIAL_DURATION_MS) {
    throw new BadRequestError(`Storyboard tutorial ${path} must be at most ${MAX_TUTORIAL_DURATION_MS} milliseconds`);
  }
  return duration;
}

function optionalButton(value: unknown, path: string): number | undefined {
  if (value === undefined) return undefined;
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 0 ||
    value > MAX_TUTORIAL_MOUSE_BUTTON
  ) {
    throw new BadRequestError(
      `Storyboard tutorial ${path} must be an integer between 0 and ${MAX_TUTORIAL_MOUSE_BUTTON}`
    );
  }
  return value;
}

interface CloneJsonBudget {
  nodes: number;
  chars: number;
}

function cloneJson(
  value: unknown,
  path: string,
  depth: number = 0,
  budget: CloneJsonBudget = { nodes: 0, chars: 0 }
): unknown {
  if (depth > MAX_TUTORIAL_JSON_DEPTH) {
    throw new BadRequestError(
      `Storyboard tutorial ${path} exceeds the maximum JSON depth of ${MAX_TUTORIAL_JSON_DEPTH}`
    );
  }
  budget.nodes += 1;
  if (budget.nodes > MAX_TUTORIAL_JSON_NODES) {
    throw new BadRequestError(
      `Storyboard tutorial ${path} exceeds the maximum of ${MAX_TUTORIAL_JSON_NODES} JSON values`
    );
  }
  if (value === null || typeof value === 'string' || typeof value === 'boolean') {
    if (typeof value === 'string') {
      budget.chars += value.length;
      if (budget.chars > MAX_TUTORIAL_PAYLOAD_CHARS) {
        throw new BadRequestError(
          `Storyboard tutorial ${path} exceeds the maximum payload size of ${MAX_TUTORIAL_PAYLOAD_CHARS} characters`
        );
      }
    }
    return value;
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new BadRequestError(`Storyboard tutorial ${path} must contain only finite JSON numbers`);
    }
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((entry, index) => cloneJson(entry, `${path}[${index}]`, depth + 1, budget));
  }
  if (isRecord(value)) {
    const clone: Record<string, unknown> = {};
    Object.keys(value).forEach((key) => {
      budget.chars += key.length;
      if (budget.chars > MAX_TUTORIAL_PAYLOAD_CHARS) {
        throw new BadRequestError(
          `Storyboard tutorial ${path} exceeds the maximum payload size of ${MAX_TUTORIAL_PAYLOAD_CHARS} characters`
        );
      }
      const entry = value[key];
      if (entry === undefined) return;
      if (typeof entry === 'function' || typeof entry === 'symbol' || typeof entry === 'bigint') {
        throw new BadRequestError(`Storyboard tutorial ${path}.${key} is not JSON-safe`);
      }
      Object.defineProperty(clone, key, {
        value: cloneJson(entry, `${path}.${key}`, depth + 1, budget),
        enumerable: true,
        configurable: true,
        writable: true,
      });
    });
    return clone;
  }
  throw new BadRequestError(`Storyboard tutorial ${path} is not JSON-safe`);
}

function cloneJsonRecord(value: unknown, path: string): Record<string, unknown> {
  if (!isRecord(value)) throw new BadRequestError(`Storyboard tutorial ${path} must be an object`);
  return cloneJson(value, path) as Record<string, unknown>;
}

function validateFocusName(value: unknown, path: string): StoryboardTutorialFocusName | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !FOCUS_NAMES.includes(value as StoryboardTutorialFocusName)) {
    throw new BadRequestError(
      `Storyboard tutorial ${path} has unknown focus strategy "${String(value)}"; expected fade, highlight or spotlight`
    );
  }
  return value as StoryboardTutorialFocusName;
}

function validateMessageName(value: unknown, path: string): StoryboardTutorialMessageName | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !MESSAGE_NAMES.includes(value as StoryboardTutorialMessageName)) {
    throw new BadRequestError(
      `Storyboard tutorial ${path} has unknown message strategy "${String(value)}"; expected bubble or callout`
    );
  }
  return value as StoryboardTutorialMessageName;
}

function validateLabels(value: unknown, path: string): StoryboardTutorialLabels | undefined {
  if (value === undefined) return undefined;
  if (!isRecord(value)) throw new BadRequestError(`Storyboard tutorial ${path} must be an object`);
  const labels: StoryboardTutorialLabels = {};
  LABEL_KEYS.forEach((key) => {
    const label = optionalString(value[key], `${path}.${key}`);
    if (label !== undefined) labels[key] = label;
  });
  return labels;
}

function validateAction(value: unknown, path: string): TutorialActionDetection | undefined {
  if (value === undefined) return undefined;
  if (!isRecord(value)) throw new BadRequestError(`Storyboard tutorial ${path} must be an object`);
  if (typeof value['type'] !== 'string' || !ACTION_TYPES.includes(value['type'] as (typeof ACTION_TYPES)[number])) {
    throw new BadRequestError(`Storyboard tutorial ${path}.type must be one of click, drag, input or keys`);
  }
  const action: TutorialActionDetection = { type: value['type'] as TutorialActionDetection['type'] };
  if (value['selector'] !== undefined) action.selector = requireSelector(value['selector'], `${path}.selector`);
  if (value['keys'] !== undefined) {
    if (typeof value['keys'] === 'string') action.keys = value['keys'];
    else if (Array.isArray(value['keys']) && value['keys'].every((key) => typeof key === 'string')) {
      action.keys = [...(value['keys'] as string[])];
    } else {
      throw new BadRequestError(`Storyboard tutorial ${path}.keys must be a string or an array of strings`);
    }
  }
  const minLength = optionalNumber(value['minLength'], `${path}.minLength`);
  if (minLength !== undefined) action.minLength = minLength;
  const threshold = optionalNumber(value['threshold'], `${path}.threshold`);
  if (threshold !== undefined) action.threshold = threshold;
  const button = optionalButton(value['button'], `${path}.button`);
  if (button !== undefined) action.button = button;
  return action;
}

function validateCompletion(
  value: unknown,
  path: string,
  allowFalse: boolean
): TutorialCompletionConfig | false | undefined {
  if (value === undefined) return undefined;
  if (value === false) {
    if (allowFalse) return false;
    throw new BadRequestError(`Storyboard tutorial ${path} cannot be false`);
  }
  if (!isRecord(value)) throw new BadRequestError(`Storyboard tutorial ${path} must be an object or false`);
  const completion: TutorialCompletionConfig = {};
  const timeout = optionalDuration(value['timeout'], `${path}.timeout`);
  if (timeout !== undefined) completion.timeout = timeout;
  const minTime = optionalDuration(value['minTime'], `${path}.minTime`);
  if (minTime !== undefined) completion.minTime = minTime;
  const requireAction = optionalBoolean(value['requireAction'], `${path}.requireAction`);
  if (requireAction !== undefined) completion.requireAction = requireAction;
  const action = validateAction(value['action'], `${path}.action`);
  if (action !== undefined) completion.action = action;
  return completion;
}

function validateStep(value: unknown, path: string): StoryboardTutorialSerializedStep {
  if (!isRecord(value)) throw new BadRequestError(`Storyboard tutorial ${path} must be an object`);
  const step: StoryboardTutorialSerializedStep = { id: requireString(value['id'], `${path}.id`) };
  const title = optionalString(value['title'], `${path}.title`);
  if (title !== undefined) step.title = title;
  const content = optionalString(value['content'], `${path}.content`);
  if (content !== undefined) step.content = content;
  const route = optionalString(value['route'], `${path}.route`);
  if (route !== undefined) step.route = route;
  if (value['whitelist'] !== undefined) {
    if (!Array.isArray(value['whitelist'])) {
      throw new BadRequestError(`Storyboard tutorial ${path}.whitelist must be an array of selectors`);
    }
    if (value['whitelist'].length > MAX_TUTORIAL_WHITELIST_ENTRIES) {
      throw new BadRequestError(
        `Storyboard tutorial ${path}.whitelist may contain at most ${MAX_TUTORIAL_WHITELIST_ENTRIES} entries`
      );
    }
    step.whitelist = value['whitelist'].map((entry, index) =>
      requireSelector(entry, `${path}.whitelist[${index}]`)
    );
  }
  if (value['target'] !== undefined) step.target = requireSelector(value['target'], `${path}.target`);
  if (value['placement'] !== undefined) {
    if (typeof value['placement'] !== 'string' || !PLACEMENTS.includes(value['placement'] as TutorialPlacement)) {
      throw new BadRequestError(
        `Storyboard tutorial ${path}.placement must be one of top, bottom, left, right or center`
      );
    }
    step.placement = value['placement'] as TutorialPlacement;
  }
  const focus = validateFocusName(value['focus'], `${path}.focus`);
  if (focus !== undefined) step.focus = focus;
  const message = validateMessageName(value['message'], `${path}.message`);
  if (message !== undefined) step.message = message;
  const labels = validateLabels(value['labels'], `${path}.labels`);
  if (labels !== undefined) step.labels = labels;
  const action = validateAction(value['action'], `${path}.action`);
  if (action !== undefined) step.action = action;
  const completion = validateCompletion(value['completion'], `${path}.completion`, true);
  if (completion !== undefined) step.completion = completion;
  const final = optionalBoolean(value['final'], `${path}.final`);
  if (final !== undefined) step.final = final;
  if (value['data'] !== undefined) step.data = cloneJsonRecord(value['data'], `${path}.data`);
  return step;
}

/**
 * @description Validates and normalizes a serialized storyboard tutorial payload.
 * @summary Accepts a JSON string or plain object, rejects invalid JSON, malformed shape,
 * missing/duplicate steps, unknown focus/message strategies, empty/invalid CSS selectors,
 * universal selectors, selectors longer than {@link MAX_TUTORIAL_SELECTOR_LENGTH},
 * whitelists over {@link MAX_TUTORIAL_WHITELIST_ENTRIES} entries, JSON deeper than
 * {@link MAX_TUTORIAL_JSON_DEPTH}, payloads over {@link MAX_TUTORIAL_PAYLOAD_CHARS} or
 * {@link MAX_TUTORIAL_JSON_NODES}, incomplete/overlong completion timing, out-of-range
 * mouse buttons and `requireAction` without a resolved action, all with Decaf
 * {@link BadRequestError}s. Returns a fresh JSON-safe object.
 * @param payload serialized scenario as a JSON string or plain object.
 * @returns the normalized serialized scenario.
 * @throws {BadRequestError} when the payload is invalid.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export function validateStoryboardTutorial(
  payload: string | StoryboardTutorialSerializedScenario | Record<string, unknown>
): StoryboardTutorialSerializedScenario {
  let raw: unknown = payload;
  if (typeof payload === 'string') {
    if (payload.length > MAX_TUTORIAL_PAYLOAD_CHARS) {
      throw new BadRequestError(
        `Storyboard tutorial JSON payload exceeds the maximum of ${MAX_TUTORIAL_PAYLOAD_CHARS} characters`
      );
    }
    try {
      raw = JSON.parse(payload);
    } catch (error) {
      throw new BadRequestError(
        `Invalid storyboard tutorial JSON: ${error instanceof Error ? error.message : String(error)}`
      );
    }
  }
  if (!isRecord(raw)) throw new BadRequestError('Storyboard tutorial payload must be an object');
  const scenario: StoryboardTutorialSerializedScenario = {
    id: requireString(raw['id'], 'scenario.id'),
    steps: [],
  };
  const name = optionalString(raw['name'], 'scenario.name');
  if (name !== undefined) scenario.name = name;
  if (!Array.isArray(raw['steps']) || raw['steps'].length === 0) {
    throw new BadRequestError('Storyboard tutorial scenario requires a non-empty steps array');
  }
  const ids = new Set<string>();
  scenario.steps = raw['steps'].map((entry, index) => {
    const step = validateStep(entry, `scenario.steps[${index}]`);
    if (ids.has(step.id)) throw new BadRequestError(`Storyboard tutorial step id "${step.id}" is duplicated`);
    ids.add(step.id);
    return step;
  });
  if (raw['context'] !== undefined) scenario.context = cloneJsonRecord(raw['context'], 'scenario.context');
  const focus = validateFocusName(raw['focus'], 'scenario.focus');
  if (focus !== undefined) scenario.focus = focus;
  const message = validateMessageName(raw['message'], 'scenario.message');
  if (message !== undefined) scenario.message = message;
  const completion = validateCompletion(raw['completion'], 'scenario.completion', false);
  if (completion !== undefined && completion !== false) scenario.completion = completion;
  const labels = validateLabels(raw['labels'], 'scenario.labels');
  if (labels !== undefined) scenario.labels = labels;
  const persist = optionalBoolean(raw['persist'], 'scenario.persist');
  if (persist !== undefined) scenario.persist = persist;

  scenario.steps.forEach((step) =>
    resolveTutorialCompletion(
      step as unknown as StoryboardTutorialStep,
      scenario as unknown as StoryboardTutorialScenario
    )
  );
  return scenario;
}

/**
 * @description Converts a runtime storyboard tutorial scenario into its JSON-safe form.
 * @summary Resolves built-in focus/message strategy instances to their names and drops
 * non-serializable callbacks (`run`, `onStart`, `onEnd`, `onAbort`). Custom strategies,
 * non-string routes and non-JSON values are rejected with {@link BadRequestError}.
 * @param scenario the runtime scenario to serialize.
 * @returns a JSON-safe serialized scenario object.
 * @throws {BadRequestError} when the scenario cannot be represented safely.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export function serializeStoryboardTutorial<C extends TutorialContext = TutorialContext>(
  scenario: StoryboardTutorialScenario<C>
): StoryboardTutorialSerializedScenario {
  if (!isRecord(scenario)) throw new BadRequestError('Storyboard tutorial scenario must be an object');
  const focus = serializeFocusName(scenario.focus, 'scenario.focus');
  const message = serializeMessageName(scenario.message, 'scenario.message');
  const serialized: StoryboardTutorialSerializedScenario = {
    id: requireString(scenario.id, 'scenario.id'),
    steps: (Array.isArray(scenario.steps) ? scenario.steps : []).map((step, index) =>
      serializeStep(step, `scenario.steps[${index}]`)
    ),
  };
  if (scenario.name !== undefined) serialized.name = optionalString(scenario.name, 'scenario.name');
  if (scenario.context !== undefined) serialized.context = cloneJsonRecord(scenario.context, 'scenario.context');
  if (focus !== undefined) serialized.focus = focus;
  if (message !== undefined) serialized.message = message;
  if (scenario.completion !== undefined) {
    const completion = validateCompletion(scenario.completion, 'scenario.completion', false);
    if (completion !== undefined && completion !== false) serialized.completion = completion;
  }
  if (scenario.labels !== undefined) serialized.labels = validateLabels(scenario.labels, 'scenario.labels');
  if (scenario.persist !== undefined) serialized.persist = optionalBoolean(scenario.persist, 'scenario.persist');
  return validateStoryboardTutorial(serialized);
}

function serializeStep<C extends TutorialContext>(
  step: StoryboardTutorialStep<C>,
  path: string
): StoryboardTutorialSerializedStep {
  if (!isRecord(step)) throw new BadRequestError(`Storyboard tutorial ${path} must be an object`);
  if (step.route instanceof RegExp) {
    throw new BadRequestError(
      `Storyboard tutorial ${path}.route cannot be serialized as a RegExp; use a plain string route`
    );
  }
  const focus = serializeFocusName(step.focus, `${path}.focus`);
  const message = serializeMessageName(step.message, `${path}.message`);
  const serialized: StoryboardTutorialSerializedStep = { id: requireString(step.id, `${path}.id`) };
  if (step.title !== undefined) serialized.title = optionalString(step.title, `${path}.title`);
  if (step.content !== undefined) serialized.content = optionalString(step.content, `${path}.content`);
  if (typeof step.route === 'string') serialized.route = step.route;
  if (step.whitelist !== undefined) serialized.whitelist = [...step.whitelist];
  if (step.target !== undefined) serialized.target = optionalString(step.target, `${path}.target`);
  if (step.placement !== undefined) serialized.placement = step.placement;
  if (focus !== undefined) serialized.focus = focus;
  if (message !== undefined) serialized.message = message;
  if (step.labels !== undefined) serialized.labels = validateLabels(step.labels, `${path}.labels`);
  if (step.action !== undefined) serialized.action = validateAction(step.action, `${path}.action`);
  if (step.completion !== undefined) {
    const completion = validateCompletion(step.completion, `${path}.completion`, true);
    if (completion !== undefined) serialized.completion = completion;
  }
  if (step.final !== undefined) serialized.final = optionalBoolean(step.final, `${path}.final`);
  if (step.data !== undefined) serialized.data = cloneJsonRecord(step.data, `${path}.data`);
  return serialized;
}

function serializeFocusName<C extends TutorialContext>(
  strategy: TutorialFocusStrategy<C> | string | undefined,
  path: string
): StoryboardTutorialFocusName | undefined {
  if (strategy === undefined) return undefined;
  const name = typeof strategy === 'string' ? strategy : strategy?.name;
  if (!FOCUS_NAMES.includes(name as StoryboardTutorialFocusName)) {
    throw new BadRequestError(
      `Storyboard tutorial ${path} strategy "${String(name)}" cannot be serialized; use fade, highlight or spotlight`
    );
  }
  return name as StoryboardTutorialFocusName;
}

function serializeMessageName<C extends TutorialContext>(
  strategy: TutorialMessageStrategy<C> | string | undefined,
  path: string
): StoryboardTutorialMessageName | undefined {
  if (strategy === undefined) return undefined;
  const name = typeof strategy === 'string' ? strategy : strategy?.name;
  if (!MESSAGE_NAMES.includes(name as StoryboardTutorialMessageName)) {
    throw new BadRequestError(
      `Storyboard tutorial ${path} strategy "${String(name)}" cannot be serialized; use bubble or callout`
    );
  }
  return name as StoryboardTutorialMessageName;
}

function createFocusStrategy<C extends TutorialContext>(name: StoryboardTutorialFocusName): TutorialFocusStrategy<C> {
  switch (name) {
    case 'highlight':
      return new HighlightFocusStrategy<C>();
    case 'spotlight':
      return new SpotlightFocusStrategy<C>();
    case 'fade':
    default:
      return new FadeFocusStrategy<C>();
  }
}

function createMessageStrategy<C extends TutorialContext>(
  name: StoryboardTutorialMessageName
): TutorialMessageStrategy<C> {
  switch (name) {
    case 'callout':
      return new GuideCalloutMessageStrategy<C>();
    case 'bubble':
    default:
      return new BubbleMessageStrategy<C>();
  }
}

/**
 * @description Rebuilds a runnable scenario from a JSON string or plain serialized object.
 * @summary Validates the payload with {@link validateStoryboardTutorial}, resolves built-in
 * focus (`fade`/`highlight`/`spotlight`) and message (`bubble`/`callout`) names to strategy
 * instances, and returns a scenario ready for `StoryboardTutorialService.trigger`. Functions
 * and HTML strings are never evaluated or injected; titles/content/labels are rendered as text.
 * @param payload serialized scenario as a JSON string or plain object.
 * @returns a runnable scenario with resolved built-in strategies.
 * @throws {BadRequestError} when the payload is invalid or references unknown strategies.
 * @memberOf module:storyboard/components/storyboard-tutorial/storyboard-tutorial.serialization
 */
export function deserializeStoryboardTutorial<C extends TutorialContext = TutorialContext>(
  payload: string | StoryboardTutorialSerializedScenario | Record<string, unknown>
): StoryboardTutorialScenario<C> {
  const serialized = validateStoryboardTutorial(payload);
  const scenarios = {
    id: serialized.id,
    steps: serialized.steps.map((step) => deserializeStep<C>(step)),
  } as StoryboardTutorialScenario<C>;
  if (serialized.name !== undefined) scenarios.name = serialized.name;
  if (serialized.context !== undefined) scenarios.context = serialized.context as C;
  if (serialized.focus !== undefined) scenarios.focus = createFocusStrategy<C>(serialized.focus);
  if (serialized.message !== undefined) scenarios.message = createMessageStrategy<C>(serialized.message);
  if (serialized.completion !== undefined) scenarios.completion = serialized.completion;
  if (serialized.labels !== undefined) scenarios.labels = serialized.labels;
  if (serialized.persist !== undefined) scenarios.persist = serialized.persist;
  return scenarios;
}

function deserializeStep<C extends TutorialContext>(step: StoryboardTutorialSerializedStep): StoryboardTutorialStep<C> {
  const deserialized: StoryboardTutorialStep<C> = { id: step.id };
  if (step.title !== undefined) deserialized.title = step.title;
  if (step.content !== undefined) deserialized.content = step.content;
  if (step.route !== undefined) deserialized.route = step.route;
  if (step.whitelist !== undefined) deserialized.whitelist = [...step.whitelist];
  if (step.target !== undefined) deserialized.target = step.target;
  if (step.placement !== undefined) deserialized.placement = step.placement;
  if (step.focus !== undefined) deserialized.focus = createFocusStrategy<C>(step.focus);
  if (step.message !== undefined) deserialized.message = createMessageStrategy<C>(step.message);
  if (step.labels !== undefined) deserialized.labels = { ...step.labels };
  if (step.action !== undefined) deserialized.action = { ...step.action };
  if (step.completion !== undefined) {
    deserialized.completion =
      step.completion === false
        ? false
        : {
            ...step.completion,
            ...(step.completion.action ? { action: { ...step.completion.action } } : {}),
          };
  }
  if (step.final !== undefined) deserialized.final = step.final;
  if (step.data !== undefined) deserialized.data = cloneJsonRecord(step.data, `step "${step.id}".data`);
  return deserialized;
}
