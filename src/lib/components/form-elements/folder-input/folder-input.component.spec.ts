import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateParser, TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import axe from 'axe-core';
import libEn from '../../../i18n/data/en.json';
import libPt from '../../../i18n/data/pt.json';
import { I18nParser } from '../../../i18n/Loader';
import { expectThemeOverrideRendered } from '../../../shared/theme-testing';
import {
  DcfFolderInputComponent,
  FOLDER_INPUT_CREATE_FOLDER_HANDLER,
  FOLDER_INPUT_LIST_FOLDERS_HANDLER,
  FOLDER_INPUT_PICK_FOLDER_HANDLER,
  pickFolderFromBrowser,
} from './folder-input.component';
import type {
  FolderInputCreateFolderHandler,
  FolderInputListFoldersHandler,
  FolderInputPickFolderHandler,
  IFolderInputEntry,
  IFolderInputFolder,
  IFolderInputListing,
} from './folder-input.component';
import { folderInputTheme } from './theme';
import { inputFieldTheme } from '../input-field/theme';

const TREE: Record<string, IFolderInputEntry[]> = {
  '/': [
    { name: 'home', path: '/home' },
    { name: 'etc', path: '/etc' },
  ],
  '/home': [
    { name: 'ana', path: '/home/ana', badge: 'Git', icon: 'folder-code' },
    { name: 'bob', path: '/home/bob' },
  ],
  '/home/ana': [{ name: 'projects', path: '/home/ana/projects' }],
  '/home/ana/projects': [],
  '/etc': [{ name: 'hosts', path: '/etc/hosts' }],
};

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void; reject: (reason?: unknown) => void } {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('DcfFolderInputComponent', () => {
  let fixture: ComponentFixture<DcfFolderInputComponent>;
  let component: DcfFolderInputComponent;

  const q = <T extends HTMLElement = HTMLElement>(selector: string): T | null =>
    fixture.nativeElement.querySelector(selector) as T | null;
  const qa = <T extends HTMLElement = HTMLElement>(selector: string): T[] =>
    Array.from(fixture.nativeElement.querySelectorAll(selector)) as T[];
  const input = (): HTMLInputElement => q<HTMLInputElement>('[data-folder-text] input')!;
  const toggle = (): HTMLButtonElement | null => q<HTMLButtonElement>('[data-folder-toggle] button');
  const pick = (): HTMLButtonElement | null => q<HTMLButtonElement>('[data-folder-pick] button');
  const panel = (): HTMLElement | null => q('[data-folder-panel]');
  const rows = (): HTMLElement[] => qa('[data-folder-row]');
  const rowName = (index: number): HTMLButtonElement =>
    qa<HTMLButtonElement>('[data-folder-row] [data-folder-choose] button')[index]!;
  const rowEnter = (index: number): HTMLButtonElement =>
    qa<HTMLButtonElement>('[data-folder-row] [data-folder-enter] button')[index]!;
  const useButton = (): HTMLButtonElement => q<HTMLButtonElement>('[data-folder-use] button')!;
  const upButton = (): HTMLButtonElement => q<HTMLButtonElement>('[data-folder-up] button')!;
  const retryButton = (): HTMLButtonElement | null => q<HTMLButtonElement>('[data-folder-retry] button');
  const newButton = (): HTMLButtonElement | null => q<HTMLButtonElement>('[data-folder-new] button');
  const createButton = (): HTMLButtonElement | null => q<HTMLButtonElement>('[data-folder-create] button');
  const cancelButton = (): HTMLButtonElement | null => q<HTMLButtonElement>('[data-folder-cancel] button');
  const newNameInput = (): HTMLInputElement | null => q<HTMLInputElement>('[data-folder-new-name] input');
  const live = (): HTMLElement => q<HTMLElement>('[data-folder-live]')!;

  const click = (el: Element | null | undefined): void => {
    (el as HTMLElement).click();
    fixture.detectChanges();
  };
  const type = (el: HTMLInputElement, value: string): void => {
    el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  const key = (el: Element, name: string): void => {
    el.dispatchEvent(new KeyboardEvent('keydown', { key: name, bubbles: true, cancelable: true }));
    fixture.detectChanges();
  };
  const flush = async (): Promise<void> => {
    await Promise.resolve();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    fixture.detectChanges();
    await Promise.resolve();
    fixture.detectChanges();
  };
  const setHandlers = (handlers: Record<string, unknown>): void => {
    fixture.componentRef.setInput('handlers', handlers);
    fixture.detectChanges();
  };
  const row = (path: string, name: string): IFolderInputEntry => ({ name, path });
  const listHandler = (listingFor: (path?: string) => IFolderInputListing = defaultListing) =>
    vi.fn<FolderInputListFoldersHandler>(listingFor);
  const defaultListing = (path?: string): IFolderInputListing => {
    const listed = path ?? '/';
    return { path: listed, folders: TREE[listed] ?? [] };
  };
  const openTree = async (path = '/'): Promise<void> => {
    fixture.componentRef.setInput('startPath', path);
    fixture.detectChanges();
    click(toggle());
    await flush();
  };
  const mount = (): void => {
    fixture.destroy();
    fixture = TestBed.createComponent(DcfFolderInputComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'folder');
    fixture.detectChanges();
  };
  const expectNoDanglingIds = (): void => {
    const root = fixture.nativeElement as HTMLElement;
    const ids = new Set(Array.from(root.querySelectorAll('[id]')).map((el) => el.getAttribute('id') ?? ''));
    for (const el of Array.from(
      root.querySelectorAll('[for], [aria-describedby], [aria-controls], [aria-labelledby]')
    )) {
      const refs = [
        el.getAttribute('for'),
        ...(el.getAttribute('aria-describedby') ?? '').split(' '),
        el.getAttribute('aria-controls'),
        el.getAttribute('aria-labelledby'),
      ].filter(Boolean) as string[];
      for (const id of refs) {
        expect(ids.has(id), `dangling id "${id}" referenced by <${el.tagName.toLowerCase()}>`).toBe(true);
      }
    }
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [
        DcfFolderInputComponent,
        TranslateModule.forRoot({ parser: { provide: TranslateParser, useClass: I18nParser } }),
      ],
    }).compileComponents();
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', libEn, true);
    translate.setTranslation('pt', libPt, true);
    await firstValueFrom(translate.use('en'));
    fixture = TestBed.createComponent(DcfFolderInputComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'folder');
    fixture.detectChanges();
  });

  afterEach(() => {
    Reflect.deleteProperty(window, 'showDirectoryPicker');
    document.documentElement.classList.remove('dcf-palette-dark');
    vi.restoreAllMocks();
  });

  describe('field basics', () => {
    it('creates and renders a text input', () => {
      expect(component).toBeTruthy();
      expect(input()).toBeTruthy();
      expect(input().id).toBe(component.inputId());
      expect(input().getAttribute('role')).toBeNull();
    });

    it('forwards required to the inner input as aria-required without a native required attribute', () => {
      expect(input().hasAttribute('aria-required')).toBe(false);
      fixture.componentRef.setInput('required', true);
      fixture.componentRef.setInput('value', '/projects/atlas');
      fixture.detectChanges();
      expect(input().getAttribute('aria-required')).toBe('true');
      expect(input().hasAttribute('required')).toBe(false);
      fixture.componentRef.setInput('required', false);
      fixture.detectChanges();
      expect(input().hasAttribute('aria-required')).toBe(false);
    });

    it('renders the label linked to the input', () => {
      fixture.componentRef.setInput('label', 'Folder');
      fixture.detectChanges();
      const label = q('ngx-decaf-label');
      expect(label?.textContent).toContain('Folder');
      expect(q('ngx-decaf-label label')?.getAttribute('for')).toBe(component.inputId());
    });

    it('labels the input with a translated sr-only label when it has no label', () => {
      const labels = qa('ngx-decaf-label');
      expect(labels).toHaveLength(1);
      expect(labels[0].textContent).toContain('Folder path');
      expect(q('ngx-decaf-label label')?.getAttribute('for')).toBe(component.inputId());
      expect(input().getAttribute('aria-label')).toBeNull();
      fixture.componentRef.setInput('label', 'Folder');
      fixture.detectChanges();
      expect(qa('ngx-decaf-label')).toHaveLength(1);
      expect(q('ngx-decaf-label')?.textContent).toContain('Folder');
      expect(q('ngx-decaf-label')?.classList.contains('sr-only')).toBe(false);
    });

    it('uses the kitchen-sink input for the path field with the kit size, border and state classes', () => {
      expect(input().closest('ngx-decaf-input')).toBeTruthy();
      for (const token of inputFieldTheme.size.default.split(' ').filter(Boolean)) {
        expect(input().classList.contains(token), token).toBe(true);
      }
      expect(input().classList.contains('border')).toBe(true);
      expect(input().classList.contains('rounded-lg')).toBe(true);
      expect(input().classList.contains('px-4')).toBe(true);
      fixture.componentRef.setInput('disabled', true);
      fixture.detectChanges();
      expect(input().disabled).toBe(true);
      expect(input().classList.contains('bg-gray-100')).toBe(true);
      fixture.componentRef.setInput('disabled', false);
      fixture.componentRef.setInput('error', true);
      fixture.detectChanges();
      expect(input().classList.contains('border-error-500')).toBe(true);
      expect(input().getAttribute('aria-invalid')).toBe('true');
    });

    it('places the folder strip, the text field and the chevron in DOM order', () => {
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler(),
        [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => null,
      });
      const pickHost = q('[data-folder-pick]')!;
      const field = q('[data-folder-text]')!;
      const actions = q('[data-folder-actions]')!;
      const toggleHost = q('[data-folder-toggle]')!;
      expect(pickHost).toBeTruthy();
      expect(pickHost.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(field.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(actions.contains(toggleHost)).toBe(true);
      expect(actions.contains(pickHost)).toBe(false);
      for (const token of folderInputTheme.pickHost.split(' ').filter(Boolean)) {
        expect(pickHost.classList.contains(token), token).toBe(true);
      }
      const pickButton = pickHost.querySelector('button')!;
      for (const token of folderInputTheme.pickButton.split(' ').filter(Boolean)) {
        expect(pickButton.classList.contains(token), token).toBe(true);
      }
      expect(pickButton.classList.contains('h-full')).toBe(true);
      expect(pickButton.classList.contains('w-full')).toBe(true);
      expect(actions.classList.contains('absolute')).toBe(true);
      expect(actions.classList.contains('right-3')).toBe(true);
      expect(actions.classList.contains('top-1/2')).toBe(true);
      expect(actions.classList.contains('-translate-y-1/2')).toBe(true);
      expect(Array.from(actions.querySelectorAll('ngx-decaf-button'))).toHaveLength(1);
      expect(toggleHost.classList.contains('flex')).toBe(true);
      expect(toggleHost.querySelector('button')?.classList.contains('flex')).toBe(true);
    });

    it('reserves the start and end padding of the kit input for the buttons that show', () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      expect(input().classList.contains(folderInputTheme.controlPick)).toBe(false);
      expect(input().classList.contains(folderInputTheme.controlOneAction)).toBe(true);
      setHandlers({ [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => null });
      expect(input().classList.contains(folderInputTheme.controlPick)).toBe(true);
      expect(input().classList.contains(folderInputTheme.controlOneAction)).toBe(false);
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler(),
        [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => null,
      });
      expect(input().classList.contains(folderInputTheme.controlPick)).toBe(true);
      expect(input().classList.contains(folderInputTheme.controlOneAction)).toBe(true);
      fixture.componentRef.setInput('browse', false);
      fixture.detectChanges();
      expect(input().classList.contains(folderInputTheme.controlPick)).toBe(false);
      expect(input().classList.contains(folderInputTheme.controlOneAction)).toBe(false);
    });

    it('draws no strip when showPick is false', () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      expect(q('[data-folder-pick]')).toBeNull();
      expect(input().classList.contains(folderInputTheme.controlPick)).toBe(false);
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler(),
        [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => null,
      });
      expect(q('[data-folder-pick]')).toBeTruthy();
      fixture.componentRef.setInput('browse', false);
      fixture.detectChanges();
      expect(q('[data-folder-pick]')).toBeNull();
      expect(input().classList.contains(folderInputTheme.controlPick)).toBe(false);
    });

    it('draws neither button without handlers and without a browser chooser', () => {
      expect(toggle()).toBeNull();
      expect(pick()).toBeNull();
    });

    it('turns both buttons off with browse=false', () => {
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler(),
        [FOLDER_INPUT_PICK_FOLDER_HANDLER]: vi.fn(() => null),
      });
      expect(toggle()).toBeTruthy();
      expect(pick()).toBeTruthy();
      fixture.componentRef.setInput('browse', false);
      fixture.detectChanges();
      expect(toggle()).toBeNull();
      expect(pick()).toBeNull();
      expect(panel()).toBeNull();
    });

    it('emits inputEvent on typing and changeEvent on change, updating the value model', () => {
      const inputs: unknown[] = [];
      const changes: unknown[] = [];
      component.inputEvent.subscribe((detail) => inputs.push(detail.value));
      component.changeEvent.subscribe((detail) => changes.push(detail.value));
      type(input(), '/home/ana');
      expect(component.value()).toBe('/home/ana');
      expect(inputs).toEqual(['/home/ana']);
      input().dispatchEvent(new Event('change', { bubbles: true }));
      fixture.detectChanges();
      expect(changes).toEqual(['/home/ana']);
      expect(input().value).toBe('/home/ana');
    });

    it('writes the bound form control and follows its value changes', async () => {
      const control = new FormControl('/home');
      fixture.componentRef.setInput('formControl', control);
      fixture.detectChanges();
      await flush();
      expect(input().value).toBe('/home');
      type(input(), '/home/ana');
      expect(control.value).toBe('/home/ana');
      expect(control.dirty).toBe(true);
      control.setValue('/etc');
      fixture.detectChanges();
      await flush();
      expect(input().value).toBe('/etc');
    });

    it('resolves the control from its form group by name', async () => {
      const control = new FormControl('');
      const group = new FormGroup({ folder: control });
      fixture.componentRef.setInput('formGroup', group);
      fixture.detectChanges();
      await flush();
      type(input(), '/home');
      expect(control.value).toBe('/home');
      expect(control.dirty).toBe(true);
    });

    it('marks the bound control touched on blur and forwards focus and blur events', () => {
      const control = new FormControl('');
      fixture.componentRef.setInput('formControl', control);
      fixture.componentRef.setInput('formGroup', new FormGroup({ folder: control }));
      fixture.detectChanges();
      let blurred = 0;
      let focused = 0;
      component.blurEvent.subscribe(() => (blurred += 1));
      component.focusEvent.subscribe(() => (focused += 1));
      input().dispatchEvent(new Event('focus'));
      input().dispatchEvent(new Event('blur'));
      fixture.detectChanges();
      expect(focused).toBe(1);
      expect(blurred).toBe(1);
      expect(control.touched).toBe(true);
    });

    it('renders the read-only branch for readonly, READ and DELETE', () => {
      fixture.componentRef.setInput('label', 'Folder');
      fixture.componentRef.setInput('value', '/home/ana');
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expect(input()).toBeNull();
      expect(fixture.nativeElement.textContent).toContain('/home/ana');
      fixture.componentRef.setInput('readonly', false);
      fixture.componentRef.setInput('operation', 'read');
      fixture.detectChanges();
      expect(input()).toBeNull();
      fixture.componentRef.setInput('operation', 'delete');
      fixture.detectChanges();
      expect(input()).toBeNull();
    });
  });

  describe('buttons availability', () => {
    it('draws the chevron only with a listFolders handler and announces the expanded state', async () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      expect(pick()).toBeNull();
      expect(toggle()?.getAttribute('aria-label')).toBe('Browse folders');
      expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
      expect(toggle()?.getAttribute('aria-controls')).toBeNull();
      await openTree('/');
      expect(toggle()?.getAttribute('aria-expanded')).toBe('true');
      expect(toggle()?.getAttribute('aria-controls')).toBe(panel()?.id);
      expect(panel()?.getAttribute('role')).toBe('region');
      expect(panel()?.getAttribute('aria-label')).toBe('Folders');
    });

    it('draws the chooser button only with a pickFolder handler', () => {
      setHandlers({ [FOLDER_INPUT_PICK_FOLDER_HANDLER]: vi.fn(() => null) });
      expect(pick()?.getAttribute('aria-label')).toBe('Choose folder');
      expect(toggle()).toBeNull();
    });
  });

  describe('folder chooser (pickFolder)', () => {
    it('uses the browser folder chooser by default when the window has one', async () => {
      const handle = { name: 'Docs' } as FileSystemDirectoryHandle;
      const chooser = vi.fn(() => Promise.resolve(handle));
      Object.defineProperty(window, 'showDirectoryPicker', { configurable: true, value: chooser });
      mount();
      expect(pick()).toBeTruthy();
      const changes: string[] = [];
      const chosen: IFolderInputFolder[] = [];
      component.changeEvent.subscribe((detail) => changes.push(String(detail.value)));
      component.folderChosenEvent.subscribe((folder) => chosen.push(folder));
      type(input(), '/home/ana');
      click(pick());
      await flush();
      expect(chooser).toHaveBeenCalledWith({ mode: 'read' });
      expect(component.value()).toBe('Docs');
      expect(input().value).toBe('Docs');
      expect(changes).toEqual(['Docs']);
      expect(chosen).toEqual([{ name: 'Docs', path: undefined, handle }]);
    });

    it('treats a cancelled browser chooser as no change and no error', async () => {
      const abort = new DOMException('Aborted', 'AbortError');
      Object.defineProperty(window, 'showDirectoryPicker', {
        configurable: true,
        value: vi.fn(() => Promise.reject(abort)),
      });
      mount();
      type(input(), '/home/ana');
      click(pick());
      await flush();
      expect(component.value()).toBe('/home/ana');
      expect(q('[role="alert"]')).toBeNull();
      expect(component.handlerError()).toBeNull();
      expect(pick()?.disabled).toBe(false);
    });

    it('runs a registered pickFolder handler with the present value and applies a path answer', async () => {
      const handler = vi.fn(() => '/home/ana');
      setHandlers({ [FOLDER_INPUT_PICK_FOLDER_HANDLER]: handler });
      type(input(), '/home');
      const chosen: IFolderInputFolder[] = [];
      component.folderChosenEvent.subscribe((folder) => chosen.push(folder));
      click(pick());
      await flush();
      expect(handler).toHaveBeenCalledWith('/home');
      expect(component.value()).toBe('/home/ana');
      expect(chosen).toEqual([{ name: 'ana', path: '/home/ana', handle: undefined }]);
    });

    it('accepts an answer with name, path and handle', async () => {
      const handle = { name: 'Projects' } as FileSystemDirectoryHandle;
      setHandlers({
        [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => ({ name: 'Projects', path: '/work/projects', handle }),
      });
      const chosen: IFolderInputFolder[] = [];
      component.folderChosenEvent.subscribe((folder) => chosen.push(folder));
      click(pick());
      await flush();
      expect(component.value()).toBe('/work/projects');
      expect(chosen).toEqual([{ name: 'Projects', path: '/work/projects', handle }]);
    });

    it('keeps the value when the handler answers null (cancel is not an error)', async () => {
      setHandlers({ [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => null });
      type(input(), '/home');
      click(pick());
      await flush();
      expect(component.value()).toBe('/home');
      expect(q('[role="alert"]')).toBeNull();
      expect(pick()?.disabled).toBe(false);
    });

    it('shows a failing handler message, keeps what was typed and leaves the button working', async () => {
      const handler = vi
        .fn<FolderInputPickFolderHandler>()
        .mockRejectedValueOnce(new Error('No access to the disk'))
        .mockResolvedValueOnce('/home/ana');
      setHandlers({ [FOLDER_INPUT_PICK_FOLDER_HANDLER]: handler });
      type(input(), '/home/typed');
      click(pick());
      await flush();
      const alert = q('[role="alert"]');
      expect(alert?.textContent).toContain('No access to the disk');
      expect(component.value()).toBe('/home/typed');
      expect(input().getAttribute('aria-invalid')).toBeNull();
      expect(input().getAttribute('aria-describedby')).toContain(alert?.id);
      expect(pick()?.disabled).toBe(false);
      click(pick());
      await flush();
      expect(component.value()).toBe('/home/ana');
      expect(q('[role="alert"]')).toBeNull();
    });

    it('drops a chooser answer after destroy', async () => {
      const pending = deferred<IFolderInputFolder | null>();
      setHandlers({ [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => pending.promise });
      const chosen: IFolderInputFolder[] = [];
      component.folderChosenEvent.subscribe((folder) => chosen.push(folder));
      click(pick());
      fixture.destroy();
      pending.resolve({ name: 'Late', path: '/late' });
      await Promise.resolve();
      expect(component.value()).toBeUndefined();
      expect(chosen).toEqual([]);
    });

    it('pickFolderFromBrowser answers null when the window has no chooser', async () => {
      await expect(pickFolderFromBrowser()).resolves.toBeNull();
    });
  });

  describe('folder tree', () => {
    it('lists the startPath when the tree opens and calls the handler with it', async () => {
      const pending = deferred<IFolderInputListing>();
      const handler = vi.fn<FolderInputListFoldersHandler>(() => pending.promise);
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      fixture.componentRef.setInput('value', '/etc');
      fixture.componentRef.setInput('startPath', '/home');
      fixture.detectChanges();
      click(toggle());
      expect(handler).toHaveBeenCalledWith('/home');
      expect(component.loading()).toBe(true);
      expect(q('[aria-busy="true"]')).toBeTruthy();
      expect(q('[data-folder-panel] [role="status"]')?.textContent).toContain('Loading folders');
      pending.resolve(defaultListing('/home'));
      await flush();
      expect(component.loading()).toBe(false);
      expect(q('[aria-busy]')).toBeNull();
      expect(rows()).toHaveLength(2);
    });

    it('falls back to the typed value, then to the handler default, when there is no startPath', async () => {
      const handler = listHandler();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      fixture.componentRef.setInput('value', '/home');
      fixture.detectChanges();
      click(toggle());
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/home');
      click(toggle());
      fixture.componentRef.setInput('value', '');
      fixture.detectChanges();
      click(toggle());
      await flush();
      expect(handler).toHaveBeenLastCalledWith();
    });

    it('renders the rows with name, badge and icon', async () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      await openTree('/home');
      expect(rows()).toHaveLength(2);
      expect(rowName(0).textContent).toContain('ana');
      expect(rowName(0).textContent).toContain('Git');
      expect(rowName(1).textContent).toContain('bob');
      const use = rowName(0).querySelector('use')?.getAttribute('href') ?? '';
      expect(use).toContain('#tabler-folder-code');
      expect(rowName(1).querySelector('use')?.getAttribute('href')).toContain('#tabler-folder');
    });

    it('renders the clickable path on top with the current folder as plain text', async () => {
      const handler = listHandler();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      await openTree('/home/ana');
      const nav = q('[data-folder-panel] nav');
      expect(nav?.getAttribute('aria-label')).toBe('Path');
      expect(qa('[data-folder-crumb] button').map((el) => el.textContent?.trim())).toEqual(['/', 'home']);
      const current = q('[aria-current="location"]');
      expect(current?.textContent?.trim()).toBe('ana');
      click(qa('[data-folder-crumb] button')[1]);
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/home');
      expect(qa('[data-folder-crumb] button').map((el) => el.textContent?.trim())).toEqual(['/']);
    });

    it('enters a folder from its chevron row, keeps the panel open and enables the up row', async () => {
      const handler = listHandler();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      await openTree('/');
      expect(upButton().disabled).toBe(true);
      expect(rowEnter(0).getAttribute('aria-label')).toBe('Open home');
      click(rowEnter(0));
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/home');
      expect(rows()).toHaveLength(2);
      expect(rowName(0).textContent).toContain('ana');
      expect(upButton().disabled).toBe(false);
      expect(panel()).toBeTruthy();
      expect(document.activeElement).toBe(rowName(0));
    });

    it('goes up one folder and stops at the root', async () => {
      const handler = listHandler();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      await openTree('/home/ana');
      click(upButton());
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/home');
      click(upButton());
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/');
      expect(upButton().disabled).toBe(true);
    });

    it('resolves the up row from the declared parent and shows a truncated note', async () => {
      const handler = listHandler(() => ({
        path: '/home',
        folders: [row('/home/ana', 'ana')],
        parent: '/',
        truncated: true,
      }));
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      await openTree('/home');
      expect(upButton().disabled).toBe(false);
      expect(panel()?.textContent).toContain('Showing the first 1 folders');
      click(upButton());
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/');
    });

    it('shows the empty state for a folder without children', async () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      await openTree('/home/ana/projects');
      expect(rows()).toHaveLength(0);
      expect(panel()?.textContent).toContain('No folders here');
      expect(useButton().disabled).toBe(false);
    });

    it('chooses a folder by its name, emits the chosen event, closes and refocuses the input', async () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      await openTree('/home');
      const changes: string[] = [];
      const chosen: IFolderInputFolder[] = [];
      component.changeEvent.subscribe((detail) => changes.push(String(detail.value)));
      component.folderChosenEvent.subscribe((folder) => chosen.push(folder));
      click(rowName(0));
      await flush();
      expect(component.value()).toBe('/home/ana');
      expect(changes).toEqual(['/home/ana']);
      expect(chosen).toEqual([{ name: 'ana', path: '/home/ana' }]);
      expect(panel()).toBeNull();
      expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
      expect(live().textContent).toContain('Folder chosen: ana');
      expect(document.activeElement).toBe(input());
    });

    it('chooses the folder being listed with "Use this folder"', async () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      await openTree('/home/ana');
      const chosen: IFolderInputFolder[] = [];
      component.folderChosenEvent.subscribe((folder) => chosen.push(folder));
      click(useButton());
      await flush();
      expect(component.value()).toBe('/home/ana');
      expect(chosen).toEqual([{ name: 'ana', path: '/home/ana' }]);
      expect(panel()).toBeNull();
      expect(document.activeElement).toBe(input());
    });

    it('shows the handler message under the field and an error state with retry when listing fails', async () => {
      const handler = vi
        .fn<FolderInputListFoldersHandler>()
        .mockRejectedValueOnce(new Error('Server unavailable'))
        .mockImplementation((path) => Promise.resolve(defaultListing(path)));
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      type(input(), '/home');
      click(toggle());
      await flush();
      const alert = q('[role="alert"]');
      expect(alert?.textContent).toContain('Server unavailable');
      expect(input().getAttribute('aria-invalid')).toBeNull();
      expect(input().getAttribute('aria-describedby')).toContain(alert?.id);
      expect(component.value()).toBe('/home');
      expect(panel()?.textContent).toContain('Server unavailable');
      expect(rows()).toHaveLength(0);
      expect(useButton().disabled).toBe(true);
      expect(retryButton()).toBeTruthy();
      click(retryButton());
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/home');
      expect(q('[role="alert"]')).toBeNull();
      expect(rows()).toHaveLength(2);
    });

    it('drops a late listing answer after the tree closed and a newer listing started', async () => {
      const first = deferred<IFolderInputListing>();
      const second = deferred<IFolderInputListing>();
      const handler = vi
        .fn<FolderInputListFoldersHandler>()
        .mockReturnValueOnce(first.promise)
        .mockReturnValueOnce(second.promise);
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      click(toggle());
      click(toggle());
      click(toggle());
      expect(handler).toHaveBeenCalledTimes(2);
      first.resolve({ path: '/etc', folders: [row('/etc/hosts', 'hosts')] });
      await flush();
      expect(rows()).toHaveLength(0);
      second.resolve({ path: '/home', folders: [row('/home/ana', 'ana')] });
      await flush();
      expect(rows()).toHaveLength(1);
      expect(rowName(0).textContent).toContain('ana');
    });

    it('drops a late listing answer after destroy', async () => {
      const pending = deferred<IFolderInputListing>();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: () => pending.promise });
      click(toggle());
      fixture.destroy();
      pending.resolve({ path: '/home', folders: [row('/home/ana', 'ana')] });
      await pending.promise;
      expect(component.folders()).toEqual([]);
      expect(component.listedPath()).toBe('');
      expect(component.handlerError()).toBeNull();
    });

    it('handles Windows and UNC paths in the path bar and up row', async () => {
      const windows: Record<string, IFolderInputEntry[]> = {
        'C:\\Users\\Ana': [row('C:\\Users\\Ana\\Loja', 'Loja')],
        'C:\\Users': [row('C:\\Users\\Ana', 'Ana')],
      };
      const handler = vi.fn<FolderInputListFoldersHandler>((path) =>
        Promise.resolve({ path: path ?? 'C:\\Users\\Ana', folders: windows[path ?? ''] ?? [] })
      );
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      await openTree('C:\\Users\\Ana');
      expect(qa('[data-folder-crumb] button').map((el) => el.textContent?.trim())).toEqual(['C:\\', 'Users']);
      expect(qa('[data-folder-panel] nav span[aria-hidden="true"]').map((el) => el.textContent?.trim())).toEqual([
        '\\',
      ]);
      expect(q('[aria-current="location"]')?.textContent?.trim()).toBe('Ana');
      click(upButton());
      await flush();
      expect(handler).toHaveBeenLastCalledWith('C:\\Users');
      const unc = vi.fn<FolderInputListFoldersHandler>((path) =>
        Promise.resolve({ path: path ?? '\\\\server\\share\\docs', folders: [] })
      );
      click(toggle());
      fixture.componentRef.setInput('handlers', { [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: unc });
      fixture.componentRef.setInput('startPath', '\\\\server\\share\\docs');
      fixture.detectChanges();
      click(toggle());
      await flush();
      expect(qa('[data-folder-crumb] button').map((el) => el.textContent?.trim())).toEqual(['\\\\server\\share\\']);
      expect(q('[aria-current="location"]')?.textContent?.trim()).toBe('docs');
    });
  });

  describe('rootPath', () => {
    it('cuts the path steps at rootPath and stops the up row there', async () => {
      const handler = listHandler();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      fixture.componentRef.setInput('rootPath', '/home');
      fixture.detectChanges();
      await openTree('/home/ana');
      expect(qa('[data-folder-crumb] button').map((el) => el.textContent?.trim())).toEqual(['home']);
      click(upButton());
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/home');
      expect(upButton().disabled).toBe(true);
    });

    it('clamps a declared parent above rootPath to rootPath', async () => {
      const handler = listHandler(() => ({
        path: '/home/ana',
        folders: [],
        parent: '/',
      }));
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      fixture.componentRef.setInput('rootPath', '/home');
      fixture.detectChanges();
      await openTree('/home/ana');
      click(upButton());
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/home');
    });

    it('disables the up row when the listing started outside rootPath', async () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      fixture.componentRef.setInput('rootPath', '/home');
      fixture.detectChanges();
      await openTree('/etc');
      expect(upButton().disabled).toBe(true);
      expect(qa('[data-folder-crumb] button').map((el) => el.textContent?.trim())).toEqual(['/']);
    });
  });

  describe('new folder', () => {
    const createListing = () => {
      const tree: Record<string, IFolderInputEntry[]> = { '/home': [row('/home/ana', 'ana')] };
      const list = vi.fn<FolderInputListFoldersHandler>((path) =>
        Promise.resolve({ path: path ?? '/', folders: tree[path ?? '/'] ?? [] })
      );
      const create = vi.fn<FolderInputCreateFolderHandler>((parent, name) => {
        const entry = row(`${parent}/${name}`, name);
        tree[parent] = [...(tree[parent] ?? []), entry];
        return Promise.resolve(entry);
      });
      return { list, create };
    };

    it('uses the small kit input for the new folder name', async () => {
      const { list, create } = createListing();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: list, [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: create });
      await openTree('/home');
      click(newButton());
      await flush();
      const host = q('[data-folder-new-name]');
      const native = newNameInput();
      expect(host?.tagName.toLowerCase()).toBe('ngx-decaf-input');
      expect(native?.closest('ngx-decaf-input')).toBeTruthy();
      expect(native?.id).toBe(component.newFolderInputId());
      expect(native?.classList.contains('h-[calc(var(--dcf-control-height)-0.5rem)]')).toBe(true);
      expect(native?.classList.contains('border')).toBe(true);
      expect(native?.classList.contains('rounded-lg')).toBe(true);
      for (const token of folderInputTheme.createHost.split(' ').filter(Boolean)) {
        expect(host?.classList.contains(token), token).toBe(true);
      }
    });

    it('offers "New folder" only with a createFolder handler and newFolder on', async () => {
      const { list } = createListing();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: list });
      await openTree('/home');
      expect(newButton()).toBeNull();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: list, [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: vi.fn() });
      expect(newButton()).toBeTruthy();
      fixture.componentRef.setInput('newFolder', false);
      fixture.detectChanges();
      expect(newButton()).toBeNull();
    });

    it('creates a folder inline, reloads the listing and announces it', async () => {
      const { list, create } = createListing();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: list, [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: create });
      await openTree('/home');
      click(newButton());
      await flush();
      const nameInput = newNameInput();
      expect(nameInput).toBeTruthy();
      expect(document.activeElement).toBe(nameInput);
      type(nameInput!, 'docs');
      click(createButton());
      await flush();
      expect(create).toHaveBeenCalledWith('/home', 'docs');
      expect(newNameInput()).toBeNull();
      expect(list).toHaveBeenLastCalledWith('/home');
      expect(rows()).toHaveLength(2);
      expect(rowName(1).textContent).toContain('docs');
      expect(live().textContent).toContain('Folder created: docs');
      expect(document.activeElement).toBe(rowName(1));
    });

    it('creates the folder on Enter in the name input', async () => {
      const { list, create } = createListing();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: list, [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: create });
      await openTree('/home');
      click(newButton());
      await flush();
      type(newNameInput()!, 'docs');
      key(newNameInput()!, 'Enter');
      await flush();
      expect(create).toHaveBeenCalledWith('/home', 'docs');
    });

    it('keeps the typed name and shows the message when creation fails', async () => {
      const { list } = createListing();
      const create = vi
        .fn<FolderInputCreateFolderHandler>()
        .mockRejectedValueOnce(new Error('Already exists'))
        .mockResolvedValueOnce(row('/home/docs', 'docs'));
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: list, [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: create });
      await openTree('/home');
      click(newButton());
      await flush();
      type(newNameInput()!, 'docs');
      click(createButton());
      await flush();
      const alert = q('[role="alert"]');
      expect(alert?.textContent).toContain('Already exists');
      expect(newNameInput()?.value).toBe('docs');
      expect(createButton()?.disabled).toBe(false);
      click(createButton());
      await flush();
      expect(create).toHaveBeenCalledTimes(2);
      expect(q('[role="alert"]')).toBeNull();
    });

    it('cancels the inline row and refocuses "New folder"', async () => {
      const { list, create } = createListing();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: list, [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: create });
      await openTree('/home');
      click(newButton());
      await flush();
      type(newNameInput()!, 'docs');
      click(cancelButton());
      await flush();
      expect(newNameInput()).toBeNull();
      expect(document.activeElement).toBe(newButton());
      expect(create).not.toHaveBeenCalled();
    });

    it('drops a create answer when another folder was opened meanwhile', async () => {
      const { list } = createListing();
      const pending = deferred<IFolderInputEntry>();
      const create = vi.fn<FolderInputCreateFolderHandler>(() => pending.promise);
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: list, [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: create });
      await openTree('/home');
      click(newButton());
      await flush();
      type(newNameInput()!, 'docs');
      click(createButton());
      click(upButton());
      await flush();
      pending.resolve(row('/home/docs', 'docs'));
      await flush();
      expect(live().textContent).not.toContain('Folder created');
      expect(newNameInput()?.value).toBe('docs');
    });
  });

  describe('keyboard and accessibility', () => {
    it('moves between rows with arrows, Home and End, and wraps', async () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      await openTree('/home');
      expect(document.activeElement).toBe(rowName(0));
      key(rowName(0), 'ArrowDown');
      expect(document.activeElement).toBe(rowName(1));
      key(rowName(1), 'ArrowDown');
      expect(document.activeElement).toBe(rowName(0));
      key(rowName(0), 'ArrowUp');
      expect(document.activeElement).toBe(rowName(1));
      key(rowName(1), 'Home');
      expect(document.activeElement).toBe(rowName(0));
      key(rowName(0), 'End');
      expect(document.activeElement).toBe(rowName(1));
    });

    it('chooses with Enter, enters with ArrowRight and goes up with ArrowLeft', async () => {
      const handler = listHandler();
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: handler });
      await openTree('/home');
      key(rowName(0), 'ArrowRight');
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/home/ana');
      expect(rows()).toHaveLength(1);
      expect(document.activeElement).toBe(rowName(0));
      key(rowName(0), 'ArrowLeft');
      await flush();
      expect(handler).toHaveBeenLastCalledWith('/home');
      key(rowName(0), 'Enter');
      await flush();
      expect(component.value()).toBe('/home/ana');
      expect(panel()).toBeNull();
    });

    it('leaves arrows alone while typing in the text input', async () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      await openTree('/home');
      input().focus();
      key(input(), 'ArrowDown');
      expect(document.activeElement).toBe(input());
    });

    it('closes the tree on Escape and returns focus to the chevron', async () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      await openTree('/home');
      key(rowName(0), 'Escape');
      await flush();
      expect(panel()).toBeNull();
      expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(toggle());
      key(input(), 'Escape');
      expect(panel()).toBeNull();
    });

    it('names every icon button and every row control', async () => {
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler(),
        [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => null,
        [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: vi.fn(),
      });
      await openTree('/home');
      expect(toggle()?.getAttribute('aria-label')).toBe('Browse folders');
      expect(pick()?.getAttribute('aria-label')).toBe('Choose folder');
      expect(rowEnter(0).getAttribute('aria-label')).toBe('Open ana');
      expect(rowName(0).textContent).toContain('ana');
      expect(useButton().textContent?.trim()).toBe('Use this folder');
      expect(newButton()?.textContent?.trim()).toBe('New folder');
      expect(q('[data-folder-panel]')?.getAttribute('aria-label')).toBe('Folders');
    });

    it('keeps a polite live region and announces chosen and created folders', async () => {
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler() });
      expect(live().getAttribute('role')).toBe('status');
      expect(live().getAttribute('aria-live')).toBe('polite');
      expect(component.announcement()).toBe('');
      await openTree('/home');
      click(rowName(0));
      await flush();
      expect(component.announcement()).toBe('Folder chosen: ana');
      expect(live().textContent?.trim()).toBe('Folder chosen: ana');
    });

    it('shows validation error and helper together and describes the input with both ids', async () => {
      const control = new FormControl('', (c) =>
        c.value ? null : { required: { key: 'required', message: 'Required' } }
      );
      fixture.componentRef.setInput('formControl', control);
      fixture.componentRef.setInput('hint', 'Pick a folder');
      fixture.detectChanges();
      await flush();
      control.markAsTouched();
      control.updateValueAndValidity();
      fixture.detectChanges();
      await flush();
      const error = q('[role="alert"]');
      const helper = q(`[id="${component.helperDomId()}"]`);
      expect(error).toBeTruthy();
      expect(error?.id).toBe(component.errorDomId());
      expect(helper?.textContent).toContain('Pick a folder');
      expect(input().getAttribute('aria-invalid')).toBe('true');
      const described = (input().getAttribute('aria-describedby') ?? '').split(' ');
      expect(described).toContain(component.errorDomId());
      expect(described).toContain(component.helperDomId());
      expectNoDanglingIds();
    });

    it('never points for or aria-describedby at a missing id in every state', async () => {
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler(),
        [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => null,
        [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: vi.fn(),
      });
      fixture.componentRef.setInput('label', 'Folder');
      fixture.componentRef.setInput('hint', 'Helper');
      fixture.detectChanges();
      expectNoDanglingIds();
      await openTree('/home');
      expectNoDanglingIds();
      click(newButton());
      await flush();
      expectNoDanglingIds();
    });

    it('passes axe in the closed and open states in light and dark', async () => {
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler(),
        [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => null,
        [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: vi.fn(),
      });
      fixture.componentRef.setInput('label', 'Folder');
      fixture.componentRef.setInput('required', true);
      fixture.detectChanges();
      const run = async (): Promise<void> => {
        const host = fixture.nativeElement as HTMLElement;
        const attached = !document.body.contains(host);
        if (attached) document.body.appendChild(host);
        try {
          const results = await axe.run(host, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
            rules: { 'color-contrast': { enabled: false } },
          });
          expect(
            results.violations
              .filter((violation) => violation.impact === 'serious' || violation.impact === 'critical')
              .map((violation) => ({ id: violation.id, nodes: violation.nodes.map((node) => node.target) }))
          ).toEqual([]);
        } finally {
          if (attached) host.remove();
        }
      };
      await run();
      await openTree('/home');
      await run();
      document.documentElement.classList.add('dcf-palette-dark');
      fixture.detectChanges();
      await run();
      click(rowEnter(0));
      await flush();
      await run();
    }, 120000);
  });

  describe('theme contract', () => {
    const expectSlot = (classes: string, label: string): void => {
      const tokens = classes.split(' ').filter(Boolean);
      const all = [fixture.nativeElement as HTMLElement, ...qa('*')];
      const found = all.some((element) => tokens.every((token) => element.classList.contains(token)));
      expect(found, `slot ${label}: ${classes}`).toBe(true);
    };

    it('renders every field slot through the DOM', async () => {
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler(),
        [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => null,
      });
      fixture.componentRef.setInput('value', '/home');
      fixture.detectChanges();
      expectSlot(folderInputTheme.root, 'root');
      expectSlot(folderInputTheme.inputWrap, 'inputWrap');
      expectSlot(folderInputTheme.pickHost, 'pickHost');
      expectSlot(folderInputTheme.pickButton, 'pickButton');
      expectSlot(folderInputTheme.controlPick, 'controlPick');
      expectSlot(folderInputTheme.controlOneAction, 'controlOneAction');
      expectSlot(folderInputTheme.actions, 'actions');
      expectSlot(folderInputTheme.actionHost, 'actionHost');
      expectSlot(folderInputTheme.actionButton, 'actionButton');
      expectSlot(folderInputTheme.chevron, 'chevron');
      fixture.componentRef.setInput('hint', 'Hint');
      fixture.detectChanges();
      expectSlot(folderInputTheme.hint, 'hint');
      fixture.componentRef.setInput('readonly', true);
      fixture.detectChanges();
      expectSlot(folderInputTheme.readonlyGroup, 'readonlyGroup');
      expectSlot(folderInputTheme.readonlyText, 'readonlyText');
    });

    it('renders every panel slot through the DOM', async () => {
      const listing = (path?: string): IFolderInputListing => ({
        path: path ?? '/home',
        folders: [row('/home/ana', 'ana')],
        truncated: true,
      });
      const list = listHandler(listing);
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: list,
        [FOLDER_INPUT_CREATE_FOLDER_HANDLER]: () => Promise.resolve(row('/home/docs', 'docs')),
      });
      await openTree('/home/ana');
      expectSlot(folderInputTheme.chevron + ' ' + folderInputTheme.chevronOpen, 'chevronOpen');
      expectSlot(folderInputTheme.panel, 'panel');
      expectSlot(folderInputTheme.path, 'path');
      expectSlot(folderInputTheme.crumb, 'crumb');
      expectSlot(folderInputTheme.crumbLast, 'crumbLast');
      expectSlot(folderInputTheme.crumbSeparator, 'crumbSeparator');
      expectSlot(folderInputTheme.listWrap, 'listWrap');
      expectSlot(folderInputTheme.upHost, 'upHost');
      expectSlot(folderInputTheme.upRow, 'upRow');
      expectSlot(folderInputTheme.list, 'list');
      expectSlot(folderInputTheme.folderRow, 'folderRow');
      expectSlot(folderInputTheme.folderHost, 'folderHost');
      expectSlot(folderInputTheme.folderName, 'folderName');
      expectSlot(folderInputTheme.folderNameText, 'folderNameText');
      expectSlot(folderInputTheme.folderIcon, 'folderIcon');
      expectSlot(folderInputTheme.enterButton, 'enterButton');
      expectSlot(folderInputTheme.notice, 'notice');
      expectSlot(folderInputTheme.footer, 'footer');
      expectSlot(folderInputTheme.footerActions, 'footerActions');
      expectSlot(folderInputTheme.button, 'button');
      click(newButton());
      await flush();
      expectSlot(folderInputTheme.createRow, 'createRow');
      expectSlot(folderInputTheme.createHost, 'createHost');
      click(cancelButton());
      await flush();
      const empty = listHandler(() => ({ path: '/home', folders: [] }));
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: empty });
      click(toggle());
      click(toggle());
      await flush();
      expectSlot(folderInputTheme.state, 'state');
    });

    it('renders the loading, badge and handler error slots', async () => {
      const pending = deferred<IFolderInputListing>();
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: vi
          .fn<FolderInputListFoldersHandler>()
          .mockReturnValueOnce(pending.promise)
          .mockResolvedValueOnce({ path: '/home', folders: [row('/home/ana', 'ana')] }),
      });
      click(toggle());
      fixture.detectChanges();
      expectSlot(folderInputTheme.skeletonRow, 'skeletonRow');
      pending.resolve({ path: '/home', folders: [{ name: 'ana', path: '/home/ana', badge: 'Git' }] });
      await flush();
      await vi.waitFor(() => {
        fixture.detectChanges();
        expectSlot(folderInputTheme.folderBadge, 'folderBadge');
      });
      const failing = vi.fn<FolderInputListFoldersHandler>().mockRejectedValue(new Error('No listing'));
      setHandlers({ [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: failing });
      click(toggle());
      click(toggle());
      await flush();
      expectSlot(folderInputTheme.error, 'error');
      expectSlot(folderInputTheme.state, 'state');
    });

    it('keeps the deprecated skeletonIcon and skeletonBar slots feeding the skeleton classes', async () => {
      const pending = deferred<IFolderInputListing>();
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: vi
          .fn<FolderInputListFoldersHandler>()
          .mockReturnValueOnce(pending.promise),
      });
      fixture.componentRef.setInput('theme', {
        skeletonIcon: 'deprecated-icon-slot',
        skeletonBar: 'deprecated-bar-slot',
      });
      click(toggle());
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.deprecated-icon-slot')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('.deprecated-bar-slot')).toBeTruthy();
      pending.resolve({ path: '/home', folders: [] });
      await flush();
    });

    it('keeps one-level merge semantics and every slot override reaches the DOM', async () => {
      setHandlers({
        [FOLDER_INPUT_LIST_FOLDERS_HANDLER]: listHandler(() => ({
          path: '/home',
          folders: [row('/home/ana', 'ana')],
        })),
        [FOLDER_INPUT_PICK_FOLDER_HANDLER]: () => null,
      });
      await openTree('/home');
      fixture.componentRef.setInput('theme', { panel: 'theme-probe-panel' });
      fixture.detectChanges();
      const panelEl = fixture.nativeElement.querySelector('.theme-probe-panel') as HTMLElement | null;
      expect(panelEl).toBeTruthy();
      const pathEl = q('[data-folder-panel] nav');
      for (const token of folderInputTheme.path.split(' ').filter(Boolean)) {
        expect(pathEl?.classList.contains(token), token).toBe(true);
      }
      expectThemeOverrideRendered(fixture);
    });

    it('ships the same catalog keys in en and pt', () => {
      expect(Object.keys(libEn.component.folder_input).sort()).toEqual(
        Object.keys(libPt.component.folder_input).sort()
      );
      expect(libEn.component.folder_input.use).toBe('Use this folder');
      expect(libPt.component.folder_input.use).toBe('Usar esta pasta');
    });
  });
});
