/**
 * @module for-angular/graph/components/graph-io-viewer/graph-io-viewer.component.spec
 * @summary SAA-722 node I/O viewer cap + download contract, extended with the
 * SAA-797 F1/F3/F4 security-remediation contract and the SAA-1432 R1/R2/R3/R4
 * residual-cap contract.
 * @description Proves the reusable node I/O viewer caps its rendered payload
 * (byte cap first, then line cap) per field and per table cell, exposes the
 * truncation affordances, and downloads the full untruncated payload from the
 * run detail endpoint. SAA-797 adds: a silent-truncated-download guard (only a
 * network-class fetch failure falls back, and the fallback download is marked;
 * any other error downloads nothing and surfaces the error) and filename
 * sanitization of the field/node id download anchor. SAA-1432 adds: capped table
 * row keys with a unique render identity (R1), one aggregate UTF-8 byte budget
 * shared by all visible rows (R2), a namespaced truncation marker that cannot
 * collide with a real payload key (R3), and narrowing of `TypeError` to
 * transport-shaped messages so a client bug is not treated as a network failure
 * (R4).
 *
 * SAA-2601 adds the schema view mode (path/type/value tree), row search and
 * pagination contract for the run-data viewer modes acceptance (P1-12).
 */
import { vi } from 'vitest';
import type { Mock, MockInstance } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import {
  GRAPH_IO_PAGE_SIZES,
  GRAPH_IO_PAGE_SIZE_DEFAULT,
  GRAPH_IO_SCHEMA_MAX_DEPTH,
  GRAPH_IO_SCHEMA_NODE_LIMIT,
  GRAPH_IO_TRUNCATED_MARKER,
  GraphIoViewerComponent,
  graphIoBinaryPreviewOf,
  graphIoCapText,
  graphIoSchemaRowsOf,
  graphIoWithoutBinaries,
  isNetworkClassError,
  markDownloadFallback,
  sanitizeFilenameSegment,
  type GraphIoViewerField,
} from './graph-io-viewer.component';
import { GRAPH_IO_PANEL_LIMIT, type GraphIoPanelLimit } from '../../tokens/graph-configuration.tokens';
import { graphIoErrorAlertTheme } from './theme';
import { GraphRunClient } from '../../runs/GraphRunClient';

/** Reads a Blob's text content through the jsdom FileReader implementation. */
function blobText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

describe('graphIoCapText (SAA-722)', () => {
  it('returns the full text unchanged when it is under both caps', () => {
    const text = 'hello\nworld';
    const result = graphIoCapText(text, { bytes: 1000, lines: 100 });

    expect(result.text).toBe(text);
    expect(result.truncated).toBe(false);
  });

  it('does not flag truncation when the byte count exactly equals the cap', () => {
    const result = graphIoCapText('abc', { bytes: 3, lines: 100 });

    expect(result.text).toBe('abc');
    expect(result.truncated).toBe(false);
  });

  it('applies the byte cap and flags truncation when the payload is too large', () => {
    const result = graphIoCapText('abcdef', { bytes: 3, lines: 100 });

    expect(result.text).toBe('abc');
    expect(result.truncated).toBe(true);
  });

  it('applies the line cap and flags truncation when there are too many lines', () => {
    const result = graphIoCapText('a\nb\nc\nd', { bytes: 1000, lines: 2 });

    expect(result.text).toBe('a\nb');
    expect(result.truncated).toBe(true);
  });

  it('applies the byte cap first, then the line cap on the byte-capped text', () => {
    // 'one\ntwo\nthree\nfour\nfive' -> byte cap 11 keeps 'one\ntwo\nthr' (3 lines)
    // -> line cap 2 then drops the third line.
    const result = graphIoCapText('one\ntwo\nthree\nfour\nfive', {
      bytes: 11,
      lines: 2,
    });

    expect(result.text).toBe('one\ntwo');
    expect(result.truncated).toBe(true);
  });

  it('never mutates the source text', () => {
    const source = 'a\nb\nc\nd';
    graphIoCapText(source, { bytes: 2, lines: 1 });

    expect(source).toBe('a\nb\nc\nd');
  });

  it('reports the UTF-8 byte length of a plain ASCII payload (SAA-1432 R2)', () => {
    const result = graphIoCapText('abcdef', { bytes: 1000, lines: 100 });

    expect(result.bytes).toBe(6);
  });

  it('reports UTF-8 byte length, not string length, for a multi-byte payload (SAA-1432 R2)', () => {
    const result = graphIoCapText('éé', { bytes: 1000, lines: 100 });

    expect(result.text).toBe('éé');
    expect(result.bytes).toBe(4);
  });

  it('reports the capped byte length when the byte cap binds (SAA-1432 R2)', () => {
    const result = graphIoCapText('abcdef', { bytes: 3, lines: 100 });

    expect(result.text).toBe('abc');
    expect(result.bytes).toBe(3);
  });
});

describe('isNetworkClassError (SAA-797 F3)', () => {
  it('is true for the graph backend unavailability error', () => {
    const error = new Error('down');
    error.name = 'GraphBackendUnavailableError';

    expect(isNetworkClassError(error)).toBe(true);
  });

  it.each(['NetworkError', 'AbortError', 'TimeoutError'])('is true for a %s error', (name) => {
    const error = new Error('x');
    error.name = name;

    expect(isNetworkClassError(error)).toBe(true);
  });

  it('is false for a bare TypeError with no transport message (SAA-1432 R4)', () => {
    const error = new Error('x');
    error.name = 'TypeError';

    expect(isNetworkClassError(error)).toBe(false);
  });

  it.each([
    'fetch failed',
    'Failed to fetch',
    'NetworkError when attempting to fetch resource.',
    'Load failed',
    'Network request failed',
    'socket hang up',
    'net::ERR_CONNECTION_REFUSED',
    'connect ETIMEDOUT 10.0.0.1:443',
  ])('is true for a TypeError carrying a transport message: %p (SAA-1432 R4)', (message) => {
    expect(isNetworkClassError(new TypeError(message))).toBe(true);
  });

  it.each([
    "Cannot read properties of undefined (reading 'x')",
    // A professional `timeout` message is deliberately not a transport shape:
    // a client bug reading a `.timeout` property must not be misclassified.
    "Cannot read properties of undefined (reading 'timeout')",
  ])('is false for a client-bug TypeError: %p (SAA-1432 R4)', (message) => {
    expect(isNetworkClassError(new TypeError(message))).toBe(false);
  });

  it.each(['ECONNREFUSED', 'ENOTFOUND', 'EAI_AGAIN', 'ETIMEDOUT', 'ENETUNREACH', 'ERR_NETWORK'])(
    'is true for a %s error code',
    (code) => {
      expect(isNetworkClassError(Object.assign(new Error('x'), { code }))).toBe(true);
    }
  );

  it('is false for a plain Error (not network-class)', () => {
    expect(isNetworkClassError(new Error('boom'))).toBe(false);
  });

  it('is false for a non-Error rejection value', () => {
    expect(isNetworkClassError('nope')).toBe(false);
  });

  it('is false for an unrelated error code', () => {
    expect(isNetworkClassError(Object.assign(new Error('x'), { code: 'ERR_BAD' }))).toBe(false);
  });
});

