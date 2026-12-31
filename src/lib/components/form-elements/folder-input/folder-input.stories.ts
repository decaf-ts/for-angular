import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import { darkStory } from 'src/stories/utils/dark-mode';
import { storySections } from 'src/stories/utils/story-frame';
import { getStoryMeta } from 'src/stories/utils/story-meta';
import { DcfInputFieldComponent } from '../input-field/input-field.component';
import { DcfFolderInputComponent } from './folder-input.component';
import type {
  FolderInputListFoldersHandler,
  FolderInputPickFolderHandler,
  IFolderInputEntry,
  IFolderInputListing,
} from './folder-input.component';

/** Seed of the in-memory tree every story instance starts from. */
const SEED_TREE: Record<string, IFolderInputEntry[]> = {
  '/projects': [
    { name: 'atlas', path: '/projects/atlas', badge: 'Git', icon: 'folder-code' },
    { name: 'reports', path: '/projects/reports' },
    { name: 'archive', path: '/projects/archive' },
  ],
  '/projects/atlas': [
    { name: 'src', path: '/projects/atlas/src' },
    { name: 'docs', path: '/projects/atlas/docs' },
    {
      name: 'a-very-long-folder-name-for-a-long-content-check',
      path: '/projects/atlas/a-very-long-folder-name-for-a-long-content-check',
    },
  ],
  '/projects/atlas/src': [],
  '/projects/atlas/docs': [{ name: 'guides', path: '/projects/atlas/docs/guides' }],
  '/projects/reports': [{ name: '2026', path: '/projects/reports/2026' }],
  '/projects/archive': [],
};

/** Resolves after a short delay so the loading state is visible in the canvas. */
const settle = (ms = 150): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * In-memory folder tree answering `listFolders`, `createFolder` and `pickFolder` without a server.
 * @param {Object} [options] - Behaviour switches.
 * @param {boolean} [options.empty] - List no folders.
 * @param {boolean} [options.fail] - Reject the listing with an error message.
 * @param {boolean} [options.loading] - Never resolve the listing (shows the loading state).
 * @return {Object} The handlers registry for the component.
 */
function memoryHandlers(options: { empty?: boolean; fail?: boolean; loading?: boolean } = {}): Record<string, unknown> {
  const tree: Record<string, IFolderInputEntry[]> = Object.fromEntries(
    Object.entries(SEED_TREE).map(([path, folders]) => [path, folders.map((folder) => ({ ...folder }))])
  );
  const listFolders: FolderInputListFoldersHandler = async (path?: string): Promise<IFolderInputListing> => {
    if (options.loading) return new Promise<IFolderInputListing>(() => undefined);
    await settle();
    if (options.fail) throw new Error('The server refused to list this folder');
    const listed = path || '/projects';
    return { path: listed, folders: options.empty ? [] : [...(tree[listed] ?? [])] };
  };
  const createFolder = async (parent: string, name: string): Promise<IFolderInputEntry> => {
    await settle();
    const entry: IFolderInputEntry = { name, path: `${parent}/${name}` };
    tree[parent] = [...(tree[parent] ?? []), entry];
    tree[entry.path] = [];
    return entry;
  };
  const pickFolder: FolderInputPickFolderHandler = async () => ({ name: 'atlas', path: '/projects/atlas' });
  return { listFolders, createFolder, pickFolder };
}

/** Opens the folder tree of the first field in the canvas and waits for the listing. */
const openFirst = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
  canvasElement.querySelector<HTMLButtonElement>('[data-folder-toggle] button')?.click();
  await settle(300);
};

/** Opens the folder tree of every field in the canvas and waits for the listings. */
const openAll = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
  for (const button of Array.from(canvasElement.querySelectorAll<HTMLButtonElement>('[data-folder-toggle] button'))) {
    button.click();
  }
  await settle(300);
};

/** Opens the tree and the inline new folder row. */
const openNewFolder = async ({ canvasElement }: { canvasElement: HTMLElement }): Promise<void> => {
  await openFirst({ canvasElement });
  canvasElement.querySelector<HTMLButtonElement>('[data-folder-new] button')?.click();
  await settle(150);
};

/**
 * @module lib/components/form-elements/folder-input/folder-input.stories
 * @description Storybook stories for DcfFolderInputComponent in the standard meta pattern (real
 * component as the meta target, no host classes, helper-owned shell).
 * @summary Coverage: the args-driven `Default` canvas; the `States` gallery (prefilled, required,
 * hint, disabled, read-only branch, error, success); `Browse options` (tree only, chooser only,
 * `browse=false` plain field, list-only handler); `Tree open` with the in-memory tree; `New folder`
 * inline row; `Loading`, `Empty` and `Error` tree states; `Root path` and `Windows paths`; `Long
 * content`; `Side by side` (the folder input beside a plain `ngx-decaf-input` for geometry and
 * style comparison); the `theme` override story; and the closing `Dark mode` and `Dark mode
 * (open)` stories that enter in dark and carry the in-canvas theme toggle. Every handler (`listFolders`,
 * `createFolder`, `pickFolder`) runs against the in-memory tree; every output
 * (`inputEvent`/`changeEvent`/`blurEvent`/`focusEvent`/`folderChosenEvent`) is wired with `fn()`.
 */
