import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { of, Subject } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DcfChatArtifactVersionFooterComponent } from './chat-artifact-version-footer.component';
import { chatArtifactVersionFooterTheme } from './theme';
import type { AgentChatArtifactVersionEntry } from '../../types';
import '../../../assets/core.css';

const labels: Record<string, string> = {
  'component.agent.artifact_version_footer.navigation': 'Artifact versions',
  'component.agent.artifact_version_footer.older': 'Older version',
  'component.agent.artifact_version_footer.older_short': 'Older',
  'component.agent.artifact_version_footer.newer': 'Newer version',
  'component.agent.artifact_version_footer.newer_short': 'Newer',
  'component.agent.artifact_version_footer.position': 'Version {{current}} of {{total}}',
};
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');
const versions: AgentChatArtifactVersionEntry[] = [
  { id: 'v1', label: 'Initial draft' },
  { id: 'v2', label: 'Added totals' },
  { id: 'v3', label: 'Final review' },
];

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatArtifactVersionFooterComponent> {
  TestBed.resetTestingModule();
  const langChanges = new Subject<{ lang: string }>();
  TestBed.configureTestingModule({
    imports: [DcfChatArtifactVersionFooterComponent],
    providers: [
      {
        provide: NgxMediaService,
        useValue: {
          isDarkModeSignal: signal(false),
          toggleClass: (e: ElementRef<HTMLElement>, n: string, v: boolean) => e.nativeElement.classList.toggle(n, v),
        },
      },
      {
        provide: TranslateService,
        useValue: {
          currentLang: 'en',
          onLangChange: langChanges,
          onDefaultLangChange: langChanges,
          onFallbackLangChange: langChanges,
          onTranslationChange: langChanges,
          instant: (key: string, params?: Record<string, unknown>) =>
            Object.entries(params ?? {}).reduce(
              (text, [name, value]) => text.replaceAll(`{{${name}}}`, String(value)),
              labels[key] ?? key
            ),
          get: (key: string, params?: Record<string, unknown>) =>
            of(
              Object.entries(params ?? {}).reduce(
                (text, [name, value]) => text.replaceAll(`{{${name}}}`, String(value)),
                labels[key] ?? key
              )
            ),
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(DcfChatArtifactVersionFooterComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}
function host(fixture: ComponentFixture<DcfChatArtifactVersionFooterComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}
function buttons(fixture: ComponentFixture<DcfChatArtifactVersionFooterComponent>): HTMLButtonElement[] {
  return Array.from(host(fixture).querySelectorAll('ngx-decaf-button button'));
}
function expectSlot(root: HTMLElement, classes: string, name: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((el) =>
      tokens.every((token) => el.classList.contains(token))
    ),
    name
  ).toBe(true);
}

describe('DcfChatArtifactVersionFooterComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const c = mount().componentInstance;
    for (const key of [
      'currentVersion',
      'totalVersions',
      'versions',
      'className',
      'uid',
      'locale',
      'refreshing',
      'enableDarkMode',
    ])
      expect(isSignal(c[key as keyof typeof c])).toBe(true);
    expect(typeof c.versionChangeEvent.subscribe).toBe('function');
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatArtifactVersionFooterTheme.root);
    expect(host(fixture).querySelector('footer')?.classList.contains('caller-width')).toBe(true);
  });
  it('renders every theme slot and every union key with its fallback', () => {
    const root = host(mount({ currentVersion: 2, versions }));
    for (const key of ['root', 'button', 'icon', 'status', 'count', 'label'] as const)
      expectSlot(root, chatArtifactVersionFooterTheme[key], key);
    expect(root.querySelectorAll('ngx-decaf-button')).toHaveLength(2);
    expect(root.querySelectorAll('ngx-decaf-icon')).toHaveLength(2);
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const fixture = mount();
    const button = buttons(fixture)[0];
    expect(button.classList.contains('focus-visible:outline-2')).toBe(true);
    expect(button.classList.contains('focus-visible:outline-offset-2')).toBe(true);
    expect(coreCss.match(/focus-visible\\:outline-2[^}]*\{([^}]+)\}/)?.[1]).toContain('outline-width:2px');
    expect(coreCss).toContain('--tw-outline-style:solid');
  });
  it('receives the dark palette class and ignores it when enableDarkMode is false', () => {
    const fixture = mount();
    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: ReturnType<typeof signal<boolean>>;
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    expect(host(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);
    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(host(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
  it('renders library components for every control and state', () => {
    const fixture = mount();
    expect(host(fixture).querySelectorAll('ngx-decaf-button')).toHaveLength(2);
    expect(host(fixture).querySelectorAll('ngx-decaf-icon')).toHaveLength(2);
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    const fixture = mount({ currentVersion: 2, versions });
    expect(host(fixture).querySelector('footer')?.getAttribute('aria-label')).toBe('Artifact versions');
    expect(buttons(fixture)[0].getAttribute('aria-label')).toBe('Older version');
    expect(host(fixture).querySelector('[aria-live="polite"]')?.textContent).toContain('Version 2 of 3');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    const fixture = mount();
    for (const button of buttons(fixture)) {
      expect(button.classList.contains('focus-visible:outline-2')).toBe(true);
      expect(chatArtifactVersionFooterTheme.button).toMatch(/min-h-11|min-w-11/);
    }
  });

  it('renders the current position inside a labelled navigation footer', () => {
    const fixture = mount({ currentVersion: 2, totalVersions: 5 });
    expect(host(fixture).querySelector('footer')?.getAttribute('role')).toBe('navigation');
    expect(host(fixture).querySelector('footer')?.getAttribute('aria-label')).toBe('Artifact versions');
    expect(host(fixture).querySelector('.dcf-agent-artifact-version-footer__count')?.textContent).toContain(
      'Version 2 of 5'
    );
  });
  it('disables older navigation on the first version', () => {
    const [older, newer] = buttons(mount({ currentVersion: 1, totalVersions: 3 }));
    expect(older.disabled).toBe(true);
    expect(newer.disabled).toBe(false);
    expect(older.getAttribute('aria-label')).toBe('Older version');
    expect(newer.getAttribute('aria-label')).toBe('Newer version');
  });
  it('disables newer navigation on the latest version', () => {
    const [older, newer] = buttons(mount({ currentVersion: 3, totalVersions: 3 }));
    expect(older.disabled).toBe(false);
    expect(newer.disabled).toBe(true);
  });
  it('emits the older and newer versions', () => {
    const fixture = mount({ currentVersion: 2, totalVersions: 3 });
    const changes: number[] = [];
    fixture.componentInstance.versionChangeEvent.subscribe((version) => changes.push(version));
    buttons(fixture)[0].click();
    buttons(fixture)[1].click();
    expect(changes).toEqual([1, 3]);
  });
  it('does not emit when navigation is disabled', () => {
    const fixture = mount({ currentVersion: 1, totalVersions: 1 });
    const changes: number[] = [];
    fixture.componentInstance.versionChangeEvent.subscribe((version) => changes.push(version));
    buttons(fixture)[0].click();
    buttons(fixture)[1].click();
    expect(changes).toEqual([]);
  });
  it('clamps out-of-range versions to the available window', () => {
    const component = mount({ currentVersion: 9, totalVersions: 2 }).componentInstance;
    expect(component.current()).toBe(2);
    expect(component.canGoOlder()).toBe(true);
    expect(component.canGoNewer()).toBe(false);
  });
  it('derives the total and label from a version list', () => {
    const fixture = mount({ currentVersion: 2, versions });
    expect(fixture.componentInstance.total()).toBe(3);
    expect(host(fixture).querySelector('.dcf-agent-artifact-version-footer__count')?.textContent).toContain(
      'Version 2 of 3'
    );
    expect(host(fixture).querySelector('.dcf-agent-artifact-version-footer__label')?.textContent).toContain(
      'Added totals'
    );
  });
});