describe('markDownloadFallback (SAA-797 F3)', () => {
  it('merges the marker into a record payload', () => {
    expect(markDownloadFallback({ a: 1 })).toEqual({
      a: 1,
      [GRAPH_IO_TRUNCATED_MARKER]: true,
    });
  });

  it('wraps a non-record payload in a marker envelope', () => {
    expect(markDownloadFallback('plain')).toEqual({
      [GRAPH_IO_TRUNCATED_MARKER]: true,
      value: 'plain',
    });
  });

  it('wraps an array payload rather than annotating it', () => {
    expect(markDownloadFallback([1, 2])).toEqual({
      [GRAPH_IO_TRUNCATED_MARKER]: true,
      value: [1, 2],
    });
  });

  it('does not mutate the source payload', () => {
    const source = { a: 1 };
    markDownloadFallback(source);

    expect(source).toEqual({ a: 1 });
  });

  it('uses the namespaced truncation marker (SAA-1432 R3)', () => {
    expect(GRAPH_IO_TRUNCATED_MARKER).toBe('__graphIoTruncated');
  });

  it('keeps a real _truncated payload key and adds the namespaced marker (SAA-1432 R3)', () => {
    const marked = markDownloadFallback({
      _truncated: 'a real payload field',
      a: 1,
    }) as Record<string, unknown>;

    expect(marked['_truncated']).toBe('a real payload field');
    expect(marked[GRAPH_IO_TRUNCATED_MARKER]).toBe(true);
    expect(marked).toEqual({
      _truncated: 'a real payload field',
      a: 1,
      __graphIoTruncated: true,
    });
  });
});

describe('sanitizeFilenameSegment (SAA-797 F4)', () => {
  it('collapses path traversal out of a hostile node id', () => {
    expect(sanitizeFilenameSegment('../../etc/passwd')).toBe('__.._etc_passwd');
  });

  it('neutralizes a bare leading-dot traversal segment', () => {
    expect(sanitizeFilenameSegment('..')).toBe('_');
  });

  it('keeps a benign segment intact', () => {
    expect(sanitizeFilenameSegment('node-1')).toBe('node-1');
  });

  it.each(['../../etc/passwd', 'a/b\\c', '..\\..\\win', '....'])(
    'never yields a path separator or leading dot for %p',
    (hostile) => {
      const segment = sanitizeFilenameSegment(hostile);

      expect(segment).not.toMatch(/[\\/]/);
      expect(segment.startsWith('.')).toBe(false);
    }
  );
});

/** Mounts the viewer with the given cap and optional run client double. */
function mount(limit: GraphIoPanelLimit, runClient?: { getRunResult: Mock }): ComponentFixture<GraphIoViewerComponent> {
  const providers: unknown[] = [{ provide: GRAPH_IO_PANEL_LIMIT, useValue: limit }];
  if (runClient) providers.push({ provide: GraphRunClient, useValue: runClient });

  TestBed.configureTestingModule({
    imports: [TranslateModule.forRoot()],
    providers: [provideRouter([]), ...(providers as never[])],
  });
  return TestBed.createComponent(GraphIoViewerComponent);
}

