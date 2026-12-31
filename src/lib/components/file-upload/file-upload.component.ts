/**
 * @module lib/components/file-upload
 * @description File upload component module.
 * @summary Provides `DcfFileUploadComponent` — a card-wrapped file picker and drag-and-drop
 * area that validates selected files against accepted types and a maximum size, previews
 * images and XML through the modal contract, and serializes the selection into the form
 * value as base64 data URLs or structured file records.
 *
 * @link {@link DcfFileUploadComponent}
 */

/*
 * MIGRATION NOTES — decisions taken while porting from `for-angular`, to revisit as the port advances.
 *
 * 1. Upstream `@Input()` properties are signal inputs/models here (repo-wide convention).
 *    `multiple` (file-selection sense, overriding the base field-directive input) and
 *    `maxFileSize` are writable models because `ngOnInit` mutates them (directory mode forces
 *    `multiple` on; `maxFileSize` is converted from MB to bytes). `accept` keeps the
 *    `string | string[]` door-1 shape as a read-only input and the joined attribute value is
 *    computed by the `acceptAttribute` getter — upstream reassigned the field inside `ngOnInit`,
 *    which a signal input cannot do.
 * 2. `type` is redeclared with the upstream `HTML5InputTypes.FILE` default and `subType` with
 *    the locked `'text'` default (base default is `undefined`). `required`, `formGroup` and
 *    `formControl` are inherited from `DcfFormFieldDirective` unchanged.
 * 3. `handleSelectionConfirm` guards the single-mode empty selection: upstream assigned
 *    `this.files = [validFiles[0]]`, producing a `[undefined]` entry (and a
 *    `JSON.stringify(undefined)` value) when every file in a single selection was rejected.
 *    Locally the list only changes when a valid file exists.
 * 4. `parseValue` restore: an unparseable (non-JSON) value is logged through the logger and
 *    leaves the state empty (AC 7) — upstream's inner catch silently coerced the raw string
 *    and fell through without logging. `getPreview` is awaited in the restore branch so
 *    initialization settles with the preview resolved.
 * 5. `handleRemove` refreshes the preview when two or fewer files REMAIN (post-removal count,
 *    AC 13); upstream tested the pre-removal count (`totalFiles <= 2`), skipping the refresh
 *    on a 3 -> 2 removal.
 * 6. Upstream's `override preview` loses the keyword: the local `DcfFormFieldDirective` chain
 *    declares no `preview` method to redeclare. Upstream's unused `DomSanitizer` injection is
 *    dropped with it.
 * 7. The upstream `[body]="'blank'"` card binding is dropped: the local `DcfCardComponent`
 *    exposes no `body` input, and plain content projection is the blank-body equivalent
 *    (empty-state precedent).
 * 8. The upstream template's dead `directoryMode` reference normalizes to `enableDirectoryMode`
 *    (declared nowhere upstream — plan assumption). `ion-button` selectors in the SCSS become
 *    `ngx-decaf-button` alongside the template swap (door 5).
 * 9. `changeEvent` folds upstream's bespoke `IBaseCustomEvent` payload (`data`/`component`/`name`)
 *    into the standard field output shape `{ value, name, component }` (L-009 / door 4), cast to
 *    `InputChangeEventDetail`.
 * 10. The `presentNgxLightBoxModal` props are cast (`as Parameters<...>[1]`): the helper's
 *     parameter types describe signal inputs while callers hand it plain props objects (same
 *     cast shape the fieldset/modal helpers use). Both helpers receive `this.injector`
 *     (upstream relied on a module-global injector; the local engine creates the modal from
 *     the caller's environment injector, as `presentModalConfirm` does in the fieldset).
 * 11. Preview hardening (review fixes 1/7/11): stored XML is base64-decoded, HTML-escaped and
 *     shown as text inside a `<pre>` — parsed XML is never re-serialized into the modal's
 *     bypassed `innerHTML` sink — and the image branch only builds `<img>` markup from
 *     validated `data:image/*;base64` URLs. Unreadable or non-image/non-XML content no-ops
 *     instead of opening an empty lightbox. The `previewHandler` is checked before any
 *     built-in branch (upstream only consulted it on the XML path).
 * 12. `handleRemove`/`handleClear` re-serialize the list into the control through the base
 *     `setValue` and emit the standard change event (upstream left the control stale and
 *     `handleClear` silent); `ngOnDestroy` resets local state only — the parent control is
 *     never nulled on destruction.
 * 13. Restore requires `data:`-form sources and keeps the full mime as the restored `type`
 *     (upstream's mime-slice mangled `text/xml` into `'xml'` and named every restored file
 *     after its mime family); raw base64 payloads and empty/short strings are rejected.
 *     `getDataURLs` always resolves the full `string[]` (upstream collapsed single-entry
 *     arrays under `multiple`), and per-record `source` is a single string.
 * 14. The create/update rendering diverges visually from upstream (deliberate, tailadmin
 *     dropzone reference): the ion-list of preview items became a card grid ("Uploaded Files"
 *     header with add/clear actions, one card per file with thumbnail or file icon, remove
 *     badge, name and size), validation errors render as matching cards, and the empty drop
 *     area shows the accepted types plus the maximum size. `previewUrls` parallel to `files`
 *     carries the data URLs the cards render; `previewFile` keeps its first-entry semantics
 *     for the read branch and restore logic.
 * 15. The read rendering diverges visually from upstream (user-directed, 2026-09-24): the
 *     legacy `dcf-preview` grid (single image with overlay button) and the `dcf-preview-list`
 *     ion-list became `ngx-decaf-list-item` rows — the item renders the projected content
 *     bare (no positions resolve), so each row owns its bordered card look, its thumbnail
 *     (or type icon) and its click-to-preview handler. All upstream
 *     `dcf-grid`/`dcf-width-*`/`dcf-preview-*` classes and their SCSS rules were dropped
 *     with it.
 */

