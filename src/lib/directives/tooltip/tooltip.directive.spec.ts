import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IonButton, IonIcon, provideIonicAngular } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { DcfButtonComponent } from '../../components/button/button.component';
import { DcfIconComponent } from '../../components/icon/icon.component';
import { ITooltipConfig } from '../../shared/interfaces';
import type { TooltipColor } from '../../shared/types';
import { tooltipTheme } from './config';
import { DcfTooltipDirective } from './tooltip.directive';

@Component({
  standalone: true,
  imports: [DcfTooltipDirective],
  template: `
    <div id="string-tooltip" [ngx-decaf-tooltip]="stringText">Original String Content</div>
    <div id="object-tooltip" [ngx-decaf-tooltip]="objectConfig">Original Object Content</div>
    <div id="empty-tooltip" [ngx-decaf-tooltip]="emptyConfig">Original Empty Content</div>
    <div id="truncated-tooltip" [ngx-decaf-tooltip]="truncateConfig">Long original content to be truncated</div>
    <span id="help-tooltip" tabindex="0" [ngx-decaf-tooltip]="helpConfig">?</span>
    <button id="button-tooltip" type="button" [ngx-decaf-tooltip]="helpConfig">Native action</button>
    <a id="link-tooltip" href="#" [ngx-decaf-tooltip]="helpConfig">Native link</a>
    <span
      id="owned-tooltip"
      tabindex="0"
      role="note"
      aria-label="Own name"
      aria-describedby="own-description"
      [ngx-decaf-tooltip]="ownedConfig"
      >Own</span
    >
    <button id="silent-tooltip" type="button" [ngx-decaf-tooltip]="silentConfig">Silent action</button>
    <span id="wrapper-tooltip" [ngx-decaf-tooltip]="helpConfig">
      <button id="wrapped-button" type="button">Wrapped action</button>
    </span>
    <span id="short-tooltip" tabindex="0" [ngx-decaf-tooltip]="{ text: 'short', limit: 30 }">Short</span>
    <span id="zero-limit-tooltip" tabindex="0" [ngx-decaf-tooltip]="{ text: 'Hi', limit: 0 }">Zero</span>
  `,
})
class TooltipHostComponent {
  stringText: string | ITooltipConfig = 'This is a long tooltip string that exceeds default limit';
  objectConfig: ITooltipConfig = {
    text: 'Configured long tooltip exceeding thirty characters',
    position: 'top',
    limit: 20,
  };
  emptyConfig: ITooltipConfig = {
    text: '   ',
    position: 'top',
  };
  truncateConfig: ITooltipConfig = {
    text: 'Very long text requiring truncation in the host container element',
    truncate: true,
    limit: 15,
    trail: '...',
  };
  helpConfig: ITooltipConfig = {
    text: 'Helpful explanation exceeding thirty characters',
    position: 'top',
    limit: 0,
  };
  ownedConfig: ITooltipConfig = {
    text: 'Owned host tooltip text exceeding the limit',
    position: 'top',
    limit: 0,
  };
  silentConfig: ITooltipConfig = {
    text: 'Hidden balloon text long enough to render',
    position: 'top',
    limit: 0,
    announce: false,
  };
}

@Component({
  standalone: true,
  imports: [DcfTooltipDirective, DcfButtonComponent, IonButton],
  template: `
    <ion-button id="ion-host" [ngx-decaf-tooltip]="{ text: 'Ion help', limit: 0 }">Delete</ion-button>
    <ngx-decaf-button id="decaf-host" label="Save" [ngx-decaf-tooltip]="{ text: 'Decaf help', limit: 0 }" />
    <span id="nested-host" [ngx-decaf-tooltip]="{ text: 'Nested help', limit: 0 }">
      <ngx-decaf-button label="Nested" />
    </span>
    <i id="icon-host" tabindex="0" [ngx-decaf-tooltip]="{ text: 'Icon help', limit: 0 }"></i>
  `,
})
class OpaqueHostComponent {}

