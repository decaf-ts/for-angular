import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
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
}

describe('DcfTooltipDirective', () => {
  let fixture: ComponentFixture<TooltipHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TooltipHostComponent, DcfTooltipDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(TooltipHostComponent);
    fixture.detectChanges();
  });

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
    const tooltipSpan = hostEl.querySelector('.dcf-tooltip');
    expect(tooltipSpan).toBeTruthy();
    expect(tooltipSpan.classList.contains('dcf-tooltip-top')).toBe(true);
    expect(tooltipSpan.textContent).toBe('Configured long tooltip exceeding thirty characters');
  });

  it('defaults position to bottom for string options', () => {
    const hostEl = fixture.nativeElement.querySelector('#string-tooltip');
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
    const tooltip = hostEl.querySelector('.dcf-tooltip') as HTMLElement;
    expect(hostEl.querySelector('img')).toBeNull();
    expect(hostEl.querySelector('[onerror]')).toBeNull();
    expect(tooltip.textContent).toContain('A long tooltip value');
    maliciousFixture.destroy();
  });

  describe('announcement contract (C26/A7)', () => {
    it('tooltip announced: host carries role, name and a rendered describedby target', () => {
      const hostEl = fixture.nativeElement.querySelector('#object-tooltip') as HTMLElement;
      expect(hostEl.getAttribute('role')).toBe('button');
      expect(hostEl.getAttribute('aria-label')).toContain('Configured long tooltip');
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

  describe('theme contract', () => {
    it('renders the base slot on the appended tooltip span', () => {
      expectTooltipRendered(fixture.nativeElement.querySelector('#string-tooltip'), tooltipTheme.base);
    });

    it('defaults the color slot to dark for string and object options', () => {
      expectTooltipRendered(fixture.nativeElement.querySelector('#string-tooltip'), tooltipTheme.color.dark);
      expectTooltipRendered(fixture.nativeElement.querySelector('#object-tooltip'), tooltipTheme.color.dark);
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