import { CommonModule } from '@angular/common';
import { Component, OnInit, input, model, computed} from '@angular/core';
import { ComponentEventNames, HTML5InputTypes } from '@decaf-ts/ui-decorators';
import type { InputChangeEventDetail } from '@ionic/angular';
import { IonLabel } from '@ionic/angular';
import { TranslatePipe } from '@ngx-translate/core';
import { DcfFormFieldDirective } from '../../directives/form-field/form-field.directive';
import { Dynamic } from '../../engine/decorators';
import { escapeHtml, resolveAcceptAttribute, validateFileConstraints } from '../../shared/helpers';
import type { IFileUploadError } from '../../shared/interfaces';
import type { FlexPosition, FunctionLike, KeyValue } from '../../shared/types';
import { DcfButtonComponent } from '../button/button.component';
import { DcfCardComponent } from '../card/card.component';
import { DcfIconComponent } from '../icon/icon.component';
import { DcfListItemComponent } from '../list/list-item/list-item.component';
import { DcfSkeletonComponent } from '../skeleton/skeleton.component';
import { presentNgxInlineModal, presentNgxLightBoxModal } from '../modal/modal.component';
import type { IFileUploadTheme } from './theme';
import { fileUploadTheme } from './theme';
import { mergeTheme } from '../../shared/helpers';

/**
 * @description File upload component for Angular applications.
 * @summary This component provides a user interface for uploading files with support for drag-and-drop,
 * file validation, and preview functionality. It integrates seamlessly with Angular reactive forms
 * and supports multiple file uploads, directory mode, and custom file size limits.
 *
 * @class DcfFileUploadComponent
 * @example
 * ```typescript
 * <ngx-decaf-file-upload [formGroup]="formGroup" [name]="'fileInput'" [multiple]="true"></ngx-decaf-file-upload>
 * ```
 * @mermaid
 * sequenceDiagram
 *   participant User
 *   participant DcfFileUploadComponent
 *   User->>DcfFileUploadComponent: Select or drag files
 *   DcfFileUploadComponent->>DcfFileUploadComponent: Validate files
 *   DcfFileUploadComponent->>DcfFileUploadComponent: Emit change event
 *   User->>DcfFileUploadComponent: Remove file
 *   DcfFileUploadComponent->>DcfFileUploadComponent: Update file list
 */
@Dynamic()
@Component({
  selector: 'ngx-decaf-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.scss',
  imports: [
    CommonModule,
    TranslatePipe,
    DcfCardComponent,
    DcfIconComponent,
    DcfButtonComponent,
    DcfListItemComponent,
    IonLabel,
    DcfSkeletonComponent,
  ],
})
export class DcfFileUploadComponent extends DcfFormFieldDirective implements OnInit {
  /**
   * @description Template class slots of the file upload component.
   * @summary Carries the theme map consumed by the template (drop-area states, hint column,
   * card grid, error cards and read-only list rows).
   *
   * @type {IFileUploadTheme}
   * @memberOf DcfFileUploadComponent
   */
  /**
   * @description Consumer theme override input.
   * @summary Overrides individual slots of the component theme; the effective map is {@link resolvedTheme}.
   * @type {InputSignal<Partial<IFileUploadTheme>>}
   */
  readonly theme = input<Partial<IFileUploadTheme>>();

  /**
   * @description Effective theme map.
   * @summary Default component theme merged one level deep with the consumer `theme` override.
   * @type {Signal<IFileUploadTheme>}
   */
  protected readonly resolvedTheme = computed<IFileUploadTheme>(() => mergeTheme<IFileUploadTheme>(fileUploadTheme, this.theme()));

  /**
   * @description Name identifier for the component instance.
   * @summary Overrides the base input to default to `'FileUploadComponent'`. When the rendering
   * engine instantiates the component for a model field this input carries the FIELD name
   * (e.g. `avatar`); it identifies the field for handlers and form binding but is never used
   * as the locale anchor (see {@link DcfFileUploadComponent.locale}).
   *
   * @type {InputSignal<string>}
   * @default 'FileUploadComponent'
   * @memberOf DcfFileUploadComponent
   */
  override readonly name = input<string>('FileUploadComponent');

  /**
   * @description Locale namespace for the component's translated labels.
   * @summary Overrides the base model to default to the `component.file_upload` catalog section,
   * so every `locale() + '.*'` template key resolves against the component's own namespace.
   * The rendering engine names instances after the model field (`avatar`), and a field-name
   * anchor produced keys like `avatar.buttons.select` that exist nowhere in the catalogs
   * (BUG-22-09-2026-06). Parents may still override the namespace through the `locale` prop.
   *
   * @type {ModelSignal<string>}
   * @default 'component.file_upload'
   * @memberOf DcfFileUploadComponent
   */
  override readonly locale = model<string>('component.file_upload');