describe('GraphIoViewerComponent — cap and download (SAA-722)', () => {
  let createObjectUrl: Mock;
  let capturedBlob: Blob | null;
  let downloadedFilenames: string[];
  let clickSpy: MockInstance;

  beforeEach(() => {
    capturedBlob = null;
    downloadedFilenames = [];
    createObjectUrl = vi.fn((blob: Blob) => {
      capturedBlob = blob;
      return 'blob:test';
    });
    (URL as unknown as { createObjectURL: Mock }).createObjectURL = createObjectUrl;
    (URL as unknown as { revokeObjectURL: Mock }).revokeObjectURL = vi.fn();
    clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      downloadedFilenames.push(this.download);
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    clickSpy.mockRestore();
  });

  it('exposes the configured cap as a human-readable label', () => {
    const fixture = mount({ bytes: 4096, lines: 2 });
    const component = fixture.componentInstance;

    expect(component.limitLabel()).toBe('4 KB / 2 lines');
  });

  it('is not truncated when the value is under both caps', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', { a: 1 });
    fixture.detectChanges();

    expect(fixture.componentInstance.isTruncated()).toBe(false);
    expect(fixture.nativeElement.querySelector('[data-testid="graph-io-truncated"]')).toBeNull();
  });

  it('caps the raw text and renders the truncation notice when the byte cap binds', () => {
    const fixture = mount({ bytes: 16, lines: 2000 });
    fixture.componentRef.setInput('value', 'x'.repeat(50));
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.isTruncated()).toBe(true);
    expect(component.rawText()).toHaveLength(16);

    const notice = fixture.nativeElement.querySelector('[data-testid="graph-io-truncated"]') as HTMLElement;
    expect(notice).not.toBeNull();
    expect(notice.textContent).toContain('0 KB / 2000 lines');
    expect(fixture.nativeElement.querySelector('[data-testid="graph-io-truncated-download"]')).not.toBeNull();
  });

  it('caps the visible table rows and flags truncation when the line cap binds', () => {
    const fixture = mount({ bytes: 4096, lines: 2 });
    fixture.componentRef.setInput('value', ['a', 'b', 'c', 'd']);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.visibleTableRows()).toHaveLength(2);
    expect(component.isTruncated()).toBe(true);
    expect(fixture.nativeElement.querySelector('[data-testid="graph-io-truncated"]')).not.toBeNull();
  });

  it('caps a single oversized table cell and marks it truncated (SAA-797 F1, SAA-1432 R2)', () => {
    const fixture = mount({ bytes: 16, lines: 2000 });
    fixture.componentRef.setInput('value', { blob: 'x'.repeat(4096) });
    fixture.componentInstance.setMode('table');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    const row = component.tableRows()[0];
    expect(row.key).toBe('blob');
    expect(row.truncated).toBe(true);
    expect(row.text).toHaveLength(16);

    // R2: the row is trimmed to the shared budget — 'blob' (4 bytes) + 12 x's.
    const visible = component.visibleTableRows()[0];
    expect(visible.text).toHaveLength(12);
    expect(visible.bytes).toBe(16);
    expect(visible.truncated).toBe(true);

    expect(component.tableCellTruncated()).toBe(true);
    expect(component.isTruncated()).toBe(true);

    const marker = fixture.nativeElement.querySelector('[data-testid="graph-io-cell-truncated"]');
    expect(marker).not.toBeNull();

    const cell = fixture.nativeElement.querySelector('table tbody td:last-child') as HTMLElement;
    expect(cell.textContent?.match(/x/g) ?? []).toHaveLength(12);
  });

  it('never renders a multi-MB cell in full — bounding a single cell (SAA-797 F1)', () => {
    const fixture = mount({ bytes: 1024, lines: 2000 });
    fixture.componentRef.setInput('value', { huge: 'x'.repeat(2_000_000) });
    fixture.componentInstance.setMode('table');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    const row = component.tableRows()[0];
    expect(row.text).toHaveLength(1024);
    expect(row.truncated).toBe(true);
    expect(component.tableCellTruncated()).toBe(true);
    expect(component.isTruncated()).toBe(true);
    expect(fixture.nativeElement.querySelector('[data-testid="graph-io-cell-truncated"]')).not.toBeNull();
  });

  it('does not flag a table cell that fits the cap (SAA-797 F1)', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', { ok: 'small' });
    fixture.componentInstance.setMode('table');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.tableRows()[0].truncated).toBe(false);
    expect(component.tableCellTruncated()).toBe(false);
    expect(component.isTruncated()).toBe(false);
    expect(fixture.nativeElement.querySelector('[data-testid="graph-io-cell-truncated"]')).toBeNull();
  });

  describe('table key cap and render identity (SAA-1432 R1)', () => {
    it('caps a multi-MB key to the configured byte limit and flags it', () => {
      const limit = { bytes: 64, lines: 2000 };
      const hugeKey = 'k'.repeat(2_000_000);
      const fixture = mount(limit);
      fixture.componentRef.setInput('value', { [hugeKey]: 'v' });
      fixture.componentInstance.setMode('table');
      fixture.detectChanges();

      const component = fixture.componentInstance;
      const row = component.tableRows()[0];
      expect(row.key).toHaveLength(limit.bytes);
      expect(row.keyTruncated).toBe(true);
      expect(row.truncated).toBe(true);

      const keyCell = fixture.nativeElement.querySelector('table tbody td:first-child') as HTMLElement;
      expect(keyCell.textContent?.match(/k/g) ?? []).toHaveLength(limit.bytes);
      expect(fixture.nativeElement.querySelector('[data-testid="graph-io-key-truncated"]')).not.toBeNull();
    });

    it('renders two distinct oversized keys with the same capped prefix without a duplicate-track failure', () => {
      const limit = { bytes: 4096, lines: 2 };
      const fixture = mount(limit);
      fixture.componentRef.setInput('value', {
        ['shared\nline2\n' + 'x'.repeat(4096)]: '',
        ['shared\nline2\n' + 'y'.repeat(4096)]: '',
      });
      fixture.componentInstance.setMode('table');

      expect(() => fixture.detectChanges()).not.toThrow();

      const component = fixture.componentInstance;
      const rows = component.tableRows();
      expect(rows).toHaveLength(2);
      expect(rows[0].key).toBe('shared\nline2');
      expect(rows[1].key).toBe('shared\nline2');
      expect(new Set(rows.map((row) => row.id)).size).toBe(2);

      const renderedRows = fixture.nativeElement.querySelectorAll('table tbody tr');
      expect(renderedRows).toHaveLength(2);
    });
  });

  describe('table aggregate byte budget (SAA-1432 R2)', () => {
    /** Sums the rendered key+text UTF-8 bytes across the visible rows. */
    function renderedBytes(rows: ReturnType<GraphIoViewerComponent['visibleTableRows']>): number {
      return rows.reduce(
        (total, row) => total + new TextEncoder().encode(row.key).length + new TextEncoder().encode(row.text).length,
        0
      );
    }

    it('keeps the rendered key+text bytes of every visible row within the aggregate budget', () => {
      const limit = { bytes: 20, lines: 2000 };
      const fixture = mount(limit);
      fixture.componentRef.setInput('value', {
        aa: '123456',
        bb: '123456',
        cc: '123456',
        dd: '123456',
      });
      fixture.componentInstance.setMode('table');
      fixture.detectChanges();

      const visible = fixture.componentInstance.visibleTableRows();
      expect(visible).toHaveLength(3);
      expect(renderedBytes(visible)).toBeLessThanOrEqual(limit.bytes);
      expect(visible.reduce((total, row) => total + row.bytes, 0)).toBeLessThanOrEqual(limit.bytes);
    });

    it('trims the overflowing row and drops the rows past the budget, flagging truncation', () => {
      const limit = { bytes: 20, lines: 2000 };
      const fixture = mount(limit);
      fixture.componentRef.setInput('value', {
        aa: '123456',
        bb: '123456',
        cc: '123456',
        dd: '123456',
      });
      fixture.componentInstance.setMode('table');
      fixture.detectChanges();

      const component = fixture.componentInstance;
      const visible = component.visibleTableRows();
      const trimmed = visible[visible.length - 1];
      expect(trimmed.key).toBe('cc');
      expect(trimmed.text.length).toBeGreaterThan(0);
      expect(trimmed.text.length).toBeLessThan('123456'.length);
      expect(trimmed.truncated).toBe(true);
      expect(trimmed.textTruncated).toBe(true);

      expect(component.tableCellTruncated()).toBe(true);
      expect(component.isTruncated()).toBe(true);
      expect(component.tableTruncated()).toBe(true);
      expect(visible).toHaveLength(3);
    });

    it('trims the very first oversized row to the budget instead of dropping it', () => {
      const fixture = mount({ bytes: 16, lines: 2000 });
      fixture.componentRef.setInput('value', { blob: 'x'.repeat(4096) });
      fixture.componentInstance.setMode('table');
      fixture.detectChanges();

      const component = fixture.componentInstance;
      const visible = component.visibleTableRows();
      expect(visible).toHaveLength(1);
      expect(visible[0].bytes).toBeLessThanOrEqual(16);
      expect(visible[0].truncated).toBe(true);
      expect(component.tableTruncated()).toBe(false);
      expect(component.isTruncated()).toBe(true);
    });

    it('cuts a multi-byte cell cleanly at a code-point boundary without decode slack', () => {
      const limit = { bytes: 10, lines: 2000 };
      const fixture = mount(limit);
      fixture.componentRef.setInput('value', { ééé: 'ééé' });
      fixture.componentInstance.setMode('table');
      fixture.detectChanges();

      const component = fixture.componentInstance;
      const visible = component.visibleTableRows();
      expect(visible).toHaveLength(1);
      expect(visible[0].key).toBe('ééé');
      expect(visible[0].text).toBe('éé');
      expect(visible[0].textTruncated).toBe(true);
      expect(renderedBytes(visible)).toBe(limit.bytes);
      expect(component.tableCellTruncated()).toBe(true);
    });

    it('adds only U+FFFD decode-replacement slack when the cut lands mid-character', () => {
      const limit = { bytes: 7, lines: 2000 };
      const fixture = mount(limit);
      fixture.componentRef.setInput('value', { é: 'ééé' });
      fixture.componentInstance.setMode('table');
      fixture.detectChanges();

      const component = fixture.componentInstance;
      const visible = component.visibleTableRows();
      expect(visible).toHaveLength(1);

      const row = visible[0];
      expect(row.key).toBe('é');
      expect(row.text).toBe('éé\uFFFD');
      expect(row.textTruncated).toBe(true);
      expect(row.truncated).toBe(true);

      const bytes = renderedBytes(visible);
      expect(bytes).toBeGreaterThan(limit.bytes);
      expect(bytes).toBeLessThanOrEqual(limit.bytes + 2);
      expect(bytes).toBe(9);
      expect(component.tableCellTruncated()).toBe(true);
      expect(component.tableTruncated()).toBe(false);
    });
  });

  it('requires BOTH runId and nodeId to enable the download action', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    const component = fixture.componentInstance;

    expect(component.canDownload()).toBe(false);

    fixture.componentRef.setInput('runId', 'run-1');
    expect(component.canDownload()).toBe(false);

    fixture.componentRef.setInput('nodeId', 'node-1');
    expect(component.canDownload()).toBe(true);

    fixture.componentRef.setInput('runId', '');
    expect(component.canDownload()).toBe(false);
  });

  it('downloads the full payload fetched from the run client untouched, with no truncation marker (SAA-797 F3)', async () => {
    const serverPayload = { result: 42 };
    const runClient = {
      getRunResult: vi.fn().mockResolvedValue({
        nodeResults: { 'node-1': { outputs: serverPayload } },
      }),
    };
    const fixture = mount({ bytes: 4096, lines: 2000 }, runClient);
    fixture.componentRef.setInput('value', { rendered: true });
    fixture.componentRef.setInput('runId', 'run-1');
    fixture.componentRef.setInput('nodeId', 'node-1');
    fixture.componentRef.setInput('field', 'outputs' as GraphIoViewerField);

    await fixture.componentInstance.download();

    expect(runClient.getRunResult).toHaveBeenCalledWith('run-1');
    expect(fixture.componentInstance.downloadFallback()).toBe(false);
    expect(fixture.componentInstance.downloadError()).toBeNull();
    expect(capturedBlob).not.toBeNull();
    const saved = JSON.parse(await blobText(capturedBlob as Blob));
    expect(saved).toEqual(serverPayload);
    expect(saved[GRAPH_IO_TRUNCATED_MARKER]).toBeUndefined();
  });

  it('falls back and marks the download when the run client fetch fails with a network-class error (SAA-797 F3)', async () => {
    const runClient = {
      getRunResult: vi.fn().mockRejectedValue(new TypeError('fetch failed')),
    };
    const fixture = mount({ bytes: 4096, lines: 2000 }, runClient);
    fixture.componentRef.setInput('value', { rendered: 'fallback' });
    fixture.componentRef.setInput('runId', 'run-1');
    fixture.componentRef.setInput('nodeId', 'node-1');

    await fixture.componentInstance.download();

    expect(fixture.componentInstance.downloadFallback()).toBe(true);
    expect(fixture.componentInstance.downloadError()).toBeNull();
    const saved = JSON.parse(await blobText(capturedBlob as Blob));
    expect(saved).toEqual({
      rendered: 'fallback',
      [GRAPH_IO_TRUNCATED_MARKER]: true,
    });
  });

  it('falls back and marks the download when the run client is unavailable (SAA-797 F3)', async () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', { rendered: 'no-client' });
    fixture.componentRef.setInput('runId', 'run-1');
    fixture.componentRef.setInput('nodeId', 'node-1');

    await fixture.componentInstance.download();

    expect(fixture.componentInstance.downloadFallback()).toBe(true);
    const saved = JSON.parse(await blobText(capturedBlob as Blob));
    expect(saved).toEqual({
      rendered: 'no-client',
      [GRAPH_IO_TRUNCATED_MARKER]: true,
    });
  });

  it('falls back and marks the download when the server has no payload for the node (SAA-797 F3)', async () => {
    const runClient = {
      getRunResult: vi.fn().mockResolvedValue({ nodeResults: {} }),
    };
    const fixture = mount({ bytes: 4096, lines: 2000 }, runClient);
    fixture.componentRef.setInput('value', { rendered: 'missing-node' });
    fixture.componentRef.setInput('runId', 'run-1');
    fixture.componentRef.setInput('nodeId', 'node-1');

    await fixture.componentInstance.download();

    expect(fixture.componentInstance.downloadFallback()).toBe(true);
    const saved = JSON.parse(await blobText(capturedBlob as Blob));
    expect(saved).toEqual({
      rendered: 'missing-node',
      [GRAPH_IO_TRUNCATED_MARKER]: true,
    });
  });

  it('wraps a non-record value in a marker envelope when it falls back (SAA-797 F3)', async () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', 'plain string payload');
    fixture.componentRef.setInput('runId', 'run-1');
    fixture.componentRef.setInput('nodeId', 'node-1');

    await fixture.componentInstance.download();

    expect(fixture.componentInstance.downloadFallback()).toBe(true);
    const saved = JSON.parse(await blobText(capturedBlob as Blob));
    expect(saved).toEqual({
      [GRAPH_IO_TRUNCATED_MARKER]: true,
      value: 'plain string payload',
    });
  });

  it('surfaces a non-network fetch error and downloads nothing (SAA-797 F3)', async () => {
    const runClient = {
      getRunResult: vi.fn().mockRejectedValue(new Error('bad request')),
    };
    const fixture = mount({ bytes: 4096, lines: 2000 }, runClient);
    fixture.componentRef.setInput('value', { rendered: 'x' });
    fixture.componentRef.setInput('runId', 'run-1');
    fixture.componentRef.setInput('nodeId', 'node-1');
    fixture.detectChanges();

    await fixture.componentInstance.download();
    fixture.detectChanges();

    expect(fixture.componentInstance.downloadError()).toBe('bad request');
    expect(fixture.componentInstance.downloadFallback()).toBe(false);
    expect(createObjectUrl).not.toHaveBeenCalled();
    expect(clickSpy).not.toHaveBeenCalled();

    const alert = fixture.nativeElement.querySelector('[data-testid="graph-io-download-error"]') as HTMLElement;
    expect(alert).not.toBeNull();
    expect(alert.textContent).toContain('bad request');
    expect(fixture.nativeElement.querySelector('[data-testid="graph-io-download-fallback"]')).toBeNull();
  });

  describe('download error classification (SAA-1432 R4)', () => {
    it('surfaces a client-bug TypeError and downloads nothing', async () => {
      const message = "Cannot read properties of undefined (reading 'x')";
      const runClient = {
        getRunResult: vi.fn().mockRejectedValue(new TypeError(message)),
      };
      const fixture = mount({ bytes: 4096, lines: 2000 }, runClient);
      fixture.componentRef.setInput('value', { rendered: 'x' });
      fixture.componentRef.setInput('runId', 'run-1');
      fixture.componentRef.setInput('nodeId', 'node-1');
      fixture.detectChanges();

      await fixture.componentInstance.download();
      fixture.detectChanges();

      expect(fixture.componentInstance.downloadError()).toBe(message);
      expect(fixture.componentInstance.downloadFallback()).toBe(false);
      expect(createObjectUrl).not.toHaveBeenCalled();
      expect(clickSpy).not.toHaveBeenCalled();

      const alert = fixture.nativeElement.querySelector('[data-testid="graph-io-download-error"]') as HTMLElement;
      expect(alert).not.toBeNull();
      expect(alert.textContent).toContain(message);
      expect(fixture.nativeElement.querySelector('[data-testid="graph-io-download-fallback"]')).toBeNull();
    });

    it('still falls back and marks a transport-shaped TypeError', async () => {
      const runClient = {
        getRunResult: vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
      };
      const fixture = mount({ bytes: 4096, lines: 2000 }, runClient);
      fixture.componentRef.setInput('value', { rendered: 'fallback' });
      fixture.componentRef.setInput('runId', 'run-1');
      fixture.componentRef.setInput('nodeId', 'node-1');
      fixture.detectChanges();

      await fixture.componentInstance.download();
      fixture.detectChanges();

      expect(fixture.componentInstance.downloadError()).toBeNull();
      expect(fixture.componentInstance.downloadFallback()).toBe(true);
      expect(createObjectUrl).toHaveBeenCalledTimes(1);
      const saved = JSON.parse(await blobText(capturedBlob as Blob));
      expect(saved).toEqual({
        rendered: 'fallback',
        __graphIoTruncated: true,
      });

      const notice = fixture.nativeElement.querySelector('[data-testid="graph-io-download-fallback"]') as HTMLElement;
      expect(notice).not.toBeNull();
      expect(notice.textContent).toContain('__graphIoTruncated');
    });
  });

  it('preserves a real _truncated payload key when the fallback download is marked (SAA-1432 R3)', async () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', { _truncated: 'real', a: 1 });
    fixture.componentRef.setInput('runId', 'run-1');
    fixture.componentRef.setInput('nodeId', 'node-1');

    await fixture.componentInstance.download();

    expect(fixture.componentInstance.downloadFallback()).toBe(true);
    const saved = JSON.parse(await blobText(capturedBlob as Blob));
    expect(saved._truncated).toBe('real');
    expect(saved.__graphIoTruncated).toBe(true);
  });

  it('renders the fallback status notice inside the has-contents branch (SAA-797 F3, SAA-1432 R3)', async () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', { rendered: 'x' });
    fixture.componentRef.setInput('runId', 'run-1');
    fixture.componentRef.setInput('nodeId', 'node-1');
    fixture.detectChanges();

    await fixture.componentInstance.download();
    fixture.detectChanges();

    const notice = fixture.nativeElement.querySelector('[data-testid="graph-io-download-fallback"]') as HTMLElement;
    expect(notice).not.toBeNull();
    expect(notice.textContent).toContain(GRAPH_IO_TRUNCATED_MARKER);
    expect(notice.textContent).toContain('__graphIoTruncated');
  });

  it('resets downloadError and downloadFallback on the next attempt (SAA-797 F3)', async () => {
    const getRunResult = vi
      .fn()
      .mockRejectedValueOnce(new Error('transient boom'))
      .mockResolvedValueOnce({ nodeResults: { 'node-1': { outputs: { ok: true } } } });
    const fixture = mount({ bytes: 4096, lines: 2000 }, { getRunResult });
    fixture.componentRef.setInput('value', { rendered: 'x' });
    fixture.componentRef.setInput('runId', 'run-1');
    fixture.componentRef.setInput('nodeId', 'node-1');
    fixture.componentRef.setInput('field', 'outputs' as GraphIoViewerField);

    await fixture.componentInstance.download();
    expect(fixture.componentInstance.downloadError()).toBe('transient boom');

    await fixture.componentInstance.download();
    expect(fixture.componentInstance.downloadError()).toBeNull();
    expect(fixture.componentInstance.downloadFallback()).toBe(false);
    const saved = JSON.parse(await blobText(capturedBlob as Blob));
    expect(saved).toEqual({ ok: true });
  });

  it('does not download when runId or nodeId is missing', async () => {
    const runClient = { getRunResult: vi.fn() };
    const fixture = mount({ bytes: 4096, lines: 2000 }, runClient);
    fixture.componentRef.setInput('runId', 'run-1');

    await fixture.componentInstance.download();

    expect(runClient.getRunResult).not.toHaveBeenCalled();
    expect(createObjectUrl).not.toHaveBeenCalled();
  });

  describe('download filename sanitization (SAA-797 F4)', () => {
    it('sanitizes a hostile node id to an allowed-character filename', async () => {
      const fixture = mount({ bytes: 4096, lines: 2000 });
      fixture.componentRef.setInput('value', { ok: true });
      fixture.componentRef.setInput('runId', 'run-1');
      fixture.componentRef.setInput('nodeId', '../../etc/passwd');
      fixture.componentRef.setInput('field', 'outputs' as GraphIoViewerField);

      await fixture.componentInstance.download();

      expect(downloadedFilenames).toHaveLength(1);
      const name = downloadedFilenames[0];
      expect(name).toBe('outputs-__.._etc_passwd.json');
      expect(name).toMatch(/^[A-Za-z0-9._-]+$/);
      expect(name).not.toMatch(/[\\/]/);
      expect(name.startsWith('.')).toBe(false);
    });

    it('keeps a benign field/node filename intact', async () => {
      const fixture = mount({ bytes: 4096, lines: 2000 });
      fixture.componentRef.setInput('value', { ok: true });
      fixture.componentRef.setInput('runId', 'run-1');
      fixture.componentRef.setInput('nodeId', 'node-1');
      fixture.componentRef.setInput('field', 'inputs' as GraphIoViewerField);

      await fixture.componentInstance.download();

      expect(downloadedFilenames[0]).toBe('inputs-node-1.json');
    });

    it('sanitizes a hostile field value as well as the node id', async () => {
      const fixture = mount({ bytes: 4096, lines: 2000 });
      fixture.componentRef.setInput('value', { ok: true });
      fixture.componentRef.setInput('runId', 'run-1');
      fixture.componentRef.setInput('nodeId', '..');
      fixture.componentRef.setInput('field', 'a/b' as GraphIoViewerField);

      await fixture.componentInstance.download();

      expect(downloadedFilenames[0]).toBe('a_b-_.json');
      expect(downloadedFilenames[0]).toMatch(/^[A-Za-z0-9._-]+$/);
    });
  });
});

