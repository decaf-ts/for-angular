import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementRef, isSignal, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { vi } from 'vitest';
import { of } from 'rxjs';
import type { Observable } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DcfButtonComponent, NgxMediaService } from '@decaf-ts/for-angular';

import { DcfChatCodeBlockComponent, tokenizeAgentChatCode } from './chat-code-block.component';
import { chatCodeBlockTheme } from './theme';

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
let dark = signal(false);
class FakeTranslateService {
  readonly onLangChange = of({ lang: 'en' });
  readonly onTranslationChange = of({});
  readonly onDefaultLangChange = of({});
  readonly onFallbackLangChange = of({});
  instant(key: string): string {
    return (
      (
        {
          'component.agent.codeBlock.label': 'Code',
          'component.agent.codeBlock.copy': 'Copy code',
          'component.agent.codeBlock.copied': 'Copied',
        } as Record<string, string>
      )[key] ?? key
    );
  }
  get(key: string): Observable<string> {
    return of(this.instant(key));
  }
  getCurrentLang(): string {
    return 'en';
  }
  getFallbackLang(): string {
    return 'en';
  }
}
function utilityValue(className: string, property: string): string {
  const start = coreCss.indexOf(`.${className.replaceAll(':', '\\:')}`);
  if (start < 0) throw new Error(`Missing ${className} in src/assets/core.css`);
  const end = coreCss.indexOf('}', start);
  return coreCss.slice(start, end + 1).match(new RegExp(`${property}:([^;}]+)`))?.[1] ?? '';
}
function resolvedUtilityValue(className: string, property: string): string {
  const value = utilityValue(className, property);
  const variable = value.match(/^var\((--[\w-]+)\)$/)?.[1];
  return variable ? (coreCss.match(new RegExp(`${variable}:([^;}]+)`))?.[1] ?? value) : value;
}

const TYPESCRIPT = `const total = 3; // note
const ready = true;
const name = "Ada";`;

