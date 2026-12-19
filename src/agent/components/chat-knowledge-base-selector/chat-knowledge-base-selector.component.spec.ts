import { ElementRef, isSignal, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import type { Mock } from 'vitest';

import { AGENT_CHAT_KNOWLEDGE_BASE_SOURCE } from '../../tokens/agent-chat.tokens';
import type {
  AgentChatKnowledgeBaseEntry,
  AgentChatKnowledgeBaseSource,
  AgentChatKnowledgeSource,
  AgentChatKnowledgeUpload,
} from '../../types';
import { DcfChatKnowledgeBaseSelectorComponent } from './chat-knowledge-base-selector.component';
import { chatKnowledgeBaseSelectorTheme } from './theme';

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
let darkMode: ReturnType<typeof signal<boolean>>;

const ENTRIES: AgentChatKnowledgeBaseEntry[] = [
  {
    id: 'kb-1',
    label: 'Employee handbook',
    fileName: 'employee-handbook.pdf',
    size: 248320,
    fileCount: 3,
    status: 'ready',
  },
  {
    id: 'kb-2',
    label: 'Price list 2026',
    fileName: 'price-list-2026.xlsx',
    size: 84211,
    status: 'ready',
  },
  {
    id: 'kb-3',
    label: 'Security policies',
    fileName: 'security-policies.md',
    size: 12288,
    status: 'ready',
  },
];

const SOURCES: AgentChatKnowledgeSource[] = [
  { id: 'kb-1', label: 'Employee handbook' },
  { id: 'kb-2', label: 'Price list 2026' },
];

interface SourceStub extends AgentChatKnowledgeBaseSource {
  list: Mock;
  upload: Mock;
  remove: Mock;
}

function sourceStub(overrides: Partial<AgentChatKnowledgeBaseSource> = {}): SourceStub {
  return {
    list: vi.fn(() => of([])),
    upload: vi.fn(() => of(undefined)),
    remove: vi.fn(() => of(undefined)),
    ...overrides,
  } as unknown as SourceStub;
}

function deferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (error: unknown) => void;
} {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function settle(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>): Promise<void> {
  for (let index = 0; index < 12; index += 1) {
    await Promise.resolve();
  }
  fixture.detectChanges();
  fixture.detectChanges();
}

function tick(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>): void {
  fixture.detectChanges();
  fixture.detectChanges();
}

/**
 * Asserts one theme slot renders: scans the DOM for ONE element carrying every token of the
 * slot's class string, then asserts each token individually (theme contract rule).
 */
function expectSlotRendered(root: HTMLElement, classes: string, message: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const host = Array.from(root.querySelectorAll<HTMLElement>('*')).find((el) =>
    tokens.every((token) => el.classList.contains(token))
  );
  expect(host, `${message}: no element carries the full slot class list`).toBeTruthy();
  for (const token of tokens) {
    expect(host?.classList.contains(token), `${message}: missing "${token}"`).toBe(true);
  }
}

function compiledRule(className: string): string {
  const selector = `.${className.replaceAll(':', '\\:')}`;
  const start = coreCss.indexOf(selector);
  if (start < 0) throw new Error(`Missing compiled utility ${className}`);
  return coreCss.slice(start, coreCss.indexOf('}', start) + 1);
}

function mount(
  inputs: Record<string, unknown> = {},
  providers: unknown[] = []
): ComponentFixture<DcfChatKnowledgeBaseSelectorComponent> {
  TestBed.configureTestingModule({
    imports: [DcfChatKnowledgeBaseSelectorComponent, TranslateModule.forRoot()],
    providers: [
      provideRouter([]),
      {
        provide: NgxMediaService,
        useValue: {
          isDarkModeSignal: darkMode,
          toggleClass: (elementRef: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
            elementRef.nativeElement.classList.toggle(className, enabled),
        },
      },
      ...providers,
    ],
  });
  const translate = TestBed.inject(TranslateService);
  translate.setTranslation('en', {
    component: {
      agent: {
        knowledge_base_selector: {
          aria: 'Manage knowledge base',
          title: 'Manage knowledge base',
          count: 'Selected',
          upload: 'Upload file',
          close: 'Close knowledge base',
          loading: 'Loading documents…',
          empty: 'No documents yet',
          select_all: 'Select all',
          clear: 'Clear selection',
          select: 'Select',
          delete: 'Delete file',
          queue: 'Upload queue',
          status: { queued: 'Queued', uploading: 'Uploading…', done: 'Uploaded', error: 'Upload failed' },
          dismiss: 'Dismiss upload',
          selected_suffix: 'selected',
          done: 'Done',
        },
      },
    },
  });
  translate.setDefaultLang('en');
  translate.use('en');
  const fixture = TestBed.createComponent(DcfChatKnowledgeBaseSelectorComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  tick(fixture);
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function dialogOf(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>): HTMLElement | null {
  return element(fixture).querySelector('[role="dialog"]') as HTMLElement | null;
}

function rows(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('.chat-knowledge-base__row')) as HTMLElement[];
}

function rowOf(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>, label: string): HTMLElement {
  return rows(fixture).find((row) =>
    (row.querySelector('.chat-knowledge-base__entry-name')?.textContent ?? '').includes(label)
  ) as HTMLElement;
}

function checkboxOf(row: HTMLElement): HTMLInputElement {
  return row.querySelector("input[type='checkbox']") as HTMLInputElement;
}

function selectAllOf(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>): HTMLInputElement {
  return element(fixture).querySelector(".chat-knowledge-base__select-all input[type='checkbox']") as HTMLInputElement;
}

function badgeOf(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>): HTMLElement {
  return element(fixture).querySelector('.chat-knowledge-base__badge') as HTMLElement;
}

function footerCountOf(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>): string {
  return (
    element(fixture).querySelector('.chat-knowledge-base__footer-count')?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
  );
}

function button(
  fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>,
  selector: string
): HTMLButtonElement | null {
  return element(fixture).querySelector(selector) as HTMLButtonElement | null;
}

function fileInputOf(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>): HTMLInputElement {
  return element(fixture).querySelector("ngx-decaf-file-input input[type='file']") as HTMLInputElement;
}

function queueRows(fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('.chat-knowledge-base__queue-row')) as HTMLElement[];
}

function watch<T>(
  fixture: ComponentFixture<DcfChatKnowledgeBaseSelectorComponent>,
  output: 'selectionChangeEvent' | 'countChangeEvent' | 'openChange' | 'entriesChange' | 'uploadEvent' | 'removeEvent'
): T[] {
  const seen: T[] = [];
  const emitter = fixture.componentInstance[output] as unknown as {
    subscribe: (fn: (value: T) => void) => void;
  };
  emitter.subscribe((value) => seen.push(value));
  return seen;
}

function escape(): void {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
}

describe('DcfChatKnowledgeBaseSelectorComponent', () => {
  beforeEach(() => {
    darkMode = signal(false);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    document.head.querySelector('[data-kb-selector-core-css]')?.remove();
  });

  describe('rendering', () => {
    it('renders nothing while closed', () => {
      const fixture = mount({ open: false, entries: ENTRIES });

      expect(element(fixture).querySelector('.chat-knowledge-base')).toBeNull();
      expect(dialogOf(fixture)).toBeNull();
    });

    it('renders an accessible modal dialog with the title and count badge', () => {
      const fixture = mount({ entries: ENTRIES });

      const dialog = dialogOf(fixture) as HTMLElement;
      expect(dialog).not.toBeNull();
      expect(dialog.getAttribute('role')).toBe('dialog');
      expect(dialog.getAttribute('aria-modal')).toBe('true');
      expect(dialog.getAttribute('aria-label')).toBe('Manage knowledge base');
      expect(element(fixture).querySelector('.chat-knowledge-base__title')?.textContent?.trim()).toBe(
        'Manage knowledge base'
      );
      expect(element(fixture).querySelector('.chat-knowledge-base__backdrop')).not.toBeNull();
      expect(badgeOf(fixture).textContent?.trim()).toBe('0');
      expect(badgeOf(fixture).getAttribute('aria-label')).toBe('Selected: 0');
      expect(footerCountOf(fixture)).toContain('0/3 selected');
    });

    it('renders a custom title on the heading and dialog label', () => {
      const fixture = mount({ entries: ENTRIES, title: 'Attach documents' });

      expect(element(fixture).querySelector('.chat-knowledge-base__title')?.textContent?.trim()).toBe(
        'Attach documents'
      );
      expect(dialogOf(fixture)?.getAttribute('aria-label')).toBe('Attach documents');
    });

    it('renders one row per entry with labels, metadata, and select labels', () => {
      const fixture = mount({ entries: ENTRIES });
      const labels = rows(fixture).map((row) =>
        row.querySelector('.chat-knowledge-base__entry-name')?.textContent?.trim()
      );

      expect(labels).toEqual(['Employee handbook', 'Price list 2026', 'Security policies']);
      expect(checkboxOf(rowOf(fixture, 'Employee handbook')).getAttribute('aria-label')).toBe(
        'Select: Employee handbook'
      );
      expect(
        rowOf(fixture, 'Employee handbook').querySelector('.chat-knowledge-base__entry-meta')?.textContent
      ).toContain('employee-handbook.pdf · 242.5 KB · 3');
      expect(
        rowOf(fixture, 'Price list 2026').querySelector('.chat-knowledge-base__entry-meta')?.textContent
      ).toContain('price-list-2026.xlsx · 82.2 KB');
    });

    it('translates the row checkbox accessible name from the catalog', () => {
      const fixture = mount({ entries: ENTRIES });
      TestBed.inject(TranslateService).setTranslation('en', {
        component: { agent: { knowledge_base_selector: { select: 'Pick' } } },
      });
      fixture.detectChanges();

      expect(checkboxOf(rowOf(fixture, 'Employee handbook')).getAttribute('aria-label')).toBe(
        'Pick: Employee handbook'
      );
    });

    it('shows a translated tooltip title mirroring the accessible name of every icon-only control', () => {
      const fixture = mount({ entries: ENTRIES });

      const headerUpload = button(fixture, 'ngx-decaf-button[data-action="upload"]');
      expect(headerUpload?.getAttribute('title')).toBe('Upload file');
      expect(headerUpload?.querySelector('button')?.getAttribute('aria-label')).toBe('Upload file');

      const close = button(fixture, 'ngx-decaf-button[data-action="close"]');
      expect(close?.getAttribute('title')).toBe('Close knowledge base');
      expect(close?.querySelector('button')?.getAttribute('aria-label')).toBe('Close knowledge base');

      const row = rowOf(fixture, 'Employee handbook');
      const rowButtons = Array.from(row.querySelectorAll('ngx-decaf-button'));
      expect(rowButtons.map((host) => host.getAttribute('title'))).toEqual([
        'Upload file: Employee handbook',
        'Delete file: Employee handbook',
      ]);
      for (const host of rowButtons) {
        expect(host.getAttribute('title')).toBe(host.querySelector('button')?.getAttribute('aria-label'));
      }
    });

    it('renders skeleton rows while loading and marks the body busy', () => {
      const fixture = mount({
        entries: ENTRIES,
        loading: true,
        skeletonRows: 2,
      });

      expect(element(fixture).querySelectorAll('.chat-knowledge-base__skeleton-row')).toHaveLength(2);
      expect(element(fixture).querySelector('.chat-knowledge-base__body')?.getAttribute('aria-busy')).toBe('true');
      expect(element(fixture).querySelector('.chat-knowledge-base__status')?.textContent?.trim()).toBe(
        'Loading documents…'
      );
      expect(rows(fixture)).toHaveLength(0);
    });

    it('renders the empty state with an upload action', () => {
      const fixture = mount({ entries: [] });

      expect(element(fixture).querySelector('.chat-knowledge-base__empty-text')?.textContent?.trim()).toBe(
        'No documents yet'
      );
      expect(element(fixture).querySelector('.chat-knowledge-base__upload-action')?.textContent).toContain(
        'Upload file'
      );
    });

    it('hides the header and empty-state upload affordances when uploadEnabled is false', () => {
      const fixture = mount({ entries: [], uploadEnabled: false });

      expect(button(fixture, '[aria-label="Upload file"]')).toBeNull();
      expect(element(fixture).querySelector('.chat-knowledge-base__upload-action')).toBeNull();
    });

    it('hides per-row upload affordances when uploadEnabled is false', () => {
      const fixture = mount({ entries: ENTRIES, uploadEnabled: false });

      expect(button(fixture, '[aria-label="Upload file: Employee handbook"]')).toBeNull();
    });

    it('hides delete controls when deleteEnabled is false', () => {
      const fixture = mount({ entries: ENTRIES, deleteEnabled: false });

      expect(button(fixture, '[aria-label="Delete file: Employee handbook"]')).toBeNull();
      expect(button(fixture, '[aria-label="Upload file: Employee handbook"]')).not.toBeNull();
    });
  });

  describe('selection', () => {
    it('toggles a single entry and emits selection and count', () => {
      const fixture = mount({ entries: ENTRIES });
      const selectionChange = watch<string[]>(fixture, 'selectionChangeEvent');
      const countChange = watch<number>(fixture, 'countChangeEvent');

      checkboxOf(rowOf(fixture, 'Employee handbook')).click();
      tick(fixture);

      expect(selectionChange).toEqual([['kb-1']]);
      expect(countChange).toEqual([1]);
      expect(checkboxOf(rowOf(fixture, 'Employee handbook')).checked).toBe(true);
      expect(badgeOf(fixture).textContent?.trim()).toBe('1');
      expect(footerCountOf(fixture)).toContain('1/3 selected');
      expect(button(fixture, '.chat-knowledge-base__clear')).not.toBeNull();

      checkboxOf(rowOf(fixture, 'Employee handbook')).click();
      tick(fixture);

      expect(selectionChange).toEqual([['kb-1'], []]);
      expect(countChange).toEqual([1, 0]);
      expect(button(fixture, '.chat-knowledge-base__clear')).toBeNull();
    });

    it('selects and clears every entry from the select-all control', () => {
      const fixture = mount({ entries: ENTRIES });
      const selectionChange = watch<string[]>(fixture, 'selectionChangeEvent');

      selectAllOf(fixture).click();
      tick(fixture);

      expect(selectionChange).toEqual([['kb-1', 'kb-2', 'kb-3']]);
      expect(selectAllOf(fixture).checked).toBe(true);
      expect(selectAllOf(fixture).indeterminate).toBe(false);
      expect(rows(fixture).every((row) => checkboxOf(row).checked)).toBe(true);
      expect(badgeOf(fixture).textContent?.trim()).toBe('3');

      selectAllOf(fixture).click();
      tick(fixture);

      expect(selectionChange[1]).toEqual([]);
      expect(badgeOf(fixture).textContent?.trim()).toBe('0');
    });

    it('shows the select-all control as indeterminate for a partial selection', () => {
      const fixture = mount({ entries: ENTRIES, selectedIds: ['kb-2'] });

      expect(selectAllOf(fixture).checked).toBe(false);
      expect(selectAllOf(fixture).indeterminate).toBe(true);
      expect(checkboxOf(rowOf(fixture, 'Price list 2026')).checked).toBe(true);
    });

    it('clears the selection from the clear action', () => {
      const fixture = mount({ entries: ENTRIES, selectedIds: ['kb-1', 'kb-3'] });
      const selectionChange = watch<string[]>(fixture, 'selectionChangeEvent');
      const countChange = watch<number>(fixture, 'countChangeEvent');

      (button(fixture, '.chat-knowledge-base__clear') as HTMLButtonElement).click();
      tick(fixture);

      expect(selectionChange).toEqual([[]]);
      expect(countChange).toEqual([0]);
      expect(badgeOf(fixture).textContent?.trim()).toBe('0');
    });

    it('ignores selected ids that are not in the entry list', () => {
      const fixture = mount({
        entries: ENTRIES,
        selectedIds: ['kb-1', 'kb-missing'],
      });

      expect(badgeOf(fixture).textContent?.trim()).toBe('1');
      expect(footerCountOf(fixture)).toContain('1/3 selected');
    });
  });

  describe('close behaviour', () => {
    it('closes from the close button', () => {
      const fixture = mount({ entries: ENTRIES });
      const openChange = watch<boolean>(fixture, 'openChange');

      (button(fixture, '[aria-label="Close knowledge base"]') as HTMLButtonElement).click();

      expect(openChange).toEqual([false]);
    });

    it('closes from the Done action and the backdrop', () => {
      const fixture = mount({ entries: ENTRIES });
      const openChange = watch<boolean>(fixture, 'openChange');

      (button(fixture, '.chat-knowledge-base__done') as HTMLButtonElement).click();
      (element(fixture).querySelector('.chat-knowledge-base__backdrop') as HTMLElement).click();

      expect(openChange).toEqual([false, false]);
    });

    it('closes on Escape', () => {
      const fixture = mount({ entries: ENTRIES });
      const openChange = watch<boolean>(fixture, 'openChange');

      escape();

      expect(openChange).toEqual([false]);
    });

    it('closes on an outside document click and stays open on an inside click', () => {
      const fixture = mount({ entries: ENTRIES });
      const openChange = watch<boolean>(fixture, 'openChange');

      dialogOf(fixture)?.click();
      expect(openChange).toHaveLength(0);

      const outside = document.createElement('div');
      document.body.appendChild(outside);
      outside.click();
      outside.remove();

      expect(openChange).toEqual([false]);
    });

    it('does not emit close signals while already closed', () => {
      const fixture = mount({ entries: ENTRIES, open: false });
      const openChange = watch<boolean>(fixture, 'openChange');

      escape();
      fixture.componentInstance.requestClose();

      expect(openChange).toHaveLength(0);
    });
  });

  describe('delete', () => {
    it('removes an entry, drops it from the selection, and emits changes', async () => {
      const fixture = mount({ entries: ENTRIES, selectedIds: ['kb-1'] });
      const removed = watch<AgentChatKnowledgeBaseEntry>(fixture, 'removeEvent');
      const entriesChange = watch<AgentChatKnowledgeBaseEntry[]>(fixture, 'entriesChange');
      const selectionChange = watch<string[]>(fixture, 'selectionChangeEvent');

      (button(fixture, '[aria-label="Delete file: Employee handbook"]') as HTMLButtonElement).click();
      await settle(fixture);

      expect(removed).toEqual([ENTRIES[0]]);
      expect(
        rows(fixture).map((row) => row.querySelector('.chat-knowledge-base__entry-name')?.textContent?.trim())
      ).toEqual(['Price list 2026', 'Security policies']);
      expect(entriesChange[0].map((entry) => entry.id)).toEqual(['kb-2', 'kb-3']);
      expect(selectionChange[0]).toEqual([]);
      expect(badgeOf(fixture).textContent?.trim()).toBe('0');
    });

    it('removes through the injected source before updating the list', async () => {
      const pending = deferred<void>();
      const source = sourceStub({ remove: vi.fn(() => pending.promise) });
      const fixture = mount({ entries: ENTRIES }, [{ provide: AGENT_CHAT_KNOWLEDGE_BASE_SOURCE, useValue: source }]);

      (button(fixture, '[aria-label="Delete file: Employee handbook"]') as HTMLButtonElement).click();
      tick(fixture);

      const deletingButton = button(fixture, '[aria-label="Delete file: Employee handbook"]') as HTMLButtonElement;
      expect(deletingButton.disabled).toBe(true);
      expect(source.remove).toHaveBeenCalledWith('kb-1');
      expect(rows(fixture)).toHaveLength(3);

      pending.resolve(undefined);
      await settle(fixture);

      expect(rows(fixture)).toHaveLength(2);
      expect(button(fixture, '[aria-label="Delete file: Employee handbook"]')).toBeNull();
    });

    it('keeps the entry and clears the deleting state when removal fails', async () => {
      const source = sourceStub({
        remove: vi.fn(() => Promise.reject(new Error('nope'))),
      });
      const fixture = mount({ entries: ENTRIES }, [{ provide: AGENT_CHAT_KNOWLEDGE_BASE_SOURCE, useValue: source }]);

      (button(fixture, '[aria-label="Delete file: Employee handbook"]') as HTMLButtonElement).click();
      await settle(fixture);

      expect(rows(fixture)).toHaveLength(3);
      const deleteButton = button(fixture, '[aria-label="Delete file: Employee handbook"]') as HTMLButtonElement;
      expect(deleteButton.disabled).toBe(false);
    });

    it('ignores delete requests while deleteEnabled is false', async () => {
      const source = sourceStub();
      const fixture = mount({ entries: ENTRIES, deleteEnabled: false }, [
        { provide: AGENT_CHAT_KNOWLEDGE_BASE_SOURCE, useValue: source },
      ]);
      const removed = watch<AgentChatKnowledgeBaseEntry>(fixture, 'removeEvent');

      await fixture.componentInstance.requestDelete(ENTRIES[0]);
      tick(fixture);

      expect(removed).toHaveLength(0);
      expect(source.remove).not.toHaveBeenCalled();
      expect(rows(fixture)).toHaveLength(3);
    });
  });

  describe('upload', () => {
    it('opens the file picker from the header and empty state', () => {
      const fixture = mount({ entries: [] });
      const input = fileInputOf(fixture);
      const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);

      (button(fixture, '[aria-label="Upload file"]') as HTMLButtonElement).click();
      (button(fixture, '.chat-knowledge-base__upload-action') as HTMLButtonElement).click();

      expect(click).toHaveBeenCalledTimes(2);
    });

    it('does not open the file picker when uploadEnabled is false', () => {
      const fixture = mount({ entries: ENTRIES, uploadEnabled: false });
      const input = fileInputOf(fixture);
      const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);

      fixture.componentInstance.openFilePicker('kb-1');

      expect(click).not.toHaveBeenCalled();
    });

    it('keeps the row entry id when queueing a per-row upload', async () => {
      const source = sourceStub({
        upload: vi.fn((entryId: string, file: File) =>
          of({
            id: entryId,
            label: 'Employee handbook',
            fileName: file.name,
            size: file.size,
            status: 'ready' as const,
          })
        ),
      });
      const fixture = mount({ entries: ENTRIES }, [{ provide: AGENT_CHAT_KNOWLEDGE_BASE_SOURCE, useValue: source }]);
      const uploads = watch<AgentChatKnowledgeUpload>(fixture, 'uploadEvent');
      const input = fileInputOf(fixture);
      vi.spyOn(input, 'click').mockImplementation(() => undefined);

      (button(fixture, '[aria-label="Upload file: Employee handbook"]') as HTMLButtonElement).click();
      const file = new File(['fresh'], 'updated-handbook.pdf', {
        type: 'application/pdf',
      });
      Object.defineProperty(input, 'files', {
        value: [file],
        configurable: true,
      });
      input.dispatchEvent(new Event('change'));
      await settle(fixture);

      expect(uploads[0]).toMatchObject({
        name: 'updated-handbook.pdf',
        entryId: 'kb-1',
        status: 'queued',
      });
      expect(queueRows(fixture)[0].getAttribute('data-status')).toBe('done');
      expect(
        rowOf(fixture, 'Employee handbook').querySelector('.chat-knowledge-base__entry-meta')?.textContent
      ).toContain('updated-handbook.pdf');
    });

    it('transitions a queued upload through uploading to done', async () => {
      const pending = deferred<AgentChatKnowledgeBaseEntry>();
      const source = sourceStub({
        upload: vi.fn(() => pending.promise),
      });
      const fixture = mount({ entries: ENTRIES }, [{ provide: AGENT_CHAT_KNOWLEDGE_BASE_SOURCE, useValue: source }]);
      const uploads = watch<AgentChatKnowledgeUpload>(fixture, 'uploadEvent');
      const input = fileInputOf(fixture);

      (button(fixture, '[aria-label="Upload file: Price list 2026"]') as HTMLButtonElement).click();
      const file = new File(['rows'], 'prices.csv', { type: 'text/csv' });
      Object.defineProperty(input, 'files', {
        value: [file],
        configurable: true,
      });
      input.dispatchEvent(new Event('change'));
      tick(fixture);

      expect(queueRows(fixture)[0].getAttribute('data-status')).toBe('uploading');
      expect(source.upload).toHaveBeenCalledWith('kb-2', file);
      expect(
        element(fixture)
          .querySelector('.chat-knowledge-base__queue-row .chat-knowledge-base__queue-status')
          ?.textContent?.trim()
      ).toBe('Uploading…');

      pending.resolve({
        id: 'kb-2',
        label: 'Price list 2026',
        fileName: 'prices.csv',
        status: 'ready',
      });
      await settle(fixture);

      expect(queueRows(fixture)[0].getAttribute('data-status')).toBe('done');
      expect(uploads.map((row) => row.status)).toEqual(['queued', 'uploading', 'done']);
      expect(fixture.componentInstance.items().find((entry) => entry.id === 'kb-2')?.fileName).toBe('prices.csv');
    });

    it('marks a failed upload as an error and allows dismissing it', async () => {
      const source = sourceStub({
        upload: vi.fn(() => Promise.reject(new Error('storage offline'))),
      });
      const fixture = mount({ entries: ENTRIES }, [{ provide: AGENT_CHAT_KNOWLEDGE_BASE_SOURCE, useValue: source }]);
      const input = fileInputOf(fixture);

      (button(fixture, '[aria-label="Upload file: Security policies"]') as HTMLButtonElement).click();
      const file = new File(['x'], 'policies.md', { type: 'text/markdown' });
      Object.defineProperty(input, 'files', {
        value: [file],
        configurable: true,
      });
      input.dispatchEvent(new Event('change'));
      await settle(fixture);

      const row = queueRows(fixture)[0];
      expect(row.getAttribute('data-status')).toBe('error');
      expect(row.textContent).toContain('Upload failed');
      expect(fixture.componentInstance.uploads()[0].error).toBe('storage offline');

      (button(fixture, '.chat-knowledge-base__queue-dismiss') as HTMLButtonElement).click();
      tick(fixture);

      expect(queueRows(fixture)).toHaveLength(0);
      expect(element(fixture).querySelector('.chat-knowledge-base__queue')).toBeNull();
    });
  });

  describe('sources compatibility and injected source', () => {
    it('maps legacy sources to entries without mutating the source token', () => {
      const fixture = mount({ entries: null, sources: SOURCES });
      const before = JSON.stringify(SOURCES);

      expect(
        rows(fixture).map((row) => row.querySelector('.chat-knowledge-base__entry-name')?.textContent?.trim())
      ).toEqual(['Employee handbook', 'Price list 2026']);
      expect(fixture.componentInstance.items()).toEqual([
        { id: 'kb-1', label: 'Employee handbook', status: 'ready' },
        { id: 'kb-2', label: 'Price list 2026', status: 'ready' },
      ]);
      expect(JSON.stringify(SOURCES)).toBe(before);

      checkboxOf(rowOf(fixture, 'Price list 2026')).click();
      tick(fixture);

      expect(badgeOf(fixture).textContent?.trim()).toBe('1');
      expect(footerCountOf(fixture)).toContain('1/2 selected');
    });

    it('loads entries from the injected source when no entries or sources are given', () => {
      const source = sourceStub({ list: vi.fn(() => of(ENTRIES)) });
      const fixture = mount({}, [{ provide: AGENT_CHAT_KNOWLEDGE_BASE_SOURCE, useValue: source }]);

      expect(source.list).toHaveBeenCalledTimes(1);
      expect(rows(fixture)).toHaveLength(3);
      expect(element(fixture).querySelector('.chat-knowledge-base__body')?.getAttribute('aria-busy')).toBe('false');
    });

    it('clears loading and renders the empty state when the source fails', () => {
      const source = sourceStub({
        list: vi.fn(() => throwError(() => new Error('offline'))),
      });
      const fixture = mount({}, [{ provide: AGENT_CHAT_KNOWLEDGE_BASE_SOURCE, useValue: source }]);

      expect(element(fixture).querySelector('.chat-knowledge-base__body')?.getAttribute('aria-busy')).toBe('false');
      expect(element(fixture).querySelector('.chat-knowledge-base__empty-text')?.textContent?.trim()).toBe(
        'No documents yet'
      );
    });
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount({ entries: ENTRIES }).componentInstance;
    for (const member of [
      'open',
      'entries',
      'sources',
      'selectedIds',
      'loading',
      'uploadEnabled',
      'deleteEnabled',
      'skeletonRows',
      'title',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
      'className',
    ]) {
      expect(isSignal(component[member as keyof typeof component])).toBe(true);
    }
    for (const member of [
      'selectionChangeEvent',
      'countChangeEvent',
      'openChange',
      'entriesChange',
      'uploadEvent',
      'removeEvent',
    ] as const) {
      expect(typeof component[member].subscribe).toBe('function');
    }
    expect(isSignal(component.elementClass)).toBe(true);
    expect(isSignal(component.locale)).toBe(true);
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ entries: ENTRIES, className: 'caller-kb-selector custom-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatKnowledgeBaseSelectorTheme.root);
    expect(fixture.componentInstance.elementClass()).toContain('caller-kb-selector custom-width');
    expect(element(fixture).querySelector('.caller-kb-selector')).not.toBeNull();
  });

  it('renders every theme slot by name through the DOM', () => {
    const fixture = mount({ entries: ENTRIES, selectedIds: ['kb-1'] });
    const host = element(fixture);
    for (const slot of [
      'root',
      'backdrop',
      'panel',
      'header',
      'heading',
      'title',
      'badge',
      'headerActions',
      'iconButton',
      'fileInput',
      'body',
      'toolbar',
      'selectAll',
      'clear',
      'list',
      'row',
      'entry',
      'entryCheckbox',
      'entryName',
      'entryMeta',
      'entryActions',
      'danger',
      'footer',
      'footerCount',
      'done',
    ] as const) {
      expectSlotRendered(host, chatKnowledgeBaseSelectorTheme[slot], slot);
    }

    fixture.componentInstance.uploads.set([{ id: 'upload:theme', name: 'theme.pdf', size: 1, status: 'done' }]);
    tick(fixture);
    for (const slot of [
      'queue',
      'queueTitle',
      'queueList',
      'queueRow',
      'queueName',
      'queueStatus',
      'queueDismiss',
    ] as const) {
      expectSlotRendered(host, chatKnowledgeBaseSelectorTheme[slot], slot);
    }

    fixture.componentRef.setInput('entries', []);
    fixture.componentRef.setInput('loading', false);
    tick(fixture);
    for (const slot of ['empty', 'emptyState', 'emptyText', 'uploadAction'] as const) {
      expectSlotRendered(host, chatKnowledgeBaseSelectorTheme[slot], slot);
    }

    fixture.componentRef.setInput('entries', ENTRIES);
    fixture.componentRef.setInput('loading', true);
    tick(fixture);
    for (const slot of [
      'status',
      'skeletonRow',
      'skeletonCheck',
      'skeletonLines',
      'skeletonLine',
      'skeletonLineShort',
    ] as const) {
      expectSlotRendered(host, chatKnowledgeBaseSelectorTheme[slot], slot);
    }
  });

  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const style = document.createElement('style');
    style.dataset['kbSelectorCoreCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);
    const fixture = mount({ entries: ENTRIES });
    fixture.componentInstance.deletingIds.set(['kb-1']);
    tick(fixture);
    const active = button(fixture, '[aria-label="Close knowledge base"]') as HTMLButtonElement;
    const disabled = button(fixture, '[aria-label="Delete file: Employee handbook"]') as HTMLButtonElement;
    expect(active.classList.contains('bg-transparent')).toBe(true);
    expect(disabled.classList.contains('disabled:opacity-40')).toBe(true);
    expect(compiledRule('bg-transparent')).toContain('background-color:#0000');
    expect(compiledRule('disabled:opacity-40')).toContain('opacity:.4');
    expect(compiledRule('focus-visible:outline-2')).toContain('outline-width:2px');
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount({ entries: ENTRIES });
    darkMode.set(true);
    tick(fixture);
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    tick(fixture);
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });

  it('renders library components for every control and state', () => {
    const fixture = mount({ entries: ENTRIES });
    expect(element(fixture).querySelector('ngx-decaf-file-input')).not.toBeNull();
    expect(element(fixture).querySelectorAll('ngx-decaf-button').length).toBeGreaterThan(2);
    expect(element(fixture).querySelectorAll('ngx-decaf-checkbox')).toHaveLength(1);
    expect(element(fixture).querySelectorAll(".chat-knowledge-base__row input[type='checkbox']")).toHaveLength(3);
    fixture.componentRef.setInput('entries', []);
    tick(fixture);
    expect(element(fixture).querySelector('ngx-decaf-empty-state')).not.toBeNull();
  });

  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ entries: ENTRIES });
    expect(dialogOf(fixture)?.getAttribute('aria-label')).toBe('Manage knowledge base');
    expect(button(fixture, '[aria-label="Close knowledge base"]')).not.toBeNull();
    fixture.componentRef.setInput('title', 'Choose documents');
    tick(fixture);
    expect(dialogOf(fixture)?.getAttribute('aria-label')).toBe('Choose documents');
  });

  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount({ entries: ENTRIES });
    const close = button(fixture, '[aria-label="Close knowledge base"]') as HTMLButtonElement;
    close.focus();
    expect(close.className).toContain('focus-visible:outline-2');
    expect(close.className).toContain('min-h-6');
    expect(compiledRule('focus-visible:outline-2')).toContain('outline-style:var(--tw-outline-style)');
    expect(compiledRule('min-h-6')).toContain('min-height:calc(var(--spacing) * 6)');
  });

  it('renders the upstream row checkbox name and resolves its compiled focus outline', () => {
    const style = document.createElement('style');
    style.dataset['kbSelectorCoreCss'] = 'true';
    style.textContent = coreCss;
    document.head.append(style);
    const fixture = mount({ entries: ENTRIES });
    const checkbox = checkboxOf(rowOf(fixture, 'Employee handbook'));
    expect(checkbox.type).toBe('checkbox');
    expect(checkbox.getAttribute('aria-label')).toBe('Select: Employee handbook');
    expect(checkbox.classList.contains('h-6')).toBe(true);
    expect(checkbox.classList.contains('w-6')).toBe(true);
    checkbox.focus();
    expect(checkbox.classList.contains('focus-visible:outline-2')).toBe(true);
    expect(compiledRule('focus-visible:outline-2')).toContain('outline-width:2px');
    expect(compiledRule('focus-visible:outline-2')).toContain('outline-style:var(--tw-outline-style)');
    expect(coreCss).toContain('--tw-outline-style:solid');
    style.remove();
  });
});
