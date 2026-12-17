import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef, isSignal, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { NgxMediaService } from '@decaf-ts/for-angular';

import { DcfChatIconComponent } from '../chat-icon/chat-icon.component';
import { DcfChatReferenceTextComponent } from './chat-reference-text.component';
import {
  hasReferenceTokens,
  parseReferenceTokens,
  referenceBasename,
} from './reference-tokens';
import type { ReferenceChipToken } from './reference-tokens';
import { chatReferenceTextTheme } from './theme';

let dark = signal(false);

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatReferenceTextComponent> {
  const fixture = TestBed.createComponent(DcfChatReferenceTextComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatReferenceTextComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function chips(fixture: ComponentFixture<DcfChatReferenceTextComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('.dcf-chat-reference-text__chip')) as HTMLElement[];
}

/**
 * Asserts one theme slot renders: scans the DOM for ONE element carrying every token of the
 * slot's class string, then asserts each token individually (theme contract rule).
 */
function expectSlotRendered(root: HTMLElement, classes: string, message: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const host = Array.from(root.querySelectorAll('*')).find((node) =>
    tokens.every((token) => node.classList.contains(token))
  );
  expect(host, `${message}: no element carries the full slot class list`).toBeTruthy();
  for (const token of tokens) {
    expect((host as HTMLElement).classList.contains(token), `${message}: missing "${token}"`).toBe(true);
  }
}

describe('chat reference text parser', () => {
  it('splits text and reference chips in document order', () => {
    expect(parseReferenceTokens('see @src/index.ts and /summarize')).toEqual([
      { kind: 'text', value: 'see ' },
      { kind: 'reference', reference: 'file', value: 'src/index.ts', label: 'index.ts', raw: '@src/index.ts' },
      { kind: 'text', value: ' and ' },
      { kind: 'reference', reference: 'skill', value: 'summarize', label: '/summarize', raw: '/summarize' },
    ]);
  });

  it('classifies a trailing slash as a folder reference', () => {
    expect(parseReferenceTokens('open @src/agent/ now')).toEqual([
      { kind: 'text', value: 'open ' },
      { kind: 'reference', reference: 'folder', value: 'src/agent', label: 'agent', raw: '@src/agent/' },
      { kind: 'text', value: ' now' },
    ]);
  });

  it('keeps email addresses and mid-path slashes as plain text', () => {
    const tokens = parseReferenceTokens('mail a@b.com or src/index.ts');

    expect(tokens).toEqual([{ kind: 'text', value: 'mail a@b.com or src/index.ts' }]);
    expect(hasReferenceTokens('mail a@b.com or src/index.ts')).toBe(false);
  });

  it('strips trailing punctuation from a mention and leaves it in the text run', () => {
    const tokens = parseReferenceTokens('see @src/index.ts, then');

    expect(tokens).toEqual([
      { kind: 'text', value: 'see ' },
      { kind: 'reference', reference: 'file', value: 'src/index.ts', label: 'index.ts', raw: '@src/index.ts' },
      { kind: 'text', value: ', then' },
    ]);
  });

  it('returns no tokens for empty text', () => {
    expect(parseReferenceTokens('')).toEqual([]);
  });

  it('detects reference tokens and resolves path basenames', () => {
    expect(hasReferenceTokens('run /summarize')).toBe(true);
    expect(referenceBasename('src/agent/index.ts')).toBe('index.ts');
    expect(referenceBasename('index.ts')).toBe('index.ts');
    expect(referenceBasename('src/agent/')).toBe('');
  });
});

describe('DcfChatReferenceTextComponent', () => {
  beforeEach(() => {
    dark = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatReferenceTextComponent],
      providers: [
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: dark,
            toggleClass: (host: ElementRef<HTMLElement>, name: string, value: boolean) =>
              host.nativeElement.classList.toggle(name, value),
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders one chip per reference with its kind, raw title and accessible name', () => {
    const fixture = mount({ text: 'Read @README.md and @src/agent/ then run /summarize' });
    const rendered = chips(fixture);

    expect(rendered).toHaveLength(3);
    expect(rendered.map((chip) => chip.getAttribute('data-reference-kind'))).toEqual(['file', 'folder', 'skill']);
    expect(rendered.map((chip) => chip.getAttribute('title'))).toEqual(['@README.md', '@src/agent/', '/summarize']);
    expect(rendered.map((chip) => chip.getAttribute('aria-label'))).toEqual([
      '@README.md',
      '@src/agent/',
      '/summarize',
    ]);
    expect(rendered.map((chip) => chip.querySelector('.dcf-chat-reference-text__label')?.textContent?.trim())).toEqual(
      ['README.md', 'agent', '/summarize']
    );
  });

  it('renders the kind icon through DcfChatIconComponent', () => {
    const fixture = mount({ text: 'Read @README.md and @src/agent/ then run /summarize' });
    const icons = fixture.debugElement.queryAll(By.directive(DcfChatIconComponent));

    expect(icons.map((icon) => (icon.componentInstance as DcfChatIconComponent).name())).toEqual([
      'file',
      'file',
      'sparkles',
    ]);
  });

  it('renders every theme slot and every chips key through the DOM', () => {
    const fixture = mount({ text: 'Read @README.md and @src/agent/ then run /summarize' });
    const host = element(fixture);
    for (const slot of ['root', 'run', 'chip', 'label'] as const)
      expectSlotRendered(host, chatReferenceTextTheme[slot], slot);
    for (const kind of ['file', 'folder', 'skill'] as const)
      expectSlotRendered(host, chatReferenceTextTheme.chips[kind], `chips.${kind}`);
  });

  it('renders plain text as a single run with no chip', () => {
    const fixture = mount({ text: 'No references are mentioned here.' });

    expect(chips(fixture)).toHaveLength(0);
    const run = element(fixture).querySelector('.dcf-chat-reference-text__run') as HTMLElement;
    expect(run.textContent).toBe('No references are mentioned here.');
  });

  it('renders nothing but the root element for empty text', () => {
    const fixture = mount({ text: '' });

    expect(chips(fixture)).toHaveLength(0);
    expect(element(fixture).querySelector('.dcf-chat-reference-text__run')).toBeNull();
  });

  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-class' });
    const component = fixture.componentInstance;

    expect(component.elementClass()).toContain(chatReferenceTextTheme.root);
    expect(component.elementClass()).toContain('caller-class');
    expect(element(fixture).querySelector('.dcf-chat-reference-text')?.className).toContain('caller-class');
  });

  it('narrows a parsed token through asReference', () => {
    const fixture = mount({ text: 'Read @README.md' });
    const chip = fixture.componentInstance.tokens()[1] as ReferenceChipToken;

    expect(fixture.componentInstance.asReference(chip).raw).toBe('@README.md');
    expect(chip.reference).toBe('file');
  });

  it('exposes the IDecafComponent members as signals', () => {
    const component = mount().componentInstance as unknown as Record<string, unknown>;
    for (const name of ['text', 'className', 'uid', 'locale', 'refreshing', 'enableDarkMode'])
      expect(isSignal(component[name])).toBe(true);
  });

  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    dark.set(true);
    expect((mount().nativeElement as HTMLElement).classList).toContain('dcf-palette-dark');
    expect((mount({ enableDarkMode: false }).nativeElement as HTMLElement).classList).not.toContain('dcf-palette-dark');
  });
});
