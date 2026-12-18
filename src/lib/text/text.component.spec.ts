/**
 * @module lib/text/text.component.spec
 * @description Contract tests for {@link DcfTextComponent}.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DcfTextComponent } from './text.component';
import { TextColor, TextSize, TextTransform, textTheme } from './theme';

const COLORS: TextColor[] = ['primary', 'success', 'error', 'warning', 'info', 'light', 'dark'];
const SIZES: TextSize[] = ['none', 'small', 'medium', 'large'];
const TRANSFORMS: TextTransform[] = ['none', 'lowercase', 'uppercase'];

describe('DcfTextComponent', () => {
  let fixture: ComponentFixture<DcfTextComponent>;
  let component: DcfTextComponent;

  function root(): HTMLElement {
    return fixture.nativeElement.querySelector('span') as HTMLElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [DcfTextComponent] }).compileComponents();
    fixture = TestBed.createComponent(DcfTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('DcfTextComponent renders default theme classes', () => {
    const tokens = root().className.split(/\s+/).filter(Boolean);
    expect(tokens).toContain(textTheme.base);
    for (const token of textTheme.color.primary.split(/\s+/).filter(Boolean)) expect(tokens).toContain(token);
    expect(textTheme.size.none).toBe('');
    expect(textTheme.transform.none).toBe('');
    for (const size of ['small', 'medium', 'large'] as TextSize[]) {
      expect(root().className).not.toContain(textTheme.size[size]);
    }
    expect(tokens).not.toContain('lowercase');
    expect(tokens).not.toContain('uppercase');
  });

  it('DcfTextComponent renders every color slot', () => {
    for (const color of COLORS) {
      fixture.componentRef.setInput('color', color);
      fixture.detectChanges();
      const expected = textTheme.color[color].split(/\s+/).filter(Boolean);
      for (const token of expected) expect(root().classList.contains(token), color).toBe(true);
      for (const other of COLORS.filter((c) => c !== color)) {
        const otherTokens = textTheme.color[other].split(/\s+/).filter(Boolean);
        const overlap = otherTokens.filter((t) => expected.includes(t));
        expect(overlap, `${color} vs ${other}`).toEqual([]);
      }
    }
  });

  it('DcfTextComponent renders every size and transform slot', () => {
    for (const size of SIZES) {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      for (const token of textTheme.size[size].split(/\s+/).filter(Boolean)) {
        expect(root().classList.contains(token), `size ${size}`).toBe(true);
      }
      for (const other of SIZES.filter((s) => s !== size)) {
        for (const token of textTheme.size[other].split(/\s+/).filter(Boolean)) {
          expect(root().classList.contains(token), `size ${size} excludes ${other}`).toBe(false);
        }
      }
    }
    for (const transform of TRANSFORMS) {
      fixture.componentRef.setInput('transform', transform);
      fixture.detectChanges();
      for (const token of textTheme.transform[transform].split(/\s+/).filter(Boolean)) {
        expect(root().classList.contains(token), `transform ${transform}`).toBe(true);
      }
      if (transform === 'none') {
        expect(root().classList.contains('uppercase')).toBe(false);
        expect(root().classList.contains('lowercase')).toBe(false);
      }
    }
  });

  it('DcfTextComponent applies a one-level theme override', () => {
    fixture.componentRef.setInput('theme', { base: 'x-base' });
    fixture.detectChanges();
    expect(root().classList.contains('x-base')).toBe(true);
    expect(root().classList.contains(textTheme.base)).toBe(false);
    expect(root().classList.contains(textTheme.color.primary.split(' ')[0])).toBe(true);

    fixture.componentRef.setInput('color', 'primary');
    fixture.componentRef.setInput('theme', { color: { primary: 'x-primary' } });
    fixture.detectChanges();
    expect(root().classList.contains('x-primary')).toBe(true);
    for (const token of textTheme.color.primary.split(/\s+/).filter(Boolean)) {
      expect(root().classList.contains(token)).toBe(false);
    }
    fixture.componentRef.setInput('color', 'success');
    fixture.detectChanges();
    for (const token of textTheme.color.success.split(/\s+/).filter(Boolean)) {
      expect(root().classList.contains(token)).toBe(true);
    }
  });

  it('renders projected content and the id input', () => {
    fixture.componentRef.setInput('uid', 'txt-1');
    fixture.detectChanges();
    expect(root().getAttribute('id')).toBe('txt-1');
    expect(component.elementClass()).toContain(textTheme.base);
  });
});