describe('DcfTooltipDirective on hosts it cannot see into', () => {
  let fixture: ComponentFixture<OpaqueHostComponent>;
  const host = (id: string) => fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OpaqueHostComponent, TranslateModule.forRoot()],
      providers: [provideIonicAngular()],
    }).compileComponents();
    fixture = TestBed.createComponent(OpaqueHostComponent);
    fixture.detectChanges();
  });

  it('the native button of an ion-button stays a button named by its content', async () => {
    const native = await vi.waitFor(() => {
      const button = host('ion-host').shadowRoot?.querySelector('button');
      expect(button).toBeTruthy();
      return button as HTMLButtonElement;
    });
    expect(native.getAttribute('role')).toBeNull();
    expect(native.getAttribute('aria-label')).toBeNull();
    expect(host('ion-host').textContent).toContain('Delete');
  });

  it('an ngx-decaf-button host gets no role or name and its native button keeps both', () => {
    const native = host('decaf-host').querySelector('button') as HTMLButtonElement;
    expect(host('decaf-host').getAttribute('role')).toBeNull();
    expect(host('decaf-host').getAttribute('aria-label')).toBeNull();
    expect(native.getAttribute('role')).toBeNull();
    expect(native.getAttribute('aria-label')).toBe('Save');
  });

  it('a generic host around a component that renders later gets no role or name', () => {
    expect(host('nested-host').getAttribute('role')).toBeNull();
    expect(host('nested-host').getAttribute('aria-label')).toBeNull();
  });

  it('a focusable icon element is named like the help span', () => {
    expect(host('icon-host').getAttribute('role')).toBe('img');
    expect(host('icon-host').getAttribute('aria-label')).toBe('Icon help');
  });
});

@Component({
  standalone: true,
  imports: [DcfTooltipDirective, DcfIconComponent, IonIcon],
  template: `
    <ion-icon id="ion-long" tabindex="0" [ngx-decaf-tooltip]="{ text: 'Ion icon help', limit: 0 }" />
    <ion-icon id="ion-short" [ngx-decaf-tooltip]="shortConfig" />
    <ngx-decaf-icon
      id="decaf-long"
      name="help"
      tabindex="0"
      [ngx-decaf-tooltip]="{ text: 'Decaf icon help', limit: 0 }"
    />
    <ngx-decaf-icon id="decaf-short" name="help" [ngx-decaf-tooltip]="shortConfig" />
    <ngx-decaf-icon id="decaf-action" name="help" [button]="true" [ngx-decaf-tooltip]="shortConfig" />
    <ngx-decaf-icon id="decaf-labelled" name="help" ariaLabel="Own" [ngx-decaf-tooltip]="shortConfig" />
    <ngx-decaf-icon id="decaf-silent" name="help" [ngx-decaf-tooltip]="{ text: 'Silent', announce: false }" />
    <i id="bare-i" [ngx-decaf-tooltip]="shortConfig"></i>
    <span id="bare-span" [ngx-decaf-tooltip]="shortConfig"></span>
    <div id="bare-div" [ngx-decaf-tooltip]="shortConfig"></div>
    <p id="bare-p" [ngx-decaf-tooltip]="shortConfig"></p>
    <abbr id="bare-abbr" [ngx-decaf-tooltip]="shortConfig"></abbr>
    <h2 id="bare-heading" [ngx-decaf-tooltip]="shortConfig"></h2>
    <x-marker id="bare-custom" [ngx-decaf-tooltip]="shortConfig"></x-marker>
    <span id="icon-wrapper" [ngx-decaf-tooltip]="shortConfig"><ngx-decaf-icon name="help" /></span>
    <i id="own-role" role="button" tabindex="0" [ngx-decaf-tooltip]="shortConfig"></i>
    <span id="late-text" [ngx-decaf-tooltip]="shortConfig">{{ label }}</span>
  `,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
class NamelessHostComponent {
  shortConfig: ITooltipConfig = { text: 'Delete' };
  label = 'Bound text';
}

describe('DcfTooltipDirective on hosts with no text or label of their own', () => {
  let fixture: ComponentFixture<NamelessHostComponent>;
  const host = (id: string) => fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NamelessHostComponent],
      providers: [provideIonicAngular()],
    }).compileComponents();
    fixture = TestBed.createComponent(NamelessHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it.each([
    ['ion-long', 'img', 'Ion icon help'],
    ['ion-short', 'img', 'Delete'],
    ['decaf-long', 'img', 'Decaf icon help'],
    ['decaf-short', 'img', 'Delete'],
    ['decaf-action', 'group', 'Delete'],
    ['bare-i', 'img', 'Delete'],
    ['bare-span', 'img', 'Delete'],
    ['bare-div', 'img', 'Delete'],
    ['bare-p', 'img', 'Delete'],
    ['bare-abbr', 'img', 'Delete'],
    ['bare-heading', null, 'Delete'],
    ['bare-custom', 'group', 'Delete'],
    ['icon-wrapper', 'img', 'Delete'],
    ['own-role', 'button', 'Delete'],
  ])('%s is named (role %s)', async (id, role, name) => {
    await vi.waitFor(() => expect(host(id).getAttribute('aria-label')).toBe(name));
    expect(host(id).getAttribute('role')).toBe(role);
  });

  it('renders the real ion-icon element', async () => {
    await vi.waitFor(() => expect(host('ion-long').shadowRoot).toBeTruthy());
  });

  it.each(['decaf-labelled', 'decaf-silent', 'late-text'])('%s is left unnamed', (id) => {
    expect(host(id).getAttribute('role')).toBeNull();
    expect(host(id).getAttribute('aria-label')).toBeNull();
  });

  it('the restored name is removed when the tooltip text is emptied', async () => {
    fixture.componentInstance.shortConfig = { text: '' };
    fixture.changeDetectorRef.detectChanges();
    await fixture.whenStable();
    expect(host('decaf-short').getAttribute('aria-label')).toBeNull();
    expect(host('decaf-short').getAttribute('role')).toBeNull();
  });
});