  /**
   * @description Specifies the input type for the file upload field.
   * @summary Overrides the base input type with the upstream file default. The hidden input
   * element is always `type="file"`.
   *
   * @type {InputSignal<unknown>}
   * @default HTML5InputTypes.FILE
   * @memberOf DcfFileUploadComponent
   */
  override readonly type = input<unknown>(HTML5InputTypes.FILE);

  /**
   * @description Allows multiple file selection.
   * @summary When true, the user can select multiple files for upload. Writable model:
   * `ngOnInit` forces it on when directory mode is enabled (plan door 1).
   *
   * @type {ModelSignal<boolean>}
   * @default false
   * @memberOf DcfFileUploadComponent
   */
  override readonly multiple = model<boolean>(false);

  /**
   * @description Specifies the subtype of the file upload.
   * @summary Locked to `'text'` to ensure that the value is processed as a JSON string containing
   * data URLs or Files. This property will be used to avoid validation errors and to determine
   * how the value is processed and emitted.
   *
   * @type {InputSignal<string | undefined>}
   * @default 'text'
   * @memberOf DcfFileUploadComponent
   */
  override readonly subType = input<string | undefined>('text');

  /**
   * @description Specifies the value type for the file upload.
   * @summary Determines the format in which the uploaded file's value is returned.
   * Options include 'base64' for base64-encoded strings or 'files' for File objects.
   *
   * @type {InputSignal<'base64' | 'files'>}
   * @default 'base64'
   * @memberOf DcfFileUploadComponent
   */
  readonly valueType = input<'base64' | 'files'>('base64');

  /**
   * @description Label for the upload button.
   * @summary Specifies the text displayed on the file upload button.
   *
   * @type {InputSignal<string | undefined>}
   * @memberOf DcfFileUploadComponent
   */
  readonly buttonLabel = input<string | undefined>(undefined);

  /**
   * @description Size of the file upload component.
   * @summary Determines the visual size of the file upload component, such as large, small, or default.
   *
   * @type {InputSignal<'large' | 'small' | 'default'>}
   * @default 'large'
   * @memberOf DcfFileUploadComponent
   */
  readonly size = input<'large' | 'small' | 'default'>('large');

  /**
   * @description Flex positioning of the container's content.
   * @summary Controls how child elements are positioned within the container when flex layout
   * is enabled. Options include 'center', 'top', 'bottom', 'left', 'right', and combinations
   * like 'top-left'. This property is only applied when the flex property is true.
   *
   * @type {InputSignal<FlexPosition>}
   * @default 'center'
   * @memberOf DcfFileUploadComponent
   */
  readonly position = input<FlexPosition>('center');

  /**
   * @description Accepted file types for upload.
   * @summary Specifies the file types that are allowed for upload, such as images or documents.
   * Entries may be `*`, `mime/*` wildcards, exact mime types or extensions.
   *
   * @type {InputSignal<string | string[]>}
   * @default ['image/*']
   * @memberOf DcfFileUploadComponent
   */
  readonly accept = input<string | string[]>(['image/*']);

  /**
   * @description Whether to show an icon in the file upload field.
   * @summary When true, an icon is displayed alongside the file upload input.
   *
   * @type {InputSignal<boolean>}
   * @default true
   * @memberOf DcfFileUploadComponent
   */
  readonly showIcon = input<boolean>(true);

  /**
   * @description Enables directory mode for file uploads.
   * @summary When true, the user can upload entire directories instead of individual files.
   * Forces `multiple` on and adds `webkitdirectory` to the hidden input.
   *
   * @type {InputSignal<boolean>}
   * @default false
   * @memberOf DcfFileUploadComponent
   */
  readonly enableDirectoryMode = input<boolean>(false);

  /**
   * @description Custom handler used to preview the selected file.
   * @summary Allows callers to override the default preview behavior with a function-like callback.
   *
   * @type {InputSignal<FunctionLike | undefined>}
   * @memberOf DcfFileUploadComponent
   */
  readonly previewHandler = input<FunctionLike | undefined>(undefined);

  /**
   * @description Maximum file size allowed for upload.
   * @summary Specifies the maximum size (in MB) for files that can be uploaded.
   * Writable model: `ngOnInit` converts it from MB to bytes.
   *
   * @type {ModelSignal<number>}
   * @default 1
   * @memberOf DcfFileUploadComponent
   */
  readonly maxFileSize = model<number>(1);

  /**
   * @description Preview of the first file in the upload list.
   * @summary Stores the data URL of the first file in the upload list for preview purposes.
   * This is typically used to display a thumbnail or preview image.
   *
   * @type {string | undefined}
   * @memberOf DcfFileUploadComponent
   */
  previewFile: string | undefined = undefined;

  /**
   * @description Data URLs of the selected files, parallel to the `files` list.
   * @summary One entry per file in the same order as `files`: real `File` entries are read
   * as data URLs while restored `KeyValue` entries reuse their stored `source`. The card
   * grid reads thumbnails from this array; `previewFile` keeps the first entry for the
   * read branch and restore logic.
   *
   * @type {string[]}
   * @memberOf DcfFileUploadComponent
   */
  previewUrls: string[] = [];