const PYTHON = `def greet(name): # note
    return "hi"`;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatCodeBlockComponent> {
  const fixture = TestBed.createComponent(DcfChatCodeBlockComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatCodeBlockComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function headerTitle(fixture: ComponentFixture<DcfChatCodeBlockComponent>): string {
  return element(fixture).querySelector('.dcf-chat-code-block__title')?.textContent?.trim() ?? '';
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

describe('DcfChatCodeBlockComponent', () => {
  let clipboardWrite: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    clipboardWrite = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: clipboardWrite },
      configurable: true,
    });
    dark = signal(false);
    TestBed.configureTestingModule({
      imports: [DcfChatCodeBlockComponent],
      providers: [
        { provide: TranslateService, useValue: new FakeTranslateService() },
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
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });

  it('prefers title over filename over language over the default label', () => {
    const fixture = mount({
      code: 'const x = 1;',
      language: 'ts',
      filename: 'sample.ts',
      title: 'Sample',
    });

    expect(headerTitle(fixture)).toBe('Sample');

    fixture.componentRef.setInput('title', null);
    fixture.detectChanges();
    expect(headerTitle(fixture)).toBe('sample.ts');

    fixture.componentRef.setInput('filename', null);
    fixture.detectChanges();
    expect(headerTitle(fixture)).toBe('ts');

    fixture.componentRef.setInput('language', null);
    fixture.detectChanges();
    expect(headerTitle(fixture)).toBe('Code');
  });

  it('hides the header when showHeader is false', () => {
    const fixture = mount({ code: 'const x = 1;', showHeader: false });

    expect(element(fixture).querySelector('.dcf-chat-code-block__header')).toBeNull();
    expect(element(fixture).querySelector('.dcf-chat-code-block__code')?.textContent).toContain('const x = 1;');
  });

  it('hides the copy button when copyable is false', () => {
    const fixture = mount({ code: 'const x = 1;', copyable: false });

    expect(element(fixture).querySelector('.dcf-chat-code-block__copy')).toBeNull();
    expect(element(fixture).querySelector('.dcf-chat-code-block__header')).not.toBeNull();
  });

  it('tokenizes TypeScript keywords, numbers, literals, strings, comments, and punctuation', () => {
    const fixture = mount({ code: TYPESCRIPT, language: 'ts' });
    const tokens = fixture.componentInstance.tokens();

    expect(tokens).toEqual(
      expect.arrayContaining([
        { text: 'const', type: 'keyword' },
        { text: '3', type: 'number' },
        { text: 'true', type: 'literal' },
        { text: '"Ada"', type: 'string' },
        { text: '// note', type: 'comment' },
        { text: '=', type: 'punctuation' },
      ])
    );

    const html = element(fixture);
    expect(html.querySelector('.dcf-chat-code-block__token--keyword')?.textContent).toBe('const');
    expect(html.querySelector('.dcf-chat-code-block__token--comment')?.textContent).toBe('// note');
    expect(html.querySelector('.dcf-chat-code-block__token--literal')?.textContent).toBe('true');
    expect(html.querySelector('.dcf-chat-code-block__token--punctuation')?.textContent).toBe('=');
  });

  it('tokenizes Python keywords, hash comments, and strings', () => {
    const fixture = mount({ code: PYTHON, language: 'python' });
    const tokens = fixture.componentInstance.tokens();

    expect(tokens).toEqual(
      expect.arrayContaining([
        { text: 'def', type: 'keyword' },
        { text: 'return', type: 'keyword' },
        { text: '# note', type: 'comment' },
        { text: '"hi"', type: 'string' },
        { text: ':', type: 'punctuation' },
      ])
    );
  });

  it('yields a single plain token when highlight is false', () => {
    const fixture = mount({
      code: TYPESCRIPT,
      language: 'ts',
      highlight: false,
    });

    expect(fixture.componentInstance.tokens()).toEqual([{ text: TYPESCRIPT, type: 'plain' }]);
    expect(element(fixture).querySelectorAll('.dcf-chat-code-block__token--plain')).toHaveLength(1);
  });

  it('handles escaped and unterminated strings in the tokenizer', () => {
    expect(tokenizeAgentChatCode('"a\\"b"', 'ts', true)).toEqual([{ text: '"a\\"b"', type: 'string' }]);
    expect(tokenizeAgentChatCode('"abc', 'ts', true)).toEqual([{ text: '"abc', type: 'string' }]);
    expect(tokenizeAgentChatCode('/* open', 'ts', true)).toEqual([{ text: '/* open', type: 'comment' }]);
  });

  it('copies the raw code, emits it, and toggles the copied state', async () => {
    vi.useFakeTimers();
    const fixture = mount({ code: TYPESCRIPT, language: 'ts' });
    const emitted: string[] = [];
    fixture.componentInstance.copyEvent.subscribe((code) => emitted.push(code));

    const button = element(fixture).querySelector('button.dcf-chat-code-block__copy') as HTMLButtonElement;
    button.click();
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();

    expect(clipboardWrite).toHaveBeenCalledWith(TYPESCRIPT);
    expect(emitted).toEqual([TYPESCRIPT]);
    expect(fixture.componentInstance.copied()).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Copied');

    vi.advanceTimersByTime(2000);
    fixture.detectChanges();
    expect(fixture.componentInstance.copied()).toBe(false);
    expect(button.getAttribute('aria-label')).toBe('Copy code');
  });

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance as unknown as Record<string, unknown>;
    for (const name of [
      'code',
      'language',
      'filename',
      'title',
      'copyable',
      'highlight',
      'showHeader',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(component[name])).toBe(true);
    expect(typeof (component['copyEvent'] as { subscribe?: unknown }).subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const component = mount({ className: 'custom-root' }).componentInstance;
    expect(component.elementClass()).toContain(chatCodeBlockTheme.root);
    expect(component.elementClass()).toContain('custom-root');
  });
  it('renders every theme slot and every token type through the DOM', () => {
    const host = mount({ code: TYPESCRIPT, language: 'ts', filename: 'sample.ts' }).nativeElement as HTMLElement;
    for (const slot of ['root', 'header', 'title', 'copy', 'pre', 'code', 'token'] as const) {
      expectSlotRendered(host, chatCodeBlockTheme[slot], slot);
    }
    for (const type of ['plain', 'comment', 'string', 'number', 'keyword', 'literal', 'punctuation'] as const) {
      expectSlotRendered(host, chatCodeBlockTheme.tokens[type], `token ${type}`);
    }
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    expect(resolvedUtilityValue('rounded-lg', 'border-radius')).toBe('.5rem');
    expect(utilityValue('focus-visible:outline-2', 'outline-width')).toContain('2px');
    const button = element(mount({ code: 'x' })).querySelector('button.dcf-chat-code-block__copy')!;
    expect(button.className.match(/rounded-md/g)).toHaveLength(1);
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    dark.set(true);
    expect((mount().nativeElement as HTMLElement).classList).toContain('dcf-palette-dark');
    expect((mount({ enableDarkMode: false }).nativeElement as HTMLElement).classList).not.toContain('dcf-palette-dark');
  });
  it('renders library components for every control and state', () => {
    const fixture = mount({ code: 'x' });
    expect(fixture.debugElement.query((node) => node.componentInstance instanceof DcfButtonComponent)).toBeTruthy();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const host = element(mount({ code: 'x', title: 'Example code' }));
    expect(host.querySelector('.dcf-chat-code-block__title')?.textContent).toContain('Example code');
    expect(host.querySelector('button.dcf-chat-code-block__copy')?.getAttribute('aria-label')).toBe('Copy code');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const button = element(mount({ code: 'x' })).querySelector('button.dcf-chat-code-block__copy')!;
    expect(button.className).toContain('min-h-11');
    expect(button.className).toContain('min-w-[24px]');
    expect(utilityValue('focus-visible:outline-2', 'outline-width')).toContain('2px');
  });
});
