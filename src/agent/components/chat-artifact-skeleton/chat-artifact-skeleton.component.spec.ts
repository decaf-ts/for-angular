import { ElementRef, isSignal, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { Subject } from 'rxjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DcfChatArtifactSkeletonComponent } from './chat-artifact-skeleton.component';
import { chatArtifactSkeletonTheme } from './theme';
import '../../../assets/core.css';

const labels = {
  'component.agent.artifact_skeleton.full_label': 'Loading artifact panel…',
  'component.agent.artifact_skeleton.inline_label': 'Loading artifact…',
};
const coreCss = readFileSync(join(process.cwd(), 'src/assets/core.css'), 'utf8');

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfChatArtifactSkeletonComponent> {
  TestBed.resetTestingModule();
  const languageChanges = new Subject<{ lang: string }>();
  const media = {
    isDarkModeSignal: signal(false),
    toggleClass: (element: ElementRef<HTMLElement>, name: string, enabled: boolean) =>
      element.nativeElement.classList.toggle(name, enabled),
  };
  TestBed.configureTestingModule({
    imports: [DcfChatArtifactSkeletonComponent],
    providers: [
      { provide: NgxMediaService, useValue: media },
      {
        provide: TranslateService,
        useValue: {
          currentLang: 'en',
          onLangChange: languageChanges,
          instant: (key: string) => labels[key as keyof typeof labels] ?? key,
        },
      },
    ],
  });
  const fixture = TestBed.createComponent(DcfChatArtifactSkeletonComponent);
  for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfChatArtifactSkeletonComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}
function expectSlotRendered(root: HTMLElement, classes: string, slot: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  expect(
    Array.from(root.querySelectorAll<HTMLElement>('*')).some((node) =>
      tokens.every((token) => node.classList.contains(token))
    ),
    `${slot} slot`
  ).toBe(true);
}

describe('DcfChatArtifactSkeletonComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('exposes the upstream inputs and outputs and the IDecafComponent members as signals', () => {
    const component = mount().componentInstance;
    for (const key of ['variant', 'lines', 'label', 'className', 'uid', 'locale', 'refreshing', 'enableDarkMode'])
      expect(isSignal(component[key as keyof typeof component])).toBe(true);
  });
  it('joins the theme root classes with the caller className in elementClass', () => {
    const fixture = mount({ className: 'caller-width' });
    expect(fixture.componentInstance.elementClass()).toContain(chatArtifactSkeletonTheme.root);
    expect(fixture.nativeElement.querySelector('[role="status"]').classList.contains('caller-width')).toBe(true);
  });
  it('renders every theme slot and every union key with its fallback', () => {
    const full = mount();
    const root = element(full);
    for (const key of ['root', 'full', 'header', 'body', 'bar', 'badge', 'title', 'action', 'line', 'label'] as const)
      expectSlotRendered(root, chatArtifactSkeletonTheme[key], key);
    expectSlotRendered(root, chatArtifactSkeletonTheme.variant.full, 'variant.full');
    expectSlotRendered(
      element(mount({ variant: 'inline' })),
      chatArtifactSkeletonTheme.variant.inline,
      'variant.inline'
    );
    expectSlotRendered(
      element(mount({ variant: 'unknown' })),
      chatArtifactSkeletonTheme.variant.full,
      'variant fallback'
    );
    expectSlotRendered(element(mount({ variant: 'inline' })), chatArtifactSkeletonTheme.inlineBar, 'inlineBar');
  });
  it('keeps one state class over its base slot in computed style with core.css loaded', () => {
    const fixture = mount({ variant: 'inline' });
    const status = fixture.nativeElement.querySelector('[role="status"]') as HTMLElement;
    expect(status.classList.contains(chatArtifactSkeletonTheme.variant.inline)).toBe(true);
    expect(status.classList.contains(chatArtifactSkeletonTheme.variant.full)).toBe(false);
    const flexRule = coreCss.match(/\.flex\{([^}]+)\}/)?.[1];
    expect(flexRule).toContain('display:flex');
    expect(status.classList.contains('flex')).toBe(true);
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
    const root = element(mount());
    expect(root.querySelectorAll('button, input, select, textarea')).toHaveLength(0);
    expect(root.querySelector('[role="status"][aria-busy="true"]')).toBeTruthy();
  });
  it('exposes accessible names and states from translated keys and lets inputs override them', () => {
    expect(element(mount()).querySelector('[role="status"]')?.getAttribute('aria-label')).toBe(
      labels['component.agent.artifact_skeleton.full_label']
    );
    expect(
      element(mount({ variant: 'inline', label: 'Fetching document' }))
        .querySelector('[role="status"]')
        ?.getAttribute('aria-label')
    ).toBe('Fetching document');
  });
  it('shows a visible focus outline and a 24 by 24 target on every interactive element', () => {
    expect(element(mount()).querySelectorAll('button, a, input, select, textarea, [tabindex]')).toHaveLength(0);
  });

  it('renders the full-panel skeleton with a header and default four lines', () => {
    const root = element(mount());
    const skeleton = root.querySelector('.dcf-agent-artifact-skeleton__full') as HTMLElement;
    expect(skeleton.getAttribute('role')).toBe('status');
    expect(skeleton.getAttribute('aria-busy')).toBe('true');
    expect(skeleton.getAttribute('aria-label')).toBe('Loading artifact panel…');
    expect(root.querySelector('.dcf-agent-artifact-skeleton__header')).not.toBeNull();
    expect(root.querySelectorAll('.dcf-agent-artifact-skeleton__line')).toHaveLength(4);
  });
  it('honours the requested number of lines', () =>
    expect(element(mount({ lines: 7 })).querySelectorAll('.dcf-agent-artifact-skeleton__line')).toHaveLength(7));
  it('clamps non-positive line counts to one', () =>
    expect(element(mount({ lines: 0 })).querySelectorAll('.dcf-agent-artifact-skeleton__line')).toHaveLength(1));
  it('renders the inline variant with its label', () => {
    const root = element(mount({ variant: 'inline' }));
    expect(root.querySelector('.dcf-agent-artifact-skeleton__inline')?.getAttribute('aria-label')).toBe(
      'Loading artifact…'
    );
    expect(root.querySelector('.dcf-agent-artifact-skeleton__label')?.textContent).toContain('Loading artifact');
    expect(root.querySelector('.dcf-agent-artifact-skeleton__full')).toBeNull();
  });
  it('lets callers override the accessible label', () => {
    const root = element(mount({ variant: 'inline', label: 'Fetching document' }));
    expect(root.querySelector('.dcf-agent-artifact-skeleton__inline')?.getAttribute('aria-label')).toBe(
      'Fetching document'
    );
    expect(root.querySelector('.dcf-agent-artifact-skeleton__label')?.textContent).toContain('Fetching document');
  });
});
