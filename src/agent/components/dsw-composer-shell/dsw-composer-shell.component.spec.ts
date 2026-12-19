import { Component, ElementRef, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AngularEngineKeys, NgxMediaService } from '@decaf-ts/for-angular';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';

import { DcfChatComposerComponent } from '../chat-composer/chat-composer.component';
import { DcfDswComposerShellComponent } from './dsw-composer-shell.component';
import { DswComposerSlotDirective } from './dsw-composer-slot.directive';
import { dswComposerShellTheme } from './theme';

const TRANSLATIONS: Record<string, string> = {
  'agent.dsw.composer.notice': 'Aviso do harness',
  'agent.dsw.composer.permissions': 'Permissões',
};

@Component({
  standalone: true,
  imports: [DcfDswComposerShellComponent, DswComposerSlotDirective],
  template: `
    <ngx-decaf-dsw-composer-shell>
      <span dswComposerAccessory>Accessory slot</span>
      <span dswComposerDock>Dock slot</span>
      <span dswComposerTools>Tools slot</span>
      <span dswComposerFooter>Footer slot</span>
    </ngx-decaf-dsw-composer-shell>
  `,
})
class ComposerShellSlotsHostComponent {}

@Component({
  standalone: true,
  imports: [DcfDswComposerShellComponent],
  template: `<ngx-decaf-dsw-composer-shell />`,
})
class ComposerShellEmptyHostComponent {}

const MEDIA_SERVICE_PROVIDER = {
  provide: NgxMediaService,
  useValue: {
    isDarkModeSignal: signal(false),
    toggleClass: (element: ElementRef<HTMLElement>, className: string, enabled: boolean) =>
      element.nativeElement.classList.toggle(className, enabled),
  },
};

function setupTranslations(translations: Record<string, string> = TRANSLATIONS): TranslateService {
  const translate = TestBed.inject(TranslateService);
  translate.setDefaultLang('en');
  translate.use('en');
  translate.setTranslation('en', translations, true);
  return translate;
}