describe('GraphIoViewerComponent — binary values', () => {
  const reference = {
    fileName: 'orders.csv',
    mimeType: 'text/csv',
    byteLength: 2048,
    id: 'graph-binary:' + 'a'.repeat(64),
  };
  const image = {
    fileName: 'chart.png',
    mimeType: 'image/png',
    byteLength: 512,
    id: 'graph-binary:' + 'b'.repeat(64),
  };

  function render(
    value: unknown,
    runId: string,
    mode?: 'json' | 'table' | 'schema' | 'raw' | 'binary'
  ): ComponentFixture<GraphIoViewerComponent> {
    TestBed.configureTestingModule({
      imports: [GraphIoViewerComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    });
    const fixture = TestBed.createComponent(GraphIoViewerComponent);
    fixture.componentRef.setInput('value', value);
    fixture.componentRef.setInput('runId', runId);
    if (mode) fixture.componentInstance.setMode(mode);
    fixture.detectChanges();
    return fixture;
  }

  afterEach(() => TestBed.resetTestingModule());

  it('offers a binary tab on every pane, labelled with the file count', () => {
    const plain = render({ a: 1 }, 'run-1');
    const tabs = Array.from((plain.nativeElement as HTMLElement).querySelectorAll('[role="tab"][data-mode]')).map((button) =>
      button.textContent?.trim()
    );
    expect(tabs).toEqual(['json', 'table', 'schema', 'raw', 'binary']);
    TestBed.resetTestingModule();
    const withFile = render({ result: reference }, 'run-1');
    expect((withFile.nativeElement as HTMLElement).querySelector('[data-mode="binary"]')?.textContent?.trim()).toBe(
      'binary (1)'
    );
  });

  it('lists a binary reference as a file with view and download links on the binary tab', () => {
    const fixture = render({ result: reference, bytes: 2048 }, 'run-1', 'binary');
    const element: HTMLElement = fixture.nativeElement;

    const files = element.querySelectorAll('[data-testid="graph-io-file"]');
    expect(files).toHaveLength(1);
    expect(files[0].querySelector('[data-testid="graph-io-file-name"]')?.textContent).toBe('orders.csv');
    expect(files[0].querySelector('[data-testid="graph-io-file-meta"]')?.textContent).toContain('text/csv');
    expect(files[0].querySelector('[data-testid="graph-io-file-meta"]')?.textContent).toContain('2.0 KB');
    expect(files[0].querySelector('[data-testid="graph-io-file-path"]')?.textContent).toBe('result');
    const links = Array.from(files[0].querySelectorAll('a')).map((a) => a.getAttribute('href'));
    const id = encodeURIComponent(reference.id);
    expect(links).toEqual([
      `http://localhost:3000/graph/runs/run-1/binary/${id}?action=view`,
      `http://localhost:3000/graph/runs/run-1/binary/${id}?action=download`,
    ]);
  });

  it('previews images inline from the run binary endpoint', () => {
    const fixture = render({ chart: image }, 'run-1', 'binary');
    const img = (fixture.nativeElement as HTMLElement).querySelector('img[data-testid="graph-io-file-preview"]');
    expect(img?.getAttribute('src')).toBe(
      `http://localhost:3000/graph/runs/run-1/binary/${encodeURIComponent(image.id)}?action=view`
    );
  });

  it('keeps files out of the json and table views and points to the binary tab', () => {
    const fixture = render({ result: reference, total: 3 }, 'run-1');
    const element: HTMLElement = fixture.nativeElement;
    const json = element.querySelector('[data-testid="graph-io-json"]')?.textContent ?? '';
    expect(json).toContain('[binary] orders.csv · text/csv · 2.0 KB');
    expect(json).not.toContain('graph-binary:');
    expect(element.querySelector('[data-testid="graph-io-files"]')).toBeNull();
    const hint = element.querySelector<HTMLButtonElement>('[data-testid="graph-io-files-hint"]');
    expect(hint?.textContent).toContain('1 file');
    hint?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.mode()).toBe('binary');
    expect(element.querySelectorAll('[data-testid="graph-io-file"]')).toHaveLength(1);
  });

  it('shows the untouched reference in the raw view', () => {
    const fixture = render({ result: reference }, 'run-1', 'raw');
    expect((fixture.nativeElement as HTMLElement).querySelector('[data-testid="graph-io-raw"]')?.textContent).toContain(reference.id);
  });

  it('finds binaries nested in lists and lists each stored file once', () => {
    const fixture = render({ files: [reference, { ...reference }] }, 'run-1');
    expect(fixture.componentInstance.binaries().map((entry) => entry.path)).toEqual(['files[0]']);
  });

  it('shows an empty binary tab for plain data, and no links without a run', () => {
    const plain = render({ a: 1 }, 'run-1', 'binary');
    expect((plain.nativeElement as HTMLElement).querySelector('[data-testid="graph-io-empty"]')?.textContent).toBe('No binary data.');
    TestBed.resetTestingModule();
    const fixture = render({ result: reference }, '', 'binary');
    expect(fixture.nativeElement.querySelectorAll('[data-testid="graph-io-file"] a')).toHaveLength(0);
  });
});

