/**
 * @module lib/components/form-elements/folder-input
 * @description Standalone folder path form element component.
 * @summary Exposes {@link DcfFolderInputComponent}, a folder path field extending
 * {@link DcfFormFieldDirective}: a text input with, inside its border, an optional folder chooser
 * icon button and an optional folder tree toggle, and the folder tree panel rendered in the flow
 * of the page under the field. It knows nothing of any server: the folder tree comes from the
 * `listFolders` handler, folder creation from `createFolder`, and the folder chooser from
 * `pickFolder` (or the browser folder chooser when no handler answers it).
 */
import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  HostListener,
  inject,
  Injector,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { afterNextRender } from '@angular/core';
import type { AbstractControl } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfFormFieldDirective } from '../../../directives/form-field/form-field.directive';
import type { InputChangeEventDetail, InputInputEventDetail } from '../../../directives/form-field/config';
import { Dynamic } from '../../../engine/decorators';
import { mergeTheme } from '../../../shared/helpers';
import { DcfButtonComponent } from '../../button/button.component';
import { DcfIconComponent } from '../../icon/icon.component';
import { DcfFieldErrorComponent } from '../error-message/error.component';
import { DcfInputFieldComponent } from '../input-field/input-field.component';
import { DcfLabelComponent } from '../label/label.component';
import {
  childFolder,
  folderName,
  folderRoot,
  folderSeparator,
  folderSteps,
  isInsideFolder,
  normalizeFolderPath,
  parentFolder,
} from './paths';
import type { FolderStep } from './paths';
import { FOLDER_INPUT_ICON_SIZE, folderInputTheme } from './theme';
import type { IFolderInputTheme } from './theme';

/**
 * @description Handler registry key of the folder listing callback
 * @summary Put a {@link FolderInputListFoldersHandler} under this key in the component `handlers`
 * registry (template `[handlers]`, `@uihandlers` or route `handlers`) to enable the folder tree.
 * No handler means no chevron button.
 * @const FOLDER_INPUT_LIST_FOLDERS_HANDLER
 * @type {string}
 * @memberOf module:lib/components/form-elements/folder-input
 */
export const FOLDER_INPUT_LIST_FOLDERS_HANDLER = 'listFolders';

/**
 * @description Handler registry key of the folder creation callback
 * @summary Put a {@link FolderInputCreateFolderHandler} under this key to enable the inline
 * "New folder" row at the bottom of the folder tree. No handler means no "New folder".
 * @const FOLDER_INPUT_CREATE_FOLDER_HANDLER
 * @type {string}
 * @memberOf module:lib/components/form-elements/folder-input
 */
export const FOLDER_INPUT_CREATE_FOLDER_HANDLER = 'createFolder';

/**
 * @description Handler registry key of the folder chooser callback
 * @summary Put a {@link FolderInputPickFolderHandler} under this key to replace the default
 * browser folder chooser ({@link pickFolderFromBrowser}). Without a handler and without a browser
 * chooser the open-folder button is not drawn.
 * @const FOLDER_INPUT_PICK_FOLDER_HANDLER
 * @type {string}
 * @memberOf module:lib/components/form-elements/folder-input
 */
export const FOLDER_INPUT_PICK_FOLDER_HANDLER = 'pickFolder';

/**
 * @description One folder row of a folder tree listing
 * @property {string} name - Folder name shown in the row.
 * @property {string} path - Path of the folder; choosing the row writes it into the field.
 * @property {string} [badge] - Optional short label shown beside the name.
 * @property {string} [icon] - Optional Tabler icon name shown before the name (default `folder`).
 * @interface IFolderInputEntry
 * @memberOf module:lib/components/form-elements/folder-input
 */
export interface IFolderInputEntry {
  /** Folder name shown in the row. */
  readonly name: string;
  /** Path of the folder; choosing the row writes it into the field. */
  readonly path: string;
  /** Optional short label shown beside the name. */
  readonly badge?: string;
  /** Optional Tabler icon name shown before the name (default `folder`). */
  readonly icon?: string;
}

/**
 * @description Answer of the `listFolders` handler
 * @property {string} path - Path of the listed folder.
 * @property {readonly IFolderInputEntry[]} folders - Child folders of the listed folder.
 * @property {string | null} [parent] - Parent path; `null` disables the up row, absent derives it from `path`.
 * @property {boolean} [truncated] - `true` when the server capped the folder list.
 * @interface IFolderInputListing
 * @memberOf module:lib/components/form-elements/folder-input
 */