function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DcfDswComposerShellComponent> {
  const fixture = TestBed.createComponent(DcfDswComposerShellComponent);
  for (const [key, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(key, value);
  }
  fixture.detectChanges();
  return fixture;
}

function element(fixture: ComponentFixture<DcfDswComposerShellComponent>): HTMLElement {
  return fixture.nativeElement as HTMLElement;
}

function normalize(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

function query<T extends HTMLElement>(
  fixture: ComponentFixture<DcfDswComposerShellComponent>,
  selector: string
): T | null {
  return element(fixture).querySelector(selector) as T | null;
}

function composerOf(fixture: ComponentFixture<DcfDswComposerShellComponent>): DcfChatComposerComponent {
  const debugElement = fixture.debugElement.query(By.directive(DcfChatComposerComponent));
  expect(debugElement).not.toBeNull();
  return debugElement.componentInstance as DcfChatComposerComponent;
}

describe('DcfDswComposerShellComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        DcfDswComposerShellComponent,
        DcfChatComposerComponent,
        ComposerShellSlotsHostComponent,
        ComposerShellEmptyHostComponent,
      ],
      providers: [provideTranslateService(), provideRouter([]), MEDIA_SERVICE_PROVIDER],
    });
    setupTranslations();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders exactly one chat composer', () => {
    const fixture = mount();

    expect(element(fixture).querySelectorAll('ngx-decaf-chat-composer')).toHaveLength(1);
    expect(fixture.debugElement.queryAll(By.directive(DcfChatComposerComponent))).toHaveLength(1);
  });

  it('forwards all six inputs to the chat composer', () => {
    const fixture = mount({
      value: 'draft prompt',
      running: true,
      disabled: true,
      placeholder: 'Ask anything',
      minRows: 2,
      maxRows: 9,
    });
    const composer = composerOf(fixture);

    expect(composer.value()).toBe('draft prompt');
    expect(composer.running()).toBe(true);
    expect(composer.disabled()).toBe(true);
    expect(composer.placeholder()).toBe('Ask anything');
    expect(composer.minRows()).toBe(2);
    expect(composer.maxRows()).toBe(9);
  });

  it('forwards send, stop, valueChange and slashQuery to the shell outputs', () => {
    const fixture = mount();
    const composer = composerOf(fixture);
    const sends: string[] = [];
    const stops: void[] = [];
    const valueChanges: string[] = [];
    const slashQueries: (string | null)[] = [];
    fixture.componentInstance.sendEvent.subscribe((value) => sends.push(value));
    fixture.componentInstance.stopEvent.subscribe((value) => stops.push(value));
    fixture.componentInstance.valueChange.subscribe((value) => valueChanges.push(value));
    fixture.componentInstance.slashQueryEvent.subscribe((value) => slashQueries.push(value));

    composer.sendEvent.emit('hello');
    composer.stopEvent.emit();
    composer.valueChange.emit('next draft');
    composer.slashQueryEvent.emit('help');

    expect(sends).toEqual(['hello']);
    expect(stops).toHaveLength(1);
    expect(valueChanges).toEqual(['next draft']);
    expect(slashQueries).toEqual(['help']);
  });

  it('renders the notice from a translated key', () => {
    const fixture = mount({ noticeKey: 'agent.dsw.composer.notice' });
    const notice = query(fixture, '.dcf-dsw-composer-shell__notice');

    expect(notice).not.toBeNull();
    expect(notice?.getAttribute('role')).toBe('status');
    expect(normalize(notice?.textContent)).toBe('Aviso do harness');
  });

  it('renders a literal notice when no key is supplied', () => {
    const fixture = mount({ notice: 'Heads up' });

    expect(normalize(query(fixture, '.dcf-dsw-composer-shell__notice')?.textContent)).toBe('Heads up');
  });

  it('omits the notice when neither key nor literal is supplied', () => {
    const fixture = mount();

    expect(query(fixture, '.dcf-dsw-composer-shell__notice')).toBeNull();
  });

  it('renders the permissions trigger only when showPermissions is true', () => {
    const hidden = mount({ showPermissions: false });
    expect(query(hidden, '.dcf-dsw-composer-shell__permissions')).toBeNull();
  });

  it('reflects permissionsActive through aria-pressed and emits permissionsOpen', () => {
    const inactive = mount({ showPermissions: true, permissionsActive: false });
    const inactiveButton = query<HTMLButtonElement>(inactive, '.dcf-dsw-composer-shell__permissions');
    expect(inactiveButton).not.toBeNull();
    expect(inactiveButton?.getAttribute('aria-pressed')).toBe('false');
    expect(normalize(inactiveButton?.textContent)).toBe('Permissões');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [
        DcfDswComposerShellComponent,
        DcfChatComposerComponent,
        ComposerShellSlotsHostComponent,
        ComposerShellEmptyHostComponent,
      ],
      providers: [provideTranslateService(), provideRouter([]), MEDIA_SERVICE_PROVIDER],
    });
    setupTranslations();

    const active = mount({ showPermissions: true, permissionsActive: true });
    const emitted: void[] = [];
    active.componentInstance.permissionsOpenEvent.subscribe((value) => emitted.push(value));
    const activeButton = query<HTMLButtonElement>(active, '.dcf-dsw-composer-shell__permissions');
    expect(activeButton?.getAttribute('aria-pressed')).toBe('true');
    expect(element(active).querySelector('.dcf-dsw-composer-shell__permissions--active')).not.toBeNull();

    activeButton?.click();
    expect(emitted).toHaveLength(1);
  });

  it('renders the tools row only when tools are projected or permissions are shown', () => {
    const empty = mount();
    expect(query(empty, '.dcf-dsw-composer-shell__tools')).toBeNull();
  });

  it('renders projected tools in the tools row', () => {
    const fixture = TestBed.createComponent(ComposerShellSlotsHostComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const tools = host.querySelector('.dcf-dsw-composer-shell__tools');

    expect(tools).not.toBeNull();
    expect(normalize(tools?.querySelector('.dcf-dsw-composer-shell__tools-slot')?.textContent)).toContain('Tools slot');
  });

  it('renders the accessory, dock and footer only when projected', () => {
    const empty = TestBed.createComponent(ComposerShellEmptyHostComponent);
    empty.detectChanges();
    const emptyHost = empty.nativeElement as HTMLElement;
    expect(emptyHost.querySelector('.dcf-dsw-composer-shell__accessory')).toBeNull();
    expect(emptyHost.querySelector('.dcf-dsw-composer-shell__dock')).toBeNull();
    expect(emptyHost.querySelector('.dcf-dsw-composer-shell__footer')).toBeNull();

    // Real template projection: no content flag is overridden, so the slot markers must be detected.
    const slots = TestBed.createComponent(ComposerShellSlotsHostComponent);
    slots.detectChanges();
    const host = slots.nativeElement as HTMLElement;

    expect(normalize(host.querySelector('.dcf-dsw-composer-shell__accessory')?.textContent)).toContain(
      'Accessory slot'
    );
    expect(normalize(host.querySelector('.dcf-dsw-composer-shell__dock')?.textContent)).toContain('Dock slot');
    expect(normalize(host.querySelector('.dcf-dsw-composer-shell__footer')?.textContent)).toContain('Footer slot');
  });

  it('proves the theme root slot, the elementClass join and the dark palette toggle', async () => {
    const fixture = mount({ className: 'caller-class' });
    const root = element(fixture).querySelector(`.${dswComposerShellTheme.root}`) as HTMLElement | null;

    expect(root).not.toBeNull();
    expect(root?.classList.contains('caller-class')).toBe(true);
    expect(fixture.componentInstance.elementClass()).toContain(dswComposerShellTheme.root);

    const media = TestBed.inject(NgxMediaService) as unknown as {
      isDarkModeSignal: { set(value: boolean): void };
    };
    media.isDarkModeSignal.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(true);

    fixture.componentRef.setInput('enableDarkMode', false);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(element(fixture).classList.contains(AngularEngineKeys.DARK_PALETTE_CLASS)).toBe(false);
  });
});
