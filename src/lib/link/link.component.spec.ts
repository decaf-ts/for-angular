/**
 * @module lib/link/link.component.spec
 * @description Contract tests for {@link DcfLinkComponent}.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { DcfButtonComponent } from '../components/button/button.component';
import { DcfLinkComponent } from './link.component';
import type { LinkColor } from './theme';
import { linkTheme } from './theme';
import type { TextSize } from '../text/theme';

const COLORS: LinkColor[] = ['primary', 'success', 'error', 'warning', 'info', 'light', 'dark'];
const SIZES: TextSize[] = ['none', 'small', 'medium', 'large'];

describe('DcfLinkComponent', () => {
  let fixture: ComponentFixture<DcfLinkComponent>;
  let component: DcfLinkComponent;

  function anchor(): HTMLAnchorElement {
    return fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DcfLinkComponent, TranslateModule.forRoot()],
    }).compileComponents();
    fixture = TestBed.createComponent(DcfLinkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('DcfLinkComponent button mode delegates to ngx-decaf-button', () => {
    fixture.componentRef.setInput('mode', 'button');
    fixture.componentRef.setInput('href', '/docs');
    fixture.componentRef.setInput('color', 'success');
    fixture.componentRef.setInput('target', '_blank');
    fixture.componentRef.setInput('rel', 'external');
    fixture.componentRef.setInput('disabled', false);
    fixture.detectChanges();
    const buttons = fixture.nativeElement.querySelectorAll('ngx-decaf-button');
    expect(buttons.length).toBe(1);
    const button = buttons[0] as HTMLElement;
    const buttonComponent = fixture.debugElement.query(
      (de) => de.componentInstance instanceof DcfButtonComponent
    ).componentInstance as DcfButtonComponent;
    expect(buttonComponent.color()).toBe('success');
    expect(buttonComponent.href()).toBe('/docs');
    expect(buttonComponent.target()).toBe('_blank');
    expect(buttonComponent.rel()).toContain('external');
    expect(buttonComponent.disabled()).toBe(false);
    const innerAnchor = button.querySelector('a') as HTMLAnchorElement;
    expect(innerAnchor).not.toBeNull();
    expect(innerAnchor.getAttribute('rel')).toContain('noopener');
    expect(innerAnchor.getAttribute('rel')).toContain('noreferrer');

    fixture.componentRef.setInput('size', 'small');
    fixture.detectChanges();
    expect(buttonComponent.size()).toBe('small');
    fixture.componentRef.setInput('size', 'large');
    fixture.detectChanges();
    expect(buttonComponent.size()).toBe('large');
    for (const size of ['medium', 'none'] as TextSize[]) {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      expect(buttonComponent.size(), `size ${size}`).toBe('default');
    }

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(buttonComponent.disabled()).toBe(true);
  });

  it('DcfLinkComponent text mode renders every color and size slot', () => {
    fixture.componentRef.setInput('mode', 'text');
    fixture.detectChanges();
    const baseTokens = linkTheme.base.split(/\s+/).filter(Boolean);
    for (const token of [...baseTokens, ...linkTheme.mode.text.split(/\s+/).filter(Boolean)]) {
      expect(anchor().classList.contains(token)).toBe(true);
    }
    for (const color of COLORS) {
      fixture.componentRef.setInput('color', color);
      fixture.detectChanges();
      for (const token of linkTheme.color[color].split(/\s+/).filter(Boolean)) {
        expect(anchor().classList.contains(token), `color ${color}`).toBe(true);
      }
    }
    for (const size of SIZES) {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      for (const token of linkTheme.size[size].split(/\s+/).filter(Boolean)) {
        expect(anchor().classList.contains(token), `size ${size}`).toBe(true);
      }
      if (size === 'none') {
        expect(linkTheme.size.none).toBe('');
        for (const other of SIZES.filter((s) => s !== 'none')) {
          for (const token of linkTheme.size[other].split(/\s+/).filter(Boolean)) {
            expect(anchor().classList.contains(token), `none excludes ${other}`).toBe(false);
          }
        }
      }
    }
  });

  it('DcfLinkComponent none mode renders no visual classes', () => {
    fixture.componentRef.setInput('mode', 'none');
    fixture.componentRef.setInput('color', 'error');
    fixture.componentRef.setInput('size', 'large');
    fixture.componentRef.setInput('className', 'caller-x');
    fixture.detectChanges();
    const link = anchor();
    const expected = [linkTheme.base, linkTheme.mode.none, linkTheme.state.enabled, 'caller-x']
      .join(' ')
      .split(/\s+/)
      .filter(Boolean);
    for (const token of expected) expect(link.classList.contains(token), token).toBe(true);
    for (const color of COLORS) {
      for (const token of linkTheme.color[color].split(/\s+/).filter(Boolean)) {
        expect(link.classList.contains(token), `no color ${color}`).toBe(false);
      }
    }
    for (const size of SIZES) {
      for (const token of linkTheme.size[size].split(/\s+/).filter(Boolean)) {
        expect(link.classList.contains(token), `no size ${size}`).toBe(false);
      }
    }
    expect(link.classList.contains(linkTheme.mode.text)).toBe(false);
  });

  it('DcfLinkComponent keeps rel safe and href sanitized', () => {
    fixture.componentRef.setInput('href', 'https://example.com');
    fixture.componentRef.setInput('target', '_blank');
    fixture.componentRef.setInput('rel', 'noopener custom');
    fixture.detectChanges();
    const rel = anchor().getAttribute('rel')!.split(/\s+/);
    expect(rel).toContain('noopener');
    expect(rel).toContain('noreferrer');
    expect(rel).toContain('custom');
    expect(new Set(rel).size).toBe(rel.length);

    fixture.componentRef.setInput('href', 'javascript:alert(1)');
    fixture.detectChanges();
    expect(anchor().getAttribute('href')).toBe('unsafe:javascript:alert(1)');
  });

  it('DcfLinkComponent disabled and enabled states are accessible', () => {
    fixture.componentRef.setInput('href', '/next');
    fixture.detectChanges();
    let link = anchor();
    expect(link.classList.contains('cursor-pointer')).toBe(true);
    expect(link.hasAttribute('aria-disabled')).toBe(false);
    expect(link.getAttribute('href')).toBe('/next');
    for (const token of linkTheme.base.split(/\s+/).filter(Boolean)) {
      expect(link.classList.contains(token)).toBe(true);
    }
    expect(linkTheme.base).toContain('focus-visible:ring');

    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    link = anchor();
    expect(link.hasAttribute('href')).toBe(false);
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('tabindex')).toBe('-1');
    expect(link.classList.contains('cursor-not-allowed')).toBe(true);
    for (const token of linkTheme.state.disabled.split(/\s+/).filter(Boolean)) {
      expect(link.classList.contains(token)).toBe(true);
    }
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it('DcfLinkComponent applies a one-level theme override', () => {
    fixture.componentRef.setInput('theme', { base: 'x-base' });
    fixture.detectChanges();
    expect(anchor().classList.contains('x-base')).toBe(true);
    expect(anchor().classList.contains(linkTheme.base.split(' ')[0])).toBe(false);

    fixture.componentRef.setInput('color', 'primary');
    fixture.componentRef.setInput('theme', { color: { primary: 'x-primary' } });
    fixture.detectChanges();
    expect(anchor().classList.contains('x-primary')).toBe(true);
    for (const token of linkTheme.color.primary.split(/\s+/).filter(Boolean)) {
      expect(anchor().classList.contains(token)).toBe(false);
    }
    fixture.componentRef.setInput('color', 'success');
    fixture.detectChanges();
    for (const token of linkTheme.color.success.split(/\s+/).filter(Boolean)) {
      expect(anchor().classList.contains(token)).toBe(true);
    }

    fixture.componentRef.setInput('theme', { size: { medium: 'x-size' } });
    fixture.componentRef.setInput('size', 'medium');
    fixture.detectChanges();
    expect(anchor().classList.contains('x-size')).toBe(true);
    expect(anchor().classList.contains(linkTheme.color.success.split(' ')[0])).toBe(true);

    fixture.componentRef.setInput('theme', undefined);
    fixture.detectChanges();
    expect(anchor().classList.contains(linkTheme.size.medium.split(' ')[0])).toBe(true);
    expect(component.mode()).toBe('text');
  });
});
