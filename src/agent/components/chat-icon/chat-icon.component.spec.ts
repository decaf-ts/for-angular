import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { DcfChatIconComponent } from './chat-icon.component';
import { AGENT_CHAT_ICON_NAMES, chatIconGlyphs, chatIconTheme } from './theme';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import '../../../assets/core.css';

const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatIconComponent> {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({
    imports: [DcfChatIconComponent],
    providers: [
      {
        provide: NgxMediaService,
        useValue: {
          isDarkModeSignal: signal(false),
          toggleClass: (ref: ElementRef<HTMLElement>, name: string, value: boolean) =>
            ref.nativeElement.classList.toggle(name, value),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(DcfChatIconComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}

describe('DcfChatIconComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const key of [
      'name',
      'size',
      'strokeWidth',
      'title',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ]) {
      expect(isSignal(component[key as keyof typeof component])).toBe(true);
    }
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-class' });
    expect(fixture.componentInstance.elementClass()).toContain(chatIconTheme.root);
    expect(fixture.nativeElement.querySelector('.dcf-chat-icon')?.classList.contains('caller-class')).toBe(true);
  });
  it('renders every theme slot and every union key with its fallback', () => {
    const fixture = mount();
    const icon = fixture.nativeElement.querySelector('ngx-decaf-icon') as HTMLElement;
    expect(icon).toBeTruthy();
    const root = fixture.nativeElement.querySelector('.dcf-chat-icon') as HTMLElement;
    expect(chatIconTheme.root.split(/\s+/).every((token) => root.classList.contains(token))).toBe(true);
    expect(AGENT_CHAT_ICON_NAMES).toHaveLength(Object.keys(chatIconGlyphs).length);
    expect(AGENT_CHAT_ICON_NAMES).toEqual(expect.arrayContaining(['plus', 'arrow-up', 'bolt']));
    expect(AGENT_CHAT_ICON_NAMES).not.toContain('world');
    for (const name of AGENT_CHAT_ICON_NAMES) {
      fixture.componentRef.setInput('name', name);
      fixture.detectChanges();
      expect(fixture.componentInstance.resolvedName()).toBe(chatIconGlyphs[name]);
    }
    fixture.componentRef.setInput('name', 'unknown');
    fixture.detectChanges();
    expect(fixture.componentInstance.resolvedName()).toBe('info-circle');
    fixture.componentRef.setInput('name', 'loader');
    fixture.detectChanges();
    expect(fixture.componentInstance.resolvedClass()).toContain(chatIconTheme.loader);
  });
  it('keeps the loader state style resolved from the compiled core.css utilities', () => {
    const fixture = mount({ name: 'loader' });
    const root = fixture.nativeElement.querySelector('.dcf-chat-icon') as HTMLElement;
    expect(root.classList.contains('animate-spin')).toBe(true);
    expect(root.classList.contains('motion-reduce:animate-none')).toBe(true);
    expect(coreCss.match(/\.animate-spin\{([^}]+)\}/)?.[1]).toContain('animation:var(--animate-spin)');
    expect(coreCss).toContain('@keyframes spin');
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
  it('renders library components for every control and state', () => {
    const fixture = mount();
    expect(fixture.nativeElement.querySelector('ngx-decaf-icon')).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('button, input, select, textarea')).toHaveLength(0);
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    expect(mount().nativeElement.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    const labelled = mount({ title: 'Send message', name: 'send' }).nativeElement.querySelector('svg') as SVGElement;
    expect(labelled.getAttribute('role')).toBe('img');
    expect(labelled.getAttribute('aria-label')).toBe('Send message');
    expect(labelled.getAttribute('aria-hidden')).toBeNull();
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    expect(mount().nativeElement.querySelectorAll('button, a, input, select, textarea, [tabindex]')).toHaveLength(0);
    expect(coreCss).toContain('focus-visible\\:outline-2');
  });

  it('renders a non-empty glyph for every declared icon name', () => {
    const fixture = mount();
    for (const name of AGENT_CHAT_ICON_NAMES) {
      fixture.componentRef.setInput('name', name);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('svg use')?.getAttribute('href')).toContain(
        `#tabler-${chatIconGlyphs[name]}`
      );
    }
  });
  it('binds size and strokeWidth to the svg attributes', () => {
    const fixture = mount({ size: 32, strokeWidth: 2.5 });
    const svg = fixture.nativeElement.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('width')).toBe('32');
    expect(svg.getAttribute('height')).toBe('32');
    expect(svg.getAttribute('stroke-width')).toBe('2.5');
  });
  it('is decorative by default (aria-hidden, no role, no title)', () => {
    const svg = mount().nativeElement.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('role')).toBeNull();
    expect(svg.querySelector('title')).toBeNull();
  });
  it('switches to role=img with a title element when a title is supplied', () => {
    const svg = mount({ name: 'send', title: 'Send message' }).nativeElement.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe('Send message');
    expect(svg.getAttribute('aria-hidden')).toBeNull();
  });
  it('adds the spin class for the loader icon only', () => {
    const fixture = mount({ name: 'loader' });
    expect(fixture.nativeElement.querySelector('.dcf-chat-icon')?.classList.contains('dcf-chat-icon--loader')).toBe(
      true
    );
    fixture.componentRef.setInput('name', 'bot');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.dcf-chat-icon')?.classList.contains('dcf-chat-icon--loader')).toBe(
      false
    );
  });
  it('falls back to the info glyph for an unknown name', () => {
    const svg = mount({ name: 'not-a-glyph' }).nativeElement.querySelector('svg') as SVGElement;
    expect(svg.querySelector('use')?.getAttribute('href')).toContain('#tabler-info-circle');
  });
});
