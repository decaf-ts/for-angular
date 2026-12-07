import type {
  GraphJsonValue,
  GraphValueTemplateLanguage,
} from '@decaf-ts/as-graph/shared';

/** Sample data an expression/template preview is evaluated against. */
export interface GraphPreviewContext {
  input?: unknown;
  vars?: Record<string, unknown>;
  item?: unknown;
  index?: number;
  nodes?: Record<string, unknown>;
}

/** Outcome of evaluating one expression/template preview. */
export interface GraphPreviewResult {
  ok: boolean;
  text: string;
  value?: unknown;
}

const PREVIEW_TEXT_LIMIT = 240;

/** Renders an arbitrary preview value as a compact text form. */
export function graphPreviewTextOf(value: unknown): string {
  let text: string;
  if (value === undefined) {
    text = 'undefined';
  } else if (value === null) {
    text = 'null';
  } else if (typeof value === 'string') {
    text = value;
  } else {
    try {
      text = JSON.stringify(value) ?? String(value);
    } catch {
      text = String(value);
    }
  }
  return text.length > PREVIEW_TEXT_LIMIT ? `${text.slice(0, PREVIEW_TEXT_LIMIT)}…` : text;
}

/** Returns a representative sample value for one manifest port type. */
export function graphPreviewSampleValueOf(type: string | undefined): GraphJsonValue {
  switch (String(type ?? '').toLowerCase()) {
    case 'number':
    case 'integer':
      return 1;
    case 'boolean':
      return true;
    case 'array':
    case 'collection':
      return [];
    case 'object':
      return {};
    case 'null':
      return null;
    default:
      return 'sample';
  }
}

function previewScopeOf(context: GraphPreviewContext | null | undefined): Record<string, unknown> {
  return {
    $input: context?.input ?? {},
    $vars: context?.vars ?? {},
    $item: context?.item,
    $index: context?.index,
    $node: context?.nodes ?? {},
  };
}

const PREVIEW_PATH_PATTERN =
  /^\$[A-Za-z_$][\w$]*(?:\.([A-Za-z_$][\w$]*)|\[\s*(['"])([^'"]+)\2\s*\]|\[\s*(\d+)\s*\])*$/;

function readPreviewPath(scope: Record<string, unknown>, token: string): unknown {
  if (!PREVIEW_PATH_PATTERN.test(token)) return undefined;
  const rootMatch = token.match(/^\$[A-Za-z_$][\w$]*/);
  if (!rootMatch) return undefined;
  let current: unknown = scope[rootMatch[0]];
  const rest = token.slice(rootMatch[0].length);
  const segment = /\.([A-Za-z_$][\w$]*)|\[\s*(['"])([^'"]+)\2\s*\]|\[\s*(\d+)\s*\]/g;
  let match: RegExpExecArray | null;
  while ((match = segment.exec(rest))) {
    const key = match[1] ?? match[3] ?? match[4];
    if (current === undefined || current === null) return undefined;
    if (typeof current !== 'object' && typeof current !== 'string') return undefined;
    current = (current as Record<string, unknown>)[key as string];
  }
  return current;
}

function replaceTemplateToken(token: string, scope: Record<string, unknown>): string {
  const trimmed = token.trim();
  const value = readPreviewPath(scope, trimmed);
  return value === undefined ? `⟨${trimmed}⟩` : graphPreviewTextOf(value);
}

/** Renders a text-template preview without executing arbitrary code. */
export function graphTemplatePreviewOf(
  body: string,
  context: GraphPreviewContext | null | undefined
): GraphPreviewResult {
  const scope = previewScopeOf(context);
  const text = body
    .replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_whole, token: string) =>
      replaceTemplateToken(token, scope)
    )
    .replace(/\$\{\s*([^}]+?)\s*\}/g, (_whole, token: string) =>
      replaceTemplateToken(token, scope)
    );
  return { ok: true, text };
}

/** Evaluates an expression preview against the sample context. */
export function graphExpressionPreviewOf(
  body: string,
  language: GraphValueTemplateLanguage | undefined,
  context: GraphPreviewContext | null | undefined
): GraphPreviewResult {
  const code = body.trim();
  if (!code) return { ok: false, text: '' };
  if (language === 'text' || language === 'json') {
    return graphTemplatePreviewOf(code, context);
  }
  const scope = previewScopeOf(context);
  try {
    const hasReturn = /\breturn\b/.test(code);
    const fn = new Function(
      '$input',
      '$vars',
      '$item',
      '$index',
      '$node',
      hasReturn ? code : `return (${code});`
    );
    const value = fn(
      scope['$input'],
      scope['$vars'],
      scope['$item'],
      scope['$index'],
      scope['$node']
    );
    return { ok: true, text: graphPreviewTextOf(value), value };
  } catch (error) {
    return { ok: false, text: (error as Error).message };
  }
}

/** Builds the human-readable summary of a graphical condition. */
export function graphConditionSummaryOf(
  left: string,
  op: string,
  right: string,
  exists: boolean
): string {
  if (!left && !right) return '';
  if (exists) return `${left} exists`;
  return `${left} ${op} ${right}`.trim();
}