export interface IFolderInputListing {
  /** Path of the listed folder. */
  readonly path: string;
  /** Child folders of the listed folder. */
  readonly folders: readonly IFolderInputEntry[];
  /** Parent path; `null` disables the up row, absent derives it from `path`. */
  readonly parent?: string | null;
  /** `true` when the server capped the folder list. */
  readonly truncated?: boolean;
}

/**
 * @description A chosen folder: name, optional path and optional directory handle
 * @property {string} name - Folder name; the field value when the folder has no path.
 * @property {string} [path] - Full path of the folder, when the chooser knows it.
 * @property {FileSystemDirectoryHandle} [handle] - Directory handle, when the chooser returns one.
 * @interface IFolderInputFolder
 * @memberOf module:lib/components/form-elements/folder-input
 */
export interface IFolderInputFolder {
  /** Folder name; the field value when the folder has no path. */
  readonly name: string;
  /** Full path of the folder, when the chooser knows it. */
  readonly path?: string;
  /** Directory handle, when the chooser returns one. */
  readonly handle?: FileSystemDirectoryHandle;
}

/**
 * @description Answer of the `pickFolder` handler
 * @summary A path string, a folder object, or `null`/`undefined` when the user cancelled.
 * @typedef {string | IFolderInputFolder | null | undefined} FolderInputPickAnswer
 * @memberOf module:lib/components/form-elements/folder-input
 */
export type FolderInputPickAnswer = string | IFolderInputFolder | null | undefined;

/**
 * @description Folder listing callback accepted through the `handlers` registry
 * @summary Called with the folder to list, or with no argument when the tree opens without a
 * start path and without a typed value. It may be async; a rejection shows its message under
 * the field.
 * @typedef {(path?: string) => IFolderInputListing | Promise<IFolderInputListing>} FolderInputListFoldersHandler
 * @memberOf module:lib/components/form-elements/folder-input
 */
export type FolderInputListFoldersHandler = (path?: string) => IFolderInputListing | Promise<IFolderInputListing>;

/**
 * @description Folder creation callback accepted through the `handlers` registry
 * @summary Called with the listed folder and the trimmed new folder name; answers the created folder.
 * @typedef {(parent: string, name: string) => IFolderInputEntry | Promise<IFolderInputEntry>} FolderInputCreateFolderHandler
 * @memberOf module:lib/components/form-elements/folder-input
 */
export type FolderInputCreateFolderHandler = (
  parent: string,
  name: string
) => IFolderInputEntry | Promise<IFolderInputEntry>;

/**
 * @description Folder chooser callback accepted through the `handlers` registry
 * @summary Called with the present value of the field; answers a path, a folder or `null` when
 * cancelled. Throwing an `AbortError` counts as cancel.
 * @typedef {(value: string) => FolderInputPickAnswer | Promise<FolderInputPickAnswer>} FolderInputPickFolderHandler
 * @memberOf module:lib/components/form-elements/folder-input
 */
export type FolderInputPickFolderHandler = (value: string) => FolderInputPickAnswer | Promise<FolderInputPickAnswer>;

/** A window that may expose the File System Access folder chooser. */
interface IFolderPickerWindow extends Window {
  showDirectoryPicker?: (options?: { mode?: 'read' | 'readwrite' }) => Promise<FileSystemDirectoryHandle>;
}

/** Browser folder chooser exposed by this window, when it has one. */
function browserFolderChooser(): IFolderPickerWindow['showDirectoryPicker'] | undefined {
  if (typeof window === 'undefined') return undefined;
  const picker = (window as IFolderPickerWindow).showDirectoryPicker;
  return typeof picker === 'function' ? picker : undefined;
}

/** Whether an error is the user cancelling a native chooser. */
function isAbortError(error: unknown): boolean {
  return !!error && typeof error === 'object' && (error as { name?: unknown }).name === 'AbortError';
}

/** Whether two paths point at the same folder. */
function sameFolder(a: string, b: string): boolean {
  return isInsideFolder(a, b) && isInsideFolder(b, a);
}

/**
 * @description Default `pickFolder` handler: the folder chooser of the browser
 * @summary Calls `window.showDirectoryPicker()` and answers the folder name with its directory
 * handle — a page never receives the full path. A cancelled chooser answers `null`; a browser
 * without the chooser answers `null`. Register a `pickFolder` handler to replace it.
 * @param {string} [_value=''] - Present value of the field; the browser chooser ignores it.
 * @return {Promise<IFolderInputFolder | null>} The chosen folder, or `null` when cancelled or unavailable.
 * @function pickFolderFromBrowser
 * @memberOf module:lib/components/form-elements/folder-input
 */