const meta: Meta<DcfFolderInputComponent> = {
  title: 'For Angular/Form Elements/Folder Input',
  component: DcfFolderInputComponent,
  ...getStoryMeta([DcfInputFieldComponent], [], {
    parameters: { dcfFrame: 'small' },
    args: {
      theme: undefined,
      label: 'Folder',
      placeholder: 'Choose or type a path',
      value: '',
      required: false,
      disabled: false,
      readonly: false,
      error: false,
      success: false,
      hint: '',
      browse: true,
      startPath: '',
      rootPath: '',
      newFolder: true,
      handlers: memoryHandlers(),
      inputEvent: fn(),
      changeEvent: fn(),
      blurEvent: fn(),
      focusEvent: fn(),
      folderChosenEvent: fn(),
    },
    argTypes: {
      label: { control: 'text', description: 'Field label rendered above the row' },
      placeholder: { control: 'text', description: 'Placeholder inside the text input' },
      value: { control: 'text', description: 'Current folder path (pre-fills the field)' },
      required: { control: 'boolean', description: 'Renders the required marker on the label' },
      disabled: { control: 'boolean', description: 'Disables the input and its two icon buttons' },
      readonly: { control: 'boolean', description: 'Switches to the read-only branch (label plus static path)' },
      error: { control: 'boolean', description: 'Applies the error border and focus ring' },
      success: { control: 'boolean', description: 'Applies the success palette (default palette)' },
      hint: { control: 'text', description: 'Helper text under the field' },
      browse: { control: 'boolean', description: 'false turns both browse buttons off (plain typed field)' },
      startPath: { control: 'text', description: 'Folder the tree opens at' },
      rootPath: { control: 'text', description: 'Screen bound of the tree (not an access control)' },
      newFolder: { control: 'boolean', description: 'Offers the inline New folder row when createFolder exists' },
      handlers: {
        control: false,
        description: 'Handlers registry: listFolders, createFolder, pickFolder',
      },
      theme: { control: 'object', description: 'Partial override of the component theme' },
    },
  }),
};

export default meta;
type Story = StoryObj<DcfFolderInputComponent>;

/**
 * Default canvas: all content comes from inputs, so the pure args render drives Controls live.
 */
export const Default: Story = {};

/**
 * Field states side by side: prefilled, required, hint, disabled, the read-only branch, error and
 * success.
 */
export const States: Story = {
  name: 'States',
  render: () => ({
    template: `
      <div class="space-y-4">
        <ngx-decaf-folder-input label="Prefilled" value="/projects/atlas"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Required" placeholder="Pick a folder" [required]="true"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="With hint" placeholder="Pick a folder" hint="Use a project folder"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Disabled" value="/projects/atlas" [disabled]="true"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Read only" value="/projects/atlas" [readonly]="true"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Error" value="/projects/atlas" [error]="true" hint="This folder is not allowed"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Success" value="/projects/atlas" [success]="true"></ngx-decaf-folder-input>
      </div>
    `,
  }),
};

/**
 * The folder input beside a plain `ngx-decaf-input` and a date `ngx-decaf-input` holding a value
 * (its clear strip): field height, padding-left, font-size and border match the plain input, and
 * the folder strip matches the clear strip (width, left radius, divider); geometry proof in the
 * browser.
 */
export const SideBySide: Story = {
  name: 'Side by side',
  render: () => ({
    props: { handlers: memoryHandlers() },
    template: `
      <div class="space-y-4">
        <ngx-decaf-folder-input
          label="Folder input"
          value="/projects/atlas"
          [handlers]="handlers"
        ></ngx-decaf-folder-input>
        <ngx-decaf-input label="Plain input" value="/projects/atlas"></ngx-decaf-input>
        <ngx-decaf-input label="Date input" type="date" value="2026-12-28"></ngx-decaf-input>
      </div>
    `,
  }),
};

/**
 * Browse affordances side by side: both buttons (folder strip at the START of the field, tree
 * chevron alone at the END), tree only (no chooser handler in a browser without
 * `showDirectoryPicker`), chooser only (strip at the start, plain text after it), and `browse=false`
 * (plain typed field, no strip).
 */