@Component({
  standalone: true,
  imports: [DcfTooltipDirective, DcfButtonComponent, DcfIconComponent, IonButton, IonIcon],
  template: `
    <button id="icon-button" type="button" [ngx-decaf-tooltip]="shortConfig">
      <svg aria-hidden="true"></svg>
    </button>
    <a id="icon-link" href="#icon-link" [ngx-decaf-tooltip]="shortConfig">
      <svg aria-hidden="true"></svg>
    </a>
    <button id="named-button" type="button" aria-label="Own action" [ngx-decaf-tooltip]="shortConfig">
      <svg aria-hidden="true"></svg>
    </button>
    <button id="text-button" type="button" [ngx-decaf-tooltip]="shortConfig">Text action</button>
    <input id="bare-input" [ngx-decaf-tooltip]="shortConfig" />
    <select id="bare-select" [ngx-decaf-tooltip]="shortConfig">
      <option>Option</option>
    </select>
    <textarea id="bare-textarea" [ngx-decaf-tooltip]="shortConfig">text</textarea>
    <label for="labelled-input">Email</label>
    <input id="labelled-input" [ngx-decaf-tooltip]="shortConfig" />
    <label>Wrapped <input id="wrapped-input" [ngx-decaf-tooltip]="shortConfig" /></label>
    <input id="placeholder-input" placeholder="Search" [ngx-decaf-tooltip]="shortConfig" />
    <ion-button id="ion-icon-button" [ngx-decaf-tooltip]="shortConfig">
      <ion-icon slot="icon-only" name="help"></ion-icon>
    </ion-button>
    <ion-button id="ion-text-button" [ngx-decaf-tooltip]="shortConfig">Ionic action</ion-button>
    <ion-chip id="bare-chip" [ngx-decaf-tooltip]="shortConfig">
      <ion-icon name="help"></ion-icon>
    </ion-chip>
    <ion-chip id="text-chip" [ngx-decaf-tooltip]="shortConfig">Chip text</ion-chip>
    <ngx-decaf-button id="decaf-icon-button" [ngx-decaf-tooltip]="shortConfig">
      <ngx-decaf-icon name="help" />
    </ngx-decaf-button>
    <ngx-decaf-button id="decaf-text-button" label="Save" [ngx-decaf-tooltip]="shortConfig" />
    <span id="unnamed-wrapper" [ngx-decaf-tooltip]="shortConfig">
      <button id="unnamed-wrapped-button" type="button"><svg aria-hidden="true"></svg></button>
    </span>
    <span id="named-wrapper" [ngx-decaf-tooltip]="shortConfig">
      <button id="named-wrapped-button" type="button" aria-label="Wrapped action">
        <svg aria-hidden="true"></svg>
      </button>
    </span>
    <span id="generic-host" role="generic" [ngx-decaf-tooltip]="shortConfig"></span>
    <img id="decorative-img" alt="" src="" [ngx-decaf-tooltip]="shortConfig" />
  `,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
class InteractiveHostComponent {
  shortConfig: ITooltipConfig = { text: 'Delete' };
}

describe('DcfTooltipDirective on nameless controls and wrappers', () => {
  let fixture: ComponentFixture<InteractiveHostComponent>;
  const host = (id: string) => fixture.nativeElement.querySelector(`#${id}`) as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InteractiveHostComponent, TranslateModule.forRoot()],
      providers: [provideIonicAngular()],
    }).compileComponents();
    fixture = TestBed.createComponent(InteractiveHostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it.each([
    ['icon-button', 'Delete'],
    ['icon-link', 'Delete'],
    ['bare-input', 'Delete'],
    ['bare-select', 'Delete'],
    ['bare-textarea', 'Delete'],
    ['bare-chip', 'Delete'],
  ])('%s gets aria-label only and keeps its role', async (id, name) => {
    await vi.waitFor(() => expect(host(id).getAttribute('aria-label')).toBe(name));
    expect(host(id).getAttribute('role')).toBeNull();
  });

  it('an icon-only ion-button names its native button and never changes its role', async () => {
    const native = await vi.waitFor(() => {
      const button = host('ion-icon-button').shadowRoot?.querySelector('button');
      expect(button).toBeTruthy();
      expect(button?.getAttribute('aria-label')).toBe('Delete');
      return button as HTMLButtonElement;
    });
    expect(native.getAttribute('role')).toBeNull();
    expect(host('ion-icon-button').getAttribute('role')).toBeNull();
  });

  it('an icon-only ngx-decaf-button is a named group and keeps its native button', async () => {
    await vi.waitFor(() => expect(host('decaf-icon-button').getAttribute('aria-label')).toBe('Delete'));
    expect(host('decaf-icon-button').getAttribute('role')).toBe('group');
    const native = host('decaf-icon-button').querySelector('button') as HTMLButtonElement;
    expect(native).toBeTruthy();
    expect(native.getAttribute('role')).toBeNull();
    expect(native.getAttribute('aria-label')).toBeNull();
  });

  it('a wrapper around an unnamed control is a named group and the control stays as it was', async () => {
    await vi.waitFor(() => expect(host('unnamed-wrapper').getAttribute('aria-label')).toBe('Delete'));
    expect(host('unnamed-wrapper').getAttribute('role')).toBe('group');
    const inner = host('unnamed-wrapped-button');
    expect(inner.getAttribute('role')).toBeNull();
    expect(inner.getAttribute('aria-label')).toBeNull();
  });

  it.each([
    ['named-button', 'Own action', null],
    ['text-button', null, null],
    ['labelled-input', null, null],
    ['wrapped-input', null, null],
    ['placeholder-input', null, null],
    ['ion-text-button', null, null],
    ['text-chip', null, null],
    ['decaf-text-button', null, null],
    ['named-wrapper', null, null],
    ['generic-host', null, 'generic'],
    ['decorative-img', null, null],
  ])('%s already has its own name or is out of scope and stays as at HEAD', (id, label, role) => {
    expect(host(id).getAttribute('aria-label')).toBe(label);
    expect(host(id).getAttribute('role')).toBe(role);
  });
});

