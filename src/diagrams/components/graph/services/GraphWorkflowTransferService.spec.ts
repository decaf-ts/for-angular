/**
 * @module for-angular/graph/services/GraphWorkflowTransferService.spec
 * @summary SAA-2889 (P4-09 / SAA-2862) — canonical import/export round-trip (UI5).
 * @description Proves the acceptance contract for the transfer service:
 *
 * - `deserializer(serializer(doc))` deep-equals the source document (lossless
 *   canonical round-trip) for a representative template;
 * - `importJson` validates and replaces the `GraphWorkflowDocumentStore`;
 * - invalid JSON and a non-document object are rejected with `ValidationError` and
 *   never land in the store;
 * - `filenameFor` derives a filesystem-safe `<name>.json` name;
 * - `exportJson` refuses to export when the store holds no document.
 */
import { TestBed } from '@angular/core/testing';
import { ValidationError } from '@decaf-ts/db-decorators';
import {
  graphWorkflowDocumentDeserializer,
  graphWorkflowDocumentSerializer,
  type GraphWorkflowDocument,
} from '@decaf-ts/as-graph/shared';

import { GraphWorkflowDocumentStore } from '../document/GraphWorkflowDocumentStore';
import { findGraphWorkflowTemplate } from '../templates/GraphWorkflowTemplates';
import { GraphWorkflowTransferService } from './GraphWorkflowTransferService';

/** The representative document used across the round-trip assertions. */
function representativeDocument(): GraphWorkflowDocument {
  return findGraphWorkflowTemplate('schedule-code-log')!.document;
}

describe('GraphWorkflowTransferService — canonical round-trip (UI5)', () => {
  let service: GraphWorkflowTransferService;
  let store: GraphWorkflowDocumentStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GraphWorkflowTransferService);
    store = TestBed.inject(GraphWorkflowDocumentStore);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('deserializer(serializer(doc)) deep-equals the source document', () => {
    const document = representativeDocument();

    const roundTripped = graphWorkflowDocumentDeserializer(graphWorkflowDocumentSerializer(document));

    expect(roundTripped).toEqual(document);
    expect(roundTripped).not.toBe(document);
  });

  it('exportJson -> importJson is lossless and replaces the store document', () => {
    const document = representativeDocument();
    store.initialize(findGraphWorkflowTemplate('blank')!.document);

    const json = service.exportJson(document);
    const imported = service.importJson(json);

    expect(imported).toEqual(document);
    expect(store.document()).toEqual(document);
    expect(store.document()).not.toBe(document);
  });

  it('exports the current store document when no argument is supplied', () => {
    const document = representativeDocument();
    store.initialize(document);

    expect(JSON.parse(service.exportJson())).toEqual(document);
  });

  it('rejects invalid JSON with ValidationError and leaves the store untouched', () => {
    const document = representativeDocument();
    store.initialize(document);

    expect(() => service.importJson('{ this is not json')).toThrow(ValidationError);
    expect(store.document()).toEqual(document);
  });

  it('rejects a non-document object with ValidationError and leaves the store untouched', () => {
    const document = representativeDocument();
    store.initialize(document);

    expect(() => service.importJson(JSON.stringify({ foo: 'bar' }))).toThrow(ValidationError);
    expect(store.document()).toEqual(document);
  });

  it('refuses to export when the store holds no document', () => {
    expect(() => service.exportJson()).toThrow(ValidationError);
  });

  it('derives a filesystem-safe <name>.json filename', () => {
    expect(service.filenameFor(representativeDocument())).toBe('schedule-code-log.json');
    expect(service.filenameFor({ ...representativeDocument(), name: '  Weird / Name!  ' })).toBe('weird-name.json');
  });
});
