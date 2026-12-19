import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal, signal, type WritableSignal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { of, throwError } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { provideRouter } from '@angular/router';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { AtFileComposerComponent } from './at-file-composer.component';
import { AtFileService } from '../../services/AtFileService';
import type { AtFileSearchResult, AtFileSettings } from '../../types';
import { atFileComposerTheme } from './theme';

let mediaDark: WritableSignal<boolean>;

function mediaProvider(): { provide: unknown; useValue: unknown } {
  mediaDark = signal(false);
  return {
    provide: NgxMediaService,
    useValue: {
      isDarkModeSignal: mediaDark,
      toggleClass: (host: { nativeElement: HTMLElement }, name: string, enabled: boolean) =>
        host.nativeElement.classList.toggle(name, enabled),
    },
  };
}

const SETTINGS: AtFileSettings = {
  enabled: true,
  ignoreFiles: ['desktop.ini'],
  ignoreFilesConfigured: false,
  workspaceIgnoreFiles: [],
  ignorePastedMentions: true,
};

const SEARCH: AtFileSearchResult = {
  files: [
    { path: '/workspace/README.md', relative: 'README.md', kind: 'file' },
    { path: '/workspace/src', relative: 'src', kind: 'dir' },
    { path: '/workspace/src/index.ts', relative: 'src/index.ts', kind: 'file' },
  ],
  truncated: false,
};

interface MountOptions {
  settings?: AtFileSettings;
  search?: AtFileSearchResult;
}

function fakeTranslate(): TranslateService {
  const translations: Record<string, string> = {};
  return {
    instant: (key: string): string => translations[key] ?? key,
    get: (key: string) => of(translations[key] ?? key),
    onLangChange: of({ lang: 'en' }),
    onTranslationChange: of({}),
    onDefaultLangChange: of({}),
    onFallbackLangChange: of({}),
    getCurrentLang: (): string => 'en',
    getFallbackLang: (): string => 'en',
    getParsedResult:
      (translations: unknown) =>
      (key: string): string =>
        (translations as Record<string, string>)[key] ?? key,
  } as unknown as TranslateService;
}

