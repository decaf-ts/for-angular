// Stub for the optional `pdf-parse` dependency pulled in by the graph engine's Read PDF node
// (reached through @decaf-ts/as-graph/workflows). Never executed in a story.
export default function pdfParse(): never {
  throw new Error('pdf-parse is not available in Storybook');
}