  /**
   * @description List of files selected for upload.
   * @summary Contains the files selected by the user for upload. This array is updated
   * whenever files are added or removed from the upload list. Restored values are stored
   * as `KeyValue` records carrying the serialized source.
   *
   * @type {File[] | KeyValue[]}
   * @memberOf DcfFileUploadComponent
   */
  files: File[] | KeyValue[] = [];

  /**
   * @description List of errors encountered during file validation.
   * @summary Stores validation errors for files that do not meet the specified criteria,
   * such as file type or size restrictions. Each error includes the file name, size, and error message.
   *
   * @type {IFileUploadError[]}
   * @memberOf DcfFileUploadComponent
   */
  errors: IFileUploadError[] = [];

  /**
   * @description Indicates whether a drag operation is in progress.
   * @summary This flag is set to true when a file is being dragged over the upload area.
   * It is used to provide visual feedback to the user during drag-and-drop operations.
   *
   * @type {boolean}
   * @default false
   * @memberOf DcfFileUploadComponent
   */
  dragging: boolean = false;

  /**
   * @description Counter for drag events.
   * @summary Tracks the number of drag events to ensure proper handling of drag-and-drop
   * operations. The counter is decremented on drag leave and clamped at zero.
   *
   * @type {number}
   * @default 0
   * @memberOf DcfFileUploadComponent
   */
  private dragCounter: number = 0;

  /**
   * @description Resolves the accept list for the hidden input's `accept` attribute.
   * @summary Joins the configured array into a comma-separated attribute value (upstream
   * reassigned the `accept` field inside `ngOnInit`; signal inputs are read-only, see
   * MIGRATION NOTES 1).
   * @return {string} The comma-separated accept list.
   * @memberOf DcfFileUploadComponent
   */
  get acceptAttribute(): string {
    return resolveAcceptAttribute(this.accept());
  }