function mount(
  inputs: Record<string, unknown> = {},
  options: MountOptions = {}
): { fixture: ComponentFixture<AtFileComposerComponent>; http: HttpTestingController } {
  const fixture = TestBed.createComponent(AtFileComposerComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  const http = TestBed.inject(HttpTestingController);
  http.expectOne('/files/settings').flush(options.settings ?? SETTINGS);
  if ((options.settings ?? SETTINGS).enabled !== false) {
    http.expectOne('/files/search').flush(options.search ?? SEARCH);
  }
  fixture.detectChanges();
  return { fixture, http };
}

function element(fixture: ComponentFixture<AtFileComposerComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function expectSlotRendered(fixture: ComponentFixture<AtFileComposerComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(element(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

function textarea(fixture: ComponentFixture<AtFileComposerComponent>): HTMLTextAreaElement {
  return element(fixture).querySelector('.chat-composer__input') as HTMLTextAreaElement;
}

function typeInto(fixture: ComponentFixture<AtFileComposerComponent>, value: string): void {
  const input = textarea(fixture);
  input.value = value;
  input.selectionStart = value.length;
  input.selectionEnd = value.length;
  input.dispatchEvent(new Event('input'));
  fixture.detectChanges();
}

function pasteEvent(text: string): Event {
  const event = new Event('paste', { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: { getData: () => text },
  });
  return event;
}

describe('AtFileComposerComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AtFileComposerComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        mediaProvider(),
        { provide: TranslateService, useValue: fakeTranslate() },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    TestBed.resetTestingModule();
  });

  it('loads settings and the index on mount and renders the dock', () => {
    const { fixture } = mount({ value: 'hello @README.md' });

    expect(fixture.componentInstance.enabled()).toBe(true);
    expect(fixture.componentInstance.entries()).toHaveLength(3);
    expect(element(fixture).querySelector('.at-file-dock')).not.toBeNull();
    expect(element(fixture).querySelector('.at-file-picker')).toBeNull();
  });

  it('re-emits the inner composer slashQuery value and null', () => {
    const { fixture } = mount();
    const emitted: Array<string | null> = [];
    fixture.componentInstance.slashQueryEvent.subscribe((value) => emitted.push(value));

    typeInto(fixture, '/sum');
    typeInto(fixture, '/sum x');

    expect(emitted).toEqual(['sum', null]);
  });

  it('opens the picker when an @ query becomes active', () => {
    const { fixture } = mount();

    typeInto(fixture, '@sr');
    fixture.detectChanges();

    expect(fixture.componentInstance.atQuery()).toBe('sr');
    expect(element(fixture).querySelector('.at-file-picker')).not.toBeNull();
    expect(
      Array.from(element(fixture).querySelectorAll('.at-file-picker__name')).map((node) => node.textContent?.trim())
    ).toContain('src');
  });

  it('inserts a directory reference with a trailing slash', () => {
    const { fixture } = mount();

    typeInto(fixture, 'look @sr');
    fixture.componentInstance.onPicked({
      path: '/workspace/src',
      relative: 'src',
      kind: 'dir',
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.draft()).toBe('look @src/ ');
    expect(textarea(fixture).value).toBe('look @src/ ');
    expect(fixture.componentInstance.atQuery()).toBeNull();
  });

  it('inserts a file reference without a trailing slash', () => {
    const { fixture } = mount();

    typeInto(fixture, 'look @RE');
    fixture.componentInstance.onPicked({
      path: '/workspace/README.md',
      relative: 'README.md',
      kind: 'file',
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.draft()).toBe('look @README.md ');
  });

  it('delegates picker navigation and pick to the picker', () => {
    const { fixture } = mount();

    typeInto(fixture, '@s');
    const picker = fixture.componentInstance.picker();
    const picked: string[] = [];
    picker?.pickEvent.subscribe((entry) => picked.push(entry.relative));

    fixture.componentInstance.onNavigate(1);
    expect(picker?.activeIndex()).toBe(1);
    fixture.componentInstance.onPick();

    expect(picked).toEqual(['src/index.ts']);
  });

  it('protects pasted @ tokens when the setting is on', () => {
    const { fixture } = mount();
    const event = pasteEvent('look @README.md');
    element(fixture).querySelector('.at-file-composer')!.dispatchEvent(event);
    fixture.detectChanges();

    expect(event.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.draft()).toBe('look @\u2060README.md');
    expect(textarea(fixture).value).toBe('look @\u2060README.md');
  });

  it('leaves pasted text untouched when the setting is off', () => {
    const { fixture } = mount({}, { settings: { ...SETTINGS, ignorePastedMentions: false } });
    const event = pasteEvent('look @README.md');
    element(fixture).querySelector('.at-file-composer')!.dispatchEvent(event);
    fixture.detectChanges();

    expect(event.defaultPrevented).toBe(false);
    expect(fixture.componentInstance.draft()).toBe('');
  });

  it('removes a dock reference from the draft', () => {
    const { fixture } = mount({ value: 'hello @README.md' });

    (element(fixture).querySelector('.at-file-dock__remove') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.draft()).toBe('hello ');
    expect(textarea(fixture).value).toBe('hello ');
    expect(element(fixture).querySelector('.at-file-dock')).toBeNull();
  });

  it('shows the error state when settings cannot be loaded', () => {
    const fixture = TestBed.createComponent(AtFileComposerComponent);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/files/settings').flush({ message: 'settings down' }, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    const alert = element(fixture).querySelector('.at-file-composer__error') as HTMLElement;
    expect(alert).not.toBeNull();
    expect(alert.textContent).toContain('Workspace paths are unavailable.');
    expect(alert.textContent?.trim().length).toBeGreaterThan(0);
    http.expectNone('/files/search');
    expect(element(fixture).querySelector('.at-file-picker')).toBeNull();
  });

  it('renders a plain object error body as JSON, never [object Object]', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [AtFileComposerComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        mediaProvider(),
        { provide: TranslateService, useValue: fakeTranslate() },
        {
          provide: AtFileService,
          useValue: {
            getSettings: () => of(SETTINGS),
            search: () => throwError(() => ({ code: 'E_INDEX', detail: 'index down' })),
          },
        },
      ],
    });

    const fixture = TestBed.createComponent(AtFileComposerComponent);
    fixture.detectChanges();
    fixture.detectChanges();

    const alert = element(fixture).querySelector('.at-file-composer__error') as HTMLElement;
    expect(alert).not.toBeNull();
    const text = alert.textContent ?? '';
    expect(text).not.toContain('[object Object]');
    expect(text).toContain('E_INDEX');
    expect(text).toContain('index down');
  });

  it("renders an object error body's message field without JSON stringifying it", () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [AtFileComposerComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        mediaProvider(),
        { provide: TranslateService, useValue: fakeTranslate() },
        {
          provide: AtFileService,
          useValue: {
            getSettings: () => of(SETTINGS),
            search: () =>
              throwError(() => ({
                message: 'workspace index unavailable',
                code: 'E_INDEX',
              })),
          },
        },
      ],
    });

    const fixture = TestBed.createComponent(AtFileComposerComponent);
    fixture.detectChanges();
    fixture.detectChanges();

    const alert = element(fixture).querySelector('.at-file-composer__error') as HTMLElement;
    expect(alert).not.toBeNull();
    const text = alert.textContent ?? '';
    expect(text).toContain('workspace index unavailable');
    expect(text).not.toContain('[object Object]');
    expect(text).not.toContain('"message"');
  });

  it('stays inert when the feature is disabled in settings', () => {
    const { fixture, http } = mount({}, { settings: { ...SETTINGS, enabled: false } });

    http.expectNone('/files/search');
    expect(element(fixture).querySelector('.at-file-picker')).toBeNull();

    typeInto(fixture, '@src');
    fixture.detectChanges();

    expect(fixture.componentInstance.pickerOpen()).toBe(false);
    expect(element(fixture).querySelector('.at-file-picker')).toBeNull();
  });

  it('shows the truncated note in the open picker', () => {
    const { fixture } = mount({}, { search: { ...SEARCH, truncated: true } });

    typeInto(fixture, '@s');
    fixture.detectChanges();

    expect(element(fixture).querySelector('.at-file-picker__status')?.textContent).toContain('truncated');
  });

  it('renders the root and surface theme slots on mount', () => {
    const { fixture } = mount();

    expectSlotRendered(fixture, atFileComposerTheme.root);
    expectSlotRendered(fixture, atFileComposerTheme.surface);
  });

  it('renders the picker theme slot for an active @ query', () => {
    const { fixture } = mount();

    typeInto(fixture, '@sr');
    fixture.detectChanges();

    expectSlotRendered(fixture, atFileComposerTheme.picker);
  });

  it('renders the error theme slot when settings cannot be loaded', () => {
    const fixture = TestBed.createComponent(AtFileComposerComponent);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/files/settings').flush({ message: 'settings down' }, { status: 500, statusText: 'Server Error' });
    fixture.detectChanges();

    expectSlotRendered(fixture, atFileComposerTheme.error);
  });

  it('exposes the IDecafComponent surface and joins caller classes', () => {
    const { fixture } = mount({ className: 'caller-class' });
    const instance = fixture.componentInstance;

    expect(isSignal(instance.value)).toBe(true);
    expect(isSignal(instance.className)).toBe(true);
    expect(isSignal(instance.uid)).toBe(true);
    expect(isSignal(instance.locale)).toBe(true);
    expect(isSignal(instance.refreshing)).toBe(true);
    expect(isSignal(instance.enableDarkMode)).toBe(true);
    expect(instance.uid()).toMatch(/^dcf-at-file-composer-/);
    expect(instance.enableDarkMode()).toBe(true);
    expect(element(fixture).querySelector('.at-file-composer')?.classList.contains('caller-class')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const { fixture } = mount();

    mediaDark.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains('dcf-palette-dark')).toBe(false);
  });
});
