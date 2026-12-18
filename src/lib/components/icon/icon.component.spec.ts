import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DcfIconComponent } from './icon.component';
import { iconTheme } from './theme';
import { expectThemeOverrideRendered } from '../../shared/theme-testing';

describe('DcfIconComponent', () => {
  let fixture: ComponentFixture<DcfIconComponent>;

  const svg = (): SVGElement => fixture.nativeElement.querySelector('svg');
  const use = (): SVGUseElement => fixture.nativeElement.querySelector('use');
  const wrapper = (): HTMLElement => fixture.nativeElement.querySelector('span');

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [DcfIconComponent],
    });
    fixture = TestBed.createComponent(DcfIconComponent);
  });

  it('renders an SVG sprite icon by name and hides it from assistive technology', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.detectChanges();

    expect(svg()).toBeTruthy();
    expect(use().getAttribute('href')).toBe('assets/icons-sprites.svg#tabler-home');
    expect(svg().getAttribute('aria-hidden')).toBe('true');
  });

  it('sanitizes legacy ti- prefix automatically and attaches ti classes to the SVG', () => {
    fixture.componentRef.setInput('name', 'ti-check');
    fixture.detectChanges();

    expect(use().getAttribute('href')).toBe('assets/icons-sprites.svg#tabler-check');
    expect(svg().classList.contains('ti')).toBe(true);
    expect(svg().classList.contains('ti-check')).toBe(true);
    expect(svg().classList.contains('tabler-icon-check')).toBe(true);
  });

  it('sizes the SVG at 24 by default, matching Tabler default attributes', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.detectChanges();

    expect(svg().getAttribute('width')).toBe('24');
    expect(svg().getAttribute('height')).toBe('24');
    expect(svg().getAttribute('viewBox')).toBe('0 0 24 24');
  });

  it('applies size presets directly as width and height on the SVG, not on the span', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('size', 'small');
    fixture.detectChanges();
    expect(svg().getAttribute('width')).toBe('18');
    expect(svg().getAttribute('height')).toBe('18');
    expect(wrapper().classList.contains('icon-small')).toBe(false);

    fixture.componentRef.setInput('size', 'large');
    fixture.detectChanges();
    expect(svg().getAttribute('width')).toBe('32');
    expect(svg().getAttribute('height')).toBe('32');
    expect(wrapper().classList.contains('icon-large')).toBe(false);
  });

  it('passes numeric sizes directly as SVG width and height attributes', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('size', 48);
    fixture.detectChanges();

    expect(svg().getAttribute('width')).toBe('48');
    expect(svg().getAttribute('height')).toBe('48');
    expect(svg().getAttribute('viewBox')).toBe('0 0 24 24');
  });

  it('uses a 1.5 stroke by default', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.detectChanges();

    expect(svg().getAttribute('stroke-width')).toBe('1.5');
  });

  it('resolves colors through the Decaf palette with the raw value as fallback', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('color', 'primary');
    fixture.detectChanges();

    expect(svg().getAttribute('stroke')).toBe('var(--dcf-color-primary, primary)');
  });

  it('exposes the icon as an image when labelled', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('ariaLabel', 'Home');
    fixture.detectChanges();

    expect(svg().getAttribute('aria-label')).toBe('Home');
    expect(svg().getAttribute('role')).toBe('img');
    expect(svg().hasAttribute('aria-hidden')).toBe(false);
  });

  it('flags the icon for RTL mirroring', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('flipRtl', true);
    fixture.detectChanges();

    expect(wrapper().classList.contains('flip-rtl')).toBe(true);
  });

  it('applies layout utilities to the wrapper instead of the legacy dcf-icon class', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.detectChanges();

    expect(wrapper().classList.contains('dcf-icon')).toBe(false);
    expect(wrapper().classList.contains('inline-flex')).toBe(true);
    expect(wrapper().classList.contains('items-center')).toBe(true);
    expect(wrapper().classList.contains('justify-center')).toBe(true);
  });

  it('applies button reset utilities instead of the legacy dcf-icon-button class', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('button', true);
    fixture.detectChanges();

    const buttonEl = fixture.nativeElement.querySelector('button');
    expect(buttonEl.classList.contains('dcf-icon-button')).toBe(false);
    expect(buttonEl.classList.contains('inline-flex')).toBe(true);
    expect(buttonEl.classList.contains('bg-transparent')).toBe(true);
    expect(buttonEl.classList.contains('border-none')).toBe(true);
    expect(buttonEl.classList.contains('p-0')).toBe(true);
    expect(buttonEl.classList.contains('m-0')).toBe(true);
    expect(buttonEl.classList.contains('cursor-pointer')).toBe(true);
    expect(buttonEl.classList.contains('outline-none')).toBe(false);
  });

  it('keeps a keyboard focus indicator on every icon button, never cancelling the outline', () => {
    fixture.componentRef.setInput('name', 'x');
    fixture.componentRef.setInput('button', true);
    fixture.detectChanges();

    const buttonEl = fixture.nativeElement.querySelector('button') as HTMLElement;
    // `outline-none` set outline-style: none and killed the slot's focus-visible:outline-2.
    expect(buttonEl.classList.contains('outline-none')).toBe(false);
    for (const token of iconTheme.buttonFocus.split(' ')) {
      expect(buttonEl.classList.contains(token), `missing ${token}`).toBe(true);
    }
    expect(iconTheme.buttonFocus).toContain('focus-visible:outline-2');
    expect(iconTheme.buttonFocus).toContain('focus-visible:outline-primary-shade');
    expect(iconTheme.buttonFocus).toContain('dark:focus-visible:outline-primary-tint');

    fixture.componentRef.setInput('fill', 'solid');
    fixture.componentRef.setInput('color', 'primary');
    fixture.detectChanges();
    const filled = fixture.nativeElement.querySelector('button') as HTMLElement;
    expect(filled.classList.contains('outline-none')).toBe(false);
    for (const token of iconTheme.buttonFocus.split(' ')) {
      expect(filled.classList.contains(token), `filled button missing ${token}`).toBe(true);
    }
  });

  it('applies caller-supplied classes to the icon wrapper', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('className', 'custom-icon');
    fixture.detectChanges();

    expect(wrapper().classList.contains('custom-icon')).toBe(true);
  });

  it('adds a border around the icon only when requested', () => {
    fixture.componentRef.setInput('name', 'home');
    fixture.detectChanges();
    const iconBorder = (): HTMLElement => fixture.nativeElement.querySelector('.icon-border');

    expect(iconBorder().classList.contains('border')).toBe(false);

    fixture.componentRef.setInput('borders', true);
    fixture.detectChanges();

    expect(iconBorder().classList.contains('border')).toBe(true);
  });

  it('renders as button when button is true and emits clickEvent', () => {
    let clicked = false;
    fixture.componentInstance.clickEvent.subscribe(() => (clicked = true));

    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('button', true);
    fixture.detectChanges();

    const buttonEl = fixture.nativeElement.querySelector('button');
    expect(buttonEl).toBeTruthy();

    buttonEl.click();
    expect(clicked).toBe(true);
  });

  it('does not emit clickEvent when button is disabled', () => {
    let clicked = false;
    fixture.componentInstance.clickEvent.subscribe(() => (clicked = true));

    fixture.componentRef.setInput('name', 'home');
    fixture.componentRef.setInput('button', true);
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();

    const buttonEl = fixture.nativeElement.querySelector('button');
    expect(buttonEl.disabled).toBe(true);

    buttonEl.click();
    expect(clicked).toBe(false);
  });

  describe('fill, shape and color contract', () => {
    const fills = ['clear', 'outline', 'light', 'solid'] as const;
    const colors = ['primary', 'success', 'error', 'warning', 'info', 'light', 'dark'] as const;

    beforeEach(() => {
      fixture.componentRef.setInput('name', 'home');
    });

    it('renders no fill classes when fill is unset, keeping the plain icon path unchanged', () => {
      fixture.componentRef.setInput('color', 'primary');
      fixture.detectChanges();

      expect(wrapper().classList.contains(iconTheme.fillBase)).toBe(false);
      expect(wrapper().classList.contains('bg-primary-500/20')).toBe(false);
      expect(wrapper().classList.contains('border-primary-500')).toBe(false);
      expect(wrapper().classList.contains('rounded-full')).toBe(false);
      expect(svg().getAttribute('stroke')).toBe('var(--dcf-color-primary, primary)');
    });

    it('applies the fill classes to the button container, yielding the box resets', () => {
      fixture.componentRef.setInput('button', true);
      fixture.componentRef.setInput('fill', 'solid');
      fixture.componentRef.setInput('color', 'primary');
      fixture.detectChanges();

      const buttonEl = fixture.nativeElement.querySelector('button');
      expect(buttonEl.classList.contains('bg-primary-500')).toBe(true);
      expect(buttonEl.classList.contains(iconTheme.fillBase)).toBe(true);
      expect(buttonEl.classList.contains('bg-transparent')).toBe(false);
      expect(buttonEl.classList.contains('border-none')).toBe(false);
      expect(buttonEl.classList.contains('p-0')).toBe(false);
      expect(buttonEl.classList.contains('cursor-pointer')).toBe(true);
    });

    it('resolves every fill and color pair from the theme fill map', () => {
      for (const fill of fills) {
        for (const color of colors) {
          fixture.componentRef.setInput('fill', fill);
          fixture.componentRef.setInput('color', color);
          fixture.detectChanges();
          for (const token of iconTheme.fill[fill][color].split(' ')) {
            expect(wrapper().className).toContain(token);
          }
        }
      }
    });

    it('falls back to the primary palette when fill is set with a non-palette color', () => {
      fixture.componentRef.setInput('fill', 'light');
      fixture.componentRef.setInput('color', '#e8590c');
      fixture.detectChanges();

      for (const token of iconTheme.fill.light.primary.split(' ')) {
        expect(wrapper().className).toContain(token);
      }
    });

    it('resolves border=true to the outline fill with a token-identical class list', () => {
      fixture.componentRef.setInput('color', 'primary');
      fixture.componentRef.setInput('borders', true);
      fixture.detectChanges();

      const borderClasses = wrapper().className;
      for (const token of iconTheme.fill.outline.primary.split(' ')) {
        expect(borderClasses).toContain(token);
      }
      expect(svg().getAttribute('stroke')).toBeNull();

      fixture.componentRef.setInput('borders', false);
      fixture.componentRef.setInput('fill', 'outline');
      fixture.detectChanges();

      expect(wrapper().className).toBe(borderClasses);
    });

    it('prefers an explicit fill over the border alias', () => {
      fixture.componentRef.setInput('borders', true);
      fixture.componentRef.setInput('fill', 'light');
      fixture.componentRef.setInput('color', 'primary');
      fixture.detectChanges();

      expect(wrapper().classList.contains('bg-primary-500/20')).toBe(true);
      expect(wrapper().classList.contains('border-primary-500')).toBe(false);
    });

    it('applies the fill base padding whenever a fill is active', () => {
      for (const fill of fills) {
        fixture.componentRef.setInput('fill', fill);
        fixture.detectChanges();
        expect(wrapper().classList.contains(iconTheme.fillBase)).toBe(true);
      }
    });

    it('applies the circled shape class to the fill container', () => {
      fixture.componentRef.setInput('fill', 'light');
      fixture.componentRef.setInput('shape', 'circled');
      fixture.detectChanges();

      expect(wrapper().classList.contains(iconTheme.shape.circled)).toBe(true);
    });

    it('applies the rounded shape class to the fill container', () => {
      fixture.componentRef.setInput('fill', 'light');
      fixture.componentRef.setInput('shape', 'rounded');
      fixture.detectChanges();

      expect(wrapper().classList.contains(iconTheme.shape.rounded)).toBe(true);
      expect(wrapper().classList.contains(iconTheme.shape.circled)).toBe(false);
    });

    it('lets the glyph follow the fill palette text color instead of the inline color style', () => {
      fixture.componentRef.setInput('fill', 'solid');
      fixture.componentRef.setInput('color', 'primary');
      fixture.detectChanges();

      expect(svg().getAttribute('stroke')).toBeNull();
      expect(svg().style.color).toBe('');
    });
  });

  it('DcfIconComponent theme input overrides every theme slot', () => {
    fixture.componentRef.setInput('button', true);
    fixture.componentRef.setInput('fill', 'light');
    fixture.componentRef.setInput('shape', 'circled');
    fixture.detectChanges();
    expectThemeOverrideRendered(fixture);
  });
});
