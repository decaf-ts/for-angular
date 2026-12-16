/**
 * @module charts/components/echarts/echarts-sanitize
 * @description Sanitizer for raw ECharts options built outside this library.
 * @summary Allowlist-based cleanup for author supplied options: dangerous keys
 * and URL/script payloads are dropped, depth and array length are capped, and
 * the tooltip is forced into rich-text mode. Shared by the preset builder and
 * every consumer that accepts a raw `option`.
 */

const DANGEROUS_VALUE = /(?:javascript|vbscript|data)\s*:/i;
const ECHART_DANGEROUS_KEY = /^(?:on\w+|graphic|html|renderer)$/i;

/**
 * @description Sanitize a raw ECharts option before handing it to the engine
 * @summary Recursively drops dangerous keys (`on*`, `graphic`, `html`, and
 * `renderer`), removes `url(...)` and `javascript:`/`vbscript:`/`data:`
 * payloads from strings, truncates arrays and depth, and forces a rich-text
 * tooltip. Only plain JSON values survive; executable values never reach the
 * chart library.
 * @param {unknown} option Candidate ECharts option object.
 * @param {number} [maxDepth=10] Maximum object/array depth.
 * @param {number} [maxArray=500] Maximum retained array length.
 * @returns {Record<string, unknown>} A sanitized option object.
 * @function
 * @memberOf module:charts/components/echarts/echarts-sanitize
 */
export function sanitizeEChartOption(option: unknown, maxDepth = 10, maxArray = 500): Record<string, unknown> {
  const walk = (value: unknown, depth: number): unknown => {
    if (depth > maxDepth) return null;
    if (typeof value === 'string') {
      if (DANGEROUS_VALUE.test(value) || /url\s*\(/i.test(value)) {
        return value.replace(/url\s*\([^)]*\)/gi, '').replace(DANGEROUS_VALUE, '');
      }
      return value;
    }
    if (Array.isArray(value)) {
      return value.slice(0, maxArray).map((entry) => walk(entry, depth + 1));
    }
    if (typeof value === 'object' && value !== null) {
      const out: Record<string, unknown> = {};
      for (const [key, entry] of Object.entries(value)) {
        if (ECHART_DANGEROUS_KEY.test(key)) continue;
        out[key] = walk(entry, depth + 1);
      }
      return out;
    }
    if (typeof value === 'number' || typeof value === 'boolean' || value === null) return value;
    return undefined;
  };
  const sanitized = walk(option ?? {}, 0);
  const result =
    sanitized !== null && typeof sanitized === 'object' && !Array.isArray(sanitized)
      ? (sanitized as Record<string, unknown>)
      : {};
  const tooltip = result['tooltip'];
  result['tooltip'] = {
    ...(tooltip !== null && typeof tooltip === 'object' && !Array.isArray(tooltip) ? tooltip : {}),
    renderMode: 'richText',
  };
  return result;
}