describe('graphIoSchemaRowsOf (SAA-2601)', () => {
  it('describes scalars, objects, arrays, nesting and empty containers', () => {
    const rows = graphIoSchemaRowsOf({
      name: 'Ada',
      age: 42,
      active: true,
      tags: ['a', 'b'],
      profile: { email: 'a@b.c' },
      empty: {},
      list: [],
      nothing: null,
    });
    const byPath = new Map(rows.map((row) => [row.path, row]));

    expect(rows[0]).toMatchObject({
      path: '(root)',
      key: 'value',
      type: 'object(8)',
      preview: '{8 keys}',
      depth: 0,
      container: true,
      truncated: false,
    });
    expect(byPath.get('name')).toMatchObject({
      type: 'string',
      preview: 'Ada',
      depth: 1,
      container: false,
    });
    expect(byPath.get('age')).toMatchObject({ type: 'number', preview: '42' });
    expect(byPath.get('active')).toMatchObject({
      type: 'boolean',
      preview: 'true',
    });
    expect(byPath.get('tags')).toMatchObject({
      type: 'array(2)',
      preview: '[2 items]',
      container: true,
    });
    expect(byPath.get('tags[0]')).toMatchObject({
      type: 'string',
      preview: 'a',
      depth: 2,
    });
    expect(byPath.get('tags[1]')).toMatchObject({
      type: 'string',
      preview: 'b',
    });
    expect(byPath.get('profile')).toMatchObject({
      type: 'object(1)',
      preview: '{1 keys}',
    });
    expect(byPath.get('profile.email')).toMatchObject({
      type: 'string',
      preview: 'a@b.c',
      depth: 2,
    });
    expect(byPath.get('empty')).toMatchObject({
      type: 'object(0)',
      preview: '{empty}',
      container: true,
    });
    expect(byPath.get('list')).toMatchObject({
      type: 'array(0)',
      preview: '[empty]',
      container: true,
    });
    expect(byPath.get('nothing')).toMatchObject({
      type: 'null',
      preview: 'null',
      container: false,
    });
  });

  it('clips a long scalar preview so one value cannot dominate the row', () => {
    const rows = graphIoSchemaRowsOf({ blob: 'x'.repeat(200) });
    const row = rows.find((entry) => entry.path === 'blob');

    expect(row?.preview).toHaveLength(81);
    expect(row?.preview.endsWith('…')).toBe(true);
  });

  it('flags a container at the depth limit as truncated and does not descend past it', () => {
    const rows = graphIoSchemaRowsOf({ a: { b: { c: 1 } } }, { maxDepth: 1 });
    const byPath = new Map(rows.map((row) => [row.path, row]));

    expect(byPath.get('a')?.truncated).toBe(true);
    expect(byPath.has('a.b')).toBe(false);
    expect(rows).toHaveLength(2);
  });

  it('stops at the node limit and flags the last emitted row as truncated', () => {
    const rows = graphIoSchemaRowsOf({ a: 1, b: 2, c: 3 }, { maxNodes: 2 });

    expect(rows).toHaveLength(2);
    expect(rows.map((row) => row.path)).toEqual(['(root)', 'a']);
    expect(rows[1].truncated).toBe(true);
  });

  it('uses the exported depth and node bounds by default', () => {
    expect(GRAPH_IO_SCHEMA_MAX_DEPTH).toBe(8);
    expect(GRAPH_IO_SCHEMA_NODE_LIMIT).toBe(2000);

    let deep: Record<string, unknown> = { leaf: true };
    for (let index = 0; index < 40; index += 1) {
      deep = { child: deep };
    }
    const rows = graphIoSchemaRowsOf(deep);

    expect(rows).toHaveLength(GRAPH_IO_SCHEMA_MAX_DEPTH + 1);
    expect(rows[rows.length - 1].truncated).toBe(true);
  });
});

