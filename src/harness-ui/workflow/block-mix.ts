import {
  BLOCK_PALETTE,
  BLOCK_KINDS,
  type BlockClass,
  type BlockKind,
  type BlockMix,
  type BlockMixBadge,
  type WorkflowBlock,
  type WorkflowDocument,
} from "../api/types";

const LLM_KINDS = new Set<BlockKind>(["llm", "agent"]);

/**
 * @description Resolve the block class for a kind.
 * @summary Looks the kind up in {@link BLOCK_PALETTE} and falls back to `deterministic`.
 * @param {BlockKind} kind - the block kind.
 * @returns {BlockClass}
 * @function blockClassOf
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export function blockClassOf(kind: BlockKind): BlockClass {
  const entry = BLOCK_PALETTE.find((item) => item.kind === kind);
  return entry?.class ?? "deterministic";
}

/**
 * @description Whether a kind performs an LLM call.
 * @param {BlockKind} kind - the block kind.
 * @returns {boolean}
 * @function isLlmKind
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export function isLlmKind(kind: BlockKind): boolean {
  return LLM_KINDS.has(kind);
}

/**
 * @description Compute the block composition of a workflow document.
 * @summary Counts each kind, rolls kinds up into deterministic/llm/control, and selects a badge.
 * @param {WorkflowDocument} document - the document to summarise.
 * @returns {BlockMix}
 * @function deriveBlockMix
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export function deriveBlockMix(document: WorkflowDocument): BlockMix {
  const counts = Object.fromEntries(
    BLOCK_KINDS.map((kind) => [kind, 0])
  ) as Record<BlockKind, number>;
  for (const node of document?.nodes ?? []) {
    if (node && BLOCK_KINDS.includes(node.kind)) counts[node.kind] += 1;
  }
  const llm = counts.llm + counts.agent;
  const control = counts.trigger + counts.human + counts.parallel + counts.merge;
  const deterministic = counts.command + counts.branch + counts.notify + control;
  const total = document?.nodes?.length ?? 0;
  let badge: BlockMixBadge = "deterministic";
  if (llm > 0 && deterministic > 0) badge = "mixed";
  else if (llm > 0) badge = "llm";
  return { badge, deterministic, llm, control, total, counts };
}

let counter = 0;

/**
 * @description Create a new block with kind-appropriate defaults.
 * @summary Assigns a unique `${kind}-${n}` id and seeds prompt/options/condition defaults per kind.
 * @param {BlockKind} kind - the block kind.
 * @returns {WorkflowBlock}
 * @function newBlock
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export function newBlock(kind: BlockKind): WorkflowBlock {
  counter += 1;
  const id = `${kind}-${counter}`;
  const block: WorkflowBlock = { id, kind, label: kind };
  if (kind === "llm") block.prompt = "{{input}}";
  if (kind === "agent") block.agentId = "";
  if (kind === "human") block.options = ["approve", "reject"];
  if (kind === "branch") block.condition = "input";
  if (kind === "notify") block.message = "{{last}}";
  if (kind === "command") block.command = "echo";
  return block;
}

/**
 * @description Create a starter workflow document.
 * @summary Returns a document with a single trigger block set as the entry.
 * @returns {WorkflowDocument}
 * @function defaultDocument
 * @category Harness UI
 * @memberOf module:for-angular/harness-ui/workflow
 */
export function defaultDocument(): WorkflowDocument {
  return {
    nodes: [{ id: "trigger-1", kind: "trigger", label: "Trigger" }],
    edges: [],
    entry: "trigger-1",
  };
}