export const BrowseOptions: Story = {
  name: 'Browse options',
  render: () => ({
    props: {
      both: memoryHandlers(),
      listOnly: { listFolders: memoryHandlers().listFolders },
      pickOnly: { pickFolder: memoryHandlers().pickFolder },
      none: memoryHandlers(),
    },
    template: `
      <div class="space-y-4">
        <ngx-decaf-folder-input label="Tree and chooser" [handlers]="both"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Tree only" [handlers]="listOnly"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Chooser only" [handlers]="pickOnly"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="browse=false" [handlers]="none" [browse]="false"></ngx-decaf-folder-input>
      </div>
    `,
  }),
};

/**
 * The folder tree open over the in-memory tree: clickable path, up row (disabled at the root), a
 * row per folder with badge and icon, "Use this folder" and "New folder".
 */
export const TreeOpen: Story = {
  name: 'Tree open',
  args: { startPath: '/projects', value: '/projects/atlas' },
  play: openFirst,
};

/**
 * The inline new folder row at the bottom of the panel.
 */
export const NewFolder: Story = {
  name: 'New folder',
  args: { startPath: '/projects', value: '/projects/atlas' },
  play: openNewFolder,
};

/**
 * Loading state: a listing still in flight shows the skeleton rows and the status region.
 */
export const Loading: Story = {
  name: 'Loading',
  args: { startPath: '/projects', handlers: memoryHandlers({ loading: true }) },
  play: openFirst,
};

/**
 * Empty state: the listed folder has no child folder.
 */
export const Empty: Story = {
  name: 'Empty',
  args: { startPath: '/projects', handlers: memoryHandlers({ empty: true }) },
  play: openFirst,
};

/**
 * Error state: a failing listing shows its message under the field and in the panel with Retry.
 */
export const ErrorState: Story = {
  name: 'Error',
  args: { startPath: '/projects', handlers: memoryHandlers({ fail: true }) },
  play: openFirst,
};

/**
 * `rootPath` bounds the tree on screen: the path steps start at it and the up row stops there.
 */
export const RootPath: Story = {
  name: 'Root path',
  args: { startPath: '/projects/atlas', rootPath: '/projects', newFolder: false },
  play: openFirst,
};

/**
 * Windows paths: drive root, backslash separators and the drive-rooted path bar.
 */
export const WindowsPaths: Story = {
  name: 'Windows paths',
  render: () => ({
    props: {
      handlers: {
        listFolders: async (path?: string) => ({
          path: path ?? 'C:\\Users\\Ana',
          folders: [{ name: 'Loja', path: 'C:\\Users\\Ana\\Loja' }],
          parent: 'C:\\Users',
        }),
      },
    },
    template: `
      <ngx-decaf-folder-input
        label="Windows folder"
        value="C:\\Users\\Ana"
        [handlers]="handlers"
      ></ngx-decaf-folder-input>
    `,
  }),
  play: openFirst,
};

/**
 * Long folder names truncate inside the row; the path bar wraps.
 */
export const LongContent: Story = {
  name: 'Long content',
  args: { startPath: '/projects/atlas', value: '/projects/atlas' },
  play: openFirst,
};

/**
 * `theme` input bound as a partial override of the component theme.
 */
export const ThemeOverride: Story = {
  name: 'Theme override',
  args: { theme: undefined },
  render: (args) => ({
    props: args,
    template: `<ngx-decaf-folder-input [theme]="theme" label="Folder" placeholder="Choose or type a path"></ngx-decaf-folder-input>`,
  }),
};

/**
 * Dark mode: the folder input tokens under the dark palette — field states, both browse buttons,
 * read-only, `browse=false` and a hint. Enters in dark mode and carries the in-canvas theme toggle.
 */
export const DarkMode: Story = {
  ...darkStory(
    storySections({
      Field: `
        <ngx-decaf-folder-input label="Default" placeholder="Choose or type a path" [handlers]="handlers"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Prefilled" value="/projects/atlas" [handlers]="handlers"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="With hint" placeholder="Choose or type a path" hint="Use a project folder"></ngx-decaf-folder-input>
      `,
      States: `
        <ngx-decaf-folder-input label="Disabled" value="/projects/atlas" [disabled]="true"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Read only" value="/projects/atlas" [readonly]="true"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Error" value="/projects/atlas" [error]="true" hint="This folder is not allowed"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="Success" value="/projects/atlas" [success]="true"></ngx-decaf-folder-input>
        <ngx-decaf-folder-input label="No browse" placeholder="Plain typed path" [browse]="false"></ngx-decaf-folder-input>
      `,
    }),
    () => ({ handlers: memoryHandlers() })
  ),
  name: 'Dark mode',
};

/**
 * Dark palette with the folder tree panel open.
 */
export const DarkOpen: Story = {
  name: 'Dark mode (open)',
  decorators: DarkMode.decorators,
  args: { startPath: '/projects', value: '/projects/atlas', handlers: memoryHandlers() },
  play: openAll,
};