describe('GraphIoViewerComponent — schema mode (SAA-2601)', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders the schema tab in the documented order and switches to it', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', { user: { name: 'Ada' } });
    fixture.detectChanges();

    const tabs = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[role="tab"][data-mode]')).map((button) =>
      button.textContent?.trim()
    );
    expect(tabs).toEqual(['json', 'table', 'schema', 'raw', 'binary']);

    const schemaTab = fixture.nativeElement.querySelector('[data-mode="schema"]') as HTMLButtonElement;
    schemaTab.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.mode()).toBe('schema');
    expect(fixture.nativeElement.querySelector('[role="tabpanel"] table')).not.toBeNull();
  });

  it('renders the Path/Type/Value schema table with a row per path', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', {
      user: { name: 'Ada' },
      tags: ['x'],
    });
    fixture.componentInstance.setMode('schema');
    fixture.detectChanges();

    const headers = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('table thead th')
    ).map((cell) => cell.textContent?.trim());
    expect(headers).toEqual(['Path', 'Type', 'Value']);

    const rows = Array.from(fixture.nativeElement.querySelectorAll('table tbody tr')) as HTMLElement[];
    const paths = rows.map((row) => row.querySelector('td:nth-child(1)')?.textContent?.trim());
    expect(paths).toEqual(['(root)', 'user', 'user.name', 'tags', 'tags[0]']);

    const userRow = rows.find((row) => row.querySelector('td:nth-child(1)')?.textContent?.trim() === 'user');
    expect(userRow?.querySelector('td:nth-child(2)')?.textContent?.trim()).toBe('object(1)');
    expect(userRow?.querySelector('td:nth-child(3)')?.textContent?.trim()).toBe('{1 keys}');
  });
});