export async function pickFolderFromBrowser(_value = ''): Promise<IFolderInputFolder | null> {
  const picker = browserFolderChooser();
  if (!picker) return null;
  try {
    const handle = await picker.call(window, { mode: 'read' });
    return { name: handle.name, handle };
  } catch (error: unknown) {
    if (isAbortError(error)) return null;
    throw error;
  }
}

/**
 * @description Folder path form field (`ngx-decaf-folder-input`)
 * @summary A typed folder path with, inside the field border, an open-folder icon button that
 * calls the folder chooser (`pickFolder`, browser chooser by default) and a chevron that opens a
 * folder tree panel in the flow of the page (`listFolders`). The panel shows a clickable path, an
 * up row, a row per folder (the name chooses it and closes, the chevron enters it), "Use this
 * folder", and an inline "New folder" row (`createFolder`). `rootPath` keeps the tree on screen
 * at or below that folder. Extends {@link DcfFormFieldDirective}; value in and value out, alone,
 * in a form or in a model through the renderer.
 * @class DcfFolderInputComponent
 * @extends DcfFormFieldDirective
 * @category Decorators
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-folder-input',
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    DcfLabelComponent,
    DcfFieldErrorComponent,
    DcfInputFieldComponent,
    DcfButtonComponent,
    DcfIconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './folder-input.component.html',
})
export class DcfFolderInputComponent extends DcfFormFieldDirective {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderInjector = inject(Injector);

  /** Consumer theme override input. */
  readonly theme = input<Partial<IFolderInputTheme>>();

  /** Effective theme map: the default theme merged one level with the consumer override. */
  protected readonly resolvedTheme = computed<IFolderInputTheme>(() =>
    mergeTheme<IFolderInputTheme>(folderInputTheme, this.theme())
  );

  /** Whether the two browse affordances are offered; `false` turns them off and leaves a plain typed field. */
  readonly browse = input(true);

  /** Folder the folder tree opens at; without it the typed value, then what the handler decides. */
  readonly startPath = input<string | undefined>(undefined);

  /** Folder the tree cannot go above on screen; not a protection — the server enforces access. */
  readonly rootPath = input<string | undefined>(undefined);

  /** Whether the "New folder" row is offered when a `createFolder` handler exists. */
  readonly newFolder = input(true);

  /**
   * Emitted when a folder is chosen from the tree, with "Use this folder" or through the folder
   * chooser, carrying its name, path (when known) and directory handle (when the chooser gave one).
   * @event folderChosenEvent
   */
  readonly folderChosenEvent = output<IFolderInputFolder>();

  /** Whether the folder tree panel is open. */
  readonly isOpen = signal(false);

  /** `true` while a folder listing is in flight. */
  readonly loading = signal(false);

  /** Child folders of the listed folder. */
  readonly folders = signal<readonly IFolderInputEntry[]>([]);

  /** Path of the folder currently listed, as normalized by this component. */
  readonly listedPath = signal('');

  /** `true` when the server capped the current folder listing. */
  readonly truncated = signal(false);

  /** `true` while the inline new folder row shows. */
  readonly creating = signal(false);

  /** `true` while the create folder request is in flight. */
  readonly creatingBusy = signal(false);

  /** Name typed in the inline new folder row. */
  readonly newFolderName = signal('');

  /** Last handler failure message, shown under the field; `null` when none. */
  readonly handlerError = signal<string | null>(null);

  /** `true` when the current listing failed (the panel shows its error state). */
  readonly listFailed = signal(false);

  /** Polite live region text announcing a chosen or created folder. */
  readonly announcement = signal('');

  /** `true` while the folder chooser is pending. */
  readonly picking = signal(false);

  /** Parent path reported by the listing; `undefined` derives it from the listed path. */
  private readonly parentPath = signal<string | null | undefined>(undefined);

  /** Path passed to the current listing request, reused by Retry. */
  private requestedPath: string | undefined;

  /** Request tokens: incrementing drops late answers. */
  private listRequest = 0;
  private createRequest = 0;
  private pickRequest = 0;

  /** Icon size of the row and panel icons. */
  protected readonly iconSize = FOLDER_INPUT_ICON_SIZE;

  /** Decorative skeleton rows shown while listing. */
  protected readonly skeletonRows = [0, 1, 2];

  /** DOM id of the tree panel, referenced by the chevron `aria-controls`. */
  readonly panelId = computed(() => `${this.uid()}-folder-panel`);

  /** DOM id of the inline new folder name input. */
  readonly newFolderInputId = computed(() => `${this.uid()}-new-folder`);

  /** DOM id of the handler failure line under the field. */
  readonly handlerErrorDomId = computed(() => `${this.fieldDomId()}-folder-error`);

  /** Text shown in the field. */
  readonly text = computed<string>(() =>
    this.value() === null || this.value() === undefined ? '' : String(this.value())
  );

  /** Listing handler from the handlers registry; there is no default (it needs a server). */
  private readonly listHandler = computed<FolderInputListFoldersHandler | undefined>(() =>
    this.handlerFor<FolderInputListFoldersHandler>(FOLDER_INPUT_LIST_FOLDERS_HANDLER)
  );

  /** Creation handler from the handlers registry; there is no default (it needs a server). */
  private readonly createHandler = computed<FolderInputCreateFolderHandler | undefined>(() =>
    this.handlerFor<FolderInputCreateFolderHandler>(FOLDER_INPUT_CREATE_FOLDER_HANDLER)
  );

  /** Chooser handler: the registered handler, or the browser folder chooser when available. */
  private readonly pickHandler = computed<FolderInputPickFolderHandler | undefined>(() => {
    const configured = this.handlerFor<FolderInputPickFolderHandler>(FOLDER_INPUT_PICK_FOLDER_HANDLER);
    if (configured) return configured;
    return browserFolderChooser() ? pickFolderFromBrowser : undefined;
  });

  /** Whether the tree chevron is drawn: `browse` on and a `listFolders` handler present. */
  protected readonly showTree = computed(() => this.browse() && !!this.listHandler());

  /** Whether the folder chooser button is drawn: `browse` on and a chooser available. */
  protected readonly showPick = computed(() => this.browse() && !!this.pickHandler());

  /** Whether the inline "New folder" row is offered: `newFolder` on, handler present and a folder listed. */
  protected readonly showNewFolder = computed(() => this.newFolder() && !!this.createHandler() && !!this.listedPath());

  /** Control bound to this field directly or through its form group. */
  private readonly activeControl = computed<AbstractControl | null>(() => {
    const forwarded = this.formControl();
    if (forwarded) return forwarded;
    const group = this.resolvedFormGroup;
    return group ? (group.get(this.controlLookupPath()) ?? null) : null;
  });

  /** IDs that describe the input: validation error while set, handler failure, then the helper. */
  protected readonly describedBy = computed<string | undefined>(() => {
    const ids: string[] = [];
    if (this.error() && (this.inCrudField || this.formControl())) ids.push(this.errorDomId());
    if (this.handlerError()) ids.push(this.handlerErrorDomId());
    if (this.hint() || this.helperText()) ids.push(this.helperDomId());
    return [...new Set(ids)].join(' ') || undefined;
  });

  /** Clickable path steps on top of the panel, cut at `rootPath` when the listed folder is inside it. */
  protected readonly crumbs = computed<FolderStep[]>(() => {
    const path = this.listedPath();
    if (!path) return [];
    const steps = folderSteps(path);
    const root = this.rootPath()?.trim();
    if (!root) return steps;
    const normalizedRoot = normalizeFolderPath(root);
    if (!isInsideFolder(path, normalizedRoot)) return steps;
    const index = steps.findIndex((step) => sameFolder(step.path, normalizedRoot));
    return index > 0 ? steps.slice(index) : steps;
  });

  /** Separator rendered between path steps. */
  protected readonly pathSeparator = computed<string>(() => folderSeparator(this.listedPath()));

  /** Folder the up row goes to, or `null` at the screen root (`rootPath`) and while loading. */
  protected readonly upTarget = computed<string | null>(() => {
    if (this.loading()) return null;
    const listed = this.listedPath();
    if (!listed) return null;
    const declared = this.parentPath();
    const candidate = declared !== undefined ? declared : parentFolder(listed);
    if (!candidate) return null;
    const root = this.rootPath()?.trim();
    if (!root) return candidate;
    const normalizedRoot = normalizeFolderPath(root);
    if (!isInsideFolder(listed, normalizedRoot) || sameFolder(listed, normalizedRoot)) return null;
    return isInsideFolder(candidate, normalizedRoot) ? candidate : normalizedRoot;
  });

  /** Whether "Use this folder" can choose the listed folder. */
  protected readonly canUse = computed<boolean>(() => !!this.listedPath() && !this.loading() && !this.listFailed());

  /** Number of action buttons shown at the end of the field. */
  protected readonly actionCount = computed<number>(() => (this.showPick() ? 1 : 0) + (this.showTree() ? 1 : 0));

  /** Classes forwarded to the kit input: end padding reserved for the actions and the caller classes. */
  protected get controlClasses(): string {
    const theme = this.resolvedTheme();
    const reserve =
      this.actionCount() === 2 ? theme.controlTwoActions : this.actionCount() === 1 ? theme.controlOneAction : '';
    return `${reserve} ${this.className()}`.trim();
  }

  constructor() {
    super();
    effect((onCleanup) => {
      const control = this.activeControl();
      if (!control) return;
      const initial = control.value;
      if (initial !== undefined && initial !== null) {
        untracked(() => this.value.set(initial));
      }
      const changes = control.valueChanges.subscribe((value: unknown) => {
        if (this.isDestroyed) return;
        this.value.set(value ?? '');
      });
      onCleanup(() => changes.unsubscribe());
    });
  }

  /**
   * @description Take the path typed in the kit input
   * @param {InputInputEventDetail} detail - input event detail emitted by `ngx-decaf-input`.
   * @return {void}
   * @method
   */
  handleInput(detail: InputInputEventDetail): void {
    const path = detail?.value == null ? '' : String(detail.value);
    this.writeValue(path);
    this.inputEvent.emit({ value: path, event: detail?.event });
  }

  /**
   * @description Take the path committed in the kit input
   * @param {InputChangeEventDetail} detail - change event detail emitted by `ngx-decaf-input`.
   * @return {void}
   * @method
   */
  handleChange(detail: InputChangeEventDetail): void {
    const path = detail?.value == null ? '' : String(detail.value);
    this.writeValue(path);
    this.changeEvent.emit({ value: path, event: detail?.event });
  }

  /**
   * @description Mark the bound control touched on blur and forward the blur event
   * @param {FocusEvent} event - native blur event.
   * @return {void}
   * @method
   */
  handleBlur(event: FocusEvent): void {
    this.activeControl()?.markAsTouched();
    this.blurEvent.emit(event);
  }

  /**
   * @description Forward the focus event
   * @param {FocusEvent} event - native focus event.
   * @return {void}
   * @method
   */
  handleFocus(event: FocusEvent): void {
    this.focusEvent.emit(event);
  }

  /**
   * @description Open or close the folder tree panel
   * @return {void}
   * @method
   */
  handleToggleTree(): void {
    if (!this.showTree() || this.disabled() || this.resolvedReadonly()) return;
    if (this.isOpen()) {
      this.closeTree(false);
      return;
    }
    this.isOpen.set(true);
    this.creating.set(false);
    this.newFolderName.set('');
    this.handlerError.set(null);
    const start = this.startPath()?.trim() || this.text().trim() || undefined;
    void this.listFolder(start);
  }

  /**
   * @description Choose a folder from its row: write it, close the tree and refocus the field
   * @param {IFolderInputEntry} folder - row chosen.
   * @return {void}
   * @method
   */
  handleChoose(folder: IFolderInputEntry): void {
    if (this.disabled() || this.resolvedReadonly()) return;
    this.applyFolder({ name: folder.name, path: folder.path });
    this.closeTree(false);
    this.focusAfterRender(() => this.textInput());
  }

  /**
   * @description Enter a folder from its row: list its child folders
   * @param {IFolderInputEntry} folder - row entered.
   * @return {void}
   * @method
   */
  handleEnter(folder: IFolderInputEntry): void {
    if (this.disabled() || this.resolvedReadonly() || this.loading() || !folder.path) return;
    void this.listFolder(folder.path);
  }

  /**
   * @description List the folder a path step points at
   * @param {string} path - path of the clicked step.
   * @return {void}
   * @method
   */
  handleCrumb(path: string): void {
    if (this.disabled() || this.resolvedReadonly() || this.loading() || !path) return;
    if (sameFolder(path, this.listedPath())) return;
    void this.listFolder(path);
  }

  /**
   * @description Go up one folder, never above `rootPath`
   * @return {void}
   * @method
   */
  handleUp(): void {
    if (this.disabled() || this.resolvedReadonly()) return;
    const target = this.upTarget();
    if (!target) return;
    void this.listFolder(target);
  }

  /**
   * @description Choose the folder being listed ("Use this folder")
   * @return {void}
   * @method
   */
  handleUseListed(): void {
    if (this.disabled() || this.resolvedReadonly() || !this.canUse()) return;
    const path = this.listedPath();
    this.applyFolder({ name: folderName(path), path });
    this.closeTree(false);
    this.focusAfterRender(() => this.textInput());
  }

  /**
   * @description Retry the last failed folder listing
   * @return {void}
   * @method
   */
  handleRetry(): void {
    if (this.loading()) return;
    void this.listFolder(this.requestedPath || this.listedPath() || undefined);
  }

  /**
   * @description Show the inline new folder row and focus its name input
   * @return {void}
   * @method
   */
  handleStartCreate(): void {
    if (this.disabled() || this.resolvedReadonly() || !this.showNewFolder() || this.creatingBusy()) return;
    this.creating.set(true);
    this.newFolderName.set('');
    this.handlerError.set(null);
    this.focusAfterRender(() => this.newFolderInput());
  }

  /**
   * @description Take the name typed in the inline new folder kit input
   * @param {InputInputEventDetail} detail - input event detail emitted by `ngx-decaf-input`.
   * @return {void}
   * @method
   */
  handleNewFolderInput(detail: InputInputEventDetail): void {
    this.newFolderName.set(detail?.value == null ? '' : String(detail.value));
  }

  /**
   * @description Create the folder when Enter is pressed in the new folder name input
   * @param {KeyboardEvent} event - keydown event.
   * @return {void}
   * @method
   */
  handleNewFolderKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    void this.handleCreateFolder();
  }

  /**
   * @description Create the folder named in the inline row, under the listed folder
   * @return {Promise<void>} Resolves once the request settled and the listing reloaded.
   * @method
   */
  async handleCreateFolder(): Promise<void> {
    const handler = this.createHandler();
    const parent = this.listedPath();
    const name = this.newFolderName().trim();
    if (!handler || !parent || !name || this.creatingBusy() || this.disabled() || this.resolvedReadonly()) return;
    const request = ++this.createRequest;
    const listing = this.listRequest;
    this.creatingBusy.set(true);
    this.handlerError.set(null);
    let created: IFolderInputEntry;
    try {
      created = await handler(parent, name);
    } catch (error: unknown) {
      if (request !== this.createRequest || this.isDestroyed) return;
      this.creatingBusy.set(false);
      this.handlerError.set(this.handlerMessage(error));
      return;
    }
    if (request !== this.createRequest || this.isDestroyed || !this.isOpen() || listing !== this.listRequest) return;
    this.creatingBusy.set(false);
    this.creating.set(false);
    this.newFolderName.set('');
    const folder = this.normalizeEntry(created, parent, name);
    this.announce('component.folder_input.created', { name: folder.name });
    await this.listFolder(parent, folder.path);
  }

  /**
   * @description Close the inline new folder row without creating anything
   * @return {void}
   * @method
   */
  handleCancelCreate(): void {
    if (this.creatingBusy()) return;
    this.creating.set(false);
    this.newFolderName.set('');
    this.focusAfterRender(() => this.newFolderButton() ?? this.textInput());
  }

  /**
   * @description Call the folder chooser and apply its answer
   * @summary Calls `pickFolder` (the registered handler, else the browser chooser) with the
   * present value. A cancelled chooser (`null`) is not an error; a failure shows its message
   * under the field and keeps the typed value.
   * @return {Promise<void>} Resolves once the chooser settled.
   * @method
   */
  async handlePick(): Promise<void> {
    if (this.disabled() || this.resolvedReadonly() || this.picking()) return;
    const handler = this.pickHandler();
    if (!handler) return;
    const request = ++this.pickRequest;
    this.picking.set(true);
    this.handlerError.set(null);
    let answer: FolderInputPickAnswer;
    try {
      answer = await handler(this.text());
    } catch (error: unknown) {
      if (request !== this.pickRequest || this.isDestroyed) return;
      this.picking.set(false);
      if (isAbortError(error)) return;
      this.handlerError.set(this.handlerMessage(error));
      return;
    }
    if (request !== this.pickRequest || this.isDestroyed) return;
    this.picking.set(false);
    if (answer === null || answer === undefined || answer === '') return;
    const folder: IFolderInputFolder =
      typeof answer === 'string'
        ? { name: folderName(answer) || answer, path: answer }
        : { name: answer.name, path: answer.path, handle: answer.handle };
    if (this.isOpen()) this.closeTree(false);
    this.applyFolder(folder);
    this.focusAfterRender(() => this.textInput());
  }

  /**
   * @description Keyboard model of the folder tree
   * @summary Escape closes the tree and returns focus to the chevron; ArrowUp/ArrowDown move
   * between folder rows with wrap, Home/End jump to the ends, Enter chooses the focused row,
   * ArrowRight enters it and ArrowLeft goes up. Keys typed inside a text input are left to it.
   * @param {KeyboardEvent} event - keydown event bubbling inside the field.
   * @return {void}
   * @method
   */
  @HostListener('keydown', ['$event'])
  handleKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented) return;
    if (event.key === 'Escape') {
      if (!this.isOpen()) return;
      event.preventDefault();
      this.closeTree(true);
      return;
    }
    if (!this.isOpen()) return;
    const target = event.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || target?.isContentEditable) return;
    const rows = this.rowButtons();
    const row = target?.closest<HTMLElement>('[data-folder-row]') ?? null;
    const index = row ? Number(row.dataset['folderIndex']) : -1;
    const folder = index >= 0 ? this.folders()[index] : undefined;
    switch (event.key) {
      case 'ArrowDown': {
        if (!rows.length) return;
        event.preventDefault();
        rows[index < 0 ? 0 : (index + 1) % rows.length]?.focus();
        return;
      }
      case 'ArrowUp': {
        if (!rows.length) return;
        event.preventDefault();
        rows[index < 0 ? rows.length - 1 : (index - 1 + rows.length) % rows.length]?.focus();
        return;
      }
      case 'Home': {
        if (!rows.length) return;
        event.preventDefault();
        rows[0]?.focus();
        return;
      }
      case 'End': {
        if (!rows.length) return;
        event.preventDefault();
        rows[rows.length - 1]?.focus();
        return;
      }
      case 'Enter': {
        if (!folder) return;
        event.preventDefault();
        if (target?.closest('[data-folder-enter]')) this.handleEnter(folder);
        else if (target?.closest('[data-folder-choose]')) this.handleChoose(folder);
        return;
      }
      case 'ArrowRight': {
        if (!folder) return;
        event.preventDefault();
        this.handleEnter(folder);
        return;
      }
      case 'ArrowLeft': {
        if (!this.upTarget()) return;
        event.preventDefault();
        this.handleUp();
        return;
      }
      default:
        return;
    }
  }

  /**
   * @description Accessible name of the button that enters a folder row
   * @param {IFolderInputEntry} folder - folder row.
   * @return {string} The translated "Open {name}" label.
   * @method
   */
  protected enterLabel(folder: IFolderInputEntry): string {
    return String(this.translateService.instant('component.folder_input.enter', { name: folder.name }));
  }

  /**
   * @description Whether a separator is drawn before the path step at `index`
   * @summary A root step already ends with its separator (`/`, `C:\`, `\\server\share\`), so
   * no extra separator is drawn after it.
   * @param {number} index - zero-based step index in {@link crumbs}.
   * @return {boolean} `true` when a separator belongs before that step.
   * @method
   */
  protected showSeparator(index: number): boolean {
    if (index <= 0) return false;
    const previous = this.crumbs()[index - 1];
    if (!previous) return false;
    const root = folderRoot(previous.path);
    return !(root && normalizeFolderPath(previous.path) === root);
  }

  /** Reads a callback from the handlers registry. */
  private handlerFor<T>(key: string): T | undefined {
    const candidate = this.handlers()?.[key];
    return typeof candidate === 'function' ? (candidate as T) : undefined;
  }

  /** Writes a path into the value model and the bound control. */
  private writeValue(path: string): void {
    this.value.set(path);
    const control = this.activeControl();
    if (!control) return;
    control.setValue(path);
    control.markAsDirty();
  }

  /** Applies a chosen folder: value, change event, chosen event and announcement. */
  private applyFolder(folder: IFolderInputFolder): void {
    const path = folder.path ?? folder.name;
    this.writeValue(path);
    this.changeEvent.emit({ value: path });
    this.folderChosenEvent.emit(folder);
    this.announce('component.folder_input.chosen', { name: folder.name });
  }

  /** Closes the tree, dropping in-flight answers and resetting the listing state. */
  private closeTree(restoreFocus: boolean): void {
    this.listRequest += 1;
    this.createRequest += 1;
    this.isOpen.set(false);
    this.loading.set(false);
    this.listFailed.set(false);
    this.creating.set(false);
    this.creatingBusy.set(false);
    this.newFolderName.set('');
    this.folders.set([]);
    this.listedPath.set('');
    this.parentPath.set(undefined);
    this.truncated.set(false);
    if (restoreFocus) {
      this.focusAfterRender(() => this.toggleButton() ?? this.textInput());
    }
  }

  /** Lists one folder (or the start folder when `path` is absent). */
  private async listFolder(path?: string, focusPath?: string): Promise<void> {
    const handler = this.listHandler();
    if (!handler) return;
    const request = ++this.listRequest;
    this.requestedPath = path;
    this.loading.set(true);
    this.listFailed.set(false);
    this.handlerError.set(null);
    this.folders.set([]);
    this.truncated.set(false);
    let answer: IFolderInputListing;
    try {
      answer = await (path ? handler(path) : handler());
    } catch (error: unknown) {
      if (request !== this.listRequest || this.isDestroyed) return;
      this.loading.set(false);
      this.listFailed.set(true);
      this.handlerError.set(this.handlerMessage(error));
      this.focusAfterRender(() => this.retryButton());
      return;
    }
    if (request !== this.listRequest || this.isDestroyed || !this.isOpen()) return;
    const raw = answer?.path || path || '';
    const listed = normalizeFolderPath(raw);
    const parent = answer?.parent;
    this.listedPath.set(listed);
    this.parentPath.set(parent === undefined ? undefined : parent === null ? null : normalizeFolderPath(parent));
    this.folders.set(
      (Array.isArray(answer?.folders) ? answer.folders : []).map((entry) => this.normalizeEntry(entry, listed))
    );
    this.truncated.set(!!answer?.truncated);
    this.loading.set(false);
    this.focusAfterRender(
      () => this.rowButtonFor(focusPath) ?? this.useButton() ?? this.toggleButton() ?? this.textInput()
    );
  }

  /** Normalizes a folder entry, deriving a missing path from its parent. */
  private normalizeEntry(entry: IFolderInputEntry, parent: string, fallbackName?: string): IFolderInputEntry {
    const name = entry?.name || fallbackName || '';
    const path = entry?.path ? normalizeFolderPath(entry.path) : childFolder(parent, name);
    return { ...entry, name, path };
  }

  /** Message of a handler failure, or the translated fallback when it carries none. */
  private handlerMessage(error: unknown): string {
    if (typeof error === 'string' && error.trim()) return error.trim();
    if (error instanceof Error && error.message.trim()) return error.message.trim();
    const message = (error as { message?: unknown } | null)?.message;
    if (typeof message === 'string' && message.trim()) return message.trim();
    return String(this.translateService.instant('component.folder_input.failed'));
  }

  /** Sets the live region text. */
  private announce(key: string, params: Record<string, string>): void {
    this.announcement.set(String(this.translateService.instant(key, params)));
  }

  /** Moves focus to a target resolved after the next render. */
  private focusAfterRender(target: () => HTMLElement | null | undefined): void {
    afterNextRender(
      () => {
        if (this.isDestroyed) return;
        target()?.focus();
      },
      { injector: this.renderInjector }
    );
  }

  /** Native button of a marked `ngx-decaf-button`. */
  private nativeButton(marker: string): HTMLButtonElement | null {
    return this.host.nativeElement.querySelector<HTMLButtonElement>(`[${marker}] button`);
  }

  private textInput(): HTMLInputElement | null {
    return this.host.nativeElement.querySelector<HTMLInputElement>('[data-folder-text] input');
  }

  private toggleButton(): HTMLButtonElement | null {
    return this.nativeButton('data-folder-toggle');
  }

  private useButton(): HTMLButtonElement | null {
    return this.nativeButton('data-folder-use');
  }

  private retryButton(): HTMLButtonElement | null {
    return this.nativeButton('data-folder-retry');
  }

  private newFolderButton(): HTMLButtonElement | null {
    return this.nativeButton('data-folder-new');
  }

  private newFolderInput(): HTMLInputElement | null {
    return this.host.nativeElement.querySelector<HTMLInputElement>('[data-folder-new-name] input');
  }

  private rowButtons(): HTMLElement[] {
    return Array.from(
      this.host.nativeElement.querySelectorAll<HTMLElement>('[data-folder-row] [data-folder-choose] button')
    );
  }

  private rowButtonFor(path?: string): HTMLElement | null {
    if (path) {
      const rows = Array.from(this.host.nativeElement.querySelectorAll<HTMLElement>('[data-folder-row]'));
      const row = rows.find((candidate) => sameFolder(candidate.dataset['folderRow'] ?? '', path));
      const button = row?.querySelector<HTMLElement>('[data-folder-choose] button');
      if (button) return button;
    }
    return this.rowButtons()[0] ?? null;
  }
}
