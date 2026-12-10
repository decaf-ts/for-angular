/**
 * @module for-angular/graph/services/GraphWorkflowTransferService
 * @summary Import/export (file + JSON) and start-from-template for the graph editor (UI5/UI6).
 * @description Single seam for workflow transfer:
 *
 * - **Export (UI5):** serialises the store's canonical document with the shared
 *   `graphWorkflowDocumentSerializer` and downloads it as `<name>.json`.
 * - **Import (UI5):** parses a file/JSON through the shared deserializer (shape +
 *   nine-stage structural validation) before replacing the document store, so an
 *   invalid file never lands. Foreign n8n JSON falls back to the best-effort mapper
 *   ({@link GraphN8nImport}, OD8) only when the payload is not already a canonical
 *   document.
 * - **Templates (UI6):** clones a built-in {@link GraphWorkflowTemplate} document
 *   into the store.
 *
 * Every mutation goes through `GraphWorkflowDocumentStore.replace`, so export→import
 * is a lossless round-trip of the canonical document (the acceptance contract).
 */
import { Injectable, inject } from '@angular/core';
import { ValidationError } from '@decaf-ts/db-decorators';
import {
  assertGraphWorkflowDocumentValid,
  graphWorkflowDocumentDeserializer,
  graphWorkflowDocumentSerializer,
  isGraphWorkflowDocumentShape,
  type GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';
import { GraphWorkflowDocumentStore } from '../document/GraphWorkflowDocumentStore';
import {
  graphDocumentFromN8nWorkflow,
  type GraphN8nImportOptions,
  type GraphN8nImportResult,
} from '../n8n/GraphN8nImport';
import {
  graphTemplateDocument,
  type GraphTemplateDocumentOptions,
  type GraphWorkflowTemplate,
} from '../templates/GraphWorkflowTemplates';

/** Minimal file surface accepted by {@link GraphWorkflowTransferService.importFile}. */
export interface GraphTransferFile {
  name?: string;
  text(): Promise<string>;
}

/** The result of resolving a raw JSON payload: canonical import or n8n fallback. */
export type GraphImportOutcome =
  | { source: 'document'; document: GraphWorkflowDocument }
  | { source: 'n8n'; document: GraphWorkflowDocument; report: GraphN8nImportResult['report'] };

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Root-scoped workflow transfer service for the graph editor: export/import of the
 * canonical document and start-from-template.
 */
@Injectable({ providedIn: 'root' })
export class GraphWorkflowTransferService {
  private readonly store = inject(GraphWorkflowDocumentStore);

  /**
   * Serialises a workflow document (defaults to the current store snapshot) into
   * pretty-printed canonical JSON.
   * @throws {ValidationError} when there is no document to export.
   */
  exportJson(workflowDocument?: GraphWorkflowDocument): string {
    const document = workflowDocument ?? this.store.document();
    if (!document) {
      throw new ValidationError('Cannot export the workflow: no graph document is loaded.');
    }
    return graphWorkflowDocumentSerializer(document);
  }

  /** Derives a filesystem-safe `<name>.json` filename for a document. */
  filenameFor(workflowDocument: GraphWorkflowDocument, extension = '.json'): string {
    return `${slugify(workflowDocument.name) || 'workflow'}${extension}`;
  }

  /**
   * Parses + validates serialised canonical JSON, replaces the store document and
   * returns the imported document (lossless round-trip with {@link exportJson}).
   * @throws {ValidationError} when the JSON is invalid or not a valid document.
   */
  importJson(serialised: string): GraphWorkflowDocument {
    const document = graphWorkflowDocumentDeserializer(serialised);
    this.store.replace(document);
    return document;
  }

  /**
   * Resolves a raw JSON payload: a canonical document is imported directly; any
   * other object falls back to the best-effort n8n mapper (OD8). An update replaces
   * the store only when the result validates.
   * @throws {ValidationError} when neither path produces a valid document.
   */
  importJsonOrN8n(serialised: string, options: GraphN8nImportOptions = {}): GraphImportOutcome {
    let parsed: unknown;
    try {
      parsed = JSON.parse(serialised);
    } catch (error) {
      throw new ValidationError(`Cannot import workflow JSON: ${String(error)}`);
    }
    if (isGraphWorkflowDocumentShape(parsed)) {
      const document = this.importJson(serialised);
      return { source: 'document', document };
    }
    const result = this.importN8n(parsed, options);
    return { source: 'n8n', document: result.document, report: result.report };
  }

  /**
   * Best-effort n8n workflow import (OD8): maps the payload, validates the canonical
   * result and replaces the store.
   * @throws {ValidationError} when the payload cannot be mapped into a valid document.
   */
  importN8n(value: unknown, options: GraphN8nImportOptions = {}): GraphN8nImportResult {
    const result = graphDocumentFromN8nWorkflow(value, options);
    assertGraphWorkflowDocumentValid(result.document);
    this.store.replace(result.document);
    return result;
  }

  /**
   * Clones a built-in template into the store as the active document (UI6).
   * @throws {ValidationError} when the template document fails validation.
   */
  applyTemplate(template: GraphWorkflowTemplate, options: GraphTemplateDocumentOptions = {}): GraphWorkflowDocument {
    const document = graphTemplateDocument(template, options);
    assertGraphWorkflowDocumentValid(document);
    this.store.replace(document);
    return document;
  }

  /** Reads a file and imports it through {@link importJsonOrN8n}. */
  async importFile(file: GraphTransferFile, options: GraphN8nImportOptions = {}): Promise<GraphImportOutcome> {
    return this.importJsonOrN8n(await file.text(), options);
  }

  /**
   * Triggers a browser download of `text` as `filename`.
   * @returns `true` when a download was started, `false` when the environment has no
   * DOM/object-URL support (headless render contexts) — callers can still use the
   * returned JSON string.
   */
  downloadJson(text: string, filename: string): boolean {
    if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
      return false;
    }
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = 'noopener';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    return true;
  }
}