describe('GraphIoViewerComponent — large payload bounds (SAA-2601)', () => {
  afterEach(() => TestBed.resetTestingModule());

  function largeRecord(size: number): Record<string, number> {
    return Object.fromEntries(Array.from({ length: size }, (_, index) => [`key-${index}`, index]));
  }

  it('bounds schema and table rows for a 5k-key payload and flags truncation', () => {
    const limit = { bytes: 256 * 1024, lines: 2000 };
    const fixture = mount(limit);
    fixture.componentRef.setInput('value', largeRecord(5000));
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.schemaRows()).toHaveLength(GRAPH_IO_SCHEMA_NODE_LIMIT);
    expect(component.schemaTruncated()).toBe(true);

    component.setMode('table');
    fixture.detectChanges();

    expect(component.tableRows()).toHaveLength(5000);
    expect(component.visibleTableRows().length).toBeLessThanOrEqual(limit.lines);
    expect(component.pagedTableRows()).toHaveLength(GRAPH_IO_PAGE_SIZE_DEFAULT);
    expect(fixture.nativeElement.querySelectorAll('table tbody tr')).toHaveLength(
      GRAPH_IO_PAGE_SIZE_DEFAULT
    );
    expect(component.isTruncated()).toBe(true);
  });

  it('keeps every table cell of a large payload within the configured byte cap', () => {
    const limit = { bytes: 256, lines: 2000 };
    const value: Record<string, unknown> = largeRecord(5000);
    value['huge'] = 'x'.repeat(10_000);
    const fixture = mount(limit);
    fixture.componentRef.setInput('value', value);
    fixture.componentInstance.setMode('table');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    const rows = component.tableRows();
    expect(Math.max(...rows.map((row) => row.text.length))).toBeLessThanOrEqual(limit.bytes);
    expect(rows.find((row) => row.key === 'huge')?.truncated).toBe(true);
  });

  it('bounds schema rows for deeply nested data', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    let value: Record<string, unknown> = { leaf: true };
    for (let index = 0; index < 50; index += 1) {
      value = { child: value };
    }
    fixture.componentRef.setInput('value', value);
    fixture.componentInstance.setMode('schema');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.schemaRows()).toHaveLength(GRAPH_IO_SCHEMA_MAX_DEPTH + 1);
    expect(component.schemaTruncated()).toBe(true);
    expect(component.isTruncated()).toBe(true);
    expect(fixture.nativeElement.querySelectorAll('table tbody tr')).toHaveLength(
      GRAPH_IO_SCHEMA_MAX_DEPTH + 1
    );
  });
});

describe('GraphIoViewerComponent — search (SAA-2601)', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('filters table rows by key (case-insensitive) and shows the match count', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', {
      alpha: 1,
      beta: 2,
      gamma: 3,
    });
    fixture.componentInstance.setMode('table');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.setSearch('aLpHa');
    fixture.detectChanges();

    expect(component.hasActiveSearch()).toBe(true);
    expect(component.filteredTableRows().map((row) => row.key)).toEqual(['alpha']);
    expect(component.matchCount()).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('table tbody tr')).toHaveLength(1);
    expect(fixture.nativeElement.querySelector('[data-testid="graph-io-match-count"]')?.textContent).toContain(
      '1 match'
    );
  });

  it('filters table rows by cell value text', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', { secret: 'needle', other: 'hay' });
    fixture.componentInstance.setMode('table');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.setSearch('needle');

    expect(component.filteredTableRows().map((row) => row.key)).toEqual(['secret']);
  });

  it('shows the search empty state for a non-matching query', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', { a: 1 });
    fixture.componentInstance.setMode('table');
    fixture.detectChanges();

    fixture.componentInstance.setSearch('does-not-exist');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.searchEmpty()).toBe(true);
    expect(component.matchCount()).toBe(0);
    const empty = fixture.nativeElement.querySelector('[data-testid="graph-io-search-empty"]') as HTMLElement;
    expect(empty).not.toBeNull();
    expect(empty.textContent?.trim().length).toBeGreaterThan(0);
  });

  it('clears the search, restores every row and returns to page 1', () => {
    const fixture = mount({ bytes: 100000, lines: 2000 });
    const value = Object.fromEntries(Array.from({ length: 30 }, (_, index) => [`row-${index}`, index]));
    fixture.componentRef.setInput('value', value);
    fixture.componentInstance.setMode('table');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.setPage(2);
    component.setSearch('row-1');
    expect(component.page()).toBe(1);

    component.clearSearch();
    fixture.detectChanges();

    expect(component.hasActiveSearch()).toBe(false);
    expect(component.searchEmpty()).toBe(false);
    expect(component.filteredTableRows()).toHaveLength(30);
    expect(component.currentPage()).toBe(1);
    expect(component.pagedTableRows()).toHaveLength(GRAPH_IO_PAGE_SIZE_DEFAULT);
  });

  it('filters schema rows by path, type and preview', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', {
      user: { name: 'Ada' },
      tags: ['x'],
      count: 5,
    });
    fixture.componentInstance.setMode('schema');
    fixture.detectChanges();

    const component = fixture.componentInstance;

    component.setSearch('user.name');
    expect(component.filteredSchemaRows().map((row) => row.path)).toEqual(['user.name']);

    component.setSearch('array');
    expect(component.filteredSchemaRows().map((row) => row.path)).toEqual(['tags']);

    component.setSearch('ada');
    expect(component.filteredSchemaRows().map((row) => row.path)).toEqual(['user.name']);
  });

  it('offers search only for the table and schema modes', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('value', { a: 1 });
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.showSearch()).toBe(false);
    expect(fixture.nativeElement.querySelector('[data-testid="graph-io-toolbar"]')).toBeNull();

    component.setMode('table');
    fixture.detectChanges();
    expect(component.showSearch()).toBe(true);
    expect(fixture.nativeElement.querySelector('[data-testid="graph-io-search"]')).not.toBeNull();

    component.setMode('schema');
    expect(component.showSearch()).toBe(true);

    component.setMode('raw');
    expect(component.showSearch()).toBe(false);
  });
});