  /**
   * @description Human-readable label for the accepted file types.
   * @summary Formats the accept list for the empty-state hint: `mime/*` wildcards render as
   * the capitalized family name (`image/*` becomes `Image`), extension and exact mime
   * entries render as-is without the leading dot, and `*` renders as `any`.
   * @return {string} The comma-separated display label.
   * @memberOf DcfFileUploadComponent
   */
  get acceptLabel(): string {
    const accept = this.accept();
    const entries = Array.isArray(accept) ? accept : accept.split(',');
    return entries
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0)
      .map((entry) => {
        if (entry === '*') return 'any';
        if (entry.endsWith('/*')) return entry.charAt(0).toUpperCase() + entry.slice(1, -2);
        return entry.replace(/^\./, '');
      })
      .join(', ');
  }

  /**
   * @description Resolves the drop-area class set for the current component state.
   * @summary Joins the theme `dropArea.base` with the position/size knob classes
   * (`dcf-flex-{position}`, `dcf-text-{position}`, `dcf-{size}`) and exactly one state slot:
   * `dragging` while a drag hovers, `hasFiles` when the list holds files, `empty` otherwise.
   * @return {string} The composed drop-area class string.
   * @memberOf DcfFileUploadComponent
   */
  get dropAreaClasses(): string {
    const state = this.dragging
      ? this.resolvedTheme().dropArea.dragging
      : this.files.length
        ? this.resolvedTheme().dropArea.hasFiles
        : this.resolvedTheme().dropArea.empty;
    return [
      this.resolvedTheme().dropArea.base,
      `dcf-flex-${this.position()}`,
      `dcf-text-${this.position()}`,
      `dcf-${this.size()}`,
      state,
    ].join(' ');
  }

  /**
   * @description Lifecycle hook that is called after Angular has initialized all data-bound properties of a directive.
   * @summary Sets up the component by resolving the locale from the `name` anchor, enabling
   * directory mode if specified, and converting the maximum file size from megabytes to bytes
   * before running the base initialization (which restores any serialized value).
   *
   * @returns {Promise<void>}
   * @memberOf DcfFileUploadComponent
   */
  async ngOnInit(): Promise<void> {
    // locale namespace: the `locale` model defaults to `component.file_upload` and the base
    // `getLocale()` keeps an already-resolved namespace, so no name-based anchor is applied
    // here — engine-rendered instances carry the FIELD name in `name`, which is not a locale
    // root (BUG-22-09-2026-06).
    if (this.enableDirectoryMode()) {
      this.multiple.set(true);
    }
    // Convert maxFileSize from MB to bytes — guarded because the hook can fire twice when the
    // first change detection re-runs it after a manual invocation (must not double-convert)
    if (!this.initialized()) {
      this.maxFileSize.set(this.maxFileSize() * 1024 * 1024);
    }
    await this.initialize();
  }

  /**
   * @description Initializes the component value state after the base directive is ready.
   * @summary Restores any serialized value back into files and preview data after the parent initialization completes.
   *
   * @returns {Promise<void>} - A promise that resolves when initialization is complete.
   * @memberOf DcfFileUploadComponent
   */
  override async initialize(): Promise<void> {
    await super.initialize();
    await this.parseValue(true);
  }

  /**
   * @description Lifecycle hook that is called when a directive, pipe, or service is destroyed.
   * @summary Cleans up the component by calling the parent ngOnDestroy method and resetting only
   * the local component state. The parent form control is never touched on destruction, so the
   * form owner keeps its value after the component unmounts (review fix 10).
   *
   * @returns {Promise<void>}
   * @memberOf DcfFileUploadComponent
   */
  override async ngOnDestroy(): Promise<void> {
    await super.ngOnDestroy();
    this.clearErrors();
    this.previewFile = undefined;
    this.previewUrls = [];
    this.files = [];
  }

  /**
   * @description Handles the click event to trigger file selection.
   * @summary Simulates a click on the hidden file input element to open the file selection dialog.
   * This method is used to allow users to select files programmatically.
   *
   * @returns {Promise<void>}
   * @memberOf DcfFileUploadComponent
   */
  async handleClickToSelect(): Promise<void> {
    const element = this.viewComponent()?.nativeElement;
    if (element) {
      (element.querySelector('input[type="file"]') as HTMLInputElement | null)?.click();
    }
  }

  /**
   * @description Handles the file selection event.
   * @summary Processes the files selected by the user, validates them, and updates the file list.
   * This method is triggered when the user selects files using the file input element.
   *
   * @param {Event} event - The file selection event.
   * @returns {Promise<void> }
   * @memberOf DcfFileUploadComponent
   */
  async handleSelection(event: Event): Promise<void> {
    this.clearErrors();
    const input = event.target as HTMLInputElement;
    if (input.files) {
      const fileList = Array.from(input.files);
      await this.handleSelectionConfirm(fileList);
      input.value = '';
    }
  }

  /**
   * @description Handles the drop event for drag-and-drop file uploads.
   * @summary Processes the files dropped by the user, validates them, and updates the file list.
   * This method is triggered when the user drops files onto the upload area.
   *
   * @param {DragEvent} event - The drag-and-drop event.
   * @returns {void}
   * @memberOf DcfFileUploadComponent
   */
  handleDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragCounter = 0;
    this.dragging = false;
    // while the list has files the drop area ignores further drops (AC 12)
    if (this.files.length) return;
    this.clearErrors();
    if (!event.dataTransfer) return;
    const fileList = Array.from(event.dataTransfer.files);
    void this.handleSelectionConfirm(fileList);
  }

  /**
   * @description Handles the drag over event for drag-and-drop file uploads.
   * @summary Sets the dragging flag to true to provide visual feedback during drag-and-drop operations.
   * This method is triggered when the user drags files over the upload area.
   *
   * @param {DragEvent} event - The drag over event.
   * @returns {void}
   * @memberOf DcfFileUploadComponent
   */
  handleDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.files.length) {
      this.dragging = false;
      return;
    }
    this.dragging = true;
  }

  /**
   * @description Handles the drag enter event for drag-and-drop file uploads.
   * @summary Increments the drag counter and sets the dragging flag so the visual state
   * survives the nested enter/leave pairs fired while crossing child elements of the drop
   * area; a non-empty list never re-enters the drag state (AC 12 / review fix 8).
   *
   * @param {DragEvent} event - The drag enter event.
   * @returns {void}
   * @memberOf DcfFileUploadComponent
   */
  handleDragEnter(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.files.length) return;
    this.dragCounter++;
    this.dragging = true;
  }

  /**
   * @description Handles the drag leave event for drag-and-drop file uploads.
   * @summary Decrements the drag counter and clears the dragging flag when the counter reaches zero.
   * This method is triggered when the user drags files out of the upload area.
   *
   * @param {DragEvent} event - The drag leave event.
   * @returns {void}
   * @memberOf DcfFileUploadComponent
   */
  handleDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.dragCounter = Math.max(0, this.dragCounter - 1);
    if (this.dragCounter === 0) {
      this.dragging = false;
    }
  }

  /**
   * @description Clears the file list and validation errors.
   * @summary Resets the file upload component by clearing the selected files, preview, and
   * errors, setting the form control to `null` through the base `setValue` (keeping the local
   * value signal in sync), and emitting the standard change event so listeners observe the
   * cleared value (review fix 6).
   *
   * @returns {void}
   * @memberOf DcfFileUploadComponent
   */
  handleClear(): void {
    this.clearErrors();
    this.previewFile = undefined;
    this.previewUrls = [];
    this.files = [];
    this.setValue(null);
    this.changeEventEmit();
  }

  /**
   * @description Confirms the file selection and updates the component state.
   * @summary Validates each file in the selection, updates the file list, and emits
   * the change event. If multiple or directory mode is enabled, adds files to the existing list.
   * Otherwise, replaces the existing files with the new selection.
   *
   * @param {File[]} files - The array of files selected by the user.
   * @returns {Promise<void>}
   * @memberOf DcfFileUploadComponent
   */
  private async handleSelectionConfirm(files: File[]): Promise<void> {
    const validFiles: File[] = [];
    for (const file of files) {
      const isValid = this.validateFile(file);
      if (isValid === true) {
        validFiles.push(file);
      } else {
        this.errors.push({
          name: file.name,
          error: isValid,
          size: file.size,
        });
      }
    }
    if (this.multiple() || this.enableDirectoryMode()) {
      this.files = this.files.concat(validFiles);
    } else {
      // guard for the upstream `[validFiles[0]]` degenerate entry (MIGRATION NOTES 3)
      this.files = validFiles.length ? [validFiles[0]] : [];
    }
    if (this.files.length) {
      this.files = (this.files as File[]).sort((a, b): number => {
        const aIsImage = a?.['type']?.includes('image') ?? false;
        const bIsImage = b?.['type']?.includes('image') ?? false;
        if (aIsImage && !bIsImage) {
          return 1;
        }
        if (!aIsImage && bIsImage) {
          return -1;
        }
        return 0;
      });
      this.setValue(await this.parseValue());
    }
    await this.getPreview();
    this.changeEventEmit();
    this.changeDetectorRef.detectChanges();
  }

  /**
   * @description Converts between the component's internal file state and its serialized value.
   * @summary When `revert` is false, serializes the selected files into the form value: real
   * `File` entries are read as data URLs while restored `KeyValue` entries reuse their stored
   * `source`. When true, parses the current value back into the component file list (base64
   * data URLs and `files`-mode records) and restores the preview state.
   *
   * @param {boolean} [revert=false] - Whether to restore files from the current value instead of serializing them.
   * @returns {Promise<string | void>} - A serialized value when converting files to a form value, otherwise void.
   * @memberOf DcfFileUploadComponent
   */
  async parseValue(revert: boolean = false): Promise<string | void> {
    if (!revert) {
      const files = this.files as (File | KeyValue)[];
      if (files?.length) {
        if (this.valueType() === 'base64') {
          const urls: string[] = [];
          for (const entry of files) {
            const url =
              entry instanceof File
                ? (await this.getDataURLs(entry))?.[0]
                : ((entry as KeyValue)['source'] as string | undefined);
            // an unreadable entry serializes `undefined` rather than invalid content (AC 11)
            if (!url) return undefined;
            urls.push(url);
          }
          return JSON.stringify(urls);
        }
        const data: KeyValue[] = [];
        for (const entry of files) {
          const record =
            entry instanceof File
              ? { name: entry.name, size: entry.size, type: entry.type, source: (await this.getDataURLs(entry))?.[0] }
              : {
                  name: (entry as KeyValue)['name'],
                  size: (entry as KeyValue)['size'],
                  type: (entry as KeyValue)['type'],
                  source: (entry as KeyValue)['source'],
                };
          // a record without a usable source serializes `undefined` rather than bad content
          if (!record.source) return undefined;
          data.push(record as KeyValue);
        }
        return JSON.stringify(data);
      }
    }
    const value = this.value();
    if (!value) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(value as string);
    } catch (error: unknown) {
      // unparseable stored value: log and degrade empty (AC 7, MIGRATION NOTES 4)
      this.log.for(this.parseValue).error(`Error parsing file list: ${(error as Error)?.message || error}`);
      return;
    }
    const entries = Array.isArray(parsed) ? parsed : [parsed];
    if (!entries.length) return;
    this.files = entries
      .map((entry) => {
        if (typeof entry === 'string') {
          // restore requires the `data:` form: raw base64 payloads and the empty/short
          // strings the old pure-base64 pattern accepted are dropped (review fix 13)
          const mime = this.isBase64String(entry) && this.getFileMime(entry);
          if (!mime) return false;
          // no filename exists inside a data URL: the generic fallback replaces the
          // mime-family name ('image'/'text') that mangled every restore (review fix 13)
          return {
            name: 'file',
            type: mime,
            source: entry,
          } as KeyValue;
        }
        // `files`-mode records restore with their stored metadata intact (review fix 3)
        if (entry && typeof entry === 'object' && typeof (entry as KeyValue)['source'] === 'string') {
          return entry as KeyValue;
        }
        return false;
      })
      .filter(Boolean) as KeyValue[];
    await this.getPreview();
  }

  /**
   * @description Validates a single file against the component's constraints.
   * @summary Checks the file type and size against the accepted values and limits.
   * Returns true if the file is valid, or an error code if it is not.
   *
   * @param {File} file - The file to be validated.
   * @returns {true | string} - Returns true if valid, error code otherwise.
   * @memberOf DcfFileUploadComponent
   */
  private validateFile(file: File): true | string {
    return validateFileConstraints(file, this.accept(), this.maxFileSize());
  }

  /**
   * @description Displays a preview of the selected file in a lightbox.
   * @summary If the file is an image, its data URL is displayed in a modal lightbox.
   * The lightbox shows the image at its natural size, constrained to the viewport dimensions.
   * XML content is base64-decoded, parsed and presented in an inline modal, unless a
   * `previewHandler` overrides the built-in path entirely (door 2).
   *
   * @param {File | string} [file] - The file to be previewed. If not provided, the current preview file is used.
   * @param {string} [fileExtension] - The content-type prefix driving the preview branch.
   * @returns {Promise<void>}
   * @memberOf DcfFileUploadComponent
   */
  override preview = async (file: File | string, fileExtension: string = 'image/'): Promise<void> => {
    this.log.for(this).info(`Previewing file of type: ${fileExtension}`);
    // the caller handler replaces every built-in path entirely (door 2) and is checked
    // before any branch, including the image one that upstream skipped it for (review fix 7)
    const handler = this.previewHandler();
    if (handler && typeof handler === 'function') {
      return await handler(this, { data: file });
    }
    if (file instanceof File) {
      const dataUrl = await this.getDataURLs(file);
      if (dataUrl) {
        file = dataUrl[0];
      }
    }
    if (typeof file !== 'string') return;
    if (fileExtension.includes('image')) {
      // only validated `data:image/*;base64` URLs are built into `<img>` markup — the content
      // goes through the modal's bypassed innerHTML sink, and this charset can never close
      // the attribute or inject tags (review fix 1)
      if (!/^(data:image\/[a-z0-9.+-]+;base64,)?[a-z0-9+/=]+$/i.test(file)) return;
      return await presentNgxLightBoxModal(
        '<img src="' + file + '" style="max-width: 100%; height: auto;" />',
        // the helper's props describe signal inputs while callers hand plain props objects
        // (MIGRATION NOTES 10)
        { className: 'dcf-file-preview' },
        this.injector
      );
    }
    if (fileExtension.includes('xml')) {
      const decoded = this.decodeStoredContent(file);
      // undecodable or non-XML/non-image content no-ops instead of opening an empty
      // lightbox (review fix 11)
      if (decoded === undefined) return;
      // stored XML is shown as ESCAPED TEXT inside a <pre>: parsed XML is never
      // re-serialized into the modal's bypassed innerHTML sink (review fix 1)
      return await presentNgxInlineModal(`<pre>${this.escapeHtml(decoded)}</pre>`, {}, this.injector);
    }
  };

  /**
   * @description Decodes a stored base64/data-URL payload into its text content.
   * @summary Strips the `data:*;base64` prefix when present, strips whitespace and decodes the
   * remaining payload with `atob`. Returns `undefined` (logging the failure) when the payload
   * is not decodable, so callers can no-op instead of presenting broken content.
   *
   * @param {string} value - The stored data URL or raw base64 payload.
   * @return {string | undefined} The decoded text, or `undefined` when undecodable.
   * @memberOf DcfFileUploadComponent
   */
  private decodeStoredContent(value: string): string | undefined {
    try {
      const payload = value.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
      return atob(payload);
    } catch (error: unknown) {
      this.log.error((error as Error)?.message);
      return undefined;
    }
  }

  /**
   * @description Escapes HTML-significant characters in a string.
   * @summary Replaces `&`, `<`, `>`, `"` and `'` with their HTML entities so stored file
   * content can be embedded in markup without executing.
   *
   * @param {string} value - The raw text to escape.
   * @return {string} The escaped text.
   * @memberOf DcfFileUploadComponent
   */
  private escapeHtml(value: string): string {
    return escapeHtml(value);
  }

  /**
   * @description Resolves the previewable payload of a file-list entry.
   * @summary Restored `KeyValue` entries carry the serialized `source`; real `File` entries
   * fall back to the file object itself so `preview` reads its data URL.
   *
   * @param {File | KeyValue} file - The file-list entry to resolve.
   * @returns {File | string} - The serialized source when present, the file otherwise.
   * @memberOf DcfFileUploadComponent
   */
  fileSource(file: File | KeyValue): File | string {
    const source = (file as KeyValue)?.['source'] as string | undefined;
    return source || (file as File);
  }

  /**
   * @description Checks whether a file-list entry holds image content.
   * @summary Resolves the mime type from real `File` entries and restored `KeyValue` records
   * alike, driving the thumbnail/icon choice of the read-mode list rows.
   *
   * @param {File | KeyValue} file - The file-list entry to inspect.
   * @returns {boolean} - True when the entry's mime type starts with `image/`.
   * @memberOf DcfFileUploadComponent
   */
  isPreviewableImage(file: File | KeyValue): boolean {
    const type = file instanceof File ? file.type : (file as KeyValue)['type'];
    return typeof type === 'string' && type.startsWith('image');
  }

  /**
   * @description Opens the preview of a read-mode list row.
   * @summary Resolves the entry at the given index and forwards it to the standard `preview`
   * flow with the entry's mime type, keeping the row click contract of the read branch.
   *
   * @param {number} index - The index of the file entry in the `files` list.
   * @returns {void}
   * @memberOf DcfFileUploadComponent
   */
  handleReadPreview(index: number): void {
    const file = this.files[index] as File | KeyValue | undefined;
    if (!file) return;
    const type = file instanceof File ? file.type : ((file as KeyValue)['type'] as string | undefined);
    void this.preview(this.fileSource(file), type);
  }

  /**
   * @description Checks if a file is an image based on its MIME type.
   * @summary Determines if the file can be accepted as an image by checking
   * if its type starts with 'image/'.
   *
   * @param {File} file - The file to be checked.
   * @returns {boolean} - True if the file is an image, false otherwise.
   * @memberOf DcfFileUploadComponent
   */
  isImageFile(file: File): boolean {
    return file && file.type.startsWith('image/');
  }

  /**
   * @description Checks whether a string is a valid base64 payload or data URL.
   * @summary Supports both raw base64 strings and `data:*;base64` URLs for file reconstruction and preview handling.
   *
   * @param {string} value - The string to validate.
   * @returns {boolean} - True when the string matches a base64 or base64 data URL pattern.
   * @memberOf DcfFileUploadComponent
   */
  isBase64String(value: string): boolean {
    const pure = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
    const dataUrl = /^data:([a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+);base64,[A-Za-z0-9+/]+={0,2}$/;
    return !!value && (pure.test(value) || dataUrl.test(value));
  }

  /**
   * @description Extracts the MIME type from a base64 data URL.
   * @summary Parses the `data:` prefix and returns the embedded MIME type so files can be reconstructed
   * with the correct content type.
   *
   * @param {string} base64 - The base64 data URL to inspect.
   * @returns {string} - The extracted MIME type or an empty string when none is present.
   * @memberOf DcfFileUploadComponent
   */
  getFileMime(base64: string): string {
    const match = base64.match(/^data:(.*?);base64,/);
    return match ? match[1] : '';
  }

  /**
   * @description Removes a file from the selection.
   * @summary Updates the file list to exclude the file at the specified index, re-serializes
   * the remaining list into the form control (review fix 2), emits the change event and
   * updates the preview if necessary.
   *
   * @param {number} index - The index of the file to be removed.
   * @returns {Promise<void>}
   * @memberOf DcfFileUploadComponent
   */
  async handleRemove(index: number): Promise<void> {
    if (index <= this.files.length) {
      this.files = [...this.files.filter((_, i) => i !== index)];
    }
    // re-serialize so the control and the emitted payload carry the post-removal list
    // (null when the list empties, review fix 2)
    this.setValue(this.files.length ? await this.parseValue() : null);
    // refresh the preview while two or fewer files remain (post-removal, MIGRATION NOTES 5)
    if (this.files.length <= 2) {
      await this.getPreview();
    }
    this.changeEventEmit();
  }

  /**
   * @description Retrieves the preview image for the selected files.
   * @summary If the first selected file is an image, its data URL is retrieved and set as the preview.
   * If the file is not an image, the preview is cleared.
   *
   * @returns {Promise<void>}
   * @memberOf DcfFileUploadComponent
   */
  private async getPreview(): Promise<void> {
    this.previewFile = undefined;
    this.previewUrls = [];
    if (!this.files?.length) {
      this.changeDetectorRef.markForCheck();
      return;
    }
    const urls: string[] = [];
    for (const file of this.files) {
      if (file instanceof File) {
        const dataUrl = await this.getDataURLs(file);
        urls.push(dataUrl?.[0] ?? '');
      } else {
        urls.push(((file as KeyValue)['source'] as string | undefined) ?? '');
      }
    }
    this.previewUrls = urls;
    this.previewFile = urls[0] || undefined;
    this.changeDetectorRef.markForCheck();
  }

  /**
   * @description Emits the standard change event for the file upload field.
   * @summary Emits the field directive's standard `changeEvent` (L-009) with the serialized
   * form value as the `value` payload plus the component event name and component name (door 4).
   *
   * @returns {void}
   * @memberOf DcfFileUploadComponent
   */
  private changeEventEmit(): void {
    this.changeEvent.emit({
      value: this.value() as string | undefined,
      name: ComponentEventNames.Change,
      component: this.name(),
    } as InputChangeEventDetail);
  }

  /**
   * @description Retrieves the data URLs for the selected files.
   * @summary Converts the selected image files to data URLs using FileReader.
   * The resulting data URLs can be used for previewing images in the browser.
   *
   * @param {File[] | File} [files] - The files for which to generate data URLs.
   * If not provided, the currently selected files are used.
   *
   * @returns {Promise<string[] | undefined>} - A promise that resolves to an array of data URLs, or undefined if an error occurs.
   * @memberOf DcfFileUploadComponent
   */
  async getDataURLs(files?: File[] | File): Promise<string[] | undefined> {
    if (!files) {
      files = this.files as File[];
    }
    files = !Array.isArray(files) ? [files] : files;
    return this.readFile(files)
      .then((urls) => {
        // validate generated DataURLs
        const invalid = urls.some((u) => !this.isValidDataURL(u));
        if (invalid) return undefined;
        // always the full array, regardless of `multiple` — the per-record `source` and
        // single-file serialization take the first entry explicitly (review fix 5)
        return urls;
      })
      .catch(() => {
        return undefined;
      });
  }

  /**
   * @description Validates the format of a data URL.
   * @summary Checks if the data URL is a non-empty string and matches the expected pattern
   * for base64-encoded image data URLs. Uses a regular expression to validate the format.
   *
   * @param {string | undefined} dataURL - The data URL to be validated.
   * @returns {boolean} - True if the data URL is valid, false otherwise.
   * @memberOf DcfFileUploadComponent
   */
  private isValidDataURL(dataURL: string | undefined): boolean {
    if (!dataURL || typeof dataURL !== 'string') {
      return false;
    }

    // Regex para qualquer MIME type seguido de ;base64
    const match = dataURL.match(/^data:([a-zA-Z0-9.+-\\/]+);base64,([A-Za-z0-9+/=\s]+)$/);
    if (!match) return false;

    const payload = match[2];
    try {
      if (typeof atob === 'function') {
        // remove espaços e tenta decodificar
        atob(payload.replace(/\s+/g, ''));
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * @description Clears all error messages from the component.
   * @summary Resets the error state, removing all error messages from the display.
   *
   * @returns {void}
   * @memberOf DcfFileUploadComponent
   */
  private clearErrors(): void {
    this.errors = [];
  }

  /**
   * @description Reads the selected files as data URLs.
   * @summary Uses the FileReader API to read each file as a data URL.
   * Returns a promise that resolves to an array of data URLs.
   *
   * @param {File[]} files - The files to be read.
   * @returns {Promise<string[]>} - A promise that resolves to an array of data URLs.
   * @memberOf DcfFileUploadComponent
   */
  private readFile(files: File[]): Promise<string[]> {
    return Promise.all(
      files.map(
        (file) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(reader.error);
            reader.onload = () => resolve(String(reader.result || ''));
            reader.readAsDataURL(file);
          })
      )
    );
  }
}
