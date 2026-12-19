import { ComponentFixture, TestBed } from '@angular/core/testing';
import { isSignal, signal, type WritableSignal } from '@angular/core';
import { NgxMediaService } from '@decaf-ts/for-angular';
import { AtFileDockComponent } from './at-file-dock.component';
import { atFileDockTheme } from './theme';

let mediaDark: WritableSignal<boolean>;

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<AtFileDockComponent> {
  const fixture = TestBed.createComponent(AtFileDockComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<AtFileDockComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function rows(fixture: ComponentFixture<AtFileDockComponent>): HTMLElement[] {
  return Array.from(element(fixture).querySelectorAll('.at-file-dock__row')) as HTMLElement[];
}

function expectSlotRendered(fixture: ComponentFixture<AtFileDockComponent>, classes: string): void {
  const tokens = classes.split(/\s+/).filter(Boolean);
  const rendered = Array.from(element(fixture).querySelectorAll<HTMLElement>('*')).find((candidate) =>
    tokens.every((token) => candidate.classList.contains(token))
  );
  expect(rendered, `theme slot classes: ${classes}`).toBeTruthy();
}

describe('AtFileDockComponent', () => {
  beforeEach(() => {
    mediaDark = signal(false);
    TestBed.configureTestingModule({
      imports: [AtFileDockComponent],
      providers: [
        {
          provide: NgxMediaService,
          useValue: {
            isDarkModeSignal: mediaDark,
            toggleClass: (host: { nativeElement: HTMLElement }, name: string, enabled: boolean) =>
              host.nativeElement.classList.toggle(name, enabled),
          },
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders only indexed tokens with their display paths', () => {
    const fixture = mount({
      draft: 'see @a.txt and @dir/ and @missing.txt',
      indexed: ['a.txt', 'dir'],
    });

    expect(rows(fixture)).toHaveLength(2);
    expect(rows(fixture).map((row) => row.querySelector('.at-file-dock__path')?.textContent?.trim())).toEqual([
      'a.txt',
      'dir',
    ]);
    expect(element(fixture).querySelector('.at-file-dock')?.getAttribute('aria-label')).toBe(
      'Referenced workspace paths'
    );
  });

  it('does not render when there are no indexed mentions', () => {
    const missing = mount({ draft: '@missing.txt', indexed: ['a.txt'] });
    expect(element(missing).querySelector('.at-file-dock')).toBeNull();

    const empty = mount({ draft: 'plain text', indexed: ['a.txt'] });
    expect(element(empty).querySelector('.at-file-dock')).toBeNull();
  });

  it('renders nothing while the feature is disabled', () => {
    const fixture = mount({
      draft: 'see @a.txt',
      indexed: ['a.txt'],
      enabled: false,
    });

    expect(element(fixture).querySelector('.at-file-dock')).toBeNull();
  });

  it('reports the removal range for each mention', () => {
    const draft = 'see @a.txt and @dir/';
    const fixture = mount({ draft, indexed: ['a.txt', 'dir'] });
    const removals: Array<{ start: number; end: number }> = [];
    fixture.componentInstance.removeEvent.subscribe((range) => removals.push(range));

    const buttons = Array.from(element(fixture).querySelectorAll('.at-file-dock__remove')) as HTMLButtonElement[];
    expect(buttons).toHaveLength(2);
    expect(buttons[0].getAttribute('aria-label')).toBe('Remove a.txt');
    buttons[0].click();
    buttons[1].click();

    expect(removals).toHaveLength(2);
    expect(draft.slice(removals[0].start, removals[0].end)).toBe('@a.txt');
    expect(draft.slice(removals[1].start, removals[1].end)).toBe('@dir/');
  });

  it('emits the relative path when the user opens a reference', () => {
    const fixture = mount({ draft: '@src/index.ts', indexed: ['src/index.ts'] });
    const opened: string[] = [];
    fixture.componentInstance.openEvent.subscribe((path) => opened.push(path));

    (element(fixture).querySelector('.at-file-dock__path') as HTMLButtonElement).click();

    expect(opened).toEqual(['src/index.ts']);
  });

  it('renders every theme slot with mentions present', () => {
    const fixture = mount({ draft: 'see @a.txt and @dir/', indexed: ['a.txt', 'dir'] });

    expectSlotRendered(fixture, atFileDockTheme.root);
    expectSlotRendered(fixture, atFileDockTheme.row);
    expectSlotRendered(fixture, atFileDockTheme.path);
    expectSlotRendered(fixture, atFileDockTheme.remove);
    expect(element(fixture).querySelector('[data-at-file-dock]')).not.toBeNull();
    expect(element(fixture).querySelectorAll('[data-at-file-row]')).toHaveLength(2);
  });

  it('renders no dock in the empty state, so no slot renders', () => {
    const fixture = mount({ draft: '@missing.txt', indexed: ['a.txt'] });

    expect(element(fixture).querySelector(`.${atFileDockTheme.root.split(' ')[0]}`)).toBeNull();
  });

  it('exposes the IDecafComponent surface', () => {
    const fixture = mount({ draft: '@a.txt', indexed: ['a.txt'], className: 'caller-class' });
    const instance = fixture.componentInstance;

    expect(isSignal(instance.draft)).toBe(true);
    expect(isSignal(instance.className)).toBe(true);
    expect(isSignal(instance.uid)).toBe(true);
    expect(isSignal(instance.locale)).toBe(true);
    expect(isSignal(instance.refreshing)).toBe(true);
    expect(isSignal(instance.enableDarkMode)).toBe(true);
    expect(instance.uid()).toMatch(/^dcf-at-file-dock-/);
    expect(instance.enableDarkMode()).toBe(true);
    expect(element(fixture).querySelector('.at-file-dock')?.classList.contains('caller-class')).toBe(true);
  });

  it('follows the media service dark palette and honours enableDarkMode', () => {
    const fixture = mount({ draft: '@a.txt', indexed: ['a.txt'] });

    mediaDark.set(true);
    fixture.detectChanges();
    expect(element(fixture).classList.contains('dcf-palette-dark')).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    expect(element(fixture).classList.contains('dcf-palette-dark')).toBe(false);
  });
});