describe('GraphIoViewerComponent — pagination (SAA-2601)', () => {
  afterEach(() => TestBed.resetTestingModule());

  function pagedFixture(rowCount = 30): ComponentFixture<GraphIoViewerComponent> {
    const fixture = mount({ bytes: 100000, lines: 2000 });
    const value = Object.fromEntries(Array.from({ length: rowCount }, (_, index) => [`row-${index}`, index]));
    fixture.componentRef.setInput('value', value);
    fixture.componentInstance.setMode('table');
    fixture.detectChanges();
    return fixture;
  }

  it('computes page count, summary and row indices for a multi-page table', () => {
    const fixture = pagedFixture(30);
    const component = fixture.componentInstance;

    expect(GRAPH_IO_PAGE_SIZE_DEFAULT).toBe(25);
    expect(GRAPH_IO_PAGE_SIZES).toEqual([10, 25, 50, 100]);
    expect(component.pageSize()).toBe(25);
    expect(component.pageCount()).toBe(2);
    expect(component.currentPage()).toBe(1);
    expect(component.hasPagination()).toBe(true);
    expect(component.firstRowIndex()).toBe(1);
    expect(component.lastRowIndex()).toBe(25);
    expect(component.paginationSummary()).toBe('Showing 1–25 of 30');
    expect(fixture.nativeElement.querySelectorAll('table tbody tr')).toHaveLength(25);
    expect(fixture.nativeElement.querySelector('[data-testid="graph-io-pagination"]')).not.toBeNull();
  });

  it('moves next/previous and clamps at both ends', () => {
    const fixture = pagedFixture(30);
    const component = fixture.componentInstance;

    component.nextPage();
    fixture.detectChanges();
    expect(component.currentPage()).toBe(2);
    expect(component.firstRowIndex()).toBe(26);
    expect(component.lastRowIndex()).toBe(30);
    expect(component.paginationSummary()).toBe('Showing 26–30 of 30');
    expect(fixture.nativeElement.querySelectorAll('table tbody tr')).toHaveLength(5);

    component.nextPage();
    expect(component.currentPage()).toBe(2);
    component.previousPage();
    expect(component.currentPage()).toBe(1);
    component.previousPage();
    expect(component.currentPage()).toBe(1);
    component.setPage(999);
    expect(component.currentPage()).toBe(2);
    component.setPage(0);
    expect(component.currentPage()).toBe(1);
  });

  it('moves pages through the rendered controls', () => {
    const fixture = pagedFixture(30);
    const next = fixture.nativeElement.querySelector(
      '[data-testid="graph-io-page-next"] button'
    ) as HTMLButtonElement;
    const previous = fixture.nativeElement.querySelector(
      '[data-testid="graph-io-page-prev"] button'
    ) as HTMLButtonElement;

    expect(previous.disabled).toBe(true);
    next.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.currentPage()).toBe(2);
    expect(next.disabled).toBe(true);
    previous.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.currentPage()).toBe(1);
    expect(previous.disabled).toBe(true);
  });

  it('resets to page 1 when the page size changes', () => {
    const fixture = pagedFixture(30);
    const component = fixture.componentInstance;
    component.nextPage();
    expect(component.currentPage()).toBe(2);

    component.onPageSizeChange({ target: { value: '10' } } as unknown as Event);
    fixture.detectChanges();

    expect(component.pageSize()).toBe(10);
    expect(component.page()).toBe(1);
    expect(component.currentPage()).toBe(1);
    expect(component.pageCount()).toBe(3);
    expect(component.lastRowIndex()).toBe(10);
    expect(fixture.nativeElement.querySelectorAll('table tbody tr')).toHaveLength(10);
  });

  it('resets to page 1 on a mode change and on a new search', () => {
    const fixture = pagedFixture(30);
    const component = fixture.componentInstance;

    component.nextPage();
    expect(component.currentPage()).toBe(2);
    component.setMode('schema');
    expect(component.page()).toBe(1);

    component.setMode('table');
    component.nextPage();
    expect(component.currentPage()).toBe(2);
    component.setSearch('row');
    expect(component.page()).toBe(1);
  });

  it('pages schema rows with the same controls', () => {
    const fixture = mount({ bytes: 100000, lines: 2000 });
    const value = Object.fromEntries(Array.from({ length: 30 }, (_, index) => [`key-${index}`, index]));
    fixture.componentRef.setInput('value', value);
    fixture.componentInstance.setMode('schema');
    fixture.detectChanges();

    const component = fixture.componentInstance;
    expect(component.pageCount()).toBe(2);
    expect(component.pagedSchemaRows()).toHaveLength(25);
    expect(fixture.nativeElement.querySelectorAll('table tbody tr')).toHaveLength(25);

    component.nextPage();
    fixture.detectChanges();
    expect(component.firstRowIndex()).toBe(26);
    expect(fixture.nativeElement.querySelectorAll('table tbody tr')).toHaveLength(6);
  });
});

describe('GraphIoViewerComponent — error alert', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders the error through the kit danger alert with name, message and preformatted stack', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    const stack = 'GraphNodeError: boom\n    at run (code.executor.ts:42)';
    fixture.componentRef.setInput('value', { ignored: true });
    fixture.componentRef.setInput('error', { name: 'GraphNodeError', message: 'boom', stack });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const alert = host.querySelector('ngx-decaf-alert') as HTMLElement;
    expect(alert).not.toBeNull();
    expect(alert.getAttribute('data-testid')).toBe('graph-io-error');
    expect(host.querySelector('[data-testid="graph-io-json"]')).toBeNull();
    const alertBody = host.querySelector('[role="alert"]') as HTMLElement;
    expect(alertBody).not.toBeNull();
    expect(alertBody.textContent).toContain('GraphNodeError');
    expect(alertBody.textContent).toContain('boom');
    const pre = host.querySelector('[data-testid="graph-io-error-stack"]') as HTMLElement;
    expect(pre.tagName).toBe('PRE');
    expect(pre.textContent).toBe(stack);
    for (const token of ['whitespace-pre-wrap', 'break-words', 'select-text', 'overflow-auto', 'font-mono']) {
      expect(pre.classList.contains(token), token).toBe(true);
    }
  });

  it('falls back to the Error title and renders no stack block without a stack', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('error', { message: 'only a message' });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('[role="alert"]')?.textContent).toContain('Error');
    expect(host.querySelector('[data-testid="graph-io-error-stack"]')).toBeNull();
  });

  it('projects the stack inside the alert content slot', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('error', { name: 'E', message: 'm', stack: 'at line 1\nat line 2' });
    fixture.detectChanges();

    const pre = (fixture.nativeElement as HTMLElement).querySelector('[data-testid="graph-io-error-stack"]')!;
    expect(pre.closest('ngx-decaf-alert')).not.toBeNull();
    expect(pre.closest('.alert-content')).not.toBeNull();
  });

  it('top-aligns the icon and drops the border, shadow and divider through the shared alert theme', () => {
    const fixture = mount({ bytes: 4096, lines: 2000 });
    fixture.componentRef.setInput('error', { name: 'E', message: 'm' });
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const surface = host.querySelector('[role="alert"]') as HTMLElement;
    expect(surface).not.toBeNull();
    const surfaceTokens = `${graphIoErrorAlertTheme.base} ${graphIoErrorAlertTheme.layout.baseline} ${graphIoErrorAlertTheme.border.neutral}`
      .split(/\s+/)
      .filter(Boolean);
    for (const token of surfaceTokens) {
      expect(surface.classList.contains(token), token).toBe(true);
    }
    for (const token of ['border', 'shadow-sm', 'items-center']) {
      expect(surface.classList.contains(token), token).toBe(false);
    }

    const content = host.querySelector('.alert-content') as HTMLElement;
    expect(content).not.toBeNull();
    for (const token of graphIoErrorAlertTheme.content.divider.split(/\s+/).filter(Boolean)) {
      expect(content.classList.contains(token), token).toBe(true);
    }
    for (const token of ['border-s', 'border-gray-200', 'dark:border-gray-700']) {
      expect(content.classList.contains(token), token).toBe(false);
    }

    const badge = surface.querySelector('.alert-icon') as HTMLElement;
    expect(badge).not.toBeNull();
    for (const token of ['rounded-lg', 'bg-danger-tint', 'text-danger', 'dark:bg-danger/20', 'dark:text-danger-tint']) {
      expect(badge.classList.contains(token), token).toBe(true);
    }
  });
});

describe('graphIoWithoutBinaries / graphIoBinaryPreviewOf', () => {
  it('collapses inline base64 payloads so the bytes never reach the DOM', () => {
    const payload = { data: 'QUJD', fileName: 'a.txt', mimeType: 'text/plain', byteLength: 3 };
    expect(graphIoWithoutBinaries({ nested: [payload] })).toEqual({
      nested: ['[binary] a.txt · text/plain · 3 B'],
    });
  });

  it('returns the same value when it holds no binaries', () => {
    const value = { a: [1, { b: 2 }] };
    expect(graphIoWithoutBinaries(value)).toBe(value);
  });

  it('maps media types to preview kinds', () => {
    expect(graphIoBinaryPreviewOf('image/png')).toBe('image');
    expect(graphIoBinaryPreviewOf('audio/mpeg')).toBe('audio');
    expect(graphIoBinaryPreviewOf('video/mp4; codecs=avc1')).toBe('video');
    expect(graphIoBinaryPreviewOf('application/pdf')).toBe('document');
    expect(graphIoBinaryPreviewOf('application/zip')).toBe('none');
  });
});