describe('DcfTooltipDirective', () => {
  let fixture: ComponentFixture<TooltipHostComponent>;
  const prototype = HTMLElement.prototype as unknown as Record<string, unknown>;
  let showPopover: ReturnType<typeof vi.fn>;
  let hidePopover: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    showPopover = vi.fn();
    hidePopover = vi.fn();
    prototype['showPopover'] = showPopover;
    prototype['hidePopover'] = hidePopover;
    await TestBed.configureTestingModule({
      imports: [TooltipHostComponent, DcfTooltipDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    delete prototype['showPopover'];
    delete prototype['hidePopover'];
    vi.restoreAllMocks();
  });

  /** Reveals the bubble by hovering the host. */
  function reveal(hostEl: HTMLElement): void {
    hostEl.dispatchEvent(new MouseEvent('mouseenter'));
  }

  /**
   * Finds the one `.dcf-tooltip` span carrying every class token and asserts each token.
   * @param {HTMLElement} hostEl - Host element the directive appends the tooltip to.
   * @param {string} classes - Theme slot string to assert, single-spaced.
   * @return {void}
   */
  function expectTooltipRendered(hostEl: HTMLElement, classes: string): void {
    const tooltipSpan = hostEl.querySelector('.dcf-tooltip');
    expect(tooltipSpan, `tooltip not rendered for: "${classes}"`).toBeTruthy();
    for (const token of classes.split(' ').filter(Boolean)) {
      expect(tooltipSpan?.classList.contains(token), `expected token "${token}" of slot "${classes}"`).toBe(true);
    }
  }

  it('binds to selector ngx-decaf-tooltip via input signal', () => {
    const hostEl = fixture.nativeElement.querySelector('#string-tooltip');
    expect(hostEl).toBeDefined();
  });

  it('truncates host inner content when truncate is enabled', () => {
    const hostEl = fixture.nativeElement.querySelector('#truncated-tooltip');
    expect(hostEl.textContent).toContain('Very long text ...');
  });

  it('appends tooltip span element with position class', () => {
    const hostEl = fixture.nativeElement.querySelector('#object-tooltip');
    reveal(hostEl);
    const tooltipSpan = hostEl.querySelector('.dcf-tooltip');
    expect(tooltipSpan).toBeTruthy();
    expect(tooltipSpan.classList.contains('dcf-tooltip-top')).toBe(true);
    expect(tooltipSpan.textContent).toBe('Configured long tooltip exceeding thirty characters');
  });

  it('defaults position to bottom for string options', () => {
    const hostEl = fixture.nativeElement.querySelector('#string-tooltip');
    reveal(hostEl);
    const tooltipSpan = hostEl.querySelector('.dcf-tooltip');
    expect(tooltipSpan).toBeTruthy();
    expect(tooltipSpan.classList.contains('dcf-tooltip-bottom')).toBe(true);
  });

  it('adds dcf-tooltip-parent class to host element', () => {
    const hostEl = fixture.nativeElement.querySelector('#object-tooltip');
    expect(hostEl.classList.contains('dcf-tooltip-parent')).toBe(true);
  });

  it('does not append tooltip span when text is empty', () => {
    const hostEl = fixture.nativeElement.querySelector('#empty-tooltip');
    reveal(hostEl);
    const tooltipSpan = hostEl.querySelector('.dcf-tooltip');
    expect(tooltipSpan).toBeNull();
    expect(hostEl.classList.contains('dcf-tooltip-parent')).toBe(false);
  });

  it('renders caller tooltip markup as text, without creating executable elements', () => {
    const maliciousFixture = TestBed.createComponent(TooltipHostComponent);
    maliciousFixture.componentInstance.stringText = {
      text: '<img src=x onerror=alert(1)> A long tooltip value',
      limit: 5,
    };
    maliciousFixture.detectChanges();

    const hostEl = maliciousFixture.nativeElement.querySelector('#string-tooltip') as HTMLElement;
    reveal(hostEl);
    const tooltip = hostEl.querySelector('.dcf-tooltip') as HTMLElement;
    expect(hostEl.querySelector('img')).toBeNull();
    expect(hostEl.querySelector('[onerror]')).toBeNull();
    expect(tooltip.textContent).toContain('A long tooltip value');
    maliciousFixture.destroy();
  });

  describe('announcement contract (C26/A7)', () => {
    it('tooltip announced: host carries a naming role, name and a rendered describedby target', () => {
      const hostEl = fixture.nativeElement.querySelector('#object-tooltip') as HTMLElement;
      expect(hostEl.getAttribute('role')).toBe('img');
      expect(hostEl.getAttribute('role')).not.toBe('button');
      expect(hostEl.getAttribute('aria-label')).toContain('Configured long tooltip');
      reveal(hostEl);
      const describedBy = hostEl.getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      const target = fixture.nativeElement.querySelector(`#${describedBy}`);
      expect(target).toBeTruthy();
      expect(target?.textContent).toContain('Configured long tooltip');
    });

    it('a host with no tooltip text gains no affordance attributes (no unnamed button)', () => {
      const hostEl = fixture.nativeElement.querySelector('#empty-tooltip') as HTMLElement;
      // A role=button with no accessible name is worse than none: whitespace-only config
      // must leave the host untouched.
      expect(hostEl.getAttribute('role')).toBeNull();
      expect(hostEl.getAttribute('aria-label')).toBeNull();
      expect(hostEl.getAttribute('aria-describedby')).toBeNull();
    });
  });

  describe('host semantics, dismissal and cleanup', () => {
    it('a focusable generic span is named by a role that allows a name and is not announced as a button', () => {
      const hostEl = fixture.nativeElement.querySelector('#help-tooltip') as HTMLElement;
      expect(hostEl.getAttribute('role')).toBe('img');
      expect(hostEl.getAttribute('role')).not.toBe('button');
      expect(hostEl.getAttribute('aria-label')).toBe('Helpful explanation exceeding thirty characters');
      reveal(hostEl);
      const target = fixture.nativeElement.querySelector(`#${hostEl.getAttribute('aria-describedby')}`);
      expect(target?.textContent).toBe('Helpful explanation exceeding thirty characters');
    });

    it.each(['#button-tooltip', '#link-tooltip'])('a native control host keeps its role and name: %s', (selector) => {
      const hostEl = fixture.nativeElement.querySelector(selector) as HTMLElement;
      expect(hostEl.getAttribute('role')).toBeNull();
      expect(hostEl.getAttribute('aria-label')).toBeNull();
      reveal(hostEl);
      const balloon = hostEl.querySelector('.dcf-tooltip') as HTMLElement;
      expect(balloon).toBeTruthy();
      expect(balloon.getAttribute('aria-hidden')).toBe('true');
      expect(hostEl.getAttribute('aria-describedby')).toBe(balloon.id);
    });

    it('a host with its own role, name and describedby keeps them and the balloon only describes it', () => {
      const hostEl = fixture.nativeElement.querySelector('#owned-tooltip') as HTMLElement;
      expect(hostEl.getAttribute('role')).toBe('note');
      expect(hostEl.getAttribute('aria-label')).toBe('Own name');
      reveal(hostEl);
      const describedBy = hostEl.getAttribute('aria-describedby') ?? '';
      expect(describedBy).toMatch(/^own-description dcf-tooltip-\d+$/);
      const balloonId = describedBy.split(' ')[1];
      expect(fixture.nativeElement.querySelector(`#${balloonId}`)?.textContent).toContain('Owned host tooltip');
    });

    it('announce: false writes nothing on the host and hides the balloon from assistive technology', () => {
      const hostEl = fixture.nativeElement.querySelector('#silent-tooltip') as HTMLElement;
      expect(hostEl.getAttribute('role')).toBeNull();
      expect(hostEl.getAttribute('aria-label')).toBeNull();
      expect(hostEl.getAttribute('aria-describedby')).toBeNull();
      expect(hostEl.classList.contains('dcf-tooltip-parent')).toBe(true);
      reveal(hostEl);
      const balloon = hostEl.querySelector('.dcf-tooltip') as HTMLElement;
      expect(balloon).toBeTruthy();
      expect(balloon.getAttribute('aria-hidden')).toBe('true');
      expect(hostEl.getAttribute('aria-describedby')).toBeNull();
    });

    it('a host that wraps a button keeps the wrapper free of role and name and the button keeps its name', () => {
      const wrapper = fixture.nativeElement.querySelector('#wrapper-tooltip') as HTMLElement;
      const inner = fixture.nativeElement.querySelector('#wrapped-button') as HTMLElement;
      expect(wrapper.getAttribute('role')).toBeNull();
      expect(wrapper.getAttribute('aria-label')).toBeNull();
      expect(inner.getAttribute('role')).toBeNull();
      expect(inner.getAttribute('aria-label')).toBeNull();
      expect(inner.textContent).toBe('Wrapped action');
    });

    it('text too short for a balloon writes nothing on the host; limit 0 always renders it', () => {
      const shortHost = fixture.nativeElement.querySelector('#short-tooltip') as HTMLElement;
      reveal(shortHost);
      expect(shortHost.querySelector('.dcf-tooltip')).toBeNull();
      expect(shortHost.getAttribute('role')).toBeNull();
      expect(shortHost.getAttribute('aria-label')).toBeNull();
      expect(shortHost.getAttribute('aria-describedby')).toBeNull();
      expect(shortHost.classList.contains('dcf-tooltip-parent')).toBe(false);

      const zeroHost = fixture.nativeElement.querySelector('#zero-limit-tooltip') as HTMLElement;
      expect(zeroHost.getAttribute('role')).toBe('img');
      expect(zeroHost.getAttribute('aria-label')).toBe('Hi');
      reveal(zeroHost);
      expect(zeroHost.querySelector('.dcf-tooltip')?.textContent).toBe('Hi');
    });

    it('empty text removes the balloon and restores the host to exactly what it had before', async () => {
      const host = fixture.nativeElement.querySelector('#owned-tooltip') as HTMLElement;
      reveal(host);
      expect(host.getAttribute('aria-describedby')).toMatch(/^own-description dcf-tooltip-\d+$/);

      fixture.componentInstance.ownedConfig = { ...fixture.componentInstance.ownedConfig, text: '' };
      await vi.waitFor(() => {
        fixture.changeDetectorRef.detectChanges();
        expect(host.querySelector('.dcf-tooltip')).toBeNull();
      });
      expect(host.getAttribute('role')).toBe('note');
      expect(host.getAttribute('aria-label')).toBe('Own name');
      expect(host.getAttribute('aria-describedby')).toBe('own-description');
      expect(host.classList.contains('dcf-tooltip-parent')).toBe(false);
    });

    it('empty text removes only the role and label the directive wrote', async () => {
      const host = fixture.nativeElement.querySelector('#help-tooltip') as HTMLElement;
      expect(host.getAttribute('role')).toBe('img');
      fixture.componentInstance.helpConfig = { ...fixture.componentInstance.helpConfig, text: '   ' };
      await vi.waitFor(() => {
        fixture.changeDetectorRef.detectChanges();
        expect(host.getAttribute('role')).toBeNull();
      });
      expect(host.getAttribute('aria-label')).toBeNull();
      expect(host.getAttribute('aria-describedby')).toBeNull();
      expect(host.querySelector('.dcf-tooltip')).toBeNull();
      expect(host.classList.contains('dcf-tooltip-parent')).toBe(false);
    });

    it('Escape removes the shown bubble until the pointer and focus leave', () => {
      const host = fixture.nativeElement.querySelector('#help-tooltip') as HTMLElement;
      host.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      expect(host.querySelector('.dcf-tooltip')).toBeTruthy();
      host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(host.querySelector('.dcf-tooltip')).toBeNull();
      // dismissed while focus remains: hover does not bring it back
      host.dispatchEvent(new MouseEvent('mouseenter'));
      expect(host.querySelector('.dcf-tooltip')).toBeNull();
      host.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
      host.dispatchEvent(new MouseEvent('mouseleave'));
      expect(host.querySelector('.dcf-tooltip')).toBeNull();

      host.dispatchEvent(new MouseEvent('mouseenter'));
      expect(host.querySelector('.dcf-tooltip')).toBeTruthy();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(host.querySelector('.dcf-tooltip')).toBeNull();
      host.dispatchEvent(new MouseEvent('mouseleave'));
      expect(host.querySelector('.dcf-tooltip')).toBeNull();
    });

    it('pointer-press focus shows nothing; keyboard focus shows the bubble', () => {
      const host = fixture.nativeElement.querySelector('#help-tooltip') as HTMLElement;
      document.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      host.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      expect(host.querySelector('.dcf-tooltip')).toBeNull();

      host.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
      host.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      expect(host.querySelector('.dcf-tooltip')).toBeTruthy();
    });

    it('Escape does nothing on a host that has no rendered balloon', () => {
      const host = fixture.nativeElement.querySelector('#short-tooltip') as HTMLElement;
      host.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(host.querySelector('.dcf-tooltip')).toBeNull();
    });
  });

  describe('top-layer bubble lifecycle', () => {
    it('keeps no bubble and no directive aria-describedby before hover or focus', () => {
      const hostEl = fixture.nativeElement.querySelector('#object-tooltip') as HTMLElement;
      expect(hostEl.querySelector('.dcf-tooltip')).toBeNull();
      expect(hostEl.getAttribute('aria-describedby')).toBeNull();
      expect(showPopover).not.toHaveBeenCalled();
    });

    it('builds the bubble in the top layer on mouseenter and removes it on mouseleave', () => {
      const hostEl = fixture.nativeElement.querySelector('#object-tooltip') as HTMLElement;
      hostEl.dispatchEvent(new MouseEvent('mouseenter'));
      const span = hostEl.querySelector('.dcf-tooltip') as HTMLElement;
      expect(span).toBeTruthy();
      expect(span.getAttribute('popover')).toBe('manual');
      expect(showPopover).toHaveBeenCalledTimes(1);
      expect(hostEl.getAttribute('aria-describedby')).toBe(span.id);
      expect(span.style.getPropertyValue('--dcf-tooltip-arrow')).toBeTruthy();

      hostEl.dispatchEvent(new MouseEvent('mouseleave'));
      expect(hostEl.querySelector('.dcf-tooltip')).toBeNull();
      expect(hostEl.getAttribute('aria-describedby')).toBeNull();
      expect(hidePopover).toHaveBeenCalled();
    });

    it('shows on keyboard focus and removes on blur', () => {
      const hostEl = fixture.nativeElement.querySelector('#help-tooltip') as HTMLElement;
      hostEl.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      const span = hostEl.querySelector('.dcf-tooltip') as HTMLElement;
      expect(span).toBeTruthy();
      expect(span.getAttribute('popover')).toBe('manual');
      expect(showPopover).toHaveBeenCalled();
      expect(hostEl.getAttribute('aria-describedby')).toBe(span.id);

      hostEl.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
      expect(hostEl.querySelector('.dcf-tooltip')).toBeNull();
      expect(hostEl.getAttribute('aria-describedby')).toBeNull();
    });

    it('removes the bubble and runs its cleanup when the host is destroyed', () => {
      const hostEl = fixture.nativeElement.querySelector('#object-tooltip') as HTMLElement;
      hostEl.dispatchEvent(new MouseEvent('mouseenter'));
      expect(hostEl.querySelector('.dcf-tooltip')).toBeTruthy();
      fixture.destroy();
      expect(hostEl.querySelector('.dcf-tooltip')).toBeNull();
      expect(hidePopover).toHaveBeenCalled();
    });

    it('sets the side class from the side actually used when it flips', () => {
      const hostEl = fixture.nativeElement.querySelector('#object-tooltip') as HTMLElement;
      const rect = (left: number, top: number, width: number, height: number): DOMRect =>
        ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top }) as DOMRect;
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        return this === hostEl ? rect(100, 10, 50, 20) : rect(0, 0, 0, 0);
      });
      const offsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 100 });
      try {
        hostEl.dispatchEvent(new MouseEvent('mouseenter'));
        const span = hostEl.querySelector('.dcf-tooltip') as HTMLElement;
        // preferred top has no room above the host near the viewport top, so it flips below
        expect(span.classList.contains('dcf-tooltip-bottom')).toBe(true);
        expect(span.classList.contains('dcf-tooltip-top')).toBe(false);
      } finally {
        if (offsetHeight) Object.defineProperty(HTMLElement.prototype, 'offsetHeight', offsetHeight);
        else delete prototype['offsetHeight'];
      }
    });

    it('places an unconstrained panel at rect.top - height when it cannot fit above either', () => {
      const hostEl = fixture.nativeElement.querySelector('#object-tooltip') as HTMLElement;
      const rect = (left: number, top: number, width: number, height: number): DOMRect =>
        ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top }) as DOMRect;
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
        return this === hostEl ? rect(100, 240, 50, 20) : rect(0, 0, 0, 0);
      });
      vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(400);
      const offsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight');
      Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => 300 });
      try {
        hostEl.dispatchEvent(new MouseEvent('mouseenter'));
        const span = hostEl.querySelector('.dcf-tooltip') as HTMLElement;
        // panel (300) is taller than the space above (240) and the space below (140) is smaller still
        expect(span.classList.contains('dcf-tooltip-top')).toBe(true);
        expect(span.style.top).toBe('-60px');
      } finally {
        if (offsetHeight) Object.defineProperty(HTMLElement.prototype, 'offsetHeight', offsetHeight);
        else delete prototype['offsetHeight'];
      }
    });

    it('re-shows the bubble on pointer re-entry after Escape when focus came from a pointer press', () => {
      const hostEl = fixture.nativeElement.querySelector('#help-tooltip') as HTMLElement;
      document.dispatchEvent(new Event('pointerdown', { bubbles: true }));
      hostEl.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      hostEl.dispatchEvent(new MouseEvent('mouseenter'));
      expect(hostEl.querySelector('.dcf-tooltip')).toBeTruthy();
      hostEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(hostEl.querySelector('.dcf-tooltip')).toBeNull();
      hostEl.dispatchEvent(new MouseEvent('mouseleave'));
      hostEl.dispatchEvent(new MouseEvent('mouseenter'));
      expect(hostEl.querySelector('.dcf-tooltip')).toBeTruthy();
    });

    it('stays dismissed across pointer leave and re-entry while keyboard focus holds the host', () => {
      const hostEl = fixture.nativeElement.querySelector('#help-tooltip') as HTMLElement;
      hostEl.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
      expect(hostEl.querySelector('.dcf-tooltip')).toBeTruthy();
      hostEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(hostEl.querySelector('.dcf-tooltip')).toBeNull();
      hostEl.dispatchEvent(new MouseEvent('mouseenter'));
      hostEl.dispatchEvent(new MouseEvent('mouseleave'));
      expect(hostEl.querySelector('.dcf-tooltip')).toBeNull();
      hostEl.dispatchEvent(new MouseEvent('mouseenter'));
      expect(hostEl.querySelector('.dcf-tooltip')).toBeNull();
    });
  });

  describe('theme contract', () => {
    it('renders the base slot on the appended tooltip span', () => {
      const hostEl = fixture.nativeElement.querySelector('#string-tooltip') as HTMLElement;
      reveal(hostEl);
      expectTooltipRendered(hostEl, tooltipTheme.base);
    });

    it('defaults the color slot to dark for string and object options', () => {
      const stringHost = fixture.nativeElement.querySelector('#string-tooltip') as HTMLElement;
      const objectHost = fixture.nativeElement.querySelector('#object-tooltip') as HTMLElement;
      reveal(stringHost);
      reveal(objectHost);
      expectTooltipRendered(stringHost, tooltipTheme.color.dark);
      expectTooltipRendered(objectHost, tooltipTheme.color.dark);
    });

    it('renders every TooltipColor through the DOM', () => {
      const colors = Object.keys(tooltipTheme.color) as TooltipColor[];
      expect(colors.length).toBeGreaterThan(0);
      for (const color of colors) {
        const colorFixture = TestBed.createComponent(TooltipHostComponent);
        colorFixture.componentInstance.stringText = {
          text: 'Configured long tooltip exceeding thirty characters',
          position: 'top',
          color,
        };
        colorFixture.detectChanges();
        const hostEl: HTMLElement = colorFixture.nativeElement.querySelector('#string-tooltip');
        reveal(hostEl);
        expectTooltipRendered(hostEl, tooltipTheme.color[color]);
      }
    });

    it('neutral balloons keep their light-palette fills and take the page-derived dark surface', () => {
      const expected = {
        dark: ['bg-gray-500', 'text-white'],
        light: ['bg-gray-100', 'text-gray-700'],
      } as const;
      for (const color of ['dark', 'light'] as const) {
        const tokens = tooltipTheme.color[color].split(' ').filter(Boolean);
        expect(tokens).toContain(expected[color][0]);
        expect(tokens).toContain(expected[color][1]);
        expect(tokens).toContain('dark:bg-tooltip');
        expect(tokens).toContain('dark:text-white');
        expect(tokens).not.toContain('dark:bg-gray-950');
      }
    });

    it('coloured balloons keep their light tint and share the page-derived dark surface', () => {
      for (const color of ['primary', 'success', 'error', 'warning', 'info'] as const) {
        const tokens = tooltipTheme.color[color].split(' ').filter(Boolean);
        expect(tokens).toContain('dark:bg-tooltip');
        expect(tokens).not.toContain('dark:bg-gray-950');
        expect(tokens.some((token) => token.startsWith('dark:text-'))).toBe(true);
      }
    });
  });
});
